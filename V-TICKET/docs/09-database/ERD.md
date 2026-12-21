# ERD — V-TICKET 2.0

> Sơ đồ thực thể–quan hệ **dự kiến** (schema Identity đã có, ERD mô tả thiết kế đích). Sinh bằng script từ khối `erDiagram` trong `06-modules/*/data-model.md` (đồng bộ đặc tả v2, 20/12/2026): mỗi bounded context có một mục, mỗi module một sơ đồ gồm **mọi bảng module sở hữu** (187 bảng module, khớp [data-dictionary.md](data-dictionary.md)). Mỗi thực thể chỉ hiển thị **tối đa 7 thuộc tính khóa** (PK, FK, UK, trạng thái/loại) để sơ đồ đọc được — danh sách cột đủ ở file module.
> Thực thể **không có khối thuộc tính** trong một sơ đồ là bảng của module/bounded context khác (chỉ để thể hiện tham chiếu). Kiểu quan hệ vật lý (FK) hay logic (ID) giữa context: [relationships.md](relationships.md). Bảng Shared Kernel không vẽ (mọi module đều ghi) — xem [data-dictionary §3](data-dictionary.md#3-shared-kernel-schema-kernel).

## 1. Tổng quan lõi (Core overview)

Chuỗi giá trị chính: tổ chức → địa điểm/sơ đồ → sự kiện/suất diễn → tồn kho ghế theo suất → hold → đơn → thanh toán → vé → check-in, cộng nhánh phục hồi.

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ VENUES : owns
    ORGANIZATIONS ||--o{ EVENTS : organizes
    VENUES ||--o{ SEAT_MAPS : has
    SEAT_MAPS ||--o{ SEAT_MAP_VERSIONS : versions
    SEAT_MAP_VERSIONS ||--o{ MAP_SEATS : contains
    EVENTS ||--o{ PERFORMANCES : schedules
    PERFORMANCES }o--|| SEAT_MAP_VERSIONS : uses
    EVENTS ||--o{ TICKET_TIERS : defines
    PERFORMANCES ||--o{ PERFORMANCE_SEATS : inventories
    MAP_SEATS ||--o{ PERFORMANCE_SEATS : instantiated_as
    USERS ||--o{ SEAT_HOLDS : creates
    SEAT_HOLDS ||--|{ SEAT_HOLD_ITEMS : includes
    PERFORMANCE_SEATS ||--o{ SEAT_HOLD_ITEMS : held_in
    SEAT_HOLDS ||--o| ORDERS : converts_to
    ORDERS ||--|{ ORDER_ITEMS : contains
    ORDERS ||--o{ PAYMENTS : paid_by
    PAYMENTS ||--o{ REFUNDS : refunded_by
    ORDER_ITEMS ||--o{ TICKETS : issuance_history
    TICKETS ||--o{ CHECKINS : checked_by
    TICKETS ||--o{ TICKET_OWNERSHIPS : owned_through
    PERFORMANCES ||--o{ INCIDENTS : affected_by
    INCIDENTS ||--o{ RECOVERY_PLANS : resolved_by
    RECOVERY_PLANS ||--o{ RECOVERY_OFFERS : offers
```

Một item có nhiều phiên bản vé trong lịch sử, tối đa một vé hiệu lực. Hai trường định danh tồn kho loại trừ nhau theo [ràng buộc](constraints.md).

Khác biệt so với [domain-model §4](../08-system-design/domain-model.md#4-quan-hệ-cốt-lõi): bổ sung `SEAT_HOLDS ||--o| ORDERS` (MOD-04: `orders.hold_id` unique), `PAYMENTS → REFUNDS` (MOD-08) và nhánh Recovery (MOD-12). Các cạnh `PAYMENTS`, `TICKETS`, `INCIDENTS` → bảng BKG/EVT là **tham chiếu logic theo ID**, không phải FK vật lý (xem [relationships.md §3](relationships.md#3-tham-chiếu-logic-theo-id-giữa-bounded-context)).

## 2. Identity — schema `identity` (ACC)

### 2.1. MOD-01 ACC — 28 bảng

```mermaid
erDiagram
    USERS ||--|| USER_CREDENTIALS : "has"
    USERS ||--o{ VERIFICATION_TOKENS : "receives"
    USERS ||--o{ MFA_FACTORS : "enrolls"
    USERS ||--o{ DEVICES : "uses"
    USERS ||--o{ SESSIONS : "opens"
    SESSIONS ||--o{ REFRESH_TOKENS : "rotates"
    DEVICES ||--o{ SESSIONS : "hosts"
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : "has"
    USERS ||--o{ ORGANIZATION_MEMBERS : "joins"
    ORGANIZATIONS ||--o{ ORGANIZATION_INVITATIONS : "sends"
    ROLES ||--o{ ROLE_PERMISSIONS : "grants"
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : "included_in"
    USERS ||--o{ ROLE_ASSIGNMENTS : "holds"
    ROLES ||--o{ ROLE_ASSIGNMENTS : "assigned_as"
    USERS ||--o{ ROLE_ASSIGNMENT_REQUESTS : "targets"
    USERS ||--o{ BREAK_GLASS_GRANTS : "activates"
    USERS ||--o| USER_PROFILES : "personalizes"
    USERS ||--o{ NOTIFICATION_PREFERENCES : "configures"
    USERS ||--o{ LOGIN_HISTORY : "records"
    USERS ||--o{ OTP_CHALLENGES : "receives"
    USERS ||--o{ EXTERNAL_IDENTITIES : "links"
    USERS ||--o{ ACCOUNT_CLOSURE_REQUESTS : "requests"
    USERS ||--o{ ACCOUNT_VIOLATIONS : "flagged_in"
    ORGANIZATIONS ||--o{ ORGANIZATION_OWNERSHIP_TRANSFERS : "transfers"
    ROLES ||--o{ ROLE_PERMISSION_CHANGES : "changes"
    APPROVAL_POLICIES ||--o{ APPROVAL_REQUESTS : "governs"
    APPROVAL_REQUESTS ||--|{ APPROVAL_STEPS : "contains"
    USERS ||--o{ APPROVAL_REQUESTS : "submits"
    USERS {
        uuid id PK
        citext email_normalized UK
        text phone_normalized UK
        text status
    }
    USER_CREDENTIALS {
        uuid user_id PK
    }
    VERIFICATION_TOKENS {
        uuid id PK
        uuid user_id FK
        bytea token_hash UK
        text purpose
    }
    MFA_FACTORS {
        uuid id PK
        uuid user_id FK
        text type
    }
    DEVICES {
        uuid id PK
        uuid user_id FK
        bytea device_key_hash UK
    }
    SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid device_id FK
        text status
    }
    REFRESH_TOKENS {
        uuid id PK
        uuid session_id FK
        bytea token_hash UK
        text status
    }
    ORGANIZATIONS {
        uuid id PK
        text type
        text status
    }
    ORGANIZATION_MEMBERS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        text status
    }
    ORGANIZATION_INVITATIONS {
        uuid id PK
        uuid organization_id FK
        bytea token_hash UK
        text status
    }
    ROLES {
        text code PK
    }
    PERMISSIONS {
        text code PK
        text perm_id UK
    }
    ROLE_PERMISSIONS {
        text role_code PK
        text permission_code PK
    }
    ROLE_ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        text role_code FK
        uuid request_id FK
        text status
    }
    ROLE_ASSIGNMENT_REQUESTS {
        uuid id PK
        uuid target_user_id FK
        text status
    }
    BREAK_GLASS_GRANTS {
        uuid id PK
        uuid user_id FK
    }
    USER_PROFILES {
        uuid user_id PK
    }
    NOTIFICATION_PREFERENCES {
        uuid user_id PK
        text category PK
        text channel PK
    }
    LOGIN_HISTORY {
        uuid id PK
        uuid user_id FK
    }
    OTP_CHALLENGES {
        uuid id PK
        uuid user_id FK
        text purpose
    }
    EXTERNAL_IDENTITIES {
        uuid id PK
        uuid user_id FK
    }
    ACCOUNT_CLOSURE_REQUESTS {
        uuid id PK
        uuid user_id FK
        text type
        text status
    }
    ORGANIZATION_OWNERSHIP_TRANSFERS {
        uuid id PK
        uuid organization_id FK
        text status
    }
    ACCOUNT_VIOLATIONS {
        uuid id PK
        uuid user_id FK
        text status
    }
    ROLE_PERMISSION_CHANGES {
        uuid id PK
        text role_code FK
        text status
    }
    APPROVAL_POLICIES {
        text subject_type PK
        int version PK
        text status
    }
    APPROVAL_REQUESTS {
        uuid id PK
        text status
    }
    APPROVAL_STEPS {
        uuid id PK
        uuid request_id FK
        text decision
    }
```

Nguồn: [data-model](../06-modules/01-account-identity/data-model.md).


## 3. Catalog — schema `catalog` (EVT)

### 3.1. MOD-02 EVT — 26 bảng

```mermaid
erDiagram
    VENUES ||--o{ EVENTS : "hosts"
    EVENTS ||--o{ PERFORMANCES : "schedules"
    EVENTS ||--o{ TICKET_TIERS : "defines"
    EVENTS ||--o{ EVENT_POLICIES : "versions"
    EVENTS ||--o{ EVENT_REVIEWS : "reviewed_in"
    EVENTS ||--o{ EVENT_CANCELLATION_REQUESTS : "cancelled_by"
    PERFORMANCES ||--o{ SALES_PHASES : "sells_in"
    PERFORMANCES ||--o{ TIER_ALLOCATIONS : "maps"
    TICKET_TIERS ||--o{ TIER_ALLOCATIONS : "assigned_to"
    PERFORMANCES ||--o{ TIER_QUOTAS : "limits"
    TICKET_TIERS ||--o{ TIER_QUOTAS : "quota_of"
    PERFORMANCES ||--o{ PERFORMANCE_SALES_STATS : "reports"
    EVENT_CATEGORIES ||--o{ EVENTS : "classifies"
    EVENT_CATEGORIES ||--o{ EVENT_CATEGORIES : "parent_of"
    EVENTS ||--o{ EVENT_MEDIA : "shows"
    EVENTS ||--o{ EVENT_ARTISTS : "features"
    EVENTS ||--o{ EVENT_SPONSORS : "sponsored_by"
    EVENTS ||--o{ EVENT_FAVORITES : "saved_in"
    EVENTS ||--o{ SALE_SUBSCRIPTIONS : "watched_by"
    VENUES ||--o{ VENUE_ZONES : "divided_into"
    VENUES ||--o{ VENUE_GATES : "entered_by"
    VENUES ||--o{ VENUE_AMENITIES : "offers"
    VENUES ||--o{ VENUE_SCHEDULES : "booked_by"
    PERFORMANCES ||--o{ EVENT_INVITATIONS : "invites"
    EVENTS ||--o{ PROMOTIONS : "promotes"
    PROMOTIONS ||--o{ VOUCHERS : "issues"
    PROMOTIONS ||--o{ PROMOTION_STATS : "measured_by"
    VENUES {
        uuid id PK
        text status
    }
    EVENTS {
        uuid id PK
        uuid venue_id FK
        text slug UK
        uuid primary_category_id FK
        text status
    }
    PERFORMANCES {
        uuid id PK
        uuid event_id FK
        uuid venue_id FK
        text status
    }
    TICKET_TIERS {
        uuid id PK
        uuid event_id FK
        text kind
        text status
    }
    TIER_ALLOCATIONS {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
    }
    TIER_QUOTAS {
        uuid performance_id PK
        uuid ticket_tier_id PK
    }
    SALES_PHASES {
        uuid id PK
        uuid performance_id FK
        text status
    }
    EVENT_POLICIES {
        uuid id PK
        uuid event_id FK
        text kind
    }
    EVENT_REVIEWS {
        uuid id PK
        uuid event_id FK
        text decision
    }
    EVENT_CANCELLATION_REQUESTS {
        uuid id PK
        uuid event_id FK
        text idempotency_key UK
        text status
    }
    PERFORMANCE_SALES_STATS {
        uuid performance_id PK
        uuid ticket_tier_id PK
    }
    EVENT_CATEGORIES {
        uuid id PK
        text code UK
        uuid parent_id FK
        text status
    }
    EVENT_MEDIA {
        uuid id PK
        uuid event_id FK
        text type
    }
    EVENT_ARTISTS {
        uuid id PK
        uuid event_id FK
    }
    EVENT_SPONSORS {
        uuid id PK
        uuid event_id FK
    }
    EVENT_FOLLOWS {
        uuid user_id PK
        uuid organization_id PK
    }
    EVENT_FAVORITES {
        uuid user_id PK
        uuid event_id PK
    }
    SALE_SUBSCRIPTIONS {
        uuid id PK
        uuid event_id FK
        text status
    }
    VENUE_ZONES {
        uuid id PK
        uuid venue_id FK
        text status
    }
    VENUE_GATES {
        uuid id PK
        uuid venue_id FK
        text type
        text status
    }
    VENUE_AMENITIES {
        uuid id PK
        uuid venue_id FK
        text type
    }
    VENUE_SCHEDULES {
        uuid id PK
        uuid venue_id FK
        text type
        text status
    }
    EVENT_INVITATIONS {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
        text status
    }
    PROMOTIONS {
        uuid id PK
        uuid event_id FK
        text status
    }
    VOUCHERS {
        uuid id PK
        uuid promotion_id FK
        text code UK
        text status
    }
    PROMOTION_STATS {
        uuid promotion_id PK
        date stat_date PK
    }
```

Nguồn: [data-model](../06-modules/02-event-management/data-model.md).


## 4. Venue & Layout — schema `layout` (MAP)

### 4.1. MOD-03 MAP — 9 bảng

```mermaid
erDiagram
    VENUES ||--o{ SEAT_MAPS : "has"
    SEAT_MAPS ||--o{ SEAT_MAP_VERSIONS : "versions"
    SEAT_MAP_VERSIONS ||--o| SEAT_MAP_VERSIONS : "based_on"
    SEAT_MAP_VERSIONS ||--o{ MAP_SECTIONS : "contains"
    SEAT_MAP_VERSIONS ||--o{ MAP_ELEMENTS : "contains"
    SEAT_MAP_VERSIONS ||--o{ MAP_LAYERS : "layers"
    SEAT_MAP_VERSIONS ||--o{ SEAT_MAP_REVISIONS : "history"
    SEAT_MAPS ||--o{ SEAT_MAP_CHANGE_REQUESTS : "change_requests"
    MAP_LAYERS ||--o{ MAP_SECTIONS : "holds"
    MAP_LAYERS ||--o{ MAP_ELEMENTS : "holds"
    MAP_SECTIONS ||--o{ MAP_ROWS : "has"
    MAP_ROWS ||--o{ MAP_SEATS : "has"
    MAP_SECTIONS ||--o{ MAP_SEATS : "groups"
    PERFORMANCES }o--|| SEAT_MAP_VERSIONS : "uses"
    MAP_SEATS ||--o{ PERFORMANCE_SEATS : "instantiated_as"
    SEAT_MAPS {
        uuid id PK
        uuid venue_id FK
    }
    SEAT_MAP_VERSIONS {
        uuid id PK
        uuid seat_map_id FK
        string status
    }
    MAP_SECTIONS {
        uuid id PK
        uuid version_id FK
        uuid layer_id FK
        string kind
    }
    MAP_ROWS {
        uuid id PK
        uuid version_id FK
        uuid section_id FK
    }
    MAP_SEATS {
        uuid id PK
        uuid version_id FK
        uuid section_id FK
        uuid row_id FK
    }
    MAP_ELEMENTS {
        uuid id PK
        uuid version_id FK
        uuid layer_id FK
    }
    MAP_LAYERS {
        uuid id PK
        uuid version_id FK
    }
    SEAT_MAP_REVISIONS {
        uuid id PK
        uuid version_id FK
    }
    SEAT_MAP_CHANGE_REQUESTS {
        uuid id PK
        uuid seat_map_id FK
        string status
        string decision
    }
```

Nguồn: [data-model](../06-modules/03-seat-map-engine/data-model.md).


## 5. Inventory & Booking — schema `booking` (BKG, WRM, FAE)

### 5.1. MOD-04 BKG — 7 bảng

```mermaid
erDiagram
    PERFORMANCES ||--o{ PERFORMANCE_SEATS : "inventories"
    MAP_SEATS ||--o{ PERFORMANCE_SEATS : "instantiated_as"
    TICKET_TIERS ||--o{ PERFORMANCE_SEATS : "priced_by"
    USERS ||--o{ SEAT_HOLDS : "creates"
    PERFORMANCES ||--o{ SEAT_HOLDS : "scoped_to"
    SEAT_HOLDS ||--|{ SEAT_HOLD_ITEMS : "includes"
    PERFORMANCE_SEATS ||--o{ SEAT_HOLD_ITEMS : "held_in"
    SEAT_HOLDS ||--o| ORDERS : "converts_to"
    USERS ||--o{ ORDERS : "places"
    ORDERS ||--|{ ORDER_ITEMS : "contains"
    PERFORMANCE_SEATS ||--o{ ORDER_ITEMS : "sold_as"
    USERS ||--o{ IDEMPOTENCY_RECORDS : "sends"
    PERFORMANCES ||--o{ PERFORMANCE_ZONE_INVENTORIES : "stocks"
    MAP_SECTIONS ||--o{ PERFORMANCE_ZONE_INVENTORIES : "instantiated_as"
    PERFORMANCE_ZONE_INVENTORIES ||--o{ SEAT_HOLD_ITEMS : "held_in"
    PERFORMANCE_ZONE_INVENTORIES ||--o{ ORDER_ITEMS : "sold_as"
    SALES_PHASES ||--o{ SEAT_HOLDS : "sold_in"
    ORDERS ||--o{ ORDER_ANOMALIES : "flagged_by"
    PERFORMANCE_SEATS {
        uuid id PK
        uuid performance_id FK
        uuid map_seat_id FK
        uuid ticket_tier_id FK
        uuid hold_id FK
        uuid order_item_id FK
        varchar status
    }
    SEAT_HOLDS {
        uuid id PK
        uuid performance_id FK
        uuid user_id FK
        varchar hold_type
        varchar status
    }
    SEAT_HOLD_ITEMS {
        uuid id PK
        uuid hold_id FK
        uuid performance_id FK
        uuid performance_seat_id FK
        uuid zone_inventory_id FK
    }
    ORDERS {
        uuid id PK
        uuid user_id FK
        uuid performance_id FK
        uuid hold_id FK
        varchar status
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid performance_id FK
        uuid performance_seat_id FK
        uuid zone_inventory_id FK
        uuid ticket_tier_id FK
        uuid replaces_item_id FK
    }
    PERFORMANCE_ZONE_INVENTORIES {
        uuid id PK
        uuid performance_id FK
        uuid map_section_id FK
        uuid ticket_tier_id FK
    }
    ORDER_ANOMALIES {
        uuid id PK
        uuid order_id FK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/04-booking-engine/data-model.md).

### 5.2. MOD-05 WRM — 4 bảng

```mermaid
erDiagram
    PERFORMANCES ||--o{ QUEUE_ROOMS : "has (1 active)"
    SALES_PHASES ||--o| QUEUE_ROOMS : "queued by"
    QUEUE_ROOMS ||--o{ QUEUE_ENTRIES : "contains"
    QUEUE_ROOMS ||--o{ QUEUE_ROOM_METRICS : "aggregated in"
    QUEUE_ENTRIES ||--o| ADMISSION_TOKENS : "admitted with"
    USERS ||--o{ QUEUE_ENTRIES : "joins"
    QUEUE_ROOMS {
        uuid id PK
        uuid performance_id FK
        uuid sales_phase_id FK
        text status
    }
    QUEUE_ENTRIES {
        uuid id PK
        uuid room_id FK
        uuid user_id FK
        text status
    }
    ADMISSION_TOKENS {
        uuid id PK
        uuid entry_id FK
        uuid user_id FK
    }
    QUEUE_ROOM_METRICS {
        uuid room_id FK
    }
```

Nguồn: [data-model](../06-modules/05-virtual-waiting-room/data-model.md).

### 5.3. MOD-16 FAE — 13 bảng

```mermaid
erDiagram
    SALES_PHASES ||--o{ ACCESS_POLICIES : "governed_by"
    ACCESS_POLICIES ||--o| LOTTERY_DRAWS : "runs"
    ACCESS_POLICIES ||--o{ QUOTA_BUCKETS : "partitions"
    LOTTERY_DRAWS ||--o{ DRAW_ENTRIES : "collects"
    USERS ||--o{ DRAW_ENTRIES : "registers"
    TICKET_TIERS ||--o{ QUOTA_BUCKETS : "limits"
    EVENTS ||--o| PURCHASE_LIMIT_POLICIES : "limits"
    PURCHASE_LIMIT_POLICIES ||--o{ PURCHASE_ALLOWANCE_USAGES : "counts"
    USERS ||--o{ PURCHASE_ALLOWANCE_USAGES : "consumes"
    SALES_PHASES ||--o{ PURCHASE_ENTITLEMENTS : "grants"
    USERS ||--o{ PURCHASE_ENTITLEMENTS : "holds"
    SALES_PHASES ||--o{ ACCESS_POSITIONS : "positions"
    USERS ||--o{ ACCESS_POSITIONS : "occupies"
    RISK_RULE_SETS ||--o{ RISK_SIGNALS : "evaluates"
    USERS ||--o{ RISK_SIGNALS : "about"
    USERS ||--o{ RISK_ASSESSMENTS : "scored"
    RISK_ASSESSMENTS ||--o{ ACCESS_RESTRICTIONS : "results_in"
    USERS ||--o{ ACCESS_RESTRICTIONS : "restricted"
    USERS ||--o{ ACCESS_APPEALS : "files"
    ACCESS_POLICIES {
        uuid id PK
        uuid sales_phase_id FK
        uuid performance_id FK
        uuid organization_id FK
        varchar status
    }
    LOTTERY_DRAWS {
        uuid id PK
        uuid access_policy_id FK
        varchar status
    }
    DRAW_ENTRIES {
        uuid id PK
        uuid draw_id FK
        uuid user_id FK
        varchar status
    }
    QUOTA_BUCKETS {
        uuid id PK
        uuid access_policy_id FK
        uuid ticket_tier_id FK
        varchar status
    }
    PURCHASE_LIMIT_POLICIES {
        uuid id PK
        uuid event_id FK
        uuid organization_id FK
        varchar status
    }
    PURCHASE_ALLOWANCE_USAGES {
        uuid limit_policy_id PK
        uuid user_id PK
        varchar scope_key PK
    }
    PURCHASE_ENTITLEMENTS {
        uuid id PK
        uuid sales_phase_id FK
        uuid user_id FK
        varchar status
    }
    ACCESS_POSITIONS {
        uuid id PK
        uuid sales_phase_id FK
        uuid user_id FK
        varchar status
    }
    RISK_RULE_SETS {
        uuid id PK
        varchar status
    }
    RISK_SIGNALS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        uuid rule_set_id FK
    }
    RISK_ASSESSMENTS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        varchar status
    }
    ACCESS_RESTRICTIONS {
        uuid id PK
        uuid user_id FK
        uuid assessment_id FK
        uuid event_id FK
        varchar type
        varchar status
        varchar outcome
    }
    ACCESS_APPEALS {
        uuid id PK
        uuid user_id FK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/16-fair-access-engine/data-model.md).


## 6. Allocation — schema `allocation` (SSA, GSO, FRG, REC)

### 6.1. MOD-06 SSA — 4 bảng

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
        uuid batch_id FK
        uuid retry_of_request_id FK
        uuid alternative_of_request_id FK
        uuid selected_result_id FK
    }
    ALLOCATION_RESULTS {
        uuid id PK
        uuid request_id FK
    }
    ALLOCATION_POLICIES {
        uuid id PK
        uuid event_id FK
    }
    ALLOCATION_SUSPENSIONS {
        uuid id PK
        uuid performance_id FK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/06-smart-seat-allocation/data-model.md).

### 6.2. MOD-15 GSO — 5 bảng

```mermaid
erDiagram
    PERFORMANCES ||--o{ ALLOCATION_BATCHES : "scopes"
    ALLOCATION_BATCHES ||--o{ ALLOCATION_BATCH_ITEMS : "contains"
    ALLOCATION_BATCHES ||--o{ ALLOCATION_BATCH_RUNS : "runs"
    ALLOCATION_BATCH_RUNS |o--o| ALLOCATION_BATCHES : "selected_by"
    ALLOCATION_REQUESTS ||--|| ALLOCATION_BATCH_ITEMS : "wraps"
    ALLOCATION_REQUESTS ||--o{ ALLOCATION_RESULTS : "produces"
    ALLOCATION_RESULTS |o--o| ALLOCATION_BATCH_ITEMS : "assigned_to"
    SEAT_HOLDS |o--o| ALLOCATION_BATCH_ITEMS : "holds"
    ALLOCATION_OBJECTIVE_PROFILES |o--o{ ALLOCATION_BATCHES : "configures"
    ALLOCATION_BATCHES {
        uuid id PK
        uuid performance_id FK
        uuid organization_id FK
        uuid seat_map_version_id FK
        uuid objective_profile_id FK
        uuid selected_run_id FK
        varchar type
    }
    ALLOCATION_BATCH_ITEMS {
        uuid id PK
        uuid batch_id FK
        uuid request_id FK
        uuid user_id FK
        uuid assigned_result_id FK
        varchar status
    }
    ALLOCATION_BATCH_RUNS {
        uuid id PK
        uuid batch_id FK
        varchar status
    }
    ALLOCATION_OBJECTIVE_PROFILES {
        uuid id PK
        uuid organization_id FK
        uuid event_id FK
        varchar status
    }
    ALLOCATION_SOLVER_LIMITS {
        uuid id PK
    }
```

Nguồn: [data-model](../06-modules/15-global-seat-optimization/data-model.md).

### 6.3. MOD-17 FRG — 4 bảng

```mermaid
erDiagram
    PERFORMANCES ||--o{ FRAGMENTATION_SNAPSHOTS : "analyzed_by"
    SEAT_MAP_VERSIONS ||--o{ FRAGMENTATION_SNAPSHOTS : "based_on"
    FRAGMENTATION_SNAPSHOTS ||--o{ FRAGMENTATION_RECOMMENDATIONS : "produces"
    FRAGMENTATION_POLICIES ||--o{ FRAGMENTATION_SNAPSHOTS : "applied_in"
    FRAGMENTATION_SNAPSHOTS ||--o{ FRAGMENTATION_ALERTS : "raises"
    FRAGMENTATION_SNAPSHOTS {
        uuid id PK
        uuid performance_id FK
        uuid seat_map_version_id FK
        uuid policy_id FK
        text status
    }
    FRAGMENTATION_RECOMMENDATIONS {
        uuid id PK
        uuid snapshot_id FK
        uuid performance_id FK
        text type
        text status
    }
    FRAGMENTATION_POLICIES {
        uuid id PK
    }
    FRAGMENTATION_ALERTS {
        uuid id PK
        uuid performance_id FK
        uuid first_snapshot_id FK
        uuid last_snapshot_id FK
        text status
    }
```

Nguồn: [data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md).

### 6.4. MOD-18 REC — 3 bảng

```mermaid
erDiagram
    USERS ||--o| RECOMMENDATION_PROFILES : "prefers"
    RECOMMENDATION_PROFILES ||--o{ RECOMMENDATION_PROFILES : "preset_used_by"
    PERFORMANCES ||--o{ RECOMMENDATION_LOGS : "logged_for"
    RECOMMENDATION_PROFILES ||--o{ RECOMMENDATION_LOGS : "weights_from"
    PERFORMANCES ||--o| RECOMMENDATION_SETTINGS : "configured_by"
    RECOMMENDATION_PROFILES {
        uuid id PK
        uuid preferred_preset_id FK
        text status
    }
    RECOMMENDATION_LOGS {
        uuid id PK
        uuid performance_id FK
    }
    RECOMMENDATION_SETTINGS {
        uuid performance_id PK
    }
```

Nguồn: [data-model](../06-modules/18-explainable-recommendation/data-model.md).


## 7. Pricing — schema `pricing` (PRC)

### 7.1. MOD-07 PRC — 8 bảng

```mermaid
erDiagram
    PERFORMANCES ||--o{ PRICE_TABLES : "priced_by"
    TICKET_TIERS ||--o{ PRICE_TABLES : "priced_by"
    PRICE_TABLES ||--o{ PRICE_RULES : "has"
    PRICE_TABLES ||--o{ PRICE_HISTORY : "records"
    PRICE_HISTORY ||--o{ PRICE_LOCKS : "snapshot_of"
    SEAT_HOLD_ITEMS ||--o{ PRICE_LOCKS : "locked_by"
    ORDER_ITEMS ||--o| PRICE_LOCKS : "snapshot_for"
    PERFORMANCES ||--o{ PRICING_POLICIES : "governed_by"
    PRICING_POLICIES ||--o{ PRICE_ADJUSTMENTS : "proposes"
    PRICE_ADJUSTMENTS ||--o| PRICE_HISTORY : "applied_as"
    APPROVAL_REQUESTS ||--o| PRICING_POLICIES : "approves"
    PROMOTIONS ||--o{ VOUCHER_REDEMPTIONS : "consumed_by"
    VOUCHERS ||--o{ VOUCHER_REDEMPTIONS : "redeemed_in"
    ORDERS ||--o{ VOUCHER_REDEMPTIONS : "applies"
    PRICE_TABLES {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
        varchar status
    }
    PRICE_RULES {
        uuid id PK
        uuid price_table_id FK
    }
    PRICE_HISTORY {
        uuid id PK
        uuid price_table_id FK
        uuid performance_id FK
        uuid ticket_tier_id FK
        uuid price_adjustment_id FK
    }
    PRICE_LOCKS {
        uuid id PK
        uuid performance_seat_id
        uuid zone_inventory_id
        uuid seat_hold_id FK
        uuid seat_hold_item_id FK
        smallint unit_index
        uuid price_history_id FK
        varchar status
    }
    PRICING_POLICIES {
        uuid id PK
        uuid event_id FK
        uuid performance_id FK
        varchar status
    }
    PRICE_ADJUSTMENTS {
        uuid id PK
        uuid pricing_policy_id FK
        uuid performance_id FK
        varchar outcome
    }
    PRICING_USAGE_COUNTERS {
        varchar subject_type PK
        uuid subject_id PK
    }
    VOUCHER_REDEMPTIONS {
        uuid id PK
        uuid promotion_id FK
        uuid voucher_id FK
        uuid order_id FK
        uuid user_id FK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/07-dynamic-pricing/data-model.md).


## 8. Payment — schema `payment` (PAY)

### 8.1. MOD-08 PAY — 19 bảng

```mermaid
erDiagram
    WALLETS ||--|| LEDGER_ACCOUNTS : "backed by"
    LEDGER_ACCOUNTS ||--o{ LEDGER_POSTINGS : "has"
    JOURNAL_ENTRIES ||--|{ LEDGER_POSTINGS : "contains"
    JOURNAL_ENTRIES |o--o| JOURNAL_ENTRIES : "reverses"
    PAYMENTS ||--|{ PAYMENT_ATTEMPTS : "tries"
    PAYMENTS ||--o{ REFUNDS : "refunded by"
    REFUNDS ||--o{ REFUND_ITEMS : "includes"
    REFUND_BATCHES ||--o{ REFUNDS : "groups"
    RECONCILIATION_RUNS ||--o{ RECONCILIATION_ITEMS : "finds"
    WALLETS ||--o{ WALLET_HOLDS : "reserves"
    WALLET_HOLDS |o--o| PAYMENTS : "for payment"
    PAYMENTS ||--o| PAYMENT_RECEIPTS : "receipted by"
    REFUNDS ||--o| PAYMENT_RECEIPTS : "receipted by"
    PAYMENT_RECEIPTS |o--o{ PAYMENT_RECEIPTS : "adjusts"
    SETTLEMENTS ||--|{ SETTLEMENT_LINES : "contains"
    SETTLEMENTS |o--o| JOURNAL_ENTRIES : "paid out by"
    JOURNAL_ENTRIES |o--o{ JOURNAL_ENTRIES : "compensates"
    WALLETS {
        uuid id PK
        uuid ledger_account_id FK
        string status
    }
    LEDGER_ACCOUNTS {
        uuid id PK
        string purpose
        string status
    }
    JOURNAL_ENTRIES {
        uuid id PK
        uuid reverses_entry_id FK
    }
    LEDGER_POSTINGS {
        uuid id PK
        uuid journal_entry_id FK
        uuid ledger_account_id FK
    }
    PAYMENTS {
        uuid id PK
        string status
    }
    PAYMENT_ATTEMPTS {
        uuid id PK
        uuid payment_id FK
        string status
    }
    REFUNDS {
        uuid id PK
        uuid payment_id FK
        uuid surplus_attempt_id FK
        uuid batch_id FK
        string status
    }
    REFUND_ITEMS {
        uuid id PK
        uuid refund_id FK
    }
    REFUND_BATCHES {
        uuid id PK
        string status
    }
    RECONCILIATION_RUNS {
        uuid id PK
        string status
    }
    RECONCILIATION_ITEMS {
        uuid id PK
        uuid run_id FK
        string status
    }
    WALLET_HOLDS {
        uuid id PK
        uuid wallet_id FK
        string purpose
        string status
    }
    PAYMENT_RECEIPTS {
        uuid id PK
        string kind
    }
    PROVIDER_WEBHOOK_EVENTS {
        uuid id PK
        string status
    }
    SETTLEMENTS {
        uuid id PK
        uuid payout_entry_id FK
        string status
    }
    SETTLEMENT_LINES {
        uuid id PK
        uuid settlement_id FK
    }
    LEDGER_REBUILD_RUNS {
        uuid id PK
        string status
    }
    FINANCE_EXPORTS {
        uuid id PK
        string status
    }
    FEE_POLICIES {
        uuid id PK
    }
```

Nguồn: [data-model](../06-modules/08-wallet-payment/data-model.md).


## 9. Ticketing — schema `ticketing` (TKT, RSL)

### 9.1. MOD-09 TKT — 13 bảng

```mermaid
erDiagram
    TICKETS ||--o{ TICKET_OWNERSHIPS : "owned through"
    TICKETS ||--o{ CHECKINS : "scanned in"
    TICKETS |o--o| TICKETS : "replaces"
    GATES ||--o{ CHECKINS : "at gate"
    GATES ||--o{ STAFF_ASSIGNMENTS : "staffed by"
    TICKET_SIGNING_KEYS ||--o{ CHECKINS : "verified with"
    TICKETS ||--o{ TICKET_TRANSFERS : "transferred via"
    CHECKINS ||--o| CHECKIN_EXCEPTIONS : "origin of"
    CHECKIN_EXCEPTIONS |o--o| CHECKINS : "executed as"
    GATES ||--o{ GATE_DISPATCHES : "redirects from"
    GATES ||--o{ SCAN_ANOMALIES : "flagged at"
    SUPPORT_CASES ||--o{ SUPPORT_MESSAGES : "contains"
    SUPPORT_CASES ||--o{ SUPPORT_ATTACHMENTS : "has evidence"
    SUPPORT_MESSAGES |o--o{ SUPPORT_ATTACHMENTS : "attaches"
    TICKETS {
        uuid id PK
        uuid replaces_ticket_id FK
        uuid order_item_id
        uuid performance_seat_id
        uuid zone_inventory_id
        string status
    }
    TICKET_OWNERSHIPS {
        uuid id PK
        uuid ticket_id FK
    }
    CHECKINS {
        uuid id PK
        uuid ticket_id FK
        uuid gate_id FK
        string kid FK
    }
    GATES {
        uuid id PK
        string status
    }
    STAFF_ASSIGNMENTS {
        uuid id PK
        uuid gate_id FK
        string status
    }
    TICKET_SIGNING_KEYS {
        string kid PK
        string status
    }
    TICKET_TRANSFERS {
        uuid id PK
        uuid ticket_id FK
        string status
    }
    CHECKIN_EXCEPTIONS {
        uuid id PK
        uuid origin_checkin_id FK
        string status
    }
    GATE_DISPATCHES {
        uuid id PK
        uuid from_gate_id FK
        uuid to_gate_id FK
        string status
    }
    SCAN_ANOMALIES {
        uuid id PK
        uuid gate_id FK
        string type
        string status
    }
    SUPPORT_CASES {
        uuid id PK
        string status
    }
    SUPPORT_MESSAGES {
        uuid id PK
        uuid case_id FK
    }
    SUPPORT_ATTACHMENTS {
        uuid id PK
        uuid case_id FK
        uuid message_id FK
    }
```

Nguồn: [data-model](../06-modules/09-ticket-checkin/data-model.md).

### 9.2. MOD-10 RSL — 4 bảng

```mermaid
erDiagram
    TICKETS ||--o{ RESALE_LISTINGS : "listed_as"
    RESALE_LISTINGS ||--o{ RESALE_TRANSACTIONS : "sold_through"
    RESALE_TRANSACTIONS ||--o{ DISPUTES : "disputed_in"
    RESALE_RISK_CASES |o--o{ RESALE_TRANSACTIONS : "holds"
    RESALE_TRANSACTIONS }o--o| PAYMENTS : "paid_by"
    RESALE_TRANSACTIONS }o--o| TICKETS : "issues_new"
    RESALE_LISTINGS {
        uuid id PK
        uuid ticket_id FK
        uuid performance_id FK
        uuid seller_user_id FK
        varchar status
    }
    RESALE_TRANSACTIONS {
        uuid id PK
        uuid listing_id FK
        uuid buyer_user_id FK
        uuid seller_user_id FK
        uuid risk_case_id FK
        varchar status
    }
    DISPUTES {
        uuid id PK
        uuid resale_transaction_id FK
        uuid opened_by FK
        uuid resolved_by FK
        uuid approved_by FK
        varchar status
        varchar outcome
    }
    RESALE_RISK_CASES {
        uuid id PK
        uuid subject_user_id FK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/10-resale-marketplace/data-model.md).


## 10. Intelligence — schema `intelligence` (AIM)

### 10.1. MOD-11 AIM — 9 bảng

```mermaid
erDiagram
    ML_DATASETS ||--o{ ML_DATASETS : "parent_of"
    ML_MODELS ||--o{ ML_MODEL_VERSIONS : "has"
    ML_DATASETS ||--o{ ML_MODEL_VERSIONS : "trains"
    ML_MODEL_VERSIONS ||--o{ PREDICTIONS : "produces"
    ML_MODEL_VERSIONS ||--o{ ANOMALY_ALERTS : "scored_by (nullable)"
    REPORT_DEFINITIONS ||--o{ REPORT_RUNS : "schedules"
    REPORT_RUNS ||--o{ REPORT_EXPORTS : "exports"
    ANALYTICS_DAILY_FACTS }o--|| REPORT_RUNS : "read_by"
    ML_DATASETS {
        uuid id PK
        uuid parent_dataset_id FK
        varchar kind
        varchar status
    }
    ML_MODELS {
        uuid id PK
    }
    ML_MODEL_VERSIONS {
        uuid id PK
        uuid model_id FK
        uuid dataset_id FK
        varchar status
    }
    PREDICTIONS {
        uuid id PK
        uuid model_version_id FK
    }
    ANOMALY_ALERTS {
        uuid id PK
        varchar status
    }
    REPORT_DEFINITIONS {
        uuid id PK
        varchar status
    }
    REPORT_RUNS {
        uuid id PK
        uuid definition_id FK
        varchar status
    }
    REPORT_EXPORTS {
        uuid id PK
        uuid run_id FK
        varchar status
    }
    ANALYTICS_DAILY_FACTS {
        date fact_date PK
        uuid performance_id PK
        uuid zone_id PK
        uuid tier_id PK
    }
```

Nguồn: [data-model](../06-modules/11-ai-machine-learning/data-model.md).


## 11. Recovery — schema `recovery` (RCV, TTM)

### 11.1. MOD-12 RCV — 8 bảng

```mermaid
erDiagram
    INCIDENTS ||--o{ IMPACT_ASSESSMENTS : "assessed_by"
    INCIDENTS ||--o{ AFFECTED_BOOKINGS : "affects"
    INCIDENTS ||--o{ RECOVERY_PLANS : "resolved_by"
    RECOVERY_PLANS ||--o{ RECOVERY_OPTIONS : "offers"
    INCIDENTS ||--o{ INCIDENT_ACTIVITIES : "logs"
    RECOVERY_PLANS ||--o{ PLAN_APPROVALS : "approved_by (Deprecated)"
    RECOVERY_PLANS ||--o{ RECOVERY_OFFERS : "sends"
    RECOVERY_PLANS ||--o{ RECOVERY_PLANS : "parent_of"
    AFFECTED_BOOKINGS ||--o{ RECOVERY_OFFERS : "receives"
    RECOVERY_OPTIONS ||--o{ RECOVERY_OFFERS : "based_on"
    INCIDENTS {
        uuid id PK
        varchar reference_code UK
        varchar type
        varchar status
    }
    INCIDENT_ACTIVITIES {
        uuid id PK
        uuid incident_id FK
    }
    IMPACT_ASSESSMENTS {
        uuid id PK
        uuid incident_id FK
    }
    AFFECTED_BOOKINGS {
        uuid id PK
        uuid incident_id FK
    }
    RECOVERY_PLANS {
        uuid id PK
        uuid incident_id FK
        uuid parent_plan_id FK
        varchar status
    }
    RECOVERY_OPTIONS {
        uuid id PK
        uuid plan_id FK
    }
    RECOVERY_OFFERS {
        uuid id PK
        uuid plan_id FK
        uuid affected_booking_id FK
        varchar status
    }
    PLAN_APPROVALS {
        uuid id PK
        uuid plan_id FK
        varchar decision
    }
```

Nguồn: [data-model](../06-modules/12-adaptive-recovery/data-model.md). `PLAN_APPROVALS` là bảng **Deprecated (ADR-014)**, chỉ giữ để truy vết.

### 11.2. MOD-20 TTM — 5 bảng

```mermaid
erDiagram
    DOMAIN_EVENTS ||--o{ STATE_SNAPSHOTS : "folded_into"
    REPLAY_SESSIONS ||--o{ COMPENSATIONS : "evidence_for"
    INVESTIGATIONS ||--o{ REPLAY_SESSIONS : "uses"
    INVESTIGATIONS ||--o{ COMPENSATIONS : "proposes"
    CONSISTENCY_CHECKS }o--o| INVESTIGATIONS : "opens"
    STATE_SNAPSHOTS {
        uuid id PK
        varchar status
    }
    REPLAY_SESSIONS {
        uuid id PK
        varchar status
        varchar purpose
    }
    COMPENSATIONS {
        uuid id PK
        varchar type
        varchar status
    }
    INVESTIGATIONS {
        uuid id PK
        varchar code UK
        varchar status
    }
    CONSISTENCY_CHECKS {
        uuid id PK
        varchar status
    }
```

Nguồn: [data-model](../06-modules/20-transaction-time-machine/data-model.md).


## 12. Simulation — Digital Twin — schema `sim` (TWN)

### 12.1. MOD-19 TWN — 5 bảng

```mermaid
erDiagram
    SIM_SCENARIOS ||--o{ SIM_SCENARIOS : "parent_of"
    SIM_SCENARIOS ||--o{ SIM_RUNS : "executed_as"
    SIM_RUNS ||--o{ SIM_RUN_EVENTS : "records"
    SIM_RUNS ||--o{ SIM_RUNS : "baseline_of"
    SIM_RUNS ||--o{ SIM_CONFIG_PROMOTIONS : "promoted_from"
    SIM_DECISION_ANALYSES ||--o{ SIM_CONFIG_PROMOTIONS : "recommends"
    SIM_SCENARIOS {
        uuid id PK
        uuid parent_scenario_id FK
        text status
        text purpose
    }
    SIM_RUNS {
        uuid id PK
        uuid scenario_id FK
        uuid baseline_run_id FK
        text status
    }
    SIM_RUN_EVENTS {
        uuid run_id PK
        bigint seq PK
    }
    SIM_DECISION_ANALYSES {
        uuid id PK
    }
    SIM_CONFIG_PROMOTIONS {
        uuid id PK
        uuid run_id FK
        uuid decision_analysis_id FK
        text status
    }
```

Nguồn: [data-model](../06-modules/19-event-digital-twin/data-model.md).


## 13. Simulation — Performance Lab — schema `lab` (LAB)

### 13.1. MOD-13 LAB — 4 bảng

```mermaid
erDiagram
    LAB_TEST_SCENARIOS ||--o{ LAB_TEST_RUNS : "executed_as"
    LAB_DATASETS ||--o{ LAB_TEST_RUNS : "used_by"
    LAB_TEST_RUNS ||--o{ LAB_BENCHMARK_RESULTS : "produces"
    LAB_TEST_SCENARIOS {
        uuid id PK
        text type
        text status
    }
    LAB_DATASETS {
        uuid id PK
        text status
    }
    LAB_TEST_RUNS {
        uuid id PK
        uuid scenario_id FK
        uuid dataset_id FK
        text status
    }
    LAB_BENCHMARK_RESULTS {
        uuid id PK
        uuid run_id FK
    }
```

Nguồn: [data-model](../06-modules/13-performance-laboratory/data-model.md).


## 14. Platform — schema `ops` (OPS)

### 14.1. MOD-14 OPS — 9 bảng

```mermaid
erDiagram
    JOB_SCHEDULES ||--o{ JOBS : "spawns"
    NOTIFICATION_TEMPLATES ||--o{ NOTIFICATIONS : "rendered as"
    NOTIFICATIONS ||--o{ NOTIFICATION_DELIVERIES : "delivered via"
    JOB_SCHEDULES {
        uuid id PK
    }
    JOBS {
        uuid id PK
        uuid schedule_id FK
        text state
    }
    NOTIFICATION_TEMPLATES {
        uuid id PK
        text status
    }
    NOTIFICATIONS {
        uuid id PK
        uuid template_id FK
    }
    NOTIFICATION_DELIVERIES {
        uuid id PK
        uuid notification_id FK
        text status
    }
    FEATURE_FLAGS {
        text key PK
    }
    SYSTEM_LIMITS {
        text key PK
    }
    MAINTENANCE_WINDOWS {
        uuid id PK
        text status
    }
    RECOVERY_RUNS {
        uuid id PK
        text status
    }
```

Nguồn: [data-model](../06-modules/14-infrastructure-devops/data-model.md).


## 15. Ghi chú đọc sơ đồ

- Tên thực thể trong Mermaid viết HOA; bảng vật lý là `snake_case` số nhiều. Bảng schema `sim`/`lab` hiển thị dạng `SIM_RUNS`, `LAB_TEST_RUNS` vì Mermaid không cho phép dấu chấm trong tên thực thể; bảng schema `ops` hiển thị không tiền tố (`JOBS`, `NOTIFICATIONS`) theo đúng sơ đồ của MOD-14.
- Nhãn quan hệ được chép nguyên từ sơ đồ module (đặt trong ngoặc kép). Quan hệ tới bảng ngoài module không có nghĩa là có FK vật lý — xem [relationships.md](relationships.md) quy tắc R1–R6.
- Cột `approval_request_id` (tham chiếu engine phê duyệt ACC) không vẽ thành quan hệ vì là tham chiếu logic chéo schema ([domain-model §2.1](../08-system-design/domain-model.md#21-tham-chiếu-phê-duyệt-approval_request_id)).
- Sơ đồ có thể lệch với file module nếu module sửa sau ngày 20/12/2026; file module là nguồn gốc — chạy lại script để cập nhật.

# Data Model — MOD-07 Dynamic Pricing Engine (PRC)

> Bảng sở hữu theo [domain-model.md](../../08-system-design/domain-model.md) (cập nhật đặc tả v2): `price_tables`, `price_rules`, `price_history`, `price_locks`, `voucher_redemptions`, `pricing_policies`, `price_adjustments`; **đề xuất thêm** `pricing_usage_counters` (chưa có trong domain-model — cần bổ sung). **Đề xuất, chưa tạo database.**
> **ADR-014:** `promotions`, `vouchers` thuộc **MOD-02 EVT** (cấu hình khuyến mãi, đặc tả §2.7). PRC chỉ **đọc** qua port đọc của EVT (`PromotionReadPort`, cùng PostgreSQL, quyền SELECT) và không ghi hai bảng này; bộ đếm lượt/số lượng/ngân sách chuyển sang `pricing_usage_counters` của PRC. Mục §2.5–§2.6 giữ đặc tả cột bản trước làm đầu vào cho MOD-02.
> Quy ước: UUID PK, tiền BIGINT VND, tỉ lệ lưu **basis point** (INT, 10.000 = 100%), `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`, `version` (optimistic lock).

## 1. ER

```mermaid
erDiagram
    PERFORMANCES ||--o{ PRICE_TABLES : priced_by
    TICKET_TIERS ||--o{ PRICE_TABLES : priced_by
    PRICE_TABLES ||--o{ PRICE_RULES : has
    PRICE_TABLES ||--o{ PRICE_HISTORY : records
    PRICE_HISTORY ||--o{ PRICE_LOCKS : snapshot_of
    SEAT_HOLD_ITEMS ||--o{ PRICE_LOCKS : locked_by
    ORDER_ITEMS ||--o| PRICE_LOCKS : snapshot_for
    PERFORMANCES ||--o{ PRICING_POLICIES : governed_by
    PRICING_POLICIES ||--o{ PRICE_ADJUSTMENTS : proposes
    PRICE_ADJUSTMENTS ||--o| PRICE_HISTORY : applied_as
    APPROVAL_REQUESTS ||--o| PRICING_POLICIES : approves
    PROMOTIONS ||--o{ VOUCHER_REDEMPTIONS : consumed_by
    VOUCHERS ||--o{ VOUCHER_REDEMPTIONS : redeemed_in
    ORDERS ||--o{ VOUCHER_REDEMPTIONS : applies

    PRICE_TABLES {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
        int table_version
        varchar status
        varchar pricing_mode
        bigint base_price_vnd
        bigint floor_price_vnd
        bigint ceiling_price_vnd
        boolean pricing_frozen
        uuid approval_request_id
        text change_reason
        int version
    }
    PRICE_RULES {
        uuid id PK
        uuid price_table_id FK
        varchar rule_type
        jsonb config
        boolean enabled
    }
    PRICE_HISTORY {
        uuid id PK
        uuid price_table_id FK
        uuid performance_id FK
        uuid ticket_tier_id FK
        uuid zone_id
        varchar price_point_key
        bigint old_price_vnd
        bigint new_price_vnd
        varchar reason
        text change_reason
        uuid price_adjustment_id FK
        jsonb factors
        timestamptz created_at
    }
    PRICE_LOCKS {
        uuid id PK
        uuid seat_hold_id FK
        uuid seat_hold_item_id FK
        smallint unit_index
        uuid price_history_id FK
        varchar price_point_key
        varchar variant
        uuid sales_phase_id
        uuid pricing_policy_id
        uuid zone_inventory_id
        bigint list_price_vnd
        varchar status
        uuid order_id
        uuid order_item_id
        jsonb snapshot
    }
    PRICING_POLICIES {
        uuid id PK
        uuid event_id FK
        uuid performance_id FK
        int policy_version
        varchar status
        jsonb strategies
        int max_increase_ratio_bp
        int max_step_ratio_bp
        int min_change_interval_seconds
        uuid approval_request_id
        timestamptz effective_from
        int version
    }
    PRICE_ADJUSTMENTS {
        uuid id PK
        uuid pricing_policy_id FK
        uuid performance_id FK
        varchar price_point_key
        bigint old_price_vnd
        bigint proposed_price_vnd
        bigint applied_price_vnd
        varchar outcome
        varchar reason_code
        text change_reason
        jsonb factors
        timestamptz created_at
    }
    PRICING_USAGE_COUNTERS {
        varchar subject_type PK
        uuid subject_id PK
        int used_count
        int used_quantity
        bigint used_budget_vnd
        int version
    }
    VOUCHER_REDEMPTIONS {
        uuid id PK
        uuid promotion_id FK
        uuid voucher_id FK
        uuid order_id FK
        uuid user_id FK
        int quantity
        bigint discount_vnd
        varchar status
        jsonb promotion_terms_snapshot
    }
    PROMOTIONS {
        uuid id PK
        uuid event_id FK
    }
    VOUCHERS {
        uuid id PK
        uuid promotion_id FK
    }
```

`PROMOTIONS`, `VOUCHERS`, `APPROVAL_REQUESTS`, `ORDER_ITEMS`, `SEAT_HOLD_ITEMS`, `PERFORMANCES`, `TICKET_TIERS` là bảng của module khác (EVT, ACC, BKG) — chỉ vẽ khóa để thể hiện quan hệ.

## 2. Bảng

### 2.1. `price_tables` (một dòng = một phiên bản giá của một tier trong một performance)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `performance_id`, `ticket_tier_id`, `organization_id` | uuid | N | FK (MOD-02, MOD-01) |
| `table_version` | int | N | `UNIQUE (performance_id, ticket_tier_id, table_version)` |
| `status` | varchar(20) | N | CHECK IN (`DRAFT`,`PENDING_APPROVAL`,`PUBLISHED`,`SUPERSEDED`,`ARCHIVED`,`DISCARDED`) |
| `pricing_mode` | varchar(8) | N | CHECK IN (`STATIC`,`DYNAMIC`) |
| `base_price_vnd`, `floor_price_vnd`, `ceiling_price_vnd` | bigint | N | `CHECK (floor_price_vnd > 0 AND floor_price_vnd <= base_price_vnd AND base_price_vnd <= ceiling_price_vnd)` |
| `submitted_by`, `approved_by`, `approved_at`, `approval_comment` | | Y | CHECK `approved_by IS NULL OR approved_by <> submitted_by`; điền từ kết quả engine MOD-01 |
| `published_at` | timestamptz | Y | |
| `pricing_frozen`, `frozen_reason`, `frozen_by`, `frozen_at` | | N/Y | Cột vận hành, đổi được khi PUBLISHED |
| `approval_request_id` | uuid | Y | Tham chiếu `approval_requests` (MOD-01) khi `PENDING_APPROVAL` |
| `change_reason` | varchar(500) | Y | Bắt buộc khi thay phiên bản PUBLISHED của suất đang bán (BR-PRC-042) |
| audit fields, `version` | | N | |

Index/constraint: `UNIQUE (performance_id, ticket_tier_id) WHERE status = 'PUBLISHED'`; trigger chặn UPDATE cột giá/mode khi `status <> 'DRAFT'` (BR-PRC-027).

### 2.2. `price_rules`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `price_table_id` | uuid | N | FK; `UNIQUE (price_table_id, rule_type)` |
| `rule_type` | varchar(12) | N | CHECK IN (`ZONE`,`ROW`,`SEAT`,`SALES_PHASE`,`MEMBER`,`GROUP`,`EARLY_BIRD`); `TIME`,`INVENTORY`,`DEMAND` Deprecated (ADR-014) → `pricing_policies.strategies` (giữ trong CHECK để đọc dữ liệu cũ, không tạo mới) |
| `config` | jsonb | N | ZONE: `{zones:[{zoneId, basePriceVnd}]}`; ROW: `{rows:[{rowId, deltaBp?, deltaVnd?}]}`; SEAT: `{seats:[{mapSeatId, deltaBp?, deltaVnd?, fixedPriceVnd?}]}` (≤ 5.000); SALES_PHASE: `{phases:[{salesPhaseId, ticketTierIds?, multiplierBp?, absolutePriceVnd?}]}`; MEMBER: `{eligibleTiers[], multiplierBp?, priceVnd?}`; GROUP: `{tiers:[{minQuantity, multiplierBp?, priceVnd?}]}`; EARLY_BIRD: `{validUntil?, quantityLimit?, multiplierBp?, priceVnd?}` — validation [validations.md](validations.md) §6 |
| `enabled` | boolean | N | |
| audit fields | | N | Bất biến khi phiên bản ≠ DRAFT (trigger) |

### 2.3. `price_history` (append-only)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK (UUIDv7 — cũng là `priceVersion` gửi cho client) |
| `price_table_id`, `performance_id`, `ticket_tier_id` | uuid | N | FK |
| `zone_id` | uuid | Y | Khu (điểm giá hạng × khu); null = điểm giá hạng |
| `price_point_key` | varchar(80) | N | `T:<tierId>` hoặc `T:<tierId>/Z:<zoneId>` |
| `price_adjustment_id` | uuid | Y | FK `price_adjustments` (thay đổi do chính sách/thủ công) |
| `change_reason` | varchar(500) | Y | Lý do văn bản (bắt buộc với thay đổi thủ công — BR-PRC-042) |
| `old_price_vnd` | bigint | Y | Null với bản ghi đầu |
| `new_price_vnd` | bigint | N | CHECK > 0 |
| `reason` | varchar(12) | N | CHECK IN (`PUBLISH`,`TIME`,`INVENTORY`,`DEMAND`,`POLICY`,`SALES_PHASE`,`FREEZE`,`UNFREEZE`) |
| `factors` | jsonb | Y | `{mTimeBp, mInventoryBp, mDemandBp, signals:{velocity, remainingRatioBp, queueBacklog}, stepCapped, clamped}` — chỉ nội bộ |
| `actor_id` | uuid | Y | Null khi do job |
| `created_at` | timestamptz | N | |

Index: `(performance_id, price_point_key, created_at DESC)` (giá hiện hành của điểm giá = dòng mới nhất). DB role ứng dụng: chỉ INSERT/SELECT (BR-PRC-004).

### 2.4. `price_locks`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `seat_hold_id`, `seat_hold_item_id` | uuid | N | FK (MOD-04); `UNIQUE (seat_hold_item_id, unit_index)` |
| `unit_index` | smallint | N | CHECK ≥ 1, bắt đầu từ 1 trong từng hold item. Kiểm ≤ quantity dưới khóa hold. UNIQUE(order_item_id) khi đã gắn đơn |
| `performance_seat_id`, `zone_inventory_id` | uuid | Y | XOR theo seat_hold_item_id, cùng suất, không đặt unique trên khu |
| `performance_id`, `ticket_tier_id` | uuid | N | Cùng suất và hạng của dòng hold |
| `price_table_id`, `price_history_id` | uuid | Y | Cả hai null khi và chỉ khi variant FREE, cả hai bắt buộc với giá bán thông thường |
| `list_price_vnd` | bigint | N | CHECK ≥ 0 và (list_price_vnd = 0) = (variant = FREE), bất biến |
| `price_point_key` | varchar(80) | N | Điểm giá đã dùng; `priceVersion` client gửi so theo khóa này |
| `variant` | varchar(12) | N | CHECK IN (`STANDARD`,`MEMBER`,`GROUP`,`EARLY_BIRD`,`FREE`) |
| `eligibility_snapshot` | jsonb | Y | Ví dụ `{membershipTier:"GOLD", groupSize:4}` |
| `sales_phase_id` | uuid | Y | Đợt mở bán áp dụng (MOD-02) |
| `pricing_policy_id` | uuid | Y | Chính sách `ACTIVE` lúc khóa |
| `status` | varchar(10) | N | CHECK IN (`ACTIVE`,`CONSUMED`,`RELEASED`) |
| `order_id`, `order_item_id` | uuid | Y | Điền khi BKG tạo đơn từ hold (MOD-04) |
| `snapshot` | jsonb | Y | Ảnh chụp giá (BR-PRC-040), điền một lần khi tạo đơn; CHECK `status <> 'CONSUMED' OR snapshot IS NOT NULL` |
| `locked_at`, `closed_at` | timestamptz | N/Y | |

Index: `(seat_hold_id)`, `(order_id)`, `(performance_id, price_point_key, status)` cho phân tích chuyển đổi. Trigger: chặn UPDATE `list_price_vnd`, `snapshot` khi đã khác null (BR-PRC-039, BR-PRC-040).

### 2.5. `promotions` — thuộc MOD-02 EVT (ADR-014)

> PRC chỉ đọc. Cột `quantity_used`, `budget_used_vnd` bên dưới **không** dùng nữa — thay bằng `pricing_usage_counters` (§2.10). `type` `FLASH_SALE`, `EARLY_BIRD` của bản trước: flash sale cấu hình ở MOD-02; Early Bird thành biến thể giá của PRC (FEAT-PRC-011).


| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `organization_id`, `event_id` | uuid | N | FK |
| `performance_ids` | uuid[] | Y | Null = mọi performance của event |
| `ticket_tier_ids` | uuid[] | Y | Null = mọi tier |
| `type` | varchar(12) | N | CHECK IN (`VOUCHER`,`GROUP`,`FLASH_SALE`,`EARLY_BIRD`,`MEMBER`) |
| `name`, `public_description` | varchar(120), text | N | Hiển thị cho khách (BR-PRC-007) |
| `scope` | varchar(5) | N | CHECK IN (`ITEM`,`ORDER`) |
| `benefit_type` | varchar(24) | N | CHECK IN (`PERCENT`,`FIXED_PER_TICKET`,`FIXED_PER_ORDER`,`FIXED_PRICE_PER_TICKET`) |
| `benefit_value` | bigint | N | bp khi PERCENT (1–10.000), VND khi còn lại; CHECK > 0 |
| `max_discount_vnd` | bigint | Y | Trần giảm của ưu đãi |
| `group_tiers` | jsonb | Y | GROUP: `[{minQuantity, benefitValue}]` |
| `eligible_member_tiers` | text[] | Y | MEMBER |
| `requires_code` | boolean | N | true với VOUCHER |
| `stackable` | boolean | N | |
| `exclusivity_group` | varchar(32) | Y | |
| `valid_from`, `valid_until` | timestamptz | N/Y | CHECK `valid_from < valid_until` |
| `quantity_limit`, `quantity_used` | int | Y/N | `CHECK (quantity_used >= 0 AND (quantity_limit IS NULL OR quantity_used <= quantity_limit))` |
| `budget_vnd`, `budget_used_vnd` | bigint | Y/N | `CHECK (budget_used_vnd >= 0 AND (budget_vnd IS NULL OR budget_used_vnd <= budget_vnd))` |
| `max_per_user` | int | N | Mặc định 1 |
| `restore_on_refund` | boolean | N | Mặc định false (D-PRC-03) |
| `status` | varchar(16) | N | CHECK IN (`DRAFT`,`PENDING_APPROVAL`,`SCHEDULED`,`ACTIVE`,`SUSPENDED`,`ENDED`,`CANCELLED`) |
| `submitted_by`, `approved_by`, `suspended_by`, `suspended_reason` | | Y | CHECK `approved_by <> submitted_by` |
| audit fields, `version` | | N | |

Index: `(event_id, status)`, `(status, valid_from, valid_until)` cho tra cứu ứng viên.

### 2.6. `vouchers` — thuộc MOD-02 EVT (ADR-014)

> PRC chỉ đọc. `redeemed_count` không dùng nữa — thay bằng `pricing_usage_counters` (`subject_type = VOUCHER`).


| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `promotion_id` | uuid | N | FK |
| `code` | varchar(32) | N | Lưu chữ hoa; `UNIQUE (code)` toàn nền tảng |
| `max_redemptions`, `redeemed_count` | int | N | `CHECK (redeemed_count >= 0 AND redeemed_count <= max_redemptions)` |
| `assigned_user_id` | uuid | Y | Mã cá nhân |
| `status` | varchar(10) | N | CHECK IN (`ACTIVE`,`DISABLED`) |
| audit fields, `version` | | N | |

### 2.7. `voucher_redemptions` (lượt dùng của **mọi** promotion có giới hạn, có hoặc không có mã)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `promotion_id` | uuid | N | FK |
| `voucher_id` | uuid | Y | Null với promotion tự động |
| `order_id`, `user_id` | uuid | N | FK (MOD-04, MOD-01); `UNIQUE (order_id, promotion_id)` (BR-PRC-014) |
| `quantity` | smallint | N | Số vé được giảm (1–6) |
| `discount_vnd` | bigint | N | CHECK ≥ 0 |
| `status` | varchar(10) | N | CHECK IN (`RESERVED`,`COMMITTED`,`RELEASED`,`REVERSED`) |
| `eligibility_snapshot` | jsonb | Y | Ví dụ `{membershipTier:"GOLD"}` |
| `promotion_terms_snapshot` | jsonb | N | Điều khoản khuyến mãi tại lúc áp (tên, loại, giá trị, `restore_on_refund`) — không phụ thuộc thay đổi sau đó ở MOD-02 |
| `reserved_at`, `committed_at`, `released_at` | timestamptz | | |

Index: `(promotion_id, user_id) WHERE status IN ('RESERVED','COMMITTED')` (giới hạn mỗi user); `(order_id)`.

### 2.8. `pricing_policies`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `organization_id`, `event_id` | uuid | N | FK (MOD-01, MOD-02) |
| `performance_id` | uuid | Y | Null = mọi suất của sự kiện |
| `policy_version` | int | N | `UNIQUE (event_id, performance_id, policy_version)` |
| `status` | varchar(18) | N | CHECK IN (`DRAFT`,`PENDING_APPROVAL`,`APPROVED`,`ACTIVE`,`SUPERSEDED`,`RETIRED`,`DISCARDED`) |
| `strategies` | jsonb | N | `[{type, enabled, config}]`, `type` ∈ `SALES_VELOCITY`,`TIME_TO_EVENT`,`OCCUPANCY`,`REMAINING_SEATS`,`ZONE_DEMAND`,`SLOW_ZONE_DISCOUNT` |
| `max_increase_ratio_bp`, `max_step_ratio_bp` | int | N | CHECK `0 ≤ max_increase_ratio_bp ≤ 10000`, `100 ≤ max_step_ratio_bp ≤ 1000`; giới hạn nền tảng kiểm ở domain |
| `min_change_interval_seconds`, `evaluation_interval_seconds` | int | N | CHECK `evaluation_interval_seconds <= min_change_interval_seconds` |
| `effective_from`, `effective_until` | timestamptz | N/Y | CHECK `effective_from < effective_until` |
| `change_reason`, `submit_note`, `rejection_reason`, `retire_reason` | varchar(500)/(1000) | Y | |
| `approval_request_id` | uuid | Y | FK `approval_requests` (MOD-01) |
| `submitted_by`, `submitted_at`, `approved_by`, `approved_at`, `activated_at`, `retired_at` | | Y | CHECK `approved_by IS NULL OR approved_by <> submitted_by` |
| `last_simulation` | jsonb | Y | Tóm tắt lần mô phỏng gần nhất (đính kèm request duyệt) |
| audit fields, `version` | | N | |

Index/constraint: `UNIQUE (performance_id) WHERE status = 'ACTIVE'` (một chính sách `ACTIVE` mỗi suất; chính sách cấp sự kiện được trải xuống từng suất khi kích hoạt); `(status, effective_from)` cho job kích hoạt. Trigger: chặn UPDATE `strategies`/tham số khi `status <> 'DRAFT'`.

### 2.9. `price_adjustments` (append-only)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK (UUIDv7) |
| `pricing_policy_id` | uuid | Y | Null với thay đổi thủ công |
| `performance_id`, `price_table_id`, `ticket_tier_id` | uuid | N | FK |
| `zone_id`, `price_point_key` | uuid, varchar(80) | Y/N | |
| `old_price_vnd`, `proposed_price_vnd` | bigint | N | |
| `applied_price_vnd` | bigint | Y | Null khi không áp dụng |
| `outcome` | varchar(28) | N | CHECK IN (`APPLIED`,`CAPPED`,`SKIPPED_INTERVAL`,`SKIPPED_FROZEN`,`SKIPPED_INSUFFICIENT_DATA`,`MANUAL`) |
| `reason_code` | varchar(20) | N | `POLICY`, `SALES_PHASE`, `PUBLISH`, `FREEZE`, `UNFREEZE`, `RETIRE` |
| `change_reason` | varchar(500) | Y | Bắt buộc khi `outcome = MANUAL` |
| `factors` | jsonb | Y | `{mTimeBp, mOccupancyBp, mRemainingBp, mVelocityBp, mZoneBp, mSlowBp, signals:{...}, increaseCapped, stepCapped, clamped}` — chỉ nội bộ |
| `job_run_id`, `actor_id` | uuid | Y | |
| `created_at` | timestamptz | N | |

Chỉ ghi khi đề xuất khác giá hiện hành ≥ 1 đơn vị làm tròn (không ghi các chu kỳ "không đổi"), và `SKIPPED_INSUFFICIENT_DATA` chỉ ghi khi trạng thái đủ/thiếu mẫu của khu thay đổi. Index: `(performance_id, created_at DESC)`, `(pricing_policy_id, created_at)`. DB role ứng dụng: chỉ INSERT/SELECT.

### 2.10. `pricing_usage_counters` (đề xuất mới — cần bổ sung domain-model)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `subject_type` | varchar(12) | N | CHECK IN (`PROMOTION`,`VOUCHER`,`EARLY_BIRD`); PK cùng `subject_id` |
| `subject_id` | uuid | N | `promotions.id` / `vouchers.id` (MOD-02) hoặc `price_rules.id` (EARLY_BIRD) |
| `used_count` | int | N | Số redemption `RESERVED`+`COMMITTED` (hoặc số lock Early Bird `ACTIVE`+`CONSUMED`); CHECK ≥ 0 |
| `used_quantity` | int | N | Số vé được giảm; CHECK ≥ 0 |
| `used_budget_vnd` | bigint | N | CHECK ≥ 0 |
| `version`, `updated_at` | | N | |

Dòng tạo lười (INSERT … ON CONFLICT DO NOTHING) ở lần áp đầu tiên. Giới hạn đọc từ MOD-02 (hoặc `price_rules.config` với Early Bird) và kiểm trong câu UPDATE có điều kiện (BR-PRC-015). Đối soát: job so `used_*` với tổng `voucher_redemptions`/`price_locks` mỗi giờ, lệch → cảnh báo (không tự sửa).

## 3. Ownership, lifecycle, transaction

| Transaction | Bảng | Ghi chú |
|---|---|---|
| Publish | `price_tables`, `price_history`, `outbox_messages` | |
| Tính lại giá động | `price_history`, `outbox_messages` | Advisory lock theo performance |
| Tạo hold (BKG sở hữu tx) | `seat_holds`, `seat_hold_items`, `performance_seats`, **`price_locks`**, **`pricing_usage_counters`** (Early Bird) | D-PRC-02 |
| Tạo đơn (BKG sở hữu tx) | `orders`, `order_items`, **`pricing_usage_counters`, `voucher_redemptions`, `price_locks` (ACTIVE + snapshot, chỉ CONSUMED khi hold CONVERTED)**; đọc `promotions`, `vouchers` (EVT) | Thứ tự khóa PROMOTION → VOUCHER |
| Commit/release | `voucher_redemptions`, `pricing_usage_counters` (+ outbox) | Consumer event |
| Gửi duyệt chính sách | `pricing_policies` (+ gọi engine MOD-01 tạo `approval_requests` cùng transaction) | |
| Kết quả phê duyệt | `pricing_policies` hoặc `price_tables`, `price_history`, outbox (`pricing.policy.approved`, `pricing.price.changed`) | Consumer idempotent |
| Job chính sách | `price_adjustments`, `price_history`, outbox | Advisory lock theo performance |

| Dữ liệu | Lưu giữ |
|---|---|
| `price_history`, `price_tables`, `pricing_policies`, `price_adjustments` | Vĩnh viễn (bằng chứng minh bạch, kiểm toán) |
| `price_locks` | `RELEASED`: 24 tháng rồi lưu trữ lạnh; `CONSUMED` (chứa ảnh chụp giá): theo thời hạn chứng từ kế toán (cần xác nhận pháp lý) |
| `voucher_redemptions` | Theo thời hạn lưu chứng từ kế toán (cần xác nhận pháp lý) |

Cột BKG liên quan (MOD-04 sở hữu): `order_items.unit_price`, `discount_amount`, `fee_amount`, `final_amount` (DD-01) — PRC trả breakdown để BKG ghi (BR-PRC-029); ảnh chụp đầy đủ nằm ở `price_locks.snapshot` (BR-PRC-040). Phí: `orders.fee_amount`, `fee_policy_version` (PAY → BKG).

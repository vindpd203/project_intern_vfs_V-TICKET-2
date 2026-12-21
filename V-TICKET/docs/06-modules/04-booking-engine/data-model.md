# Data Model — MOD-04 Booking Engine

> **Dự kiến (Proposed)** — chưa có migration có phiên bản. Quy ước: bảng `snake_case` số nhiều, PK UUID (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit `created_at, created_by, updated_at, updated_by`, `version` cho optimistic lock.
> Tổng hợp: [ERD.md](../../09-database/ERD.md), [data-dictionary.md](../../09-database/data-dictionary.md), [constraints.md](../../09-database/constraints.md), [indexing-strategy.md](../../09-database/indexing-strategy.md).

## 1. Ownership

| Bảng | Owner | Module khác được | Ghi chú |
|---|---|---|---|
| `performance_seats` | BKG | Đọc qua service interface (MOD-06/12/15/17/18), không ghi | Nguồn sự thật trạng thái ghế (ADR-002) |
| `seat_holds`, `seat_hold_items` | BKG | MOD-15/MOD-12 tạo qua API-BKG-020 | |
| `orders`, `order_items` | BKG | MOD-08, MOD-09 đọc qua service/event | |
| `performance_zone_inventories` | BKG (đề xuất mới — đặc tả v2 §4.1) | Đọc qua service interface (MOD-02 thống kê, MOD-13 load test) | Bộ đếm vé khu đứng theo suất diễn (INV-009); cần bổ sung vào domain-model §2 |
| `order_anomalies` | BKG (đề xuất mới — đặc tả v2 §4.4) | MOD-20 đọc (timeline), MOD-14 nhận event để thông báo | Đơn bất thường cần người xử lý; cần bổ sung vào domain-model §2 |
| `kernel.idempotency_records` | Shared Kernel (định nghĩa duy nhất: [data-dictionary §3](../../09-database/data-dictionary.md#3-shared-kernel-schema-kernel)) | Mọi module có endpoint `Idempotency-Key` ghi qua `IdempotencyService` dùng chung, `scope` = mã module | BKG dùng `scope = 'BKG'`; bảng không thuộc BKG |
| `outbox_messages`, `audit_logs` | Shared kernel | BKG ghi trong transaction của mình | Không thuộc module |

## 2. ER Diagram

```mermaid
erDiagram
    PERFORMANCES ||--o{ PERFORMANCE_SEATS : inventories
    MAP_SEATS ||--o{ PERFORMANCE_SEATS : instantiated_as
    TICKET_TIERS ||--o{ PERFORMANCE_SEATS : priced_by
    USERS ||--o{ SEAT_HOLDS : creates
    PERFORMANCES ||--o{ SEAT_HOLDS : scoped_to
    SEAT_HOLDS ||--|{ SEAT_HOLD_ITEMS : includes
    PERFORMANCE_SEATS ||--o{ SEAT_HOLD_ITEMS : held_in
    SEAT_HOLDS ||--o| ORDERS : converts_to
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PERFORMANCE_SEATS ||--o{ ORDER_ITEMS : sold_as
    USERS ||--o{ IDEMPOTENCY_RECORDS : sends
    PERFORMANCES ||--o{ PERFORMANCE_ZONE_INVENTORIES : stocks
    MAP_SECTIONS ||--o{ PERFORMANCE_ZONE_INVENTORIES : instantiated_as
    PERFORMANCE_ZONE_INVENTORIES ||--o{ SEAT_HOLD_ITEMS : held_in
    PERFORMANCE_ZONE_INVENTORIES ||--o{ ORDER_ITEMS : sold_as
    SALES_PHASES ||--o{ SEAT_HOLDS : sold_in
    ORDERS ||--o{ ORDER_ANOMALIES : flagged_by

    PERFORMANCE_SEATS {
        uuid id PK
        uuid performance_id FK
        uuid map_seat_id FK
        uuid ticket_tier_id FK
        varchar section_code
        varchar row_label
        varchar seat_number
        varchar status
        varchar block_reason
        uuid blocked_by
        varchar reserved_for
        boolean view_restricted
        uuid allocated_phase_id
        uuid hold_id FK
        uuid order_item_id FK
        int version
        timestamptz status_changed_at
    }
    SEAT_HOLDS {
        uuid id PK
        uuid performance_id FK
        uuid user_id FK
        varchar hold_type
        varchar status
        smallint seat_count
        timestamptz expires_at
        timestamptz payment_deadline_at
        uuid payment_id
        varchar source_ref
        uuid admission_token_id
        uuid sales_phase_id
        uuid quota_bucket_id
        smallint quota_quantity
        smallint swap_count
        varchar end_reason
        timestamptz ended_at
        int version
    }
    SEAT_HOLD_ITEMS {
        uuid id PK
        uuid hold_id FK
        uuid performance_id FK
        uuid performance_seat_id FK
        uuid zone_inventory_id FK
        smallint quantity
        varchar seat_group_key
        boolean is_active
        timestamptz released_at
    }
    ORDERS {
        uuid id PK
        varchar order_code
        uuid user_id FK
        uuid performance_id FK
        uuid event_id
        uuid organization_id
        uuid hold_id FK
        varchar order_type
        uuid sales_phase_id
        varchar status
        bigint subtotal_amount
        bigint discount_amount
        bigint fee_amount
        bigint total_amount
        bigint refunded_amount
        int fee_policy_version
        int pricing_version
        varchar applied_voucher_code
        timestamptz confirmed_at
        uuid approval_request_id
        timestamptz expires_at
        uuid payment_id
        timestamptz paid_at
        int version
    }
    ORDER_ITEMS {
        uuid id PK
        uuid order_id FK
        uuid performance_id FK
        uuid performance_seat_id FK
        uuid zone_inventory_id FK
        uuid ticket_tier_id FK
        varchar attendee_name
        varchar attendee_email
        bigint unit_price
        bigint discount_amount
        bigint fee_amount
        bigint final_amount
        varchar status
        uuid replaces_item_id FK
    }
    PERFORMANCE_ZONE_INVENTORIES {
        uuid id PK
        uuid performance_id FK
        uuid map_section_id FK
        uuid ticket_tier_id FK
        varchar section_code
        int capacity
        int held_qty
        int sold_qty
        int blocked_qty
        int reserved_qty
        int version
    }
    ORDER_ANOMALIES {
        uuid id PK
        uuid order_id FK
        uuid hold_id
        uuid payment_id
        varchar category
        varchar rule_code
        varchar status
        uuid assignee_id
        varchar resolution
        uuid support_case_id
        timestamptz detected_at
        timestamptz resolved_at
        int version
    }
    IDEMPOTENCY_RECORDS {
        uuid id PK
        varchar scope
        uuid user_id FK
        varchar endpoint
        varchar idempotency_key
        char request_hash
        varchar status
        int response_status
        jsonb response_body
        varchar resource_type
        uuid resource_id
        timestamptz expires_at
    }
```

## 3. Chi tiết bảng

### 3.1. `performance_seats`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `performance_id` | uuid | N | FK `performances(id)` (EVT) |
| `map_seat_id` | uuid | N | FK `map_seats(id)` (MAP) |
| `ticket_tier_id` | uuid | N | FK `ticket_tiers(id)` |
| `section_code`, `row_label`, `seat_number` | varchar(32) | N | Denormalize từ MAP (bất biến — INV-008) để hiển thị/lọc |
| `status` | varchar(16) | N | CHECK IN (`AVAILABLE`,`HELD`,`PAYMENT_PENDING`,`SOLD`,`BLOCKED`,`MAINTENANCE`,`RESERVED`,`RECOVERY_HOLD`) — 8 trạng thái đặc tả v2 (domain-model §3.4) |
| `block_reason` | varchar(24) | Y | CHECK IN (`PRODUCTION`,`INCIDENT`,`QUOTA`,`NOT_FOR_SALE`,`WITHHELD_AFTER_REFUND`,`MAINTENANCE`); CHECK `(status IN ('BLOCKED','MAINTENANCE')) = (block_reason IS NOT NULL)`; CHECK `(status = 'MAINTENANCE') = (block_reason = 'MAINTENANCE')` (khi khác null). Giá trị `OBSTRUCTED`, `RECOVERY_RESERVED` của vòng 1: Deprecated (ADR-014) |
| `blocked_by` | uuid | Y | User thực hiện khóa/bảo trì/để dành |
| `reserved_for` | varchar(200) | Y | Mô tả đối tượng để dành (vé mời, nhà tài trợ, nội bộ); CHECK `(status='RESERVED') = (reserved_for IS NOT NULL)` |
| `view_restricted` | boolean | N | Default false; chép từ thuộc tính che khuất tầm nhìn của `map_seats` khi khởi tạo — **thuộc tính**, không phải trạng thái |
| `allocated_phase_id` | uuid | Y | Đợt bán được dành ghế (`sales_phases.id`, MOD-02); ghế của đợt chưa mở ở `BLOCKED/QUOTA` (FEAT-BKG-021) |
| `hold_id` | uuid | Y | FK `seat_holds(id)`; CHECK `(status IN ('HELD','PAYMENT_PENDING','RECOVERY_HOLD')) = (hold_id IS NOT NULL)` |
| `order_item_id` | uuid | Y | FK `order_items(id)`; CHECK `status <> 'SOLD' OR order_item_id IS NOT NULL` |
| `version` | int | N | Default 0, +1 mỗi lần đổi trạng thái |
| `status_changed_at` | timestamptz | N | |
| audit | | | `created_at, created_by, updated_at, updated_by` |

CHECK liên kết theo trạng thái (domain-model §3.4): `AVAILABLE` ⇒ `hold_id`, `order_item_id`, `block_reason`, `reserved_for` đều null; `SOLD` ⇒ `hold_id` null. Trạng thái `RECOVERY_HOLD` chỉ khi hold có `hold_type = 'RECOVERY'` và `HELD` chỉ khi hold `CUSTOMER`/`ALLOCATION` — kiểm tra ở domain (khác bảng, không CHECK được).

Unique `(performance_id, map_seat_id)`. Index: `(performance_id, status)`; `(allocated_phase_id) WHERE allocated_phase_id IS NOT NULL`; `(performance_id, ticket_tier_id, status)` cho inventory summary; `(hold_id) WHERE hold_id IS NOT NULL`.

### 3.2. `seat_holds`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK; unique `(id, performance_id)` cho FK tổ hợp |
| `performance_id` | uuid | N | FK `performances(id)` |
| `user_id` | uuid | Y | FK `users(id)`; CHECK `hold_type <> 'CUSTOMER' OR user_id IS NOT NULL` |
| `hold_type` | varchar(16) | N | CHECK IN (`CUSTOMER`,`RECOVERY`,`ALLOCATION`) |
| `status` | varchar(16) | N | CHECK IN (`ACTIVE`,`PAYMENT_PENDING`,`CONVERTED`,`RELEASED`,`EXPIRED`) |
| `seat_count` | smallint | N | CHECK `seat_count BETWEEN 1 AND 6` (giới hạn 6 vé/đơn đã duyệt; chặn ở DB làm lớp cuối, [constraints §5](../../09-database/constraints.md)) — tổng số vé (ghế + số lượng khu đứng) |
| `expires_at` | timestamptz | N | `now() + ttl` theo giờ DB |
| `payment_deadline_at` | timestamptz | Y | CHECK `status <> 'PAYMENT_PENDING' OR payment_deadline_at IS NOT NULL` |
| `payment_id` | uuid | Y | Payment đang xử lý (MOD-08) |
| `source_ref` | varchar(64) | Y | `recovery_plan_id` / `allocation_batch_id`; CHECK bắt buộc khi `hold_type <> 'CUSTOMER'` |
| `admission_token_id` | uuid | Y | Token MOD-05 đã dùng |
| `sales_phase_id` | uuid | Y | Đợt bán lúc tạo hold (FEAT-BKG-021); bắt buộc với `CUSTOMER` khi performance có đợt bán |
| `quota_bucket_id`, `quota_quantity` | uuid, smallint | Y | Suất quota MOD-16 đã giữ (yêu cầu của MOD-16, domain-model §7); CHECK cùng null hoặc cùng có giá trị, `quota_quantity > 0` |
| `swap_count` | smallint | N | Default 0; CHECK `swap_count <= 100` (giới hạn nghiệp vụ `hold.max_swaps` kiểm tra ở domain) |
| `end_reason` | varchar(32) | Y | `USER_RELEASED`, `TTL`, `PAYMENT_TIMEOUT`, `FORCE_RELEASED`, `PERFORMANCE_CANCELLED`, `USER_LOCKED`, `HANDOVER`, `CONVERTED` |
| `ended_at` | timestamptz | Y | |
| `version` + audit | | | |

Partial unique `(user_id, performance_id) WHERE hold_type='CUSTOMER' AND status IN ('ACTIVE','PAYMENT_PENDING')` (BR-BKG-004, khi policy = 1; policy > 1 → kiểm tra domain, bỏ index). Index sweeper: `(expires_at) WHERE status='ACTIVE'`; `(payment_deadline_at) WHERE status='PAYMENT_PENDING'`.

### 3.3. `seat_hold_items`

| Cột | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| `id` | uuid | N | PK |
| `hold_id`, `performance_id` | uuid | N | FK tổ hợp → `seat_holds(id, performance_id)` (INV-014) |
| `performance_seat_id` | uuid | Y | FK `performance_seats(id)` (null với dòng khu đứng) |
| `zone_inventory_id` | uuid | Y | FK `performance_zone_inventories(id)`; CHECK `num_nonnulls(performance_seat_id, zone_inventory_id) = 1` |
| `quantity` | smallint | N | Default 1. Khi mua, tạo quantity khóa giá và quantity order_items theo [API-PRC-023](../07-dynamic-pricing/api-specification.md), một vé mỗi item. CHECK `quantity >= 1`; CHECK `performance_seat_id IS NULL OR quantity = 1` |
| `seat_group_key` | varchar(32) | Y | Nhóm `keepTogether` (FEAT-BKG-022) |
| `is_active` | boolean | N | Default true |
| `released_at` | timestamptz | Y | |
| `created_at` | timestamptz | N | |

Unique `(hold_id, performance_seat_id)`; unique `(hold_id, zone_inventory_id) WHERE is_active`; **partial unique `(performance_seat_id) WHERE is_active`** — lưới an toàn INV-001 (NULL của dòng khu đứng không xung đột).

### 3.4. `orders`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK; unique `(id, performance_id)` |
| `order_code` | varchar(20) | N | Unique, dạng `VT-YYMMDD-XXXXXX` (base32, không đoán được tuần tự) |
| `user_id` | uuid | N | FK `users(id)` |
| `performance_id`, `event_id`, `organization_id` | uuid | N | Denormalize để lọc theo scope tổ chức |
| `hold_id` | uuid | Y | FK `seat_holds(id)`, **unique** (BR-BKG-012); CHECK `order_type <> 'STANDARD' OR hold_id IS NOT NULL` (đơn vé mời không có hold) |
| `order_type` | varchar(16) | N | CHECK IN (`STANDARD`,`COMPLIMENTARY`,`INTERNAL`); default `STANDARD`; CHECK `order_type = 'STANDARD' OR total_amount = 0` |
| `sales_phase_id` | uuid | Y | Kế thừa từ hold |
| `status` | varchar(24) | N | CHECK IN (`PENDING_PAYMENT`,`PAID`,`PARTIALLY_REFUNDED`,`REFUNDED`,`CANCELLED`,`EXPIRED`); CHECK `status <> 'PAID' OR total_amount = 0 OR payment_id IS NOT NULL` (đơn 0 đồng không có payment) |
| `currency` | char(3) | N | CHECK = `VND` (Phase 2) |
| `subtotal_amount`, `discount_amount`, `fee_amount`, `total_amount` | bigint | N | CHECK ≥ 0; CHECK `total_amount = subtotal_amount - discount_amount + fee_amount` (INV-010) |
| `refunded_amount` | bigint | N | Default 0; CHECK `0 ≤ refunded_amount ≤ total_amount` |
| `buyer_name`, `buyer_email`, `buyer_phone` | varchar | N/N/Y | PII — che khi trả cho role nền tảng |
| `pricing_snapshot` | jsonb | N | Nguồn giá (bảng giá tĩnh/quote MOD-07, voucher, fee policy) để đối soát |
| `pricing_version` | int | N | Default 1; +1 mỗi lần tính lại giá (voucher, đổi ghế, giá đổi) — khách xác nhận theo số này (BR-BKG-040) |
| `fee_policy_version` | int | Y | Snapshot phiên bản fee policy MOD-08 (domain-model §7) |
| `applied_voucher_code` | varchar(32) | Y | Mã đã áp (lượt dùng ở `voucher_redemptions` của MOD-07) |
| `confirmed_at` | timestamptz | Y | Thời điểm xác nhận checkout; sau đó không sửa items/giá/người tham dự |
| `approval_request_id` | uuid | Y | Yêu cầu duyệt ở engine MOD-01 (vé mời vượt ngưỡng) |
| `expires_at` | timestamptz | N | = hold `expires_at` / `payment_deadline_at` |
| `payment_id`, `paid_at` | uuid, timestamptz | Y | Payment SUCCEEDED duy nhất (INV-004 do MOD-08 bảo đảm) |
| `cancelled_at`, `cancel_reason` | | Y | |
| `version` + audit | | | |

Index: `(user_id, created_at DESC)`; `(performance_id, status)`; `(organization_id, created_at DESC)`; `(expires_at) WHERE status='PENDING_PAYMENT'`.

### 3.5. `order_items`

| Cột | Kiểu | Null | Ràng buộc |
|---|---|---|---|
| `id` | uuid | N | PK |
| `order_id`, `performance_id` | uuid | N | FK tổ hợp → `orders(id, performance_id)` (INV-014) |
| `performance_seat_id` | uuid | Y | FK `performance_seats(id)` (null với vé khu đứng) |
| `zone_inventory_id` | uuid | Y | FK `performance_zone_inventories(id)`; CHECK `num_nonnulls(performance_seat_id, zone_inventory_id) = 1` |
| `ticket_tier_id` | uuid | N | |
| `attendee_name`, `attendee_email`, `attendee_phone` | varchar(100), varchar(254), varchar(16) | Y | PII người tham dự (FEAT-BKG-024); che khi trả cho role nền tảng |
| `unit_price`, `discount_amount`, `fee_amount`, `final_amount` | bigint | N | CHECK ≥ 0; `final_amount = unit_price - discount_amount + fee_amount` |
| `status` | varchar(16) | N | CHECK IN (`RESERVED`,`CONFIRMED`,`REFUNDED`,`VOID`,`REPLACED`) |
| `replaces_item_id` | uuid | Y | FK `order_items(id)` — đổi ghế qua MOD-12 |
| audit | | | |

**Partial unique `(performance_seat_id) WHERE status IN ('RESERVED','CONFIRMED')`** — INV-001.

### 3.6. `idempotency_records` (Shared Kernel — không thuộc BKG)

Bảng `kernel.idempotency_records` được định nghĩa **một lần** tại [data-dictionary §3](../../09-database/data-dictionary.md#3-shared-kernel-schema-kernel) và chỉ được ghi qua `IdempotencyService` dùng chung (middleware `Idempotency-Key`, [api-conventions §6](../../10-api/api-conventions.md#6-idempotency)). ER diagram trên vẽ bảng này để thể hiện quan hệ với `users`. BKG dùng `scope = 'BKG'` cho API-BKG-003, 006, 009, 018; service ghi bản ghi trong **cùng transaction** T1/T3 của BKG (khóa `IN_PROGRESS` 30 giây qua `locked_until`, hết hạn 24 giờ).

### 3.7. `performance_zone_inventories` (đề xuất mới)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `performance_id` | uuid | N | FK `performances(id)` |
| `map_section_id` | uuid | N | FK `map_sections(id)` (MOD-03, `kind = STANDING`) |
| `ticket_tier_id` | uuid | N | FK `ticket_tiers(id)` |
| `section_code` | varchar(32) | N | Denormalize để hiển thị |
| `capacity` | int | N | CHECK > 0; từ `capacity` của section hoặc `gaCapacity` của MOD-02 (lấy giá trị nhỏ hơn) |
| `held_qty`, `sold_qty`, `blocked_qty`, `reserved_qty` | int | N | Default 0; CHECK mỗi cột ≥ 0; CHECK `held_qty + sold_qty + blocked_qty + reserved_qty <= capacity` (INV-009) |
| `version` + audit | | | |

Unique `(performance_id, map_section_id)`. Bộ đếm là dữ liệu **dẫn xuất** từ `seat_hold_items`/`order_items` hiệu lực; được ghi cùng transaction với hold/đơn và đối soát bởi FEAT-BKG-020 (I2).

### 3.8. `order_anomalies` (đề xuất mới)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `order_id` | uuid | Y | FK `orders(id)` (null với anomaly chỉ ở mức ghế/khu) |
| `performance_id` | uuid | N | Lọc theo suất |
| `hold_id`, `payment_id` | uuid | Y | Tham chiếu tra cứu |
| `category` | varchar(24) | N | CHECK IN (`LATE_PAYMENT`,`PAID_WITHOUT_TICKET`,`PAYMENT_STUCK`,`AMOUNT_MISMATCH`,`DUPLICATE_PAYMENT`,`INVARIANT_VIOLATION`) |
| `rule_code` | varchar(8) | N | `R1`..`R8`, `I1`..`I4` (technical-design §8, §18) |
| `status` | varchar(16) | N | CHECK IN (`OPEN`,`IN_REVIEW`,`RESOLVED`,`ESCALATED`) |
| `assignee_id` | uuid | Y | Operator nhận xử lý |
| `resolution` | varchar(32) | Y | Hành động đã áp (`RECONCILE`, `REQUEST_REFUND`, `LINK_SUPPORT_CASE`, `ESCALATE_TTM`, `MARK_RESOLVED`, `AUTO_RESOLVED`) |
| `resolution_note` | varchar(500) | Y | Lý do (bắt buộc khi người xử lý) |
| `support_case_id`, `refund_request_ref`, `investigation_ref` | uuid / varchar(64) | Y | Liên kết MOD-09 / MOD-08 / MOD-20 |
| `detected_at`, `resolved_at` | timestamptz | N/Y | |
| `version` + audit | | | |

Partial unique `(order_id, category) WHERE status IN ('OPEN','IN_REVIEW')` — một anomaly mở cho mỗi (đơn, loại), reconciler chạy lặp không tạo trùng. Index `(status, detected_at)`.

## 4. Transaction boundaries

| Transaction | Bảng ghi | Isolation | Ghi chú |
|---|---|---|---|
| T1 Tạo hold | `idempotency_records`, `seat_holds`, `performance_seats`, `seat_hold_items`, `outbox_messages` | READ COMMITTED | All-or-nothing; `lock_timeout = 2s`, `statement_timeout = 5s` |
| T2 Thêm/bỏ ghế | `seat_hold_items`, `performance_seats`, `seat_holds.seat_count`, outbox | READ COMMITTED | Khóa hold `FOR UPDATE` trước |
| T3 Tạo đơn | `idempotency_records`, `orders`, `order_items`, outbox | READ COMMITTED | Khóa hold `FOR UPDATE` |
| T4 Begin payment | `seat_holds`, `orders.expires_at` | READ COMMITTED | |
| T5 Chuyển đổi | `orders`, `order_items`, `seat_holds`, `seat_hold_items`, `performance_seats`, outbox | READ COMMITTED | Khóa đơn → hold theo thứ tự cố định |
| T6 Expire / release / cancel | `seat_holds`, `seat_hold_items`, `performance_seats`, `orders`, `order_items`, outbox | READ COMMITTED | Một hold / transaction |
| T7 Block/unblock | `performance_seats`, outbox, `audit_logs` | READ COMMITTED | ≤ 1.000 ghế / transaction |
| T8 Materialize | `performance_seats`, `performance_zone_inventories`, outbox | READ COMMITTED | Lô 5.000, idempotent |
| T9 Đổi ghế | `idempotency_records`, `seat_holds` (`swap_count`), `seat_hold_items`, `performance_seats`, `orders`/`order_items` (đơn chưa xác nhận), outbox | READ COMMITTED | Giữ ghế mới trước, trả ghế cũ sau; ghế mới thiếu → ROLLBACK cả hai |
| T10 Sửa đơn (người tham dự, voucher) | `orders` (`version`, `pricing_version`), `order_items`, outbox; `voucher_redemptions` qua MOD-07 trong cùng transaction | READ COMMITTED | `FOR UPDATE` đơn + kiểm tra `version` |
| T11 Xác nhận checkout | `idempotency_records`, `orders.confirmed_at`, outbox; đơn 0 đồng thêm các bảng của T5 | READ COMMITTED | Khóa đơn → hold → ghế |
| T12 Vé mời | `idempotency_records`, `orders`, `order_items`, `performance_seats` (`RESERVED → SOLD`) hoặc `performance_zone_inventories` (`reserved_qty → sold_qty`), outbox, `audit_logs` | READ COMMITTED | `UPDATE … WHERE status='RESERVED'`, số dòng = N |
| T13 Đồng bộ kho / anomaly | `performance_zone_inventories`, `performance_seats` (chỉ R4/I3), `order_anomalies`, `audit_logs`, outbox | READ COMMITTED | Một khu hoặc một anomaly mỗi transaction |

Thứ tự khóa chuẩn (tránh deadlock): `orders` → `seat_holds` → `performance_seats` (theo `id` tăng dần).

## 5. Lifecycle & retention

| Dữ liệu | Giữ | Sau đó |
|---|---|---|
| `performance_seats` | Tới performance `COMPLETED` + 2 năm | Archive (MOD-20 cần cho replay) |
| `seat_holds`, `seat_hold_items` kết thúc | 90 ngày | Xóa (domain events còn trong event store) |
| `orders`, `order_items` | ≥ 10 năm (chứng từ tài chính — giả định, cần xác nhận pháp lý) | Archive |
| `kernel.idempotency_records` (scope BKG) | 24 giờ | Xóa bởi job dọn dẹp chung của Shared Kernel |
| `performance_zone_inventories` | Như `performance_seats` | Archive |
| `order_anomalies` | Như `orders` (bằng chứng xử lý khiếu nại) | Archive |

Dữ liệu mô phỏng (MOD-13 LAB, MOD-19 TWN) dùng cùng cấu trúc trong schema `sim`/`lab`, không ghi vào bảng vận hành (INV-012).

### Hợp đồng booking.order.paid cho vé ngồi và vé đứng

BKG gửi mỗi quyền vào cửa thành một item có `orderItemId` riêng. Đúng một trong `performanceSeatId` XOR `zoneInventoryId` có giá trị, cùng suất và đúng hạng của item. Zone giữ theo số lượng q phải chuyển q đơn vị từ held sang sold trong TX xác nhận, xuất q item khác ID. TKT kiểm tra scope, phát theo item, unique vé hợp lệ theo item và thêm unique theo ghế có số. Không unique theo zone. Thiếu cả hai, có cả hai hoặc sai suất thì dừng, đối soát, không đánh dấu xử lý thành công.

**Kiểm thử INV-002/009/014** — một ghế và hai vé cùng zone, giao lại event sau commit. Kỳ vọng ba vé hợp lệ, sold_qty của zone chỉ tăng hai, không có ghế giả.

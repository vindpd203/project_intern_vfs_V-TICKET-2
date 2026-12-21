# Data Model — MOD-08 Wallet & Payment (PAY)

> Trạng thái: **Đề xuất (Proposed)** — chưa có migration/database. Tên bảng theo [domain-model.md](../../08-system-design/domain-model.md) §2.
> Quy ước: UUID PK (ưu tiên UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by` (+ `version`). Bảng sổ cái **append-only**: không có `updated_at/updated_by`.

## 1. Danh sách bảng

| Bảng | Nguồn | Mô tả | Ghi |
|---|---|---|---|
| `wallets` | domain-model | Ví giả lập của user (1:1 với tài khoản 2010) | PAY |
| `ledger_accounts` | domain-model | Hệ thống tài khoản (chart of accounts), gồm escrow theo suất diễn | PAY |
| `journal_entries` | domain-model | Bút toán (append-only) | PAY (INSERT only) |
| `ledger_postings` | domain-model | Dòng Nợ/Có của bút toán (append-only) | PAY (INSERT only) |
| `payments` | domain-model | Thanh toán đơn / nạp ví | PAY |
| `payment_attempts` | domain-model | Lượt gọi provider | PAY |
| `refunds` | domain-model | Hoàn tiền | PAY |
| `refund_batches` | domain-model | Lô hoàn tiền | PAY |
| `reconciliation_runs` | domain-model | Lượt đối soát | PAY |
| `refund_items` | **đề xuất bổ sung** (OD-PAY-6, đã nhận vào domain-model §7) | Item vé của refund một phần (unique theo `order_item_id`) | PAY |
| `reconciliation_items` | **đề xuất bổ sung** (OD-PAY-6, đã nhận vào domain-model §7) | Chênh lệch của một lượt đối soát | PAY |
| `fee_policies` | **đề xuất bổ sung** (OD-PAY-6, đã nhận vào domain-model §7) | Phiên bản chính sách phí nền tảng/chuyển nhượng/phí hủy | PAY |
| `wallet_holds` | **đề xuất bổ sung (đặc tả v2)** | Khoản tiền đang giữ trên ví (2011) | PAY |
| `payment_receipts` | **đề xuất bổ sung (đặc tả v2)** | Biên nhận giao dịch, bất biến | PAY (INSERT only) |
| `provider_webhook_events` | **đề xuất bổ sung (đặc tả v2)** | Hộp thư callback/webhook của provider | PAY |
| `settlements`, `settlement_lines` | **đề xuất bổ sung (đặc tả v2)** | Thanh quyết toán với BTC theo sự kiện | PAY |
| `ledger_rebuild_runs` | **đề xuất bổ sung (đặc tả v2)** | Lượt tái dựng số dư | PAY |
| `finance_exports` | **đề xuất bổ sung (đặc tả v2)** | Export CSV/XLSX tài chính | PAY |
| `kernel.idempotency_records` | Shared Kernel ([data-dictionary §3](../../09-database/data-dictionary.md#3-shared-kernel-schema-kernel)) | Kết quả request theo `Idempotency-Key`; PAY ghi qua `IdempotencyService` dùng chung với `scope='PAY'` | Shared Kernel (không thuộc PAY/BKG) |

Dữ liệu PAY **đọc** từ module khác qua service interface: `orders`, `order_items` (`total_amount`, `fee_amount`, `fee_policy_version`, `unit_price`, `discount_amount`, `final_amount`, `voucher_code` — cột do MOD-04 sở hữu, giá/giảm do MOD-07 tính), `approval_requests` (MOD-01, trạng thái phê duyệt), `performances`, `event_policies` (MOD-02), `tickets.status` (MOD-09).

## 2. Chi tiết bảng

### 2.1. `wallets`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `user_id` | uuid | NOT NULL, UNIQUE, FK `users.id` | Một ví/người |
| `ledger_account_id` | uuid | NOT NULL, UNIQUE, FK `ledger_accounts.id` | Tài khoản 2010 của user |
| `balance_cached` | bigint | NOT NULL, CHECK `>= 0` (INV-015) | Số dư cache = Σ posting; kiểm tra bằng đối soát `BALANCE` |
| `status` | varchar(16) | CHECK IN (`ACTIVE`,`LOCKED`) | `LOCKED` khi `identity.user.locked`: chặn chi, vẫn nhận hoàn |
| `version` | int | NOT NULL | Optimistic lock |
| audit fields | | | |

### 2.2. `ledger_accounts`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `code` | varchar(8) | NOT NULL | Mã nhóm: 1010, 2010, 2020, 2030, 2040, 4010, 4020, 5010 |
| `purpose` | varchar(32) | NOT NULL | `PROVIDER_CLEARING`, `CUSTOMER_WALLET`, `ESCROW`, `ORGANIZER_PAYABLE`, `REFUND_CLEARING`, `PLATFORM_FEE_REVENUE`, `TRANSFER_FEE_REVENUE`, `REFUND_EXPENSE` |
| `account_type` | varchar(16) | CHECK IN (`ASSET`,`LIABILITY`,`REVENUE`,`EXPENSE`) | |
| `normal_side` | varchar(6) | CHECK IN (`DEBIT`,`CREDIT`) | ASSET/EXPENSE = DEBIT |
| `owner_type` | varchar(16) | CHECK IN (`PLATFORM`,`USER`,`PERFORMANCE`,`ORGANIZATION`) | |
| `owner_id` | uuid | NULL khi `PLATFORM` | user/performance/organization id |
| `organization_id` | uuid | NULL | Phục vụ scope Accountant tổ chức (escrow, payable) |
| `allow_negative` | boolean | NOT NULL | Chỉ true với 1010, 2030, 5010 (BR-PAY-027) |
| `balance_cached` | bigint | NOT NULL; CHECK `allow_negative OR balance_cached >= 0` | Số dư theo `normal_side` |
| `status` | varchar(8) | CHECK IN (`ACTIVE`,`FROZEN`,`CLOSED`) | FROZEN/CLOSED chỉ dùng cho ESCROW |
| `frozen_reason` | text | NULL | |
| `currency` | char(3) | DEFAULT `VND`, CHECK = `VND` | |
| `version` | int | | |
| audit fields | | | |

Unique: `(purpose, owner_type, owner_id)` (NULLS NOT DISTINCT).

### 2.3. `journal_entries` (append-only)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `entry_type` | varchar(32) | NOT NULL | `TOPUP`, `PAYMENT_WALLET`, `PAYMENT_PROVIDER`, `REFUND_APPROVE`, `REFUND_SETTLE_WALLET`, `REFUND_SETTLE_PROVIDER`, `SETTLEMENT`, `TRANSFER_FEE`, `TRANSFER_FEE_REFUND`, `REVERSAL` |
| `source_type` | varchar(32) | NOT NULL | `PAYMENT`, `REFUND`, `SETTLEMENT`, `TRANSFER`, `RECONCILIATION_ITEM`, `COMPENSATION` (MOD-20) |
| `source_id` | uuid | NOT NULL | |
| `reverses_entry_id` | uuid | FK `journal_entries.id`, UNIQUE (một entry chỉ bị đảo một lần) | Chỉ với `REVERSAL` |
| `description` | text | | |
| `posted_at` | timestamptz | NOT NULL | |
| `created_by` | uuid | NULL = hệ thống | |

Unique: `(entry_type, source_type, source_id)` — chống ghi trùng cùng nghiệp vụ (idempotency tầng sổ cái).

### 2.4. `ledger_postings` (append-only)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `journal_entry_id` | uuid | FK, NOT NULL | |
| `ledger_account_id` | uuid | FK, NOT NULL | |
| `direction` | varchar(6) | CHECK IN (`DEBIT`,`CREDIT`) | |
| `amount` | bigint | CHECK `> 0` | |
| `posted_at` | timestamptz | NOT NULL | |

Ràng buộc cân bằng (INV-003): `CONSTRAINT TRIGGER … DEFERRABLE INITIALLY DEFERRED` kiểm tra Σ DEBIT = Σ CREDIT và ≥ 2 posting cho mỗi `journal_entry_id` khi commit. DB role ứng dụng: chỉ `INSERT, SELECT` trên 2 bảng này.

### 2.5. `payments`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `purpose` | varchar(8) | CHECK IN (`ORDER`,`TOPUP`) | |
| `order_id` | uuid | NULL khi TOPUP; CHECK `purpose<>'ORDER' OR order_id IS NOT NULL` | |
| `user_id` | uuid | NOT NULL | |
| `performance_id`, `organization_id` | uuid | NULL khi TOPUP | Phục vụ scope + escrow |
| `method` | varchar(16) | CHECK IN (`WALLET`,`SIM_CARD`) | |
| `amount` | bigint | CHECK `> 0` | Từ `orders.total_amount` |
| `fee_amount` | bigint | CHECK `>= 0` | Snapshot phí nền tảng |
| `refunded_amount` | bigint | DEFAULT 0, CHECK `refunded_amount <= amount` (INV-005) | Σ refund đã duyệt |
| `status` | varchar(16) | CHECK IN (`PENDING`,`SUCCEEDED`,`FAILED`,`CANCELLED`) | |
| `provider` | varchar(16) | DEFAULT `SIMULATED` | |
| `provider_ref` | varchar(64) | NULL | |
| `succeeded_at` | timestamptz | | |
| `failure_code` | varchar(64) | | |
| `next_check_at` | timestamptz | | Lịch job phục hồi |
| `version` | int | | |
| audit fields | | | |

Index/unique: index thường `(order_id)` cho tra cứu mọi payment của đơn (Phase 3, [indexing-strategy H0](../../09-database/indexing-strategy.md)); partial unique `(order_id) WHERE status='SUCCEEDED'` (INV-004); partial unique `(order_id) WHERE status='PENDING'` (BR-PAY-035); unique `(provider, provider_ref)`; index `(status, next_check_at)`; index `(organization_id, created_at)`; index `(user_id, created_at DESC)`.

### 2.6. `payment_attempts`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `payment_id` | uuid | FK, NOT NULL |
| `attempt_no` | smallint | CHECK 1–3; UNIQUE `(payment_id, attempt_no)` |
| `status` | varchar(16) | `PENDING`,`SUCCEEDED`,`FAILED`,`TIMED_OUT` |
| `provider_ref` | varchar(64) | |
| `scenario` | varchar(24) | Chỉ môi trường demo/test |
| `response_code` | varchar(64) | |
| `started_at`, `completed_at`, `callback_received_at` | timestamptz | |

### 2.7. `refunds`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `payment_id` | uuid | FK, NOT NULL | Với DUPLICATE_CHARGE dùng payment của attempt thừa, không mặc định lấy payment thắng. |
| `order_id` | uuid | NOT NULL | |
| `batch_id` | uuid | FK `refund_batches.id`, NULL | |
| `kind` | varchar(8) | `FULL`,`PARTIAL`,`GOODWILL` | |
| `reason` | varchar(24) | `CUSTOMER_REQUEST`,`SUPPORT`,`DISPUTE`,`RECOVERY`,`LATE_PAYMENT`,`EVENT_CANCELLED`,`TICKET_NOT_ISSUED`,`DUPLICATE_CHARGE` | Hai lý do cuối chỉ do hệ thống tạo. |
| `surplus_attempt_id` | uuid | NOT NULL khi và chỉ khi reason = DUPLICATE_CHARGE | FK attempt đã xác minh khoản thu thừa, số hoàn đúng số provider thu thừa. |
| `source_ref` | uuid | NULL | recovery plan / batch source |
| `amount` | bigint | CHECK `> 0` | Gồm `fee_refunded` |
| `fee_refunded` | bigint | CHECK `>= 0 AND fee_refunded <= amount` | |
| `destination` | varchar(16) | `WALLET`,`SIM_CARD` | Theo phương thức gốc |
| `status` | varchar(20) | Theo §3.8 domain-model | |
| `requires_approval` | boolean | | |
| `created_by` | uuid | NULL = hệ thống | |
| `approved_by` | uuid | CHECK `approved_by IS NULL OR created_by IS NULL OR approved_by <> created_by` (SOD-01) | |
| `approved_at`, `rejected_reason` | | | |
| `attempt_count` | smallint | CHECK ≤ 5 trước khi Operator reset | |
| `next_retry_at`, `provider_ref` | | | |
| `idempotency_key` | uuid | UNIQUE | |
| `note` | text | | |
| `version` + audit fields | | | |

Index/unique: partial unique `(batch_id, order_id) WHERE batch_id IS NOT NULL` (BR-PAY-022); partial unique `(payment_id) WHERE reason='LATE_PAYMENT'`; index `(status, next_retry_at)`; index `(order_id)`. Partial unique `(payment_id, surplus_attempt_id) WHERE reason='DUPLICATE_CHARGE'`. FK ghép tới payment_attempts(payment_id, id), đặt UNIQUE trên cặp đích. Đối soát provider_ref để tránh coi cùng charge là hai attempt. Không tạo refund_items hay cộng tiền thừa vào refunded_amount của khoản thu hợp lệ.

### 2.8. `refund_items` (đề xuất)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `refund_id` | uuid | FK, NOT NULL |
| `order_item_id` | uuid | NOT NULL |
| `ticket_id` | uuid | NULL (đọc từ MOD-09) |
| `amount`, `fee_amount` | bigint | CHECK `>= 0` |
| `active` | boolean | false khi refund `REJECTED` |

Partial unique `(order_item_id) WHERE active` — mỗi item hoàn tối đa một lần (BR-PAY-018).

### 2.9. `refund_batches`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `source` | varchar(24) | `PERFORMANCE_CANCELLED`,`EVENT_CANCELLED`,`RECOVERY`,`MANUAL` |
| `source_ref` | uuid | NOT NULL |
| `organization_id`, `performance_id` | uuid | |
| `status` | varchar(24) | Theo [state-machine.md](state-machine.md) §3 |
| `reason` | text | NOT NULL |
| `order_ids` | uuid[] | Chỉ với `MANUAL` (≤ 10.000) |
| `total_orders`, `total_amount` | int, bigint | Snapshot lúc tạo |
| `processed_count`, `succeeded_count`, `failed_count`, `skipped_count` | int | CHECK tổng ≤ `total_orders` |
| `checkpoint_order_id` | uuid | Con trỏ resume |
| `chunk_size` | smallint | DEFAULT 200 |
| `created_by`, `approved_by`, `approved_at`, `started_at`, `completed_at` | | CHECK SOD-01 như `refunds` |
| `version` + audit fields | | |

Partial unique `(source_ref) WHERE status IN ('PENDING_APPROVAL','APPROVED','RUNNING','PAUSED')`.

### 2.10. `reconciliation_runs` và `reconciliation_items`

| Bảng | Cột chính |
|---|---|
| `reconciliation_runs` | `id`, `scope_type` (`PLATFORM`/`ORGANIZATION`/`PERFORMANCE`), `scope_id`, `date_from`, `date_to`, `checks text[]`, `status` (`RUNNING`/`COMPLETED`/`FAILED`), `items_count`, `critical_count`, `triggered_by` (null = lịch), `started_at`, `completed_at` + audit. Partial unique `(scope_type, scope_id) WHERE status='RUNNING'` |
| `reconciliation_items` | `id`, `run_id` FK, `item_type` (`MISSING_LEDGER_ENTRY`,`AMOUNT_MISMATCH`,`ORPHAN_PAYMENT`,`PAID_ORDER_WITHOUT_PAYMENT`,`PROVIDER_STATUS_MISMATCH`,`BALANCE_DRIFT`), `severity` (`INFO`/`WARNING`/`CRITICAL`), `payment_id`, `order_id`, `journal_entry_id`, `ledger_account_id`, `expected_amount`, `actual_amount`, `details jsonb`, `status`, `proposed_action`, `proposed_by`, `proposed_at`, `approved_by`, `approved_at`, `resolution_entry_id`, `note`; CHECK `approved_by <> proposed_by` |

### 2.11. `fee_policies` (đề xuất)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `fee_type` | varchar(16) | `PLATFORM`, `TRANSFER` |
| `organization_id` | uuid | NULL = mặc định nền tảng |
| `version` | int | UNIQUE `(fee_type, organization_id, version)` |
| `rate_bps` | int | CHECK 0–2.000 (PLATFORM) |
| `min_per_ticket`, `max_per_ticket`, `flat_per_ticket` | bigint | CHECK `>= 0`, `min <= max` |
| `refundable_reasons` | text[] | BR-PAY-020 |
| `effective_from` | timestamptz | NOT NULL; không sửa sau khi hiệu lực |
| audit fields | | |

## 3. Chart of accounts và template bút toán

| Code | Purpose | Loại | Chủ sở hữu | Âm được? |
|---|---|---|---|---|
| 1010 | PROVIDER_CLEARING | ASSET | Platform | Có |
| 2010 | CUSTOMER_WALLET | LIABILITY | User | Không (INV-015) |
| 2020 | ESCROW | LIABILITY | Performance | Không |
| 2030 | ORGANIZER_PAYABLE | LIABILITY | Organization | Có (phải thu BTC) |
| 2040 | REFUND_CLEARING | LIABILITY | Platform | Không |
| 4010 | PLATFORM_FEE_REVENUE | REVENUE | Platform | Không |
| 4020 | TRANSFER_FEE_REVENUE | REVENUE | Platform | Không |
| 5010 | REFUND_EXPENSE | EXPENSE | Platform | Có (theo normal side) |
| 1020 | PAYOUT_CLEARING (đặc tả v2) | ASSET | Platform | Có (tiền chi trả mô phỏng cho BTC) |
| 2011 | CUSTOMER_WALLET_HELD (đặc tả v2) | LIABILITY | User | Không (INV-015) |

| Entry type | Nợ | Có |
|---|---|---|
| `TOPUP` | 1010 | 2010 (user) |
| `PAYMENT_WALLET` | 2010 (user) | 2020 (performance) |
| `PAYMENT_PROVIDER` | 1010 | 2020 (performance) |
| `REFUND_APPROVE` | 2020 — hoặc 2030 (net) + 5010 (phí) nếu escrow `CLOSED` | 2040 |
| `REFUND_SETTLE_WALLET` | 2040 | 2010 (user) |
| `REFUND_SETTLE_PROVIDER` | 2040 | 1010 |
| `SETTLEMENT` | 2020 | 2030 (net) + 4010 (phí) |
| `TRANSFER_FEE` | 2010 (sender) | 4020 |
| `TRANSFER_FEE_REFUND` | 4020 | 2010 (sender) |
| `REVERSAL` | Đảo chiều toàn bộ posting của entry gốc | |
| `WALLET_HOLD` (v2) | 2010 (user) | 2011 (user) |
| `PAYMENT_WALLET_CAPTURE` (v2) | 2011 (user) | 2020 (performance) |
| `WALLET_HOLD_RELEASE` (v2) | 2011 (user) | 2010 (user) |
| `PAYOUT` (v2) | 2030 (organization) | 1020 |
| `COMPENSATION` (v2) | Theo postings đã duyệt (≥ 2, cân bằng) | |

Phí hủy (FEAT-PAY-020) **không** có entry riêng: refund chỉ hoàn `final_amount − phí nền tảng không được hoàn − cancellation_fee`, phần phí hủy nằm lại 2020 và vào 2030 khi `SETTLEMENT`. Đơn 0 ₫ không có payment và không có entry (D7; `VOUCHER_ONLY` — Deprecated (ADR-014)).

## 4. ER

```mermaid
erDiagram
    WALLETS ||--|| LEDGER_ACCOUNTS : "backed by"
    LEDGER_ACCOUNTS ||--o{ LEDGER_POSTINGS : has
    JOURNAL_ENTRIES ||--|{ LEDGER_POSTINGS : contains
    JOURNAL_ENTRIES |o--o| JOURNAL_ENTRIES : reverses
    PAYMENTS ||--|{ PAYMENT_ATTEMPTS : tries
    PAYMENTS ||--o{ REFUNDS : "refunded by"
    REFUNDS ||--o{ REFUND_ITEMS : includes
    REFUND_BATCHES ||--o{ REFUNDS : groups
    RECONCILIATION_RUNS ||--o{ RECONCILIATION_ITEMS : finds
    WALLETS {
        uuid id PK
        uuid user_id
        uuid ledger_account_id FK
        bigint balance_cached
        string status
    }
    LEDGER_ACCOUNTS {
        uuid id PK
        string code
        string purpose
        string owner_type
        uuid owner_id
        boolean allow_negative
        bigint balance_cached
        string status
    }
    JOURNAL_ENTRIES {
        uuid id PK
        string entry_type
        string source_type
        uuid source_id
        uuid reverses_entry_id FK
        timestamptz posted_at
    }
    LEDGER_POSTINGS {
        uuid id PK
        uuid journal_entry_id FK
        uuid ledger_account_id FK
        string direction
        bigint amount
    }
    PAYMENTS {
        uuid id PK
        uuid order_id
        string method
        bigint amount
        bigint refunded_amount
        string status
        string provider_ref
    }
    PAYMENT_ATTEMPTS {
        uuid id PK
        uuid payment_id FK
        int attempt_no
        string status
    }
    REFUNDS {
        uuid id PK
        uuid payment_id FK
        uuid batch_id FK
        string reason
        bigint amount
        string status
    }
    REFUND_ITEMS {
        uuid id PK
        uuid refund_id FK
        uuid order_item_id
        bigint amount
    }
    REFUND_BATCHES {
        uuid id PK
        string source
        uuid source_ref
        string status
        uuid checkpoint_order_id
    }
    RECONCILIATION_RUNS {
        uuid id PK
        string status
        int critical_count
    }
    RECONCILIATION_ITEMS {
        uuid id PK
        uuid run_id FK
        string item_type
        string status
    }
```

## 5. Ownership, lifecycle, transaction boundaries

| Chủ đề | Quy định |
|---|---|
| Ownership | Chỉ PAY ghi các bảng trên. MOD-20 (Phase 5) và MOD-12 tạo compensation bằng cách gọi `CompensationService` của PAY (API-PAY-052), không ghi trực tiếp |
| Lifecycle | Sổ cái, payment, refund: lưu vĩnh viễn (dữ liệu tài chính), chỉ archive theo [data-lifecycle.md](../../09-database/data-lifecycle.md). `idempotency_records` scope PAY: xóa sau 24 h. `payment_attempts.scenario` chỉ có giá trị ở môi trường demo/test |
| TX-1 Thanh toán ví | {khóa `wallets` + `ledger_accounts` theo thứ tự id → entry + postings → `payments` SUCCEEDED → `idempotency_records` → `outbox_messages`} |
| TX-2 Callback/recovery | {khóa `payments` → attempt → entry → payment SUCCEEDED → outbox} |
| TX-3 Duyệt refund | {khóa `payments` → kiểm tra `refunded_amount + amount ≤ amount` → refund APPROVED → `payments.refunded_amount` → entry → outbox} |
| TX-4 Chunk batch | {tối đa 200 × TX-3 rút gọn + cập nhật `refund_batches` counters/checkpoint} trong **một** transaction |
| TX-5 Settlement | {khóa escrow → entry SETTLEMENT → escrow CLOSED → outbox} |
| TX-6 Xác nhận yêu cầu ví (v2) | {khóa `payments` (state guard `PENDING`, `confirmed_at IS NULL`, `expires_at > now`) → khóa `wallets` → entry `PAYMENT_WALLET_CAPTURE` → `wallet_holds` `CAPTURED` → payment `SUCCEEDED` → `payment_receipts` → `idempotency_records` → outbox} |
| TX-7 Chi trả settlement (v2) | {khóa `settlements` (`APPROVED`) → kiểm tra số liệu không đổi → khóa 2030 của tổ chức → entry `PAYOUT` → settlement `COMPLETED` → outbox `payment.settlement.completed`} |
| TX-8 Hết hạn yêu cầu (v2) | {khóa `payments` `PENDING` quá `expires_at` → entry `WALLET_HOLD_RELEASE` → `wallet_holds` `RELEASED` → payment `CANCELLED` → outbox}; sau commit gọi MOD-04 event `payment.payment.cancelled`/`failed` (BKG trả hold) (idempotent) |
| Thứ tự khóa | Luôn `payments` → `wallets` → `ledger_accounts` (id tăng dần) để tránh deadlock; `settlements` trước `ledger_accounts` |
| Lifecycle bổ sung (v2) | `payment_receipts`, `settlements`, `settlement_lines`: vĩnh viễn (chứng từ tài chính). `provider_webhook_events`: payload 90 ngày rồi xóa payload, giữ `(provider, event_id, status)`. `finance_exports`: file 7 ngày, metadata 1 năm. `ledger_rebuild_runs`: 1 năm. `wallet_holds`: vĩnh viễn (gắn entry) |

## 6. Bổ sung theo đặc tả v2

### 6.1. Cột mới / giá trị mới trên bảng hiện có

| Bảng | Cột / giá trị | Kiểu / ràng buộc | Mục đích |
|---|---|---|---|
| `wallets` | `held_ledger_account_id` | uuid NOT NULL UNIQUE FK `ledger_accounts.id` | Tài khoản 2011 của ví (FEAT-PAY-014) |
| `wallets` | `held_cached` | bigint NOT NULL DEFAULT 0, CHECK `>= 0` | Cache số dư đang giữ |
| `wallets` | `lock_source`, `lock_reason`, `locked_by`, `locked_at` | varchar(16) CHECK IN (`MANUAL`,`IDENTITY`), text, uuid, timestamptz; CHECK `status<>'LOCKED' OR lock_source IS NOT NULL` | FEAT-PAY-015 |
| `ledger_accounts` | `code` thêm `1020`, `2011`; `purpose` thêm `PAYOUT_CLEARING`, `CUSTOMER_WALLET_HELD` | | Chart of accounts §3 |
| `journal_entries` | `entry_type` thêm `WALLET_HOLD`, `PAYMENT_WALLET_CAPTURE`, `WALLET_HOLD_RELEASE`, `PAYOUT`, `COMPENSATION`; `source_type` thêm `WALLET_HOLD`, `SETTLEMENT_PAYOUT` | | |
| `journal_entries` | `compensates_entry_id` | uuid NULL FK `journal_entries.id` | Entry gốc được bù trừ (BR-PAY-047) |
| `journal_entries` | `approval_request_id` | uuid NULL | Approval của MOD-01 cho `COMPENSATION` |
| `payments` | ~~`method` thêm `VOUCHER_ONLY`, CHECK `amount >= 0`~~ — Deprecated (ADR-014): đơn 0 ₫ không có payment (D7); giữ CHECK `amount > 0` | | FEAT-PAY-016 |
| `payments` | `discount_amount` | bigint NOT NULL DEFAULT 0, CHECK `>= 0` | Snapshot giảm giá voucher |
| `payments` | `expires_at`, `confirmed_at` | timestamptz | Yêu cầu thanh toán (FEAT-PAY-017) |
| `payments` | `cancel_reason` | varchar(24) CHECK IN (`EXPIRED`,`CUSTOMER_CANCELLED`,`ORDER_CLOSED`) | |
| `payments` | `wallet_hold_id` | uuid NULL FK `wallet_holds.id` | |
| `payments` | `last_status_check_at` | timestamptz | Giới hạn `refresh` |
| `payments` | `orphan_status` | varchar(24) NOT NULL DEFAULT `NONE`, CHECK IN (`NONE`,`DETECTED`,`RESOLVED_TICKETED`,`RESOLVED_COMPENSATED`) | FEAT-PAY-018 |
| `payments` | `orphan_detected_at`, `orphan_resolved_at` | timestamptz | |
| `refunds` | Lý do và khóa bù trừ theo §2.7 | Phân biệt item thiếu vé với khoản thu provider thừa | FEAT-PAY-018, 011 |
| `refunds` | `cancellation_fee` | bigint NOT NULL DEFAULT 0, CHECK `>= 0` | Snapshot phí hủy |
| `refunds` | `cancellation_fee_policy_version` | int NULL | |
| `refunds` | `approval_request_id` | uuid NULL | Engine MOD-01 |
| `refunds` | `provider_idempotency_ref` | varchar(64) NOT NULL (`refund:{id}`) | BR-PAY-045 |
| `refund_items` | `ticket_id` (đã có) dùng làm khóa nhập từ `ticketIds`; thêm `cancellation_fee` bigint DEFAULT 0 | | FEAT-PAY-006, 020 |
| `refund_batches` | `event_id` uuid NULL; `approval_request_id` uuid NULL | | FEAT-PAY-007 |
| `reconciliation_runs` | `run_type` varchar(16) CHECK IN (`ON_DEMAND`,`DAILY_CLOSE`) DEFAULT `ON_DEMAND`; `business_date` date NULL | Partial unique `(business_date) WHERE run_type='DAILY_CLOSE' AND status='COMPLETED'` | BR-PAY-048 |
| `reconciliation_items` | `item_type` thêm `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER`, `DUPLICATE_RECORDING`, `TICKET_NOT_ISSUED`; `proposed_action` thêm `REFUND_DUPLICATE` | | BR-PAY-049 |
| `fee_policies` | `fee_type` thêm `CANCELLATION`; `event_id` uuid NULL; `tiers` jsonb (`[{minHoursBefore, feeBps}]`) | Unique `(fee_type, organization_id, event_id, version)` | FEAT-PAY-020 |

Index mới: `payments(orphan_status, updated_at) WHERE orphan_status='DETECTED'`; `payments(status, expires_at) WHERE status='PENDING' AND confirmed_at IS NULL`; `refunds(approval_request_id)`.

### 6.2. `wallet_holds`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `wallet_id` | uuid | FK, NOT NULL | |
| `purpose` | varchar(16) | CHECK IN (`PAYMENT`,`RESALE`,`TRANSFER_FEE`) | `RESALE` dùng bởi MOD-10 (Phase 4); `TRANSFER_FEE` giữ phí chuyển nhượng tới khi người nhận chấp nhận (D6) |
| `ref_type`, `ref_id` | varchar(24), uuid | NOT NULL; UNIQUE `(purpose, ref_id)` | payment id / resale transaction id / transfer id |
| `amount` | bigint | CHECK `> 0` | |
| `status` | varchar(16) | CHECK IN (`ACTIVE`,`CAPTURED`,`RELEASED`,`EXPIRED`) | |
| `expires_at` | timestamptz | NOT NULL | |
| `hold_entry_id`, `close_entry_id` | uuid | FK `journal_entries.id` | Entry giữ và entry chốt/nhả |
| `version` + audit fields | | | |

### 6.3. `payment_receipts` (append-only)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `receipt_no` | varchar(16) | UNIQUE, mẫu `RC-YYYY-NNNNNNN` (sequence theo năm) |
| `kind` | varchar(12) | CHECK IN (`ORIGINAL`,`ADJUSTMENT`) |
| `adjusts_receipt_id` | uuid | FK NULL (bắt buộc khi `ADJUSTMENT`) |
| `source_type`, `source_id` | varchar(16), uuid | `PAYMENT`/`REFUND`/`TOPUP`; partial unique `(source_type, source_id) WHERE kind='ORIGINAL'` |
| `user_id`, `organization_id`, `event_id`, `performance_id` | uuid | Scope |
| `amount` | bigint | CHECK `>= 0` |
| `snapshot` | jsonb | Nội dung biên nhận lúc phát hành (BTC, sự kiện, dòng vé, giảm, phí, phí hủy) |
| `issued_at` | timestamptz | NOT NULL |

DB role ứng dụng: chỉ `INSERT, SELECT`.

### 6.4. `provider_webhook_events`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `provider`, `event_id` | varchar(16), varchar(64) | UNIQUE `(provider, event_id)` |
| `provider_ref` | varchar(64) | index |
| `signature_valid` | boolean | Chỉ lưu khi true (callback sai chữ ký chỉ vào security log) |
| `payload` | jsonb | NULL sau 90 ngày |
| `status` | varchar(12) | `RECEIVED`,`PROCESSED`,`FAILED` |
| `received_at`, `processed_at` | timestamptz | |
| `attempt_count` | smallint | Retry xử lý nội bộ |

### 6.5. `settlements` và `settlement_lines`

| Bảng | Cột chính |
|---|---|
| `settlements` | `id` PK, `organization_id`, `event_id`, `status` (theo [state-machine.md](state-machine.md) §6), `gross`, `discount`, `refunded`, `cancellation_fee_retained`, `platform_fee`, `net_payable` (bigint), `figures_hash` (phát hiện số liệu thay đổi), `approval_request_id`, `created_by`, `approved_by`, `approved_at`, `payout_ref`, `payout_entry_id` FK `journal_entries.id`, `completed_at`, `voided_reason`, `version` + audit. CHECK `approved_by IS NULL OR approved_by <> created_by`; partial unique `(organization_id, event_id) WHERE status NOT IN ('REJECTED','VOIDED')` |
| `settlement_lines` | `id`, `settlement_id` FK, `line_type` (`GROSS`,`DISCOUNT`,`REFUND`,`CANCELLATION_FEE`,`PLATFORM_FEE`,`PRIOR_PERIOD_ADJUSTMENT`), `performance_id` NULL, `amount` bigint, `source_ref` (entry/refund id) |

### 6.6. `ledger_rebuild_runs` và `finance_exports`

| Bảng | Cột chính |
|---|---|
| `ledger_rebuild_runs` | `id`, `scope_type`, `scope_id`, `mode` (`DRY_RUN`/`APPLY`), `status` (`RUNNING`/`COMPLETED`/`FAILED`), `accounts_checked`, `drift_count`, `drift_total`, `drifts jsonb`, `reason`, `triggered_by`, `started_at`, `completed_at`. Partial unique `(scope_type, scope_id) WHERE status='RUNNING'` (NULLS NOT DISTINCT) |
| `finance_exports` | `id`, `report_type`, `format`, `filters jsonb`, `requested_by`, `scope_type`, `scope_id`, `status` (`QUEUED`/`RUNNING`/`READY`/`FAILED`/`EXPIRED`), `row_count`, `storage_key`, `expires_at` (file, 7 ngày), `error`, audit fields |

### 6.7. ER bổ sung

```mermaid
erDiagram
    WALLETS ||--o{ WALLET_HOLDS : reserves
    WALLET_HOLDS |o--o| PAYMENTS : "for payment"
    PAYMENTS ||--o| PAYMENT_RECEIPTS : "receipted by"
    REFUNDS ||--o| PAYMENT_RECEIPTS : "receipted by"
    PAYMENT_RECEIPTS |o--o{ PAYMENT_RECEIPTS : adjusts
    SETTLEMENTS ||--|{ SETTLEMENT_LINES : contains
    SETTLEMENTS |o--o| JOURNAL_ENTRIES : "paid out by"
    JOURNAL_ENTRIES |o--o{ JOURNAL_ENTRIES : compensates
    WALLET_HOLDS {
        uuid id PK
        uuid wallet_id FK
        string purpose
        uuid ref_id
        bigint amount
        string status
        timestamptz expires_at
    }
    PAYMENT_RECEIPTS {
        uuid id PK
        string receipt_no
        string kind
        string source_type
        uuid source_id
        bigint amount
    }
    PROVIDER_WEBHOOK_EVENTS {
        uuid id PK
        string provider
        string event_id
        string status
    }
    SETTLEMENTS {
        uuid id PK
        uuid organization_id
        uuid event_id
        string status
        bigint net_payable
        uuid payout_entry_id FK
    }
    SETTLEMENT_LINES {
        uuid id PK
        uuid settlement_id FK
        string line_type
        bigint amount
    }
    LEDGER_REBUILD_RUNS {
        uuid id PK
        string mode
        string status
        int drift_count
    }
    FINANCE_EXPORTS {
        uuid id PK
        string report_type
        string format
        string status
        int row_count
    }
```

# Data Model — MOD-10 Resale Marketplace (RSL)

> **Đề xuất (Proposed)** — chưa có migration. Quy ước: snake_case số nhiều, UUID PK (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`, `version` cho optimistic lock.
> RSL chỉ ghi 4 bảng của mình (`resale_risk_cases` bổ sung theo đặc tả v2 — đề xuất đưa vào domain-model §2/§7). Dữ liệu vé/tiền/chính sách đọc qua service interface của TKT/PAY/EVT.

## 1. ER

```mermaid
erDiagram
    TICKETS ||--o{ RESALE_LISTINGS : listed_as
    RESALE_LISTINGS ||--o{ RESALE_TRANSACTIONS : sold_through
    RESALE_TRANSACTIONS ||--o{ DISPUTES : disputed_in
    RESALE_RISK_CASES |o--o{ RESALE_TRANSACTIONS : holds
    RESALE_TRANSACTIONS }o--o| PAYMENTS : paid_by
    RESALE_TRANSACTIONS }o--o| TICKETS : issues_new
    RESALE_LISTINGS {
        uuid id PK
        uuid ticket_id FK
        uuid performance_id FK
        uuid seller_user_id FK
        bigint face_value_vnd
        bigint price_vnd
        bigint price_cap_vnd
        int max_ratio_bps
        varchar status
        timestamptz expires_at
        int version
    }
    RESALE_TRANSACTIONS {
        uuid id PK
        uuid listing_id FK
        uuid buyer_user_id FK
        uuid seller_user_id FK
        bigint amount_vnd
        bigint fee_vnd
        bigint payout_vnd
        bigint refunded_vnd
        varchar status
        varchar saga_step
        boolean stuck
        boolean payout_hold
        boolean review_hold
        uuid risk_case_id FK
        int version
    }
    DISPUTES {
        uuid id PK
        uuid resale_transaction_id FK
        uuid opened_by FK
        varchar status
        varchar outcome
        bigint refund_amount_vnd
        uuid resolved_by FK
        uuid approved_by FK
        uuid support_case_id
        uuid approval_request_id
        int version
    }
    RESALE_RISK_CASES {
        uuid id PK
        uuid subject_user_id FK
        varchar status
        int score
        jsonb signals
        varchar restriction
        timestamptz restricted_until
        int version
    }
```

## 2. `resale_listings`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| ticket_id | uuid | N | FK logic → `tickets.id` (TKT); không FK vật lý chéo module nếu tách schema sau này |
| performance_id | uuid | N | Denormalized để tìm kiếm |
| event_id | uuid | N | Denormalized (policy, báo cáo) |
| organization_id | uuid | N | Scope báo cáo Organizer/Accountant |
| performance_seat_id | uuid | N | Hiển thị ghế, sơ đồ |
| section_id | uuid | N | Lọc theo khu |
| tier_id | uuid | N | Lọc theo hạng vé |
| seller_user_id | uuid | N | Chủ vé tại thời điểm tạo |
| face_value_vnd | bigint | N | `CHECK (face_value_vnd > 0)` — mệnh giá snapshot (OD-RSL-4) |
| max_ratio_bps | int | N | Ratio hiệu lực snapshot, `CHECK (max_ratio_bps BETWEEN 5000 AND 20000)` |
| price_cap_vnd | bigint | N | = floor(face × bps / 10000) |
| price_vnd | bigint | N | `CHECK (price_vnd > 0 AND price_vnd <= price_cap_vnd)` |
| status | varchar(16) | N | `CHECK (status IN ('ACTIVE','RESERVED','SOLD','CANCELLED','EXPIRED'))` |
| reserved_by_transaction_id | uuid | Y | Khi `RESERVED` |
| reserved_until | timestamptz | Y | Khi `RESERVED` |
| expires_at | timestamptz | N | Cutoff = start_at − cutoff_minutes |
| cancel_reason | varchar(32) | Y | `SELLER`, `RESALE_DISABLED`, `PERFORMANCE_CANCELLED`, `POSTPONED`, `INCIDENT`, `SELLER_LOCKED`, `TICKET_REVOKED`, `SUSPENDED` (đặc tả v2, FEAT-RSL-017) |
| sold_at, cancelled_at | timestamptz | Y | |
| version | int | N | Optimistic lock |
| created_at, created_by, updated_at, updated_by | | N | Audit fields |

Index / unique:
- `UNIQUE (ticket_id) WHERE status IN ('ACTIVE','RESERVED')` — BR-RSL-007.
- `(performance_id, status, price_vnd)` — tìm kiếm theo giá.
- `(performance_id, status, section_id, price_vnd)` — lọc khu.
- `(seller_user_id, status)` — "Listing của tôi", đếm BR-RSL-032.
- `(status, expires_at)` — job cutoff; `(status, reserved_until)` — job reservation.

## 3. `resale_transactions`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| listing_id | uuid | N | FK → `resale_listings.id` |
| ticket_id | uuid | N | Vé cũ |
| new_ticket_id | uuid | Y | Sau SWAP |
| performance_id | uuid | N | Đếm BR-RSL-026 |
| buyer_user_id, seller_user_id | uuid | N | `CHECK (buyer_user_id <> seller_user_id)` |
| amount_vnd | bigint | N | Snapshot `price_vnd`, `CHECK (amount_vnd > 0)` |
| fee_bps | int | N | Snapshot phí |
| fee_vnd, payout_vnd | bigint | Y | Tính khi giải ngân |
| refunded_vnd | bigint | N | Mặc định 0, `CHECK (refunded_vnd BETWEEN 0 AND amount_vnd)` |
| payment_id | uuid | Y | Payment `SUCCEEDED` (PAY) |
| status | varchar(16) | N | `PAYMENT_PENDING`, `ESCROWED`, `TRANSFERRED`, `SETTLED`, `COMPENSATING`, `REFUNDED`, `FAILED`, `EXPIRED`, `CANCELLED` |
| saga_step | varchar(16) | N | `PAY`, `CAPTURE_ESCROW`, `SWAP`, `MARK_SOLD`, `SETTLE`, `COMPENSATE`, `DONE` |
| retry_count | int | N | Mặc định 0 |
| next_retry_at | timestamptz | Y | |
| last_error | text | Y | Mã lỗi + thông điệp rút gọn (không chứa PII) |
| stuck | boolean | N | Mặc định false |
| reservation_expires_at | timestamptz | N | |
| payout_release_at | timestamptz | Y | end_at + 48h, tính khi `TRANSFERRED` |
| payout_hold | boolean | N | Mặc định false |
| review_hold | boolean | N | Mặc định false; true khi bị tạm ngừng xét duyệt trước SWAP (BR-RSL-042) — job resume bỏ qua |
| risk_case_id | uuid | Y | FK → `resale_risk_cases.id` khi bị giữ do hồ sơ rủi ro |
| settled_at | timestamptz | Y | |
| version + audit fields | | N | |

Index / unique:
- `UNIQUE (listing_id) WHERE status IN ('PAYMENT_PENDING','ESCROWED','COMPENSATING')` — BR-RSL-010.
- `(status, next_retry_at) WHERE stuck = false` — job resume.
- `(status, payout_release_at) WHERE payout_hold = false` — job giải ngân.
- `(buyer_user_id, performance_id, status)` — BR-RSL-026; `(seller_user_id, status)`.
- `(stuck) WHERE stuck = true` — Operations Center.
- `(status, next_retry_at) WHERE stuck = false AND review_hold = false` thay cho index resume ở trên (đặc tả v2).
- `(risk_case_id) WHERE risk_case_id IS NOT NULL` — áp dụng/gỡ giữ theo hồ sơ.

## 4. `disputes`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| resale_transaction_id | uuid | N | FK |
| opened_by | uuid | N | Buyer hoặc seller |
| opened_by_side | varchar(8) | N | `BUYER`/`SELLER` |
| reason_code | varchar(32) | N | `TICKET_REJECTED_AT_GATE`, `WRONG_SEAT_INFO`, `PAYOUT_NOT_RECEIVED`, `DUPLICATE_CHARGE`, `OTHER` |
| description | varchar(2000) | N | |
| evidence_refs | jsonb | Y | Danh sách tham chiếu tệp (lưu trữ do OPS) |
| status | varchar(20) | N | `OPEN`, `UNDER_REVIEW`, `PENDING_APPROVAL`, `RESOLVED`, `REJECTED`, `WITHDRAWN` |
| assigned_admin_id | uuid | Y | |
| outcome | varchar(20) | Y | `RELEASE_TO_SELLER`, `PARTIAL_REFUND`, `FULL_REFUND` |
| refund_amount_vnd | bigint | Y | `CHECK (refund_amount_vnd IS NULL OR refund_amount_vnd > 0)` |
| resolution_note | text | Y | ≥ 20 ký tự khi kết thúc |
| resolved_by, approved_by | uuid | Y | `CHECK (approved_by IS NULL OR approved_by <> resolved_by)` |
| approval_required | boolean | N | |
| support_case_id | uuid | Y | Tham chiếu logic `support_cases.id` (MOD-09) khi chuyển cấp từ khiếu nại (BR-RSL-045) |
| approval_request_id | uuid | Y | Tham chiếu logic `approval_requests.id` (MOD-01) khi `PENDING_APPROVAL` (BR-RSL-046); unique khi khác null |
| resolved_at, approved_at | timestamptz | Y | |
| version + audit fields | | N | |

Index / unique: `UNIQUE (resale_transaction_id) WHERE status IN ('OPEN','UNDER_REVIEW','PENDING_APPROVAL')`; `(status, created_at)` cho hàng đợi Admin.

## 4a. `resale_risk_cases` (đặc tả v2 — FEAT-RSL-016, 017)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| subject_user_id | uuid | N | Người dùng bị đánh giá |
| source | varchar(16) | N | `AUTO_SCAN`, `ML_ANOMALY`, `ACCESS_RISK`, `COMPLAINT`, `MANUAL_REVIEW` (nguồn mở hồ sơ) |
| support_case_id | uuid | Y | Khi mở từ khiếu nại (MOD-09) |
| status | varchar(12) | N | `CHECK (status IN ('OPEN','SUSPENDED','CLEARED','CONFIRMED'))` |
| score | smallint | N | `CHECK (score BETWEEN 0 AND 100)` |
| signals | jsonb | N | Mảng `{code, weight, evidence:{type,id}, observedAt}`; không chứa PII thô hoặc feature thô của AIM |
| restriction | varchar(16) | Y | `BLOCK_LISTING`, `BLOCK_PURCHASE`, `BLOCK_ALL`; khác null khi `SUSPENDED`/`CONFIRMED` |
| restricted_until | timestamptz | Y | `CHECK (restriction IS NULL OR restricted_until IS NOT NULL)` |
| decided_by | uuid | Y | Admin hoặc null khi System tạm ngừng tự động |
| decision_note | text | Y | ≥ 20 ký tự khi `CLEARED`/`CONFIRMED` |
| decided_at, closed_at | timestamptz | Y | |
| version + audit fields | | N | |

Index / unique:
- `UNIQUE (subject_user_id) WHERE status IN ('OPEN','SUSPENDED')` — BR-RSL-041.
- `(status, score DESC, created_at)` — hàng đợi Admin.
- `(subject_user_id, restricted_until) WHERE restriction IS NOT NULL` — kiểm tra hạn chế khi đăng bán/mua lại (BR-RSL-042).

## 4b. Khóa chính sách chuyển nhượng (lưu ở MOD-02)

RSL không có bảng chính sách riêng. Khóa `resale.*` và `transfer.*` (business-rules §1) lưu trong `event_policies` (phiên bản bất biến) của MOD-02 và cấu hình nền tảng; **yêu cầu MOD-02**: thêm `kind='TRANSFER'` (hoặc gộp `RESALE_TRANSFER`) vào `CHECK kind IN (...)` của `event_policies`. Listing snapshot các giá trị đã dùng (`max_ratio_bps`, `price_cap_vnd`); thao tác chuyển nhượng/tặng của MOD-09 nên lưu `policy_version_id` đã đánh giá.

## 5. Dữ liệu module khác được dùng (không sở hữu)

| Dữ liệu | Module | Cách dùng |
|---|---|---|
| `tickets` (`status`, `owner_user_id`, `lock_reason`, `lock_ref`, `issue_reason`, `origin_ticket_id`, `resale_transaction_id`, `transfer_count`, `ticket_tier_id`, `issue_source`) | TKT | Lock/unlock/reissue qua `TicketService`; các cột `lock_*`, `origin_ticket_id`, `resale_transaction_id` là **yêu cầu** gửi MOD-09 |
| `ticket_ownerships` | TKT | TKT ghi khi SWAP |
| `payments` (`reference_type`, `reference_id`) | PAY | OD-RSL-6 |
| `journal_entries`, `ledger_postings`, tài khoản `RESALE_ESCROW`, `PLATFORM_FEE_REVENUE`, `PAYMENT_CLEARING` | PAY | Qua `LedgerService.post(entry, idempotencyKey)` |
| `event_policies` (`resale.*`) | EVT | Đọc/ghi qua `EventPolicyService` |
| `order_items.unit_price` | BKG | Mệnh giá |
| `support_cases` | TKT (Customer Support) | Tham chiếu `support_case_id`; không ghi |
| `approval_requests` | ACC (engine phê duyệt) | Tạo qua `ApprovalService.request`; RSL lưu `approval_request_id` |
| `kernel.idempotency_records` | Shared Kernel (`scope='RSL'`, ghi qua `IdempotencyService`) | Lưu kết quả theo key cho API ghi của RSL |

## 6. Transaction boundaries

| Thao tác | Ranh giới transaction |
|---|---|
| Tạo listing | 1 transaction: INSERT listing + TKT lock (UPDATE có điều kiện) + outbox + idempotency record |
| Reserve | 1 transaction: UPDATE listing có điều kiện + INSERT transaction + outbox |
| Capture escrow | Transaction của PAY (entry) → transaction RSL cập nhật `ESCROWED` (idempotent theo key) |
| SWAP | Transaction của TKT (void + issue + ownership + outbox) → transaction RSL (`TRANSFERRED`, listing `SOLD`, outbox) |
| Settle | Transaction PAY (entry) → transaction RSL (`SETTLED`) |
| Tạm ngừng / gỡ / xác nhận hồ sơ rủi ro | 1 transaction RSL theo lô ≤ 500: UPDATE hồ sơ (điều kiện `version`), listing (`status='ACTIVE'`), giao dịch (`review_hold`, `payout_hold`), mở khóa vé TKT in-process, outbox; hoàn tiền tách sang saga `COMPENSATE` |
| Mỗi bước giữa module | Không dùng distributed transaction; saga + idempotency key theo bước (xem [technical-design.md](technical-design.md)) |

## 7. Lifecycle & retention

- Listing/giao dịch/tranh chấp không bị xóa vật lý (dữ liệu tài chính); retention đề xuất ≥ 5 năm theo nghĩa vụ lưu chứng từ kế toán — cần xác nhận pháp lý.
- `last_error` và `evidence_refs` không chứa PII thô; tệp bằng chứng tuân theo [data-protection.md](../../15-security/data-protection.md).

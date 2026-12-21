# Data Model — MOD-09 Ticket Issuance & Check-in (TKT)

> Trạng thái: **Đề xuất (Proposed)**. Tên bảng theo [domain-model.md](../../08-system-design/domain-model.md) §2. UUID PK, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by` (+ `version`). `checkins` và `ticket_ownerships` là append-only (ownership chỉ được set `valid_to` một lần).

## 1. Danh sách bảng

| Bảng | Nguồn | Mô tả |
|---|---|---|
| `tickets` | domain-model | Vé |
| `ticket_ownerships` | domain-model | Lịch sử chủ sở hữu |
| `checkins` | domain-model | Log quét (VERIFY/CHECKIN) |
| `gates` | domain-model | Cổng vận hành **theo suất diễn**, sinh từ `venue_gates` của MOD-02 (cập nhật ADR-014) |
| `staff_assignments` | domain-model | Phân công Staff theo suất/cổng |
| `ticket_signing_keys` | domain-model §7 | Metadata khóa ký QR (khóa riêng nằm trong secret store) |
| `ticket_transfers` | **đề xuất bổ sung** (đặc tả v2 9.2) | Yêu cầu tặng/chuyển nhượng chờ người nhận chấp nhận |
| `checkin_exceptions` | **đề xuất bổ sung** (đặc tả v2 9.3) | Ngoại lệ check-in, giữ trạng thái `PENDING_APPROVAL` của TKT; quyết định ở `approval_requests` (MOD-01) |
| `gate_dispatches` | **đề xuất bổ sung** (đặc tả v2 9.4) | Điều phối khu từ cổng quá tải sang cổng khác |
| `scan_anomalies` | **đề xuất bổ sung** (đặc tả v2 9.5) | Cảnh báo quét bất thường |
| `support_cases` | domain-model (Customer Support) | Yêu cầu hỗ trợ / khiếu nại |
| `support_messages` | domain-model | Tin nhắn và ghi chú nội bộ của case |
| `support_attachments` | domain-model | Metadata tệp đính kèm (tệp ở object storage) |

Dùng chung (không thuộc TKT): `outbox_messages` (shared kernel), bảng inbox `processed_events` của consumer (đề xuất chung với cơ chế outbox — [event-driven-design.md](../../08-system-design/event-driven-design.md)). Đọc qua port: `orders`, `order_items`, `performance_seats` (MOD-04), `performances`, `event_policies`, `venues`, `venue_gates`, `venue_amenities`, `ticket_tiers` (MOD-02), `map_sections`, `map_seats` (MOD-03), `users` (MOD-01), `payments`, `refunds` (MOD-08), `resale_transactions` (MOD-10). Ghi qua service của module khác: `approval_requests` (MOD-01, engine phê duyệt), `notifications` (MOD-14, Notification Center), `audit_logs` (kernel, `AuditService`).

## 2. Chi tiết

### 2.1. `tickets`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `ticket_ref` | char(26) | NOT NULL, UNIQUE | Mã ngẫu nhiên 128-bit base32 dùng trong QR (không đoán được, không lộ UUID) |
| `order_id`, `order_item_id` | uuid | NOT NULL | Từ MOD-04 |
| `event_id`, `performance_id`, `organization_id` | uuid | NOT NULL | Scope, truy vấn |
| `performance_seat_id` | uuid | NULL nếu khu đứng | Tham chiếu logic ghế đúng suất |
| `zone_inventory_id` | uuid | NULL nếu ghế đánh số | Tham chiếu logic performance_zone_inventories, cùng performance_id và map_section_id = section_id. Nhiều vé dùng chung khu |
| `section_id` | uuid | NOT NULL | Snapshot để kiểm tra cổng không cần join |
| `seat_label` | varchar(32) | NULL đúng khi vé đứng | Nhãn ghế lúc bán, vé đứng dùng thông tin section, không sinh số ghế |
| `ticket_tier_id` | uuid | NOT NULL | |
| `owner_user_id` | uuid | NOT NULL (INV-007) | |
| `status` | varchar(12) | CHECK IN (`ISSUED`,`LOCKED`,`CHECKED_IN`,`VOIDED`,`REVOKED`) | |
| `qr_version` | int | NOT NULL DEFAULT 1 | Tăng khi khóa bị lộ |
| `lineage_root_id` | uuid | NOT NULL | Vé gốc của chuỗi (chính nó khi mua) |
| `replaces_ticket_id` | uuid | FK `tickets.id`, UNIQUE, NULL | Vé bị thay thế |
| `transfer_count`, `reissue_count` | smallint | NOT NULL DEFAULT 0 | Đếm theo chuỗi (copy +1 sang vé mới) |
| `lock_reason` | varchar(24) | NULL; CHECK `(status='LOCKED') = (lock_reason IS NOT NULL)` | `RESALE` (niêm yết MOD-10), `TRANSFER` (chờ người nhận chấp nhận), `RECOVERY` (chờ phương án MOD-12) — domain-model §3.9 |
| `lock_ref` | uuid | NULL | `transferId`, `listingId` hoặc `recoveryOfferId` tương ứng `lock_reason` |
| `void_reason` | varchar(24) | NULL | `TRANSFER`, `RESALE`, `REISSUE`, `RECOVERY_SEAT_CHANGE` |
| `revoke_reason` | varchar(24) | NULL | `REFUND`, `PERFORMANCE_CANCELLED`, `FRAUD`, `DISPUTE` |
| `resale_transaction_id` | uuid | NULL | Giao dịch bán lại tạo ra vé này (đề xuất của MOD-10, domain-model §7); `replaces_ticket_id` đóng vai trò `origin_ticket_id` |
| `attendee_name` | varchar(100) | NULL | Người tham dự (FEAT-TKT-013); NULL = chủ vé |
| `attendee_email` | varchar(254) | NULL | Liên hệ người tham dự (tùy chọn) |
| `attendee_updated_at` | timestamptz | NULL | |
| `issued_at`, `checked_in_at`, `voided_at`, `revoked_at` | timestamptz | | |
| `version` + audit fields | | | |

Ràng buộc/Index:
- CHECK `num_nonnulls(performance_seat_id, zone_inventory_id) = 1` và `(performance_seat_id IS NULL) = (seat_label IS NULL)`. Định danh item bắt buộc cho cả hai.
- Partial unique `(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` — INV-002.
- Partial unique `(order_item_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` — BR-TKT-001.
- CHECK `(status='VOIDED') = (void_reason IS NOT NULL)`; CHECK `(status='REVOKED') = (revoke_reason IS NOT NULL)`.
- Index `(owner_user_id, status)`; `(performance_id, status)`; `(lineage_root_id)`.

### 2.2. `ticket_ownerships`

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `ticket_id` | uuid | FK, NOT NULL | |
| `lineage_root_id` | uuid | NOT NULL | Truy vết chuỗi |
| `owner_user_id` | uuid | NOT NULL | |
| `acquired_via` | varchar(12) | `PURCHASE`,`TRANSFER`,`REISSUE`,`RECOVERY`,`RESALE` | |
| `transfer_id` | uuid | UNIQUE, NULL | Idempotency chuyển nhượng; khóa đối chiếu phí với MOD-08 |
| `previous_owner_user_id` | uuid | NULL | |
| `valid_from` | timestamptz | NOT NULL | |
| `valid_to` | timestamptz | NULL | Đóng khi vé bị VOID/REVOKE |

Partial unique `(ticket_id) WHERE valid_to IS NULL` — INV-007.

### 2.3. `checkins` (append-only)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `scan_id` | uuid | UNIQUE, NOT NULL | Sinh bởi thiết bị — idempotency |
| `ticket_id` | uuid | NULL (token không giải được) | |
| `performance_id`, `gate_id` | uuid | NOT NULL | |
| `staff_user_id`, `device_id` | uuid / varchar(64) | NOT NULL | |
| `action` | varchar(8) | `VERIFY`, `CHECKIN` | |
| `result` | varchar(32) | `VALID`, `ACCEPTED`, `REJECTED_ALREADY_CHECKED_IN`, `REJECTED_INVALID_TOKEN`, `REJECTED_INVALID_CODE`, `REJECTED_EXPIRED_TOKEN`, `REJECTED_OLD_VERSION`, `REJECTED_VOIDED`, `REJECTED_REVOKED`, `REJECTED_LOCKED`, `REJECTED_WRONG_EVENT`, `REJECTED_WRONG_PERFORMANCE`, `REJECTED_WRONG_GATE`, `REJECTED_OUTSIDE_WINDOW`, `REJECTED_PERFORMANCE_CANCELLED`, `REJECTED_DUPLICATE_OFFLINE` | CHECK `result <> 'ACCEPTED' OR action='CHECKIN'` |
| `source` | varchar(12) | `ONLINE`, `OFFLINE_SYNC`, `EXCEPTION` | `EXCEPTION` = check-in thực thi sau khi ngoại lệ được duyệt |
| `input_method` | varchar(8) | `QR`, `MANUAL` | FEAT-TKT-018 |
| `exception_id` | uuid | FK `checkin_exceptions.id`, NULL | |
| `qr_version`, `kid` | int, varchar(16) | | Phục vụ điều tra |
| `scanned_at` | timestamptz | NOT NULL | Giờ thiết bị (offline) hoặc server |
| `received_at` | timestamptz | NOT NULL | Giờ server |

Partial unique `(ticket_id) WHERE result='ACCEPTED'` — INV-006. Index `(performance_id, gate_id, received_at)`; `(ticket_id, received_at)`. Phân vùng theo tháng (`received_at`) khi dữ liệu lớn (đề xuất).

### 2.4. `gates` (cổng vận hành theo suất diễn)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `performance_id` | uuid | NOT NULL (cập nhật ADR-014: cổng theo suất) |
| `venue_gate_id` | uuid | NOT NULL — tham chiếu `venue_gates` (MOD-02) |
| `venue_id`, `organization_id` | uuid | NOT NULL |
| `code` | varchar(16) | UNIQUE `(performance_id, code)` (thay UNIQUE `(venue_id, code)` của vòng 1); sao chép từ `venue_gates` |
| `capacity_per_minute` | smallint | NULL, CHECK 1–600 — công suất quét/phút dùng phát hiện quá tải (BR-TKT-036) |
| `display_order` | smallint | Sao chép thứ tự cổng từ `venue_gates`, dùng gợi ý cổng liền kề |
| `name` | varchar(100) | NOT NULL |
| `allowed_section_ids` | uuid[] | DEFAULT `{}` (= mọi section) |
| `status` | varchar(8) | `ACTIVE`, `INACTIVE` |
| `offline_enabled` | boolean | DEFAULT false (Phase 2 mở rộng) |
| `offline_max_bundle_age_minutes` | smallint | DEFAULT 30, CHECK ≤ 30 |
| `version` + audit fields | | |

### 2.5. `staff_assignments`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `user_id`, `organization_id`, `performance_id` | uuid | NOT NULL |
| `gate_id` | uuid | FK, NULL = mọi cổng |
| `role_assignment_id` | uuid | Tham chiếu `role_assignments` của MOD-01 |
| `status` | varchar(8) | `ACTIVE`, `REVOKED`, `EXPIRED` |
| `valid_from`, `valid_until` | timestamptz | `valid_until` = `performance.ends_at + 24 h` |
| `assigned_by`, `revoked_by`, `revoked_at` | | |
| audit fields | | |

Partial unique `(user_id, performance_id, COALESCE(gate_id, '00000000-0000-0000-0000-000000000000')) WHERE status='ACTIVE'`. Index `(user_id, status)`.

### 2.6. `ticket_signing_keys` (đề xuất)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `kid` | varchar(16) | PK |
| `algorithm` | varchar(8) | `Ed25519` |
| `public_key` | bytea | NOT NULL |
| `secret_ref` | varchar(128) | Tham chiếu secret store (không lưu khóa riêng) |
| `status` | varchar(12) | `ACTIVE`, `VERIFY_ONLY`, `RETIRED`, `REVOKED`; partial unique `(status) WHERE status='ACTIVE'` |
| `activated_at`, `verify_until`, `revoked_at` | timestamptz | |
| `reason` | text | |

### 2.7. `ticket_transfers` (đề xuất — FEAT-TKT-010)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | = `transferId`, khóa idempotency với phí MOD-08 |
| `ticket_id` | uuid | FK `tickets.id`, NOT NULL | Vé đang `LOCKED(TRANSFER)` |
| `from_user_id`, `to_user_id` | uuid | NOT NULL, CHECK `from_user_id <> to_user_id` | |
| `status` | varchar(12) | `PENDING`, `ACCEPTED`, `DECLINED`, `CANCELLED`, `EXPIRED`, `FAILED` | |
| `message` | varchar(200) | NULL | Lời nhắn tặng |
| `fee_amount` | bigint | NOT NULL DEFAULT 0 | VND, snapshot từ chính sách phí MOD-08 |
| `fee_status` | varchar(12) | `NONE`, `CHARGED`, `REFUNDED` | |
| `new_ticket_id` | uuid | FK `tickets.id`, UNIQUE, NULL | Vé mới khi `ACCEPTED` |
| `expires_at` | timestamptz | NOT NULL | min(now + `ticket.transfer_accept_hours`, hạn chót chuyển nhượng) |
| `responded_at` | timestamptz | NULL | |
| `failure_reason` | varchar(32) | NULL | `TICKET_REVOKED`, `PERFORMANCE_CANCELLED`, `RECIPIENT_LOCKED` |
| `version` + audit fields | | | |

Partial unique `(ticket_id) WHERE status='PENDING'` — mỗi vé tối đa một yêu cầu đang chờ. Index `(to_user_id, status)`, `(from_user_id, status)`, `(status, expires_at)` cho job hết hạn.

### 2.8. `checkin_exceptions` (đề xuất — FEAT-TKT-019)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `ticket_id`, `performance_id`, `gate_id` | uuid | NOT NULL | |
| `origin_checkin_id` | uuid | FK `checkins.id`, NOT NULL | Lượt quét bị từ chối gốc |
| `reason_code` | varchar(24) | CHECK IN (`OUTSIDE_WINDOW`,`WRONG_GATE`,`QR_UNREADABLE`,`EXPIRED_TOKEN`,`OLD_VERSION`) | BR-TKT-035 |
| `note` | varchar(500) | NOT NULL | |
| `id_document_checked` | boolean | NOT NULL DEFAULT false; CHECK `reason_code <> 'QR_UNREADABLE' OR id_document_checked` | |
| `requested_by` | uuid | NOT NULL | Staff |
| `approval_request_id` | uuid | NOT NULL | Tham chiếu `approval_requests` (MOD-01) |
| `status` | varchar(16) | `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `EXPIRED` | |
| `decided_by`, `decided_at`, `decision_note` | | NULL | Đồng bộ từ `identity.approval.*` |
| `execution_result` | varchar(32) | NULL | `ACCEPTED` hoặc lý do từ chối khi thực thi (ví dụ `REJECTED_ALREADY_CHECKED_IN`) |
| `expires_at` | timestamptz | NOT NULL | Tạo + `checkin.exception_ttl_minutes` |
| audit fields | | | |

Partial unique `(ticket_id) WHERE status='PENDING_APPROVAL'`; unique `(approval_request_id)`.

### 2.9. `gate_dispatches` (đề xuất — FEAT-TKT-020)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `performance_id` | uuid | NOT NULL |
| `from_gate_id`, `to_gate_id` | uuid | FK `gates.id`, NOT NULL, CHECK khác nhau |
| `section_ids` | uuid[] | NOT NULL, 1–50 phần tử |
| `status` | varchar(10) | `ACTIVE`, `EXPIRED`, `CANCELLED` |
| `valid_from`, `valid_until` | timestamptz | NOT NULL; `valid_until − valid_from` 5–120 phút |
| `message` | varchar(200) | NULL |
| `notify_attendees` | boolean | DEFAULT false |
| `trigger` | varchar(16) | `AUTO_ALERT`, `STAFF_REPORT`, `MANUAL` |
| `created_by`, `cancelled_by`, `cancelled_at` | | |

Không cho hai điều phối `ACTIVE` cùng khu: kiểm tra trong transaction với `SELECT … FOR UPDATE` các điều phối `ACTIVE` của suất (mảng không dùng được unique index trực tiếp). Index `(performance_id, status)`.

### 2.10. `scan_anomalies` (đề xuất — FEAT-TKT-021)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `performance_id` | uuid | NOT NULL |
| `type` | varchar(24) | `MULTI_GATE_SCAN`, `REPEATED_REJECTION`, `DEVICE_INVALID_TOKEN_RATE`, `MANUAL_ENTRY_FAILURES`, `OFFLINE_DUPLICATE` |
| `ticket_id`, `gate_id` | uuid | NULL |
| `device_id` | varchar(64) | NULL |
| `occurrences` | int | NOT NULL DEFAULT 1 |
| `first_detected_at`, `last_detected_at` | timestamptz | NOT NULL |
| `status` | varchar(12) | `OPEN`, `ACKNOWLEDGED`, `RESOLVED`, `DISMISSED` |
| `handled_by`, `handled_note` | | NULL |

Partial unique `(type, COALESCE(ticket_id::text, device_id)) WHERE status='OPEN'` — gộp cảnh báo lặp (BR-TKT-038).

### 2.11. `support_cases` (Customer Support — FEAT-TKT-022..027)

| Cột | Kiểu | Ràng buộc | Mô tả |
|---|---|---|---|
| `id` | uuid | PK | |
| `case_number` | varchar(16) | UNIQUE | `SC-YYMMDD-NNNNN` |
| `requester_user_id` | uuid | NOT NULL | Khách |
| `created_via` | varchar(8) | `CUSTOMER`, `STAFF` | |
| `category` | varchar(24) | `PAYMENT_COMPLAINT`, `TICKET_COMPLAINT`, `TRANSFER_COMPLAINT`, `REFUND_QUESTION`, `CHECKIN_ISSUE`, `ACCOUNT`, `EVENT_INFO`, `OTHER` | |
| `priority` | varchar(8) | `NORMAL`, `HIGH` | |
| `subject` | varchar(150) | NOT NULL | |
| `description` | text | NOT NULL, ≤ 5.000 ký tự | |
| `primary_link_type`, `primary_link_id` | varchar(24), uuid | NULL (bắt buộc với khiếu nại) | Đối tượng chính |
| `links` | jsonb | DEFAULT `[]` | Tối đa 5 `{type, id}` |
| `organization_id`, `event_id`, `performance_id` | uuid | NULL | Suy ra từ đối tượng liên kết — dùng cho scope |
| `queue` | varchar(16) | `STAFF`, `ACCOUNTANT`, `OPERATOR`, `ADMIN` | |
| `assignee_user_id` | uuid | NULL | |
| `escalation_level` | smallint | 1–3 | |
| `status` | varchar(20) | `NEW`, `ASSIGNED`, `IN_PROGRESS`, `WAITING_CUSTOMER`, `ESCALATED`, `RESOLVED`, `CLOSED`, `CANCELLED` | |
| `first_response_due_at`, `resolution_due_at`, `first_responded_at` | timestamptz | | SLA (BR-TKT-042) |
| `resolution_code` | varchar(24) | NULL | `REFUNDED`, `TICKET_REISSUED`, `COMPENSATED`, `NO_FAULT_FOUND`, `REFERRED_TO_DISPUTE`, `OTHER` |
| `resolution_summary` | text | NULL | |
| `resolution_refs` | jsonb | DEFAULT `[]` | Ví dụ `{type: REFUND, id}` |
| `resolved_at`, `closed_at` | timestamptz | NULL | |
| `rating` | smallint | NULL, CHECK 1–5 | |
| `rating_comment` | varchar(1000) | NULL | |
| `rated_at` | timestamptz | NULL | |
| `reopened_from_case_id` | uuid | FK, NULL | Case mới mở lại sau hạn |
| `version` + audit fields | | | |

Ràng buộc/Index: partial unique `(primary_link_type, primary_link_id) WHERE status NOT IN ('RESOLVED','CLOSED','CANCELLED')` (BR-TKT-040); CHECK `status <> 'RESOLVED' OR resolution_code IS NOT NULL`; index `(queue, status, priority)`, `(assignee_user_id, status)`, `(requester_user_id, created_at)`, `(performance_id, status)`, `(status, first_response_due_at)` cho job SLA.

### 2.12. `support_messages` (append-only)

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `case_id` | uuid | FK `support_cases.id`, NOT NULL |
| `author_user_id` | uuid | NOT NULL |
| `author_role` | varchar(16) | `CUSTOMER`, `STAFF`, `ACCOUNTANT`, `OPERATOR`, `ADMIN`, `SYSTEM` |
| `visibility` | varchar(8) | `PUBLIC`, `INTERNAL`; CHECK `author_role <> 'CUSTOMER' OR visibility='PUBLIC'` |
| `body` | text | NOT NULL, 1–5.000 ký tự |
| `created_at` | timestamptz | NOT NULL |

Index `(case_id, created_at)`. Không UPDATE/DELETE (quyền DB chỉ INSERT/SELECT).

### 2.13. `support_attachments`

| Cột | Kiểu | Ràng buộc |
|---|---|---|
| `id` | uuid | PK |
| `case_id` | uuid | FK, NOT NULL |
| `message_id` | uuid | FK `support_messages.id`, NULL (gắn khi gửi tin) |
| `uploaded_by` | uuid | NOT NULL |
| `file_name` | varchar(200) | NOT NULL |
| `content_type` | varchar(32) | `image/jpeg`, `image/png`, `application/pdf` |
| `size_bytes` | int | CHECK ≤ 5.242.880 |
| `storage_key` | varchar(256) | NOT NULL — khóa object storage riêng tư (MOD-14) |
| `sha256` | char(64) | NOT NULL |
| `scan_status` | varchar(10) | `PENDING`, `CLEAN`, `INFECTED` |
| `created_at` | timestamptz | NOT NULL |

Tối đa 10 tệp/case (kiểm tra trong transaction khi tải).

## 3. ER

```mermaid
erDiagram
    TICKETS ||--o{ TICKET_OWNERSHIPS : "owned through"
    TICKETS ||--o{ CHECKINS : "scanned in"
    TICKETS |o--o| TICKETS : replaces
    GATES ||--o{ CHECKINS : "at gate"
    GATES ||--o{ STAFF_ASSIGNMENTS : "staffed by"
    TICKET_SIGNING_KEYS ||--o{ CHECKINS : "verified with"
    TICKETS ||--o{ TICKET_TRANSFERS : "transferred via"
    CHECKINS ||--o| CHECKIN_EXCEPTIONS : "origin of"
    CHECKIN_EXCEPTIONS |o--o| CHECKINS : "executed as"
    GATES ||--o{ GATE_DISPATCHES : "redirects from"
    GATES ||--o{ SCAN_ANOMALIES : "flagged at"
    SUPPORT_CASES ||--o{ SUPPORT_MESSAGES : contains
    SUPPORT_CASES ||--o{ SUPPORT_ATTACHMENTS : "has evidence"
    SUPPORT_MESSAGES |o--o{ SUPPORT_ATTACHMENTS : attaches
    TICKETS {
        uuid id PK
        string ticket_ref
        uuid order_item_id
        uuid performance_seat_id
        uuid zone_inventory_id
        uuid owner_user_id
        string status
        int qr_version
        uuid replaces_ticket_id FK
        uuid lineage_root_id
    }
    TICKET_OWNERSHIPS {
        uuid id PK
        uuid ticket_id FK
        uuid owner_user_id
        string acquired_via
        uuid transfer_id
        timestamptz valid_to
    }
    CHECKINS {
        uuid id PK
        uuid scan_id
        uuid ticket_id FK
        uuid gate_id FK
        string action
        string result
        string kid FK
        timestamptz received_at
    }
    GATES {
        uuid id PK
        uuid performance_id
        uuid venue_gate_id
        int capacity_per_minute
        uuid venue_id
        string code
        string status
        boolean offline_enabled
    }
    STAFF_ASSIGNMENTS {
        uuid id PK
        uuid user_id
        uuid performance_id
        uuid gate_id FK
        string status
        timestamptz valid_until
    }
    TICKET_SIGNING_KEYS {
        string kid PK
        string algorithm
        string status
    }
    TICKET_TRANSFERS {
        uuid id PK
        uuid ticket_id FK
        uuid from_user_id
        uuid to_user_id
        string status
        timestamptz expires_at
    }
    CHECKIN_EXCEPTIONS {
        uuid id PK
        uuid ticket_id
        uuid origin_checkin_id FK
        string reason_code
        uuid approval_request_id
        string status
    }
    GATE_DISPATCHES {
        uuid id PK
        uuid from_gate_id FK
        uuid to_gate_id FK
        string status
        timestamptz valid_until
    }
    SCAN_ANOMALIES {
        uuid id PK
        string type
        uuid ticket_id
        uuid gate_id FK
        string status
    }
    SUPPORT_CASES {
        uuid id PK
        string case_number
        uuid requester_user_id
        string category
        string queue
        string status
        int escalation_level
    }
    SUPPORT_MESSAGES {
        uuid id PK
        uuid case_id FK
        string visibility
    }
    SUPPORT_ATTACHMENTS {
        uuid id PK
        uuid case_id FK
        uuid message_id FK
        string scan_status
    }
```

## 4. Ownership, lifecycle, transaction boundaries

| Chủ đề | Quy định |
|---|---|
| Ownership | Chỉ TKT ghi các bảng trên. MOD-10 (Phase 4) và MOD-12 thay đổi vé bằng cách gọi service của TKT. Bảng support thuộc TKT vì Customer Support là chức năng dùng chung do MOD-09 sở hữu (spec-v2-mapping §4); module khác chỉ đọc qua service interface |
| Lifecycle | `tickets`, `ticket_ownerships` lưu cùng vòng đời dữ liệu đơn hàng; `checkins` giữ ≥ 12 tháng rồi archive (đề xuất — [data-lifecycle.md](../../09-database/data-lifecycle.md)); `staff_assignments` hết hạn giữ để audit |
| TX phát hành | {inbox dedupe → N × INSERT ticket + ownership → outbox} |
| TX check-in | {UPDATE ticket có điều kiện → INSERT checkin → outbox} |
| TX chuyển nhượng | {lock ticket → UPDATE VOIDED + đóng ownership → INSERT ticket mới + ownership → outbox}; phí MOD-08 thu **trước** TX (saga) |
| TX thu hồi ngoài hoàn tiền / cấp lại đổi ghế | {lock ticket → đổi trạng thái → port MOD-04 cập nhật `performance_seats` → outbox} — một transaction (BR-TKT-027) |
| Thống kê | Không có bảng riêng: aggregate `checkins` qua index `(performance_id, gate_id, received_at)` mỗi 5 s, cache kết quả 5 s; nếu đo thấy chậm → thêm bảng counter (Phase 2 mở rộng) — xem [technical-design.md](technical-design.md) §7 |
| TX gửi yêu cầu chuyển nhượng | Phí MOD-08 thu **trước** (saga) → {lock ticket `FOR UPDATE` → `LOCKED(TRANSFER)` + INSERT `ticket_transfers PENDING` → outbox `ticket.transfer.requested`} |
| TX chấp nhận chuyển nhượng | {lock transfer + ticket → transfer `ACCEPTED` → vé cũ `VOIDED` + đóng ownership → INSERT vé mới + ownership `TRANSFER` → outbox `ticket.transfer.accepted`, `ticket.ticket.voided/issued/transferred`} |
| TX ngoại lệ check-in | Tạo: {INSERT `checkin_exceptions` + gọi service MOD-01 tạo `approval_requests` cùng transaction DB (modular monolith)}; thực thi khi duyệt: {inbox dedupe → UPDATE exception → TX check-in như thường với `source=EXCEPTION`} |
| TX case hỗ trợ | {INSERT `support_cases` (+ attachments gắn) → định tuyến → outbox `support.case.created`}; mỗi chuyển trạng thái một TX + `AuditService` |
| Lifecycle (bổ sung) | `ticket_transfers`, `checkin_exceptions`, `gate_dispatches` giữ cùng vòng đời vé; `scan_anomalies` 12 tháng; `support_*` giữ ≥ 24 tháng sau `CLOSED` (đề xuất, phục vụ khiếu nại tài chính) rồi ẩn danh nội dung — chốt tại [data-lifecycle.md](../../09-database/data-lifecycle.md) |

# Constraints — V-TICKET 2.0

> Ánh xạ **INV-001..INV-015** ([business-invariants.md](../03-business-analysis/business-invariants.md)) sang ràng buộc cụ thể ở PostgreSQL: CHECK, partial unique index, FK tổ hợp, trigger, quyền DB role.
> Trạng thái: **Proposed** — các đoạn SQL dưới đây là **minh họa** cho tài liệu, không phải migration. Tên schema theo [database-overview §3](database-overview.md#3-schema-theo-bounded-context) (DB-OPEN-01).
> Nguyên tắc: invariant được chặn ở **domain** (thông báo lỗi rõ ràng) **và** ở **DB** (lưới an toàn cuối cùng khi code có lỗi hoặc race). Cơ chế đồng thời: [concurrency-strategy.md](../08-system-design/concurrency-strategy.md); ánh xạ cơ chế tổng: [consistency-strategy §5](../08-system-design/consistency-strategy.md#5-ánh-xạ-invariant--cơ-chế).

## 1. Tổng hợp

| INV | Nội dung ngắn | Cơ chế DB chính | Bảng | Module | DB chặn được hoàn toàn? |
|---|---|---|---|---|---|
| INV-001 | Một ghế ≤ 1 hold hiệu lực hoặc 1 đơn PAID | CHECK `status↔hold_id` + 2 partial unique index | `performance_seats`, `seat_hold_items`, `order_items` | BKG | Có |
| INV-002 | Tối đa một vé hợp lệ, đủ vé khi hoàn tất phát hành | Partial unique `tickets(performance_seat_id)` + job đối soát | `tickets` | BKG, TKT | Một nửa (chiều "≤ 1 vé"); chiều "SOLD ⇒ có vé" là eventual |
| INV-003 | Σ Nợ = Σ Có; posting không sửa/xóa | Constraint trigger deferrable + GRANT INSERT-only | `journal_entries`, `ledger_postings` | PAY | Có |
| INV-004 | ≤ 1 payment SUCCEEDED mỗi đơn (đơn 0 đồng: không có payment — D7) | Partial unique `payments(order_id) WHERE status='SUCCEEDED'` + CHECK `orders` cho đơn 0 đồng | `payments`, `orders` | PAY, BKG | Có |
| INV-005 | Σ hoàn ≤ Σ đã trả | CHECK `refunded_amount <= amount` + khóa dòng | `payments`, `orders` | PAY | Có (với cột tích lũy được cập nhật trong cùng transaction) |
| INV-006 | Check-in thành công 1 lần | Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` | `checkins` | TKT | Có (trừ re-entry — §3) |
| INV-007 | Đúng một chủ sở hữu hiện tại | `owner_user_id NOT NULL` + partial unique `ticket_ownerships(ticket_id) WHERE valid_to IS NULL` | `tickets`, `ticket_ownerships` | TKT | Có |
| INV-008 | Seat map version PUBLISHED bất biến | Trigger `BEFORE UPDATE OR DELETE` | `seat_map_versions`, `map_*` | MAP | Có |
| INV-009 | HELD + SOLD ≤ sức chứa tier | Hệ quả INV-001 (ghế có số); CHECK tổng bộ đếm ≤ `capacity` (khu đứng) | `performance_seats`, `performance_zone_inventories` | BKG | Có |
| INV-010 | Tổng đơn = Σ giá − Σ giảm + Σ phí ≥ 0 | CHECK số học trên `orders`, `order_items` | `orders`, `order_items` | BKG, PRC | Có (đẳng thức cột); việc **giá đúng** do domain tính lại |
| INV-011 | Không đổi ghế khi chưa chấp nhận | Không chặn được thuần DB — trạng thái offer + audit | `recovery_offers`, `tickets` | RCV, TKT | Không — domain workflow |
| INV-012 | Dữ liệu mô phỏng không vào schema vận hành | Schema `sim`/`lab` + DB role không có quyền ghi chéo | `sim.*`, `lab.*` | TWN, LAB | Có (bằng quyền) |
| INV-013 | `audit_logs`, `domain_events` append-only | GRANT INSERT/SELECT + trigger chặn UPDATE/DELETE; `audit_logs.correlation_id` bắt buộc khi hành động phát sinh từ request/event (D12) | `kernel.*` | Shared kernel | Có |
| INV-014 | Đơn chỉ chứa ghế của một suất | FK tổ hợp `(order_id, performance_id)` | `order_items`, `seat_hold_items` | BKG | Có |
| INV-015 | Ví không âm (trừ tài khoản hệ thống) | CHECK `balance_cached >= 0` / `allow_negative OR balance_cached >= 0` | `wallets`, `ledger_accounts` | PAY | Có (với cột cache cập nhật trong cùng transaction posting) |

## 2. Ánh xạ INV-001..INV-015

### INV-001 — Không bán/giữ trùng ghế

Nguồn: [MOD-04 data-model §3](../06-modules/04-booking-engine/data-model.md#3-chi-tiết-bảng).

```sql
-- performance_seats: 8 trạng thái (domain-model §3.4) và con trỏ phải khớp nhau
ALTER TABLE booking.performance_seats
  ADD CONSTRAINT ck_ps_status CHECK (status IN ('AVAILABLE','HELD','PAYMENT_PENDING','SOLD',
                                                'BLOCKED','MAINTENANCE','RESERVED','RECOVERY_HOLD')),
  ADD CONSTRAINT ck_ps_hold   CHECK ((status IN ('HELD','PAYMENT_PENDING','RECOVERY_HOLD')) = (hold_id IS NOT NULL)),
  ADD CONSTRAINT ck_ps_sold   CHECK (status <> 'SOLD' OR (order_item_id IS NOT NULL AND hold_id IS NULL)),
  ADD CONSTRAINT ck_ps_block_reason CHECK (block_reason IS NULL OR block_reason IN
        ('PRODUCTION','INCIDENT','QUOTA','NOT_FOR_SALE','WITHHELD_AFTER_REFUND','MAINTENANCE')),
  ADD CONSTRAINT ck_ps_block  CHECK ((status IN ('BLOCKED','MAINTENANCE')) = (block_reason IS NOT NULL)),
  ADD CONSTRAINT ck_ps_maint  CHECK ((status = 'MAINTENANCE') = (block_reason IS NOT DISTINCT FROM 'MAINTENANCE')),
  ADD CONSTRAINT ck_ps_reserved CHECK ((status = 'RESERVED') = (reserved_for IS NOT NULL)),
  ADD CONSTRAINT ck_ps_available CHECK (status <> 'AVAILABLE' OR (hold_id IS NULL AND order_item_id IS NULL
                                        AND block_reason IS NULL AND reserved_for IS NULL)),
  ADD CONSTRAINT uq_ps_seat   UNIQUE (performance_id, map_seat_id);

-- Lưới an toàn 1: một ghế chỉ nằm trong một hold item đang hiệu lực
CREATE UNIQUE INDEX uq_shi_active_seat
  ON booking.seat_hold_items (performance_seat_id) WHERE is_active;

-- Lưới an toàn 2: một ghế chỉ thuộc một dòng đơn đang giữ/đã xác nhận
CREATE UNIQUE INDEX uq_oi_active_seat
  ON booking.order_items (performance_seat_id) WHERE status IN ('RESERVED','CONFIRMED');
```

Nguồn CHECK: [MOD-04 data-model §3.1](../06-modules/04-booking-engine/data-model.md#31-performance_seats). Giá trị lý do khóa `OBSTRUCTED` và `RECOVERY_RESERVED` của vòng 1 **không còn hợp lệ** (D16): che khuất tầm nhìn là thuộc tính `map_seats.view_restriction`/`performance_seats.view_restricted` (D3), ghế giữ cho phục hồi là trạng thái `RECOVERY_HOLD`. Ràng buộc khác bảng (ghế `RECOVERY_HOLD` ⇔ hold `hold_type='RECOVERY'`; `HELD` ⇔ hold `CUSTOMER`/`ALLOCATION`) kiểm ở domain. Chuyển trạng thái hợp lệ (§3.4) không biểu diễn bằng CHECK — dùng conditional UPDATE `WHERE status = :from`.

Cơ chế chính vẫn là conditional UPDATE có thứ tự + `SKIP LOCKED` ([ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md), Proposed). Partial unique `seat_holds(user_id, performance_id) WHERE hold_type='CUSTOMER' AND status IN ('ACTIVE','PAYMENT_PENDING')` thực thi `hold.max_active_per_user_per_performance = 1` (BR-BKG-004) — là **business rule cấu hình được**, không phải INV-001; nếu tổ chức đặt policy > 1 thì bỏ index và kiểm ở domain.

### INV-002 — Tối đa một vé hợp lệ, đủ vé khi hoàn tất phát hành

```sql
CREATE UNIQUE INDEX uq_ticket_valid_seat
  ON ticketing.tickets (performance_seat_id) WHERE performance_seat_id IS NOT NULL AND status IN ('ISSUED','LOCKED','CHECKED_IN');
CREATE UNIQUE INDEX uq_ticket_valid_item
  ON ticketing.tickets (order_item_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN');  -- BR-TKT-001
```

- Chiều "không quá một vé hợp lệ" được DB chặn.
- Chiều "ghế SOLD thì phải có vé" **không** chặn được bằng constraint vì `tickets` (TKT) và `performance_seats` (BKG) thuộc hai module ghi ở hai transaction khác nhau. Cơ chế: outbox + inbox `processed_events` + job đối soát phát hiện ghế `SOLD` không có vé hợp lệ sau N phút ([consistency-strategy §6](../08-system-design/consistency-strategy.md#6-đối-soát-reconciliation)).
- Ngoại lệ đã ghi trong domain-model §3.4: ghế `BLOCKED` lý do `INCIDENT` vẫn có vé hợp lệ trong lúc chờ phương án phục hồi — job đối soát phải bỏ qua trường hợp này.
- Thời điểm thu hồi vé khi hoàn tiền: **DM-OPEN-01** (mở), **DM-OPEN-02** (đã chốt phương án A) — xem [transaction-strategy §6](transaction-strategy.md#6-dm-open-01-và-dm-open-02).

### INV-003 — Sổ cái kép cân bằng, không sửa/xóa

Nguồn: [MOD-08 data-model §2.3–2.4](../06-modules/08-wallet-payment/data-model.md#23-journal_entries-append-only).

```sql
CREATE FUNCTION payment.fn_check_entry_balanced() RETURNS trigger AS $$
DECLARE d bigint; c bigint; n int;
BEGIN
  SELECT COALESCE(SUM(amount) FILTER (WHERE direction='DEBIT'),0),
         COALESCE(SUM(amount) FILTER (WHERE direction='CREDIT'),0), COUNT(*)
    INTO d, c, n FROM payment.ledger_postings WHERE journal_entry_id = NEW.journal_entry_id;
  IF d <> c OR n < 2 THEN
    RAISE EXCEPTION 'PAY_LEDGER_UNBALANCED entry=% debit=% credit=%', NEW.journal_entry_id, d, c;
  END IF;
  RETURN NULL;
END $$ LANGUAGE plpgsql;

CREATE CONSTRAINT TRIGGER trg_entry_balanced
  AFTER INSERT ON payment.ledger_postings
  DEFERRABLE INITIALLY DEFERRED FOR EACH ROW EXECUTE FUNCTION payment.fn_check_entry_balanced();

ALTER TABLE payment.ledger_postings ADD CONSTRAINT ck_posting_amount CHECK (amount > 0);
REVOKE UPDATE, DELETE, TRUNCATE ON payment.journal_entries, payment.ledger_postings FROM vticket_app;
```

Unique `(entry_type, source_type, source_id)` trên `journal_entries` chống ghi bút toán trùng cho cùng nghiệp vụ; `reverses_entry_id` UNIQUE đảm bảo một entry chỉ bị đảo một lần.

### INV-004 — Không ghi trùng thanh toán

```sql
CREATE UNIQUE INDEX uq_payment_succeeded ON payment.payments (order_id) WHERE status = 'SUCCEEDED';
CREATE UNIQUE INDEX uq_payment_pending   ON payment.payments (order_id) WHERE status = 'PENDING';   -- BR-PAY-035
ALTER TABLE payment.payments ADD CONSTRAINT uq_payment_provider_ref UNIQUE (provider, provider_ref);
```

**Đơn 0 đồng (D7):** đơn tổng 0 (vé miễn phí, vé mời từ ghế `RESERVED`, giảm toàn bộ) chuyển `PAID` mà **không** có payment — INV-004 ("≤ 1 payment `SUCCEEDED`") vẫn đúng. Ràng buộc phía MOD-04:

```sql
ALTER TABLE booking.orders
  ADD CONSTRAINT ck_order_paid_has_payment CHECK (status <> 'PAID' OR total_amount = 0 OR payment_id IS NOT NULL),
  ADD CONSTRAINT ck_order_type_zero CHECK (order_type = 'STANDARD' OR total_amount = 0),          -- COMPLIMENTARY/INTERNAL
  ADD CONSTRAINT ck_order_hold      CHECK (order_type <> 'STANDARD' OR hold_id IS NOT NULL);     -- vé mời không có hold
```

MOD-08 giữ CHECK `payments.amount > 0` (không có payment `VOUCHER_ONLY` 0 đồng — Deprecated ADR-014).

Lớp trên: `Idempotency-Key` ([api-conventions §6](../10-api/api-conventions.md#6-idempotency)). Callback trùng của provider mô phỏng: `eventId` + `provider_ref` unique.
**Lệch tài liệu:** [concurrency-strategy §3](../08-system-design/concurrency-strategy.md#3-c3--idempotency) nêu unique `payment_attempts(provider_txn_id)`; MOD-08 không có cột `provider_txn_id` mà dùng unique `payments(provider, provider_ref)` và `payment_attempts(payment_id, attempt_no)`. File này theo MOD-08 (owner). Thanh toán bán lại đi qua `wallet_holds` (`purpose = RESALE`, UNIQUE `(purpose, ref_id)`), chưa dùng `payments` — INV-004 cho giao dịch bán lại cần MOD-08/MOD-10 xác nhận ([logical-model §5](logical-model.md#5-tham-chiếu-đa-hình)).

### INV-005 — Không hoàn vượt số đã trả

```sql
ALTER TABLE payment.payments ADD CONSTRAINT ck_payment_refund CHECK (refunded_amount BETWEEN 0 AND amount);
ALTER TABLE booking.orders   ADD CONSTRAINT ck_order_refund   CHECK (refunded_amount BETWEEN 0 AND total_amount);
ALTER TABLE ticketing.resale_transactions ADD CONSTRAINT ck_rsl_refund CHECK (refunded_vnd BETWEEN 0 AND amount_vnd);
```

CHECK chỉ có tác dụng khi `refunded_amount` được cộng **trong cùng transaction** với việc chuyển refund sang `APPROVED` và có khóa dòng `payments` (MOD-08 TX-3). `refund_items` partial unique `(order_item_id) WHERE active` (MOD-08 §2.8) chặn hoàn hai lần cùng một vé nhưng vẫn cho tạo refund mới sau khi refund trước `REJECTED`/`FAILED`. `orders.refunded_amount` (BKG) là bản sao để hiển thị — nguồn kiểm INV-005 là `payments.refunded_amount` ([logical-model §4](logical-model.md#4-phi-chuẩn-hóa-có-chủ-đích)).

### INV-006 — Check-in một lần

```sql
CREATE UNIQUE INDEX uq_checkin_accepted ON ticketing.checkins (ticket_id) WHERE result = 'ACCEPTED';
```

Kết hợp conditional `UPDATE tickets SET status='CHECKED_IN' WHERE id=$t AND status='ISSUED'`. Bên thua khi hai cổng quét cùng lúc ghi `result='REJECTED_ALREADY_CHECKED_IN'`. **Xung đột tiềm ẩn:** nếu sự kiện bật re-entry, index trên chặn lần vào thứ hai → cần đổi thành unique theo `(ticket_id, entry_seq)` hoặc chỉ áp dụng index khi re-entry tắt (quyết định khi MOD-09 đặc tả re-entry). Khi `checkins` phân vùng theo tháng, unique index phải chứa khóa phân vùng → không còn bảo đảm toàn cục; đề xuất phân vùng theo `performance_id` hoặc giữ unique ở `tickets.status` (conditional UPDATE) làm cơ chế chính.

### INV-007 — Một chủ sở hữu hiện tại

```sql
ALTER TABLE ticketing.tickets ALTER COLUMN owner_user_id SET NOT NULL;
CREATE UNIQUE INDEX uq_ownership_current ON ticketing.ticket_ownerships (ticket_id) WHERE valid_to IS NULL;
ALTER TABLE ticketing.ticket_ownerships ADD CONSTRAINT uq_ownership_transfer UNIQUE (transfer_id);
```

Đổi chủ = trong một transaction: đóng `valid_to` bản ghi cũ, `tickets` cũ `VOIDED`, INSERT vé mới + ownership mới (MOD-09).

### INV-008 — Seat map version đã công bố bất biến

Nguồn: [MOD-03 data-model §4](../06-modules/03-seat-map-engine/data-model.md#4-bảo-vệ-bất-biến-inv-008).

```sql
CREATE FUNCTION layout.fn_version_immutable() RETURNS trigger AS $$
BEGIN
  IF OLD.status <> 'DRAFT' THEN
    IF TG_OP = 'DELETE' OR NOT (OLD.status = 'PUBLISHED' AND NEW.status = 'ARCHIVED') THEN
      RAISE EXCEPTION 'MAP_VERSION_IMMUTABLE version=%', OLD.id;
    END IF;
  END IF;
  RETURN COALESCE(NEW, OLD);
END $$ LANGUAGE plpgsql;
CREATE TRIGGER trg_seat_map_version_immutable BEFORE UPDATE OR DELETE ON layout.seat_map_versions
  FOR EACH ROW EXECUTE FUNCTION layout.fn_version_immutable();
-- trg_map_child_immutable: tương tự trên map_sections/map_rows/map_seats/map_elements, tra status của version cha
```

Trigger minh họa chỉ cho phép `PUBLISHED → ARCHIVED`; MOD-03 còn giới hạn cột được đổi (`status, archived_at, archived_by, updated_at, updated_by`) — bản thật phải so sánh từng cột còn lại.

### INV-009 — Không bán vượt sức chứa hạng vé

- **Ghế có số:** hệ quả trực tiếp của INV-001 — mỗi `performance_seats` là một đơn vị, số ghế `HELD` + `PAYMENT_PENDING` + `SOLD` không thể vượt số dòng đã sinh cho tier. Job đối soát so `COUNT(*)` theo `(performance_id, ticket_tier_id)` với `tier_quotas.sale_cap`.
- **Khu đứng:** MOD-04 định nghĩa `performance_zone_inventories` (thay đề xuất `performance_ga_counters` của vòng 1 — DD-10, DB-OPEN-04 đã đóng). Nguồn: [MOD-04 data-model §3.7](../06-modules/04-booking-engine/data-model.md#37-performance_zone_inventories-đề-xuất-mới).

```sql
ALTER TABLE booking.performance_zone_inventories
  ADD CONSTRAINT ck_pzi_nonneg   CHECK (held_qty >= 0 AND sold_qty >= 0 AND blocked_qty >= 0 AND reserved_qty >= 0),
  ADD CONSTRAINT ck_pzi_capacity CHECK (capacity > 0 AND held_qty + sold_qty + blocked_qty + reserved_qty <= capacity),
  ADD CONSTRAINT uq_pzi_zone     UNIQUE (performance_id, map_section_id);
-- giữ n chỗ: UPDATE … SET held_qty = held_qty + :n
--            WHERE id = :z AND held_qty + sold_qty + blocked_qty + reserved_qty + :n <= capacity  (0 dòng → hết chỗ)
ALTER TABLE booking.seat_hold_items
  ADD CONSTRAINT ck_shi_target CHECK (num_nonnulls(performance_seat_id, zone_inventory_id) = 1);
```

### INV-010 — Tổng tiền đúng và không âm

```sql
ALTER TABLE booking.orders ADD CONSTRAINT ck_order_total
  CHECK (subtotal_amount >= 0 AND discount_amount >= 0 AND fee_amount >= 0
         AND total_amount = subtotal_amount - discount_amount + fee_amount AND total_amount >= 0);
ALTER TABLE booking.order_items ADD CONSTRAINT ck_item_total
  CHECK (final_amount = unit_price - discount_amount + fee_amount AND final_amount >= 0);
```

DB chỉ bảo đảm **đẳng thức số học**; việc `unit_price` đúng với `price_locks` (MOD-07) do server tính lại khi tạo đơn — không bao giờ nhận giá từ client. Thiếu: CHECK `subtotal_amount = Σ order_items.unit_price` không biểu diễn được bằng CHECK (đa dòng) → kiểm ở domain + test.

### INV-011 — Không đổi ghế khi chưa có chấp nhận

Không có ràng buộc DB thuần. Cơ chế: vé thay thế chỉ được phát hành bởi saga RCV khi `recovery_offers.status = 'ACCEPTED'` hoặc hành động mặc định đã duyệt; `tickets.void_reason = 'RECOVERY_SEAT_CHANGE'` bắt buộc kèm audit có `recoveryPlanId`. Hỗ trợ DB: phê duyệt phương án qua `approval_requests` loại `RECOVERY_PLAN` (`recovery_plans.approval_request_id`; `plan_approvals` Deprecated — ADR-014); `recovery_options` không có quyền UPDATE cho role RCV.

### INV-012 — Cô lập dữ liệu mô phỏng

```sql
REVOKE ALL ON SCHEMA identity, catalog, layout, booking, allocation, pricing, payment, ticketing, intelligence, recovery, kernel
  FROM vticket_sim, vticket_lab;
GRANT USAGE, CREATE ON SCHEMA sim TO vticket_sim;
GRANT USAGE, CREATE ON SCHEMA lab TO vticket_lab;
-- vticket_sim chỉ SELECT trên view snapshot đã ẩn danh
```

Thêm: envelope event có `environment = 'SIMULATION'` không bao giờ vào `kernel.outbox_messages` vận hành ([event-driven-design §4](../08-system-design/event-driven-design.md#4-event-envelope-schema)). Schema `lab` chỉ tồn tại trong DB môi trường test.

### INV-013 — Append-only cho audit và event log

```sql
REVOKE UPDATE, DELETE, TRUNCATE ON kernel.audit_logs, kernel.domain_events FROM vticket_app;
CREATE FUNCTION kernel.fn_append_only() RETURNS trigger AS $$
BEGIN RAISE EXCEPTION 'append-only table %', TG_TABLE_NAME; END $$ LANGUAGE plpgsql;
CREATE TRIGGER trg_audit_append_only BEFORE UPDATE OR DELETE ON kernel.audit_logs
  FOR EACH ROW EXECUTE FUNCTION kernel.fn_append_only();
CREATE TRIGGER trg_events_append_only BEFORE UPDATE OR DELETE ON kernel.domain_events
  FOR EACH ROW EXECUTE FUNCTION kernel.fn_append_only();
```

Cột `audit_logs.correlation_id uuid` (D12) cho phép MOD-20 nối bản ghi audit với chuỗi `domain_events` cùng `correlation_id`; index `(correlation_id)` ([indexing-strategy §2](indexing-strategy.md#2-đường-nóng)). Định nghĩa bảng: [data-dictionary §3](data-dictionary.md#3-shared-kernel-schema-kernel).

Lưu trữ dài hạn dùng `DETACH PARTITION` (không DELETE từng dòng) — xem [data-lifecycle §4](data-lifecycle.md#4-bảng-append-only).

### INV-014 — Một đơn một suất diễn

```sql
ALTER TABLE booking.orders     ADD CONSTRAINT uq_order_perf UNIQUE (id, performance_id);
ALTER TABLE booking.seat_holds ADD CONSTRAINT uq_hold_perf  UNIQUE (id, performance_id);
ALTER TABLE booking.order_items ADD CONSTRAINT fk_oi_order
  FOREIGN KEY (order_id, performance_id) REFERENCES booking.orders (id, performance_id);
ALTER TABLE booking.seat_hold_items ADD CONSTRAINT fk_shi_hold
  FOREIGN KEY (hold_id, performance_id) REFERENCES booking.seat_holds (id, performance_id);
```

Còn thiếu: ràng buộc `order_items.performance_id` = `performance_seats.performance_id` của ghế — nếu phân vùng `performance_seats` (DB-OPEN-03) thì FK tổ hợp `(performance_id, performance_seat_id)` tự bảo đảm điều này. MOD-15 áp dụng cùng nguyên tắc: một batch = một performance.

### INV-015 — Ví không âm

```sql
ALTER TABLE payment.wallets         ADD CONSTRAINT ck_wallet_balance CHECK (balance_cached >= 0);
ALTER TABLE payment.ledger_accounts ADD CONSTRAINT ck_account_balance CHECK (allow_negative OR balance_cached >= 0);
```

Chỉ tài khoản 1010 (provider clearing), 2030 và 5010 có `allow_negative = true` (BR-PAY-027). `balance_cached` phải được cập nhật trong cùng transaction với `ledger_postings` sau khi khóa dòng ví theo thứ tự `payments → wallets → ledger_accounts` ([transaction-strategy §3](transaction-strategy.md#3-thứ-tự-khóa-chống-deadlock)).

## 3. Ràng buộc nghiệp vụ quan trọng khác (không phải invariant)

| Ràng buộc | Cơ chế | Nguồn |
|---|---|---|
| Không chồng lấn đợt mở bán của một suất | `EXCLUDE USING gist (performance_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE status <> 'CANCELLED'` | MOD-02 |
| Một performance chỉ có một queue room chưa đóng | Partial unique `queue_rooms(performance_id) WHERE status <> 'CLOSED'` | MOD-05 |
| Một refresh token `ACTIVE` mỗi family | Partial unique `refresh_tokens(family_id) WHERE status='ACTIVE'` | MOD-01, ADR-011 |
| Không tự gán quyền | CHECK `granted_by <> user_id` trên `role_assignments` | MOD-01, SEC-011 |
| SOD-04 two-person rule | CHECK `decided_by <> requested_by AND decided_by <> target_user_id` | MOD-01 `role_assignment_requests` |
| SOD-06 | CHECK `approver1_user_id <> created_by`, `approver2_user_id` khác cả hai, `executed_by` khác người duyệt | MOD-20 `compensations` |
| Một listing chỉ có một giao dịch đang chạy | Partial unique `resale_transactions(listing_id) WHERE status IN ('PAYMENT_PENDING','ESCROWED','COMPENSATING')` | MOD-10 |
| Một plan gốc hiện hành mỗi incident | Partial unique `recovery_plans(incident_id) WHERE parent_plan_id IS NULL AND status IN (…chưa kết thúc…)` | MOD-12 |
| Job không enqueue trùng | Partial unique `ops.jobs(queue, dedupe_key) WHERE state IN ('QUEUED','RUNNING','FAILED')` | MOD-14 |
| Payload job ≤ 64 KB | CHECK `pg_column_size(payload) <= 65536` | MOD-14, Technical Constraint |
| SoD người duyệt ≠ người yêu cầu (mọi loại phê duyệt) | `approval_steps`: CHECK `decided_by IS NULL OR decided_by <> requested_by`; partial unique `(request_id, decided_by) WHERE decided_by IS NOT NULL` (hai cấp hai người) | MOD-01 BR-ACC-053, D9 |
| Một yêu cầu phê duyệt đang chờ cho mỗi đối tượng | Partial unique `approval_requests(subject_type, subject_id) WHERE status='PENDING'`; UNIQUE `(requested_by, idempotency_key)` | MOD-01 BR-ACC-052 |
| Chính sách hai cấp hợp lệ | CHECK `level_count IN (1,2)`, `level_count = 1 OR level2_approver_permission IS NOT NULL`, `NOT high_risk OR level_count = 2` trên `approval_policies` | MOD-01 BR-ACC-054 |
| Tham chiếu phê duyệt của module | Cột `approval_request_id uuid` **không** FK chéo schema; unique khi khác null ở bảng một-đối-tượng-một-yêu-cầu (`ml_model_versions`, `checkin_exceptions`); trạng thái đối tượng chỉ đổi khi consumer nhận `identity.approval.*` (inbox `processed_events`) | [domain-model §2.1](../08-system-design/domain-model.md#21-tham-chiếu-phê-duyệt-approval_request_id), D10 |
| Một lượt xếp hàng hiệu lực mỗi danh tính trong room (kể cả `SKIPPED`) | Partial unique `queue_entries(room_id, user_id) WHERE status IN ('WAITING','ADMITTED','SKIPPED') AND user_id IS NOT NULL`; tương tự theo `visitor_id` | MOD-05 BR-WRM-002 |
| Một yêu cầu đổi sơ đồ đang chờ | `seat_map_change_requests` trạng thái `PENDING_APPROVAL → APPROVED → APPLIED` (conditional UPDATE) | MOD-03 |
| Bộ đếm khuyến mãi không vượt giới hạn | `pricing_usage_counters` UPDATE có điều kiện `used_count + :n <= max` (PRC, trong transaction đơn — D18) | MOD-07 |
| Một khoản giữ ví cho mỗi đối tượng | `wallet_holds` UNIQUE `(purpose, ref_id)` | MOD-08 (D6) |
| Một anomaly mở cho mỗi (đơn, loại) | Partial unique `order_anomalies(order_id, category) WHERE status IN ('OPEN','IN_REVIEW')` | MOD-04 |

## 4. Kiểm thử ràng buộc (dự kiến, chưa thực thi)

Mỗi ràng buộc ở §2 cần ít nhất một integration test trên PostgreSQL thật (Testcontainers): ghi dữ liệu vi phạm trực tiếp bằng SQL (bỏ qua domain) và kỳ vọng lỗi từ DB. Danh mục test: [integration-testing.md](../14-testing/integration-testing.md), [concurrency-testing.md](../14-testing/concurrency-testing.md). Kết quả chỉ được ghi khi đã chạy và có bằng chứng.

### Đích của vé và khóa giá

Với tickets và price_locks, CHECK `num_nonnulls(performance_seat_id, zone_inventory_id) = 1`. Ràng buộc một vé hiệu lực theo order_item_id áp dụng cả vé khu đứng. Đối chiếu đúng suất và section với BKG trước khi ghi. Không tạo FK xuyên owner cho đường bất đồng bộ. Nếu nâng cấp bảng có dữ liệu, thêm cột nullable trước, kiểm tra dữ liệu cũ và consumer, bỏ NOT NULL của ghế cùng lúc bật CHECK, sau cùng mới cho phép bán khu đứng. Khi quay lui phải ngừng ghi và giữ cột đến lúc giải quyết hết vé đứng.

### Hoàn một khoản thu thừa

Theo [PAY](../06-modules/08-wallet-payment/data-model.md), refunds.surplus_attempt_id chỉ có giá trị và bắt buộc với DUPLICATE_CHARGE. Cặp (payment_id, surplus_attempt_id) tham chiếu duy nhất tới (payment_id, id) trong payment_attempts. Unique trên cặp này ở refunds khi có surplus_attempt_id. Giao cùng reference hai lần là retry. Hai reference thực sự đã thu tiền phải tách khoản chính và khoản thừa trước khi hoàn. Không trừ vào số lượng vé hoặc đảo voucher của khoản chính.

## 5. Ma trận bảo đảm invariant theo tầng (Phase 3, 21/12/2026)

Mức kiểm chứng: **thiết kế** (đọc chéo tài liệu, mô hình trừu tượng cho INV-001); chưa có migration và chưa chạy trên PostgreSQL. Chỉ liệt kê invariant có tranh chấp ghi; INV-003/008/012/013/015 giữ nguyên §2.

| Invariant | Application (domain) | Database (ràng buộc chính xác) | Transaction | Verification |
|---|---|---|---|---|
| INV-001 Một ghế ≤ 1 hold hiệu lực hoặc 1 đơn | Chỉ chuyển `AVAILABLE → HELD/RECOVERY_HOLD`; kiểm `HELD` ⇔ hold `CUSTOMER`/`ALLOCATION` | `uq_ps_seat (performance_id, map_seat_id)`; `ck_ps_hold`, `ck_ps_sold`, `ck_ps_available`; `uq_shi_active_seat … WHERE is_active`; `uq_oi_active_seat … WHERE status IN ('RESERVED','CONFIRMED')` | T1: INSERT hold → khóa ghế `ORDER BY id FOR NO KEY UPDATE SKIP LOCKED` → `UPDATE … AND status='AVAILABLE'`, `rowCount = n` | C01, C03, C15, C18; [concurrency-strategy S1/S2](../08-system-design/concurrency-strategy.md#kịch-bản-s1--hai-khách-cùng-giữ-ghế-a03-phase-3) |
| INV-002 ≤ 1 vé hợp lệ mỗi ghế/item | Phát hành theo item, inbox `processed_events` | `uq_ticket_valid_seat`, `uq_ticket_valid_item` | [TX ticketing] consumer `booking.order.paid` | C02, C08; chiều "SOLD ⇒ có vé" là eventual (DM-OPEN-01 mở, DM-OPEN-02 = A) |
| INV-004 ≤ 1 payment `SUCCEEDED` mỗi đơn | Idempotency-Key; inbox callback | `uq_payment_succeeded`, `uq_payment_pending`, `UNIQUE (provider, provider_ref)`; inbox `UNIQUE (provider, event_id)` | PAY TX-1/TX-2, khóa `payments` | C06–C08; S4 |
| INV-005 Σ hoàn ≤ Σ trả | Tính phần còn hoàn được | `ck_payment_refund`, `ck_order_refund`; `refund_items(order_item_id) WHERE active` | `payments FOR UPDATE` + cộng `refunded_amount` cùng transaction `APPROVED` | C12 |
| INV-006 Check-in thành công 1 lần | Kiểm vé, suất, cổng, phân công Staff | `uq_checkin_accepted`; `checkins.scan_id UNIQUE` | `UPDATE tickets … WHERE status='ISSUED'` + INSERT `checkins` | C11, C20 |
| INV-007 Đúng 1 chủ hiện tại | Chuyển chủ trong một transaction | `owner_user_id NOT NULL`; `uq_ownership_current`; `UNIQUE (transfer_id)` | `tickets FOR UPDATE` | C13 |
| INV-009 Không vượt sức chứa | Kiểm số lượng ≤ 6/đơn trước transaction | Ghế có số: hệ quả INV-001. Khu đứng: `ck_pzi_capacity`, `ck_pzi_nonneg` | `UPDATE … SET held_qty = held_qty + :n WHERE … + :n <= capacity` | C16 |
| INV-010 Tổng tiền đúng, ≥ 0 | Tính lại từ `price_locks`, không nhận giá client | CHECK đẳng thức trên `orders`, `order_items`; tiền `bigint` | T3 | Unit test domain + test CHECK |
| INV-014 Đơn một suất | Kiểm mọi ghế cùng `performance_id` | FK tổ hợp `(order_id, performance_id)`, `(hold_id, performance_id)` | T1, T3 | Test ghi item khác suất bằng SQL trực tiếp |

**Đề xuất backstop bổ sung (cần đồng bộ [MOD-04 data-model](../06-modules/04-booking-engine/data-model.md)):** `seat_holds.seat_count` CHECK `BETWEEN 1 AND 6` vì giới hạn 6 vé/đơn đã được duyệt — domain vẫn là nơi kiểm chính, CHECK chỉ chặn đường ghi bỏ qua domain. Nếu sau này giới hạn thành cấu hình theo sự kiện thì bỏ CHECK.

## 6. Mười bài toán mô hình dữ liệu (Phase 3)

| # | Bài toán | Cách mô hình đáp ứng | Đánh giá |
|---|---|---|---|
| 1 | Một ghế vật lý dùng cho nhiều suất | `map_seats` (vật lý, theo `seat_map_versions`) tách khỏi `performance_seats` (tồn kho), unique `(performance_id, map_seat_id)` | Đạt |
| 2 | Một sự kiện nhiều suất | `performances.event_id`, mỗi suất gắn một `seat_map_version_id` | Đạt |
| 3 | Một đơn nhiều vé | `orders` 1–n `order_items`; vé theo item (`uq_ticket_valid_item`) | Đạt |
| 4 | Nhiều lượt thanh toán | `payments` 1–n `payment_attempts` (`UNIQUE (payment_id, attempt_no)`) | Đạt |
| 5 | Nhiều lần hoàn tiền | `refunds` n–1 payment, `refund_items` theo item | Đạt |
| 6 | Giá đổi sau khi mua | `order_items.unit_price/discount_amount/fee_amount` là snapshot, `orders.pricing_snapshot`, `price_locks` | Đạt |
| 7 | Sơ đồ đổi sau khi bán | Version `PUBLISHED` bất biến (INV-008); gắn lại version qua WF21, đồng bộ theo `seat_key` | Một phần — số phận dòng `performance_seats` của ghế `removed` còn mở ([WF21 câu hỏi mở](../07-workflows/wf21-seat-map-change-after-sale.md)) |
| 8 | Giữ lịch sử | Trạng thái kết thúc thay cho xóa; tài chính không xóa ([data-lifecycle](data-lifecycle.md)); `domain_events` append-only | Đạt; hold kết thúc xóa sau 90 ngày, còn event |
| 9 | Ghế đang giữ không bán cho người khác | `performance_seats.status/hold_id` + `uq_shi_active_seat` | Đạt (mức thiết kế) |
| 10 | Hai request đồng thời không tạo hai vé hợp lệ cho một ghế | INV-001 ở tồn kho + `uq_ticket_valid_seat` ở vé | Đạt (mức thiết kế), chờ PoC-01 |

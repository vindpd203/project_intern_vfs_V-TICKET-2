# Relationships — V-TICKET 2.0

> Quan hệ giữa các bảng: **FK vật lý** (PostgreSQL chặn) và **tham chiếu logic theo ID** (domain kiểm qua service interface).
> Trạng thái: **Proposed**. Nguồn: các cạnh trong khối `erDiagram` của `06-modules/*/data-model.md` (trích bằng script sau đồng bộ đặc tả v2, 20/12/2026: 173 cạnh trong cùng context + 51 cạnh chéo context/kernel). Sơ đồ: [ERD.md](ERD.md).

## 1. Quy tắc đề xuất

| # | Quy tắc | Lý do |
|---|---|---|
| R1 | **Trong một bounded context**: dùng FK vật lý đầy đủ | Cùng owner, cùng transaction — DB là lưới an toàn rẻ nhất |
| R2 | **Từ downstream tới dữ liệu gốc bất biến/ổn định của upstream** (Identity `users`, Catalog `performances`, `ticket_tiers`, Layout `map_seats`): **cho phép** FK vật lý, `ON DELETE RESTRICT`, không `CASCADE` | Upstream không xóa cứng các bản ghi này (`users` ẩn danh hóa, `performances` giữ vĩnh viễn, `map_seats` của version `PUBLISHED` bất biến); FK bắt lỗi dữ liệu hỏng sớm |
| R3 | **Giữa hai context ngang hàng hoặc từ upstream tới downstream**: chỉ **tham chiếu logic theo ID** (không FK) | Tránh khóa chéo khi ghi, tránh chu trình FK, giữ khả năng tách service sau này |
| R4 | **Từ/tới schema `sim`, `lab`, `ttm_sandbox_*`**: luôn logic, không FK chéo schema | INV-012: dữ liệu mô phỏng không được ràng buộc với dữ liệu vận hành (xóa/purge độc lập) |
| R5 | **Shared Kernel** (`domain_events`, `audit_logs`, `outbox_messages`): không FK tới bảng nghiệp vụ | Append-only, phải tồn tại kể cả khi dữ liệu gốc bị ẩn danh hóa |
| R6 | Tham chiếu logic phải có: index trên cột, kiểm tồn tại + scope qua service của owner khi ghi, job đối soát nếu vi phạm gây sai tiền/ghế | Bù cho việc DB không chặn |

R2 khác với cách làm hiện tại của MOD-01, MOD-02 (không FK vật lý ra ngoài module nào) — đây là đề xuất của 09-database, **chưa chốt** (DB-OPEN-06).

## 2. FK vật lý trong từng context

Bảng dưới đây trích **mọi cạnh** của sơ đồ ER module mà hai đầu cùng một bounded context (schema). Cạnh giữa hai module cùng schema (BKG ↔ WRM ↔ FAE trong `booking`; SSA ↔ GSO ↔ FRG ↔ REC trong `allocation`; TKT ↔ RSL trong `ticketing`; RCV ↔ TTM trong `recovery`) được R1 cho phép là FK vật lý, nhưng vẫn chỉ module sở hữu bảng con được ghi.

| Context (schema) | Quan hệ cha → con trong cùng context (từ `erDiagram` module) | Số cạnh |
|---|---|---|
| Identity (`identity`) | `users` → `user_credentials`, `users` → `verification_tokens`, `users` → `mfa_factors`, `users` → `devices`, `users` → `sessions`, `sessions` → `refresh_tokens`, `devices` → `sessions`, `organizations` → `organization_members`, `users` → `organization_members`, `organizations` → `organization_invitations`, `roles` → `role_permissions`, `permissions` → `role_permissions`, `users` → `role_assignments`, `roles` → `role_assignments`, `users` → `role_assignment_requests`, `users` → `break_glass_grants`, `users` → `user_profiles`, `users` → `notification_preferences`, `users` → `login_history`, `users` → `otp_challenges`, `users` → `external_identities`, `users` → `account_closure_requests`, `users` → `account_violations`, `organizations` → `organization_ownership_transfers`, `roles` → `role_permission_changes`, `approval_policies` → `approval_requests`, `approval_requests` → `approval_steps`, `users` → `approval_requests` | 28 |
| Catalog (`catalog`) | `venues` → `events`, `events` → `performances`, `events` → `ticket_tiers`, `events` → `event_policies`, `events` → `event_reviews`, `events` → `event_cancellation_requests`, `performances` → `sales_phases`, `performances` → `tier_allocations`, `ticket_tiers` → `tier_allocations`, `performances` → `tier_quotas`, `ticket_tiers` → `tier_quotas`, `performances` → `performance_sales_stats`, `event_categories` → `events`, `event_categories` → `event_categories`, `events` → `event_media`, `events` → `event_artists`, `events` → `event_sponsors`, `events` → `event_favorites`, `events` → `sale_subscriptions`, `venues` → `venue_zones`, `venues` → `venue_gates`, `venues` → `venue_amenities`, `venues` → `venue_schedules`, `performances` → `event_invitations`, `events` → `promotions`, `promotions` → `vouchers`, `promotions` → `promotion_stats` | 27 |
| Venue & Layout (`layout`) | `seat_maps` → `seat_map_versions`, `seat_map_versions` → `seat_map_versions`, `seat_map_versions` → `map_sections`, `seat_map_versions` → `map_elements`, `seat_map_versions` → `map_layers`, `seat_map_versions` → `seat_map_revisions`, `seat_maps` → `seat_map_change_requests`, `map_layers` → `map_sections`, `map_layers` → `map_elements`, `map_sections` → `map_rows`, `map_rows` → `map_seats`, `map_sections` → `map_seats` | 12 |
| Inventory & Booking (`booking`) | `seat_holds` → `seat_hold_items`, `performance_seats` → `seat_hold_items`, `seat_holds` → `orders`, `orders` → `order_items`, `performance_seats` → `order_items`, `performance_zone_inventories` → `seat_hold_items`, `performance_zone_inventories` → `order_items`, `orders` → `order_anomalies`, `queue_rooms` → `queue_entries`, `queue_rooms` → `queue_room_metrics`, `queue_entries` → `admission_tokens`, `access_policies` → `lottery_draws`, `access_policies` → `quota_buckets`, `lottery_draws` → `draw_entries`, `purchase_limit_policies` → `purchase_allowance_usages`, `risk_rule_sets` → `risk_signals`, `risk_assessments` → `access_restrictions` | 17 |
| Allocation (`allocation`) | `allocation_requests` → `allocation_results`, `allocation_requests` → `allocation_requests`, `allocation_batches` → `allocation_requests`, `allocation_policies` → `allocation_requests`, `allocation_batches` → `allocation_batch_items`, `allocation_batches` → `allocation_batch_runs`, `allocation_batch_runs` → `allocation_batches`, `allocation_requests` → `allocation_batch_items`, `allocation_results` → `allocation_batch_items`, `allocation_objective_profiles` → `allocation_batches`, `fragmentation_snapshots` → `fragmentation_recommendations`, `fragmentation_policies` → `fragmentation_snapshots`, `fragmentation_snapshots` → `fragmentation_alerts`, `recommendation_profiles` → `recommendation_profiles`, `recommendation_profiles` → `recommendation_logs` | 15 |
| Pricing (`pricing`) | `price_tables` → `price_rules`, `price_tables` → `price_history`, `price_history` → `price_locks`, `pricing_policies` → `price_adjustments`, `price_adjustments` → `price_history` | 5 |
| Payment (`payment`) | `wallets` → `ledger_accounts`, `ledger_accounts` → `ledger_postings`, `journal_entries` → `ledger_postings`, `journal_entries` → `journal_entries`, `payments` → `payment_attempts`, `payments` → `refunds`, `refunds` → `refund_items`, `refund_batches` → `refunds`, `reconciliation_runs` → `reconciliation_items`, `wallets` → `wallet_holds`, `wallet_holds` → `payments`, `payments` → `payment_receipts`, `refunds` → `payment_receipts`, `payment_receipts` → `payment_receipts`, `settlements` → `settlement_lines`, `settlements` → `journal_entries` | 16 |
| Ticketing (`ticketing`) | `tickets` → `ticket_ownerships`, `tickets` → `checkins`, `tickets` → `tickets`, `gates` → `checkins`, `gates` → `staff_assignments`, `ticket_signing_keys` → `checkins`, `tickets` → `ticket_transfers`, `checkins` → `checkin_exceptions`, `checkin_exceptions` → `checkins`, `gates` → `gate_dispatches`, `gates` → `scan_anomalies`, `support_cases` → `support_messages`, `support_cases` → `support_attachments`, `support_messages` → `support_attachments`, `tickets` → `resale_listings`, `resale_listings` → `resale_transactions`, `resale_transactions` → `disputes`, `resale_risk_cases` → `resale_transactions`, `resale_transactions` → `tickets` | 19 |
| Intelligence (`intelligence`) | `ml_datasets` → `ml_datasets`, `ml_models` → `ml_model_versions`, `ml_datasets` → `ml_model_versions`, `ml_model_versions` → `predictions`, `ml_model_versions` → `anomaly_alerts`, `report_definitions` → `report_runs`, `report_runs` → `report_exports`, `analytics_daily_facts` → `report_runs` | 8 |
| Recovery (`recovery`) | `incidents` → `impact_assessments`, `incidents` → `affected_bookings`, `incidents` → `recovery_plans`, `recovery_plans` → `recovery_options`, `incidents` → `incident_activities`, `recovery_plans` → `plan_approvals`, `recovery_plans` → `recovery_offers`, `recovery_plans` → `recovery_plans`, `affected_bookings` → `recovery_offers`, `recovery_options` → `recovery_offers`, `replay_sessions` → `compensations`, `investigations` → `replay_sessions`, `investigations` → `compensations`, `consistency_checks` → `investigations` | 14 |
| Simulation — Digital Twin (`sim`) | `sim.scenarios` → `sim.scenarios`, `sim.scenarios` → `sim.runs`, `sim.runs` → `sim.run_events`, `sim.runs` → `sim.runs`, `sim.runs` → `sim.config_promotions`, `sim.decision_analyses` → `sim.config_promotions` | 6 |
| Simulation — Performance Lab (`lab`) | `lab.test_scenarios` → `lab.test_runs`, `lab.datasets` → `lab.test_runs`, `lab.test_runs` → `lab.benchmark_results` | 3 |
| Platform (`ops`) | `ops.job_schedules` → `ops.jobs`, `ops.notification_templates` → `ops.notifications`, `ops.notifications` → `ops.notification_deliveries` | 3 |

Ghi chú: `role_assignments.scope_id` **không** FK (trỏ tới organization/venue/event/performance tùy `scope_type`); `performances.seat_map_version_id`, `events.organization_id`, `access_policy_id` là tham chiếu logic (MOD-02 §2); `allocation_batches.selected_run_id` → `allocation_batch_runs` cần `DEFERRABLE` (chu trình trong lô).

## 3. Tham chiếu logic theo ID giữa bounded context

| Từ (bảng.cột) | Tới | Kiểm toàn vẹn | Nguồn khai báo |
|---|---|---|---|
| `role_assignments.scope_id` | `organizations` / `venues` / `events` / `performances` | `ScopeResolver` của EVT | MOD-01 §2 |
| `events.organization_id`, `performances.seat_map_version_id` | ACC, MAP | Service interface; version phải `PUBLISHED` | MOD-02 §2 |
| `queue_rooms.access_policy_id` | `access_policies` (FAE) | Service FAE (Phase 4) | MOD-05 |
| `allocation_requests.hold_id`, `allocation_batch_items.hold_id`, `order_id` | `seat_holds`, `orders` (BKG) | Consumer `booking.hold.*` idempotent | MOD-06, MOD-15 |
| `access_policies.last_simulation_run_id` | `sim.runs` | R4 | MOD-16 |
| `fragmentation_snapshots.performance_id`, `seat_map_version_id` | EVT, MAP | Service | MOD-17 |
| `recommendation_logs.performance_id`, `recommendation_settings.performance_id` | EVT | Service | MOD-18 |
| `resale_listings.ticket_id`, `resale_transactions.ticket_id`, `new_ticket_id`, `payment_id` | TKT, PAY | Saga RSL + idempotency key theo bước | MOD-10 |
| `tickets.order_id`, `order_item_id`, `performance_seat_id` | BKG | Inbox `processed_events` + partial unique INV-002 | MOD-09 |
| `payments.order_id`, `refund_items.order_item_id` | BKG | Kiểm qua service BKG lúc tạo; INV-004/005 ở PAY | MOD-08 |
| `seat_holds.payment_id`, `orders.payment_id` | PAY | `BookingPaymentPort.beginPayment` (API-BKG-022) | MOD-04 |
| `seat_holds.admission_token_id` | `admission_tokens` (WRM, cùng schema `booking`) | `AdmissionTokenVerifier` (API-WRM-014) | MOD-04 |
| `incidents.event_id`, `performance_id`, `section_ids[]` | EVT, MAP | Service | MOD-12 |
| `recovery_offers.recovery_hold_id`, `refund_id`; `recovery_plans.simulation_run_id` | BKG, PAY, `sim.runs` | Saga RCV | MOD-12 |
| `replay_sessions.incident_id` | RCV | Service | MOD-20 |
| `sim.scenarios.organization_id`, `source_performance_id`, `seat_map_version_id` | ACC, EVT, MAP | R4 — snapshot sao chép, không ràng buộc | MOD-19 |
| `compensations.targets[]` | Aggregate bất kỳ | `expectedVersion` khi thực thi qua API module | MOD-20 |
| `*.approval_request_id` (22 bảng), `organizations.verification_approval_id` | `approval_requests` (ACC) | `ApprovalService`; trạng thái đối tượng nhận qua `identity.approval.approved/rejected` + inbox `processed_events` | [domain-model §2.1](../08-system-design/domain-model.md#21-tham-chiếu-phê-duyệt-approval_request_id) |
| `pricing_usage_counters.subject_id`, `voucher_redemptions.promotion_id`, `voucher_id` | `promotions`, `vouchers` (EVT) | Đọc cấu hình qua `PromotionReadPort`; EVT đọc bộ đếm qua read model PRC (D18) | MOD-07, MOD-02 |
| `wallet_holds.ref_id` (`ref_type`) | `payments` / `resale_transactions` (RSL) / `ticket_transfers` (TKT) | UNIQUE `(purpose, ref_id)`; nhả/thu theo event của module sở hữu (D6) | MOD-08 |
| `ops.notifications.recipient_user_id`, `resource_id`, `source_event_id` | ACC, mọi module, `domain_events` | Dispatcher idempotent (`processed_events`, `dedupe_key`) | MOD-14 |
| `support_cases` liên kết (`order_id`, `ticket_id`, `refund_id`…), `order_anomalies.support_case_id`, `access_appeals.support_case_id`, `disputes.support_case_id` | BKG, TKT, PAY, FAE, RSL | Service của module sở hữu | MOD-09, MOD-04, MOD-16, MOD-10 |
| `seat_map_change_requests` → `performances` bị ảnh hưởng | EVT | Gắn lại sơ đồ do EVT thực hiện sau khi `APPROVED` (D13) | MOD-03, MOD-02 |
| `sim.config_promotions.event_id`, `performance_id`, `target_module` | EVT/PRC/FAE/… | R4 — module đích áp cấu hình sau phê duyệt `TWIN_CONFIG_PROMOTION` | MOD-19 |
| `investigations.source_ref`, `consistency_checks.payment_reconciliation_item_id` | Support case / order / `reconciliation_items` (PAY) | Query API chỉ đọc | MOD-20 |
| `anomaly_alerts.subject_user_id` → `risk_signals` (FAE) | AIM → FAE | Event `ml.anomaly.detected`, FAE chấm điểm | MOD-11, MOD-16 |
| `domain_events.aggregate_id`, `audit_logs.resource_id` | Mọi bảng | R5 | Shared kernel |

## 4. FK vật lý chéo context đang có trong tài liệu module

Danh sách trích tự động từ các cạnh `erDiagram` có hai đầu ở hai bounded context khác nhau (hoặc tới kernel). Cột "Theo R1–R5": cha là dữ liệu gốc ổn định của upstream (`users`, `events`, `performances`, `ticket_tiers`, `sales_phases`, `venues`, `map_sections`, `map_seats`) → giữ FK (R2); còn lại → tham chiếu logic (R3).

| Module khai báo | Cạnh (cha → con) | Context | Theo R1–R5 |
|---|---|---|---|
| MAP | `venues` → `seat_maps` | catalog ↔ layout | Giữ FK (R2) |
| MAP | `performances` → `seat_map_versions` | catalog ↔ layout | Giữ FK (R2) |
| MAP | `map_seats` → `performance_seats` | layout ↔ booking | Giữ FK (R2) |
| BKG | `performances` → `performance_seats` | catalog ↔ booking | Giữ FK (R2) |
| BKG | `map_seats` → `performance_seats` | layout ↔ booking | Giữ FK (R2) |
| BKG | `ticket_tiers` → `performance_seats` | catalog ↔ booking | Giữ FK (R2) |
| BKG | `users` → `seat_holds` | identity ↔ booking | Giữ FK (R2) |
| BKG | `performances` → `seat_holds` | catalog ↔ booking | Giữ FK (R2) |
| BKG | `users` → `orders` | identity ↔ booking | Giữ FK (R2) |
| BKG | `users` → `kernel.idempotency_records` | kernel | R5 — không FK |
| BKG | `performances` → `performance_zone_inventories` | catalog ↔ booking | Giữ FK (R2) |
| BKG | `map_sections` → `performance_zone_inventories` | layout ↔ booking | Giữ FK (R2) |
| BKG | `sales_phases` → `seat_holds` | catalog ↔ booking | Giữ FK (R2) |
| WRM | `performances` → `queue_rooms` | catalog ↔ booking | Giữ FK (R2) |
| WRM | `sales_phases` → `queue_rooms` | catalog ↔ booking | Giữ FK (R2) |
| WRM | `users` → `queue_entries` | identity ↔ booking | Giữ FK (R2) |
| SSA | `performances` → `allocation_requests` | catalog ↔ allocation | Giữ FK (R2) |
| SSA | `users` → `allocation_requests` | identity ↔ allocation | Giữ FK (R2) |
| SSA | `events` → `allocation_policies` | catalog ↔ allocation | Giữ FK (R2) |
| SSA | `performances` → `allocation_suspensions` | catalog ↔ allocation | Giữ FK (R2) |
| PRC | `performances` → `price_tables` | catalog ↔ pricing | Giữ FK (R2) |
| PRC | `ticket_tiers` → `price_tables` | catalog ↔ pricing | Giữ FK (R2) |
| PRC | `seat_hold_items` → `price_locks` | booking ↔ pricing | Tham chiếu logic (R3) |
| PRC | `order_items` → `price_locks` | booking ↔ pricing | Tham chiếu logic (R3) |
| PRC | `performances` → `pricing_policies` | catalog ↔ pricing | Giữ FK (R2) |
| PRC | `approval_requests` → `pricing_policies` | identity ↔ pricing | Tham chiếu logic (R3) |
| PRC | `promotions` → `voucher_redemptions` | catalog ↔ pricing | Tham chiếu logic (R3) |
| PRC | `vouchers` → `voucher_redemptions` | catalog ↔ pricing | Tham chiếu logic (R3) |
| PRC | `orders` → `voucher_redemptions` | booking ↔ pricing | Tham chiếu logic (R3) |
| RSL | `resale_transactions` → `payments` | ticketing ↔ payment | Tham chiếu logic (R3) |
| GSO | `performances` → `allocation_batches` | catalog ↔ allocation | Giữ FK (R2) |
| GSO | `seat_holds` → `allocation_batch_items` | booking ↔ allocation | Tham chiếu logic (R3) |
| FAE | `sales_phases` → `access_policies` | catalog ↔ booking | Giữ FK (R2) |
| FAE | `users` → `draw_entries` | identity ↔ booking | Giữ FK (R2) |
| FAE | `ticket_tiers` → `quota_buckets` | catalog ↔ booking | Giữ FK (R2) |
| FAE | `events` → `purchase_limit_policies` | catalog ↔ booking | Giữ FK (R2) |
| FAE | `users` → `purchase_allowance_usages` | identity ↔ booking | Giữ FK (R2) |
| FAE | `sales_phases` → `purchase_entitlements` | catalog ↔ booking | Giữ FK (R2) |
| FAE | `users` → `purchase_entitlements` | identity ↔ booking | Giữ FK (R2) |
| FAE | `sales_phases` → `access_positions` | catalog ↔ booking | Giữ FK (R2) |
| FAE | `users` → `access_positions` | identity ↔ booking | Giữ FK (R2) |
| FAE | `users` → `risk_signals` | identity ↔ booking | Giữ FK (R2) |
| FAE | `users` → `risk_assessments` | identity ↔ booking | Giữ FK (R2) |
| FAE | `users` → `access_restrictions` | identity ↔ booking | Giữ FK (R2) |
| FAE | `users` → `access_appeals` | identity ↔ booking | Giữ FK (R2) |
| FRG | `performances` → `fragmentation_snapshots` | catalog ↔ allocation | Giữ FK (R2) |
| FRG | `seat_map_versions` → `fragmentation_snapshots` | layout ↔ allocation | Tham chiếu logic (R3) |
| REC | `users` → `recommendation_profiles` | identity ↔ allocation | Giữ FK (R2) |
| REC | `performances` → `recommendation_logs` | catalog ↔ allocation | Giữ FK (R2) |
| REC | `performances` → `recommendation_settings` | catalog ↔ allocation | Giữ FK (R2) |
| TTM | `kernel.domain_events` → `state_snapshots` | kernel | R5 — không FK |

Điểm cần module sửa khi viết schema PostgreSQL:
- `price_locks` → `seat_hold_items`, `order_items` và `voucher_redemptions` → `orders`: Pricing → Booking là ngang hàng; FK sang bảng nóng làm mọi INSERT lấy khóa `FOR KEY SHARE` trên dòng đang tranh chấp → chuyển logic.
- `allocation_requests.batch_id` → GSO **và** `allocation_batch_items.request_id`, `assigned_result_id` → SSA (cùng schema `allocation`): chu trình FK — đề xuất giữ `allocation_batch_items.request_id` (FK), bỏ FK `allocation_requests.batch_id` (logic). `allocation_batches.source_draw_id` → `lottery_draws` (FAE): chuyển logic.
- `pricing_policies.approval_request_id` → `approval_requests`: luôn logic (D10), dù sơ đồ PRC vẽ cạnh.

Không có FK vật lý nào trỏ **vào** schema `sim`/`lab` từ schema vận hành — phù hợp INV-012.

## 5. Bản số quan trọng dùng cho kiểm thử

| Quan hệ | Bản số | Cơ chế DB |
|---|---|---|
| `orders` — `seat_holds` | 0..1 : 1 | `orders.hold_id` UNIQUE |
| `performance_seats` — `seat_hold_items` hiệu lực | 1 : 0..1 | Partial unique `(performance_seat_id) WHERE is_active` |
| `performance_seats` — `order_items` hiệu lực | 1 : 0..1 | Partial unique `(performance_seat_id) WHERE status IN ('RESERVED','CONFIRMED')` |
| `performance_seats` — `tickets` hợp lệ | 1 : 0..1 | Partial unique `tickets(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` (logic ref, unique phía TKT) |
| `orders` — `payments` thành công | 1 : 0..1 | Partial unique `payments(order_id) WHERE status='SUCCEEDED'` |
| `tickets` — `ticket_ownerships` hiện tại | 1 : 1 | Partial unique `(ticket_id) WHERE valid_to IS NULL` + `tickets.owner_user_id NOT NULL` |
| `wallets` — `users` | 1 : 1 | `wallets.user_id` UNIQUE |
| `queue_entries` — `admission_tokens` | 1 : 0..1 | `admission_tokens.entry_id` UNIQUE |
| `recovery_plans` — `recovery_options` theo chiến lược | 1 : 0..1 mỗi `strategy` | UNIQUE `(plan_id, strategy)` |
| `orders` (tổng 0 đồng) — `payments` | 1 : 0 | CHECK `status <> 'PAID' OR total_amount = 0 OR payment_id IS NOT NULL` (D7) |
| Đối tượng cần duyệt — `approval_requests` `PENDING` | 1 : 0..1 | Partial unique `(subject_type, subject_id) WHERE status='PENDING'` |
| `approval_requests` — `approval_steps` | 1 : 1..2 | UNIQUE `(request_id, level)` |
| `queue_entries` hiệu lực — danh tính trong room | 1 : 0..1 | Partial unique `(room_id, user_id) WHERE status IN ('WAITING','ADMITTED','SKIPPED')` |
| `performances` — `performance_zone_inventories` theo khu | 1 : 0..1 mỗi khu | UNIQUE `(performance_id, map_section_id)` |
| `orders` — `order_anomalies` mở theo loại | 1 : 0..1 | Partial unique `(order_id, category) WHERE status IN ('OPEN','IN_REVIEW')` |

Chi tiết từng ràng buộc: [constraints.md](constraints.md).

## 6. Quyết định mở

| ID | Nội dung |
|---|---|
| DB-OPEN-06 | Chấp nhận R2 (FK tới dữ liệu gốc upstream) hay giữ chính sách "không FK chéo module" của MOD-01/02/12/14/15/17 cho mọi trường hợp |
| DB-OPEN-07 | Gỡ chu trình FK SSA ↔ GSO và FK Pricing → Booking (§4) — cần MOD-06/07/09 cập nhật data-model |
| DB-OPEN-03 | Nếu phân vùng `performance_seats`, mọi FK trỏ tới bảng này phải là FK tổ hợp `(performance_id, performance_seat_id)` — `seat_hold_items`, `order_items` đã có `performance_id`, `price_locks` thì chưa ([indexing-strategy §4](indexing-strategy.md#4-phân-vùng-performance_seats)) |

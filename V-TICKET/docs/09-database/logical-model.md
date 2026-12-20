# Logical Model — V-TICKET 2.0

> Mô hình logic: bảng, khóa, kiểu chuẩn hóa và các mẫu thiết kế lặp lại. Độc lập với Prisma nhưng đã theo PostgreSQL.
> Trạng thái: **Proposed**. Danh sách cột: [data-dictionary.md](data-dictionary.md); sơ đồ: [ERD.md](ERD.md); khái niệm: [conceptual-model.md](conceptual-model.md).

## 1. Bảng theo schema

Trích tự động từ `06-modules/*/data-model.md` sau đồng bộ đặc tả v2 (20/12/2026): **187 bảng module + 5 bảng kernel = 192**. Schema theo [database-overview §3](database-overview.md#3-schema-theo-bounded-context). Bảng `sim`/`lab`/`ops` ghi tên không tiền tố schema trong cột "Bảng".

| Schema | Module | Số bảng | Bảng |
|---|---|---|---|
| `identity` | ACC | 28 | `users`, `user_credentials`, `verification_tokens`, `mfa_factors`, `devices`, `sessions`, `refresh_tokens`, `organizations`, `organization_members`, `organization_invitations`, `roles`, `permissions`, `role_permissions`, `role_assignments`, `role_assignment_requests`, `break_glass_grants`, `user_profiles`, `notification_preferences`, `login_history`, `otp_challenges`, `external_identities`, `account_closure_requests`, `organization_ownership_transfers`, `account_violations`, `role_permission_changes`, `approval_policies`, `approval_requests`, `approval_steps` |
| `catalog` | EVT | 26 | `venues`, `events`, `performances`, `ticket_tiers`, `tier_allocations`, `tier_quotas`, `sales_phases`, `event_policies`, `event_reviews`, `event_cancellation_requests`, `performance_sales_stats`, `event_categories`, `event_media`, `event_artists`, `event_sponsors`, `event_follows`, `event_favorites`, `sale_subscriptions`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules`, `event_invitations`, `promotions`, `vouchers`, `promotion_stats` |
| `layout` | MAP | 9 | `seat_maps`, `seat_map_versions`, `map_sections`, `map_rows`, `map_seats`, `map_elements`, `map_layers`, `seat_map_revisions`, `seat_map_change_requests` |
| `booking` | BKG | 7 | `performance_seats`, `seat_holds`, `seat_hold_items`, `orders`, `order_items`, `performance_zone_inventories`, `order_anomalies` |
| `booking` | WRM | 4 | `queue_rooms`, `queue_entries`, `admission_tokens`, `queue_room_metrics` |
| `booking` | FAE | 13 | `access_policies`, `lottery_draws`, `draw_entries`, `quota_buckets`, `purchase_limit_policies`, `purchase_allowance_usages`, `purchase_entitlements`, `access_positions`, `risk_rule_sets`, `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals` |
| `allocation` | SSA | 4 | `allocation_requests`, `allocation_results`, `allocation_policies`, `allocation_suspensions` |
| `allocation` | GSO | 5 | `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_objective_profiles`, `allocation_solver_limits` |
| `allocation` | FRG | 4 | `fragmentation_snapshots`, `fragmentation_recommendations`, `fragmentation_policies`, `fragmentation_alerts` |
| `allocation` | REC | 3 | `recommendation_profiles`, `recommendation_logs`, `recommendation_settings` |
| `pricing` | PRC | 8 | `price_tables`, `price_rules`, `price_history`, `price_locks`, `pricing_policies`, `price_adjustments`, `pricing_usage_counters`, `voucher_redemptions` |
| `payment` | PAY | 19 | `wallets`, `ledger_accounts`, `journal_entries`, `ledger_postings`, `payments`, `payment_attempts`, `refunds`, `refund_items`, `refund_batches`, `reconciliation_runs`, `reconciliation_items`, `wallet_holds`, `payment_receipts`, `provider_webhook_events`, `settlements`, `settlement_lines`, `ledger_rebuild_runs`, `finance_exports`, `fee_policies` |
| `ticketing` | TKT | 13 | `tickets`, `ticket_ownerships`, `checkins`, `gates`, `staff_assignments`, `ticket_signing_keys`, `ticket_transfers`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies`, `support_cases`, `support_messages`, `support_attachments` |
| `ticketing` | RSL | 4 | `resale_listings`, `resale_transactions`, `disputes`, `resale_risk_cases` |
| `intelligence` | AIM | 9 | `ml_datasets`, `ml_models`, `ml_model_versions`, `predictions`, `anomaly_alerts`, `report_definitions`, `report_runs`, `report_exports`, `analytics_daily_facts` |
| `recovery` | RCV | 8 | `incidents`, `incident_activities`, `impact_assessments`, `affected_bookings`, `recovery_plans`, `recovery_options`, `recovery_offers`, `plan_approvals` |
| `recovery` | TTM | 5 | `state_snapshots`, `replay_sessions`, `compensations`, `investigations`, `consistency_checks` |
| `sim` | TWN | 5 | `scenarios`, `runs`, `run_events`, `decision_analyses`, `config_promotions` |
| `lab` | LAB | 4 | `test_scenarios`, `datasets`, `test_runs`, `benchmark_results` |
| `ops` | OPS | 9 | `job_schedules`, `jobs`, `notification_templates`, `notifications`, `notification_deliveries`, `feature_flags`, `system_limits`, `maintenance_windows`, `recovery_runs` |
| `kernel` | Shared Kernel | 5 | `domain_events`, `outbox_messages`, `processed_events`, `audit_logs`, `idempotency_records` |

`plan_approvals` (RCV) là bảng **Deprecated (ADR-014)** — vẫn đếm vì còn trong data-model MOD-12 để truy vết, không tạo trong migration mới. `promotions`, `vouchers` chuyển từ `pricing` sang `catalog` (MOD-02 sở hữu cấu hình, D18).

## 2. Mẫu khóa

| Mẫu | Áp dụng | Lý do |
|---|---|---|
| PK `uuid` (UUIDv7) | Hầu hết bảng | Sinh phía ứng dụng trước khi INSERT (đưa vào event payload cùng transaction); sắp theo thời gian |
| PK `bigint` | `domain_events.sequence`, `outbox_messages.id` | Thứ tự toàn cục cho replay và relay đọc theo `id` tăng |
| PK tổ hợp | `role_permissions(role_code, permission_code)`, `notification_preferences(user_id, category, channel)`, `approval_policies(subject_type, version)`, `tier_quotas(performance_id, ticket_tier_id)`, `performance_sales_stats`, `promotion_stats(promotion_id, stat_date)`, `event_follows`, `event_favorites`, `purchase_allowance_usages`, `pricing_usage_counters(subject_type, subject_id)`, `analytics_daily_facts`, `queue_room_metrics`, `processed_events(consumer, event_id)` | Bảng ánh xạ/đếm/projection, khóa tự nhiên |
| Khóa tự nhiên làm PK | `roles.code`, `permissions.code`, `ops.feature_flags.key`, `ops.system_limits.key` | Dữ liệu seed/registry cố định |
| PK = FK 1:1 | `user_credentials.user_id`, `user_profiles.user_id` | Tách cột nhạy cảm/cá nhân hóa khỏi `users` |
| Unique `(id, performance_id)` + FK tổ hợp | `seat_holds`, `orders` ← `seat_hold_items`, `order_items` | Ép INV-014 bằng DB: item không thể trỏ sang hold/đơn của suất khác |
| Mã hiển thị không đoán được | `orders.order_code` (`VT-YYMMDD-XXXXXX` base32), `tickets.ticket_ref`, `support_cases.case_number`, `payment_receipts.receipt_no` | Không lộ UUID/thứ tự trong QR, email và giao tiếp với khách |
| Tham chiếu phê duyệt | `approval_request_id` uuid (không FK chéo schema) trên 22 bảng — [domain-model §2.1](../08-system-design/domain-model.md#21-tham-chiếu-phê-duyệt-approval_request_id) | Một engine phê duyệt chung (ACC), trạng thái đối tượng nhận qua `identity.approval.*` |

## 3. Mẫu trạng thái và đồng thời

| Mẫu | Ví dụ | Ghi chú |
|---|---|---|
| Cột `status` + CHECK IN | Mọi aggregate ở [domain-model §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn) | Chuyển trạng thái bằng **UPDATE có điều kiện** `WHERE status = :expected` — số dòng = 0 nghĩa là bị người khác chuyển trước |
| CHECK tương quan trạng thái ↔ cột | `performance_seats`: `(status IN ('HELD','PAYMENT_PENDING','RECOVERY_HOLD')) = (hold_id IS NOT NULL)`, `(status='RESERVED') = (reserved_for IS NOT NULL)`; `orders`: `status <> 'PAID' OR total_amount = 0 OR payment_id IS NOT NULL` | Trạng thái không thể "nửa vời" — [constraints §2](constraints.md#2-ánh-xạ-inv-001inv-015) |
| `version int` (optimistic lock) | `events`, `event_policies`, `promotions`, `allocation_policies`, `recommendation_profiles`, `performance_seats`, `orders` (+ `pricing_version`), `approval_requests`, `pricing_policies`, `risk_assessments` | Lệch → `409 <CODE>_VERSION_CONFLICT` ([error-codes.md](../10-api/error-codes.md)) |
| Cờ hiệu lực + partial unique | `seat_hold_items.is_active`, `ticket_ownerships.valid_to IS NULL`, `refresh_tokens.status='ACTIVE'`, `approval_requests (subject_type, subject_id) WHERE status='PENDING'`, `ticket_transfers`/`checkin_exceptions` chờ duyệt | "Tối đa một dòng hiệu lực" mà vẫn giữ lịch sử |
| Bảng append-only | `journal_entries`, `ledger_postings`, `payment_receipts`, `checkins`, `ticket_ownerships` (chỉ set `valid_to` một lần), `price_history`, `price_adjustments`, `recommendation_logs`, `event_reviews`, `incident_activities`, `support_messages`, `risk_signals`, `login_history`, `seat_map_revisions`, `domain_events`, `audit_logs`; `plan_approvals` (Deprecated) | Sửa sai bằng bản ghi bù trừ (ví dụ `journal_entries.reverses_entry_id`, `compensates_entry_id`) |

## 4. Phi chuẩn hóa có chủ đích

| Cột | Bảng | Nguồn gốc | Lý do | Rủi ro / kiểm soát |
|---|---|---|---|---|
| `section_code`, `row_label`, `seat_number` | `performance_seats` | `map_seats` (MAP) | Render 50.000 ghế (mục tiêu nghiên cứu) không cần JOIN sang schema `layout` | An toàn vì version `PUBLISHED` bất biến (INV-008) |
| `view_restricted` | `performance_seats` | `map_seats.view_restriction` (MAP) | Lọc/gợi ý ghế không JOIN chéo schema | Bản chụp lúc sinh tồn kho (D3); đổi sơ đồ = sinh lại theo version mới |
| `ticket_tier_id`, `allocated_phase_id` | `performance_seats` | `tier_allocations`, `sales_phases` (EVT) | Đếm tồn kho theo tier/đợt, lọc gợi ý | Ghi lúc pre-materialize; đổi tier sau mở bán bị chặn bởi BR-EVT-004 |
| `event_id`, `organization_id` | `orders`, `tickets`, `payments`, `settlements` | `performances → events` | Lọc theo scope tổ chức không JOIN chéo context | Bất biến sau khi tạo |
| `seat_label`, `section_id` | `tickets` | BKG/MAP | Staff kiểm cổng, PDF vé không cần JOIN | Snapshot tại thời điểm phát hành; đổi ghế = vé mới |
| `balance_cached`, `held_cached` | `wallets`, `ledger_accounts` | Σ `ledger_postings` | Kiểm tra số dư O(1) khi trừ/giữ ví (INV-015) | Job đối soát + `ledger_rebuild_runs` |
| `refunded_amount` | `orders` (BKG) **và** `payments` (PAY) | Σ refund | Mỗi module kiểm INV-005 trong transaction của mình | **Hai nguồn** có thể lệch — đối soát bắt buộc; nguồn kiểm INV-005 chính là `payments.refunded_amount` |
| `held_qty`, `sold_qty`, `blocked_qty`, `reserved_qty` | `performance_zone_inventories` | `seat_hold_items`/`order_items` hiệu lực | Khu đứng không có dòng ghế riêng (INV-009) | Ghi cùng transaction với hold/đơn; đối soát FEAT-BKG-020 |
| Bộ đếm | `performance_sales_stats`, `promotion_stats`, `pricing_usage_counters`, `purchase_allowance_usages`, `queue_room_metrics`, `analytics_daily_facts`, `refund_batches` counters | Event/consumer | Dashboard và kiểm giới hạn không đếm lại hàng triệu dòng | Projection dựng lại được; `pricing_usage_counters`, `purchase_allowance_usages` là bộ đếm **kiểm giới hạn**, ghi trong transaction hold/đơn (ngoại lệ [transaction-strategy §4](transaction-strategy.md#4-ngoại-lệ-transaction-xuyên-module)) |

## 5. Tham chiếu đa hình

| Bảng | Cột | Trỏ tới | Cách kiểm toàn vẹn |
|---|---|---|---|
| `payments` | `purpose` ∈ {`ORDER`, `TOPUP`}, `order_id` | `orders` (BKG) | INV-004 theo `order_id`; tiền bán lại đi qua `wallet_holds` (`purpose = RESALE`) — tham chiếu `resale_transactions` cho INV-004 còn chờ MOD-08/10 xác nhận |
| `wallet_holds` | `purpose` (`PAYMENT`, `RESALE`, `TRANSFER_FEE`), `ref_type`, `ref_id` | Payment / resale transaction / ticket transfer | UNIQUE `(purpose, ref_id)` |
| `journal_entries` | `source_type`, `source_id` | `PAYMENT`, `REFUND`, `SETTLEMENT`, `TRANSFER`, `RECONCILIATION_ITEM`, `COMPENSATION`, `WALLET_HOLD`, `SETTLEMENT_PAYOUT` | Unique `(entry_type, source_type, source_id)` — idempotency tầng sổ cái |
| `seat_holds` | `source_ref` | `recovery_plan_id` / `allocation_batch_id` | CHECK bắt buộc khi `hold_type <> 'CUSTOMER'` |
| `approval_requests` | `subject_type`, `subject_id`, `subject_module` | Đối tượng của module sở hữu (19 loại — [domain-model §3.14](../08-system-design/domain-model.md#314-approval-request-approval_requests--mod-01)) | Partial unique `(subject_type, subject_id) WHERE status='PENDING'`; module sở hữu kiểm tồn tại khi gửi |
| `pricing_usage_counters` | `subject_type`, `subject_id` | `promotions`, `vouchers` (EVT) | Logic theo ID; EVT đọc qua read model PRC |
| `ops.notifications` | `resource_type`, `resource_id`, `source_event_id` | Tài nguyên bất kỳ / `domain_events` | `dedupe_key` + `processed_events` chống trùng |
| `idempotency_records` | `resource_type`, `resource_id` | Hold, order, payment, refund… | Chỉ để trả lại response cũ |
| `audit_logs` | `resource_type`, `resource_id` (text), `correlation_id` | Mọi tài nguyên / chuỗi domain event | Không FK để audit tồn tại kể cả khi dữ liệu gốc bị ẩn danh |
| `compensations` | `targets` jsonb `[{aggregateType, aggregateId, expectedVersion}]` | Aggregate của module khác | Kiểm `expectedVersion` khi thực thi từng bước qua API module sở hữu |

## 6. Ánh xạ trạng thái → cột

| Aggregate | Bảng.cột | Số trạng thái | Nguồn |
|---|---|---|---|
| Event | `events.status` | 14 | domain-model §3.1 |
| Performance | `performances.status` | 8 (`SCHEDULED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `COMPLETED`, `POSTPONED`, `CANCELLED`) | §3.2 |
| Seat Map Version | `seat_map_versions.status` | 3 | §3.3 |
| Performance Seat | `performance_seats.status` + `block_reason` (6 giá trị, gồm `MAINTENANCE`) | 8 | §3.4 |
| Seat Hold | `seat_holds.status` + `hold_type` | 5 | §3.5 |
| Order | `orders.status` | 6 | §3.6 |
| Payment | `payments.status` | 4 | §3.7 |
| Refund | `refunds.status` | 7 (`REQUESTED`, `PENDING_APPROVAL`, `APPROVED`, `PROCESSING`, `SUCCEEDED`, `REJECTED`, `FAILED`) | §3.8 |
| Ticket | `tickets.status` | 5 | §3.9 |
| Queue Entry | `queue_entries.status` | 7 (thêm `SKIPPED`) | §3.10 |
| Resale Listing | `resale_listings.status` | 5 | §3.11 |
| Incident / Recovery Plan / Offer | `incidents.status`, `recovery_plans.status`, `recovery_offers.status` | 7 / 9 / 4 | §3.12 |
| Simulation Run | `sim.runs.status`, `lab.test_runs.status` | 6 | §3.13 |
| Approval Request | `approval_requests.status` | 5 (`PENDING`, `APPROVED`, `REJECTED`, `CANCELLED`, `EXPIRED`) | §3.14 |
| Job | `ops.jobs.state` | 6 | [MOD-14 state-machine](../06-modules/14-infrastructure-devops/state-machine.md) |
| Aggregate nội bộ module | Xem bảng tham chiếu | — | [domain-model §3.15](../08-system-design/domain-model.md#315-state-machine-nội-bộ-module-tham-chiếu) |

`order_items.status` (`RESERVED`, `CONFIRMED`, `REFUNDED`, `VOID`, `REPLACED`) là trạng thái phụ của MOD-04, tham chiếu ở domain-model §3.15.

## 7. Từ logic sang vật lý

1. Mỗi schema → một nhóm model Prisma `@@schema(...)` (nếu DB-OPEN-01 chọn schema-per-context).
2. Ràng buộc Prisma không biểu diễn được → SQL thủ công ([database-overview §2.1](database-overview.md#21-giới-hạn-của-prisma-cần-xử-lý-bằng-sql-thủ-công-trong-migration)).
3. Index theo [indexing-strategy.md](indexing-strategy.md); transaction theo [transaction-strategy.md](transaction-strategy.md); vòng đời theo [data-lifecycle.md](data-lifecycle.md).

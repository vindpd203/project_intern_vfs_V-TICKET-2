# Domain Model — V-TICKET 2.0

> **Nguồn tham chiếu gốc** cho tên thực thể, module sở hữu và trạng thái của các aggregate chính.
> Tài liệu module (`06-modules/*/data-model.md`, `state-machine.md`) phải dùng đúng tên và trạng thái tại đây.
> Trạng thái: **Đề xuất (Proposed)** — xem [migration hiện tại](../../Backend/db/migrations/).
> Cập nhật 20/12/2026 (lần 2) theo đặc tả v2: đánh số module mới, 8 trạng thái ghế, 14 trạng thái sự kiện, chức năng dùng chung; (lần 3) đồng bộ với tài liệu 20 module sau đợt mở rộng đặc tả v2 — §2 đủ 187 bảng module + 5 bảng kernel, §3.1/§3.10/§3.14/§3.15, §5, §6, §7 — xem [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) và [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md).

## 1. Bounded Context và module

Mindmap gốc định nghĩa kiến trúc **Modular Monolith** (D-001 → [ADR-001](../18-decisions/ADR-001-modular-monolith.md)) với các bounded context sau. Bảng ánh xạ context ↔ module:

| Bounded Context | Module | Ghi chú |
|---|---|---|
| Identity | MOD-01 ACC | Người dùng, tổ chức, role, phiên đăng nhập, **engine phê duyệt chung** |
| Catalog | MOD-02 EVT | Sự kiện, suất diễn, hạng vé, chính sách, địa điểm, đợt mở bán, **cấu hình khuyến mãi** |
| Venue & Layout | MOD-03 MAP | Sơ đồ ghế, phiên bản sơ đồ |
| Inventory & Booking | MOD-04 BKG, MOD-05 WRM, MOD-16 FAE | Tồn kho ghế theo suất diễn, hold, đơn hàng, hàng đợi |
| Allocation (thư viện thuần) | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | Lõi thuật toán là hàm thuần, không sở hữu trạng thái giao dịch. Adapter của module sở hữu bảng log, cấu hình, lô ở §2 (ghi qua `AllocationHistoryPort`, DD-06). Thư mục code: `allocation` |
| Pricing | MOD-07 PRC | Bảng giá, định giá động, khóa giá, áp dụng voucher |
| Payment | MOD-08 PAY | Ví, thanh toán, sổ cái kép, hoàn tiền |
| Ticketing | MOD-09 TKT, MOD-10 RSL | Vé, check-in, cổng, chuyển nhượng, bán lại, **hỗ trợ khách hàng** |
| Intelligence | MOD-11 AIM | Dữ liệu huấn luyện, mô hình, dự báo, phát hiện bất thường, **khung báo cáo** |
| Recovery | MOD-12 RCV, MOD-20 TTM | Sự cố, phương án phục hồi, event log, truy vết, **tra cứu audit log** |
| Simulation | MOD-19 TWN, MOD-13 LAB | Dữ liệu tách riêng khỏi vận hành thật (schema `sim`/`lab`) |
| Platform | MOD-14 OPS | Hạ tầng, job, observability, feature flag, **Notification Center** — không chứa luật nghiệp vụ |

## 2. Thực thể chính và module sở hữu

Chỉ **module sở hữu** được ghi trực tiếp vào bảng. Module khác đọc qua API nội bộ (service interface) hoặc phản ứng qua domain event.
Danh mục dưới đây phủ **toàn bộ 187 bảng module + 5 bảng Shared Kernel** đang được đặc tả trong `06-modules/*/data-model.md` (đếm bằng script ngày 20/12/2026, đối chiếu tại [data-dictionary.md](../09-database/data-dictionary.md)). Cột chi tiết, CHECK, index: file `data-model.md` của module sở hữu.

| Thực thể (bảng dự kiến) | Module sở hữu | Mô tả ngắn |
|---|---|---|
| `users` | ACC | Tài khoản người dùng |
| `user_credentials`, `mfa_factors`, `verification_tokens`, `otp_challenges` | ACC | Mật khẩu (hash), yếu tố 2FA, token một lần, mã OTP |
| `sessions`, `refresh_tokens`, `devices`, `login_history` | ACC | Phiên, refresh token (xoay vòng), thiết bị, lịch sử đăng nhập |
| `external_identities` | ACC | Liên kết danh tính ngoài (Google — IdP thật hay mô phỏng còn mở, §6) |
| `organizations`, `organization_members`, `organization_invitations`, `organization_ownership_transfers` | ACC | Tổ chức, thành viên, lời mời, chuyển quyền sở hữu |
| `roles`, `permissions`, `role_permissions`, `role_assignments`, `role_assignment_requests`, `role_permission_changes`, `break_glass_grants` | ACC | RBAC có phạm vi (scope), yêu cầu gán role đặc quyền (SOD-04), thay đổi ánh xạ quyền, truy cập khẩn cấp |
| `user_profiles`, `notification_preferences` | ACC | Hồ sơ cá nhân hóa (sở thích, vị trí ghế, nhu cầu tiếp cận), tùy chọn thông báo |
| `account_closure_requests`, `account_violations` | ACC | Tự khóa/xóa tài khoản, hồ sơ vi phạm |
| `approval_policies`, `approval_requests`, `approval_steps` | ACC | **Engine phê duyệt chung** (một hoặc hai cấp) cho mọi module — module khác chỉ lưu `approval_request_id` (§5.1) |
| `venues`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules` | EVT | Địa điểm (thuộc một organization), khu, cổng vật lý, tiện ích, lịch sử dụng/bảo trì |
| `events`, `event_categories`, `event_media`, `event_artists`, `event_sponsors` | EVT | Sự kiện và nội dung |
| `event_reviews`, `event_cancellation_requests` | EVT | Kết quả duyệt và yêu cầu hủy sự kiện (quyết định qua `approval_requests`) |
| `performances` | EVT | Suất diễn của sự kiện (gắn 1 `seat_map_version`) |
| `ticket_tiers`, `tier_allocations`, `tier_quotas` | EVT | Hạng vé, gán hạng vé cho khu/hàng/ghế, hạn mức/holdback/quota vé mời theo suất |
| `sales_phases` | EVT | Đợt mở bán (PRESALE, PUBLIC, MEMBER, INVITE_CODE), quota theo đợt |
| `event_policies` | EVT | Chính sách SALES/REFUND/TERMS bất biến theo version (hold TTL, max vé/đơn…) |
| `event_follows`, `event_favorites`, `sale_subscriptions` | EVT | Theo dõi ban tổ chức, yêu thích, đăng ký nhận thông báo mở bán |
| `event_invitations` | EVT | Vé mời phát hành từ ghế `RESERVED` (đơn 0 đồng — §3.6) |
| `promotions`, `vouchers` | EVT | **Cấu hình** chương trình khuyến mãi và mã giảm giá (đặc tả v2 §2.7) — không chứa bộ đếm (D18) |
| `performance_sales_stats`, `promotion_stats` | EVT | Projection doanh số và thống kê khuyến mãi (dựng lại được) |
| `seat_maps`, `seat_map_versions` | MAP | Sơ đồ và phiên bản (phiên bản đã publish là bất biến) |
| `map_sections`, `map_rows`, `map_seats`, `map_elements`, `map_layers` | MAP | Khu, hàng, ghế (thuộc tính `view_restriction`), phần tử (sân khấu, lối đi, vật cản), lớp hiển thị |
| `seat_map_revisions`, `seat_map_change_requests` | MAP | Lịch sử chỉnh sửa bản nháp; yêu cầu đổi sơ đồ đang bán (SEAT_MAP_CHANGE, WF-GEN-021) |
| `performance_seats` | BKG | Tồn kho ghế **theo suất diễn** — nguồn sự thật trạng thái ghế (D-002); `view_restricted` là bản chụp boolean của `map_seats.view_restriction` (D3) |
| `performance_zone_inventories` | BKG | Bộ đếm tồn kho khu đứng theo khu × hạng vé (INV-009) |
| `seat_holds`, `seat_hold_items` | BKG | Lượt giữ ghế có thời hạn |
| `orders`, `order_items` | BKG | Đơn hàng |
| `order_anomalies` | BKG | Đơn bất thường (thanh toán muộn, đã trả tiền chưa có vé…) chờ xử lý |
| `queue_rooms`, `queue_entries`, `admission_tokens`, `queue_room_metrics` | WRM | Phòng chờ, lượt xếp hàng, token vào bán, số liệu tổng hợp |
| `access_policies`, `lottery_draws`, `draw_entries`, `quota_buckets` | FAE | Chính sách phân phối công bằng |
| `purchase_limit_policies`, `purchase_allowance_usages`, `purchase_entitlements`, `access_positions` | FAE | Giới hạn mua, bộ đếm hạn mức, quyền mua theo đợt, vị trí truy cập |
| `risk_rule_sets`, `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals` | FAE | Chấm điểm rủi ro, hạn chế truy cập và khiếu nại |
| `allocation_requests`, `allocation_results`, `allocation_policies`, `allocation_suspensions` | SSA | Log yêu cầu/kết quả gợi ý (thuật toán là hàm thuần), cấu hình mode, tạm dừng; MOD-15/12/18 ghi dòng qua service log của SSA (DD-06) |
| `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits`, `allocation_objective_profiles` | GSO | Lô tối ưu toàn cục, lượt chạy solver, giới hạn solver, hồ sơ mục tiêu |
| `price_tables`, `price_rules`, `price_history`, `price_locks` | PRC | Giá và lịch sử giá |
| `voucher_redemptions`, `pricing_usage_counters` | PRC | Lượt áp dụng khuyến mãi và **bộ đếm** lượt/ngân sách (D18) |
| `pricing_policies`, `price_adjustments` | PRC | Chính sách định giá động (cần phê duyệt) và lịch sử điều chỉnh |
| `wallets`, `wallet_holds`, `ledger_accounts`, `journal_entries`, `ledger_postings`, `ledger_rebuild_runs` | PAY | Ví mô phỏng, tiền tạm giữ trên ví, sổ cái kép, dựng lại số dư |
| `payments`, `payment_attempts`, `payment_receipts`, `provider_webhook_events`, `fee_policies` | PAY | Thanh toán, lượt gọi provider mô phỏng, biên nhận, webhook, chính sách phí |
| `refunds`, `refund_items`, `refund_batches` | PAY | Hoàn tiền |
| `reconciliation_runs`, `reconciliation_items`, `settlements`, `settlement_lines`, `finance_exports` | PAY | Đối soát, quyết toán cho ban tổ chức, xuất dữ liệu tài chính |
| `tickets`, `ticket_ownerships`, `ticket_signing_keys`, `ticket_transfers` | TKT | Vé, lịch sử chủ sở hữu, khóa ký QR, chuyển nhượng/tặng chờ chấp nhận |
| `checkins`, `gates`, `staff_assignments`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies` | TKT | Check-in, cổng (vận hành theo suất diễn, sinh từ `venue_gates`), phân công nhân viên, ngoại lệ, điều phối cổng, bất thường khi quét |
| `support_cases`, `support_messages`, `support_attachments` | TKT | Hỗ trợ khách hàng (chức năng dùng chung) |
| `resale_listings`, `resale_transactions`, `disputes`, `resale_risk_cases` | RSL | Thị trường bán lại và hồ sơ rủi ro |
| `ml_datasets`, `ml_models`, `ml_model_versions`, `predictions` | AIM | Dữ liệu và mô hình |
| `anomaly_alerts` | AIM | Cảnh báo hành vi bất thường (FAE tiêu thụ để chấm điểm rủi ro) |
| `report_definitions`, `report_runs`, `report_exports`, `analytics_daily_facts` | AIM | Khung báo cáo, xuất file (chức năng dùng chung), read model phân tích theo ngày |
| `fragmentation_snapshots`, `fragmentation_recommendations`, `fragmentation_policies`, `fragmentation_alerts` | FRG | Ảnh chụp phân mảnh ghế, đề xuất, ngưỡng, cảnh báo |
| `recommendation_profiles`, `recommendation_logs`, `recommendation_settings` | REC | Sở thích/preset trọng số, log giải thích, cấu hình theo suất |
| `sim.scenarios`, `sim.runs`, `sim.run_events`, `sim.decision_analyses`, `sim.config_promotions` | TWN | Mô phỏng (schema riêng), phân tích quyết định, đẩy cấu hình sang sự kiện thật (cần phê duyệt) |
| `incidents`, `incident_activities`, `impact_assessments`, `affected_bookings` | RCV | Sự cố, dòng thời gian xử lý và phạm vi ảnh hưởng |
| `recovery_plans`, `recovery_options`, `recovery_offers` | RCV | Phương án phục hồi (phê duyệt qua `approval_requests` của ACC) |
| `plan_approvals` | RCV | **Deprecated (ADR-014)** → `approval_requests`/`approval_steps` — chỉ giữ để truy vết, không ghi mới |
| `state_snapshots`, `replay_sessions`, `compensations` | TTM | Snapshot, phiên replay/tái mô phỏng, giao dịch bù trừ |
| `investigations`, `consistency_checks` | TTM | Hồ sơ điều tra giao dịch, kiểm tra nhất quán chéo module |
| `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` | LAB | Kịch bản và kết quả đo |
| `ops.jobs`, `ops.job_schedules` | OPS | Background jobs (vật lý theo ADR-008) và lịch cron |
| `ops.notification_templates`, `ops.notifications`, `ops.notification_deliveries` | OPS | Notification Center (chức năng dùng chung) |
| `ops.feature_flags`, `ops.system_limits`, `ops.maintenance_windows`, `ops.recovery_runs` | OPS | Cấu hình vận hành, cửa sổ bảo trì, lượt diễn tập/khôi phục backup |
| `domain_events` (event store), `outbox_messages`, `processed_events` | Shared Kernel (`kernel`; đọc chính: TTM) | Log sự kiện append-only + Transactional Outbox + inbox cho consumer idempotent |
| `idempotency_records` | Shared Kernel (`kernel`, cột `scope` = mã module; ghi qua `IdempotencyService`) | Lưu kết quả request theo `Idempotency-Key` |
| `audit_logs` | Shared Kernel (đặc tả: [audit-logging](../15-security/audit-logging.md)) | Nhật ký kiểm toán append-only; có cột `correlation_id` (D12) để MOD-20 nối audit với chuỗi domain event; MOD-01 xem hoạt động người dùng qua query port của MOD-20 |

### 2.1. Tham chiếu phê duyệt (`approval_request_id`)

Mọi phê duyệt nghiệp vụ đi qua engine ACC (`approval_requests`); bảng của module sở hữu đối tượng chỉ lưu **tham chiếu logic** `approval_request_id` (không FK chéo schema) và nhận kết quả qua `identity.approval.approved/rejected`. Bảng có cột này: `role_assignment_requests`, `role_permission_changes`, `organizations` (`verification_approval_id`) — ACC; `event_reviews`, `event_cancellation_requests`, `promotions` — EVT; `seat_map_change_requests` — MAP; `orders` (vé mời vượt ngưỡng) — BKG; `price_tables`, `pricing_policies` — PRC; `refunds`, `refund_batches`, `settlements`, `journal_entries` (bút toán `COMPENSATION`) — PAY; `checkin_exceptions` — TKT; `disputes` — RSL; `ml_model_versions` — AIM; `recovery_plans` — RCV; `lab.test_runs` — LAB; `recommendation_profiles` — REC; `sim.config_promotions` — TWN; `compensations` — TTM. `MANUAL_APPROVAL` của GSO là bước xác nhận vận hành trong lô phân bổ, không phải phê duyệt quản trị (D10).

## 3. Aggregate và trạng thái chuẩn

Mỗi aggregate có **vòng đời độc lập** — không gộp vào một state machine chung.

### 3.1. Event (`events`) — MOD-02

14 trạng thái theo đặc tả v2: `DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`, `POSTPONED`, `CANCELLED`, `REFUND_PROCESSING`.

- Duyệt: `DRAFT → PENDING_REVIEW → APPROVED | REJECTED`; `REJECTED → DRAFT` (sửa lại). Quyết định duyệt đi qua `approval_requests` loại `EVENT_REVIEW` (§2.1).
- Rút về sửa: `APPROVED → DRAFT` khi Organizer rút sự kiện đã duyệt nhưng **chưa công bố** để sửa thay đổi trọng yếu (BR-EVT-004) — bắt buộc duyệt lại (D20).
- Công bố: `APPROVED → PUBLISHED`.
- Bán (tổng hợp từ suất diễn, EVT cập nhật trong cùng transaction với suất diễn):
  - `PUBLISHED → ON_SALE` khi ≥ 1 suất diễn `ON_SALE`.
  - `ON_SALE ↔ SALES_PAUSED` khi tạm dừng/tiếp tục ở cấp sự kiện (áp cho mọi suất đang bán).
  - `ON_SALE | SALES_PAUSED → SALES_CLOSED` khi không còn suất `ON_SALE`/`SALES_PAUSED` — nghĩa là "hiện không suất nào đang bán", **không** phải kết thúc bán vĩnh viễn.
  - `SALES_CLOSED → ON_SALE` khi một đợt mở bán sau (`sales_phases`) mở lại bán cho ≥ 1 suất (D20).
- Diễn ra: `ON_SALE | SALES_PAUSED | SALES_CLOSED → IN_PROGRESS` khi suất đầu tiên bắt đầu. Bán tại chỗ trong lúc diễn ra do suất diễn quyết định.
- Kết thúc: `IN_PROGRESS → COMPLETED` khi mọi suất `COMPLETED`/`CANCELLED`; `COMPLETED → ARCHIVED`.
- Hoãn: `PUBLISHED | ON_SALE | SALES_PAUSED | SALES_CLOSED → POSTPONED`; `POSTPONED → PUBLISHED` khi có lịch mới (mở bán lại theo suất diễn).
- Hủy:
  - `DRAFT | PENDING_REVIEW | APPROVED | REJECTED | PUBLISHED | ON_SALE | SALES_PAUSED | SALES_CLOSED | POSTPONED → CANCELLED`.
  - `CANCELLED → REFUND_PROCESSING` khi có đơn `PAID`; `REFUND_PROCESSING → ARCHIVED` khi mọi refund kết thúc (`SUCCEEDED`/đã xử lý thủ công).
  - `CANCELLED → ARCHIVED` khi không có đơn đã thanh toán.
- Không hủy được ở `IN_PROGRESS` qua luồng thường. Sự cố khi đang diễn ra đi qua MOD-12, và hủy suất còn lại theo từng suất diễn.
- Kết thúc vòng đời: `ARCHIVED`.

### 3.2. Performance (`performances`) — MOD-02

`SCHEDULED` → `ON_SALE` ↔ `SALES_PAUSED` → `SALES_CLOSED` → `IN_PROGRESS` → `COMPLETED`

- `SCHEDULED | ON_SALE | SALES_PAUSED | SALES_CLOSED` → `POSTPONED` → `SCHEDULED`
- `ON_SALE | SALES_PAUSED → IN_PROGRESS` khi suất bắt đầu (bán tại chỗ nếu chính sách cho phép).
- Bất kỳ trạng thái trước `IN_PROGRESS` → `CANCELLED`.
- "Sold out" là **thuộc tính dẫn xuất** (không còn ghế AVAILABLE), không phải trạng thái.
- Gắn lại phiên bản sơ đồ mới khi `ON_SALE`/`SALES_PAUSED` chỉ được phép khi có yêu cầu đổi sơ đồ MOD-03 đã `APPROVED` (WF-GEN-021); EVT xử lý gắn lại (D13, BR-EVT-062).

### 3.3. Seat Map Version (`seat_map_versions`) — MOD-03

`DRAFT` → `PUBLISHED` → `ARCHIVED`. Phiên bản `PUBLISHED` **bất biến**; thay đổi = tạo version mới.

### 3.4. Performance Seat (`performance_seats`) — MOD-04

8 trạng thái theo đặc tả v2 (ánh xạ từ bản trước: [spec-v2-mapping.md §3.1](../04-requirements/spec-v2-mapping.md#31-ghế-theo-suất-diễn-performance_seatsstatus--8-trạng-thái)):

| Trạng thái | Ý nghĩa | Liên kết bắt buộc |
|---|---|---|
| `AVAILABLE` | Có thể giữ | `hold_id`, `order_item_id` null |
| `HELD` | Thuộc một `seat_hold` `ACTIVE` (loại `CUSTOMER` hoặc `ALLOCATION`) | `hold_id` khác null |
| `PAYMENT_PENDING` | Thuộc một `seat_hold` `PAYMENT_PENDING` (đang thanh toán) | `hold_id` khác null |
| `SOLD` | Thuộc đơn `PAID`, có vé hợp lệ | `order_item_id` khác null |
| `BLOCKED` | Khóa nghiệp vụ; `block_reason` ∈ `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND` | `block_reason` khác null |
| `MAINTENANCE` | Ghế hỏng/đang bảo trì | `block_reason` = `MAINTENANCE` |
| `RESERVED` | Để dành, không bán công khai (vé mời, tài trợ, nội bộ) | `reserved_for` (mô tả/đối tượng) |
| `RECOVERY_HOLD` | Ghế thay thế đang giữ cho phương án phục hồi MOD-12 | `hold_id` của hold loại `RECOVERY` |

Chuyển đổi hợp lệ:

| Từ | Đến | Khi | Module kích hoạt |
|---|---|---|---|
| `AVAILABLE` | `HELD` | Tạo hold (khách hoặc phân bổ lô) | BKG (yêu cầu từ khách, SSA/GSO) |
| `HELD` | `AVAILABLE` | Khách bỏ ghế, hold hết TTL | BKG |
| `HELD` | `PAYMENT_PENDING` | Khởi tạo thanh toán | BKG ← PAY |
| `PAYMENT_PENDING` | `HELD` | Thanh toán thất bại, hold còn TTL | BKG ← PAY |
| `PAYMENT_PENDING` | `AVAILABLE` | Hết TTL + grace period mà không có kết quả thanh toán | BKG |
| `PAYMENT_PENDING` | `SOLD` | Thanh toán thành công | BKG ← PAY |
| `HELD` | `SOLD` | Đơn 0 đồng (vé miễn phí) xác nhận không qua thanh toán | BKG |
| `SOLD` | `AVAILABLE` | Hoàn vé, `refund_returns_inventory=true` | BKG ← PAY |
| `SOLD` | `BLOCKED` | Hoàn vé, `refund_returns_inventory=false` (`WITHHELD_AFTER_REFUND`, vé `REVOKED`); hoặc sự cố (`INCIDENT`, vé vẫn hợp lệ đến khi khách được xử lý) | BKG ← PAY / RCV |
| `BLOCKED` | `SOLD` | Sự cố `DISMISSED` và vé của ghế vẫn hợp lệ | BKG ← RCV |
| `BLOCKED` | `MAINTENANCE` | Ghế bị khóa do sự cố được xác định hỏng sau khi khách đã chuyển chỗ | BKG ← RCV |
| `AVAILABLE` | `BLOCKED` / `MAINTENANCE` / `RESERVED` | Khóa, báo bảo trì, để dành | BKG (Organizer/Venue Manager/Operator theo quyền) |
| `BLOCKED` / `MAINTENANCE` / `RESERVED` | `AVAILABLE` | Mở khóa, sửa xong, trả về bán công khai | BKG |
| `RESERVED` | `SOLD` | Phát hành vé mời/vé nội bộ (đơn 0 đồng hoặc đơn của tổ chức) | BKG |
| `AVAILABLE` | `RECOVERY_HOLD` | Phương án phục hồi được duyệt giữ ghế thay thế | BKG ← RCV |
| `RECOVERY_HOLD` | `SOLD` | Khách chấp nhận phương án, ghế gắn vào đơn gốc (hold `RECOVERY → CONVERTED`) | BKG ← RCV |
| `RECOVERY_HOLD` | `AVAILABLE` | Khách từ chối/hết hạn phản hồi/phương án bị thay thế | BKG ← RCV |

Mọi chuyển đổi khác là không hợp lệ (ví dụ `SOLD → HELD`, `MAINTENANCE → SOLD`). Ghế `SOLD` không bao giờ bị chuyển cho khách khác khi chưa có chấp nhận (INV-011).

Ghi chú INV-002 — Ghế và item có tối đa một vé hợp lệ ở mọi lần commit. Khi phát hành xong, `SOLD` ⇒ đúng một vé hợp lệ khớp item. Chiều ngược lại không bắt buộc vì ghế `BLOCKED` do `INCIDENT` có thể còn vé. Sau commit của BKG, TKT nhận `booking.order.paid` qua outbox. Kiểm tra thiếu vé theo [WF15](../07-workflows/wf15-paid-without-ticket.md). DM-OPEN-01 chỉ liên quan thu hồi và cấp lại.
Cột `version` (optimistic lock) tăng sau mỗi lần đổi trạng thái.

### 3.5. Seat Hold (`seat_holds`) — MOD-04

`ACTIVE` → `PAYMENT_PENDING` → `CONVERTED`

- `ACTIVE` → `RELEASED` (khách bỏ ghế) | `EXPIRED` (hết TTL)
- `PAYMENT_PENDING` → `EXPIRED` (thanh toán thất bại/không phản hồi quá grace period) | `ACTIVE` (thanh toán thất bại, còn TTL)
- Loại hold: `CUSTOMER` (mặc định), `RECOVERY` (MOD-12 giữ ghế thay thế — ghế ở trạng thái `RECOVERY_HOLD`), `ALLOCATION` (MOD-15 giữ tạm khi phân bổ lô — ghế ở trạng thái `HELD`).
- Trạng thái ghế đi theo hold: hold `ACTIVE` ⇒ ghế `HELD` (hoặc `RECOVERY_HOLD` với hold `RECOVERY`); hold `PAYMENT_PENDING` ⇒ ghế `PAYMENT_PENDING`.
- Hold `RECOVERY` có thể đi thẳng `ACTIVE → CONVERTED` **không qua thanh toán** khi khách chấp nhận phương án phục hồi (ghế mới gắn vào đơn gốc, chênh lệch giá xử lý qua PAY nếu có).

### 3.6. Order (`orders`) — MOD-04

`PENDING_PAYMENT` → `PAID` → `PARTIALLY_REFUNDED` → `REFUNDED`

- `PENDING_PAYMENT` → `CANCELLED` (khách hủy) | `EXPIRED` (hold hết hạn)
- `PAID` → `REFUNDED` (hoàn toàn bộ).
- **Đơn 0 đồng** (vé miễn phí, vé mời từ ghế `RESERVED`, đơn được giảm toàn bộ) đi `PENDING_PAYMENT → PAID` **không có payment** (`payment_id` null). Không cần payment 0 đồng loại `VOUCHER_ONLY` (D7).

### 3.7. Payment (`payments`) — MOD-08

`PENDING` → `SUCCEEDED` | `FAILED` | `CANCELLED`. Một `payment` có nhiều `payment_attempts`. Mỗi đơn có tối đa **một** payment `SUCCEEDED` (INV-004); đơn tổng 0 đồng có **không** payment nào — không vi phạm INV-004 (D7).

### 3.8. Refund (`refunds`) — MOD-08

`REQUESTED` → `PENDING_APPROVAL` → `APPROVED` → `PROCESSING` → `SUCCEEDED`

- `PENDING_APPROVAL` → `REJECTED`; `PROCESSING` → `FAILED` → (retry) `PROCESSING`.
- Refund tự động theo chính sách (ví dụ hủy sự kiện) có thể đi thẳng `REQUESTED → APPROVED`.

### 3.9. Ticket (`tickets`) — MOD-09

`ISSUED` → `CHECKED_IN`

- `lock_reason` của `LOCKED`: `RESALE`, `TRANSFER` (đang chờ người nhận chấp nhận tặng/chuyển nhượng), `RECOVERY`. Đặc tả v2 gọi `LOCKED` với `TRANSFER`/`RESALE` là "vé đang chuyển nhượng".

- `ISSUED` ↔ `LOCKED` (đang niêm yết bán lại, đang chuyển nhượng/tặng, hoặc chờ phương án phục hồi)
- `ISSUED | LOCKED` → `VOIDED` (bị thay thế do chuyển nhượng, bán lại, phát hành lại — luôn có vé mới thay thế)
- `ISSUED | LOCKED` → `REVOKED` (hoàn tiền, hủy sự kiện, gian lận — không có vé thay thế)

### 3.10. Queue Entry (`queue_entries`) — MOD-05

7 trạng thái: `WAITING`, `ADMITTED`, `SKIPPED`, `USED`, `ABANDONED`, `REJECTED`, `EXPIRED`.

- `WAITING` → `ADMITTED` → `USED`; `WAITING | ADMITTED` → `ABANDONED` | `REJECTED`; `ADMITTED` → `EXPIRED`. (`ADMITTED → ABANDONED/REJECTED` bổ sung theo MOD-05.)
- Bỏ lượt (đặc tả v2, FEAT-WRM-014): `WAITING | ADMITTED → SKIPPED` khi khách vắng mặt lúc đến lượt hoặc không dùng token; `SKIPPED → WAITING` (gọi lại, giữ số thứ tự, tối đa `max_recalls`); `SKIPPED → ABANDONED` (quá hạn gọi lại/khách rời) | `REJECTED` (phòng đóng). `SKIPPED` **không** phải trạng thái kết thúc và vẫn chiếm chỗ của danh tính (BR-WRM-002).
- Thời gian chờ tối đa (FEAT-WRM-018): `WAITING → EXPIRED` khi vượt `max_wait_minutes` (BR-WRM-030).
- Chi tiết điều kiện: [MOD-05 state-machine](../06-modules/05-virtual-waiting-room/state-machine.md). Mang lượt chờ giữa các đợt (OD-WRM-8) và trần số lần gọi lại (OD-WRM-9) còn mở (§6).

### 3.11. Resale Listing (`resale_listings`) — MOD-10

`ACTIVE` → `RESERVED` → `SOLD`; `ACTIVE | RESERVED` → `CANCELLED` | `EXPIRED`; `RESERVED` → `ACTIVE` (người mua không thanh toán). (`RESERVED → CANCELLED/EXPIRED` bổ sung theo MOD-10.)

### 3.12. Incident & Recovery Plan — MOD-12

- Incident: `REPORTED` → `ASSESSING` → `PLANNING` → `RESOLVING` → `RESOLVED` → `CLOSED`; `REPORTED | ASSESSING` → `DISMISSED`; `ASSESSING` → `RESOLVED` (không có booking bị ảnh hưởng); `PLANNING` → `RESOLVED` (suất diễn bị hủy, xử lý chuyển sang quy trình hủy/hoàn tiền hàng loạt). Khi `DISMISSED`, ghế đã khóa `INCIDENT` được hoàn tác `BLOCKED → SOLD` (§3.4).
- Recovery Plan: `DRAFT` → `SIMULATED` → `PENDING_APPROVAL` → `APPROVED` → `EXECUTING` → `COMPLETED`; `PENDING_APPROVAL` → `REJECTED`; `EXECUTING` → `FAILED`; bất kỳ trạng thái chưa thực thi → `SUPERSEDED`. `DRAFT → SIMULATED` ở Phase 4 dùng dry-run nội bộ (hoặc dry-run MOD-15); mô phỏng MOD-19 là tùy chọn, bật ở Phase 5 (D4). `PENDING_APPROVAL → APPROVED/REJECTED` theo kết quả `approval_requests` loại `RECOVERY_PLAN` (bảng `plan_approvals` Deprecated — ADR-014).
- Recovery Offer (gửi từng khách): `OFFERED` → `ACCEPTED` | `DECLINED` | `EXPIRED` (hết hạn → áp dụng hành động mặc định đã duyệt, mặc định là hoàn tiền).

### 3.13. Simulation Run — MOD-19 / MOD-13

`CREATED` → `RUNNING` ↔ `PAUSED` → `COMPLETED`; `CREATED | RUNNING | PAUSED` → `CANCELLED`; `RUNNING | PAUSED` → `FAILED`. (`CREATED → CANCELLED` bổ sung 20/12/2026 theo đề xuất của tài liệu TWN/LAB — tài liệu module hiện mô tả cách xử lý tạm, cần đồng bộ khi triển khai.)

### 3.14. Approval Request (`approval_requests`) — MOD-01

`PENDING` → `APPROVED` | `REJECTED` | `CANCELLED` | `EXPIRED`. Chính sách hai cấp giữ `PENDING` và tăng `current_level` 1 → 2 sau bước cấp 1. Người duyệt mọi cấp ≠ người yêu cầu, hai cấp là hai người khác nhau (SoD cho mọi loại đối tượng, D9). Loại đối tượng (subject type) trong registry: `ORGANIZATION_VERIFICATION`, `EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET`, `SEAT_MAP_CHANGE`, `PRICE_TABLE`, `PRICING_POLICY`, `REFUND`, `REFUND_BATCH`, `SETTLEMENT`, `RECOVERY_PLAN`, `CHECKIN_EXCEPTION`, `RESALE_DISPUTE_REFUND`, `RECOMMENDATION_PRESET`, `ML_MODEL_VERSION`, `LAB_RUN`, `TWIN_CONFIG_PROMOTION`, `TTM_COMPENSATION`, `INVITATION_ISSUANCE`, `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE` (D9; 21 loại, danh sách gốc ở BR-ACC-052). Đối tượng của module khác chuyển trạng thái khi nhận `identity.approval.approved/rejected`. Chi tiết: [MOD-01 state-machine §9](../06-modules/01-account-identity/state-machine.md).

### 3.15. State machine nội bộ module (tham chiếu)

Các vòng đời dưới đây do module sở hữu định nghĩa, không chia sẻ trạng thái với module khác; domain model chỉ tham chiếu (nguồn chi tiết: `state-machine.md` của module).

| Module | Aggregate / bảng | Nguồn |
|---|---|---|
| ACC | User (thêm `PENDING_DELETION → DELETED`), Session, Organization, Organization Member (`SUSPENDED`), Invitation, Role Assignment Request, Ownership Transfer, Account Violation, Account Closure Request | [MOD-01](../06-modules/01-account-identity/state-machine.md) |
| EVT | Sales Phase, Cancellation Request, Promotion, Invitation, Sale Subscription, Venue Schedule | [MOD-02](../06-modules/02-event-management/state-machine.md) |
| MAP | Seat Map Change Request (`PENDING_APPROVAL → APPROVED → APPLIED`, `REJECTED`, `CANCELLED`) | [MOD-03](../06-modules/03-seat-map-engine/state-machine.md) |
| BKG | Order Item, Order Anomaly | [MOD-04](../06-modules/04-booking-engine/state-machine.md) |
| SSA, GSO | Allocation Request (`SUGGESTED/PARTIAL → STALE`), Allocation Suspension; Allocation Batch (kết thúc `FINALIZED`), Batch Item, Objective Profile | [MOD-06](../06-modules/06-smart-seat-allocation/state-machine.md), [MOD-15](../06-modules/15-global-seat-optimization/state-machine.md) |
| PRC | Price Table, Price Lock, Voucher Redemption, Pricing Policy (`DRAFT → PENDING_APPROVAL → APPROVED → ACTIVE → SUPERSEDED/RETIRED`, `DISCARDED`), Price Adjustment | [MOD-07](../06-modules/07-dynamic-pricing/state-machine.md) |
| PAY | Refund Batch, Escrow, Reconciliation Run/Item, Settlement, Wallet, Wallet Hold, Orphan Payment | [MOD-08](../06-modules/08-wallet-payment/state-machine.md) |
| TKT | Ticket Transfer, Check-in Exception, Gate Dispatch, Scan Anomaly, Support Case, Signing Key, Staff Assignment | [MOD-09](../06-modules/09-ticket-checkin/state-machine.md) |
| RSL | Resale Transaction, Dispute, Risk Case | [MOD-10](../06-modules/10-resale-marketplace/state-machine.md) |
| AIM | ML Dataset, Model Version, Anomaly Alert, Report Run/Export | [MOD-11](../06-modules/11-ai-machine-learning/state-machine.md) |
| OPS | Job, Notification Delivery, Template Version, Maintenance Window, Recovery Run | [MOD-14](../06-modules/14-infrastructure-devops/state-machine.md) |
| FAE | Access Policy, Lottery Draw, Draw Entry, Quota Bucket, Purchase Limit Policy, Purchase Entitlement, Access Position, Risk Assessment, Access Restriction, Access Appeal, Risk Rule Set | [MOD-16](../06-modules/16-fair-access-engine/state-machine.md) |
| FRG | Fragmentation Snapshot, Fragmentation Recommendation, Fragmentation Alert (`OPEN → ACKNOWLEDGED → RESOLVED`, `EXPIRED`) | [MOD-17](../06-modules/17-predictive-seat-fragmentation/state-machine.md) |
| REC | Recommendation Session, Weight Preset | [MOD-18](../06-modules/18-explainable-recommendation/state-machine.md) |
| TWN | Scenario, Config Promotion (`PENDING_APPROVAL → APPROVED → APPLIED`, `APPLY_FAILED`, `REJECTED`, `CANCELLED`, `EXPIRED`) | [MOD-19](../06-modules/19-event-digital-twin/state-machine.md) |
| TTM | Replay Session, State Snapshot, Compensation, Investigation (`OPEN → CONCLUDED → CLOSED`, `CANCELLED`), Consistency Check | [MOD-20](../06-modules/20-transaction-time-machine/state-machine.md) |

## 4. Quan hệ cốt lõi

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
    SEAT_HOLDS ||--o{ SEAT_HOLD_ITEMS : includes
    PERFORMANCE_SEATS ||--o{ SEAT_HOLD_ITEMS : held_in
    USERS ||--o{ ORDERS : places
    ORDERS ||--o{ ORDER_ITEMS : contains
    ORDERS ||--o{ PAYMENTS : paid_by
    ORDER_ITEMS ||--o| TICKETS : issues
    TICKETS ||--o{ CHECKINS : checked_by
    TICKETS ||--o{ TICKET_OWNERSHIPS : owned_through
```

## 5. Chính sách cấu hình mặc định (Configurable Policy)

| Policy | Mặc định | Phạm vi cấu hình | Nguồn |
|---|---|---|---|
| `hold.ttl_seconds` | 300 | Event policy | Master prompt (5 phút) |
| `order.max_tickets` | 6 | Event policy | Master prompt |
| `hold.max_active_per_user_per_performance` | 1 | Event policy | Đề xuất |
| `payment.grace_seconds` | 120 | Platform | Đề xuất — xem quyết định mở |
| `queue.admission_token_ttl_seconds` | 600 | Queue room | Đề xuất |
| `refund.approval_threshold_vnd` | Cấu hình theo tổ chức | Organization | Đề xuất |
| `recovery.compensation_approval_threshold_vnd` | = `refund.approval_threshold_vnd` | Event / Organization | Đề xuất (MOD-12) |
| `resale.platform_max_price_ratio` | 1.20 | Platform (Super Admin) | MOD-10 BR-RSL-005 |
| `recovery.offer_response_hours` | 24 (≥ 2h trước giờ diễn) | Event | Đề xuất |
| `resale.max_price_ratio` | 1.10 × giá gốc | Event | Đề xuất |

Bổ sung từ tài liệu module theo đặc tả v2 — chỉ các chính sách **có tác động xuyên module** (chính sách nội bộ một module xem `business-rules.md` của module đó):

| Policy | Mặc định | Phạm vi cấu hình | Module sở hữu → module chịu tác động | Nguồn |
|---|---|---|---|---|
| `transfer.enabled` | `true` | Event | RSL (`TransferPolicyService`) → TKT dùng cùng interface từ Phase 2 (D5) | BR-RSL-036 |
| `transfer.max_count` / `transfer.platform_max_count` | 2 / 3 (số lần đổi chủ của chuỗi vé, gồm bán lại, chuyển nhượng, tặng) | Event / Platform (Super Admin) | RSL → TKT | BR-RSL-037 |
| `transfer.cutoff_hours` | 24 | Event | RSL → TKT | BR-RSL-038 |
| `ticket.transfer_accept_hours` | 24 (không muộn hơn hạn chót chuyển nhượng) | Event | TKT → PAY (phí chuyển nhượng giữ bằng `wallet_holds` khi gửi, thu khi người nhận chấp nhận, nhả khi từ chối/hết hạn — D6) | BR-TKT-033 |
| `queue.require_login_to_join` | `false` (guest được xếp hàng; claim token luôn cần đăng nhập) | Queue room | WRM → ACC (bão đăng nhập lúc mở bán) | BR-WRM-022 |
| `queue.release_on_order_paid` | `true` (đơn `PAID` thu hồi token, trả suất đồng thời) | Queue room | WRM ← BKG (`booking.order.paid`) | BR-WRM-032 |
| `refund.customer_cutoff_hours` | 48 (khách tự yêu cầu hoàn trước giờ diễn) | Event | PAY ← EVT (`event_policies`) | BR-PAY-017 |
| `settlement.delay_hours` | 72 sau khi suất `COMPLETED` | Platform | PAY ← EVT (quyết toán qua phê duyệt `SETTLEMENT`) | BR-PAY-013 |
| `pricing.policy_two_step_increase_bp` | 2.000 (trần tăng giá vượt ngưỡng → thêm bước duyệt Admin) | Platform | PRC → ACC (approval policy `PRICING_POLICY`) | BR-PRC-034, BR-ACC-054 |
| `recovery.paid_no_ticket.resolution_minutes` | 30 | Platform | RCV → Operator (cảnh báo; không chi, không lùi hạn PAY — hạn bồi hoàn duy nhất là `payment.orphan_resolution_minutes` theo BR-PAY-036) | BR-RCV-036, BR-PAY-036 |
| `recovery.compensation_cap_per_ticket_vnd` | 100% giá đã trả của vé | Event (biên nền tảng) | RCV → PAY (bồi hoàn vượt ngưỡng cần 2 cấp duyệt) | BR-RCV-042 |
| Approval policy theo loại đối tượng (`level_count`, `two_level_threshold_vnd`, `ttl_hours` = 72) | Theo bảng mặc định BR-ACC-054 | Platform (Super Admin) | ACC → mọi module gửi phê duyệt | BR-ACC-054, BR-ACC-055 |

## 6. Quyết định còn mở liên quan domain

- Grace period khi thanh toán sát hạn hold (đề xuất 120 giây, hold chuyển `PAYMENT_PENDING` không bị expire job thu hồi).
- Hoàn vé có trả ghế về `AVAILABLE` để bán lại hay không — theo `event_policies.refund_returns_inventory` (giá trị mặc định chưa chốt; nếu `false` thì ghế chuyển `BLOCKED/WITHHELD_AFTER_REFUND`).
- ~~State machine của Replay Session, State Snapshot, Compensation chưa có~~ — **đã có** tại [MOD-20 state-machine](../06-modules/20-transaction-time-machine/state-machine.md), tham chiếu ở §3.15.
- ~~Chưa có module sở hữu dịch vụ Notification~~ — **đã chốt** theo đặc tả v2: Notification Center thuộc MOD-14 OPS, template do module nghiệp vụ cung cấp, tùy chọn nhận thông báo thuộc MOD-01 ([spec-v2-mapping.md §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)).
- Vé đang chờ duyệt hoàn tiền giữ trạng thái `ISSUED` (không dùng `LOCKED`, vốn chỉ dành cho bán lại, chuyển nhượng và phục hồi).
- Lưu `performance_seats` hay sinh lười (lazy) khi mở bán — đề xuất sinh trước (pre-materialize) khi performance chuyển `ON_SALE`.

**Chờ Product Owner/người dùng quyết định (D17 — không tự chốt trong tài liệu):**

| ID | Câu hỏi | Module liên quan |
|---|---|---|
| DM-OPEN-01 | Cơ chế bảo đảm INV-002 khi TKT thu hồi/phát hành lại vé (§7 "Mâu thuẫn còn mở") | TKT, BKG |
| DM-OPEN-02 | Thứ tự thu hồi vé ↔ trả ghế khi hoàn tiền (D8 — đã chốt 21/12/2026, phương án A) | TKT, BKG, PAY |
| OD-WRM-8 | Mang lượt chờ (vị trí hàng đợi) giữa các đợt mở bán hay không | WRM, EVT |
| OD-WRM-9 | Trần số lần gọi lại sau khi bỏ lượt (`queue.max_recalls`, đề xuất 1) | WRM |
| DM-OPEN-05 | MOD-12 tính lại phương án **trong giới hạn đã duyệt** có cần phê duyệt lại không (ảnh hưởng SOD-02) | RCV, ACC |
| DM-OPEN-06 | Đăng nhập Google dùng IdP thật hay IdP mô phỏng (`external_identities`) | ACC |
| DM-OPEN-07 | Nguồn GeoIP cho `login_history.country_code` và tín hiệu rủi ro | ACC, FAE |
| DM-OPEN-08 | Reverse proxy: Caddy hay Nginx (đã đóng 21/12/2026 theo ADR-022: nginx của frontend) | OPS |

## 7. Bổ sung từ tài liệu module (20/12/2026)

**Bảng vòng 1 ở mục này đã được thay thế (superseded)** bởi `data-model.md` của 20 module sau đợt đồng bộ đặc tả v2: mọi bảng đề xuất ở vòng 1 (`refund_items`, `reconciliation_items`, `fee_policies`, `ticket_signing_keys`, `processed_events`, `fragmentation_recommendations`, `fragmentation_policies`, `recommendation_settings`, `allocation_policies`, `allocation_suspensions`, `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits`) đã nằm trong §2; các cột đề xuất đã có trong module sở hữu (`orders.fee_amount`, `fee_policy_version` và `seat_holds.quota_bucket_id`, `quota_quantity` ở MOD-04; `tickets.lock_reason`, `lock_ref`, `resale_transaction_id` ở MOD-09 — `replaces_ticket_id` đóng vai trò `origin_ticket_id`); các state machine liệt kê ở §3.15; `identity.user.deleted` là event chuẩn của ACC. Danh mục bảng/cột hiện hành: [data-dictionary.md](../09-database/data-dictionary.md).

Các điểm từ vòng 1 **chưa đóng**:

| Nội dung | Trạng thái |
|---|---|
| `order_items` dùng `unit_price`, `discount_amount`, `fee_amount`, `final_amount` (MOD-04) trong khi vòng 1 đề xuất `list_price`, `paid_amount` (PRC) | Giữ tên của MOD-04 (owner); PRC ánh xạ — [data-dictionary §5.2 DD-01](../09-database/data-dictionary.md#52-xung-đột-tên--định-nghĩa-giữa-các-nguồn) |
| `payments` tham chiếu ngoài `order_id` cho bán lại | MOD-08 giữ `purpose` ∈ {`ORDER`, `TOPUP`}; tiền bán lại đi qua `wallet_holds` (`purpose = RESALE`). INV-004 cho giao dịch bán lại cần MOD-08/MOD-10 xác nhận |
| `allocation_requests`/`allocation_results` phân biệt bên gửi theo `source` | Chỉ adapter SSA ghi qua AllocationHistoryPort (DD-06) |

### 7.1. Quyết định đồng bộ vòng 2 được áp dụng tại file này

Các mã D1–D20 là quyết định của đợt đồng bộ tài liệu module theo đặc tả v2 (20/12/2026); file này áp dụng các mục sau:

| Mã | Nội dung | Mục |
|---|---|---|
| D3 | `map_seats.view_restriction` là thuộc tính (MOD-03); `performance_seats.view_restricted` là bản chụp boolean khi sinh tồn kho; không phải trạng thái ghế | §2, §3.4 |
| D4 | Trước Phase 5, dry-run phương án phục hồi dùng dry-run nội bộ/MOD-15; MOD-19 và chiến lược Weighted Lottery/Hybrid của MOD-16 bật ở Phase 5 | §3.12 |
| D5, D6 | Chính sách chuyển nhượng thuộc MOD-10 (`transfer.*`); phí chuyển nhượng giữ bằng `wallet_holds` | §5 |
| D7 | Đơn 0 đồng `PENDING_PAYMENT → PAID` không có payment; INV-004 không bị vi phạm | §3.6, §3.7 |
| D9, D10 | Registry loại đối tượng phê duyệt; module chỉ giữ `approval_request_id`; `plan_approvals` Deprecated | §2.1, §3.14 |
| D12 | `audit_logs.correlation_id` | §2 |
| D13 | Gắn lại sơ đồ khi đang bán chỉ với yêu cầu đổi sơ đồ đã duyệt | §3.2 |
| D16 | `OBSTRUCTED` (→ thuộc tính), `RECOVERY_RESERVED` (→ trạng thái `RECOVERY_HOLD`) không còn là lý do khóa | §3.4 |
| D17 | Danh sách câu hỏi chờ Product Owner | §6 |
| D18 | Bộ đếm voucher ở `pricing_usage_counters` (PRC); `promotions`/`vouchers` (EVT) chỉ là cấu hình | §2 |
| D20 | `APPROVED → DRAFT` và `SALES_CLOSED → ON_SALE` cho Event | §3.1 |

### 7.2. Lệch tên còn phát hiện khi đồng bộ (cần module sửa)

| Nội dung | Nguồn | Đề xuất |
|---|---|---|

### Mâu thuẫn còn mở

| ID | Nội dung | Phương án |
|---|---|---|
| DM-OPEN-01 | Đảm bảo INV-002 khi TKT thu hồi/phát hành lại vé | (a) Outbox + job đối soát, nhất quán sau vài giây — đề xuất của 07-workflows và §3.4; (b) TKT gọi port của BKG trong **cùng transaction** — đề xuất của MOD-09. Chốt tại [consistency-strategy.md](consistency-strategy.md) sau PoC-01/02 |
| DM-OPEN-02 | Thời điểm thu hồi vé khi hoàn tiền | MOD-09 thu hồi khi refund `APPROVED`; MOD-04 trả ghế khi `payment.refund.succeeded` — **Đã chốt 21/12/2026, phương án a (D8):** thu hồi vé trước, PAY chỉ chi khi có bằng chứng thu hồi từng item, BKG chỉ trả ghế sau `payment.refund.succeeded` (BR-BKG-029); trong khoảng giữa ghế vẫn `SOLD` và bị giữ ngoài bán, reconciler loại trừ ghế có refund `APPROVED`/`PROCESSING`; chi lỗi thì giữ tồn, chuyển Accountant đối soát ([WF16](../07-workflows/wf16-order-cancellation-refund.md)). Ghế về `AVAILABLE` hay `BLOCKED` vẫn theo `refund_returns_inventory` của sự kiện |
| DM-OPEN-03 | Staff, Accountant, Venue Manager, Super Admin là P1+ trong mindmap gốc (đánh số cũ) nhưng luồng bán vé Phase 2 cần check-in, duyệt hoàn tiền (SOD-01), thiết kế sơ đồ, two-person rule (SOD-04) | Đề xuất: có STAFF, ACCOUNTANT, VENUE_MANAGER từ Phase 1–2 (đặc tả v2 cho Venue Manager thiết kế sơ đồ ở Phase 1); tạo 2 Super Admin bằng seed |
| DM-OPEN-04 | ~~PRC/FRG ưu tiên muộn nhưng MVP cần bảng giá tĩnh + hàm tính ghế lẻ~~ | **Đã chốt** theo 5 phase: lát cắt tối thiểu tại [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2) |

### Kiểm tra khi vượt ranh giới module

- Một dòng hold theo khu có quantity n. Khi mua, n khóa PRC và n item BKG. Mỗi item có lịch sử vé riêng, tối đa một vé hiệu lực. Soát vào cửa theo vé, không theo mã khu. Không tạo physical seat giả. Với vé RESERVED nội bộ xem BR-BKG-041.
- Với thu muộn ngoài grace, trạng thái EXPIRED không được hồi sinh bằng replay. Hoàn khoản thu thừa không thu hồi vé đã mua đúng. Với đơn PAID hợp lệ thiếu vé, xem [WF15](../07-workflows/wf15-paid-without-ticket.md).
- DM-OPEN-02 đã chốt 21/12/2026, phương án A. Theo [WF16](../07-workflows/wf16-order-cancellation-refund.md), sau thu hồi và trước khi chi thành công, tồn bị giữ ngoài bán. Reconciler phải nhận biết trạng thái hoàn đang xử lý, không phát bù vé vừa thu hồi.

### Quyền quyết định theo aggregate (Phase 3, 21/12/2026)

Ai sở hữu dữ liệu ghế, ai được đổi trạng thái ghế, ai tạo đơn, xác nhận thanh toán, phát vé, quyết định hoàn tiền, định giá và expire hold: bảng tại [module-dependencies §7](../06-modules/module-dependencies.md). Bảng đó lấy tên bảng và trạng thái từ file này, không định nghĩa thêm.

# 04 · Quyền, phạm vi và chủ sở hữu dữ liệu

[Tổng quan](00-AUDIT-SUMMARY.md) · [Kiểm soát và kiểm thử](12-SECURITY-QUALITY-OPERATIONS.md)

**Kết luận cho nhóm triển khai.** 473 mã, 465 còn dùng. Tách tám mã PRC Deprecated trước khi sinh test. Đối chiếu từng ô theo ID và thứ tự R01–R10 cho 20 module với [ma trận tổng hợp §3](../../05-roles-permissions/permission-matrix.md) cho 4.730 ô khớp. Đây là độ nhất quán của đặc tả. Bốn chính sách duyệt vẫn chưa dùng được với tài khoản đơn vai trò.

## Actor Matrix

Theo [role-overview §1–2](../../05-roles-permissions/role-overview.md), [organization-access §6](../../05-roles-permissions/organization-access.md) và [phạm vi thanh toán BR-PAY-029](../../06-modules/08-wallet-payment/business-rules.md). Các tác nhân kỹ thuật được nhóm theo biên tin cậy.

Actor tham chiếu | Mã và vai trò | Phạm vi và trách nhiệm
---|---|---
Guest | G 01 GUEST | Công khai, tìm kiếm
Customer | CU 02 CUSTOMER | Dữ liệu cá nhân, đơn và vé của mình
Organizer, Event Manager | OR 03 ORGANIZER | Tổ chức, quản lý sự kiện và nhân sự giới hạn
Venue Manager | VM 04 VENUE_MANAGER | Tổ chức, venue, có thể giới hạn sơ đồ
Organizer Staff, Check-in Staff | ST 05 STAFF | Chỉ chức năng hiện trường được giao theo sự kiện, suất, cổng. Không mặc nhiên quản trị tổ chức
Finance Staff | AC 06 ACCOUNTANT | Tổ chức hoặc platform, đối soát và duyệt hoàn
Vận hành | OP 07 OPERATOR | Platform, điều phối sự cố
Phân tích | AN 08 ANALYST | Tổ chức hoặc platform, dữ liệu giảm định danh
Administrator | AD 09 ADMIN | Kiểm duyệt và hỗ trợ
Super Administrator | SA 10 SUPER_ADMIN | Cấu hình, không kế thừa AD
Support Staff | ST, OP, AD theo PERM-TKT-028..030 | Phân biệt đọc, xử lý và phân công case
System Worker | Job hết hold, outbox, consumer, replay, simulator | Không phải role người dùng. Tôn trọng ownership, idempotency và cách ly sim/lab
External Service | Provider thanh toán và kênh gửi mô phỏng | Callback có xác minh, không có quyền nhân viên
Hạ tầng | developer, infra-admin, on-call, ci-bot | Ngoài RBAC ứng dụng, xem MOD-14

## Kiểm soát tại backend

Sáu portal chỉ điều hướng. Một user có thể thuộc nhiều tổ chức, giữ nhiều assignment và dùng CU ngầm. Mỗi quyết định phải tìm assignment còn hạn **đồng thời** khớp action và scope tài nguyên thực, rồi xét trạng thái, SoD, invariant và audit. Ví dụ OR tại A và ST tại B không cho phép sửa giá B dù chọn B trên UI. Thử URL trực tiếp ngoài scope (404), user đúng scope thiếu quyền (403), đúng quyền nhưng sai cổng, dữ liệu cá nhân bị che và export sau khi thu hồi. [Access control dòng 187–191](../../05-roles-permissions/access-control.md) dự kiến vô hiệu cache qua sự kiện, tối đa 60 giây nếu trễ, đề xuất đọc DB cho tài chính và duyệt. Mất assignment không mặc nhiên kết thúc phiên. [authenticate](../../../Backend/src/modules/identity/application/use-cases/authentication.ts) kiểm tra phiên và version, chưa chứng minh có guard theo tổ chức.

OR gán quyền tổ chức (ACC-021), SA quản lý platform (022), đặc quyền cần SA khác (023–024). OR và VM sửa draft theo revision (MAP-003), OR sửa giá (PRC-003), thay đổi sau mở bán phải đi đúng luồng. OR, AC, OP, AN, AD có khả năng export theo AIM-024 trong điều kiện riêng, SA bị từ chối. Dữ liệu cá nhân xem theo Own hoặc quyền hỗ trợ có điều kiện, không suy quyền xem PII gốc từ export. Phân biệt tạo yêu cầu hoàn PAY-009 với duyệt PAY-010. Không suy quyền DELETE từ quyền sửa hoặc hủy.

## Approval Matrix

Từ [registry §7](../../05-roles-permissions/role-overview.md) đối chiếu BR-ACC-052..055. Mỗi bước cần ACC-052 và điều kiện riêng, khác người gửi và khác người duyệt cấp trước. Giữ một dòng cho mỗi loại, loại cảnh báo MT-12 lặp.

| `subject_type` | Module | Người yêu cầu (PERM) | Người duyệt mặc định (BR-ACC-054, đề xuất) | Permission đủ tư cách duyệt | `high_risk` |
|---|---|---|---|---|---|
| `ORGANIZATION_VERIFICATION` | MOD-01 | Customer đăng ký tổ chức (PERM-ACC-013) | 1 cấp: Admin/Super Admin | PERM-ACC-016 | Không |
| `ROLE_ASSIGNMENT` | MOD-01 | Super Admin (PERM-ACC-023) | 1 cấp: Super Admin khác, step-up (SOD-04) | PERM-ACC-024 | Không |
| `ROLE_PERMISSION_CHANGE` | MOD-01 | Super Admin (PERM-ACC-032) | 1 cấp: Super Admin khác, step-up | PERM-ACC-052 | Không |
| `EVENT_REVIEW` | MOD-02 | Organizer (PERM-EVT-005) | 1 cấp: Admin không thuộc tổ chức (SOD-03) | PERM-EVT-006 | Không |
| `EVENT_CANCELLATION` | MOD-02 | Organizer/Admin/Super Admin (PERM-EVT-009) | 1 cấp: Admin/Super Admin không thuộc tổ chức | PERM-EVT-010 | Không |
| `PROMOTION_BUDGET` | MOD-02 | Organizer gửi kích hoạt khuyến mãi ngân sách lớn (PERM-EVT-035, BR-EVT-059) | 1 cấp: Accountant của tổ chức (Conditional) | PERM-EVT-036 | Không |
| `SEAT_MAP_CHANGE` | MOD-03 | Organizer, Venue Manager, Operator (PERM-MAP-015) | 2 cấp: Organizer của sự kiện → Operator đánh giá tác động phục hồi | PERM-ACC-052 (MOD-03 không có PERM duyệt riêng) | **Có** |
| `INVITATION_ISSUANCE` | MOD-04 | Organizer phát hành vé mời vượt ngưỡng (PERM-BKG-019) | Theo module sở hữu | PERM-ACC-052 | Không |
| `PRICE_TABLE` | MOD-07 | Organizer (PERM-PRC-004) | 1 cấp: Organizer khác người tạo | PERM-PRC-005 (chỉ ACCOUNTANT — MT-19) | Không |
| `PRICING_POLICY` | MOD-07 | Organizer (PERM-PRC-022) | 1 cấp Organizer khác; + cấp 2 Admin khi trần > 2000 bp | PERM-PRC-023 (ACCOUNTANT, ADMIN — MT-19) | Không |
| `REFUND` | MOD-08 | Organizer, Accountant, Operator, Admin (PERM-PAY-009) | Theo module: Accountant theo hạn mức (SOD-01) | PERM-PAY-010 | Không |
| `REFUND_BATCH` | MOD-08 | Operator/Accountant (PERM-PAY-013), RCV (PERM-RCV-030) | 2 cấp: Organizer → Accountant | PERM-PAY-014 (chỉ ACCOUNTANT — MT-19) | **Có** |
| `SETTLEMENT` | MOD-08 | Accountant (PERM-PAY-030) | 2 cấp: Accountant → Admin | PERM-PAY-032 (chỉ ACCOUNTANT — MT-19) | **Có** |
| `CHECKIN_EXCEPTION` | MOD-09 | Staff (PERM-TKT-023) | Theo module: Organizer hoặc Operator | PERM-TKT-024 | Không |
| `RESALE_DISPUTE_REFUND` | MOD-10 | Admin quyết định tranh chấp (PERM-RSL-016) | Theo module: Accountant ≠ người quyết định | PERM-RSL-017 | Không |
| `ML_MODEL_VERSION` | MOD-11 | Analyst đề xuất promotion (PERM-AIM-006) | Theo module: Admin (Super Admin qua break-glass) | PERM-AIM-007 | Không |
| `RECOVERY_PLAN` | MOD-12 | Operator (PERM-RCV-008) | 1 cấp Organizer; 2 cấp (+ Accountant) khi chi phí bồi hoàn/nâng hạng ≥ ngưỡng (SOD-02) | PERM-RCV-010, PERM-RCV-011 | Theo ngưỡng |
| `LAB_RUN` | MOD-13 | Operator/Super Admin chạy run phá hủy (PERM-LAB-007) | Theo module: Super Admin khác (LAB-C4) | PERM-LAB-008 | Không |
| `RECOMMENDATION_PRESET` | MOD-18 | Analyst (PERM-REC-008/009) | Theo module: Organizer (tổ chức) hoặc Super Admin (nền tảng) | PERM-REC-009 | Không |
| `TWIN_CONFIG_PROMOTION` | MOD-19 | Organizer, Operator (PERM-TWN-014) | Theo module: người khác người tạo, quyền duyệt định nghĩa ở MOD-01 | PERM-ACC-052 | Không |
| `TTM_COMPENSATION` | MOD-20 | Operator, Accountant (PERM-TTM-012) | Theo module: Accountant khác / Admin / Super Admin (SOD-06) | PERM-TTM-013 | Không |

## Phát hiện

<a id="vt-audit-041"></a>

### VT-AUDIT-041 — Bốn chính sách mẫu giao bước duyệt cho role không đủ quyền

- Severity: P1
- Category: Phân quyền và nghiệp vụ
- Status: OPEN · NEEDS CLARIFICATION
- Affected Modules: MOD-01, 07, 08
- Source Files: [BR-ACC-054](../../06-modules/01-account-identity/business-rules.md), [PRC](../../06-modules/07-dynamic-pricing/roles-permissions.md), [PAY](../../06-modules/08-wallet-payment/roles-permissions.md), ma trận tổng hợp §4 MT-19.
- Evidence: PRICE_TABLE và PRICING_POLICY chọn OR cấp 1, PRC-005/023 cần AC ở bước đó. REFUND_BATCH chọn OR cấp 1, SETTLEMENT chọn AD cấp 2, PAY-014/032 chỉ cấp AC.
- Current Behavior: Nếu áp policy mẫu, người chỉ có role được chỉ định không đủ điều kiện.
- Expected Behavior: Mỗi bước có ứng viên hợp lệ trong scope mà vẫn tách nhiệm vụ.
- Root Cause: Policy đề xuất và bảng đủ tư cách chưa đồng bộ.
- Business Impact: Có thể kẹt phát hành giá, hoàn hàng loạt và quyết toán.
- Technical Impact: Lọc đồng thời policy và permission loại ứng viên.
- Failure Scenario: OR nhận bước hoàn lô rồi không thể ra quyết định dù có ACC-052.
- Recommended Solution: PO chốt role từng bước. Ví dụ trước “PRICE_TABLE → OR khác”, sau đề xuất “AC trong scope khác người gửi”. Duy trì hai cấp độc lập cho batch và settlement.
- Alternative Solution: Tách permission theo cấp nếu bắt buộc OR hoặc AD tham gia.
- Trade-offs: Đổi policy ít mở rộng quyền nhưng cần đủ nhân sự. Tách quyền tăng số test.
- Estimated Effort: M
- Dependencies: Chủ nghiệp vụ tài chính và Identity, SoD.
- Acceptance Criteria: Cả bốn policy qua test đúng role từng bước, từ chối chéo tổ chức, tự duyệt, lặp người và bỏ cấp. Kiểm tra cả hai nhánh ngưỡng PRC.
- Confidence Level: Cao với mâu thuẫn, lựa chọn role còn mở.

<a id="vt-audit-042"></a>

### VT-AUDIT-042 — Số quyền và trạng thái MT-12 chưa khớp nguồn

- Severity: P3
- Category: Đồng bộ registry
- Status: OPEN
- Affected Modules: MOD-01, 02, API toàn hệ thống
- Source Files: [Authorization phần mở đầu và bảng 20 module](../../10-api/authorization.md), [BR-ACC-052](../../06-modules/01-account-identity/business-rules.md), [role-overview dòng 179, 195–197](../../05-roles-permissions/role-overview.md), [access-control dòng 209](../../05-roles-permissions/access-control.md), [MT-12 §4](../../05-roles-permissions/permission-matrix.md).
- Evidence: PROMOTION_BUDGET hiện diện trong D9 và xuất hiện hai lần tại §7. Tổng 20 cột của Authorization bằng 473, khớp cả 473 định nghĩa tại module. Dòng tổng và lời dẫn ghi 523, lệch 50.
- Current Behavior: Một dòng vẫn ghi chưa đăng ký.
- Expected Behavior: Một định nghĩa và trạng thái khớp registry.
- Root Cause: Chú thích cũ còn sót sau cập nhật.
- Business Impact: Reviewer có thể chặn nhầm luồng.
- Technical Impact: Sinh cấu hình từ bảng có thể trùng khóa.
- Failure Scenario: Người đọc loại bỏ bước duyệt vì nghĩ thiếu subject.
- Recommended Solution: Trước “chưa đăng ký”, sau “đã đăng ký BR-ACC-052, duyệt theo EVT-036”. Gộp hai dòng. Đổi “523” thành “473 mã, 465 còn hiệu lực” ở cả hai vị trí.
- Alternative Solution: Chỉ dẫn chiếu D9.
- Trade-offs: Dẫn chiếu giảm lặp nhưng cần mở thêm file.
- Estimated Effort: S
- Dependencies: Registry D9.
- Acceptance Criteria: Một dòng trong §7, không còn cảnh báo mở sai trong ba file 05. Tổng API bằng tổng chi tiết 473, seed loại 8 mã cũ.
- Confidence Level: Cao.

## Module-Role Matrix

Số mã còn dùng có ô khác Deny hoặc Deny¹. Có điều kiện vẫn tính một lần. Nhấp tên module để xem chú thích tại nguồn.

| Module | Mã | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| [01-account-identity](../../06-modules/01-account-identity/roles-permissions.md) | 56 | 6 | 20 | 36 | 26 | 22 | 27 | 30 | 23 | 39 | 46 |
| [02-event-management](../../06-modules/02-event-management/roles-permissions.md) | 37 | 1 | 4 | 29 | 12 | 6 | 12 | 12 | 11 | 15 | 15 |
| [03-seat-map-engine](../../06-modules/03-seat-map-engine/roles-permissions.md) | 16 | 1 | 1 | 15 | 15 | 2 | 1 | 9 | 4 | 5 | 6 |
| [04-booking-engine](../../06-modules/04-booking-engine/roles-permissions.md) | 21 | 1 | 7 | 8 | 5 | 1 | 4 | 10 | 2 | 3 | 6 |
| [05-virtual-waiting-room](../../06-modules/05-virtual-waiting-room/roles-permissions.md) | 13 | 4 | 5 | 5 | 0 | 0 | 0 | 7 | 1 | 3 | 4 |
| [06-smart-seat-allocation](../../06-modules/06-smart-seat-allocation/roles-permissions.md) | 10 | 0 | 3 | 6 | 1 | 0 | 0 | 5 | 4 | 3 | 7 |
| [07-dynamic-pricing](../../06-modules/07-dynamic-pricing/roles-permissions.md) | 22 | 2 | 5 | 17 | 2 | 3 | 10 | 8 | 8 | 8 | 9 |
| [08-wallet-payment](../../06-modules/08-wallet-payment/roles-permissions.md) | 35 | 0 | 6 | 9 | 0 | 0 | 26 | 11 | 1 | 6 | 3 |
| [09-ticket-checkin](../../06-modules/09-ticket-checkin/roles-permissions.md) | 32 | 0 | 10 | 12 | 3 | 9 | 3 | 15 | 3 | 11 | 3 |
| [10-resale-marketplace](../../06-modules/10-resale-marketplace/roles-permissions.md) | 23 | 1 | 11 | 4 | 1 | 1 | 7 | 6 | 2 | 9 | 12 |
| [11-ai-machine-learning](../../06-modules/11-ai-machine-learning/roles-permissions.md) | 25 | 2 | 3 | 10 | 2 | 2 | 7 | 13 | 18 | 16 | 13 |
| [12-adaptive-recovery](../../06-modules/12-adaptive-recovery/roles-permissions.md) | 32 | 0 | 3 | 14 | 7 | 3 | 8 | 26 | 2 | 7 | 8 |
| [13-performance-laboratory](../../06-modules/13-performance-laboratory/roles-permissions.md) | 15 | 0 | 0 | 0 | 0 | 0 | 0 | 12 | 11 | 3 | 14 |
| [14-infrastructure-devops](../../06-modules/14-infrastructure-devops/roles-permissions.md) | 14 | 0 | 2 | 2 | 2 | 2 | 2 | 10 | 2 | 9 | 14 |
| [15-global-seat-optimization](../../06-modules/15-global-seat-optimization/roles-permissions.md) | 19 | 0 | 4 | 13 | 0 | 0 | 2 | 9 | 6 | 3 | 4 |
| [16-fair-access-engine](../../06-modules/16-fair-access-engine/roles-permissions.md) | 30 | 2 | 9 | 15 | 2 | 2 | 2 | 13 | 6 | 10 | 10 |
| [17-predictive-seat-fragmentation](../../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) | 11 | 0 | 0 | 11 | 3 | 0 | 2 | 10 | 7 | 5 | 7 |
| [18-explainable-recommendation](../../06-modules/18-explainable-recommendation/roles-permissions.md) | 14 | 4 | 8 | 4 | 0 | 0 | 0 | 2 | 5 | 0 | 2 |
| [19-event-digital-twin](../../06-modules/19-event-digital-twin/roles-permissions.md) | 15 | 0 | 0 | 14 | 11 | 0 | 3 | 15 | 13 | 4 | 4 |
| [20-transaction-time-machine](../../06-modules/20-transaction-time-machine/roles-permissions.md) | 25 | 0 | 0 | 1 | 0 | 0 | 17 | 23 | 2 | 16 | 22 |

## Data Ownership Matrix

Rút gọn [domain-model §2](../../08-system-design/domain-model.md) theo nơi ghi. Module khác dùng service hoặc event. Đối chiếu quyền CRUD ở phần kế tiếp theo resource và action, kể cả với thao tác của chính chủ.

| Chủ ghi | Bảng |
| --- | --- |
| ACC | `users`, `user_credentials`, `mfa_factors`, `verification_tokens`, `otp_challenges`, `sessions`, `refresh_tokens`, `devices`, `login_history`, `external_identities`, `organizations`, `organization_members`, `organization_invitations`, `organization_ownership_transfers`, `roles`, `permissions`, `role_permissions`, `role_assignments`, `role_assignment_requests`, `role_permission_changes`, `break_glass_grants`, `user_profiles`, `notification_preferences`, `account_closure_requests`, `account_violations`, `approval_policies`, `approval_requests`, `approval_steps` |
| EVT | `venues`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules`, `events`, `event_categories`, `event_media`, `event_artists`, `event_sponsors`, `event_reviews`, `event_cancellation_requests`, `performances`, `ticket_tiers`, `tier_allocations`, `tier_quotas`, `sales_phases`, `event_policies`, `event_follows`, `event_favorites`, `sale_subscriptions`, `event_invitations`, `promotions`, `vouchers`, `performance_sales_stats`, `promotion_stats` |
| MAP | `seat_maps`, `seat_map_versions`, `map_sections`, `map_rows`, `map_seats`, `map_elements`, `map_layers`, `seat_map_revisions`, `seat_map_change_requests` |
| BKG | `performance_seats`, `performance_zone_inventories`, `seat_holds`, `seat_hold_items`, `orders`, `order_items`, `order_anomalies` |
| WRM | `queue_rooms`, `queue_entries`, `admission_tokens`, `queue_room_metrics` |
| FAE | `access_policies`, `lottery_draws`, `draw_entries`, `quota_buckets`, `purchase_limit_policies`, `purchase_allowance_usages`, `purchase_entitlements`, `access_positions`, `risk_rule_sets`, `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals` |
| SSA | `allocation_requests`, `allocation_results`, `allocation_policies`, `allocation_suspensions` |
| GSO | `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits`, `allocation_objective_profiles` |
| PRC | `price_tables`, `price_rules`, `price_history`, `price_locks`, `voucher_redemptions`, `pricing_usage_counters`, `pricing_policies`, `price_adjustments` |
| PAY | `wallets`, `wallet_holds`, `ledger_accounts`, `journal_entries`, `ledger_postings`, `ledger_rebuild_runs`, `payments`, `payment_attempts`, `payment_receipts`, `provider_webhook_events`, `fee_policies`, `refunds`, `refund_items`, `refund_batches`, `reconciliation_runs`, `reconciliation_items`, `settlements`, `settlement_lines`, `finance_exports` |
| TKT | `tickets`, `ticket_ownerships`, `ticket_signing_keys`, `ticket_transfers`, `checkins`, `gates`, `staff_assignments`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies`, `support_cases`, `support_messages`, `support_attachments` |
| RSL | `resale_listings`, `resale_transactions`, `disputes`, `resale_risk_cases` |
| AIM | `ml_datasets`, `ml_models`, `ml_model_versions`, `predictions`, `anomaly_alerts`, `report_definitions`, `report_runs`, `report_exports`, `analytics_daily_facts` |
| FRG | `fragmentation_snapshots`, `fragmentation_recommendations`, `fragmentation_policies`, `fragmentation_alerts` |
| REC | `recommendation_profiles`, `recommendation_logs`, `recommendation_settings` |
| TWN | `sim.scenarios`, `sim.runs`, `sim.run_events`, `sim.decision_analyses`, `sim.config_promotions` |
| RCV | `incidents`, `incident_activities`, `impact_assessments`, `affected_bookings`, `recovery_plans`, `recovery_options`, `recovery_offers`, `plan_approvals` |
| TTM | `state_snapshots`, `replay_sessions`, `compensations`, `investigations`, `consistency_checks` |
| LAB | `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` |
| OPS | `ops.jobs`, `ops.job_schedules`, `ops.notification_templates`, `ops.notifications`, `ops.notification_deliveries`, `ops.feature_flags`, `ops.system_limits`, `ops.maintenance_windows`, `ops.recovery_runs` |
| Shared Kernel | `domain_events` (event store), `outbox_messages`, `processed_events`, `idempotency_records`, `audit_logs` |

## Role-Permission Matrix

Cột cấp nhóm các role có cùng giá trị. Deny¹ chỉ từ chối theo role đang xét, quyền Own qua CU vẫn xét riêng. Mã gạch bỏ chỉ để truy vết, cấm seed. Các chỉ số trên và nhãn LAB/TWN theo file nguồn ở bảng module.


### ACC

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-ACC-001 `account.register` | account → register | — | Allow G | Deny CU, OR, VM, ST, AC, OP, AN, AD, SA | Không đăng nhập; rate limit BR-ACC-029 · Không tạo tài khoản role đặc quyền | Không | Có (`account.registered`) |
| PERM-ACC-002 `auth.login` | auth → login | Own | Allow G<br>Own CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Status ≠ LOCKED · Lockout BR-ACC-006 | Không | Có (thành công & thất bại) |
| PERM-ACC-003 `auth.logout.own` | auth → logout | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Có session · — | Không | Có |
| PERM-ACC-004 `email.verify.own` | account → verify_email | Own (qua token) | Allow G<br>Own CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Token hợp lệ · Token 1 lần | Không | Có |
| PERM-ACC-005 `password.reset` | auth → reset_password | Own (qua token) | Allow G<br>Own CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Token hợp lệ, user ≠ LOCKED · Token 1 lần, 30 phút | Không | Có |
| PERM-ACC-006 `password.change.own` | auth → change_password | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Mật khẩu hiện tại đúng · — | Không | Có |
| PERM-ACC-007 `profile.read.own` | profile → read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | — · — | Không | Không |
| PERM-ACC-008 `profile.update.own` | profile → update | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | `If-Match` version · Đổi email cần xác thực lại | Không | Có |
| PERM-ACC-009 `mfa.manage.own` | mfa → enroll/disable | Own | Own CU, OR, VM, ST, AN<br>Conditional AC, OP, AD, SA | Deny G | Conditional với ACCOUNTANT, OPERATOR, ADMIN, SUPER_ADMIN: **được bật, không được tắt** khi còn giữ role (BR-ACC-013) · — | Không | Có |
| PERM-ACC-010 `session.manage.own` | session → list/revoke | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | — · — | Không | Có (revoke) |
| PERM-ACC-011 `device.manage.own` | device → list/rename/remove | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | — · — | Không | Có (remove) |
| PERM-ACC-012 `activity.read.own` | activity → read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | ≤ 180 ngày · — | Không | Không |
| PERM-ACC-013 `organization.create` | organization → create | — | Allow CU, OR<br>Conditional VM, ST, AC, AN | Deny G, OP, AD, SA | Email đã xác thực; Conditional: tài khoản **không** giữ role nền tảng (OPERATOR, ADMIN, SUPER_ADMIN, ACCOUNTANT/ANALYST scope PLATFORM) — BR-ACC-019 · ≤ 3 tổ chức PENDING_VERIFICATION/người | Admin duyệt (PERM-ACC-016) | Có |
| PERM-ACC-014 `organization.read` | organization → read | Organization / Platform | Organization OR, VM, AC, AN<br>Assigned ST<br>Allow OP, AD, SA | Deny G, CU | — · OP/AD/SA thấy `taxCode` che một phần | Không | Không |
| PERM-ACC-015 `organization.update.organization` | organization → update | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Org ≠ SUSPENDED · Đổi `taxCode`/`legalName` → quay về PENDING_VERIFICATION | Không | Có |
| PERM-ACC-016 `organization.verify` | organization → approve/reject | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: người duyệt **không** là thành viên tổ chức (SOD-03 mở rộng) · Lý do bắt buộc khi từ chối | Không | Có |
| PERM-ACC-017 `organization.suspend` | organization → suspend/reactivate | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: không là thành viên; lý do 10..500 ký tự · Không xóa dữ liệu, không hủy sự kiện tự động (BR-ACC-033) | Không | Có |
| PERM-ACC-018 `member.read.organization` | member → list | Organization / Platform | Organization OR, VM, AC, AN<br>Allow AD, SA | Deny G, CU, ST, OP | — · VM/AC/AN/AD/SA thấy email che | Không | Không |
| PERM-ACC-019 `member.invite.organization` | member → invite | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Org ACTIVE · Không mời tài khoản role nền tảng | Không | Có |
| PERM-ACC-020 `member.remove.organization` | member → remove/leave | Organization / Own | Organization OR<br>Own VM, ST, AC, AN | Deny G, CU, OP, AD, SA | Không làm tổ chức mất Organizer cuối (BR-ACC-020) · — | Không | Có |
| PERM-ACC-021 `role_assignment.manage.organization` | role_assignment → assign/revoke | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Role đích ∈ {ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, ANALYST}; scope ⊆ tổ chức; người nhận là member ACTIVE · Không tự gán (BR-ACC-022) | Không | Có |
| PERM-ACC-022 `role_assignment.manage.platform` | role_assignment → assign/revoke | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Role đích ∈ {OPERATOR, ACCOUNTANT(PLATFORM), ANALYST(PLATFORM)}; lý do bắt buộc · Không tự gán | Không | Có |
| PERM-ACC-023 `role_assignment.request.privileged` | role_assignment → request | Platform | Approval Required SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Role đích ∈ {ADMIN, SUPER_ADMIN} · Không cho chính mình | **Approval Required** bởi Super Admin khác (SOD-04) | Có |
| PERM-ACC-024 `role_assignment.approve.privileged` | role_assignment_request → approve/reject | Platform | Conditional SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Conditional: người duyệt ≠ người yêu cầu và ≠ người nhận; yêu cầu PENDING_APPROVAL < 72h · MFA bước nâng (step-up) trong 5 phút gần nhất | — | Có |
| PERM-ACC-025 `role_assignment.read` | role_assignment → read | Own / Organization / Platform | Own CU, VM, ST, AC, OP, AN<br>Organization OR<br>Allow AD, SA | Deny G | — · — | Không | Không |
| PERM-ACC-026 `user.list.platform` | user → list/read | Platform | Conditional OP<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AC, AN | OP: chỉ khi nhập `incidentId`/`supportCaseId` hợp lệ · Email/SĐT che (`n***@g***.com`), không trả hash/secret | Không | Có (với OP và khi mở chi tiết) |
| PERM-ACC-027 `user.lock` | user → lock | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: không tự khóa; AD chỉ khóa user không giữ ADMIN/SUPER_ADMIN; SA khóa SA phải giữ ≥ 2 SA ACTIVE · Không hủy vé/đơn đã thanh toán | Không | Có |
| PERM-ACC-028 `user.unlock` | user → unlock | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Như PERM-ACC-027 · Lý do bắt buộc | Không | Có |
| PERM-ACC-029 `user.force_credential_reset` | user → force_reset | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Như PERM-ACC-027; reset 2FA cần `supportCaseId` · Không xem/đặt mật khẩu thay user | Không | Có |
| PERM-ACC-030 `activity.read.platform` | activity → read | Platform | Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Conditional: `supportCaseId` hoặc `incidentId` bắt buộc · PII che | Không | Có (truy cập được audit) |
| PERM-ACC-031 `break_glass.activate` | break_glass → activate | Platform | Conditional SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Conditional: lý do, thời hạn ≤ 60 phút, cảnh báo mọi SA khác · Vẫn không vượt invariant/không đọc secret | Hậu kiểm bởi SA khác | Có (toàn bộ hành động trong phiên) |
| PERM-ACC-032 `role.configure` | role → configure | Platform | Approval Required SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Chỉ thêm/bớt permission vào 10 role cố định · Không tạo role mới (10 role cố định) | **Approval Required** bởi SA khác | Có |
| PERM-ACC-033 `otp.send` | otp → send/verify | Own | Allow G<br>Own CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Hạn mức BR-ACC-035 · Mã băm, không trả mã trong response/log | Không | Có (gửi, xác minh thất bại) |
| PERM-ACC-034 `auth.oauth.login` | auth → oauth_login/link | Own | Allow G<br>Own CU, OR, VM, ST, AC, OP, AN, AD, SA | — | `auth.google.enabled`; `email_verified=true` (BR-ACC-036) · Không tự liên kết với tài khoản có mật khẩu khi chưa xác nhận mật khẩu | Không | Có |
| PERM-ACC-035 `auth.logout_all.own` | auth → logout_all | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Có phiên · — | Không | Có |
| PERM-ACC-036 `profile_preference.manage.own` | profile_preference → read/update | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | `If-Match`; dữ liệu tiếp cận cần đồng ý (BR-ACC-039) · Module khác chỉ đọc qua `IdentityQueryService` khi có đồng ý | Không | Có (thay đổi đồng ý) |
| PERM-ACC-037 `notification_preference.manage.own` | notification_preference → read/update | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | BR-ACC-040 · Không tắt được loại bắt buộc | Không | Không |
| PERM-ACC-038 `account.close.own` | account → lock_self/request_deletion/cancel/reactivate | Own | Own CU, ST, AN<br>Conditional OR, VM, AC, OP, AD, SA | Deny G | Xác nhận lại (mật khẩu/OTP); Conditional với OR, VM, AC, OP, AD, SA: **xóa** bị chặn khi còn giữ role nền tảng hoặc là chủ sở hữu/Organizer cuối (BR-ACC-042) — tự khóa vẫn được · Không hủy vé/đơn đã thanh toán | Không | Có |
| PERM-ACC-039 `login_history.read.own` | login_history → read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | ≤ 180 ngày · — | Không | Không |
| PERM-ACC-040 `login_history.read.platform` | login_history → read | Platform | Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Conditional: `supportCaseId` (AD/SA) hoặc `incidentId` (OP) bắt buộc · IP rút gọn, PII che | Không | Có |
| PERM-ACC-041 `session_policy.configure` | session_policy → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Giá trị trong khoảng BR-ACC-045 · Không áp dụng hồi tố cho phiên đang có | Không | Có |
| PERM-ACC-042 `organization.transfer_ownership.organization` | organization → transfer_ownership/cancel | Organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Conditional: actor là `owner_user_id`; `stepUpToken` hợp lệ (BR-ACC-046) · Người nhận phải là Organizer ACTIVE của tổ chức | Người nhận chấp nhận (PERM-ACC-043) | Có |
| PERM-ACC-043 `organization.ownership.accept.own` | organization_ownership_transfer → accept/decline | Own | Own OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Là `to_user_id`, yêu cầu PENDING chưa hết hạn, đã bật 2FA · — | — | Có |
| PERM-ACC-044 `member.suspend.organization` | member → suspend/reactivate | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Lý do bắt buộc; không áp cho chủ sở hữu/Organizer cuối (BR-ACC-047) · Không tự tạm ngưng | Không | Có |
| PERM-ACC-045 `role.read` | role, permission → read | Platform (danh mục công khai nội bộ) | Allow OR, OP, AD, SA | Deny G, CU, VM, ST, AC, AN | — · Không lộ thông tin người giữ role | Không | Không |
| PERM-ACC-046 `permission_history.read.organization` | permission_history → read | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chỉ assignment có scope thuộc tổ chức · ≤ 366 ngày/truy vấn | Không | Không |
| PERM-ACC-047 `permission_history.read.platform` | permission_history → read | Platform | Allow AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | — · PII che | Không | Có |
| PERM-ACC-048 `violation.read.platform` | violation → list/read | Platform | Conditional OP<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AC, AN | OP: chỉ vi phạm gắn `incidentId`/sự kiện đang vận hành · PII che | Không | Có (mở chi tiết) |
| PERM-ACC-049 `violation.report` | violation → create | Platform / Organization | Conditional OR<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC, AN | OR: user mục tiêu có đơn/vé/hold thuộc sự kiện của tổ chức · Không xem được hồ sơ vi phạm khác của user | Không | Có |
| PERM-ACC-050 `violation.resolve.platform` | violation → dismiss/warn/lock | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: người xử lý ≠ người báo cáo; `LOCK` theo thẩm quyền PERM-ACC-027 (BR-ACC-051) · Không hạn chế mua vé trực tiếp (thuộc MOD-16) | Không | Có |
| PERM-ACC-051 `approval.read` | approval → list/read | Organization / Platform | Organization OR, VM<br>Conditional AC, OP, AD, SA | Deny G, CU, ST, AN | Thấy request mình tạo, request mình có quyền duyệt ở bước hiện tại, và lịch sử request trong scope của mình; AC/OP/AD/SA theo `subject_type` mà policy giao · Snapshot che PII | Không | Không |
| PERM-ACC-052 `approval.decide` | approval_step → approve/reject | Theo scope đối tượng | Conditional OR, AC, OP, AD, SA | Deny G, CU, VM, ST, AN | Conditional: có permission người duyệt của bước theo policy; ≠ người yêu cầu; chưa quyết định bước khác của cùng request; không xung đột lợi ích (SOD-03) · Lý do bắt buộc khi từ chối | — (chính là bước phê duyệt) | Có |
| PERM-ACC-053 `approval.request` | approval → create | Theo scope đối tượng | Conditional OR, VM, AC, OP, AD, SA | Deny G, CU, ST, AN | Conditional: `ApprovalSubjectPort` của module sở hữu xác nhận người yêu cầu có quyền thao tác đối tượng · Một request PENDING/đối tượng | Đối tượng chỉ có hiệu lực sau phê duyệt | Có |
| PERM-ACC-054 `approval.cancel.own` | approval → cancel | Own | Own OR, VM, AC, OP, AD, SA | Deny G, CU, ST, AN | Request còn PENDING · — | Không | Có |
| PERM-ACC-055 `approval_policy.read` | approval_policy → read | Platform | Allow AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | — · — | Không | Không |
| PERM-ACC-056 `approval_policy.configure` | approval_policy → update | Platform | Conditional SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Conditional: `stepUpToken`; không hạ loại rủi ro cao từ 2 cấp xuống 1 cấp (BR-ACC-054); tạo phiên bản policy mới · Request đang PENDING giữ phiên bản policy cũ | Không | Có |

### EVT

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-EVT-001 `event.read.public` | event → read | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Trạng thái công khai theo BR-EVT-036 (ARCHIVED → 404) · Không trả `version`, số liệu nội bộ, chính sách bán chi tiết ngoài phần công khai | — | Không |
| PERM-EVT-002 `event.create.organization` | event → create | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Tổ chức ACTIVE (BR-EVT-001) · ≤ 200 DRAFT/tổ chức | — | Có |
| PERM-EVT-003 `event.update.organization` | event → update | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Theo ma trận BR-EVT-004 · Không sửa khi PENDING_REVIEW/COMPLETED/CANCELLED | — | Có |
| PERM-EVT-004 `event.copy.organization` | event → copy | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Nguồn thuộc tổ chức · — | — | Có |
| PERM-EVT-005 `event.submit.organization` | event → submit | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Checklist BR-EVT-002 · — | Kích hoạt duyệt PERM-EVT-006 | Có |
| PERM-EVT-006 `event.review.platform` | event → approve/reject | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: không là thành viên tổ chức (SOD-03); `subjectVersion` = version hiện tại · Lý do bắt buộc khi từ chối | Quyết định qua engine MOD-01 (approval request `EVENT_REVIEW`) | Có |
| PERM-EVT-007 `event.publish.organization` | event → publish | Organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Conditional: event APPROVED, tổ chức ACTIVE, BR-EVT-014 · — | Đã duyệt trước (PERM-EVT-006) | Có |
| PERM-EVT-008 `event.postpone.organization` | event, performance → postpone/reschedule | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-016 · Không đổi venue/seat map | — | Có |
| PERM-EVT-009 `event.cancel.request` | event, performance → cancel | Organization / Platform | Approval Required OR, AD, SA | Deny G, CU, VM, ST, AC, OP, AN | Không có đơn PAID → hiệu lực ngay (chỉ với ORGANIZER); có đơn PAID hoặc người khởi tạo là ADMIN/SA → cần phê duyệt · `confirmationText`, `Idempotency-Key` | **Approval Required** (PERM-EVT-010) theo BR-EVT-018 | Có |
| PERM-EVT-010 `event.cancel.approve` | event_cancellation_request → approve/reject | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Conditional: ≠ người khởi tạo; không là thành viên tổ chức (SOD-03) · — | — | Có |
| PERM-EVT-011 `event.complete.organization` | event, performance → complete | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | `now ≥ endAt` · — | — | Có |
| PERM-EVT-012 `event.read.organization` | event → read | Organization (VM scope VENUE: chỉ sự kiện tại venue đó) | Organization OR, VM, AC, AN | Deny G, CU, ST, OP, AD, SA | — · AN: không thấy dữ liệu cá nhân | — | Không |
| PERM-EVT-013 `event.read.platform` | event → read | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · — | — | Không |
| PERM-EVT-014 `venue.manage.organization` | venue → create/update/archive | Organization / Venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Tổ chức ACTIVE; VM scope VENUE chỉ sửa venue đó, không tạo mới · Không lưu trữ khi đang dùng (BR-EVT-024) | — | Có |
| PERM-EVT-015 `venue.read.organization` | venue → read | Organization / Assigned / Platform | Organization OR, VM, AC, AN<br>Assigned ST<br>Allow OP, AD, SA | Deny G, CU | — · — | — | Không |
| PERM-EVT-016 `performance.manage.organization` | performance → create/update/delete | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-006..008 · Xóa chỉ khi chưa từng mở bán | — | Có |
| PERM-EVT-017 `performance.read.assigned` | performance → read | Assigned / Organization / Platform | Organization OR, VM, AC, AN<br>Assigned ST<br>Allow OP, AD, SA | Deny G, CU | ST: assignment chưa hết hạn · ST chỉ thấy giờ, cổng, trạng thái | — | Không |
| PERM-EVT-018 `sales.control.organization` | performance → pause/resume/close | Organization / Platform | Organization OR<br>Conditional OP | Deny G, CU, VM, ST, AC, AN, AD, SA | OP: chỉ **resume** suất do chính Operator tạm dừng khẩn cấp, có lý do · Không mở bán trước `startsAt` của đợt; không mở lại suất SALES_CLOSED | — | Có |
| PERM-EVT-019 `sales.pause.platform` | performance → emergency_pause | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Conditional: lý do 10..500 ký tự, gắn `incidentId?` · Chỉ tạm dừng, không đóng/hủy | — | Có + thông báo Organizer |
| PERM-EVT-020 `ticket_tier.manage.organization` | ticket_tier → create/update/delete/allocate | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-009, BR-EVT-027 · Không xóa hạng có ghế HELD/SOLD | — | Có |
| PERM-EVT-021 `inventory_quota.manage.organization` | inventory_quota → update/holdback | Organization / Venue | Organization OR<br>Conditional VM | Deny G, CU, ST, AC, OP, AN, AD, SA | VM: chỉ holdback lý do `PRODUCTION` tại venue của mình · BR-EVT-010 | — | Có |
| PERM-EVT-022 `event_policy.manage.organization` | event_policy → update | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-011, BR-EVT-012, BR-EVT-015 · Không sửa phiên bản cũ | — | Có |
| PERM-EVT-023 `event_policy.read.organization` | event_policy → read | Organization / Platform | Organization OR, VM, AC, AN<br>Allow OP, AD, SA | Deny G, CU, ST | — · — | — | Không |
| PERM-EVT-024 `sales_phase.manage.organization` | sales_phase → create/update/delete | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-013 · Đợt ACTIVE chỉ được kéo dài | — | Có |
| PERM-EVT-025 `event_report.read.organization` | event_report → read/export | Organization | Organization OR, AC, AN<br>Conditional VM | Deny G, CU, ST, OP, AD, SA | VM: chỉ tỷ lệ lấp đầy & check-in, không doanh thu · Không PII; export được audit | — | Có (export) |
| PERM-EVT-026 `event_report.read.platform` | event_report → read | Platform | Conditional AC, AN<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST | AC/AN: chỉ khi assignment scope PLATFORM · Không PII | — | Có (export) |
| PERM-EVT-027 `event.feature.platform` | event → feature/unfeature | Platform | Allow AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Sự kiện ở trạng thái công khai, tổ chức ACTIVE (BR-EVT-036) · ≤ 12 sự kiện nổi bật cùng lúc | — | Có |
| PERM-EVT-028 `event_favorite.manage.own` | event_favorite → create/delete/read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Sự kiện công khai (BR-EVT-038) · ≤ 1.000 bản ghi | — | Không |
| PERM-EVT-029 `organizer_follow.manage.own` | organizer_follow → create/delete/read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Tổ chức ACTIVE (BR-EVT-038) · ≤ 500 bản ghi | — | Không |
| PERM-EVT-030 `sale_subscription.manage.own` | sale_subscription → create/delete/read | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Còn đợt mở bán tương lai (BR-EVT-039) · 1 đăng ký ACTIVE/(event, performance) | — | Không |
| PERM-EVT-031 `event_content.manage.organization` | event_content → create/update/delete | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-040, 042, 043; ma trận chỉnh sửa BR-EVT-004 · Không tăng `minAge` sau khi bán | — | Có |
| PERM-EVT-032 `event_category.manage.platform` | event_category → create/update/deactivate | Platform | Allow AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | BR-EVT-041 · Không xóa cứng | — | Có |
| PERM-EVT-033 `venue_schedule.manage.venue` | venue_schedule → create/cancel/read | Organization / Venue | Organization OR<br>Venue VM | Deny G, CU, ST, AC, OP, AN, AD, SA | BR-EVT-045 · Bảo trì theo khu trùng suất đang bán cần xác nhận ảnh hưởng | — | Có |
| PERM-EVT-034 `invitation.manage.organization` | invitation → reserve/issue/revoke/read | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-049; kho mời ≤ tỷ lệ cấu hình · `Idempotency-Key` khi phát hành | — | Có |
| PERM-EVT-035 `promotion.manage.organization` | promotion, voucher → create/update/submit/suspend/end/cancel | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | BR-EVT-055..057 · Khóa ưu đãi sau lượt dùng đầu tiên | Ngân sách lớn → PERM-EVT-036 (BR-EVT-059) | Có |
| PERM-EVT-036 `promotion.approve.organization` | promotion → approve/reject | Organization | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Conditional: ≠ người tạo/gửi chương trình; quyết định qua engine MOD-01 (`PROMOTION_BUDGET`) · Lý do bắt buộc khi từ chối | — | Có |
| PERM-EVT-037 `promotion_stats.read.organization` | promotion_stats → read/export | Organization / Platform | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | BR-EVT-058 · Không PII | — | Có (export) |

### MAP

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-MAP-001 `seat_map.create` | seat_map → create | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Venue thuộc tổ chức, venue không bị vô hiệu · — | Không | Có |
| PERM-MAP-002 `seat_map.read` | seat_map, seat_map_version → read, list | theo assignment | Organization OR, VM, AN<br>Assigned ST<br>Allow OP, AD, SA | Deny G, CU, AC | STAFF chỉ PUBLISHED của performance được phân công · Không trả thông tin người tạo cho STAFF | Không | Không (đọc) |
| PERM-MAP-003 `seat_map.update` | seat_map_version (DRAFT) → update | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | `status=DRAFT`, `baseRevision` khớp · Không áp dụng PUBLISHED/ARCHIVED (INV-008) | Không | Chỉ lưu `updated_by` + revision; không audit từng lệnh |
| PERM-MAP-004 `seat_map.delete` | seat_map_version (DRAFT), seat_map → delete | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Draft; seat map chỉ xóa khi chưa có version PUBLISHED/ARCHIVED · Không xóa PUBLISHED/ARCHIVED | Không | Có |
| PERM-MAP-005 `seat_map.publish` | seat_map_version → publish | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Validate 0 lỗi (BR-MAP-018) · Không bỏ qua validate | Không (tùy chọn yêu cầu người thứ hai duyệt — quyết định mở OD-MAP-6) | Có |
| PERM-MAP-006 `seat_map.archive` | seat_map_version → archive | organization / platform | Organization OR, VM<br>Conditional OP | Deny G, CU, ST, AC, AN, AD, SA | Không còn performance chưa kết thúc dùng version (BR-MAP-014) · — | Không | Có |
| PERM-MAP-007 `seat_map.import` | seat_map_version → import | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Không có draft khác (BR-MAP-002), file hợp lệ (BR-MAP-015) · — | Không | Có |
| PERM-MAP-008 `seat_map.export` | seat_map_version → export | theo assignment | Organization OR, VM, AN<br>Allow OP, AD, SA | Deny G, CU, ST, AC | — · File không chứa PII | Không | Có |
| PERM-MAP-009 `seat_map.read.public` | seat_map_version (PUBLISHED) qua performance → read | public | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Event `PUBLISHED`, performance chưa `CANCELLED`/`COMPLETED` quá 7 ngày · Chỉ hình học + nhãn; không trạng thái nội bộ, không draft | Không | Không |
| PERM-MAP-010 `seat_map.heatmap.read` | heatmap (performance) → read | theo assignment | Organization OR, VM<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, ST, AC | Performance gắn version PUBLISHED · Không PII; ANALYST chỉ tổng hợp | Không | Không |
| PERM-MAP-011 `seat_map.layout_change.request` | layout impact assessment → create | theo assignment | Organization OR, VM<br>Allow OP | Deny G, CU, ST, AC, AN, AD, SA | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` · Không tự gắn lại khi có ghế HELD/SOLD bị ảnh hưởng (BR-MAP-013) | Áp version cho suất đang bán cần yêu cầu thay đổi `APPROVED` (PERM-MAP-015, BR-MAP-038); `RECOVERY_REQUIRED` thêm phê duyệt phương án MOD-12 (SOD-02) | Có |
| PERM-MAP-012 `seat_map.policy.configure` | seat_map_policy → update | platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Giá trị trong khoảng an toàn (validations §5) · Không cho phép giá trị làm vô hiệu INV-008 (không có policy như vậy) | Không | Có |
| PERM-MAP-013 `seat_map.manage` | seat_map → update (metadata, `is_template`) | organization / venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Đánh dấu mẫu khi có ≥ 1 version PUBLISHED (BR-MAP-026) · Không sửa nội dung version | Không | Có |
| PERM-MAP-014 `seat_map.revision.read` | seat_map_revisions → read, list | theo assignment | Organization OR, VM<br>Allow OP, AD, SA | Deny G, CU, ST, AC, AN | — · Chỉ hiển thị tên hiển thị người sửa, không email/điện thoại | Không | Không (đọc) |
| PERM-MAP-015 `seat_map.change_request.create` | seat_map_change_requests → create | organization / platform | Organization OR, VM<br>Conditional OP | Deny G, CU, ST, AC, AN, AD, SA | Version mới PUBLISHED cùng seat map; có performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` dùng version cũ; không có yêu cầu mở khác (BR-MAP-038) · Người tạo không tự duyệt (engine MOD-01) | Có — approval request MOD-01 | Có |
| PERM-MAP-016 `seat_map.change_request.cancel.own` | seat_map_change_requests (của mình) → cancel | own | Own OR, VM, OP | Deny G, CU, ST, AC, AN, AD, SA | Trạng thái `PENDING_APPROVAL` · Không hủy yêu cầu đã `APPROVED`/`APPLIED` | Không | Có |

### BKG

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-BKG-001 `seat.read` | performance_seat → read | Public | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` · Guest/Customer không thấy `holdId`, `orderId`, chủ hold | — | Không |
| PERM-BKG-002 `seat.hold` | seat_hold → hold | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Email đã xác thực; admission token nếu phòng chờ bật (BR-BKG-005); 1 hold active/performance · Rate limit BR-BKG-024 | — | Không (domain event đủ) |
| PERM-BKG-003 `seat.release.own` | seat_hold → release | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Hold `ACTIVE` · Không áp dụng cho PAYMENT_PENDING | — | Không |
| PERM-BKG-004 `booking.create` | order → create | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Hold `ACTIVE` của chính user · Giá do server tính | — | Không |
| PERM-BKG-005 `booking.cancel.own` | order → cancel | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đơn `PENDING_PAYMENT` · Đơn PAID → luồng refund MOD-08 | — | Không |
| PERM-BKG-006 `booking.read.own` | order, seat_hold → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | `user_id = current user` · — | — | Không |
| PERM-BKG-007 `booking.read.organization` | order → read/list | organization | Organization OR, AC | Deny G, CU, VM, ST, OP, AN, AD, SA | Performance thuộc event của tổ chức · Email/SĐT người mua che một phần với ACCOUNTANT | — | Có (export) |
| PERM-BKG-008 `booking.read.platform` | order, seat_hold → read/list | platform | Conditional AC, AD<br>Allow OP, SA | Deny G, CU, OR, VM, ST, AN | ADMIN cần `supportCaseId`; ACCOUNTANT nền tảng chỉ trường tài chính · PII luôn che (role-overview §3) | — | Có |
| PERM-BKG-009 `seat.block` | performance_seat → block | organization / venue / platform | Conditional OR, VM, OP | Deny G, CU, ST, AC, AN, AD, SA | Chỉ ghế `AVAILABLE`; suất diễn chưa kết thúc · Không khóa ghế HELD/SOLD | — | Có, kèm reason |
| PERM-BKG-010 `seat.unblock` | performance_seat → unblock | như trên | Conditional OR, VM, OP | Deny G, CU, ST, AC, AN, AD, SA | Chỉ mở ghế có trạng thái/`block_reason` thuộc nhóm của role (BLOCKED theo lý do; MAINTENANCE: Venue Manager, Operator; RESERVED: Organizer) · Không mở ghế `INCIDENT` khi incident MOD-12 chưa `RESOLVED` | — | Có |
| PERM-BKG-011 `seat.release.platform` | seat_hold → force_release | platform | Conditional OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Hold được reconciler gắn cờ kẹt **hoặc** có incident; `reason` bắt buộc · Không áp dụng hold PAYMENT_PENDING khi payment `PENDING` ở MOD-08 | — | Có |
| PERM-BKG-012 `booking.reconcile` | booking_reconciliation → execute | platform | Allow OP<br>Conditional SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Không có run khác đang chạy cùng phạm vi · Chỉ áp quy tắc tự động đã định nghĩa; không sửa tay trạng thái | — | Có |
| PERM-BKG-013 `seat.hold.system` | seat_hold → hold_system | platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | RECOVERY: plan `APPROVED` (SOD-02); ALLOCATION: batch hợp lệ · TTL giới hạn theo BR-BKG-023 | Recovery plan đã duyệt | Có |
| PERM-BKG-014 `booking.override` | order → override | organization | Approval Required OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chỉ vượt `order.max_tickets` cho đơn đoàn; ≤ 50 vé (đề xuất) · Không vượt invariant; không đổi giá | ADMIN duyệt qua engine phê duyệt MOD-01 | Có |
| PERM-BKG-015 `booking.inventory.prepare` | performance_seat → prepare | platform | — | Deny G, CU, OR, VM, ST, AC, OP, AN, AD, SA | Seat map version PUBLISHED · Không người dùng nào có quyền | — | Có |
| PERM-BKG-016 `booking.inventory.read` | performance_seat (tổng hợp) → read | organization / platform | Organization OR, VM, AC<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, ST | ANALYST chỉ số liệu tổng hợp · Không chứa PII | — | Không |
| PERM-BKG-017 `seat.maintenance` | performance_seat → set_maintenance / clear | venue / platform | Conditional VM, OP | Deny G, CU, OR, ST, AC, AN, AD, SA | Từ `AVAILABLE`; hoặc `BLOCKED(INCIDENT) → MAINTENANCE` khi ghế đã trống sau phục hồi (Operator) · Không đặt từ `SOLD`/`HELD`/`PAYMENT_PENDING` | — | Có, kèm reason |
| PERM-BKG-018 `seat.reserve` | performance_seat → reserve / unreserve | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Từ `AVAILABLE`; `reservedFor` bắt buộc; suất diễn chưa kết thúc · Ghế `RESERVED` chỉ ra khỏi kho qua PERM-BKG-019 | — | Có |
| PERM-BKG-019 `booking.invitation.issue` | order (COMPLIMENTARY/INTERNAL) → issue | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Ghế `RESERVED` của suất thuộc tổ chức; người nhận có tài khoản; ≤ `invitation.approval_threshold_seats` (20) ghế/lần thì Allow · Không phát hành từ ghế `AVAILABLE`; không đổi giá đơn thường | Vượt ngưỡng → phê duyệt qua engine MOD-01 | Có |
| PERM-BKG-020 `booking.anomaly.manage` | order_anomaly → review / act | platform | Allow OP<br>Conditional SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Hành động thuộc danh sách cho loại anomaly (BR-BKG-048); `reason` bắt buộc · Không có hành động đặt tay `PAID`/`SOLD`; ADMIN và ACCOUNTANT chỉ xem qua PERM-BKG-008 | — | Có |
| PERM-BKG-021 `booking.checkout.own` | order → update_attendees / apply_voucher / confirm | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đơn `PENDING_PAYMENT` chưa xác nhận, hold `ACTIVE` · Không sửa giá; không sửa sau `confirmed_at` | — | Không |

### WRM

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-WRM-001 `queue.join` | queue_entry → join | Own | Conditional G<br>Allow CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Room `OPEN/PAUSED`; GUEST chỉ khi `require_login_to_join=false` và room `eligibility = ALL`; room theo đợt có điều kiện: CUSTOMER đủ tư cách (BR-WRM-029) · Qua rate limit BR-WRM-012 | Không | Không (log kỹ thuật) |
| PERM-WRM-002 `queue_entry.read.own` | queue_entry → read | Own | Own G, CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Sở hữu qua JWT hoặc `entryAccessToken` · Không xem entry người khác | Không | Không |
| PERM-WRM-003 `queue_entry.leave.own` | queue_entry → leave | Own | Own G, CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Entry `WAITING/ADMITTED` · — | Không | Không |
| PERM-WRM-004 `admission_token.claim.own` | admission_token → claim | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Entry `ADMITTED`, chưa quá `exp`, đã đăng nhập · Token gắn `sub` = user | Không | Không |
| PERM-WRM-005 `queue_room.read` | queue_room → read | Organization / Platform | Organization OR<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC, AN | — · ADMIN, SUPER_ADMIN chỉ đọc | Không | Không |
| PERM-WRM-006 `queue_room.configure` | queue_room → update | Organization / Platform | Conditional OR, OP | Deny G, CU, VM, ST, AC, AN, AD, SA | ORGANIZER: room `DRAFT/SCHEDULED`. OPERATOR: mọi trạng thái chưa `CLOSED`, khi `OPEN/PAUSED` chỉ được đổi trường vận hành theo BR-WRM-033 (`max_concurrent_admitted`, `disconnect_grace_seconds` tăng, `max_wait_minutes` tăng, `overload_guard_enabled`). ORGANIZER chọn `ordering_policy`/`access_policy_id`/`sales_phase_id`/`max_wait_minutes` khi room `DRAFT/SCHEDULED` · Không đổi `ordering_policy`, `access_policy_id`, `sales_phase_id`, `token_ttl_seconds` khi `OPEN/PAUSED` (BR-WRM-019); `overload_guard_enabled` chỉ OPERATOR, bắt buộc `reason` | Không | Có |
| PERM-WRM-007 `queue_room.transition` | queue_room → schedule/open/pause/resume/close | Organization / Platform | Conditional OR<br>Allow OP | Deny G, CU, VM, ST, AC, AN, AD, SA | ORGANIZER: `schedule`, `pause`, `resume`, `close` phòng của tổ chức; OPERATOR: mọi hành động, bắt buộc `reason` · Không mở lại phòng `CLOSED` | Không | Có |
| PERM-WRM-008 `queue_rate.update` | queue_room → update_rate | Organization / Platform | Conditional OR, OP | Deny G, CU, VM, ST, AC, AN, AD, SA | ORGANIZER: trong `[rate_min, rate_max]`; OPERATOR: ≤ `queue.admission_rate_hard_cap`, có `reason` · — | Không | Có |
| PERM-WRM-009 `queue_metrics.read` | queue_metrics → read | Organization / Platform | Organization OR<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, VM, ST, AC | ORGANIZER: phòng của tổ chức, xem qua SCR-WRM-007 (Organizer Portal, chỉ đọc); ANALYST: chỉ số liệu tổng hợp, không dữ liệu từng entry · — | Không | Không |
| PERM-WRM-010 `queue_entry.list.platform` | queue_entry → list | Platform | Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Có `caseRef` (incident/support); tra theo `queueCode` khách cung cấp (BR-WRM-031) · Chỉ trường đã che: `userId` rút gọn, `ipHash`, `risk_flags`; không email/SĐT | Không | Có (mỗi lần truy vấn) |
| PERM-WRM-011 `queue_entry.reject` | queue_entry → reject | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Entry `WAITING/ADMITTED`; `reasonCode ∈ {DUPLICATE, ABUSE}` + mô tả · Chỉ loại, không đổi thứ tự người khác | Không (cân nhắc 4-eyes khi loại hàng loạt — quyết định mở) | Có |
| PERM-WRM-012 `queue_policy.update.platform` | queue_policy → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Áp dụng cho room tạo **sau** thời điểm đổi · Không tác động room đang `OPEN` | Không | Có |
| PERM-WRM-013 `queue_entry.recall.own` | queue_entry → recall | Own | Own G, CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Entry `SKIPPED`, `now < recall_deadline`, `recall_count < max_recalls`, room `OPEN/PAUSED` (BR-WRM-024) · Không đổi khóa thứ tự; không recall entry của người khác | Không | Không (log kỹ thuật + event `queue.entry.recalled`) |

### SSA

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-SSA-001 `allocation.suggest` | `allocation` → `suggest` | Own (request gắn `user_id` của người gọi) | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Performance `ON_SALE` và khách thuộc sales phase đang mở (BR-SSA-015); admission token hợp lệ nếu phòng chờ hoạt động (BR-SSA-016); không bị tạm dừng (BR-SSA-021); trong rate limit (BR-SSA-017) · Chỉ một nhóm/request (BR-SSA-023); không giữ ghế; chế độ phải thuộc `enabledModes` (BR-SSA-030); chuỗi phương án thay thế ≤ 3 (BR-SSA-033) | Không | Không ghi audit log (khối lượng lớn); ghi `allocation_requests` |
| PERM-SSA-002 `allocation.evaluate` | `allocation` → `evaluate` | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Như PERM-SSA-001; ghế thuộc performance trong path · Tối đa `order.max_tickets` ghế/lần | Không | Ghi `allocation_requests` source `SSA_EVALUATE` |
| PERM-SSA-003 `allocation_request.read.own` | `allocation_request` → `read` | Own — request của người khác trả 404 (không lộ sự tồn tại) | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Request chưa quá `allocation.result_retention_hours` · Chỉ đọc tồn kho; API-SSA-013 không trả trạng thái cụ thể của ghế không khả dụng (BR-SSA-034) | Không | Không |
| PERM-SSA-004 `allocation_policy.read` | `allocation_policy` → `read` | Organization: sự kiện thuộc tổ chức; Platform: mọi sự kiện | Organization OR, VM, AN<br>Allow OP, AD, SA | Deny G, CU, ST, AC | — · Chỉ đọc | Không | Không |
| PERM-SSA-005 `allocation_policy.update` | `allocation_policy` → `update` | Sự kiện của tổ chức | Organization OR<br>Conditional SA | Deny G, CU, VM, ST, AC, OP, AN, AD | Sự kiện không ở `COMPLETED`, `ARCHIVED`, `CANCELLED`, `REFUND_PROCESSING`; nếu có performance `ON_SALE` thì bắt buộc `reason`. SUPER_ADMIN chỉ trong phiên break-glass có lý do, cảnh báo Super Admin khác · Không sửa được ràng buộc cứng hay bảng 7 chế độ cố định (BR-SSA-009, BR-SSA-030); chỉ bật/tắt chế độ (`BEST_AVAILABLE`, `BALANCED` luôn bật); chỉ áp dụng cho request mới | Không. Nếu sau này yêu cầu duyệt khi đổi trong lúc mở bán, dùng engine phê duyệt chung của MOD-01 (quyết định mở) | Bắt buộc: before/after, actor, reason |
| PERM-SSA-006 `allocation_policy.preview` | `allocation_policy` → `preview` | Sự kiện trong phạm vi | Organization OR, AN<br>Allow OP, SA | Deny G, CU, VM, ST, AC, AD | Performance có `performance_seats` (đã pre-materialize) · Không ghi log khách; log source `SSA_PREVIEW`; không hold | Không | Không |
| PERM-SSA-007 `allocation_policy.update.platform` | `allocation_policy` → `update` (scope platform) | Platform (dòng `event_id IS NULL`) | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Lý do bắt buộc · Như PERM-SSA-005 | Không (đề xuất two-person rule qua engine phê duyệt của MOD-01 — quyết định mở) | Bắt buộc |
| PERM-SSA-008 `allocation.suspend` | `allocation` → `suspend` (bao gồm resume) | Performance | Organization OR<br>Allow OP, SA | Deny G, CU, VM, ST, AC, AN, AD | `reason` bắt buộc · Không ảnh hưởng hold/đơn đang có; không chặn chọn ghế thủ công | Không (hành động phòng vệ, cần nhanh) | Bắt buộc; thông báo Organizer khi Operator thực hiện |
| PERM-SSA-009 `allocation_request.read` | `allocation_request` → `read` (log) | Organization hoặc Platform | Organization OR, AN<br>Allow OP<br>Conditional AD, SA | Deny G, CU, VM, ST, AC | ADMIN/SUPER_ADMIN chỉ khi gắn mã support case/incident · ORGANIZER/OPERATOR thấy `userId` che (masked); ANALYST thấy pseudonym; không ai thấy email/điện thoại qua API này (BR-SSA-020) | Không | Ghi audit khi ADMIN/SUPER_ADMIN truy cập |
| PERM-SSA-010 `allocation_metrics.read` | `allocation_metrics` → `read` | Organization hoặc Platform | Organization OR, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC | — · Chỉ số tổng hợp, không dữ liệu cá nhân | Không | Không |

### PRC

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-PRC-001 `price.read.public` | price → read | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Bảng giá PUBLISHED, performance công khai · Chỉ list price, không lộ rule | Không | Không |
| PERM-PRC-002 `price_table.create` | price_table → create | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Performance thuộc tổ chức, chưa `COMPLETED/CANCELLED` · — | Không | Có |
| PERM-PRC-003 `price_table.update` | price_table → update | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chỉ phiên bản `DRAFT` · Không sửa PUBLISHED (BR-PRC-027) | Không | Có |
| PERM-PRC-004 `price_table.publish` | price_table → publish | organization | Approval Required OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Phiên bản DRAFT hợp lệ; rate limit khi đang bán (BR-PRC-003) · — | **Có** khi bật DYNAMIC hoặc đổi trần/sàn (BR-PRC-013) | Có |
| PERM-PRC-005 `price_table.approve` | price_table → approve | organization / platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Người duyệt ≠ người gửi · Không sửa nội dung, chỉ duyệt/từ chối | — | Có |
| PERM-PRC-006 `price_rule.manage` | price_rule → manage | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Gắn phiên bản DRAFT · Tham số trong giới hạn nền tảng | Qua PERM-PRC-005 khi publish | Có |
| PERM-PRC-007 `pricing.freeze` | pricing → freeze | organization / platform | Organization OR<br>Allow OP<br>Conditional SA | Deny G, CU, VM, ST, AC, AN, AD | `reason` bắt buộc; SA qua break-glass · Không đổi giá hiện hành, không đổi lock | Không | Có, mức cao |
| PERM-PRC-008 `price_history.read` | price_history → read | theo assignment | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | — · Chỉ đọc (append-only) | Không | Không |
| PERM-PRC-009 `price_history.read.public` | price_history → read | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Performance công khai · Chỉ thời điểm, giá, nhóm lý do | Không | Không |
| PERM-PRC-010 `price_quote.create.own` | price_quote → create | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đăng nhập · Rate limit 30/phút/user; không reserve | Không | Không |
| ~~PERM-PRC-011~~ Deprecated `promotion.create` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion → create | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Event thuộc tổ chức · Trong giới hạn nền tảng | Không | Có |
| ~~PERM-PRC-012~~ Deprecated `promotion.update` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion → update | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | `DRAFT`; với `ACTIVE` chỉ: kết thúc sớm, giảm `quantityLimit`/`budget` không thấp hơn đã dùng · Không tăng lợi ích khi ACTIVE nếu chưa duyệt lại | Theo BR-PRC-026 | Có |
| ~~PERM-PRC-013~~ Deprecated `promotion.approve` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion → approve | organization / platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Người duyệt ≠ người tạo/gửi · — | — | Có |
| ~~PERM-PRC-014~~ Deprecated `promotion.suspend` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion → suspend | organization / platform | Organization OR<br>Conditional OP, AD | Deny G, CU, VM, ST, AC, AN, SA | OP: nghi gian lận/sự cố; AD: vi phạm chính sách nền tảng; `reason` bắt buộc · Redemption `RESERVED` hiện có được giữ tới khi đơn kết thúc | Không | Có |
| ~~PERM-PRC-015~~ Deprecated `voucher.issue` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | voucher → issue | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Promotion VOUCHER `SCHEDULED/ACTIVE` · ≤ 100.000 mã/lần | Không | Có |
| PERM-PRC-016 `voucher.apply.own` | voucher → apply | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đơn của chính mình, `PENDING_PAYMENT` đang tạo · Rate limit nhập mã 10/phút/user (chống dò mã) | Không | Có (lần thất bại) |
| ~~PERM-PRC-017~~ Deprecated `voucher.read.own` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | voucher → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Mã được gán cho user · — | Không | Không |
| ~~PERM-PRC-018~~ Deprecated `promotion_report.read` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion_report → read | theo assignment | Organization OR, AC, AN<br>Allow AD, SA | Deny G, CU, VM, ST, OP | — · Tổng hợp, không PII cho AN | Không | Không |
| ~~PERM-PRC-019~~ Deprecated `promotion.read` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion → read | theo assignment | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | — · — | Không | Không |
| PERM-PRC-020 `pricing_policy.platform.manage` | pricing_policy → manage | platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Áp dụng cho phiên bản/promotion tạo **sau** thời điểm đổi · — | Không | Có |
| PERM-PRC-021 `pricing_policy.manage` | pricing_policy → manage | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Suất diễn thuộc tổ chức; chỉ chính sách `DRAFT` · Tham số trong giới hạn nền tảng (BR-PRC-035, BR-PRC-036) | Qua PERM-PRC-023 trước khi áp dụng | Có |
| PERM-PRC-022 `pricing_policy.submit` | pricing_policy → submit | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chính sách `DRAFT` hợp lệ; rút được khi `PENDING_APPROVAL` · — | Tạo approval request ở MOD-01 | Có |
| PERM-PRC-023 `pricing_policy.approve` | pricing_policy → approve | organization / platform | Organization AC<br>Conditional AD | Deny G, CU, OR, VM, ST, OP, AN, SA | Kiểm tra bởi engine phê duyệt MOD-01; người duyệt ≠ người gửi; AD chỉ ở bước 2 khi vượt ngưỡng nền tảng · Không sửa nội dung, chỉ duyệt/từ chối | — | Có (MOD-01 + PRC) |
| PERM-PRC-024 `pricing_policy.retire` | pricing_policy → retire | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chính sách `APPROVED`/`ACTIVE`; `reason` ≥ 20 ký tự · Giá giữ ở mức hiện hành, không hoàn tác lịch sử | Không | Có |
| PERM-PRC-025 `pricing_policy.read` | pricing_policy → read | theo assignment | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | — · — | Không | Không |
| PERM-PRC-026 `price_adjustment.read` | price_adjustment → read | theo assignment | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | — · Chỉ đọc (append-only) | Không | Không |
| PERM-PRC-027 `pricing_analytics.read` | pricing_analytics → read | theo assignment | Organization OR, AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | — · Chỉ dữ liệu tổng hợp, không PII | Không | Không |
| PERM-PRC-028 `revenue_forecast.run` | revenue_forecast → run | theo assignment | Organization OR, AC, AN | Deny G, CU, VM, ST, OP, AD, SA | Suất có bảng giá `PUBLISHED` · Rate limit 10/phút/user | Không | Không |
| PERM-PRC-029 `price_simulation.run` | price_simulation → run | theo assignment | Organization OR, AN | Deny G, CU, VM, ST, AC, OP, AD, SA | — · Không ghi dữ liệu vận hành (BR-PRC-043); rate limit 10/phút/user | Không | Không |
| PERM-PRC-030 `price_snapshot.read` | price_snapshot → read | own / organization / assigned / platform | Own CU<br>Organization OR, AC<br>Conditional ST<br>Allow OP, AD, SA | Deny G, VM, AN | CU: đơn của mình; ST: đơn trong support case được phân công · Chỉ đọc; ẩn dữ liệu cá nhân ngoài cần thiết | Không | Có (khi không phải chủ đơn) |

### PAY

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-PAY-001 `wallet.read.own` | wallet → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Ví của chính user · — | — | Không |
| PERM-PAY-002 `wallet.topup.own` | wallet → topup | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | `payment.simulated_topup_enabled=true`; hạn mức BR-PAY-011 · Chỉ provider giả lập | — | Có (số tiền) |
| PERM-PAY-003 `payment.create.own` | payment → create | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đơn của chính user, `PENDING_PAYMENT`, BR-PAY-008 · Không truyền amount | — | Có |
| PERM-PAY-004 `payment.read.own` | payment → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · — | — | Không |
| PERM-PAY-005 `payment.read.organization` | payment → read | Organization | Organization OR, AC | Deny G, CU, VM, ST, OP, AN, AD, SA | Đơn thuộc sự kiện của tổ chức · Organizer thấy tên/email khách dạng che | — | Không |
| PERM-PAY-006 `payment.read.platform` | payment → read | Platform | Conditional AC, OP, AD, SA | Deny G, CU, OR, VM, ST, AN | Accountant platform: đầy đủ; Operator/Admin: PII che, cần `supportCaseId` hoặc `incidentId`; Super Admin: chỉ qua break-glass · Không xuất hàng loạt | — | Có (lý do truy cập) |
| PERM-PAY-007 `payment.recover` | payment → recover | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Payment `PENDING` > timeout hoặc refund `FAILED` · Không đổi số tiền, chỉ hỏi lại provider/lên lịch retry | — | Có |
| PERM-PAY-008 `refund.request.own` | refund → request | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Trong refund window (BR-PAY-017), vé chưa check-in · 1 yêu cầu mở/đơn | Theo ngưỡng BR-PAY-015 | Có |
| PERM-PAY-009 `refund.create` | refund → create | Organization (Organizer, Accountant org) / Platform | Approval Required OR, AC, OP, AD | Deny G, CU, VM, ST, AN, SA | `note` bắt buộc; Admin chỉ với `DISPUTE` · Không tự duyệt (SOD-01) | Luôn cần Accountant duyệt (thủ công) | Có |
| PERM-PAY-010 `refund.approve` | refund → approve | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Refund `PENDING_APPROVAL` trong scope; người duyệt ≠ người tạo (SOD-01) · Không vượt INV-005 | — | Có |
| PERM-PAY-011 `refund.read.own` | refund → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · — | — | Không |
| PERM-PAY-012 `refund.read` | refund → read | Organization / Platform | Organization OR, AC<br>Allow OP, AD | Deny G, CU, VM, ST, AN, SA | Operator/Admin: PII che · — | — | Không |
| PERM-PAY-013 `refund_batch.create` | refund_batch → create | Organization / Platform | Organization AC<br>Allow OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Nguồn hợp lệ (suất hủy, recovery plan duyệt, danh sách ≤ 10.000) · — | Cần PERM-PAY-014 | Có |
| PERM-PAY-014 `refund_batch.approve` | refund_batch → approve | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Người duyệt ≠ người tạo (SOD-01); batch tự động do hệ thống tạo: Accountant bất kỳ trong scope · — | — | Có |
| PERM-PAY-015 `refund_batch.control` | refund_batch → pause/resume/retry | Platform / Organization | Conditional AC<br>Allow OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Batch `RUNNING/PAUSED/COMPLETED_WITH_ERRORS` · Không đổi danh sách đơn sau khi duyệt | — | Có |
| PERM-PAY-016 `escrow.read` | escrow → read | Organization | Organization OR, AC | Deny G, CU, VM, ST, OP, AN, AD, SA | — · Organizer không thấy posting chi tiết | — | Không |
| PERM-PAY-017 `escrow.freeze` | escrow → freeze/unfreeze | Organization / Platform | Organization AC<br>Conditional OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Operator: chỉ khi có incident mở của suất diễn (MOD-12) · Unfreeze chỉ Accountant | — | Có |
| PERM-PAY-018 `fee_policy.read` | fee_policy → read | Organization / Platform | Organization OR<br>Allow AC, AD, SA | Deny G, CU, VM, ST, OP, AN | — · — | — | Không |
| PERM-PAY-019 `fee_policy.update` | fee_policy → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | `effectiveFrom` ≥ now + 1 giờ · Không hồi tố (BR-PAY-019) | — | Có (giá trị cũ/mới) |
| PERM-PAY-020 `ledger.read` | ledger → read | Organization / Platform | Organization AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Accountant tổ chức: tài khoản escrow/payable của tổ chức · Không có action ghi | — | Không |
| PERM-PAY-021 `reconciliation.run` | reconciliation → run | Organization / Platform | Allow AC, OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Không có run trùng phạm vi · — | — | Có |
| PERM-PAY-022 `reconciliation.read` | reconciliation → read | Organization / Platform | Allow AC, OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Operator: không thấy PII · — | — | Không |
| PERM-PAY-023 `reconciliation_item.resolve` | reconciliation_item → propose | Organization / Platform | Allow AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Item `OPEN` · Hành động chỉ trong tập cho phép (không "sửa trực tiếp") | Cần PERM-PAY-024 | Có |
| PERM-PAY-024 `reconciliation_item.approve` | reconciliation_item → approve | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Người duyệt ≠ người đề xuất (tương tự SOD-06) · — | — | Có |
| PERM-PAY-025 `wallet.read` | wallet → read | Platform | Conditional AC, OP, AD | Deny G, CU, OR, VM, ST, AN, SA | Accountant platform: đầy đủ số dư/giao dịch; Operator/Admin: PII che, bắt buộc `supportCaseId` (MOD-09) · Không xuất hàng loạt | — | Có (lý do truy cập) |
| PERM-PAY-026 `wallet.lock` | wallet → lock/unlock | Platform | Conditional AC, AD | Deny G, CU, OR, VM, ST, OP, AN, SA | Lý do 10–500 ký tự; chỉ mở ví `lock_source=MANUAL` (BR-PAY-038) · Không thay đổi số dư; không chặn tiền hoàn | — | Có (lý do, trước/sau) |
| PERM-PAY-027 `cancellation_fee_policy.update` | cancellation_fee_policy → update | Organization (sự kiện của tổ chức) | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Mỗi bậc ≤ `fee.cancellation_max_bps`; `effectiveFrom` ≥ now + 1 giờ · Không hồi tố (BR-PAY-043) | — | Có (giá trị cũ/mới) |
| PERM-PAY-028 `ledger.manage` | ledger → rebuild cache / close account | Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | `DRY_RUN` trước `APPLY`; đóng tài khoản khi số dư 0 · Không tạo/sửa posting (BR-PAY-046) | — | Có |
| PERM-PAY-029 `revenue.read` | revenue → read | Organization / Platform | Organization OR, AC<br>Conditional AN | Deny G, CU, VM, ST, OP, AD, SA | Analyst: chỉ số tổng hợp theo sự kiện, không PII, không danh sách giao dịch · — | — | Không |
| PERM-PAY-030 `settlement.create` | settlement → create/submit | Organization / Platform | Organization AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | BR-PAY-050 thỏa · Người lập không duyệt (SOD-01 mở rộng) | Cần PERM-PAY-032 qua engine MOD-01 | Có |
| PERM-PAY-031 `settlement.read` | settlement → read | Organization / Platform | Organization OR, AC | Deny G, CU, VM, ST, OP, AN, AD, SA | Organizer chỉ settlement của tổ chức mình · — | — | Không |
| PERM-PAY-032 `settlement.approve` | settlement → approve | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Dùng làm điều kiện người duyệt đủ tư cách trong approval policy của engine MOD-01; người duyệt ≠ người lập · — | — | Có (engine MOD-01 + audit PAY) |
| PERM-PAY-033 `settlement.payout` | settlement → payout | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Settlement `APPROVED`, số liệu không đổi · Chi trả mô phỏng, không chuyển tiền thật | — | Có |
| PERM-PAY-034 `finance_export.create` | finance_export → create | Organization / Platform | Conditional OR<br>Organization AC | Deny G, CU, VM, ST, OP, AN, AD, SA | Organizer: chỉ `EVENT_REVENUE`, `SETTLEMENT` của tổ chức mình; cần quyền đọc dữ liệu nguồn · ≤ 100.000 dòng, PII che (BR-PAY-051) | — | Có |
| PERM-PAY-035 `payment.orphan.resolve` | payment → resolve orphan | Platform / Organization | Conditional AC<br>Allow OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Payment `orphan_status=DETECTED`; lý do bắt buộc · Không tạo vé trực tiếp (chỉ phát lại sự kiện cho MOD-09) | — | Có |

### TKT

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-TKT-001 `ticket.read.own` | ticket → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | `owner_user_id = user` (vé `VOIDED` đã chuyển đi không còn hiển thị cho người cũ, chỉ trong lịch sử) · — | — | Không |
| PERM-TKT-002 `ticket.read.organization` | ticket → read | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Vé thuộc sự kiện của tổ chức · Tên chủ vé che; không email/phone | — | Không |
| PERM-TKT-003 `ticket.read.platform` | ticket → read | Platform | Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Operator/Admin: cần `supportCaseId` hoặc `incidentId`, PII che; Super Admin: chỉ break-glass · — | — | Có (lý do) |
| PERM-TKT-004 `ticket.qr.own` | ticket → qr | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé `ISSUED` · Rate limit 30 req/giờ/vé | — | Không |
| PERM-TKT-005 `ticket.download_pdf.own` | ticket → download_pdf | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé `ISSUED` · 10 lần/giờ/vé | — | Có |
| PERM-TKT-006 `ticket.transfer.own` | ticket → transfer | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | BR-TKT-017, BR-TKT-033 (gửi yêu cầu, hủy yêu cầu của mình) · Chỉ chủ vé hiện tại | — | Có |
| PERM-TKT-007 `ticket.reissue.own` | ticket → reissue | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | BR-TKT-016, `reissue_count < 3` · — | — | Có |
| PERM-TKT-008 `ticket.reissue` | ticket → reissue | Platform | Conditional OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | `reason` + `supportCaseId`; đổi ghế chỉ qua MOD-12 có offer `ACCEPTED` · Không tạo thêm vé cho ghế khác khi chưa có chấp thuận (INV-011) | — | Có |
| PERM-TKT-009 `ticket.revoke` | ticket → revoke | Organization / Platform | Conditional OR, OP, AD | Deny G, CU, VM, ST, AC, AN, SA | Lý do `FRAUD`/`DISPUTE` + ghi chú; vé chưa `CHECKED_IN` · Thu hồi do hoàn tiền chỉ hệ thống thực hiện | — (thông báo Accountant để xử lý tiền theo MOD-08) | Có |
| PERM-TKT-010 `ticket_ownership.read` | ticket_ownership → read | Own / Organization / Platform | Own CU<br>Organization OR<br>Conditional OP, AD | Deny G, VM, ST, AC, AN, SA | Operator/Admin: cần case id · PII che ngoài Own | — | Có (ngoài Own) |
| PERM-TKT-011 `ticket.verify.assigned` | ticket → verify | Assigned | Assigned ST | Deny G, CU, OR, VM, AC, OP, AN, AD, SA | Assignment `ACTIVE`, đúng suất diễn (và cổng nếu gán cổng) · Chỉ thấy tên che, ghế, hạng, trạng thái | — | Có (bản ghi `checkins`) |
| PERM-TKT-012 `ticket.checkin.assigned` | ticket → checkin | Assigned | Assigned ST | Deny G, CU, OR, VM, AC, OP, AN, AD, SA | Như trên + trong cửa sổ check-in · Không sửa đơn, không hoàn tiền, không đổi ghế (SOD-05) | — | Có |
| PERM-TKT-013 `checkin_stats.read` | checkin_stats → read | Theo cột | Organization OR, AN<br>Conditional VM<br>Assigned ST<br>Allow OP, AD, SA | Deny G, CU, AC | Dữ liệu tổng hợp · Không PII | — | Không |
| PERM-TKT-014 `gate.manage` | gate → sync/update | Organization / Venue | Organization OR, VM | Deny G, CU, ST, AC, OP, AN, AD, SA | Suất diễn của tổ chức / tại địa điểm thuộc scope; cổng sinh từ `venue_gates` (BR-TKT-047) · Không xóa cổng đã có check-in (chỉ `INACTIVE`); không tạo cổng ngoài danh mục địa điểm | — | Có |
| PERM-TKT-015 `staff_assignment.manage` | staff_assignment → create/revoke | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Staff là thành viên tổ chức; suất diễn chưa kết thúc + 24 h · Không tự phân công cho chính mình nếu không có role STAFF | — | Có |
| PERM-TKT-016 `checkin_offline.manage` | gate → enable_offline | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Theo yêu cầu của Organizer; ghi lý do · Cửa sổ offline ≤ 30 phút | — | Có |
| PERM-TKT-017 `ticket_signing_key.rotate` | ticket_signing_key → rotate | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Lý do bắt buộc; `compromised=true` kích hoạt tăng `qr_version` · Không xem/xuất khóa riêng | — | Có + cảnh báo Super Admin khác |
| PERM-TKT-018 `checkin.read` | checkin → read | Organization / Assigned / Platform | Organization OR<br>Assigned ST<br>Allow OP, AD | Deny G, CU, VM, AC, AN, SA | Bao gồm lịch sử xác thực theo vé (FEAT-TKT-021, API-TKT-043); Operator/Admin cần `supportCaseId` hoặc `incidentId` (BR-TKT-039) · PII che | — | Có (Operator/Admin) |
| PERM-TKT-019 `ticket.attendee.update.own` | ticket → update_attendee | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé `ISSUED`, trước hạn chót (BR-TKT-029) · — | — | Có |
| PERM-TKT-020 `ticket.email.resend.own` | ticket → resend_email | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé `ISSUED`; email đã xác thực · 3 lần/giờ/vé | — | Có |
| PERM-TKT-021 `ticket.transfer.respond.own` | ticket_transfer → accept/decline | Own (người nhận của transfer) | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Transfer `PENDING`, chưa hết hạn; tài khoản không bị khóa · Không chấp nhận hộ người khác | — | Có |
| PERM-TKT-022 `ticket.checkin_manual.assigned` | ticket → checkin_manual | Assigned | Assigned ST | Deny G, CU, OR, VM, AC, OP, AN, AD, SA | Như PERM-TKT-012; bước xem trước bắt buộc (BR-TKT-034) · 20 lượt/phút/thiết bị; khóa 5 phút sau 5 lần sai | — | Có (bản ghi `checkins`) |
| PERM-TKT-023 `checkin_exception.request.assigned` | checkin_exception → request | Assigned | Assigned ST | Deny G, CU, OR, VM, AC, OP, AN, AD, SA | Lượt quét gốc của chính Staff ≤ 10 phút, lý do được phép (BR-TKT-035) · Không tự duyệt | — (tạo approval request) | Có |
| PERM-TKT-024 `checkin_exception.approve` | checkin_exception → approve/reject | Organization / Platform | Organization OR<br>Allow OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Quyết định qua engine phê duyệt MOD-01; người duyệt ≠ người yêu cầu · Không duyệt lý do ngoài danh sách; không vượt INV-006 | Đây là bước phê duyệt | Có |
| PERM-TKT-025 `gate_dispatch.manage` | gate_dispatch → create/cancel | Organization / Venue / Platform | Organization OR<br>Conditional VM<br>Allow OP | Deny G, CU, ST, AC, AN, AD, SA | Suất trong cửa sổ check-in; cổng đích `ACTIVE` (BR-TKT-037) · Thời hạn 5–120 phút | — | Có |
| PERM-TKT-026 `scan_anomaly.read` | scan_anomaly → read/acknowledge | Organization / Platform | Organization OR<br>Allow OP, AD<br>Conditional AN | Deny G, CU, VM, ST, AC, SA | — · PII che | — | Có (xử lý cảnh báo) |
| PERM-TKT-027 `support_case.manage.own` | support_case → create/reply/attach/withdraw/reopen/rate | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đối tượng liên kết thuộc khách (BR-TKT-040) · 5 case mới/ngày; không gửi ghi chú nội bộ | — | Có |
| PERM-TKT-028 `support_case.read` | support_case → read | Theo cột | Organization OR<br>Assigned ST<br>Conditional AC, AD<br>Allow OP | Deny G, CU, VM, AN, SA | — · Ghi chú nội bộ chỉ người xử lý thấy; Organizer không thấy ghi chú nội bộ | — | Có (Operator/Admin) |
| PERM-TKT-029 `support_case.handle` | support_case → self_assign/reply/attach/transition/resolve | Assigned / Organization / Platform | Assigned ST<br>Conditional AC, AD<br>Allow OP | Deny G, CU, OR, VM, AN, SA | BR-TKT-041 · Không thực hiện hoàn tiền/cấp lại trong TKT case — hành động ở module sở hữu với quyền riêng (SOD-05, SOD-01) | — | Có |
| PERM-TKT-030 `support_case.assign` | support_case → assign/reassign | Platform | Allow OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | Người được gán có PERM-TKT-029 trong scope của case · — | — | Có |
| PERM-TKT-031 `support_case.escalate` | support_case → escalate | Assigned / Organization / Platform | Assigned ST<br>Conditional AC<br>Allow OP | Deny G, CU, OR, VM, AN, AD, SA | Lý do bắt buộc (BR-TKT-042) · Tối đa cấp 3 | — | Có |
| PERM-TKT-032 `support_satisfaction.read` | support_satisfaction → read | Theo cột | Organization OR, AN<br>Allow OP, AD | Deny G, CU, VM, ST, AC, SA | Dữ liệu tổng hợp · Không PII, không nội dung case | — | Không |

### RSL

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-RSL-001 `resale_listing.create.own` | resale_listing → create | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé thuộc mình, eligible (BR-RSL-001..003, 027, 032) · Không tạo hộ người khác | — | Có |
| PERM-RSL-002 `resale_listing.cancel.own` | resale_listing → cancel | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Listing `ACTIVE` · Không hủy `RESERVED` | — | Có |
| PERM-RSL-003 `resale_listing.update.own` | resale_listing → update | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Listing `ACTIVE`, giá ≤ trần hiện hành · Chỉ trường `priceVnd` | — | Có |
| PERM-RSL-004 `resale_listing.list` | resale_listing → list | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Sự kiện bật resale · Không trả PII người bán (BR-RSL-033) | — | Không |
| PERM-RSL-005 `resale_listing.read.own` | resale_listing → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · — | — | Không |
| PERM-RSL-006 `resale_listing.read.organization` | resale_listing → read | Organization / Platform | Organization OR, AC<br>Conditional OP<br>Allow AD, SA | Deny G, CU, VM, ST, AN | Operator: chỉ khi có incident/support case đang mở · Người bán hiển thị dạng che (masked) | — | Có (Operator, Admin) |
| PERM-RSL-007 `resale_policy.update.organization` | resale_policy → update | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Sự kiện thuộc tổ chức, chưa kết thúc · Ratio ≤ trần nền tảng (BR-RSL-005) | — | Có |
| PERM-RSL-008 `resale_policy.update.platform` | resale_policy → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | — · 1.00 ≤ ratio ≤ 2.00 | — | Có + cảnh báo |
| PERM-RSL-009 `resale_listing.purchase` | resale_listing → purchase | Own | Conditional CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Buyer ≠ seller (BR-RSL-008), dưới giới hạn (BR-RSL-026) · — | — | Có |
| PERM-RSL-010 `resale_transaction.read.own` | resale_transaction → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Là buyer hoặc seller · Bên kia hiển thị masked | — | Không |
| PERM-RSL-011 `resale_transaction.cancel.own` | resale_transaction → cancel | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Là buyer, giao dịch `PAYMENT_PENDING` · — | — | Có |
| PERM-RSL-012 `resale_transaction.read` | resale_transaction → read | Organization / Platform | Organization AC<br>Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AN | Operator/Admin/SA: dữ liệu masked; xem đầy đủ chỉ khi gắn support case · — | — | Có |
| PERM-RSL-013 `resale_escrow.read` | resale_escrow → read | Organization / Platform | Organization AC<br>Allow SA | Deny G, CU, OR, VM, ST, OP, AN, AD | — · Chỉ đọc | — | Có |
| PERM-RSL-014 `dispute.create.own` | dispute → create | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Là một bên, trong cửa sổ (BR-RSL-020) · 1 tranh chấp mở/giao dịch | — | Có |
| PERM-RSL-015 `dispute.read` | dispute → read | Own / Platform | Own CU<br>Conditional AC<br>Allow AD, SA | Deny G, OR, VM, ST, OP, AN | Accountant: chỉ tranh chấp `PENDING_APPROVAL` hoặc đã có quyết định tài chính · — | — | Có (role nền tảng) |
| PERM-RSL-016 `dispute.resolve` | dispute → resolve | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Không phải một bên, không là thành viên tổ chức BTC (BR-RSL-021) · Không tự duyệt hoàn tiền ≥ ngưỡng | Accountant khi ≥ ngưỡng | Có |
| PERM-RSL-017 `dispute.refund.approve` | dispute → approve | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | Người duyệt ≠ người quyết định (BR-RSL-022, SOD-01) · Chỉ approve/reject, không đổi số tiền | — | Có |
| PERM-RSL-018 `resale_saga.read` | resale_saga → read | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Masked PII | — | Không |
| PERM-RSL-019 `resale_saga.recover` | resale_saga → recover | Platform | Conditional OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | `COMPENSATE` chỉ trước SWAP (BR-RSL-016) · Không đổi số tiền, không chọn người nhận | — | Có + lý do |
| PERM-RSL-020 `resale_report.read.organization` | resale_report → read | Organization / Platform | Organization OR, AC<br>Conditional AN<br>Allow AD, SA | Deny G, CU, VM, ST, OP | Analyst: chỉ số liệu tổng hợp, nhóm ≥ 10 giao dịch · Không có danh tính | — | Không |
| PERM-RSL-021 `transfer_eligibility.read.own` | transfer_eligibility → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Vé thuộc người gọi · Không trả tín hiệu đầu cơ, chỉ mã lý do `ACCOUNT_RESTRICTED` | — | Không |
| PERM-RSL-022 `resale_risk_case.read` | resale_risk_case → read | Platform | Conditional OP<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Operator: chỉ khi gắn incident/support case đang mở, dữ liệu masked · Tín hiệu ngoài (AIM, FAE) chỉ hiển thị mã và điểm, không hiển thị feature thô | — | Có |
| PERM-RSL-023 `resale_risk_case.manage` | resale_risk_case → suspend / clear / confirm / create | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Không là một bên của giao dịch trong hồ sơ, không là thành viên tổ chức BTC liên quan (BR-RSL-043) · Không đổi số tiền, không đảo giao dịch đã SWAP | — | Có + lý do |

### AIM

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-AIM-001 `ml_dataset.create` | ml_dataset → create | Org / Platform | Conditional AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Analyst tổ chức: chỉ dữ liệu tổ chức mình; Analyst nền tảng: mọi nguồn · Chỉ qua view bút danh (BR-AIM-002, 003) | — | Có |
| PERM-AIM-002 `ml_dataset.read` | ml_dataset → read | Org / Platform | Conditional AN, AD, SA | Deny G, CU, OR, VM, ST, AC, OP | Admin/SA: chỉ metadata (không tải file) · Không xuất ra ngoài nền tảng | — | Có (tải file) |
| PERM-AIM-003 `ml_feature_dataset.create` | ml_feature_dataset → create | Org / Platform | Conditional AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Spec có trong registry · — | — | Có |
| PERM-AIM-004 `ml_training.run` | ml_training → run | Platform (họ mô hình nền tảng) / Org (họ mô hình tổ chức) | Conditional AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Dataset `READY`, họ mô hình đang bật · Giới hạn 3 job đồng thời/Analyst | — | Có |
| PERM-AIM-005 `ml_model_version.evaluate` | ml_model_version → evaluate | Theo scope họ mô hình | Allow AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | — · — | — | Có |
| PERM-AIM-006 `ml_model_version.request_promotion` | ml_model_version → request_promotion | Theo scope | Conditional AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Version `EVALUATED` vượt baseline · — | Cần PERM-AIM-007 | Có |
| PERM-AIM-007 `ml_model_version.approve` | ml_model_version → approve | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | Người duyệt ≠ người đề xuất ≠ người huấn luyện (BR-AIM-011). Từ đặc tả v2: quyết định thực hiện qua engine phê duyệt chung của MOD-01; chính sách phê duyệt `ML_MODEL_VERSION` yêu cầu người duyệt có permission này · Không sửa metric/artifact | Engine phê duyệt MOD-01 | Có |
| PERM-AIM-008 `ml_model.rollback` | ml_model → rollback | Platform | Conditional OP<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Operator: chỉ về version PRODUCTION liền trước, khi có incident/cảnh báo · Chỉ về version từng `PRODUCTION` (BR-AIM-013) | — | Có + lý do |
| PERM-AIM-009 `prediction.read.organization` | prediction → read | Organization | Organization OR, AN<br>Conditional AC, OP<br>Allow AD, SA | Deny G, CU, VM, ST | Accountant: chỉ `REVENUE_FORECAST`; Operator: `SELLOUT_TIME`, `QUEUE_ABANDONMENT`, `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`; Organizer/Analyst: mọi họ cấp tổ chức kể cả `PROMOTION_IMPACT`, phân tích hiệu quả giá (API-AIM-030) · Dự báo tổ chức khác → 404 (BR-AIM-028) | — | Không |
| PERM-AIM-010 `prediction.read.platform` | prediction → read | Platform | Conditional OP, AN<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AC | Analyst: assignment PLATFORM; Operator: `QUEUE_ABANDONMENT`, `SELLOUT_TIME`, `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST` (cảnh báo bất thường từ đặc tả v2 đọc qua PERM-AIM-020) · `target_id` loại USER luôn là bút danh | — | Không |
| PERM-AIM-011 `anomaly_alert.acknowledge` | anomaly_alert → acknowledge | Platform | Allow OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | Ghi chú ≥ 20 ký tự · Không kích hoạt khóa tài khoản tự động (BR-AIM-019) | — | Có |
| PERM-AIM-012 `event_recommendation.read.own` | event_recommendation → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Có consent cá nhân hóa (BR-AIM-017) · — | — | Không |
| PERM-AIM-013 `event_recommendation.read.public` | event_recommendation → read | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | — · Không cá nhân hóa | — | Không |
| PERM-AIM-014 `customer_segment.read` | customer_segment → read | Org / Platform | Conditional OR, AN, AD, SA | Deny G, CU, VM, ST, AC, OP | Chỉ tổng hợp, nhóm ≥ `ml.min_group_size` (BR-AIM-004); Organizer: khách có giao dịch với tổ chức · Không có endpoint tra nhóm theo người | — | Không |
| PERM-AIM-015 `ml_policy.update` | ml_policy → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | — · Không xóa version/dataset ngoài retention | — | Có + cảnh báo |
| PERM-AIM-016 `ml_model.read` | ml_model → read | Platform / Org | Conditional OR<br>Allow OP, AN, AD, SA | Deny G, CU, VM, ST, AC | Organizer: model card của mô hình đang phục vụ dự báo sự kiện của mình · — | — | Không |
| PERM-AIM-017 `ml_pipeline.ingest` | ml_pipeline → ingest | System | — | Deny G, CU, OR, VM, ST, AC, OP, AN, AD, SA | Token job có chữ ký, gắn `jobId` · JWT người dùng bị từ chối | — | Có |
| PERM-AIM-018 `zone_recommendation.read` | zone_recommendation → read | — / Own | Allow G, OR, VM, ST, AC, OP, AN, AD, SA<br>Own CU | — | Cá nhân hóa chỉ khi role `CUSTOMER` có consent (BR-AIM-034); role khác nhận bản không cá nhân hóa · Không tạo hold (BR-AIM-035) | — | Không |
| PERM-AIM-019 `promotion_impact.simulate` | promotion_impact → simulate | Organization / Platform | Organization OR<br>Conditional AN | Deny G, CU, VM, ST, AC, OP, AD, SA | Organizer: sự kiện của tổ chức; Analyst: theo assignment, kết quả tổng hợp · Không đổi promotion/voucher (BR-AIM-037); ≤ 15 chương trình/lần | — | Không (kết quả lưu `predictions`) |
| PERM-AIM-020 `anomaly_alert.read` | anomaly_alert → read | Platform | Allow OP, AD, SA<br>Conditional AN | Deny G, CU, OR, VM, ST, AC | Analyst: chỉ `subjectPseudoId`, không `subjectUserId`/liên kết hồ sơ (BR-AIM-043) · Không xuất danh sách chủ thể ra ngoài | — | Có (xem chi tiết có `subjectUserId`) |
| PERM-AIM-021 `anomaly_alert.resolve` | anomaly_alert → assign, resolve | Platform | Allow OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | Ghi chú ≥ 20 ký tự; người được phân công phải có PERM-AIM-021 · Không kích hoạt hạn chế tự động (BR-AIM-019) | — | Có |
| PERM-AIM-022 `report.read` | report → read | Organization / Platform | Organization OR<br>Conditional AC, OP, AN<br>Allow AD, SA | Deny G, CU, VM, ST | Accountant: mẫu tài chính (`REVENUE_SUMMARY`, `REFUND_SUMMARY`) theo assignment; Operator: mẫu vận hành cấp nền tảng (hàng đợi, sự cố, bất thường, check-in); Analyst: mẫu tổng hợp/ẩn danh theo assignment · Mẫu chỉ hiển thị nếu role nằm trong `allowed_roles` của mẫu (BR-AIM-046) | — | Không |
| PERM-AIM-023 `report.run` | report → create_definition, schedule, run | Organization / Platform | Organization OR<br>Conditional AC, OP, AN<br>Allow AD | Deny G, CU, VM, ST, SA | Như PERM-AIM-022; người nhận phải cùng scope; ≤ 20 định nghĩa có lịch/người · Không chạy mẫu ngoài `allowed_roles` | — | Có (tạo/sửa/lưu trữ định nghĩa) |
| PERM-AIM-024 `report.export` | report_export → create, download | Organization / Platform | Organization OR<br>Conditional AC, OP, AN<br>Allow AD | Deny G, CU, VM, ST, SA | Như PERM-AIM-022; kiểm lại khi tải · Giới hạn dòng, link 15 phút, watermark (BR-AIM-049) | — | Có (mỗi lần tải) |
| PERM-AIM-025 `analytics_dashboard.read` | analytics_dashboard → read | Organization / Platform | Organization OR<br>Conditional AC, OP, AN<br>Allow AD, SA | Deny G, CU, VM, ST | Organizer: dashboard tổ chức/sự kiện của mình; Accountant: dashboard doanh thu theo assignment; Operator: tổng quan nền tảng; Analyst: số liệu tổng hợp theo assignment · Số liệu nhóm người < `ml.min_group_size` bị gộp | — | Không |

### RCV

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-RCV-001 `incident.report` | incident → report | Platform / Organization / Venue / Assigned | Organization OR, VM<br>Assigned ST<br>Allow OP | Deny G, CU, AC, AN, AD, SA | Performance chưa bắt đầu; ST chỉ với performance được phân công; VM chỉ venue của mình · Chỉ tạo `REPORTED`, không phong tỏa | Không | Có |
| PERM-RCV-002 `incident.read` | incident → read | Platform / Organization | Organization OR, VM, AC<br>Conditional ST<br>Allow OP, AD, SA | Deny G, CU, AN | ST: chỉ incident do chính mình báo cáo · PII che | Không | Không (đọc thường) |
| PERM-RCV-003 `incident.confirm` | incident → confirm | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident `REPORTED` · — | Không | Có |
| PERM-RCV-004 `incident.dismiss` | incident → dismiss | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | `REPORTED/ASSESSING`; lý do bắt buộc · Không dismiss khi đã có plan `PENDING_APPROVAL` trở đi | Không | Có |
| PERM-RCV-005 `affected_booking.read` | affected_booking → read | Own / Organization / Platform | Own CU<br>Organization OR, AC<br>Allow OP<br>Conditional AD, SA | Deny G, VM, ST, AN | AD, SA: chỉ khi gắn support case hoặc incident ID · PII che (email `n***@gmail.com`, SĐT 3 số cuối); AC chỉ thấy số tiền | Không | Có (xem danh sách) |
| PERM-RCV-006 `recovery_plan.create` | recovery_plan → create | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident `ASSESSING/PLANNING` · — | Không | Có |
| PERM-RCV-007 `recovery_plan.simulate` | recovery_plan → simulate | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Plan `DRAFT` · Dữ liệu dry-run ở schema `sim` (INV-012) | Không | Có |
| PERM-RCV-008 `recovery_plan.submit` | recovery_plan → submit | Platform | Approval Required OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Plan `SIMULATED`, dry-run còn hiệu lực · — | Có (PERM-RCV-010, PERM-RCV-011) | Có |
| PERM-RCV-009 `recovery_plan.read` | recovery_plan → read | Organization / Platform | Organization OR, AC<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AN | — · PII che | Không | Không |
| PERM-RCV-010 `recovery_plan.approve` | recovery_plan → approve | Organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Sự kiện thuộc tổ chức; người duyệt ≠ người tạo/trình (SOD-02) · — | Là bước duyệt | Có |
| PERM-RCV-011 `recovery_plan.approve_compensation` | recovery_plan → approve_compensation | Organization / Platform | Conditional AC | Deny G, CU, OR, VM, ST, OP, AN, AD, SA | `requiresFinancialApproval=true`; ≠ người tạo · — | Là bước duyệt | Có |
| PERM-RCV-012 `recovery_plan.reject` | recovery_plan → reject | Organization / Platform | Organization OR<br>Conditional AC | Deny G, CU, VM, ST, OP, AN, AD, SA | Plan `PENDING_APPROVAL`; AC chỉ khi phương án cần duyệt tài chính; comment bắt buộc · — | Không | Có |
| PERM-RCV-013 `recovery_plan.execute` | recovery_plan → execute | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Plan `APPROVED`, đủ mọi phê duyệt · Không thực thi plan mình đã duyệt (không xảy ra vì OP không có quyền duyệt) | Đã duyệt trước | Có |
| PERM-RCV-014 `recovery_plan.supersede` | recovery_plan → supersede | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Plan chưa `EXECUTING` · — | Không | Có |
| PERM-RCV-015 `recovery_plan.recompute` | recovery_plan → recompute | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Vòng < `max_recompute_rounds`; còn đủ thời gian · — | Plan con cần duyệt lại | Có |
| PERM-RCV-016 `recovery_offer.read.own` | recovery_offer → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | `owner_user_id = currentUser` · — | Không | Không |
| PERM-RCV-017 `recovery_offer.respond.own` | recovery_offer → respond | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Offer `OFFERED`, chưa quá hạn · Một lần | Không | Có |
| PERM-RCV-018 `recovery_offer.resend` | recovery_offer → resend | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Offer `OFFERED`; ≤ 3 lần gửi lại/offer · — | Không | Có |
| PERM-RCV-019 `recovery_report.generate` | recovery_report → generate | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident `RESOLVED` · — | Không | Có |
| PERM-RCV-020 `recovery_report.read` | recovery_report → read | Organization / Platform | Organization OR, VM, AC<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, ST | AN: chỉ bản tổng hợp ẩn danh · Không PII | Không | Không |
| PERM-RCV-021 `recovery_policy.update` | recovery_policy → update | Organization (event) / Platform | Conditional OR<br>Allow SA | Deny G, CU, VM, ST, AC, OP, AN, AD | OR: chỉ trong biên nền tảng, không có incident mở · AD không có quyền | Không | Có |
| PERM-RCV-022 `incident.close` | incident → close | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident `RESOLVED`, báo cáo đã sinh · — | Không | Có |
| PERM-RCV-023 `incident.classify` | incident → classify | Platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident chưa đóng; đổi `type`/`scopeType` chỉ khi chưa có plan từ `PENDING_APPROVAL`; lý do bắt buộc khi ghi đè gợi ý · — | Không | Có |
| PERM-RCV-024 `incident.assign` | incident → assign | Platform / Organization | Conditional OR<br>Allow OP | Deny G, CU, VM, ST, AC, AN, AD, SA | OR: chỉ thêm người phối hợp thuộc tổ chức sở hữu sự kiện, không đổi người xử lý chính · Assignee chính phải có PERM-RCV-003 | Không | Có |
| PERM-RCV-025 `incident.activity.create` | incident_activity → create | Platform / Organization / Assigned | Organization OR, VM<br>Assigned ST<br>Allow OP | Deny G, CU, AC, AN, AD, SA | ST: chỉ incident được phân công; VM: venue của mình · Append-only, không sửa/xóa | Không | Có (chính bản ghi activity) |
| PERM-RCV-026 `incident.dashboard.read` | incident_dashboard → read | Organization / Platform | Organization OR, VM, AC<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, ST | AN: chỉ số tổng hợp ẩn danh, không danh sách incident · Không PII | Không | Không |
| PERM-RCV-027 `incident.sales_pause` | incident → sales_pause | Platform / Organization | Organization OR<br>Allow OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Performance `ON_SALE`/`SALES_PAUSED`; lý do bắt buộc · Thực thi qua MOD-02 | Không | Có |
| PERM-RCV-028 `incident.maintenance_handover` | incident → maintenance_handover | Platform / Organization (venue) | Organization VM<br>Allow OP | Deny G, CU, OR, ST, AC, AN, AD, SA | Incident `SEAT_DAMAGE`/`STAGE_CHANGE`/`CAPACITY_REDUCTION`; booking của ghế đã giải quyết · Chỉ `BLOCKED → MAINTENANCE` qua BKG | Không | Có |
| PERM-RCV-029 `seat_map_change_impact.read` | seat_map_change_impact → read | Organization / Platform | Organization OR, VM<br>Allow OP<br>Conditional AD, SA | Deny G, CU, ST, AC, AN | AD, SA: chỉ khi là người duyệt bước của change request theo policy MOD-01 · Không PII | Không | Không |
| PERM-RCV-030 `recovery_refund_batch.request` | recovery_refund_batch → request | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Plan `APPROVED`/`EXECUTING` có số refund ≥ ngưỡng, hoặc incident hủy chưa có lô sau thời gian chờ · Lô do Accountant duyệt ở MOD-08 (PERM-PAY-014) | Có (ở MOD-08) | Có |
| PERM-RCV-031 `recovery_refund.read` | recovery_refund → read | Organization / Platform | Organization OR, AC<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AN | — · Chỉ số tiền và trạng thái, không dữ liệu thẻ/ví | Không | Không |
| PERM-RCV-032 `corrective_action.execute` | corrective_action → execute | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Incident `BOOKING_DATA_MISMATCH`; hành động khớp `discrepancy.kind` · Hành động tiền: approval request MOD-01 bước Accountant; đổi ghế khách: qua offer (INV-011) | Có (hành động tiền) | Có |

### LAB

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-LAB-001 `lab_scenario.create` | lab_scenario → create | platform | Allow OP, SA<br>LAB-C1 AN | Deny G, CU, OR, VM, ST, AC, AD | Module bật · Analyst chỉ `BENCHMARK` | Không | Có |
| PERM-LAB-002 `lab_scenario.read` | lab_scenario → read | platform | Allow OP, SA<br>LAB-C2 AN<br>Allow (chỉ đọc) AD | Deny G, CU, OR, VM, ST, AC | — · — | Không | Không |
| PERM-LAB-003 `lab_scenario.update` | lab_scenario → update | platform | Allow OP, SA<br>LAB-C1 AN | Deny G, CU, OR, VM, ST, AC, AD | `DRAFT` · `LOCKED` → version mới | Không | Có |
| PERM-LAB-004 `lab_scenario.archive` | lab_scenario → archive | platform | Allow OP, SA<br>LAB-C1 AN | Deny G, CU, OR, VM, ST, AC, AD | Không có run hoạt động · — | Không | Có |
| PERM-LAB-005 `lab_dataset.generate` | lab_dataset → generate | platform | Allow OP, SA<br>LAB-C3 AN | Deny G, CU, OR, VM, ST, AC, AD | Môi trường trong allowlist · Giới hạn kích thước | Không | Có |
| PERM-LAB-006 `lab_dataset.purge` | lab_dataset → purge | platform | Allow OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Không có run hoạt động dùng dataset · Giữ metadata | Không | Có |
| PERM-LAB-007 `lab_run.execute` | lab_run → execute | platform | Allow (destructive: Approval Required) OP, SA<br>LAB-C1 AN | Deny G, CU, OR, VM, ST, AC, AD | Môi trường rảnh; dataset `READY` · Destructive trên môi trường dùng chung cần PERM-LAB-008 của người khác | Có (destructive) | Có |
| PERM-LAB-008 `lab_run.approve` | lab_run → approve/reject | platform | LAB-C4 SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Run `CREATED` + `approval_status=PENDING`; quyết định thực hiện trong hàng chờ của **engine phê duyệt MOD-01** — chính sách `LAB_RUN` yêu cầu người duyệt có permission này · Không tự duyệt (engine kiểm tra người duyệt ≠ người đề xuất) | — | Có (audit của engine + `audit_logs` khi LAB nhận kết quả) |
| PERM-LAB-009 `lab_run.abort` | lab_run → abort | platform | Allow OP, SA<br>LAB-C5 AN | Deny G, CU, OR, VM, ST, AC, AD | Run `CREATED`/`RUNNING` · — | Không | Có |
| PERM-LAB-010 `lab_run.read` | lab_run → read | platform | Allow OP, SA<br>LAB-C2 AN<br>Allow (chỉ đọc) AD | Deny G, CU, OR, VM, ST, AC | — · — | Không | Không |
| PERM-LAB-011 `lab_result.compare` | lab_result → compare | platform | Allow OP, SA<br>LAB-C2 AN | Deny G, CU, OR, VM, ST, AC, AD | Run `COMPLETED` · 2–6 run | Không | Không |
| PERM-LAB-012 `lab_report.export` | lab_report → export | platform | Allow OP, AD, SA<br>LAB-C2 AN | Deny G, CU, OR, VM, ST, AC | Metadata đầy đủ · — | Không | Có |
| PERM-LAB-013 `lab_baseline.promote` | lab_baseline → promote | platform | Allow OP, SA<br>LAB-C1 AN | Deny G, CU, OR, VM, ST, AC, AD | Run đủ điều kiện (BR-LAB-016) · Một baseline mỗi (scenario, environment) | Không | Có |
| PERM-LAB-014 `lab_settings.manage` | lab_settings → manage | platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | — · Không sửa được allowlist môi trường (nằm trong file cấu hình triển khai) | Không | Có |
| PERM-LAB-015 `lab_result.ingest` | lab_result → ingest | environment | — | Deny G, CU, OR, VM, ST, AC, OP, AN, AD, SA | Run đã giao cho runner, token gắn `environmentId` của run · Chỉ API-LAB-015 | Không | Có (theo run) |

### OPS

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-OPS-001 `system_health.read` | `system_health` → `read` | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Tài khoản không bị khóa; có role assignment `PLATFORM` · Response không chứa hostname, connection string, phiên bản thư viện; chỉ tên thành phần + trạng thái + số đo tổng hợp | Không | Không audit từng lượt đọc (đọc thường xuyên, không nhạy cảm); ghi access log |
| PERM-OPS-002 `job.read` | `job` → `read` (gồm list, detail, queue summary) | Platform | Allow OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | — · `payload` được che theo whitelist field của từng queue (ví dụ chỉ hiện `orderId`, `refundBatchId`, không hiện email/số điện thoại); `lastError` cắt tối đa 2.000 ký tự, đã loại stack chứa secret | Không | Có — khi xem chi tiết job thuộc queue tài chính (`payment.*`) |
| PERM-OPS-003 `job.retry` | `job` → `retry` | Platform | Conditional OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Job ở `FAILED` hoặc `DEAD`; queue được đánh dấu `manualRetryAllowed=true` trong registry; nhập lý do 10–500 ký tự · Không sửa payload khi retry; không retry hàng loạt quá 100 job/lần (đề xuất); queue `payment.*` chỉ retry khi refund/payment liên quan vẫn ở trạng thái cho phép thử lại (`refunds.status = FAILED`) — kiểm tra bởi handler của MOD-08, không bởi OPS | Không (job retry chỉ chạy lại thao tác đã được phê duyệt trước đó ở module nghiệp vụ) | Bắt buộc: actor, jobId, queue, lý do, trạng thái trước/sau |
| PERM-OPS-004 `platform_config.read` | `platform_config` → `read` (feature flag, maintenance window, system limit) | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | Role assignment `PLATFORM` · Không trả giá trị secret (secret không nằm trong các bảng này — BR-OPS-002) | Không | Không audit lượt đọc |
| PERM-OPS-005 `feature_flag.update` | `feature_flag` → `update` | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | MFA (BR-OPS-028); lý do 10–500 ký tự; gửi `version` hiện tại (optimistic lock) · Chỉ cờ có trong registry; không tồn tại cờ tắt kiểm soát invariant (BR-OPS-030) | Không (đảo ngược được ngay); cờ `RELEASE` của module Phase 4–5 nên được bật theo kế hoạch phase | Bắt buộc: actor, flagKey, giá trị trước/sau, lý do |
| PERM-OPS-006 `maintenance_window.manage` | `maintenance_window` → `create`, `cancel`, `complete` | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | MFA; lý do bắt buộc; Admin chỉ tạo cửa sổ bắt đầu sau ≥ 24 giờ (đề xuất) và không được `emergency=true`; Super Admin được tạo khẩn cấp · Không chồng lấn sales phase đang/sắp mở (BR-OPS-031); không hủy cửa sổ đang `ACTIVE` (chỉ kết thúc) | Không; bảo trì khẩn cấp gửi cảnh báo tới các Super Admin khác (tương tự break-glass) | Bắt buộc |
| PERM-OPS-007 `system_limit.update` | `system_limit` → `update` | Platform | Conditional SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | MFA; lý do; giá trị trong khoảng an toàn `[min, max]` của registry; gửi `version` · Không áp dụng hồi tố lên hold/đơn/cấu hình đã tạo (BR-OPS-032) | Không (đề xuất); nếu sau này cần two-person rule thì dùng engine phê duyệt của MOD-01 | Bắt buộc: giá trị trước/sau, lý do |
| PERM-OPS-008 `notification_template.read` | `notification_template` → `read` (gồm preview) | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Preview chỉ dùng dữ liệu mẫu của registry, không dùng dữ liệu khách thật | Không | Không |
| PERM-OPS-009 `notification_template.manage` | `notification_template` → `create_version`, `activate` | Platform | Conditional AD, SA | Deny G, CU, OR, VM, ST, AC, OP, AN | MFA; chỉ biến trong danh sách cho phép (BR-OPS-036) · Không sửa phiên bản đã `ACTIVE`/`RETIRED`; không đổi `notification_type`, kênh mặc định hay tính "bắt buộc" (thuộc registry của module sở hữu) | Không | Bắt buộc: template_code, phiên bản, nội dung trước/sau (diff) |
| PERM-OPS-010 `notification.read.own` | `notification` → `read` | Own (`recipient_user_id = sub`) | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | Tài khoản không bị khóa · Không có tham số `userId` — luôn lấy từ token | Không | Không |
| PERM-OPS-011 `notification.update.own` | `notification` → `mark_read` | Own | Own CU, OR, VM, ST, AC, OP, AN, AD, SA | Deny G | — · Chỉ ghi `read_at`; không sửa nội dung, không xóa | Không | Không (thao tác cá nhân, tần suất cao) |
| PERM-OPS-012 `notification_delivery.read` | `notification_delivery` → `read` | Platform | Allow OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | — · Địa chỉ đích hiển thị dạng che (`n***@example.com`, `09*****123`); nội dung chỉ hiển thị tiêu đề, không hiển thị body có chứa mã vé/QR | Không | Có — khi mở chi tiết một delivery (đọc dữ liệu cá nhân) |
| PERM-OPS-013 `notification_delivery.resend` | `notification_delivery` → `resend` | Platform | Conditional OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | MFA; delivery ở `FAILED`; số lần gửi lại thủ công < 3 (đề xuất); lý do 10–500 ký tự · Không đổi địa chỉ đích hay nội dung; không gửi lại kênh người dùng đã tắt (trừ loại bắt buộc) | Không | Bắt buộc |
| PERM-OPS-014 `recovery_run.read` | `recovery_run` → `read` | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Không chứa tên host, connection string, đường dẫn bucket | Không | Không |

### GSO

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-GSO-001 `allocation_batch_item.submit.own` | allocation_batch_item → submit | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Batch `OPEN`, performance `ON_SALE`, admission token hợp lệ (nếu WRM bật) · 1 item hiệu lực/batch; không có hold CUSTOMER hiệu lực cùng suất | Không | Không (log ứng dụng) |
| PERM-GSO-002 `allocation_batch_item.withdraw.own` | allocation_batch_item → withdraw | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Item `QUEUED`, batch `OPEN` · — | Không | Không |
| PERM-GSO-003 `allocation_batch_item.read.own` | allocation_batch_item → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Item thuộc user · Không thấy item người khác, không thấy điểm của nhóm khác | Không | Không |
| PERM-GSO-004 `allocation_batch_item.respond.own` | allocation_batch_item → accept / decline | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Item `HELD`, hold chưa hết hạn · Accept cần `Idempotency-Key` | Không | Có (accept/decline) |
| PERM-GSO-005 `allocation_batch.create` | allocation_batch → create | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Sự kiện thuộc tổ chức; performance `SCHEDULED`/`ON_SALE`; không có batch `OPEN` cùng performance/type · Type `BEST_AVAILABLE`; `LOTTERY` chỉ do hệ thống tạo; `DRY_RUN` qua PERM-GSO-013. Cũng là quyền dùng để áp dụng chạy thử thành batch `DRAFT` (API-GSO-026) | Không | Có |
| PERM-GSO-006 `allocation_batch.configure` | allocation_batch → update | Organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | **Conditional:** batch `DRAFT` (BR-GSO-024) · Giá trị trong `allocation_solver_limits`; trọng số `revenue` ≤ `gso.max_revenue_weight`; chỉ chiến lược live (BR-GSO-039) | Không | Có (before/after) |
| PERM-GSO-007 `allocation_batch.open` | allocation_batch → open | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Batch `DRAFT`, performance `ON_SALE` · — | Không | Có |
| PERM-GSO-008 `allocation_batch.close` | allocation_batch → close | Organization / Platform | Organization OR<br>Conditional OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Batch `OPEN`. **Operator Conditional:** phải nhập lý do (sự cố, tải cao) · — | Không | Có |
| PERM-GSO-009 `allocation_batch.read` | allocation_batch → read, list | Organization / Platform | Organization OR<br>Conditional AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | **Accountant Conditional:** chỉ chỉ số doanh thu tổng hợp, scope Organization/Platform theo assignment. **Analyst Conditional:** dữ liệu ẩn danh (không user_id/email) · PII che (masked) với Operator/Admin/SA (role-overview §3) | Không | Có khi xem item chi tiết (PII masked) |
| PERM-GSO-010 `allocation_batch.approve` | allocation_batch → approve | Organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | **Conditional:** batch `PENDING_APPROVAL`, validator pass, trong `gso.approval_timeout_seconds` · Không phải Operator/Admin/SA | — (chính là bước duyệt) | Có |
| PERM-GSO-011 `allocation_batch.cancel` | allocation_batch → cancel | Organization / Platform | Conditional OR, OP | Deny G, CU, VM, ST, AC, AN, AD, SA | **Conditional:** batch ∈ {DRAFT, OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL}; Operator phải nhập lý do · Không hủy `COMMITTING`/`COMMITTED` (hold đã tạo do MOD-04 quản lý) | Không | Có |
| PERM-GSO-012 `allocation_batch.force_fallback` | allocation_batch → force_fallback | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | **Conditional:** batch `SOLVING`; có lý do · — | Không | Có |
| PERM-GSO-013 `allocation_dry_run.create` | allocation_dry_run → create | Organization / Platform | Organization OR<br>Allow OP<br>Conditional AN | Deny G, CU, VM, ST, AC, AD, SA | **Analyst Conditional:** nguồn là snapshot đã ẩn danh, dataset sinh tổng hợp hoặc `LIVE_INVENTORY` (chỉ dữ liệu ghế, nhu cầu ẩn danh); batch/performance nguồn thuộc scope · Kích thước ≤ `max_dry_run_seats`; chỉ ghi schema `lab` (INV-012) | Không | Có |
| PERM-GSO-014 `allocation_comparison.read` | allocation_comparison → read | Organization / Platform | Organization OR<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, VM, ST, AC | Analyst: theo scope assignment · Không chứa PII | Không | Không |
| PERM-GSO-015 `allocation_solver_limit.update` | allocation_solver_limit → update | Platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Giá trị trong khoảng an toàn ([validations.md](../../06-modules/15-global-seat-optimization/validations.md) §5) · Áp dụng cho batch tạo sau thời điểm cập nhật | Không (đề xuất two-person rule — quyết định mở) | Có (before/after) |
| PERM-GSO-016 `allocation_analysis.read` | allocation_analysis → read | Organization / Platform | Organization OR<br>Allow OP<br>Conditional AN | Deny G, CU, VM, ST, AC, AD, SA | Performance thuộc scope. **Analyst Conditional:** theo scope assignment; endpoint chỉ trả số tổng hợp · Rate limit `gso.analysis_rate_limit_per_minute` (BR-GSO-035) | Không | Không (chỉ đọc tổng hợp) |
| PERM-GSO-017 `allocation_objective_profile.manage` | allocation_objective_profile → create, update, archive | Organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Hồ sơ phạm vi tổ chức hoặc sự kiện thuộc tổ chức · Không sửa hồ sơ mẫu; trần `revenue` (BR-GSO-036) | Không | Có (before/after) |
| PERM-GSO-018 `allocation_objective_profile.read` | allocation_objective_profile → read, list | Organization / Platform | Organization OR<br>Allow OP<br>Conditional AN | Deny G, CU, VM, ST, AC, AD, SA | **Analyst Conditional:** theo scope assignment · — | Không | Không |
| PERM-GSO-019 `allocation_evaluation.read` | allocation_evaluation → read | Organization / Platform | Organization OR<br>Conditional AC, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST | **Accountant Conditional:** chỉ khối doanh thu tổng hợp. **Analyst Conditional:** không PII (endpoint không có PII) · — | Không | Không |

### FAE

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-FAE-001 `access_policy.read.public` | access_policy → read | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Policy `SCHEDULED`/`ACTIVE`/`PAUSED`/`CLOSED` · Chỉ trường công khai (chiến lược, tỉ lệ lớp, nguồn trọng số, commitment); áp dụng cả trang quy tắc công khai của sự kiện (API-FAE-047: mốc thời gian, giới hạn mua, tên nhóm khách có quyền, chính sách hạn chế và khiếu nại) | Không | Không |
| PERM-FAE-002 `access_policy.create` | access_policy → create | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Event thuộc tổ chức; `sales_phase` chưa bắt đầu · — | Không | Có |
| PERM-FAE-003 `access_policy.update` | access_policy → update | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Chỉ khi `status = DRAFT` (BR-FAE-003) · Không role nào sửa khi `SCHEDULED`/`ACTIVE`/`PAUSED`/`CLOSED` | Không | Có (diff before/after) |
| PERM-FAE-004 `access_policy.activate` | access_policy → activate | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Kích hoạt: DRAFT hợp lệ, có mô phỏng nếu Weighted/Hybrid (BR-FAE-016). Hủy kích hoạt: chỉ trước giờ mở bán · — | Không | Có |
| PERM-FAE-005 `access_policy.pause_emergency` | access_policy → pause_emergency | platform | Conditional OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Policy `ACTIVE` (pause) / `PAUSED` (resume); bắt buộc `reason`; SA chỉ qua break-glass · Không thay đổi nội dung policy (BR-FAE-019) | Không (thông báo Organizer ngay) | Có, mức cao |
| PERM-FAE-006 `access_policy.read` | access_policy → read | theo assignment | Organization OR, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC | — · Không lộ seed chưa reveal cho bất kỳ ai | Không | Không |
| PERM-FAE-007 `draw_entry.register.own` | draw_entry → register | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Draw `REGISTRATION_OPEN`; email + điện thoại đã xác minh; tài khoản không khóa · 1 entry/draw/người (BR-FAE-006); rate limit (BR-FAE-020) | Không | Có |
| PERM-FAE-008 `draw_entry.read.own` | draw_entry → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · Không xem entry người khác | Không | Không |
| PERM-FAE-009 `lottery_draw.execute` | lottery_draw → execute | organization / platform | Organization OR<br>Conditional OP | Deny G, CU, VM, ST, AC, AN, AD, SA | ORG: draw đúng trạng thái. OP: chỉ **retry** lần thực thi lỗi, cùng seed, cùng tập entry · Không ai chọn/đổi seed | Không | Có |
| PERM-FAE-010 `lottery_draw.publish` | lottery_draw → publish | organization | Organization OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Draw `DRAWN` · Sau publish: bất biến (BR-FAE-005) | Không | Có |
| PERM-FAE-011 `lottery_draw.verify` | lottery_draw → verify | — | Allow G, CU, OR, VM, ST, AC, OP, AN, AD, SA | — | Draw `PUBLISHED`/`COMPLETED` · Chỉ pseudonym, không PII | Không | Không |
| PERM-FAE-012 `policy_simulation.run` | policy_simulation → run | organization / platform | Organization OR, AN | Deny G, CU, VM, ST, AC, OP, AD, SA | ≤ 4 policy/run; hạn mức 20 run/ngày/tổ chức · Chỉ ghi schema `sim` (BR-FAE-015) | Không | Có |
| PERM-FAE-013 `fairness_report.read` | fairness_report → read | theo assignment | Organization OR, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC | — · Dữ liệu tổng hợp, ẩn cohort nhỏ (BR-FAE-017) | Không | Không |
| PERM-FAE-014 `fair_access_audit.read` | fair_access_audit → read | theo assignment | Organization OR<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC, AN | — · PII che (masked) | Không | Có (đọc audit cũng được ghi) |
| PERM-FAE-015 `draw_entry.exclude` | draw_entry → exclude | platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Draw `REGISTRATION_OPEN`/`REGISTRATION_CLOSED` (trước `DRAWN`); có `reason` + `evidenceRef` · Không loại/khôi phục sau khi thực thi (BR-FAE-007) | Không | Có |
| PERM-FAE-016 `quota_bucket.manage` | quota_bucket → manage | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Policy `DRAFT` · Σ capacity ≤ sức chứa tier (BR-FAE-011) | Không | Có |
| PERM-FAE-017 `access_policy_template.manage` | access_policy_template → manage | platform | Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN, AD | Thay đổi chỉ áp dụng cho policy kích hoạt **sau** thời điểm đổi; gồm cả giới hạn mua mặc định nền tảng và trần `fae.max_override_tickets_per_event` · Không ảnh hưởng policy đã `SCHEDULED`/`ACTIVE` hay giới hạn đã `LOCKED` | Không | Có |
| PERM-FAE-018 `purchase_limit.manage` | purchase_limit_policy → manage | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | Event thuộc tổ chức; policy giới hạn `DRAFT`/`PUBLISHED`; chưa đợt nào mở bán (BR-FAE-027); trước mốc công khai (BR-FAE-037) · Không nới vượt trần nền tảng | Không | Có (diff) |
| PERM-FAE-019 `purchase_allowance.read.own` | purchase_allowance → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · Chỉ hạn mức của chính mình | Không | Không |
| PERM-FAE-020 `purchase_entitlement.manage` | purchase_entitlement → manage | organization | Conditional OR | Deny G, CU, VM, ST, AC, OP, AN, AD, SA | `sales_phase` thuộc tổ chức, chưa kết thúc; thêm quyền chỉ trước khi đợt mở; thu hồi quyền chưa dùng bất kỳ lúc nào · Không xem được tài khoản ngoài danh sách đã nhập; kết quả ánh xạ chỉ dạng đếm | Không | Có |
| PERM-FAE-021 `risk_assessment.read` | risk_assessment → read | platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Bằng chứng PII che một phần (email, số điện thoại); Organizer/Analyst không có quyền này (BR-FAE-040) | Không | Có (đọc hồ sơ được ghi) |
| PERM-FAE-022 `risk_assessment.decide` | risk_assessment → decide | platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Assessment `OPEN`/`UNDER_REVIEW`; `reason` ≥ 20 ký tự; thời hạn ≤ 30 ngày (BR-FAE-032) · Không khóa tài khoản, không hủy đơn/vé (thuộc MOD-01/MOD-09) | Không | Có, mức cao |
| PERM-FAE-023 `access_restriction.lift` | access_restriction → lift | platform | Conditional OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | OP: hạn chế `ACTIVE`, có lý do; AD: chỉ khi xét lại khiếu nại (`ESCALATED`) · — | Không | Có |
| PERM-FAE-024 `access_status.read.own` | access_restriction → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · Chỉ lý do dạng phân loại, không thấy ngưỡng/trọng số | Không | Không |
| PERM-FAE-025 `verification_challenge.respond.own` | verification_challenge → respond | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Hạn chế `VERIFICATION_REQUIRED` `ACTIVE`, thử thách chưa hết hạn · Tối đa 5 lần sai mỗi thử thách | Không | Có |
| PERM-FAE-026 `access_appeal.create.own` | access_appeal → create | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Quyết định thuộc chính mình; trong thời hạn; chưa có khiếu nại mở (BR-FAE-033); xem xét lại chỉ một lần · — | Không | Có |
| PERM-FAE-027 `access_appeal.read.own` | access_appeal → read | own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · Không thấy danh tính người xét | Không | Không |
| PERM-FAE-028 `access_appeal.review` | access_appeal → review | platform | Conditional OP, AD | Deny G, CU, OR, VM, ST, AC, AN, SA | OP: khiếu nại `SUBMITTED`/`UNDER_REVIEW`, không phải người ra quyết định gốc; AD: chỉ `ESCALATED`, không phải người xét lần 1 (BR-FAE-034) · Không đổi kết quả bốc thăm đã công bố (BR-FAE-005) | Không | Có |
| PERM-FAE-029 `risk_rule_set.manage` | risk_rule_set → manage | platform | Conditional AD<br>Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN | AD: tạo phiên bản `DRAFT`, kích hoạt phiên bản đã được người khác rà soát (người kích hoạt ≠ người tạo); SA: Allow · Không áp dụng hồi tố cho quyết định đã có (BR-FAE-029) | Không (rà soát chéo trong module) | Có (diff) |
| PERM-FAE-030 `fairness_analytics.compare` | fairness_report → compare | theo assignment | Organization OR, AN<br>Allow OP, AD, SA | Deny G, CU, VM, ST, AC | Chỉ policy `CLOSED`/run `COMPLETED` trong phạm vi · Dữ liệu tổng hợp, ẩn cohort nhỏ (BR-FAE-017) | Không | Không |

### FRG

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-FRG-001 `fragmentation_snapshot.read` | fragmentation_snapshot → read | Organization / Venue / Platform | Organization OR<br>Conditional¹ VM<br>Allow OP, AD, SA<br>Organization / Allow² AN | Deny G, CU, ST, AC | Performance thuộc scope · Chỉ đọc; không trả PII (không có) | Không | Không (đọc thường) |
| PERM-FRG-002 `fragmentation_snapshot.create` | fragmentation_snapshot → create | Organization / Platform | Organization OR<br>Allow OP, SA | Deny G, CU, VM, ST, AC, AN, AD | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` · 1 RUNNING/performance; ≥ 60 s giữa 2 lần (BR-FRG-013) | Không | Có (`FRG_SNAPSHOT_REQUESTED`) |
| PERM-FRG-003 `fragmentation_heatmap.read` | fragmentation_heatmap → read | Organization / Venue / Platform | Organization OR<br>Conditional¹ VM<br>Allow OP, AD, SA<br>Organization / Allow² AN | Deny G, CU, ST, AC | Như PERM-FRG-001 · Chỉ ghế có số | Không | Không |
| PERM-FRG-004 `fragmentation_impact.evaluate` | fragmentation_impact → evaluate | Organization / Platform | Organization OR<br>Allow OP<br>Organization / Allow² AN | Deny G, CU, VM, ST, AC, AD, SA | Ghế ứng viên cùng performance trong scope · Rate limit 60 req/phút/user; không tạo hold | Không | Không |
| PERM-FRG-005 `fragmentation_forecast.read` | fragmentation_forecast → read | Organization / Platform | Organization OR<br>Conditional³ AC<br>Allow OP, AD, SA<br>Organization / Allow² AN | Deny G, CU, VM, ST | Snapshot có forecast · Accountant chỉ trường tổng tiền | Không | Không |
| PERM-FRG-006 `fragmentation_recommendation.read` | fragmentation_recommendation → read | Organization / Platform | Organization OR<br>Allow OP, AD, SA<br>Organization / Allow² AN | Deny G, CU, VM, ST, AC | — · — | Không | Không |
| PERM-FRG-007 `fragmentation_recommendation.decide` | fragmentation_recommendation → decide | Organization / Platform | Organization OR<br>Conditional⁴ OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Đề xuất `PROPOSED`, chưa hết hạn · Chấp nhận **không** áp dụng thay đổi; áp dụng cần quyền của module đích (ví dụ quyền cập nhật giá của PRC) | Không ở FRG (phê duyệt nằm ở module đích nếu có) | Có (`FRG_RECOMMENDATION_DECIDED`, lý do) |
| PERM-FRG-008 `fragmentation_policy.update` | fragmentation_policy → update | Organization (event) / Platform | Organization⁵ OR<br>Allow⁵ SA | Deny G, CU, VM, ST, AC, OP, AN, AD | Giá trị hợp lệ ([validations.md](../../06-modules/17-predictive-seat-fragmentation/validations.md)) · Không hồi tố; ghi `policy_version` | Không | Có (giá trị cũ/mới) |
| PERM-FRG-009 `fragmentation_report.export` | fragmentation_report → export | Organization / Platform | Organization OR<br>Conditional³ AC<br>Allow OP<br>Organization / Allow² AN | Deny G, CU, VM, ST, AD, SA | Snapshot `COMPLETED` · Accountant: bản xuất chỉ cột tiền tổng hợp | Không | Có (`FRG_REPORT_EXPORTED`) |
| PERM-FRG-010 `fragmentation_alert.read` | fragmentation_alert → read | Organization / Venue / Platform | Organization OR<br>Conditional¹ VM<br>Allow OP, AD, SA<br>Organization / Allow² AN | Deny G, CU, ST, AC | Performance trong scope · Chỉ số tổng hợp theo khu vực, không PII | Không | Không |
| PERM-FRG-011 `fragmentation_alert.acknowledge` | fragmentation_alert → acknowledge | Organization / Platform | Organization OR<br>Allow OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Cảnh báo `OPEN`, performance trong scope · Xác nhận không đổi tồn kho, giá hay chính sách; không đóng được cảnh báo khi điều kiện còn (chỉ hệ thống chuyển `RESOLVED`/`EXPIRED`) | Không | Có (`FRG_ALERT_ACKNOWLEDGED`, ghi chú) |

### REC

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-REC-001 `recommendation_profile.read.own` | recommendation_profile → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Đã đăng nhập · — | Không | Không |
| PERM-REC-002 `recommendation_profile.update.own` | recommendation_profile → update | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | `version` khớp · Nhu cầu tiếp cận cần đồng ý (BR-REC-024) | Không | Có (không ghi giá trị nhạy cảm) |
| PERM-REC-003 `recommendation_profile.delete.own` | recommendation_profile → delete | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | — · Ẩn danh hóa log | Không | Có |
| PERM-REC-004 `recommendation.request` | recommendation → request | Own (phiên) | Conditional² G<br>Allow CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Performance `ON_SALE`; admission token khi cần; REC bật · Rate limit (BR-REC-018) | Không | Không (log nghiệp vụ trong `recommendation_logs`) |
| PERM-REC-005 `recommendation.explain.own` | recommendation → explain | Own (phiên) | Conditional² G<br>Own CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Phiên còn hạn · Không lộ dữ liệu khách khác (BR-REC-008) | Không | Không |
| PERM-REC-006 `recommendation.compare.own` | recommendation → compare | Own (phiên) | Conditional² G<br>Own CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | 2–4 option cùng phiên · — | Không | Không |
| PERM-REC-007 `recommendation_log.read.own` | recommendation_log → read | Own | Own CU | Deny G<br>Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Trong retention · — | Không | Không |
| PERM-REC-008 `recommendation_preset.manage` | recommendation_preset → create/update | Organization / Platform | Organization / Allow³ AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Preset `DRAFT` · Không sửa preset `ACTIVE` (tạo version mới) | Không | Có |
| PERM-REC-009 `recommendation_preset.activate` | recommendation_preset → activate/retire | Organization / Platform | Organization⁴ OR<br>Approval Required⁵ AN<br>Allow⁴ SA | Deny G, CU, VM, ST, AC, OP, AD | Preset `PENDING_ACTIVATION`; người duyệt ≠ người tạo · Không áp dụng hồi tố cho phiên đang mở (BR-REC-017) | Có (two-person) | Có |
| PERM-REC-010 `recommendation_log.read.aggregate` | recommendation_log → read | Organization / Platform | Organization OR<br>Allow⁶ OP<br>Organization / Allow³ AN | Deny G, CU, VM, ST, AC, AD, SA | Nhóm ≥ 50 phiên · Chỉ `subject_ref` băm, không `user_id` (BR-REC-015) | Không | Có (truy vấn export) |
| PERM-REC-011 `recommendation.evaluate_offline` | recommendation → evaluate_offline | Organization / Platform | Organization / Allow³ AN | Deny G, CU, OR, VM, ST, AC, OP, AD, SA | Log trong retention · Chạy trong LAB, dữ liệu tách schema (INV-012) | Không | Có |
| PERM-REC-012 `recommendation_setting.update` | recommendation_setting → update | Organization / Platform | Conditional⁷ OR<br>Allow OP, SA | Deny G, CU, VM, ST, AC, AN, AD | Lý do bắt buộc khi tắt lúc đang bán · Không ảnh hưởng chọn ghế thủ công | Không | Có |
| PERM-REC-013 `recommendation.what_if.own` | recommendation → what_if | Own (phiên) | Conditional² G<br>Own CU | Deny¹ OR, VM, ST, AC, OP, AN, AD, SA | Phiên còn hạn; REC ở chế độ `ENABLED` · Chỉ đọc; `OTHER_PERFORMANCE` chỉ trả tóm tắt, không vượt phòng chờ (BR-REC-032); tính vào rate limit | Không | Không (log `WHATIF`) |
| PERM-REC-014 `recommendation_log.read.pseudonymized` | recommendation_log → read | Organization / Platform | Organization OR<br>Organization / Allow³ AN | Deny G, CU, VM, ST, AC, OP, AD, SA | Bộ lọc bao ≥ 50 phiên, trong retention · Chỉ `subject_ref`, không `user_id`, không chi tiết tiếp cận (BR-REC-033) | Không | Có (mọi truy vấn qua `AuditService`) |

### TWN

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-TWN-001 `simulation_scenario.create` | simulation_scenario → create | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Nguồn (performance/seat map) thuộc scope · Số ghế ≤ `simulation.max_seats` | Không | Có |
| PERM-TWN-002 `simulation_scenario.read` | simulation_scenario → read | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN<br>Allow (chỉ đọc) AD, SA | Deny G, CU, ST, AC | — · Không trả snapshot thô cho Admin | Không | Không |
| PERM-TWN-003 `simulation_scenario.update` | simulation_scenario → update | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Scenario `DRAFT` · `LOCKED` → phải tạo version mới | Không | Có |
| PERM-TWN-004 `simulation_scenario.archive` | simulation_scenario → archive | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Không có run `RUNNING`/`PAUSED` · — | Không | Có |
| PERM-TWN-005 `simulation_run.start` | simulation_run → start | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Scenario không `ARCHIVED` · Quota `simulation.max_concurrent_runs_per_org` | Không | Có |
| PERM-TWN-006 `simulation_run.control` | simulation_run → pause/resume/cancel/set_speed | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Trạng thái hợp lệ · Operator được hủy run của mọi tổ chức khi quá tải worker (audit lý do) | Không | Có (cancel) |
| PERM-TWN-007 `simulation_run.read` | simulation_run → read | organization / platform | Organization OR<br>TWN-C1 VM<br>TWN-C2 AC<br>Allow OP<br>Organization / Allow (TWN-C5) AN<br>Allow (chỉ đọc) AD, SA | Deny G, CU, ST | — · Accountant chỉ phần doanh thu | Không | Không |
| PERM-TWN-008 `simulation_run.compare` | simulation_run → compare | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Mọi run trong scope · 2–4 run | Không | Không |
| PERM-TWN-009 `simulation_report.export` | simulation_report → export | organization / platform | Organization OR<br>TWN-C1 VM<br>TWN-C2 AC<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AD, SA | Run đã kết thúc · Accountant chỉ phần doanh thu | Không | Có |
| PERM-TWN-010 `simulation_incident.configure` | simulation_incident → configure | organization / platform | TWN-C3 OR<br>Allow OP<br>TWN-C4 AN | Deny G, CU, VM, ST, AC, AD, SA | Scenario `DRAFT` · Loại sự cố theo role | Không | Có |
| PERM-TWN-011 `simulation_recovery.dry_run` | simulation_recovery → dry_run | platform | Allow OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | Recovery plan `DRAFT`, người yêu cầu là người tạo plan hoặc Operator được phân công incident · Không tự thay đổi trạng thái plan (MOD-12 làm) | Không | Có |
| PERM-TWN-012 `simulation_decision.create` | simulation_decision → create | organization / platform | Organization OR<br>TWN-C1 VM<br>Allow OP<br>Organization / Allow (TWN-C5) AN | Deny G, CU, ST, AC, AD, SA | Mọi ứng viên trong scope · 1–4 ứng viên | Không | Có |
| PERM-TWN-013 `simulation_decision.read` | simulation_decision → read | organization / platform | Organization OR<br>TWN-C1 VM<br>TWN-C2 AC<br>Allow OP<br>Organization / Allow (TWN-C5) AN<br>Allow (chỉ đọc) AD, SA | Deny G, CU, ST | — · Accountant chỉ doanh thu – chi phí; dùng cho cả lịch sử mô phỏng (FEAT-TWN-021) | Không | Không |
| PERM-TWN-014 `simulation_config.promote` | simulation_config → promote / withdraw | organization / event | Organization + Approval Required OR<br>TWN-C6 + Approval Required OP | Deny G, CU, VM, ST, AC, AN, AD, SA | Run `COMPLETED`, không drift, trạng thái đích hợp lệ (BR-TWN-031..034) · Không tự duyệt; không ghi bảng vận hành | **Có** — engine phê duyệt MOD-01 | Có |
| PERM-TWN-015 `simulation_config_promotion.read` | simulation_config_promotion → read | organization / platform | Organization OR<br>Allow OP<br>Organization / Allow (TWN-C5) AN<br>Allow (chỉ đọc) AD, SA | Deny G, CU, VM, ST, AC | — · — | Không | Không |

### TTM

| PERM và code | Resource → Action | Scope | Cấp theo role | Deny | Điều kiện và giới hạn | Phê duyệt | Audit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PERM-TTM-001 `event_timeline.read` | event_timeline → read | Platform; AC: Organization/Platform | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: chỉ aggregate Order/Payment/Refund (tài chính) · PII che | Không | Có |
| PERM-TTM-002 `transaction.search` | transaction → search | như trên | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | Có khóa hẹp (BR-TTM-016) · PII che; userId lưu hash trong audit | Không | Có |
| PERM-TTM-003 `state_snapshot.create` | state_snapshot → create | Platform | Allow OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Projector có sẵn · — | Không | Có |
| PERM-TTM-004 `state_snapshot.read` | state_snapshot → read | như PERM-TTM-001 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: tài chính · PII che | Không | Có |
| PERM-TTM-005 `state.reconstruct` | state → reconstruct | như PERM-TTM-001 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: tài chính · PII che | Không | Có |
| PERM-TTM-006 `state.compare` | state → compare | như PERM-TTM-001 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: tài chính · PII che | Không | Có |
| PERM-TTM-007 `replay_session.create` | replay_session → create | Platform | Conditional AC<br>Allow OP, SA | Deny G, CU, OR, VM, ST, AN, AD | AC: chỉ dải aggregate tài chính; ≤ 2 phiên chạy/user · Sandbox, không ghi production | Không | Có |
| PERM-TTM-008 `replay_session.read` | replay_session → read | Platform | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: phiên của mình · — | Không | Có |
| PERM-TTM-009 `root_cause_analysis.write` | root_cause_analysis → write | Platform | Allow OP, SA | Deny G, CU, OR, VM, ST, AC, AN, AD | Có ≥ 1 bằng chứng · — | Không | Có |
| PERM-TTM-010 `trace.read` | trace → read | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Attribute PII bị lọc | Không | Có |
| PERM-TTM-011 `what_if.run` | what_if → run | Platform | Allow OP, SA<br>Conditional AN | Deny G, CU, OR, VM, ST, AC, AD | AN: chỉ phiên `piiMode=ANONYMIZED` · Kết quả chỉ tham khảo (BR-TTM-015) | Không | Có |
| PERM-TTM-012 `compensation.create` | compensation → create | Platform / Organization | Conditional AC<br>Approval Required OP | Deny G, CU, OR, VM, ST, AN, AD, SA | AC: chỉ loại tài chính; có bằng chứng + lý do · Chỉ loại trong danh mục (BR-TTM-003) | Có (PERM-TTM-013) | Có |
| PERM-TTM-013 `compensation.approve` | compensation → approve | Platform / Organization | Conditional AC, AD, SA | Deny G, CU, OR, VM, ST, OP, AN | AC: loại tài chính; AD: phi tài chính; SA: duyệt thứ hai khi > ngưỡng hoặc thay thế người duyệt; người duyệt ∉ {người tạo, người thực thi} · — | Là bước duyệt | Có |
| PERM-TTM-014 `compensation.execute` | compensation → execute | Platform | Conditional OP | Deny G, CU, OR, VM, ST, AC, AN, AD, SA | `APPROVED`; người thực thi ≠ người duyệt · — | Đã duyệt | Có |
| PERM-TTM-015 `compensation.cancel` | compensation → cancel | Platform | Conditional AC, OP | Deny G, CU, OR, VM, ST, AN, AD, SA | Chỉ người tạo; trạng thái `DRAFT/PENDING_APPROVAL/APPROVED` · — | Không | Có |
| PERM-TTM-016 `recovery_history.read` | recovery_history → read | Organization / Platform | Organization OR, AC<br>Allow OP, AD, SA<br>Conditional AN | Deny G, CU, VM, ST | AN: chỉ tổng hợp ẩn danh · PII che | Không | Không |
| PERM-TTM-017 `audit_trail.read` | audit_trail → read | Platform | Conditional AC, OP<br>Allow AD, SA | Deny G, CU, OR, VM, ST, AN | AC: hành động tài chính; OP: hành động vận hành (booking, recovery, ttm) · PII che | Không | Có |
| PERM-TTM-018 `audit_trail.export` | audit_trail → export | Platform | Conditional AD<br>Allow SA | Deny G, CU, OR, VM, ST, AC, OP, AN | AD: ≤ 90 ngày, che PII; SA: như AD + có thể kèm định danh nội bộ · — | Không | Có + cảnh báo SA khác khi AD xuất |
| PERM-TTM-019 `pii.reveal` | pii → reveal | Platform | Conditional OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | OP/AD: `reason` + `caseRef` (incident/support case); SA: break-glass có lý do, cảnh báo SA khác · Token 15 phút, phạm vi một bản ghi/aggregate | Không | Có |
| PERM-TTM-020 `history_catalog.read` | history_catalog → read | Platform | Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AC, AN | — · Chỉ số đếm, không nội dung event | Không | Không |
| PERM-TTM-021 `consistency_check.run` | consistency_check → run | Platform; AC: Organization/Platform | Conditional AC<br>Allow OP, SA | Deny G, CU, OR, VM, ST, AN, AD | AC: luật tài chính (C2, C3, C4) hoặc mở từ mục đối soát PAY trong scope; phạm vi BR-TTM-023 · Chỉ đọc dữ liệu module khác | Không | Có |
| PERM-TTM-022 `consistency_check.read` | consistency_check → read | như PERM-TTM-021 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: check do mình tạo hoặc trong scope · PII che | Không | Có |
| PERM-TTM-023 `investigation.manage` | investigation → manage | Platform; AC: Organization/Platform | Conditional AC<br>Allow OP, SA | Deny G, CU, OR, VM, ST, AN, AD | AC: hồ sơ nguồn khiếu nại thanh toán/hoàn tiền, phân tích luồng REFUND/CHECKOUT tài chính · Không thực thi lệnh production (bù trừ đi qua PERM-TTM-012..014) | Không | Có |
| PERM-TTM-024 `investigation.read` | investigation → read | như PERM-TTM-023 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | AC: hồ sơ tài chính trong scope · PII che | Không | Có |
| PERM-TTM-025 `investigation_report.export` | investigation_report → export | như PERM-TTM-023 | Conditional AC<br>Allow OP, AD, SA | Deny G, CU, OR, VM, ST, AN | Hồ sơ `CONCLUDED` hoặc `CLOSED`; AC: hồ sơ tài chính · File che PII, link 1 giờ | Không | Có |

# Data Lifecycle — V-TICKET 2.0

> Retention, archive, ẩn danh hóa PII, bảng append-only và dọn dữ liệu mô phỏng/kiểm thử.
> Trạng thái: **Proposed**. Mọi thời hạn liên quan chứng từ tài chính và dữ liệu cá nhân **cần chuyên gia pháp lý/kế toán xác nhận** trước khi vận hành thật ([data-protection §5](../15-security/data-protection.md#5-nghĩa-vụ-theo-pháp-luật-việt-nam)). File này hợp nhất đề xuất của 20 file `data-model.md` (đồng bộ đặc tả v2, 20/12/2026 — 187 bảng module + 5 bảng kernel) và chỉ ra chỗ lệch.

## 1. Phân loại dữ liệu theo vòng đời

| Nhóm | Đặc điểm | Ví dụ | Hành động cuối vòng đời |
|---|---|---|---|
| Tài chính / chứng từ | Không xóa; chỉ archive | `orders`, `order_items`, `payments`, `payment_receipts`, `refunds`, `journal_entries`, `ledger_postings`, `wallet_holds`, `settlements`, `settlement_lines`, `resale_transactions`, `compensations`, `voucher_redemptions`, `price_locks` (`CONSUMED`) | Archive sang lưu trữ chỉ-đọc; thay định danh cá nhân bằng ID ẩn danh |
| Bằng chứng / kiểm toán | Append-only, giữ dài | `audit_logs`, `domain_events`, `approval_requests`, `approval_steps`, `price_history`, `price_adjustments`, `pricing_policies`, `lottery_draws`, `event_reviews`, `incident_activities`, `risk_rule_sets`, `seat_map_revisions`; `plan_approvals` (Deprecated, chỉ dữ liệu cũ nếu có) | Detach partition → lưu trữ mã hóa |
| Vận hành ngắn hạn | Chỉ có giá trị trong phút/giờ | `seat_holds` đã kết thúc, `idempotency_records`, `admission_tokens`, `otp_challenges`, `outbox_messages` đã gửi, `processed_events`, `ops.jobs`, `ops.notifications` hết hạn | Xóa bằng job theo lô |
| Bảo mật phiên | Rủi ro nếu giữ lâu | `sessions`, `refresh_tokens`, `verification_tokens`, `login_history`, `risk_signals` (bằng chứng chi tiết) | Xóa |
| Phân tích / cache | Dựng lại được | `performance_sales_stats`, `promotion_stats`, `analytics_daily_facts`, `queue_room_metrics`, `state_snapshots`, `fragmentation_snapshots`, `predictions`, `allocation_results` không được chọn | Xóa/drop partition |
| Mô phỏng / kiểm thử | Cô lập, không PII thật (INV-012) | `sim.*`, `lab.*`, `ttm_sandbox_*` | Purge theo vòng đời run |

## 2. Retention theo bảng

Nguồn: mục "Lifecycle/retention" của từng `data-model.md`. Cột "Trạng thái" = đề xuất của module hay của file này.

| Bảng / dữ liệu | Giữ trực tuyến | Sau đó | Nguồn |
|---|---|---|---|
| `users`, hồ sơ | Khi tài khoản còn hoạt động | Ẩn danh hóa khi xóa tài khoản (`PENDING_DELETION → DELETED`, FEAT-ACC-021) — không xóa cứng vì đơn/vé tham chiếu | MOD-01, data-protection |
| `sessions` | 90 ngày sau khi kết thúc | Xóa | MOD-01 (**lệch**: data-protection ghi 30 ngày — §6) |
| `refresh_tokens` | 30 ngày sau hết hạn | Xóa | MOD-01 |
| `verification_tokens` | 30 ngày | Xóa | MOD-01 |
| `organization_invitations` | 1 năm | Xóa | MOD-01 |
| `role_assignment_requests`, `break_glass_grants` | Vĩnh viễn | — | MOD-01 |
| `events`, `performances`, `ticket_tiers` | Vĩnh viễn | — | MOD-02 |
| `seat_map_versions` `PUBLISHED`/`ARCHIVED` + `map_*` | Vĩnh viễn (vé lịch sử tham chiếu) | — ; bản `DRAFT` được xóa vật lý | MOD-03 |
| `performance_seats` | Tới performance `COMPLETED` + 2 năm | Archive (MOD-20 cần cho replay) | MOD-04 |
| `seat_holds`, `seat_hold_items` đã kết thúc | 90 ngày | Xóa (event còn trong `domain_events`) | MOD-04 |
| `orders`, `order_items` | ≥ 10 năm (giả định) | Archive | MOD-04 |
| `kernel.idempotency_records` | 24 giờ | Xóa (job `ops.prune-kernel`) | Shared Kernel, BR-OPS-029 |
| `queue_rooms` `CLOSED` | 90 ngày | Xóa | MOD-05 |
| `queue_entries` | Ẩn danh hóa sau 30 ngày (`ip_hash`, `user_agent_hash` = null) | Xóa sau 180 ngày | MOD-05 |
| `allocation_requests` (SSA) | 90 ngày, partition theo tháng | Chỉ giữ chỉ số tổng hợp; MOD-11 export ẩn danh trước khi drop | MOD-06 |
| `allocation_results` không được chọn | 24 giờ (`allocation.result_retention_hours`) | Xóa | MOD-06 |
| `allocation_batches`, `allocation_batch_runs` | 24 tháng; `snapshot_payload` xóa sau 90 ngày khi `FINALIZED` (giữ hash) | Xóa | MOD-15 |
| `access_policies`, `lottery_draws` | Vĩnh viễn (bằng chứng công bằng) | — | MOD-16 |
| `draw_entries` | `user_id` ẩn danh hóa sau 24 tháng, giữ `pseudonym` để kiểm chứng | — | MOD-16 |
| `price_tables`, `price_history` | Vĩnh viễn | — | MOD-07 |
| `price_locks` | 24 tháng | Lưu trữ lạnh | MOD-07 |
| Sổ cái, `payments`, `refunds` | Vĩnh viễn trực tuyến hoặc theo chính sách archive | Archive | MOD-08 |
| `tickets`, `ticket_ownerships` | Theo vòng đời đơn | Archive; ẩn danh hóa chủ vé 12 tháng sau suất diễn (data-protection) | MOD-09 |
| `checkins` | ≥ 12 tháng | Archive (partition theo tháng) | MOD-09 |
| `resale_*`, `disputes` | ≥ 5 năm | Không xóa vật lý | MOD-10 |
| `predictions` | 90 ngày | Drop partition | MOD-11 |
| `recommendation_logs` | Ẩn danh hóa theo lô 1.000 dòng (MOD-18) | — | MOD-18 |
| `incidents`, `incident_activities`, `recovery_options`, `recovery_offers` (và `plan_approvals` nếu từng tồn tại — Deprecated) | ≥ 5 năm | Archive | MOD-12 |
| `compensations` | Đề xuất 10 năm | — | MOD-20 |
| `replay_sessions` + findings | 1 năm | Xóa | MOD-20 |
| `state_snapshots` | Cache — xóa bất kỳ lúc nào, giữ bản mới nhất mỗi aggregate | — | MOD-20 |
| `ops.jobs` | `SUCCEEDED`/`CANCELLED` 7 ngày; `DEAD` 30 ngày | Xóa (`ops.prune-jobs`) | MOD-14 |
| `kernel.outbox_messages` đã gửi | ≥ 7 ngày | Xóa | event-driven-design |
| `kernel.domain_events` | Vĩnh viễn (INV-013) | Partition cũ → lưu trữ chỉ-đọc | event-driven-design |
| `kernel.audit_logs` | 24 tháng trực tuyến | Partition cũ xuất ra lưu trữ mã hóa; audit tài chính giữ theo thời hạn chứng từ | audit-logging §5 |
| `kernel.processed_events` | 30 ngày (dài hơn cửa sổ retry tối đa của relay) | Xóa (`ops.prune-kernel`) | BR-OPS-029 |

### 2.1. Bảng bổ sung theo đặc tả v2

Nguồn: mục lifecycle/retention của module (ghi "đề xuất" nếu module ghi vậy). Ô "File này" = module chưa nêu, 09-database đề xuất.

| Bảng / dữ liệu | Giữ trực tuyến | Sau đó | Nguồn |
|---|---|---|---|
| `user_profiles`, `notification_preferences`, `external_identities` | Khi tài khoản còn hoạt động | Xóa khi ẩn danh hóa user | MOD-01 |
| `login_history` | 180 ngày | Xóa | MOD-01 (BR-ACC-043) |
| `otp_challenges` | 7 ngày | Xóa | MOD-01 |
| `account_closure_requests`, `organization_ownership_transfers`, `account_violations`, `role_permission_changes`, `approval_policies` (mọi version), `approval_requests`, `approval_steps` | Vĩnh viễn | — | MOD-01 |
| `event_categories`, `venue_zones`, `venue_gates` | Vĩnh viễn (`INACTIVE`, không xóa) | — | MOD-02 |
| `event_media`, `event_artists`, `event_sponsors`, `venue_amenities` | Theo sự kiện/địa điểm | Xóa cứng khi thay thế (BR-EVT-040) | MOD-02 |
| `event_follows`, `event_favorites` | Khi tài khoản còn hoạt động | Xóa khi user bị xóa | MOD-02 |
| `sale_subscriptions` | `NOTIFIED`/`CANCELLED` 90 ngày | Xóa | MOD-02 |
| `venue_schedules` | `HOLD` → `EXPIRED` sau `venue.hold_expire_days` | Giữ lịch sử | MOD-02 |
| `event_invitations` | Vĩnh viễn (audit) | — | MOD-02 |
| `promotions`, `vouchers` | `ENDED`/`CANCELLED`/`DISABLED` bất biến, không xóa | — | MOD-02 |
| `promotion_stats` | Dựng lại được từ `voucher_redemptions` | Xóa/dựng lại | MOD-02 |
| `map_layers`, `seat_map_revisions` | Theo version: `DRAFT` có thể xóa vật lý; `PUBLISHED`/`ARCHIVED` vĩnh viễn | — | MOD-03 |
| `seat_map_change_requests` | Vĩnh viễn (bằng chứng thay đổi sau mở bán) | — | File này |
| `performance_zone_inventories` | Như `performance_seats` | Archive | MOD-04 |
| `order_anomalies` | Như `orders` (bằng chứng xử lý khiếu nại) | Archive | MOD-04 |
| `queue_room_metrics` | Bucket `10s` 7 ngày; `1m` giữ cùng room | Xóa | MOD-05 (đề xuất — **chấp nhận** tại file này) |
| `pricing_policies`, `price_adjustments` | Vĩnh viễn (minh bạch giá) | — | MOD-07 |
| `pricing_usage_counters` | Theo promotion/voucher (bộ đếm hiện hành) | Giữ cùng chứng từ `voucher_redemptions` | File này |
| `wallet_holds` | Vĩnh viễn (gắn bút toán) | — | MOD-08 |
| `payment_receipts`, `settlements`, `settlement_lines` | Theo thời hạn chứng từ tài chính (DB-OPEN-05) | Archive | MOD-08 |
| `provider_webhook_events` | Payload 90 ngày | Xóa payload, giữ `(provider, event_id, status)` | MOD-08 |
| `finance_exports` | File 7 ngày, metadata 1 năm | Xóa | MOD-08 |
| `ledger_rebuild_runs` | 1 năm | Xóa | MOD-08 |
| `ticket_transfers`, `checkin_exceptions`, `gate_dispatches` | Cùng vòng đời vé | Archive | MOD-09 |
| `scan_anomalies` | 12 tháng | Xóa | MOD-09 |
| `support_cases`, `support_messages`, `support_attachments` | ≥ 24 tháng sau `CLOSED` | Ẩn danh nội dung (tệp đính kèm xóa) | MOD-09 (đề xuất — **chấp nhận** tại file này) |
| `resale_risk_cases` | ≥ 5 năm như dữ liệu bán lại | Không xóa vật lý | MOD-10 |
| `anomaly_alerts` | 24 tháng | Ẩn danh `subject_user_id` | File này (theo mức của `risk_assessments`) |
| `report_definitions`, `report_runs` | Vĩnh viễn (metadata) | — | File này |
| `report_exports` | Tới `expires_at` | Job hằng ngày xóa file, đánh dấu `EXPIRED` | MOD-11 |
| `analytics_daily_facts` | Read model, không PII | Dựng lại bằng replay | MOD-11 |
| `ops.notification_templates` | Không xóa (version) | — | MOD-14 |
| `ops.notifications`, `ops.notification_deliveries` | Tới `expires_at` | Xóa (`ops.prune-notifications`); xóa ngay khi `identity.user.deleted` (BR-OPS-037) | MOD-14 |
| `ops.feature_flags`, `ops.system_limits` | Dòng theo registry; lịch sử ở `audit_logs` | — | MOD-14 |
| `ops.maintenance_windows`, `ops.recovery_runs` | Vĩnh viễn (bằng chứng diễn tập RTO/RPO) | — | File này |
| `allocation_objective_profiles` | Vĩnh viễn (lưu trữ thay vì xóa) | — | MOD-15 |
| `purchase_limit_policies`, `risk_rule_sets` | Vĩnh viễn | — | MOD-16 |
| `purchase_allowance_usages` | 90 ngày sau khi sự kiện kết thúc | Xóa (số liệu tổng hợp đã vào `fairness_report`) | MOD-16 (đề xuất) |
| `purchase_entitlements` | Cùng sự kiện | Archive | MOD-16 |
| `access_positions` | Xóa `device_hashes` khi đợt đóng | Giữ dòng cho báo cáo | MOD-16 |
| `risk_signals` | Chi tiết bằng chứng 180 ngày | Xóa chi tiết | MOD-16 (BR-FAE-040, đề xuất) |
| `risk_assessments`, `access_restrictions`, `access_appeals` | 24 tháng | Ẩn danh `user_id`; ẩn danh ngay khi `identity.user.deleted` | MOD-16 (đề xuất) |
| `fragmentation_alerts` | Như `fragmentation_snapshots` | Xóa/dựng lại | File này |
| `sim.decision_analyses`, `sim.config_promotions` | Không xóa theo retention event log | — | MOD-19 (BR-TWN-036) |
| `investigations` | 5 năm (bằng chứng khiếu nại) | Archive — chờ xác nhận pháp lý | MOD-20 (đề xuất) |
| `consistency_checks` | 1 năm | Xóa | MOD-20 |

## 3. Ẩn danh hóa PII

| Nguyên tắc | Áp dụng |
|---|---|
| Không xóa cứng `users` khi còn đơn/vé/sổ cái tham chiếu | Ẩn danh: `email_normalized` → `deleted+<hash>@invalid`, `full_name`, `phone` → null; giữ `id` để chứng từ còn toàn vẹn |
| Snapshot PII trên chứng từ được che theo cùng job | `orders.buyer_name`, `buyer_email`, `buyer_phone`; `tickets.seat_label` không phải PII |
| `audit_logs.before_state/after_state` đã che PII **từ lúc ghi** | Không phải sửa audit khi ẩn danh (INV-013 không bị vi phạm) |
| `domain_events.payload` chỉ chứa ID, PII tối thiểu | Event không phải sửa khi ẩn danh; replay (MOD-20) chạy với `pii_mode = MASKED/ANONYMIZED` |
| Downstream phải được báo | Event chuẩn `identity.user.deleted` (`{userId, anonymizedAt}`, không PII) do MOD-01 phát khi job ẩn danh hoàn tất (FEAT-ACC-021, [MOD-01 api-specification §4](../06-modules/01-account-identity/api-specification.md#4-websocket--domain-events)); consumer: REC, AIM, FAE (ẩn danh `risk_*`, `access_*`), OPS (xóa `ops.notifications`) |
| Dữ liệu cho ML/Analyst | Chỉ qua view giả danh (`ml_src.v_events_pseudonymized` — HMAC user id) |

Job ẩn danh hóa chạy theo lô (≤ 1.000 dòng/transaction), idempotent, ghi `audit_logs` action `pii.anonymize`.

## 4. Bảng append-only

| Bảng | Cơ chế | Cách "sửa sai" | Cách lưu trữ dài hạn |
|---|---|---|---|
| `kernel.domain_events`, `kernel.audit_logs` | GRANT INSERT/SELECT + trigger chặn UPDATE/DELETE (INV-013) | Không sửa; event bù/compensation mới | `DETACH PARTITION` theo tháng → dump mã hóa → lưu trữ chỉ-đọc |
| `journal_entries`, `ledger_postings` | INSERT-only (INV-003) | Bút toán đảo `REVERSAL` (`reverses_entry_id`) | Không xóa; archive theo năm tài chính |
| `checkins` | INSERT-only | Ghi bản ghi mới (`result`) | Partition tháng |
| `ticket_ownerships` | Chỉ set `valid_to` một lần | Ownership mới | Theo vòng đời vé |
| `event_reviews`, `price_history`, `price_adjustments`, `recommendation_logs`, `incident_activities`, `support_messages`, `risk_signals`, `payment_receipts`, `login_history`, `seat_map_revisions` | INSERT-only | Bản ghi mới (biên nhận điều chỉnh: `adjusts_receipt_id`) | Theo bảng ở §2 |
| `approval_requests`, `approval_steps` | Append-only về nghiệp vụ: request/step không sửa sau khi kết thúc (BR-ACC-055) | Request mới | Giữ vĩnh viễn |

Xóa dữ liệu khỏi bảng append-only sau hạn retention chỉ thực hiện bằng **detach + drop partition** bởi role `vticket_migrator` qua runbook có phê duyệt — không bao giờ `DELETE` bởi role ứng dụng.

## 5. Dữ liệu mô phỏng và kiểm thử (`sim`, `lab`, sandbox)

| Dữ liệu | Vòng đời | Purge |
|---|---|---|
| `sim.scenarios` | `DRAFT → LOCKED → ARCHIVED` | Không xóa khi còn run tham chiếu |
| `sim.run_events` | 30 ngày | Job xóa theo lô / drop partition theo `run_id` |
| `sim.runs` (KPI, `result_hash`) | Tới archive scenario + 365 ngày | Xóa |
| `sim.allocation_requests`, `sim.fragmentation_snapshots` | Theo run sinh ra chúng | Xóa cùng run |
| `lab.test_runs` artifact thô | 30 ngày | Xóa file + metadata |
| `lab.test_runs`, `lab.benchmark_results` | Tới archive + 365 ngày | Xóa |
| Baseline benchmark | Vĩnh viễn (BR-LAB-015) | — |
| `lab.datasets` | Theo run; purge bằng API có audit | Dataset tổng hợp, không PII thật |
| `lab.allocation_*` (GSO dry-run) | Theo batch dry-run | Xóa |
| `ttm_sandbox_<sessionId>` | 7 ngày | `DROP SCHEMA … CASCADE` bởi role `vticket_replay` |

Quy tắc: purge `sim`/`lab` không bao giờ chạm schema vận hành (quyền DB tách — INV-012). Schema `lab` chỉ tồn tại trong DB môi trường test/perf-lab; môi trường demo không có `lab`.

## 6. Mâu thuẫn retention cần chốt

| ID | Dữ liệu | Nguồn A | Nguồn B | Đề xuất |
|---|---|---|---|---|
| LC-01 | `sessions` | MOD-01: xóa 90 ngày sau khi kết thúc | data-protection §4: 30 ngày | Lấy 30 ngày (tối thiểu hóa dữ liệu), trừ khi MOD-01 cần 90 ngày cho điều tra bảo mật — khi đó ghi lý do |
| LC-02 | Chứng từ tài chính | MOD-04: ≥ 10 năm; MOD-10, MOD-12: ≥ 5 năm; MOD-20: 10 năm; MOD-08: vĩnh viễn | — | Một con số chung cho mọi chứng từ sau khi xác nhận pháp lý (DB-OPEN-05) |
| LC-03 | Vé, check-in | MOD-09: `checkins` ≥ 12 tháng rồi archive | data-protection: ẩn danh hóa 12 tháng sau suất diễn | Không mâu thuẫn — archive giữ dữ liệu đã ẩn danh |
| LC-04 | `audit_logs` | audit-logging: 24 tháng trực tuyến | MOD-01: `role_assignment_requests` vĩnh viễn | Không mâu thuẫn (bảng khác nhau) — lưu ý audit của các yêu cầu đó vẫn chỉ giữ trực tuyến 24 tháng |
| LC-05 | Bằng chứng khiếu nại | MOD-20 `investigations`: 5 năm; MOD-09 `support_*`: ≥ 24 tháng sau `CLOSED` | MOD-04 `order_anomalies`: như `orders` (≥ 10 năm giả định) | Một hồ sơ khiếu nại tài chính trải qua ba bảng → nên lấy chung thời hạn chứng từ tài chính (DB-OPEN-05); trước khi chốt giữ mức dài nhất |
| LC-06 | `approval_requests` | MOD-01: giữ vĩnh viễn | `audit_logs`: 24 tháng trực tuyến | Không mâu thuẫn — lịch sử phê duyệt nằm ở `approval_requests`/`approval_steps`, không phụ thuộc audit |

## 7. Job vòng đời (dự kiến)

| Job (queue `ops.jobs`) | Tần suất đề xuất | Tác động |
|---|---|---|
| `ops.prune-kernel` | Hằng giờ | Xóa `idempotency_records` quá `expires_at` + 24 h, `outbox_messages` đã gửi > 7 ngày, `processed_events` > 30 ngày (BR-OPS-029) |
| `booking.purge-ended-holds` | Hằng ngày | Xóa hold kết thúc > 90 ngày |
| `ops.prune-jobs`, `ops.prune-notifications` | Hằng ngày | Theo MOD-14 |
| `kernel.rotate-partitions` | Hằng tháng | Tạo partition tháng tới, detach partition quá hạn (`audit_logs`, `domain_events`, `checkins`, `predictions`, `allocation_requests`) |
| `identity.anonymize-users` | Theo yêu cầu xóa tài khoản | §3; phát `identity.user.deleted` |
| Job dọn của module sở hữu: `otp_challenges` (7 ngày), `login_history` (180 ngày), payload `provider_webhook_events` (90 ngày), file `report_exports`/`finance_exports` hết hạn | Hằng ngày | Lập lịch qua `ops.job_schedules`; mỗi module chỉ xóa bảng của mình |
| `sim.purge-run-events`, `lab.purge-artifacts` | Hằng ngày | §5 |

Sao lưu và khôi phục không thay thế archive: xem [backup-recovery.md](../16-devops/backup-recovery.md).

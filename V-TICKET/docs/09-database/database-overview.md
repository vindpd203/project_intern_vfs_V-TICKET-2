# Database Overview — V-TICKET 2.0

> Thiết kế đích PostgreSQL. Hiện có [migration](../../Backend/db/migrations/) `0001` (Identity), `0002` (role `vticket_app`) áp bằng runner riêng, bảng `schema_migrations` (TASK-031a). [ADR-015](../18-decisions/ADR-015-backend-express-pg.md) Accepted 21/12/2026; migration versioned theo ADR-022 (TASK-031a).
> Chỉ [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) (PostgreSQL là nguồn sự thật trạng thái ghế) là **Accepted**. Mọi quyết định khác trong thư mục `09-database/` là đề xuất, cần PoC-01 (concurrency) và PoC-02 (idempotency) kiểm chứng.
> Nguồn tên thực thể và owner: [domain-model.md](../08-system-design/domain-model.md). Invariant: [business-invariants.md](../03-business-analysis/business-invariants.md).

## 1. Mục lục thư mục 09-database

| File | Nội dung |
|---|---|
| [conceptual-model.md](conceptual-model.md) | Mô hình khái niệm: aggregate, bounded context, quan hệ nghiệp vụ |
| [logical-model.md](logical-model.md) | Mô hình logic: schema, bảng theo context, khóa, cột bắt buộc, kiểu |
| [ERD.md](ERD.md) | Sơ đồ ER theo bounded context (mỗi module một sơ đồ, đủ 187 bảng) + tổng quan lõi |
| [data-dictionary.md](data-dictionary.md) | Danh mục **192 bảng** (187 bảng module + 5 bảng kernel), trích bằng script từ data-model của 20 module, độ phủ 100% |
| [relationships.md](relationships.md) | FK vật lý trong context vs tham chiếu logic theo ID giữa context |
| [constraints.md](constraints.md) | INV-001..INV-015 → CHECK (8 trạng thái ghế, đơn 0 đồng), partial unique index, trigger, quyền DB, ràng buộc phê duyệt |
| [indexing-strategy.md](indexing-strategy.md) | Index cho đường nóng, phân vùng `performance_seats` |
| [transaction-strategy.md](transaction-strategy.md) | Isolation, ranh giới transaction theo use case, thứ tự khóa, timeout |
| [data-lifecycle.md](data-lifecycle.md) | Retention, archive, ẩn danh PII, bảng append-only, dọn dữ liệu `sim`/`lab` |

## 2. Lựa chọn công nghệ

| Hạng mục | Lựa chọn | Trạng thái | Lý do gắn với V-TICKET |
|---|---|---|---|
| DBMS | PostgreSQL (phiên bản chốt khi khởi tạo repo; cần ≥ 15 cho `UNIQUE NULLS NOT DISTINCT` mà MOD-08 `ledger_accounts` sử dụng) | Accepted (ADR-002) | Transaction ACID, `SELECT … FOR UPDATE SKIP LOCKED`, partial unique index, `EXCLUDE USING gist` (lịch suất diễn MOD-02), constraint trigger deferrable (sổ cái MOD-08) |
| Driver / migration | pg và SQL tham số hóa | Đang dùng | Công cụ migration chưa chốt |
| Cache / lock phụ | Redis | **Chờ PoC-01** ([ADR-008](../18-decisions/ADR-008-redis-usage.md)) | Không được là nguồn sự thật; mọi invariant vẫn chặn ở PostgreSQL |
| Event log | `kernel.domain_events` + `kernel.outbox_messages` | Proposed ([ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md)) | Ghi cùng transaction nghiệp vụ, replay cho MOD-20 |
| Job queue | Không thư viện queue: bảng nghiệp vụ/`outbox_messages` + `pg_try_advisory_lock` + `FOR UPDATE SKIP LOCKED` trong process `api`; không dùng pg-boss | Proposed ([ADR-018](../18-decisions/ADR-018-in-process-jobs-outbox-relay.md)) | Enqueue cùng transaction với thay đổi nghiệp vụ (MOD-14) |

### 2.1. Ràng buộc cần kiểm tra khi migration

Kiểm thử migration trên DB sạch và bản sao dữ liệu cũ, đặc biệt các ràng buộc sau.

| Ràng buộc cần | Ví dụ V-TICKET | Cách làm |
|---|---|---|
| Partial unique index | `seat_hold_items(performance_seat_id) WHERE is_active` (INV-001), `payments(order_id) WHERE status='SUCCEEDED'` (INV-004) | SQL `CREATE UNIQUE INDEX … WHERE …` trong migration |
| CHECK nhiều cột | `CHECK ((status='HELD') = (hold_id IS NOT NULL))` trên `performance_seats` | SQL `ALTER TABLE … ADD CONSTRAINT` |
| `EXCLUDE USING gist` | `sales_phases` không chồng lấn theo performance | Cần extension `btree_gist` |
| Constraint trigger deferrable | Cân bằng Nợ/Có `ledger_postings` (INV-003) | SQL function + `CREATE CONSTRAINT TRIGGER … DEFERRABLE INITIALLY DEFERRED` |
| Trigger chặn UPDATE | `seat_map_versions` đã `PUBLISHED` (INV-008) | SQL trigger |
| Partitioning | `checkins`, `audit_logs`, `predictions`, `allocation_requests` theo tháng | SQL `PARTITION BY RANGE`; ứng dụng truy vấn bảng cha |
| GRANT theo DB role | INSERT-only trên bảng append-only (INV-013) | Migration riêng chạy bằng `vticket_migrator` |

Hệ quả: test migration bắt buộc chạy trên PostgreSQL thật bằng Testcontainers (không dùng SQLite/in-memory), kèm test kiểm tra từng constraint ở [constraints.md](constraints.md).

### 2.2. Multi-schema với PostgreSQL

Đề xuất dùng schema riêng theo context (§3), gọi tên bảng kèm schema trong repository pg. Chờ DB-OPEN-01.

## 3. Schema theo bounded context

| Schema | Bounded context | Module ghi | Bảng tiêu biểu |
|---|---|---|---|
| `identity` | Identity | MOD-01 ACC | `users`, `sessions`, `role_assignments`, `approval_requests`, `notification_preferences` |
| `catalog` | Catalog | MOD-02 EVT | `events`, `performances`, `ticket_tiers`, `sales_phases`, `venues`, `promotions`, `vouchers` (cấu hình) |
| `layout` | Venue & Layout | MOD-03 MAP | `seat_maps`, `seat_map_versions`, `map_seats`, `seat_map_change_requests` |
| `booking` | Inventory & Booking | MOD-04 BKG, MOD-05 WRM, MOD-16 FAE | `performance_seats`, `seat_holds`, `orders`, `queue_entries`, `quota_buckets`, `risk_assessments` |
| `allocation` | Allocation | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | `allocation_requests`, `allocation_batches`, `fragmentation_snapshots`, `recommendation_logs` |
| `pricing` | Pricing | MOD-07 PRC | `price_tables`, `price_locks`, `pricing_policies`, `pricing_usage_counters` |
| `payment` | Payment | MOD-08 PAY | `payments`, `ledger_postings`, `refunds`, `wallets`, `settlements` |
| `ticketing` | Ticketing | MOD-09 TKT, MOD-10 RSL | `tickets`, `checkins`, `support_cases`, `resale_listings` |
| `intelligence` | Intelligence | MOD-11 AIM | `ml_models`, `predictions`, `anomaly_alerts`, `report_runs` |
| `recovery` | Recovery | MOD-12 RCV, MOD-20 TTM | `incidents`, `recovery_plans`, `compensations`, `investigations` |
| `sim` | Simulation | MOD-19 TWN | `sim.scenarios`, `sim.runs`, `sim.config_promotions` + bản sao cấu trúc (`sim.allocation_requests`…) |
| `lab` | Simulation (Performance Lab) | MOD-13 LAB, worker dry-run MOD-15 | `lab.test_runs`, `lab.benchmark_results`, `lab.allocation_batches` |
| `ops` | Platform | MOD-14 OPS | `ops.jobs`, `ops.notifications`, `ops.feature_flags`, `ops.maintenance_windows` |
| `kernel` | Shared Kernel | Mọi module (chỉ INSERT) | `domain_events`, `outbox_messages`, `processed_events`, `audit_logs`, `idempotency_records` (ghi qua `IdempotencyService` dùng chung, cột `scope` = mã module) |

### 3.1. Số bảng theo schema/module (đếm bằng script, 20/12/2026)

| Schema | Bounded context | Module (số bảng) | Tổng |
|---|---|---|---|
| `identity` | Identity | MOD-01 ACC (28) | 28 |
| `catalog` | Catalog | MOD-02 EVT (26) | 26 |
| `layout` | Venue & Layout | MOD-03 MAP (9) | 9 |
| `booking` | Inventory & Booking | MOD-04 BKG (7), MOD-05 WRM (4), MOD-16 FAE (13) | 24 |
| `allocation` | Allocation | MOD-06 SSA (4), MOD-15 GSO (5), MOD-17 FRG (4), MOD-18 REC (3) | 16 |
| `pricing` | Pricing | MOD-07 PRC (8) | 8 |
| `payment` | Payment | MOD-08 PAY (19) | 19 |
| `ticketing` | Ticketing | MOD-09 TKT (13), MOD-10 RSL (4) | 17 |
| `intelligence` | Intelligence | MOD-11 AIM (9) | 9 |
| `recovery` | Recovery | MOD-12 RCV (8), MOD-20 TTM (5) | 13 |
| `sim` | Simulation — Digital Twin | MOD-19 TWN (5) | 5 |
| `lab` | Simulation — Performance Lab | MOD-13 LAB (4) | 4 |
| `ops` | Platform | MOD-14 OPS (9) | 9 |
| `kernel` | Shared Kernel | Mọi module chỉ INSERT (5) | 5 |
| **Tổng** | | | **192** |

Số liệu lấy từ khối `erDiagram` của `06-modules/*/data-model.md` (bảng có khối thuộc tính, loại trừ bảng của module khác vẽ để tham chiếu), đối chiếu 100% với [data-dictionary §2](data-dictionary.md#2-danh-mục-bảng-theo-module). Bao gồm 1 bảng Deprecated (`recovery.plan_approvals`); không gồm 5 bảng bản sao cấu trúc trong `sim`/`lab`.

**Lý do tách schema:** (1) quyền DB theo schema làm INV-012 trở thành ràng buộc cứng (`sim`/`lab` không có quyền ghi schema vận hành); (2) nhìn tên schema biết owner, phục vụ kiểm tra kiến trúc; (3) nếu sau này tách service, ranh giới dữ liệu đã có sẵn.

**DB-OPEN-01 — quyết định 21/12/2026 (PO, cùng gate A):** giai đoạn lát cắt dọc đặt bảng nền tảng (`domain_events`, `outbox_messages`, `audit_logs`, `jobs`) và bảng nghiệp vụ trong schema `public`, như migration hiện có; quyền sở hữu theo module kiểm bằng quy ước và role DB. Tách schema theo context để sau, khi cần (ví dụ khi làm `sim`/`lab` cho INV-012). Ghi chú cũ dưới đây giữ để tham khảo.

**DB-OPEN-01 (còn mở về cách tách schema):** [MOD-14 data-model §5](../06-modules/14-infrastructure-devops/data-model.md#5-db-roles-đề-xuất-tạo-bằng-migration) đã cập nhật GRANT theo schema-per-context (không còn giả định bảng nghiệp vụ nằm trong `public`; bảng MOD-14 thuộc schema `ops`). Điều còn phải chốt là quyền truy cập theo schema khi dùng chung pool (§2.2). Nếu không dùng được schema-per-context, `sim`, `lab`, `ops`, `kernel` vẫn phải tách riêng vì INV-012/INV-013.

## 4. Môi trường và dữ liệu

| Môi trường | Schema tồn tại | Ghi chú |
|---|---|---|
| local / test | Tất cả | Testcontainers dựng DB sạch cho mỗi bộ integration test |
| perf-lab | Tất cả, `lab` có dữ liệu benchmark | Schema `lab` **chỉ** tồn tại trong DB môi trường test ([MOD-13 data-model](../06-modules/13-performance-laboratory/data-model.md)) |
| demo / staging | Vận hành + `sim` | `sim` dùng snapshot đã ẩn danh; không có `lab` |

Danh sách môi trường đầy đủ: [environments.md](../16-devops/environments.md). Sao lưu: [backup-recovery.md](../16-devops/backup-recovery.md).

## 5. Quy tắc sở hữu dữ liệu

1. **Chỉ module sở hữu được ghi** (INSERT/UPDATE/DELETE) vào bảng của mình ([domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)). Module khác đọc qua service interface nội bộ (ví dụ `CatalogQueryService`, `IdentityQueryService`, `SeatHoldService`) hoặc phản ứng qua domain event.
2. Ghi "hộ" phải đi qua **code của module sở hữu**: ví dụ MOD-12 tạo hold `RECOVERY` bằng `SeatHoldService.createSystemHold` (API-BKG-020), không `INSERT seat_holds` trực tiếp.
3. Bảng Shared Kernel (`kernel.*`) mọi module được INSERT trong transaction của mình, không UPDATE/DELETE (trừ relay cập nhật `outbox_messages.published_at`).
4. Đọc trực tiếp bảng của module khác (JOIN chéo schema) chỉ được phép cho: view báo cáo chỉ-đọc đã che PII, job đối soát của chính module sở hữu invariant, và pipeline ML qua view ẩn danh (`ml_src.v_events_pseudonymized` — [MOD-11](../06-modules/11-ai-machine-learning/technical-design.md)).

**Vi phạm quy tắc đang tồn tại trong tài liệu module (cần xử lý trước khi viết schema PostgreSQL):**

| ID | Vi phạm | Đề xuất |
|---|---|---|
| DB-OWN-01 | `idempotency_records` do MOD-04 định nghĩa nhưng MOD-08/12… cùng ghi | **Đã xử lý:** `kernel.idempotency_records` (Shared Kernel, [data-dictionary §3](data-dictionary.md#3-shared-kernel-schema-kernel)), cột `scope` = mã module, chỉ ghi qua `IdempotencyService`; MOD-04/10/12 data-model đã cập nhật |
| DB-OWN-02 | `allocation_requests`/`allocation_results` (SSA) được MOD-15, MOD-18, MOD-12 ghi dòng theo `source` | Chỉ MOD-06 ghi, module khác gọi service log của MOD-06 |
| DB-OWN-03 | MOD-07 ghi `price_locks`, `voucher_redemptions` **bên trong** transaction tạo hold/tạo đơn của MOD-04; MOD-16 reserve quota trong transaction hold của MOD-04 | Code ghi vẫn thuộc module sở hữu bảng (gọi service in-process với `tx`) — chấp nhận như ngoại lệ có chủ đích, ghi trong [transaction-strategy §4](transaction-strategy.md#4-ngoại-lệ-transaction-xuyên-module) |
| DB-OWN-04 | MOD-09 cập nhật `performance_seats` qua port MOD-04 trong cùng transaction thu hồi vé (DM-OPEN-01 phương án b) | Chờ chốt DM-OPEN-01 tại [consistency-strategy.md](../08-system-design/consistency-strategy.md) |
| DB-OWN-05 | Bảng phê duyệt riêng của module (`plan_approvals` RCV, quyết định duyệt trong `event_reviews`, phê duyệt lô hoàn tiền PAY) | **Đã xử lý (D10):** mọi phê duyệt ghi `identity.approval_requests`/`approval_steps` qua `ApprovalService`; module chỉ lưu `approval_request_id` |
| DB-OWN-06 | Bộ đếm lượt voucher do PRC ghi vào bảng `promotions`/`vouchers` của EVT | **Đã xử lý (D18):** bộ đếm ở `pricing.pricing_usage_counters`; EVT chỉ giữ cấu hình |

## 6. Quy ước đặt tên và kiểu dữ liệu

| Chủ đề | Quy ước | Ghi chú V-TICKET |
|---|---|---|
| Tên bảng | `snake_case`, số nhiều (`seat_holds`) | Bảng trong `sim`/`lab`/`ops` luôn viết kèm schema trong tài liệu |
| Tên cột | `snake_case`, FK dạng `performance_seat_id` | Alias SQL hoặc mapper sang camelCase |
| Khóa chính | `uuid`, ưu tiên UUIDv7 (sắp theo thời gian, giảm phân mảnh B-tree khi chèn dày lúc mở bán) | Ngoại lệ: `domain_events.sequence` bigint (thứ tự toàn cục), `outbox_messages.id` bigint identity, bảng ánh xạ có PK tổ hợp (`role_permissions`, `processed_events`, `tier_quotas`) |
| Trạng thái | `varchar`/`text` + `CHECK IN (...)` với giá trị **UPPER_SNAKE** đúng domain-model §3 | Không dùng PostgreSQL ENUM: thêm trạng thái (ví dụ `CREATED → CANCELLED` của Simulation Run) không cần `ALTER TYPE` |
| Tiền | `BIGINT` VND, không số thực, CHECK `>= 0` (hoặc `> 0` với `ledger_postings.amount`); `currency char(3) CHECK = 'VND'` khi bảng có cột tiền tệ | Cột mới đề xuất hậu tố `_vnd` (`price_vnd`); cột đã đặt tên không hậu tố trong MOD-04/MOD-08 (`total_amount`, `amount`) giữ nguyên (DD-08 tại [data-dictionary §5.2](data-dictionary.md#52-xung-đột-tên--định-nghĩa-giữa-các-nguồn)) |
| Tỉ lệ / phí | `int` basis points (`fee_bps`, `rate_bps`) hoặc `numeric(p,s)` cho điểm số (`avg_satisfaction numeric(5,4)`) | Không dùng `float` cho tiền và phí |
| Thời gian | `timestamptz`, lưu UTC; hiển thị `Asia/Ho_Chi_Minh` | Hạn chót (`seat_holds.expires_at`, `admission_tokens`, `recovery_offers.deadline_at`) tính bằng `now()` **của DB**, API trả kèm `serverNow` để client tính đếm ngược |
| Khoảng thời gian | `tstzrange` khi cần chống chồng lấn | `sales_phases`, lịch suất diễn theo venue |
| Audit fields | `created_at, created_by, updated_at, updated_by` + `version int` khi cần optimistic lock | Bảng append-only **không** có `updated_*` (DD-07) |
| Xóa | **Không** dùng soft delete chung (`deleted_at`/`is_deleted`): bảng nghiệp vụ dùng trạng thái kết thúc (`ARCHIVED`, `CANCELLED`, `EXPIRED`…) + `archived_at`; xóa vật lý chỉ theo retention của [data-lifecycle.md](data-lifecycle.md) | Tránh mọi truy vấn và partial unique phải nhớ thêm `WHERE deleted_at IS NULL` |
| JSON | `jsonb` cho snapshot/payload bất biến (`pricing_snapshot`, `assignment_payload`) | Không dùng jsonb cho dữ liệu cần ràng buộc/khóa ngoại |
| Hash | `char(64)` hex SHA-256 (`request_hash`, `state_hash`, `assignment_hash`) | |

## 7. DB role và quyền

Danh sách hợp nhất (giải quyết DD-09 tại [data-dictionary §5.2](data-dictionary.md#52-xung-đột-tên--định-nghĩa-giữa-các-nguồn)); tên lấy theo MOD-14 vì MOD-14 sở hữu migration hạ tầng.

| Role | Quyền | Tên cũ trong module |
|---|---|---|
| `vticket_migrator` | DDL trên mọi schema | — |
| `vticket_app` | DML trên schema vận hành + `ops`; **chỉ INSERT/SELECT** trên `kernel.domain_events`, `kernel.audit_logs`, `payment.journal_entries`, `payment.ledger_postings`, `payment.payment_receipts`, `ticketing.checkins`, `ticketing.support_messages`, `pricing.price_history`, `pricing.price_adjustments`, `recovery.incident_activities`, `booking.risk_signals`, `identity.login_history` (`recovery.plan_approvals` Deprecated — không tạo mới); INSERT/SELECT + UPDATE cột `published_at`, `attempts`, `last_error` trên `kernel.outbox_messages` | — |
| `vticket_secrets` (tùy chọn) | SELECT/UPDATE `identity.user_credentials`, `identity.mfa_factors` | `acc_secrets` (MOD-01) |
| `vticket_sim` | DML trên `sim`; SELECT trên view snapshot ẩn danh | `sim_writer` (MOD-19) |
| `vticket_lab` | DML trên `lab`; không quyền trên `sim` | `lab_writer` (MOD-13) |
| `vticket_replay` | CREATE schema `ttm_sandbox_*`; SELECT `kernel.domain_events` | `ttm_replay` (MOD-20) |
| `vticket_readonly` | SELECT trên view đã che PII | — |
| `vticket_backup` | `pg_read_all_data` + replication | — |

Ứng dụng Express chạy một role `vticket_app` cho mọi schema vận hành (Modular Monolith, một connection pool). Ranh giới "chỉ module sở hữu ghi" vì vậy **không** được DB chặn giữa các module vận hành — được kiểm bằng kiến trúc: mỗi module chỉ ghi qua repository pg của schema mình (quy tắc lint ranh giới module, xem [coding-conventions.md](../13-engineering/coding-conventions.md)). DB role tách riêng chỉ bắt buộc ở nơi invariant đòi hỏi (INV-003, INV-012, INV-013).

## 8. Quyết định mở

| ID | Nội dung | Phụ thuộc |
|---|---|---|
| DB-OPEN-01 | Schema-per-context hay `public` + tiền tố (§3) | MOD-14, quyền của role PostgreSQL |
| DB-OPEN-02 | ~~`idempotency_records` chuyển về Shared Kernel~~ — **đã chốt** (DB-OWN-01); còn mở: thời hạn lưu 24 giờ ([transaction-strategy §5.1](transaction-strategy.md)) | MOD-04, MOD-08 |
| DB-OPEN-03 | Phân vùng `performance_seats` (LIST theo performance vs không phân vùng) | Benchmark PoC-01 — [indexing-strategy §4](indexing-strategy.md#4-phân-vùng-performance_seats) |
| DB-OPEN-04 | ~~Bảng đếm khu đứng `performance_ga_counters` cho INV-009~~ — **đã đóng**: MOD-04 định nghĩa `performance_zone_inventories` ([constraints INV-009](constraints.md#inv-009--không-bán-vượt-sức-chứa-hạng-vé)) | MOD-04 |
| DB-OPEN-05 | Thời hạn lưu chứng từ tài chính (đơn, thanh toán, sổ cái) | Xác nhận pháp lý — [data-lifecycle.md](data-lifecycle.md) |
| DM-OPEN-01, DM-OPEN-02 | INV-002 khi thu hồi vé — vẫn mở, chờ Product Owner; thứ tự thu hồi vé ↔ trả ghế khi hoàn tiền — đã chốt phương án A (21/12/2026) | [domain-model §6–7](../08-system-design/domain-model.md#mâu-thuẫn-còn-mở), xử lý tạm tại [transaction-strategy §6](transaction-strategy.md#6-dm-open-01-và-dm-open-02) |

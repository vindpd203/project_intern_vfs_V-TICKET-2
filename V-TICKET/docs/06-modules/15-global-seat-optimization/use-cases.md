# Use Cases — MOD-15 GSO

> Requirement: `FR-GSO-NNN` ↔ `FEAT-GSO-NNN`. Trạng thái: ⬜ Not Started (Planned).

## Sơ đồ tổng quan

```mermaid
flowchart LR
    CU["Customer"] --> UC1["UC-GSO-001 Gửi yêu cầu chỗ tốt nhất"]
    CU --> UC7["UC-GSO-007 Xem và phản hồi kết quả"]
    ORG["Organizer"] --> UC2["UC-GSO-002 Tạo và cấu hình batch"]
    ORG --> UC3["UC-GSO-003 Mở và đóng batch"]
    ORG --> UC6["UC-GSO-006 Duyệt và commit kết quả"]
    SYS["System worker"] --> UC4["UC-GSO-004 Chạy tối ưu batch"]
    SYS --> UC5["UC-GSO-005 Timeout và fallback"]
    SYS --> UC10["UC-GSO-010 Batch từ kết quả bốc thăm (Phase 4)"]
    OP["Operator"] --> UC9["UC-GSO-009 Giám sát và hủy batch"]
    OP --> UC5
    AN["Analyst"] --> UC8["UC-GSO-008 Dry-run so sánh thuật toán"]
    SA["Super Admin"] --> UC11["UC-GSO-011 Cấu hình giới hạn solver"]
    ORG --> UC12["UC-GSO-012 Phân tích kho ghế và nhu cầu"]
    OP --> UC12
    AN --> UC12
    ORG --> UC13["UC-GSO-013 Quản lý hồ sơ trọng số"]
    ORG --> UC14["UC-GSO-014 Chạy thử và áp dụng"]
    AN --> UC14
    OP --> UC15["UC-GSO-015 Đánh giá kết quả batch"]
    ORG --> UC15
```

## UC-GSO-001 — Gửi yêu cầu "chỗ tốt nhất"

| Mục | Nội dung |
|---|---|
| Actors | Customer (chính); MOD-05 (xác minh admission) |
| Trigger | Customer chọn "Để hệ thống chọn chỗ tốt nhất" trên trang suất diễn |
| Preconditions | Đã đăng nhập; batch `OPEN`; performance `ON_SALE`; chưa có item hiệu lực, không có hold CUSTOMER hiệu lực |
| Main Flow | 1. Mở SCR-GSO-001. 2. Nhập số vé, hạng vé, ngân sách, sở thích, số ghế tiếp cận, cho phép tách. 3. Gửi (API-GSO-001 + `Idempotency-Key`). 4. Hệ thống validate, tạo request + item `QUEUED`. 5. Hiển thị "Đang chờ phân bổ" với thời điểm dự kiến có kết quả |
| Alternative Flows | A1. Rút yêu cầu khi batch còn `OPEN` (API-GSO-002). A2. Batch vừa đầy → vào batch kế tiếp (auto rollover) |
| Exception Flows | E1. Batch không OPEN → thông báo, gợi ý chọn ghế thủ công. E2. Trùng → hiển thị item hiện có. E3. Thiếu admission → chuyển về phòng chờ |
| Postconditions | Item `QUEUED` với `priority_rank` |
| Business Rules | BR-GSO-001, 002, 003, 004, 032 |
| Permissions | PERM-GSO-001, PERM-GSO-002 |
| Requirements | FR-GSO-001, FR-GSO-006, FR-GSO-008 |
| Acceptance Criteria | AC-GSO-001, 002, 003, 004, 035 |

## UC-GSO-002 — Tạo và cấu hình batch

| Mục | Nội dung |
|---|---|
| Actors | Organizer |
| Trigger | Organizer chuẩn bị đợt bán "chỗ tốt nhất" cho một suất diễn |
| Preconditions | Sự kiện thuộc tổ chức; performance `SCHEDULED`/`ON_SALE`; không có batch `OPEN` cùng performance |
| Main Flow | 1. SCR-GSO-003 → "Tạo batch". 2. API-GSO-006 tạo `DRAFT` với cấu hình mặc định. 3. SCR-GSO-004 chỉnh cửa sổ, M, timeout, trọng số, giới hạn ghế lẻ/inversion, commit mode, tier áp dụng. 4. API-GSO-007 lưu (validate theo `allocation_solver_limits`) |
| Alternative Flows | A1. Giữ mặc định, mở ngay (UC-GSO-003) |
| Exception Flows | E1. Trọng số Σ≠1 → 422. E2. Vượt giới hạn nền tảng → 422 `GSO_LIMIT_EXCEEDED`. E3. Batch không còn `DRAFT` → 409 `GSO_CONFIG_LOCKED` |
| Postconditions | Batch `DRAFT` có `config` hợp lệ; audit before/after |
| Business Rules | BR-GSO-004, 011, 013, 014, 015, 016, 020, 024 |
| Permissions | PERM-GSO-005, PERM-GSO-006 |
| Requirements | FR-GSO-001, 004, 005, 007, 009, 011 |
| Acceptance Criteria | AC-GSO-005, 006, 012 |

## UC-GSO-003 — Mở và đóng batch

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator (đóng sớm), System (timer) |
| Trigger | Organizer bấm "Mở"; timer `window_closes_at`; đủ `batch_max_requests`; Operator đóng sớm |
| Preconditions | Mở: `DRAFT` + performance `ON_SALE`. Đóng: `OPEN` |
| Main Flow | 1. API-GSO-008 → `OPEN`, đặt `window_opens_at/closes_at`, publish `allocation.batch.opened`. 2. Hết cửa sổ → `CLOSED`, chụp snapshot (BR-GSO-005), publish `allocation.batch.closed`, đưa job tối ưu vào hàng đợi |
| Alternative Flows | A1. Đóng sớm (API-GSO-009) với lý do. A2. 0 item → `FINALIZED` |
| Exception Flows | E1. `sales_paused`/`postponed` hoặc yêu cầu đổi sơ đồ (`venue.seat_map_version.change_requested`, WF21) → `CANCELLED` (BR-GSO-028). E2. Chụp snapshot lỗi → `FAILED`. E3. Phiên bản sơ đồ của performance đổi giữa OPEN và CLOSE → `CANCELLED` (`SEAT_MAP_CHANGED`) |
| Postconditions | Batch `CLOSED` có `snapshot_hash` |
| Business Rules | BR-GSO-004, 005, 028 |
| Permissions | PERM-GSO-007, PERM-GSO-008 |
| Requirements | FR-GSO-001 |
| Acceptance Criteria | AC-GSO-005, 034 |

## UC-GSO-004 — Chạy tối ưu batch

| Mục | Nội dung |
|---|---|
| Actors | System worker |
| Trigger | Job tối ưu được lấy từ hàng đợi |
| Preconditions | Batch `CLOSED`, ≥ 1 item `QUEUED` |
| Main Flow | 1. `CLOSED → SOLVING`, giữ lease. 2. Sinh ứng viên (FEAT-GSO-002). 3. Greedy. 4. Local search đến deadline. 5. Validator. 6. Chọn run tốt nhất hợp lệ, ghi `allocation_results`, cập nhật items (`ASSIGNED/UNASSIGNED`, `satisfaction`). 7. `SOLVED`, publish `allocation.batch.completed`. 8. AUTO → UC-GSO-006 |
| Alternative Flows | A1. 1 nhóm → chỉ greedy. A2. LEXICOGRAPHIC mode |
| Exception Flows | E1. Timeout → UC-GSO-005. E2. Lease hết hạn (worker chết) → worker khác chạy lại từ snapshot |
| Postconditions | Batch `SOLVED` hoặc `FAILED` |
| Business Rules | BR-GSO-005..018, 025, 029, 031, 033, 034, 039 |
| Permissions | — (hệ thống) |
| Requirements | FR-GSO-002, 003, 004, 005, 006, 007, 008, 009 |
| Acceptance Criteria | AC-GSO-007..020, 036, 037, 038, 039, 042, 047 |

```mermaid
sequenceDiagram
    participant Q as Job queue (MOD-14)
    participant W as GSO worker
    participant L as Allocation library (SSA + GSO)
    participant DB as PostgreSQL
    Q->>W: job optimize(batchId)
    W->>DB: UPDATE batch SET status='SOLVING' WHERE status='CLOSED'
    W->>DB: đọc snapshot_payload
    W->>L: findCandidateBlocks cho từng nhóm (top-M)
    W->>L: greedy(priority order)
    W->>L: localSearch(init=greedy, deadline)
    W->>L: validate(solution)
    W->>DB: INSERT allocation_batch_runs, UPDATE items (cùng transaction)
    W->>SSAHistory: AllocationHistoryPort lưu kết quả GSO_BATCH
    W->>DB: UPDATE batch SET status='SOLVED' + outbox allocation.batch.completed
```

## UC-GSO-005 — Timeout và fallback

| Mục | Nội dung |
|---|---|
| Actors | System worker, Operator |
| Trigger | Deadline solver; lỗi solver; Operator ép fallback (API-GSO-015) |
| Preconditions | Batch `SOLVING` |
| Main Flow | 1. Dừng local search. 2. Lấy incumbent → validator. 3. Pass → chọn; fail → greedy. 4. Ghi run `TIMED_OUT`/`FALLBACK_GREEDY`, `metrics.fallbackUsed=true`. 5. `SOLVED` |
| Alternative Flows | A1. Operator ép fallback → bỏ qua bước 2 |
| Exception Flows | E1. Greedy lỗi → `FAILED`, items `UNASSIGNED/SOLVER_FAILED`, gửi thông báo khách |
| Postconditions | Batch `SOLVED` hoặc `FAILED` trong deadline |
| Business Rules | BR-GSO-016, 017, 018 |
| Permissions | PERM-GSO-012 |
| Requirements | FR-GSO-011 |
| Acceptance Criteria | AC-GSO-024, 025 |

## UC-GSO-006 — Duyệt và commit kết quả

| Mục | Nội dung |
|---|---|
| Actors | Organizer (MANUAL_APPROVAL), System (AUTO), MOD-04 |
| Trigger | Batch `SOLVED` |
| Preconditions | Validator pass; performance `ON_SALE` |
| Main Flow | 1. AUTO: `SOLVED → COMMITTING`; MANUAL: `SOLVED → PENDING_APPROVAL`, Organizer xem SCR-GSO-005 rồi duyệt (API-GSO-013). 2. Theo `priority_rank`, gọi MOD-04 tạo hold `ALLOCATION`. 3. Item `HELD` hoặc `CONFLICTED`. 4. Repair tối đa 2 vòng. 5. `COMMITTED`, publish `allocation.batch.committed`, thông báo khách (WebSocket `allocation.result_ready`) |
| Alternative Flows | A1. Quá hạn duyệt → `CANCELLED`. A2. Organizer hủy thay vì duyệt (API-GSO-014) |
| Exception Flows | E1. Worker chết → commit lại idempotent. E2. `sales_paused` → dừng commit |
| Postconditions | Hold `ALLOCATION` cho mọi item `HELD`; không ghế nào thuộc hai hold (INV-001) |
| Business Rules | BR-GSO-018, 019, 020, 021, 028, 031 |
| Permissions | PERM-GSO-010, PERM-GSO-011 |
| Requirements | FR-GSO-012 |
| Acceptance Criteria | AC-GSO-027, 028, 029 |

## UC-GSO-007 — Xem và phản hồi kết quả

| Mục | Nội dung |
|---|---|
| Actors | Customer; MOD-04, MOD-08 |
| Trigger | Thông báo kết quả |
| Preconditions | Item thuộc khách |
| Main Flow | 1. SCR-GSO-002 (API-GSO-003): sơ đồ highlight ghế, giá, đồng hồ TTL, breakdown điểm. 2. Chấp nhận (API-GSO-004) → order `PENDING_PAYMENT` → checkout. 3. Thanh toán thành công → `CONVERTED` |
| Alternative Flows | A1. Từ chối (API-GSO-005) → `DECLINED`. A2. `UNASSIGNED` → hiển thị lý do + liên kết chọn ghế thủ công |
| Exception Flows | E1. Hold hết hạn → 409, item `EXPIRED`. E2. Thanh toán lỗi → theo chính sách MOD-04/MOD-08 |
| Postconditions | Item ∈ {ACCEPTED, CONVERTED, DECLINED, EXPIRED} |
| Business Rules | BR-GSO-021, 022, 027 |
| Permissions | PERM-GSO-003, PERM-GSO-004 |
| Requirements | FR-GSO-013 |
| Acceptance Criteria | AC-GSO-030, 031, 032 |

## UC-GSO-008 — Dry-run so sánh thuật toán

| Mục | Nội dung |
|---|---|
| Actors | Analyst (chính), Organizer, Operator; Python/OR-Tools runner |
| Trigger | Cần bằng chứng chọn thuật toán, hồ sơ trọng số, tham số (PoC-05) — so sánh **chiến lược** theo đặc tả v2 |
| Preconditions | Nguồn: batch đã `FINALIZED` trong scope (ẩn danh) hoặc generator có seed |
| Main Flow | 1. SCR-GSO-007 (Operations Center) hoặc SCR-GSO-011 (Organizer Portal) chọn nguồn, chiến lược (thuật toán × hồ sơ trọng số × tham số), seeds, timeout. 2. API-GSO-017 tạo batch `DRY_RUN` (schema `lab`). 3. Job chạy chiến lược × seed (thuật toán [algorithms.md](algorithms.md) §4–6, §12). 4. API-GSO-018 trả bảng so sánh + gap so với ILP + tập Pareto + uplift so với GREEDY |
| Alternative Flows | A1. MOD-19/MOD-13 gọi thư viện trực tiếp trong mô phỏng |
| Exception Flows | E1. Runner OR-Tools lỗi → run ILP `FAILED`, phần còn lại vẫn báo cáo. E2. Dataset quá lớn → 422 |
| Postconditions | Runs trong `lab`; không có hold nào được tạo |
| Business Rules | BR-GSO-023, 025, 027, 039 |
| Permissions | PERM-GSO-013, PERM-GSO-014 |
| Requirements | FR-GSO-010 |
| Acceptance Criteria | AC-GSO-021, 022, 023, 046 |

## UC-GSO-009 — Giám sát và hủy batch

| Mục | Nội dung |
|---|---|
| Actors | Operator; Organizer (hủy batch của tổ chức) |
| Trigger | Batch chạy lâu, tải cao, sự cố |
| Preconditions | Batch chưa `COMMITTING` (hủy) |
| Main Flow | 1. SCR-GSO-006 xem danh sách batch đang chạy, thời gian, fallback, xung đột. 2. Đóng sớm/hủy/ép fallback với lý do. 3. Audit + publish `allocation.batch.cancelled` |
| Alternative Flows | A1. Chỉ theo dõi (read) |
| Exception Flows | E1. Batch đã `COMMITTING` → 409 `GSO_BATCH_STATE_INVALID` |
| Postconditions | Batch `CANCELLED`, items `CANCELLED`, khách được thông báo |
| Business Rules | BR-GSO-026, 028 |
| Permissions | PERM-GSO-008, 009, 011, 012 |
| Requirements | FR-GSO-003, FR-GSO-011 |
| Acceptance Criteria | AC-GSO-033 |

## UC-GSO-010 — Batch từ kết quả bốc thăm (Phase 4)

| Mục | Nội dung |
|---|---|
| Actors | System; MOD-16 FAE |
| Trigger | `access.draw.completed` |
| Preconditions | Draw thuộc performance `ON_SALE`; người trúng có yêu cầu nhóm (số vé, tier, ngân sách) đã khai khi đăng ký bốc thăm |
| Main Flow | 1. Consumer tạo batch `LOTTERY` (`CLOSED`), items theo rank. 2. UC-GSO-004. 3. `PENDING_APPROVAL` → Organizer duyệt (UC-GSO-006) |
| Alternative Flows | A1. Event trùng (redelivery) → bỏ qua nhờ unique `source_draw_id` |
| Exception Flows | E1. Thiếu thông tin nhóm của người trúng → item `UNASSIGNED/INVALID_REQUEST` |
| Postconditions | Batch LOTTERY đúng thứ tự rank, inversion = 0 |
| Business Rules | BR-GSO-030, 014 |
| Permissions | — (hệ thống); duyệt: PERM-GSO-010 |
| Requirements | FR-GSO-001, FR-GSO-009 |
| Acceptance Criteria | AC-GSO-019 |

## UC-GSO-011 — Cấu hình giới hạn solver nền tảng

| Mục | Nội dung |
|---|---|
| Actors | Super Admin |
| Trigger | Điều chỉnh năng lực hạ tầng hoặc theo kết quả benchmark |
| Preconditions | Đăng nhập Super Admin |
| Main Flow | 1. SCR-GSO-008 (API-GSO-019). 2. Sửa `max_timeout_ms`, `max_batch_requests`, `max_candidates_per_group`, `max_dry_run_seats`. 3. API-GSO-020 với `version` (optimistic lock). 4. Audit before/after |
| Alternative Flows | — |
| Exception Flows | E1. Ngoài khoảng an toàn → 422. E2. `version` cũ → 409 `GSO_VERSION_CONFLICT` |
| Postconditions | Giới hạn mới áp dụng cho batch tạo sau đó |
| Business Rules | BR-GSO-016 |
| Permissions | PERM-GSO-015 |
| Requirements | FR-GSO-011 |
| Acceptance Criteria | AC-GSO-026 |

## UC-GSO-012 — Phân tích kho ghế và nhu cầu

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator, Analyst; MOD-04 (trạng thái ghế, histogram đơn), MOD-17 (segment, ghế lẻ) |
| Trigger | Chuẩn bị mở batch, chọn chiến lược, hoặc theo dõi phân mảnh trong lúc bán |
| Preconditions | Performance thuộc scope, đã có seat map version `PUBLISHED` |
| Main Flow | 1. Mở SCR-GSO-009 (Operations Center) hoặc tab Phân tích của SCR-GSO-011. 2. API-GSO-021: số ghế theo 8 trạng thái theo khu, histogram đoạn, `blockCapacity[k]`, ghế lẻ. 3. API-GSO-022: nhu cầu theo cỡ nhóm, `supplyFit`. 4. Hệ thống tô cảnh báo cỡ nhóm có `unmetDemandEstimate > 0` |
| Alternative Flows | A1. Lọc theo hạng vé. A2. Nhóm theo khu của một hồ sơ trọng số (`groupBy = ZONE`) |
| Exception Flows | E1. Chưa có sơ đồ → 409 `GSO_SEAT_MAP_NOT_READY`. E2. Không có dữ liệu nhu cầu → `insufficientData`. E3. Vượt rate limit → 429 |
| Postconditions | Không thay đổi dữ liệu |
| Business Rules | BR-GSO-033, 035 |
| Permissions | PERM-GSO-016 |
| Requirements | FR-GSO-014, FR-GSO-015 |
| Acceptance Criteria | AC-GSO-040, 041 |

## UC-GSO-013 — Quản lý hồ sơ trọng số

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Operator, Analyst (đọc) |
| Trigger | Ban tổ chức muốn chiến lược trọng số dùng lại được |
| Preconditions | Organizer của tổ chức |
| Main Flow | 1. SCR-GSO-010 liệt kê hồ sơ mẫu và hồ sơ của tổ chức (API-GSO-023). 2. "Tạo từ mẫu" hoặc "Tạo mới". 3. Chỉnh 7 trọng số, chế độ, khu và `zoneTargets`. 4. API-GSO-024 lưu; audit. 5. Hồ sơ xuất hiện trong cấu hình batch (SCR-GSO-004) và chạy thử (SCR-GSO-011) |
| Alternative Flows | A1. Sửa (API-GSO-025 + `If-Match`). A2. Lưu trữ hồ sơ |
| Exception Flows | E1. Trọng số sai → 422 `GSO_WEIGHTS_INVALID`. E2. Trùng tên → 409 `GSO_PROFILE_NAME_TAKEN`. E3. Sửa hồ sơ mẫu → 409 `GSO_PROFILE_READ_ONLY`. E4. Version lệch → 409 `GSO_VERSION_CONFLICT` |
| Postconditions | Hồ sơ `ACTIVE`/`ARCHIVED`, version mới; batch đã `OPEN` không bị ảnh hưởng |
| Business Rules | BR-GSO-011, 034, 036 |
| Permissions | PERM-GSO-017, PERM-GSO-018 |
| Requirements | FR-GSO-017 |
| Acceptance Criteria | AC-GSO-043 |

## UC-GSO-014 — Chạy thử và áp dụng

| Mục | Nội dung |
|---|---|
| Actors | Organizer (chính), Operator, Analyst; MOD-04 (snapshot) |
| Trigger | Muốn biết trước tác động của chiến lược trên kho ghế hiện tại |
| Preconditions | Performance trong scope, `SCHEDULED`/`ON_SALE`/`SALES_PAUSED` |
| Main Flow | 1. Tab Chạy thử của SCR-GSO-011: chọn nguồn nhu cầu (item đang chờ / phân bố nhu cầu / nhập tay), 1..10 chiến lược. 2. API-GSO-017 (`source.liveInventory`). 3. Job chạy, WebSocket `allocation.dry_run_status_changed`. 4. API-GSO-018 hiển thị so sánh, baseline GREEDY, Pareto. 5. Organizer chọn chiến lược live → "Áp dụng" (API-GSO-026). 6. Batch `DRAFT` mới mở ở SCR-GSO-004 |
| Alternative Flows | A1. Operator/Analyst chạy thử tại SCR-GSO-007, không áp dụng. A2. Không áp dụng — dry-run hết hạn sau 24 giờ |
| Exception Flows | E1. 409 `GSO_DRY_RUN_EXPIRED`, `GSO_DRY_RUN_NOT_READY`. E2. 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE`, `GSO_DRY_RUN_TOO_LARGE` |
| Postconditions | Dữ liệu chạy thử chỉ ở `lab`; không hold nào; nếu áp dụng: batch `DRAFT` có `source_dry_run_id` |
| Business Rules | BR-GSO-023, 033, 037, 039 |
| Permissions | PERM-GSO-013, PERM-GSO-014, PERM-GSO-005 |
| Requirements | FR-GSO-018 |
| Acceptance Criteria | AC-GSO-044 |

```mermaid
sequenceDiagram
    actor ORG as Organizer
    participant API as GSO API
    participant BKG as MOD-04 Booking
    participant W as GSO worker (lab)
    ORG->>API: API-GSO-017 source liveInventory, strategies
    API->>BKG: snapshotAvailableSeats (read-only)
    API->>W: enqueue dry-run (schema lab)
    W->>W: chạy từng chiến lược x seed, validator
    W-->>ORG: WebSocket allocation.dry_run_status_changed
    ORG->>API: API-GSO-018 báo cáo so sánh
    ORG->>API: API-GSO-026 áp dụng chiến lược live
    API-->>ORG: batch DRAFT (chỉ cấu hình, không ghế)
```

## UC-GSO-015 — Đánh giá kết quả batch

| Mục | Nội dung |
|---|---|
| Actors | Operator, Organizer, Analyst; Accountant (doanh thu) |
| Trigger | Batch đã `SOLVED` hoặc `FINALIZED`; báo cáo sau đợt bán |
| Preconditions | Batch thật trong scope |
| Main Flow | 1. SCR-GSO-012 hoặc tab Đánh giá (SCR-GSO-005, SCR-GSO-011). 2. API-GSO-027. 3. Hiển thị uplift so với GREEDY, chất lượng, kết quả thực, lấp đầy theo khu |
| Alternative Flows | A1. Batch chưa `FINALIZED` → `stage = SOLUTION_ONLY`, phần thực tế để trống |
| Exception Flows | E1. Batch chưa có lời giải → 409 `GSO_EVALUATION_NOT_READY` |
| Postconditions | Không thay đổi dữ liệu (evaluation được ghi bởi hệ thống khi `FINALIZED`) |
| Business Rules | BR-GSO-038 |
| Permissions | PERM-GSO-019 |
| Requirements | FR-GSO-019 |
| Acceptance Criteria | AC-GSO-045 |

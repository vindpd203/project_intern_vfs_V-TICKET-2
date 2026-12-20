# Features — MOD-13 Simulation & Performance Laboratory (LAB)

> 16 chức năng (FEAT-LAB-001..012 từ vòng 1, FEAT-LAB-013..016 bổ sung theo đặc tả v2 mục M13). Mọi chức năng: **Implementation Status = ⬜ Not Started (Planned)**.
> FR tương ứng: `FR-LAB-NNN` ([functional-requirements.md](../../04-requirements/functional-requirements.md)). Mọi run chỉ chạy trên môi trường trong allowlist test (BR-LAB-001).
> "Run phá hủy" (destructive) = Stress, Soak, Failure Simulation (kể cả fault nghiệp vụ FEAT-LAB-015) và Scalability đổi số replica SUT trên môi trường dùng chung → cần phê duyệt qua
> **engine phê duyệt của MOD-01** (BR-LAB-013). Ưu tiên: toàn module thuộc **Phase 5**; "bước 1" = lát tối thiểu đo được, "bước 2" = mở rộng trong cùng phase ([README §3](README.md#3-chức-năng-chính)).
> Ranh giới với MOD-19 TWN: LAB tạo **tải/lỗi thật** lên một instance hệ thống trong môi trường test (schema `lab`, INV-012); mô phỏng **nghiệp vụ** bằng mô hình (doanh thu, lấp đầy, chính sách) thuộc TWN (schema `sim`).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M13. Simulation & Performance Laboratory** (13.1–13.4). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Độ phủ | Ghi chú |
|---|---|---|---|---|
| 13.1 | Sinh người dùng giả lập | FEAT-LAB-002 | Đã có | Người dùng giả domain `@lab.invalid`, ví mô phỏng có số dư |
| 13.1 | Sinh sự kiện giả lập | FEAT-LAB-002 | Mở rộng | Thêm `events`, `performancesPerEvent`, `ticketTypes` (≤ 8 hạng), `eventStatusMix` |
| 13.1 | Sinh sơ đồ ghế | FEAT-LAB-002 | Mở rộng | Thêm `seatStateMix` (`BLOCKED`/`MAINTENANCE`/`RESERVED`), `viewRestrictedPct` (thuộc tính, không phải trạng thái), khu đứng |
| 13.1 | Sinh đơn hàng | FEAT-LAB-002 | Mở rộng | `paidOrders` có sẵn; thêm `orderMix` (`PENDING_PAYMENT`, `PAID`, `CANCELLED`, `EXPIRED`) tạo qua luồng thật (BR-LAB-026) |
| 13.1 | Mô phỏng người mua cá nhân | FEAT-LAB-013 | Mới | Persona `SOLO_BUYER` |
| 13.1 | Mô phỏng nhóm khách hàng | FEAT-LAB-013 | Mới | Persona `GROUP_BUYER` (3–6 vé liền kề, tối đa 6 vé/đơn) |
| 13.1 | Mô phỏng người bỏ giỏ hàng | FEAT-LAB-013 | Mới | Persona `CART_ABANDONER` (bỏ ghế chủ động hoặc để hết TTL 5 phút) |
| 13.1 | Mô phỏng thanh toán thất bại | FEAT-LAB-013 | Mới | Persona `PAYMENT_FAILER` qua điều khiển thử nghiệm của cổng thanh toán mô phỏng (ADR-013, BR-LAB-022) |
| 13.1 | Mô phỏng nhiều người cùng chọn ghế | FEAT-LAB-007 | Đã có | 10.000 người cùng một ghế (mục tiêu nghiên cứu), hold chồng lấn |
| 13.2 | Load Testing | FEAT-LAB-003 | Đã có | |
| 13.2 | Stress Testing | FEAT-LAB-004 | Đã có | |
| 13.2 | Spike Testing | FEAT-LAB-005 | Đã có | |
| 13.2 | Soak Testing | FEAT-LAB-006 | Đã có | |
| 13.2 | Concurrency Testing | FEAT-LAB-007 | Đã có | |
| 13.2 | Scalability Testing | FEAT-LAB-014 | Mới | Loại scenario `SCALABILITY`, ≥ 3 điểm quy mô |
| 13.3 | Redis ngừng hoạt động | FEAT-LAB-008 | Đã có | Fault `REDIS_DOWN` (chỉ khi ADR-008 chấp nhận Redis) |
| 13.3 | Database mất kết nối | FEAT-LAB-008 | Đã có | Fault `DB_CONNECTION_DROP`, `DB_RESTART` |
| 13.3 | Worker bị dừng | FEAT-LAB-008 | Đã có | Fault `WORKER_KILL` |
| 13.3 | Server khởi động lại | FEAT-LAB-008 | Mở rộng | Fault mới `API_RESTART` |
| 13.3 | WebSocket mất kết nối | FEAT-LAB-008 | Đã có | Fault `WS_DROP` |
| 13.3 | Payment Gateway phản hồi chậm | FEAT-LAB-008 | Mở rộng | Fault mới `PAYMENT_GATEWAY_SLOW` |
| 13.3 | Webhook gửi nhiều lần | FEAT-LAB-008 | Mở rộng | Fault mới `WEBHOOK_DUPLICATE` |
| 13.3 | Message Queue bị tồn đọng | FEAT-LAB-008 | Mở rộng | Fault mới `QUEUE_BACKLOG` (outbox relay + job queue; kiến trúc không có message broker riêng) |
| 13.3 | Hủy sự kiện và hoàn tiền hàng loạt | FEAT-LAB-015 | Mới | Fault nghiệp vụ `EVENT_CANCEL_BULK_REFUND`, mục tiêu 10.000 giao dịch |
| 13.4 | Request/Second | FEAT-LAB-010 | Đã có | |
| 13.4 | Throughput | FEAT-LAB-010 | Mở rộng | Thông lượng giao dịch nghiệp vụ (hold/s, đơn PAID/s, payment/s, refund/s, vé phát hành/s, check-in/s), tách khỏi RPS HTTP |
| 13.4 | Response Time | FEAT-LAB-010 | Đã có | |
| 13.4 | P50, P95, P99 | FEAT-LAB-010 | Đã có | |
| 13.4 | Error Rate | FEAT-LAB-010 | Đã có | |
| 13.4 | CPU, RAM | FEAT-LAB-010 | Đã có | |
| 13.4 | Database Connections | FEAT-LAB-010 | Đã có | |
| 13.4 | Số ghế bán trùng | FEAT-LAB-016 | Mới | Phải = 0 (INV-001, INV-002); đặc tả v2: 0% bán trùng |
| 13.4 | Số giao dịch bị ghi nhận trùng | FEAT-LAB-016 | Mới | Phải = 0 (INV-004, INV-005, INV-006, bút toán/ vé trùng) |
| 13.4 | Thời gian phục hồi | FEAT-LAB-008 | Đã có | `recoveryTimeSeconds` mỗi fault; hiển thị trên SCR-LAB-005 |
| 13.4 | So sánh kết quả trước và sau tối ưu | FEAT-LAB-011 | Mở rộng | Báo cáo so sánh "trước/sau" có nhãn nhóm run và `optimizationRef` (API-LAB-026) |

Tổng: **35** gạch đầu dòng — Đã có 18, Mở rộng 9, Mới 8, Thuộc module khác 0.

## Tổng hợp

| FEAT | Tên | Actor chính | Priority | Status |
|---|---|---|---|---|
| FEAT-LAB-001 | Quản lý kịch bản kiểm thử | Operator, Analyst (BENCHMARK) | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-002 | Quản lý dữ liệu giả lập | Operator, Analyst | Phase 5 (bước 1; mở rộng v2: bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-003 | Load Testing | Operator | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-004 | Stress Testing | Operator (+ Super Admin duyệt) | Phase 5 (bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-005 | Spike Testing | Operator | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-006 | Soak Testing | Operator (+ Super Admin duyệt) | Phase 5 (bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-007 | Concurrency Testing | Operator | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-008 | Failure Simulation | Operator (+ Super Admin duyệt) | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog) | ⬜ Not Started (Planned) |
| FEAT-LAB-009 | Algorithm Benchmark | Analyst, Operator | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-010 | Performance Monitoring | Operator, Analyst | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-011 | So sánh kết quả | Operator, Analyst | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-012 | Xuất báo cáo | Operator, Analyst | Phase 5 (bước 1) | ⬜ Not Started (Planned) |
| FEAT-LAB-013 | Mô phỏng hành vi người dùng ảo (persona mix) | Operator | Phase 5 (bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-014 | Scalability Testing | Operator (+ Super Admin duyệt khi đổi replica trên môi trường dùng chung) | Phase 5 (bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-015 | Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | Operator (+ Super Admin duyệt) | Phase 5 (bước 2) | ⬜ Not Started (Planned) |
| FEAT-LAB-016 | Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | Operator, Analyst | Phase 5 (bước 1) | ⬜ Not Started (Planned) |

---

## FEAT-LAB-001 — Quản lý kịch bản kiểm thử

| Mục | Nội dung |
|---|---|
| Mô tả | CRUD `lab.test_scenarios`: loại (`LOAD`, `STRESS`, `SPIKE`, `SOAK`, `CONCURRENCY`, `FAILURE`, `BENCHMARK`; v2 thêm `SCALABILITY` — FEAT-LAB-014), hỗn hợp persona `userMix` (FEAT-LAB-013), kế hoạch quy mô `scalePlan` (FEAT-LAB-014), tham chiếu script (đường dẫn trong repo + SHA-256 nội dung), profile tải (executor k6, stages, VU/arrival rate), ngưỡng pass/fail, mục tiêu được kiểm chứng, fault plan, cờ `destructive`. Có version; bị khóa sau run đầu tiên |
| Mục đích | Mỗi kết quả gắn với một định nghĩa test bất biến (BR-LAB-010) |
| Actor | Operator (mọi loại), Analyst (chỉ `BENCHMARK`), Super Admin |
| Điều kiện trước | PERM-LAB-001/003; môi trường không phải production (module bật) |
| Điều kiện sau | Scenario `DRAFT` hoặc version mới; audit log |
| Input | `code`, `name`, `type`, `scriptRef`, `scriptSha256`, `loadProfile`, `thresholds[]` (metric, toán tử, giá trị), `targetRefs[]` (mục tiêu quy mô), `faultPlan?`, `defaultDatasetId?` |
| Output | `scenarioId`, `version`, `status`, `destructive` (suy ra từ `type`) |
| Business Rules | BR-LAB-010, BR-LAB-013, BR-LAB-019 |
| Main Flow | 1. Chọn loại → 2. Nhập script ref (hệ thống kiểm tra file tồn tại ở commit chỉ định nếu runner báo cáo được) → 3. Khai báo profile + ngưỡng → 4. Lưu `DRAFT` |
| Alternative Flow | A1. Nhân bản từ scenario có sẵn (version mới). A2. Import scenario từ file YAML trong repo (`code` trùng → version mới) |
| Exception Flow | E1. Sửa scenario `LOCKED` → 409 `LAB_SCENARIO_LOCKED`. E2. Analyst tạo loại khác `BENCHMARK` → 403 `LAB_SCENARIO_TYPE_FORBIDDEN`. E3. Thời lượng vượt `lab.max_run_minutes` → 422 `LAB_DURATION_EXCEEDED` |
| Validation | [validations.md §1](validations.md#1-test-scenario) |
| Permissions | PERM-LAB-001, 002, 003, 004 |
| Màn hình | SCR-LAB-002, SCR-LAB-009 (policy `lab.*`) |
| API | API-LAB-001, 002, 003, 004, 005 |
| Dependencies | Repo Git (script), MOD-14 |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-001, AC-LAB-002, AC-LAB-021 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-002 — Quản lý dữ liệu giả lập

| Mục | Nội dung |
|---|---|
| Mô tả | Sinh dataset tổng hợp tất định bằng seed trong DB của môi trường test: tổ chức, venue, seat map (đến 50.000 ghế cho mục tiêu; tối đa 100.000 cho stress), suất diễn, người dùng giả (email `@lab.invalid`), ví mô phỏng có số dư, đơn đã thanh toán (cho test hoàn tiền 10.000 giao dịch). Liệt kê, xem checksum, purge. **Mở rộng đặc tả v2 (13.1):** sự kiện giả lập (`events`, `performancesPerEvent`, `ticketTypes` ≤ 8 hạng, `eventStatusMix` trên các trạng thái sự kiện của domain-model §3.1), sơ đồ ghế có `seatStateMix` cho trạng thái tĩnh `BLOCKED`/`MAINTENANCE`/`RESERVED` (phần còn lại `AVAILABLE`), `viewRestrictedPct` (thuộc tính `map_seats.view_restriction`), `standingZones`; đơn hàng theo `orderMix` (`PENDING_PAYMENT`, `PAID`, `CANCELLED`, `EXPIRED`). Trạng thái `HELD`, `PAYMENT_PENDING`, `SOLD`, `RECOVERY_HOLD` chỉ xuất hiện qua luồng thật (hold → đơn → thanh toán mô phỏng), không ghi thẳng (BR-LAB-026). Tài khoản tổng hợp cho actor nghiệp vụ (organizer, người duyệt) phục vụ FEAT-LAB-015 |
| Mục đích | Mọi run dùng dữ liệu biết trước, tái tạo được, không có PII (BR-LAB-002, BR-LAB-014) |
| Actor | Operator; Analyst (nền tảng) chỉ sinh dataset cho benchmark thuật toán (in-memory/JSON, không vào DB) |
| Điều kiện trước | Môi trường đích trong allowlist; PERM-LAB-005 |
| Điều kiện sau | `lab.datasets` `READY` với `checksum`, `rowCounts`; dữ liệu nghiệp vụ tổng hợp nằm trong DB của môi trường test, đánh dấu `lab_dataset_id` |
| Input | `name`, `generatorVersion`, `seed`, `environmentId`, `params` (`seats`, `sectionsPerVenue`, `users`, `paidOrders`, `walletBalanceVnd`, `performances`; v2: `events`, `performancesPerEvent`, `ticketTypes`, `eventStatusMix`, `seatStateMix`, `viewRestrictedPct`, `standingZones`, `orderMix`, `syntheticActors`) |
| Output | `datasetId`, `status`, `checksum`, `rowCounts` |
| Business Rules | BR-LAB-001, BR-LAB-002, BR-LAB-014, BR-LAB-026 |
| Main Flow | 1. Chọn môi trường + tham số + seed → 2. API tạo dataset `GENERATING` (202) → 3. Runner/job sinh dữ liệu qua seed script (gọi service tầng domain hoặc bulk insert vào môi trường test) → 4. Tính checksum → `READY` |
| Alternative Flow | A1. Dataset benchmark thuật toán: sinh file JSON (sơ đồ + yêu cầu nhóm) lưu artifact, không vào DB. A2. Purge: xóa dữ liệu nghiệp vụ tổng hợp, giữ metadata (`PURGED`) |
| Exception Flow | E1. Tham số vượt giới hạn → 422 `LAB_DATASET_PARAMS_INVALID`. E2. Sinh lỗi giữa chừng → `FAILED`, dọn dữ liệu đã ghi. E3. `seatStateMix` chứa trạng thái động (`HELD`, `PAYMENT_PENDING`, `SOLD`, `RECOVERY_HOLD`) hoặc tổng > 100% → 422 `LAB_SEAT_STATE_MIX_INVALID` |
| Validation | [validations.md §2](validations.md#2-dataset) |
| Permissions | PERM-LAB-005, PERM-LAB-006 |
| Màn hình | SCR-LAB-003 |
| API | API-LAB-006, 007, 008 |
| Dependencies | MOD-14 (môi trường), các module nghiệp vụ (seed qua service) |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-003, AC-LAB-004, AC-LAB-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-003 — Load Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Đo hành vi hệ thống ở tải mục tiêu ổn định: k6 executor `ramping-arrival-rate`/`ramping-vus` tới mức mục tiêu (ví dụ 50.000 người dùng đồng thời — **mục tiêu**), duy trì, hạ tải. Luồng người dùng: xem sự kiện → tải sơ đồ → giữ ghế → tạo đơn → thanh toán mô phỏng |
| Mục đích | Xác nhận hệ thống đáp ứng tải mục tiêu ổn định mà không vi phạm invariant |
| Actor | Operator |
| Điều kiện trước | Scenario `LOAD`; dataset `READY`; môi trường đích rảnh (env lock); PERM-LAB-007 |
| Điều kiện sau | Run `COMPLETED` với metric p50/p95/p99 theo endpoint, RPS, error rate, số vi phạm invariant (phải = 0), verdict `PASS`/`FAIL`/`INCONCLUSIVE` |
| Input | `scenarioId`, `datasetId`, `environmentId`, `commitSha`, `Idempotency-Key`, `notes` |
| Output | `runId`, metric, verdict, metadata máy |
| Business Rules | BR-LAB-001, 003, 006, 007, 008, 009, 018 |
| Main Flow | WF-LAB-001: tạo run → khóa môi trường → runner nhận → warm-up → đo → gửi kết quả → tính verdict theo ngưỡng → `COMPLETED` → nhả khóa |
| Alternative Flow | A1. Chạy từ CI (GitHub Actions) với môi trường Testcontainers tạm (quy mô nhỏ). A2. Runner nhiều máy (k6 phân tán) — Phase 5 (bước 2) |
| Exception Flow | E1. Môi trường đang bận → run xếp hàng ở `CREATED`; với `failIfBusy=true` → 409 `LAB_ENVIRONMENT_BUSY`. E2. Đích production → 422 `LAB_TARGET_NOT_ALLOWED`. E3. Runner mất heartbeat → `FAILED` (`RUNNER_LOST`) |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007, 009, 010 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 |
| API | API-LAB-009, 010, 011, 012, 015 |
| Dependencies | MOD-04, MOD-05, MOD-08 (SUT), MOD-14 |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-005, AC-LAB-018, AC-LAB-020, AC-LAB-023 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-004 — Stress Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Tìm điểm gãy: tăng tải theo bậc (ví dụ mỗi bậc +10% so với mục tiêu) cho đến khi ngưỡng dừng bị vượt (error rate, p95, CPU DB) hoặc đạt bậc tối đa; ghi bậc đầu tiên vượt ngưỡng và hành vi suy giảm (từ chối có kiểm soát 429/503 hay lỗi 5xx) |
| Mục đích | Biết giới hạn thực tế và cách hệ thống suy giảm để đặt quota/admission rate an toàn |
| Actor | Operator; Super Admin duyệt trên môi trường dùng chung |
| Điều kiện trước | Scenario `STRESS`; run được duyệt (nếu môi trường dùng chung); env lock |
| Điều kiện sau | `breakingPoint` (bậc tải, metric vượt), đường cong tải–độ trễ; invariant vẫn phải giữ (0 bán trùng) |
| Input | Như FEAT-LAB-003 + `stepPct`, `maxSteps`, `stopConditions[]` |
| Output | `breakingPoint`, metric từng bậc |
| Business Rules | BR-LAB-007, 008, 013 |
| Main Flow | 1. Tạo run → `PENDING` + approval request ở engine MOD-01 → 2. Super Admin (khác người tạo) duyệt trong hàng chờ phê duyệt chung → LAB nhận `identity.approval.approved` → 3. Runner chạy bậc → 4. Điều kiện dừng → hạ tải → 5. Ghi kết quả |
| Alternative Flow | A1. Môi trường tạm (Testcontainers/local) → không cần duyệt |
| Exception Flow | E1. Engine phê duyệt MOD-01 phát `identity.approval.rejected` → run `CREATED → CANCELLED`, `cancel_reason=APPROVAL_REJECTED` ([state-machine §1](state-machine.md#1-test-run-labtest_runsstatus)). E2. Duyệt hết hạn (24 giờ) → `CANCELLED`, `cancel_reason=APPROVAL_EXPIRED` |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007, PERM-LAB-008 |
| Màn hình | SCR-LAB-004, SCR-LAB-005; duyệt trong hàng chờ phê duyệt chung của engine MOD-01 (SCR-LAB-010 Deprecated) |
| API | API-LAB-009; phê duyệt qua engine MOD-01 (API-LAB-013 Deprecated) |
| Dependencies | MOD-14, MOD-01 (engine phê duyệt) |
| Priority | Phase 5 (bước 2) |
| Acceptance Criteria | AC-LAB-006, AC-LAB-019 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-005 — Spike Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Mô phỏng thời điểm mở bán: lượng truy cập tăng từ gần 0 lên đỉnh trong thời gian ngắn (mục tiêu 200.000 người truy cập khi mở bán — **mục tiêu**). Đo khả năng Virtual Waiting Room hấp thụ, thời gian vào hàng, tỷ lệ lỗi, tốc độ admission thực tế, thời gian phục hồi sau đỉnh |
| Mục đích | Kiểm chứng khả năng chịu đỉnh mở bán và giá trị của Virtual Waiting Room |
| Actor | Operator |
| Điều kiện trước | Scenario `SPIKE`; suất diễn trong dataset ở trạng thái sẵn sàng mở bán; queue room cấu hình |
| Điều kiện sau | Metric: thời gian join hàng p95, error rate trong cửa sổ đỉnh, độ trễ cập nhật vị trí qua WebSocket, thời gian về trạng thái ổn định |
| Input | Như FEAT-LAB-003 + `peakArrivals`, `rampSeconds`, `holdPeakSeconds` |
| Output | Metric + verdict; nếu quy mô chạy < mục tiêu thì kèm phần quy đổi tách riêng (BR-LAB-004) |
| Business Rules | BR-LAB-004, 005, 007, 018 |
| Main Flow | WF-LAB-001 với profile spike |
| Alternative Flow | A1. Không có waiting room (đo baseline để chứng minh giá trị của WRM) |
| Exception Flow | E1. Load generator bão hòa → kết quả gắn `generatorSaturated=true`, verdict `INCONCLUSIVE` |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 |
| API | API-LAB-009, API-LAB-014 |
| Dependencies | MOD-05 WRM, MOD-04 BKG |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-007, AC-LAB-017 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-006 — Soak Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Tải vừa phải kéo dài (mặc định 4 giờ, tối đa 8 giờ — đề xuất) để phát hiện rò rỉ bộ nhớ, cạn connection pool, job hết hạn hold chạy chậm dần, outbox tồn đọng, tăng trưởng bảng |
| Mục đích | Phát hiện lỗi chỉ xuất hiện khi chạy lâu (rò rỉ, tồn đọng job/outbox) |
| Actor | Operator; Super Admin duyệt trên môi trường dùng chung |
| Điều kiện trước | Scenario `SOAK`; duyệt; env lock |
| Điều kiện sau | Metric drift theo giờ: heap, connections, độ trễ job expire hold (so với TTL 300 s), độ dài outbox; cờ `leakSuspected` |
| Input | Như FEAT-LAB-003 + `durationMinutes` |
| Output | Chuỗi thời gian + đánh giá drift |
| Business Rules | BR-LAB-013, 019 |
| Main Flow | WF-LAB-001 với profile soak; lấy mẫu tài nguyên mỗi 60 s |
| Alternative Flow | A1. Rút ngắn (30 phút) trong môi trường tạm cho kiểm thử LAB |
| Exception Flow | E1. Vượt `lab.max_run_minutes` → runner tự dừng, `FAILED` (`DURATION_EXCEEDED`) |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007, PERM-LAB-008 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 |
| API | API-LAB-009, API-LAB-014 |
| Dependencies | MOD-14 (metrics tài nguyên) |
| Priority | Phase 5 (bước 2) |
| Acceptance Criteria | AC-LAB-008, AC-LAB-019 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-007 — Concurrency Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Kiểm chứng tính đúng dưới tranh chấp (PoC-01, PoC-02): (a) 10.000 VU cùng giữ **một ghế** trong cùng thời điểm (barrier); (b) hold chồng lấn nhiều ghế; (c) thanh toán trùng cùng `Idempotency-Key` và khác key cho cùng đơn; (d) hoàn tiền hàng loạt 10.000 giao dịch; (e) giới hạn 6 vé/đơn và 1 hold hoạt động/người dưới tải. Sau run chạy **truy vấn kiểm tra invariant** trên DB |
| Mục đích | Chứng minh bằng số liệu: không bán trùng ghế (R02), không ghi trùng thanh toán (R03) |
| Actor | Operator |
| Điều kiện trước | Scenario `CONCURRENCY`; dataset có ghế/đơn đích |
| Điều kiện sau | Bảng kiểm: số hold thành công = 1, số `BKG_SEAT_UNAVAILABLE`, số ghế bán trùng (= 0, INV-001), số đơn có > 1 payment `SUCCEEDED` (= 0, INV-004), tổng hoàn ≤ tổng trả (INV-005), độ trễ phân bố |
| Input | Như FEAT-LAB-003 + `contentionTarget` (seat id/đơn id), `concurrency`, `invariantChecks[]` |
| Output | `invariantViolations` (số), verdict — **bất kỳ vi phạm nào → FAIL** (BR-LAB-007) |
| Business Rules | BR-LAB-007, 009 |
| Main Flow | 1. Chuẩn bị ghế `AVAILABLE` → 2. k6 `shared-iterations` với barrier đồng bộ thời điểm → 3. Thu kết quả HTTP → 4. Runner chạy SQL kiểm tra invariant → 5. Gửi kết quả |
| Alternative Flow | A1. So sánh hai chiến lược ADR-012 (conditional UPDATE vs Redis lock) trên cùng dataset → dữ liệu cho ADR |
| Exception Flow | E1. Truy vấn invariant không chạy được → verdict `INCONCLUSIVE`, không được `PASS` |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 |
| API | API-LAB-009, API-LAB-015 |
| Dependencies | MOD-04 BKG, MOD-08 PAY, ADR-012, ADR-008 |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-009, AC-LAB-010, AC-LAB-025 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-008 — Failure Simulation

| Mục | Nội dung |
|---|---|
| Mô tả | Tiêm lỗi **thật** vào môi trường test theo fault catalog trong khi có tải: dừng worker giữa chừng, khởi động lại PostgreSQL, ngắt kết nối DB, Redis down (nếu ADR-008 chấp nhận Redis), mất WebSocket, trễ mạng; **mở rộng đặc tả v2 (13.3):** khởi động lại server API (`API_RESTART`), cổng thanh toán mô phỏng phản hồi chậm (`PAYMENT_GATEWAY_SLOW`), webhook gửi nhiều lần/đảo thứ tự (`WEBHOOK_DUPLICATE`), tồn đọng outbox relay/job queue (`QUEUE_BACKLOG`) — chi tiết kiểm tra phục hồi tại [business-rules §3](business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi). Kiểm chứng "phục hồi giao dịch dở dang": hold hết hạn đúng sau TTL + grace, outbox được giao sau phục hồi, không thanh toán trùng, không vé mồ côi |
| Mục đích | Kiểm chứng khả năng phục hồi giao dịch dở dang khi hạ tầng gặp sự cố |
| Actor | Operator; Super Admin duyệt trên môi trường dùng chung |
| Điều kiện trước | Scenario `FAILURE` với `faultPlan`; duyệt; env lock |
| Điều kiện sau | Timeline lỗi; thời gian phục hồi (từ lỗi đến error rate về ngưỡng); kết quả kiểm tra invariant và kiểm tra phục hồi |
| Input | `faultPlan[]`: `fault` (catalog), `atSecond`, `durationSeconds`, `target` (service/container), `params` theo fault (ví dụ `delayMs`/`timeoutPct` cho `PAYMENT_GATEWAY_SLOW`, `copies`/`shuffle` cho `WEBHOOK_DUPLICATE`, `mode` `GRACEFUL`/`KILL` cho `API_RESTART`) |
| Output | `recoveryTimeSeconds` mỗi lỗi, `invariantViolations`, `recoveryChecks[]` |
| Business Rules | BR-LAB-007, 013, 017, 022, 025 |
| Main Flow | WF-LAB-003 |
| Alternative Flow | A1. Bước 1: chỉ `WORKER_KILL` và `DB_CONNECTION_DROP` trên môi trường Docker Compose/Testcontainers. A2. Fault nghiệp vụ `EVENT_CANCEL_BULK_REFUND` → FEAT-LAB-015 |
| Exception Flow | E1. Fault không thuộc catalog hoặc môi trường không có năng lực cần thiết (Redis, Docker context, điều khiển cổng mô phỏng) → 422 `LAB_FAULT_NOT_SUPPORTED`. E2. Môi trường không tự hồi phục sau `durationSeconds` + 10 phút → `FAILED` (`ENVIRONMENT_UNRECOVERED`), cảnh báo Operator qua Notification Center MOD-14. E3. Điều khiển thử nghiệm của cổng thanh toán mô phỏng không phản hồi khi runner bắt đầu → `FAILED` (`PROVIDER_CONTROL_UNAVAILABLE`) trước khi gửi tải |
| Validation | [validations.md §1](validations.md#1-test-scenario) |
| Permissions | PERM-LAB-007, PERM-LAB-008 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 |
| API | API-LAB-009, API-LAB-015, API-LAB-027 (catalog fault); phê duyệt qua engine MOD-01 (API-LAB-013 Deprecated) |
| Dependencies | MOD-14 (Docker/Compose, điều khiển outbox relay/job worker trong môi trường test), MOD-08 PAY (điều khiển thử nghiệm của cổng thanh toán mô phỏng — ADR-013), MOD-20 TTM (truy vết giao dịch dở dang) |
| Priority | Phase 5 (bước 1: 2 loại lỗi; bước 2: đầy đủ catalog) |
| Acceptance Criteria | AC-LAB-011, AC-LAB-019, AC-LAB-035, AC-LAB-036, AC-LAB-037, AC-LAB-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-009 — Algorithm Benchmark

| Mục | Nội dung |
|---|---|
| Mô tả | Đo thuật toán dạng hàm thuần trên cùng dataset + seed: allocation (brute force, greedy, sliding window + prefix sum, local search — MOD-06 SSA / MOD-15 GSO), đối chiếu ILP OR-Tools (Python), recovery matching (Greedy/Hungarian/Min-Cost Max-Flow — MOD-12, tái phân bổ 500–5.000 ghế), engine TWN (PoC-07). Metric: latency p50/p95, occupancy, orphan rate, group satisfaction, khoảng cách tối ưu (gap) so với ILP, số lần timeout/fallback |
| Mục đích | So sánh thuật toán tái lập được, cung cấp bằng chứng cho PoC-04/05/06/07 |
| Actor | Analyst, Operator |
| Điều kiện trước | Scenario `BENCHMARK`; dataset benchmark (JSON) |
| Điều kiện sau | `lab.benchmark_results` mỗi (thuật toán, version, quy mô, metric) |
| Input | `algorithms[]` (id + version), `scales[]`, `repetitions`, `timeLimitMs` |
| Output | Bảng kết quả + biểu đồ theo quy mô |
| Business Rules | BR-LAB-003, 011 |
| Main Flow | 1. Chọn thuật toán, quy mô → 2. Runner (Jest/Node script; Python cho OR-Tools) chạy lặp → 3. Ghi kết quả |
| Alternative Flow | A1. Chạy trong CI mỗi PR ở quy mô nhỏ → so baseline (FEAT-LAB-011) |
| Exception Flow | E1. Thuật toán vượt `timeLimitMs` → ghi `timeout=true` và kết quả fallback greedy (R05), không loại khỏi báo cáo |
| Validation | [validations.md §3](validations.md#3-test-run) |
| Permissions | PERM-LAB-007 (Analyst: chỉ `BENCHMARK`) |
| Màn hình | SCR-LAB-008 |
| API | API-LAB-009, API-LAB-015 |
| Dependencies | MOD-06, MOD-15, MOD-19, MOD-12 (thư viện thuần) |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-010 — Performance Monitoring

| Mục | Nội dung |
|---|---|
| Mô tả | Theo dõi run trực tiếp (Test Dashboard của đặc tả v2 mục 13.4): metric k6 (RPS, response time, p50/p95/p99, error rate, VU), metric SUT (CPU, RAM, connections DB, lock wait, độ dài outbox, event loop lag), metric load generator (CPU — phát hiện bão hòa); heartbeat runner; nhận kết quả từ runner (ingest). **Mở rộng v2:** *throughput nghiệp vụ* — số giao dịch hoàn tất mỗi giây theo loại (`throughput_holds_per_s`, `throughput_orders_paid_per_s`, `throughput_payments_per_s`, `throughput_refunds_per_s`, `throughput_tickets_issued_per_s`, `throughput_checkins_per_s`), đếm từ phản hồi thành công của k6 và đối chiếu số dòng tạo trong SUT sau run; hiển thị tách khỏi RPS HTTP (RPS gồm cả request lỗi/đọc). Bảng điều khiển gom thêm thời gian phục hồi (FEAT-LAB-008) và bộ đếm tính đúng (FEAT-LAB-016) |
| Mục đích | Phát hiện sớm run lỗi/không tin cậy và có dữ liệu để chẩn đoán |
| Actor | Operator, Analyst; runner (service account) |
| Điều kiện trước | Run `RUNNING` |
| Điều kiện sau | Metric lưu (tóm tắt vào DB, chuỗi thời gian thô là artifact) |
| Input | Runner events: `STARTED`, `HEARTBEAT`, `METRICS_CHUNK`, `FINISHED`, `ERRORED` (có `chunkSeq` để idempotent) |
| Output | Dashboard live; cờ `generatorSaturated`; metric throughput nghiệp vụ trong `lab.benchmark_results` |
| Business Rules | BR-LAB-006, 009, 018 |
| Main Flow | 1. Runner gửi chunk mỗi 10 s → 2. API lưu tóm tắt → 3. WS `lab.run_metrics` tới UI |
| Alternative Flow | A1. Không có kết nối tới LAB API (CI offline) → runner ghi file JSON, import sau qua API-LAB-015 |
| Exception Flow | E1. Không có heartbeat 60 s → `FAILED` (`RUNNER_LOST`), nhả env lock. E2. Chunk trùng `chunkSeq` → bỏ qua (200) |
| Validation | [validations.md §4](validations.md#4-runner-ingest) |
| Permissions | PERM-LAB-010, PERM-LAB-015 |
| Màn hình | SCR-LAB-005 |
| API | API-LAB-014, API-LAB-015 |
| Dependencies | MOD-14 (metrics SUT) |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-013, AC-LAB-022, AC-LAB-026, AC-LAB-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-011 — So sánh kết quả

| Mục | Nội dung |
|---|---|
| Mô tả | So sánh 2–6 run `COMPLETED`: cùng scenario version + dataset → so trực tiếp; khác → `comparable=false` kèm diff (commit, máy, dataset, cấu hình). Đặt baseline cho scenario; run mới tệ hơn baseline quá `lab.regression_threshold_pct` → cờ hồi quy. **Mở rộng v2 (so sánh trước/sau tối ưu):** người dùng gán run vào nhóm `BEFORE`/`AFTER` và ghi `optimizationRef` (ví dụ phương án ADR-012, PR/commit thêm index); hệ thống xuất báo cáo so sánh có metadata của mọi run, trung vị mỗi nhóm, Δ/Δ% và bộ đếm tính đúng của cả hai nhóm (BR-LAB-012: chỉ khác commit/cấu hình đang được tối ưu; khác dataset/scenario version/môi trường → báo cáo vẫn sinh nhưng gắn cảnh báo, không kết luận cải thiện) |
| Mục đích | Phát hiện hồi quy hiệu năng giữa các commit và so sánh phương án kỹ thuật (ADR) |
| Actor | Operator, Analyst |
| Điều kiện trước | Run `COMPLETED` trong quyền đọc |
| Điều kiện sau | Kết quả so sánh (không lưu); baseline: `is_baseline=true` cho đúng một run mỗi (scenario, environment) |
| Input | `runIds[]`, `baselineRunId`; promote: `runId`; xuất trước/sau: `beforeRunIds[]`, `afterRunIds[]`, `optimizationRef`, `format` |
| Output | Bảng metric, Δ, Δ%, `comparable`, `diffs[]`, `regressions[]` |
| Business Rules | BR-LAB-012, 016 |
| Main Flow | 1. Chọn run → 2. API so sánh → 3. Hiển thị; tùy chọn "Đặt làm baseline" |
| Alternative Flow | A1. CI so sánh tự động run mới với baseline và post kết quả lên PR (qua `lab.run.completed`) |
| Exception Flow | E1. Run chưa xong → 422 `LAB_COMPARE_RUN_NOT_COMPLETED`. E2. Promote run có `dirty=true` hoặc verdict `INCONCLUSIVE` → 422 `LAB_BASELINE_NOT_ELIGIBLE`. E3. Nhóm trước/sau rỗng hoặc một run nằm ở cả hai nhóm → 422 `LAB_COMPARE_LABELS_INVALID` |
| Validation | [validations.md §5](validations.md#5-comparison-baseline-report) |
| Permissions | PERM-LAB-011, PERM-LAB-012 (xuất báo cáo trước/sau), PERM-LAB-013 |
| Màn hình | SCR-LAB-007 |
| API | API-LAB-016, API-LAB-018, API-LAB-026 |
| Dependencies | — |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-014, AC-LAB-015, AC-LAB-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-012 — Xuất báo cáo

| Mục | Nội dung |
|---|---|
| Mô tả | Xuất báo cáo run/so sánh dạng Markdown (đính kèm PR/ADR/báo cáo cuối), JSON, CSV. Bắt buộc metadata: cấu hình máy SUT và load generator, runtime versions, dataset + seed, commit SHA (+ `dirty`), scenario version, môi trường, `colocated`, cách quy đổi quy mô, thời gian; bảng **Mục tiêu – Đo được – Quy đổi** tách biệt |
| Mục đích | Mọi con số công bố đều truy vết và tái lập được (R07) |
| Actor | Operator, Analyst |
| Điều kiện trước | Run kết thúc; metadata đầy đủ |
| Điều kiện sau | File tải về; audit log |
| Input | `runId` hoặc `runIds[]`, `format` |
| Output | File báo cáo |
| Business Rules | BR-LAB-003, 004, 005 |
| Main Flow | 1. Chọn định dạng → 2. Hệ thống kiểm tra metadata → 3. Sinh file |
| Alternative Flow | A1. Báo cáo so sánh (nhiều run) |
| Exception Flow | E1. Thiếu metadata bắt buộc → 422 `LAB_REPORT_METADATA_INCOMPLETE` (liệt kê trường thiếu) |
| Validation | [validations.md §5](validations.md#5-comparison-baseline-report) |
| Permissions | PERM-LAB-012 |
| Màn hình | SCR-LAB-006 |
| API | API-LAB-017 |
| Dependencies | — |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-016, AC-LAB-017, AC-LAB-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-013 — Mô phỏng hành vi người dùng ảo (persona mix)

| Mục | Nội dung |
|---|---|
| Mô tả | Đặc tả v2 mục 13.1: tải sinh ra không phải các request giống hệt nhau mà là **người dùng ảo có hành vi** chạy trên API công khai như khách thật. Catalog persona (API-LAB-022): `SOLO_BUYER` (1–2 vé, chọn ghế thủ công trên sơ đồ, thanh toán thành công), `GROUP_BUYER` (3–6 vé cần ngồi liền nhau, dùng gợi ý ghế của MOD-06/MOD-18 hoặc chọn tay; không bao giờ vượt tối đa 6 vé/đơn), `CART_ABANDONER` (giữ ghế rồi bỏ — `RELEASE` chủ động hoặc `TIMEOUT` để hold hết TTL 5 phút), `PAYMENT_FAILER` (thanh toán bằng phương thức thử nghiệm mà cổng thanh toán mô phỏng trả `FAILED`, thử lại tối đa `retries` lần trong TTL), `BROWSER` (xem sự kiện/sơ đồ, không giữ ghế). Scenario khai báo `userMix` (tỷ lệ % mỗi persona, tổng 100), phân phối think time, và mỗi VU được gán persona bằng PRNG có seed của run |
| Mục đích | Đo hệ thống dưới tải gần thực tế: ghế bị giữ rồi trả lại, thanh toán thất bại, nhóm tranh ghế liền kề — các tình huống làm lộ lỗi thu hồi hold và bán trùng mà tải đồng nhất không gây ra |
| Actor | Operator |
| Điều kiện trước | Scenario loại `LOAD`, `SPIKE`, `SOAK`, `STRESS` hoặc `SCALABILITY`; dataset `READY` có đủ ghế/ví; môi trường có điều khiển thử nghiệm của cổng thanh toán mô phỏng nếu `PAYMENT_FAILER` > 0 |
| Điều kiện sau | Metric theo persona: tỷ lệ hoàn tất, chuyển đổi hold → đơn `PAID`, số hold bị bỏ (`RELEASED`/`EXPIRED`), số thanh toán thất bại quan sát được so với cấu hình, p95 theo bước luồng; kiểm tra sau TTL + grace: **0 ghế kẹt** ở `HELD`/`PAYMENT_PENDING` do persona bỏ giỏ/thanh toán thất bại |
| Input | `userMix[]`: `persona`, `pct`, `params` (`groupSize` 3–6 cho `GROUP_BUYER`; `abandonMode` `RELEASE`/`TIMEOUT` và `abandonAfterSeconds`; `failureMethod`, `retries` 0–3 cho `PAYMENT_FAILER`); `thinkTime` (`distribution`, `meanMs`) |
| Output | `personaMetrics[]` trong `verdict_details`; metric `persona_*` trong `lab.benchmark_results` (`subject` = persona) |
| Business Rules | BR-LAB-021, BR-LAB-022, BR-LAB-025 |
| Main Flow | 1. Operator mở tab "Hành vi người dùng" trên SCR-LAB-002, chọn persona và tỷ lệ → 2. Lưu scenario (validation tổng = 100) → 3. Khi chạy, runner sinh lịch persona từ seed → 4. k6 chạy mỗi persona như một `scenario` riêng → 5. Sau tải, chờ TTL + grace rồi kiểm tra ghế kẹt và bộ đếm tính đúng (FEAT-LAB-016) |
| Alternative Flow | A1. Không khai báo `userMix` → hành vi mặc định của script (tương thích kịch bản vòng 1). A2. `PAYMENT_FAILER` = 0 → không cần điều khiển cổng mô phỏng |
| Exception Flow | E1. Tổng tỷ lệ ≠ 100 hoặc persona không thuộc catalog → 422 `LAB_PERSONA_MIX_INVALID`. E2. `groupSize` > 6 → 422 `LAB_GROUP_SIZE_EXCEEDED` (không tạo tải vượt quy tắc tối đa 6 vé/đơn). E3. Có `PAYMENT_FAILER` nhưng môi trường không có điều khiển cổng mô phỏng → 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` khi tạo run |
| Validation | [validations.md §6](validations.md#6-persona-quy-mô-fault-mở-rộng-tính-đúng-v2) |
| Permissions | PERM-LAB-001, PERM-LAB-003 (khai báo), PERM-LAB-007 (chạy), PERM-LAB-002 (đọc catalog) |
| Màn hình | SCR-LAB-002 (tab hành vi), SCR-LAB-005 (panel phễu theo persona) |
| API | API-LAB-001, API-LAB-004 (trường `userMix`), API-LAB-022 |
| Dependencies | MOD-04 BKG (hold, đơn), MOD-05 WRM, MOD-06 SSA / MOD-18 REC (gợi ý ghế nhóm), MOD-08 PAY (cổng thanh toán mô phỏng ADR-013) |
| Priority | Phase 5 (bước 2) |
| Acceptance Criteria | AC-LAB-027, AC-LAB-028, AC-LAB-029, AC-LAB-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-014 — Scalability Testing

| Mục | Nội dung |
|---|---|
| Mô tả | Đặc tả v2 mục 13.2: đo hệ thống **thay đổi thế nào khi quy mô tăng**. Scenario loại `SCALABILITY` chạy cùng một workload ở 3–6 điểm quy mô trong **một run** giữ khóa môi trường suốt quá trình. Hai chiều quy mô (`scalePlan.dimension`): `LOAD` (tăng tải: ví dụ 1×, 2×, 4× arrival rate trên cùng SUT) và `SUT_REPLICAS` (tăng số instance API/worker bằng Docker Compose `--scale` với tải tỷ lệ tương ứng). Mỗi điểm có warm-up riêng (BR-LAB-009). Kết quả: throughput, p95, error rate, tài nguyên ở mỗi điểm; **hiệu suất mở rộng** E(n) = (Throughput(n) / Throughput(điểm 1)) / (n / n₁); tài nguyên đạt giới hạn sớm nhất ở mỗi điểm (CPU API, CPU DB, connections DB) |
| Mục đích | Biết hệ thống có mở rộng gần tuyến tính hay bị điểm nghẽn chung (DB, lock ghế) chặn; cung cấp ≥ 3 điểm đo thật làm cơ sở **duy nhất** được phép cho quy đổi quy mô (BR-LAB-004, [technical-design §6](technical-design.md#6-quy-đổi-quy-mô-r07)) |
| Actor | Operator; Super Admin duyệt khi `SUT_REPLICAS` trên môi trường dùng chung |
| Điều kiện trước | Scenario `SCALABILITY` với `scalePlan` hợp lệ; dataset `READY` đủ cho điểm lớn nhất; với `SUT_REPLICAS`: môi trường có `dockerContext` trong allowlist |
| Điều kiện sau | `lab.benchmark_results` mỗi (metric, điểm quy mô) với `scale_label` riêng; đường cong quy mô và `scaling_efficiency`; bộ đếm tính đúng = 0 ở mọi điểm |
| Input | `scalePlan`: `dimension` (`LOAD`/`SUT_REPLICAS`), `points[]` (3–6 giá trị tăng dần), `holdSecondsPerPoint`, `stopOnThresholdBreach` (bool) |
| Output | `scalingCurve[]` (điểm, throughput, p95, error rate, tài nguyên bão hòa), `scalingEfficiency[]`, `firstSaturatedResource` |
| Business Rules | BR-LAB-004, BR-LAB-008, BR-LAB-009, BR-LAB-013, BR-LAB-023 |
| Main Flow | 1. Tạo run `SCALABILITY` → 2. Runner lấy khóa môi trường → 3. Với mỗi điểm: (đặt số replica nếu `SUT_REPLICAS` và chờ health) → warm-up → đo `holdSecondsPerPoint` → ghi chunk có `scaleLabel` → 4. Hạ về cấu hình ban đầu → 5. Teardown, gửi `FINISHED` |
| Alternative Flow | A1. `stopOnThresholdBreach=true` → dừng ở điểm đầu tiên vượt ngưỡng, các điểm sau ghi `NOT_RUN`. A2. Kết hợp `userMix` (FEAT-LAB-013) để đo quy mô với tải có hành vi |
| Exception Flow | E1. Ít hơn 3 hoặc nhiều hơn 6 điểm, hoặc không tăng dần → 422 `LAB_SCALE_POINTS_INVALID`. E2. Replica không healthy sau 120 s → điểm đó `FAILED`, run tiếp tục điểm sau nếu còn khóa; đường cong thiếu điểm → verdict tối đa `INCONCLUSIVE` (EC-LAB-017). E3. `SUT_REPLICAS` trên môi trường không có `dockerContext` → 422 `LAB_FAULT_NOT_SUPPORTED` |
| Validation | [validations.md §6](validations.md#6-persona-quy-mô-fault-mở-rộng-tính-đúng-v2) |
| Permissions | PERM-LAB-001, PERM-LAB-007, PERM-LAB-008 (người duyệt khi destructive), PERM-LAB-010 |
| Màn hình | SCR-LAB-004, SCR-LAB-005, SCR-LAB-011 |
| API | API-LAB-009, API-LAB-025 |
| Dependencies | MOD-14 (Docker Compose `--scale`, metrics tài nguyên), các module SUT |
| Priority | Phase 5 (bước 2) |
| Acceptance Criteria | AC-LAB-031, AC-LAB-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-LAB-015 — Mô phỏng hủy sự kiện và hoàn tiền hàng loạt

| Mục | Nội dung |
|---|---|
| Mô tả | Đặc tả v2 mục 13.3 "Hủy sự kiện và hoàn tiền hàng loạt": fault **nghiệp vụ** `EVENT_CANCEL_BULK_REFUND` trong scenario `FAILURE`. Runner dùng tài khoản tổng hợp của dataset (organizer + người duyệt khác người đề xuất) gọi **API thật** của hệ thống trong môi trường test: hủy sự kiện của dataset (MOD-02) → yêu cầu phê duyệt hoàn tiền hàng loạt qua engine MOD-01 → hoàn tiền hàng loạt (MOD-08) → thu hồi vé (MOD-09). Có thể chạy song song với tải nền và yêu cầu hoàn đơn lẻ của khách trùng đơn. Đo: thời gian từ `catalog.event.cancelled` đến khi mọi refund kết thúc, `throughput_refunds_per_s`, số refund `FAILED` và số lần retry, thời gian sự kiện ở `REFUND_PROCESSING`. Mục tiêu nghiên cứu: 10.000 giao dịch (**mục tiêu, chưa đo**) |
| Mục đích | Kiểm chứng luồng WF23/WF24 dưới quy mô lớn trên hệ thống thật: không hoàn trùng, không hoàn vượt (INV-005), mọi vé của sự kiện bị thu hồi, sổ cái cân |
| Actor | Operator (tạo run); Super Admin (duyệt run phá hủy trên môi trường dùng chung); actor nghiệp vụ trong run là **tài khoản tổng hợp** của dataset, không phải người dùng thật |
| Điều kiện trước | Dataset có sự kiện với N đơn `PAID` (`paidOrders`, mục tiêu 10.000) và `syntheticActors`; sự kiện thuộc dataset (`lab_dataset_id`) |
| Điều kiện sau | Bộ kiểm tra: số đơn `PAID` ban đầu = số đơn `REFUNDED` (hoặc theo chính sách hủy); mỗi đơn đúng một bộ refund thành công, tổng hoàn ≤ tổng trả (INV-005); vé của sự kiện `REVOKED`; 0 bút toán trùng; `refund_batch_completion_s` |
| Input | `faultPlan[]` có `fault=EVENT_CANCEL_BULK_REFUND`, `params.eventRef` (sự kiện trong dataset), `params.concurrentSingleRefunds` (số yêu cầu hoàn đơn lẻ song song), `params.completionTimeoutMinutes` |
| Output | `recoveryChecks[]` (refund đủ, vé thu hồi, sổ cái cân), metric hoàn tiền, timeline trạng thái sự kiện |
| Business Rules | BR-LAB-007, BR-LAB-013, BR-LAB-024, BR-LAB-025 |
| Main Flow | WF-LAB-006 |
| Alternative Flow | A1. Hủy một suất diễn thay vì cả sự kiện (`params.scope=PERFORMANCE`). A2. Không có tải nền (đo thuần thời gian hoàn tất batch) |
| Exception Flow | E1. `eventRef` không thuộc dataset của run → 422 `LAB_FAULT_TARGET_NOT_IN_DATASET`. E2. Batch chưa xong sau `completionTimeoutMinutes` → kiểm tra phục hồi "hoàn tất" không đạt → `FAIL` (EC-LAB-014). E3. Engine phê duyệt trong môi trường test từ chối (cấu hình chính sách sai) → `FAILED` (`BUSINESS_PRECONDITION_FAILED`), không bỏ qua phê duyệt |
| Validation | [validations.md §6](validations.md#6-persona-quy-mô-fault-mở-rộng-tính-đúng-v2) |
| Permissions | PERM-LAB-001, PERM-LAB-007, PERM-LAB-008 |
| Màn hình | SCR-LAB-004, SCR-LAB-005 (panel tiến độ hoàn tiền), SCR-LAB-006 |
| API | API-LAB-009, API-LAB-027 (catalog fault) |
| Dependencies | MOD-02 EVT (hủy sự kiện), MOD-01 ACC (engine phê duyệt), MOD-08 PAY (hoàn tiền hàng loạt), MOD-09 TKT (thu hồi vé), MOD-14 (Notification Center — đếm thông báo gửi khách, không bắt buộc) |
| Priority | Phase 5 (bước 2) |
| Acceptance Criteria | AC-LAB-033, AC-LAB-034 |
| Implementation Status | ⬜ Not Started (Planned) |

Quan hệ với FEAT-LAB-007 (d): FEAT-LAB-007 kiểm tra **tranh chấp** trên batch refund (đơn lẻ trùng đơn); FEAT-LAB-015 đo **toàn luồng** từ hủy sự kiện đến khi hoàn tất. Quan hệ với MOD-19 TWN: TWN ước lượng ảnh hưởng kinh doanh của việc hủy trong mô hình; LAB thực thi luồng thật trên dữ liệu tổng hợp.

## FEAT-LAB-016 — Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng

| Mục | Nội dung |
|---|---|
| Mô tả | Đặc tả v2 mục 13.4 "Số ghế bán trùng", "Số giao dịch bị ghi nhận trùng" (mục tiêu 0% bán trùng). Bộ lấy mẫu tính đúng chạy **trong mọi run tác động luồng đặt vé/thanh toán** (không chỉ `CONCURRENCY`): lấy mẫu mỗi 10 s trong lúc chạy (`LIVE`) và kiểm tra cuối sau TTL + grace (`FINAL`). Bộ đếm: `double_sold_seats` (ghế có > 1 hold hiệu lực, hoặc vừa hold hiệu lực vừa thuộc đơn `PAID` — INV-001), `duplicate_tickets` (ghế `SOLD` có ≠ 1 vé hợp lệ — INV-002), `duplicate_payments` (đơn có > 1 payment `SUCCEEDED` — INV-004), `duplicate_refunds` (tổng hoàn > tổng trả hoặc 2 refund thành công cho cùng yêu cầu — INV-005), `duplicate_ledger_entries` (bút toán lặp cho cùng payment/webhook), `duplicate_checkins` (INV-006). Mỗi vi phạm lưu bằng chứng (tối đa 100 ID mỗi bộ đếm) để điều tra bằng timeline MOD-20 trong môi trường test |
| Mục đích | Hai con số quan trọng nhất của dự án (R02, R03) luôn hiển thị cạnh số đo hiệu năng; hệ thống nhanh nhưng sai không bao giờ được `PASS` |
| Actor | Operator, Analyst (đọc); runner (thu mẫu) |
| Điều kiện trước | Run `RUNNING`; truy vấn kiểm tra chỉ-đọc do module sở hữu (BKG, TKT, PAY) cung cấp và review |
| Điều kiện sau | Metric `double_sold_seats`, `duplicate_*` (phase `LIVE` tối đa và `FINAL`) trong `lab.benchmark_results`; `verdict_details.correctness` kèm bằng chứng; vi phạm → `FAIL` (BR-LAB-007) và event nội bộ `lab.run.correctness_violated` |
| Input | Runner event `METRICS_CHUNK` có `correctness{}`; `FINISHED` có `correctnessFinal{}` |
| Output | Bộ đếm live (WS `lab.correctness_updated`), bộ đếm cuối, bằng chứng; tổng hợp nhiều run (API-LAB-024) |
| Business Rules | BR-LAB-007, BR-LAB-025 |
| Main Flow | WF-LAB-007 |
| Alternative Flow | A1. Run `BENCHMARK` thuần (không chạm DB) → không áp dụng, hiển thị "Không áp dụng". A2. Run `CONCURRENCY` dùng bộ đếm này làm truy vấn invariant (thay cho truy vấn riêng của FEAT-LAB-007) |
| Exception Flow | E1. Truy vấn lỗi/timeout → bộ đếm hiển thị "Không đo được" (không phải 0), verdict tối đa `INCONCLUSIVE` (AC-LAB-040). E2. Truy vấn lấy mẫu làm SUT chậm (observer effect) → cờ `observerOverhead`, giãn chu kỳ lấy mẫu tới 60 s (EC-LAB-016) |
| Validation | [validations.md §6](validations.md#6-persona-quy-mô-fault-mở-rộng-tính-đúng-v2) |
| Permissions | PERM-LAB-010 (xem), PERM-LAB-015 (runner gửi mẫu) |
| Màn hình | SCR-LAB-005 (panel tính đúng), SCR-LAB-012 |
| API | API-LAB-015, API-LAB-023, API-LAB-024 |
| Dependencies | MOD-04 BKG, MOD-09 TKT, MOD-08 PAY (truy vấn kiểm tra chỉ-đọc), MOD-20 TTM (điều tra bằng chứng), MOD-14 (Notification Center gửi cảnh báo vi phạm cho Operator) |
| Priority | Phase 5 (bước 1) |
| Acceptance Criteria | AC-LAB-039, AC-LAB-040 |
| Implementation Status | ⬜ Not Started (Planned) |

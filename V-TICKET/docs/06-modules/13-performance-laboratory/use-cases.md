# Use Cases — MOD-13 Simulation & Performance Laboratory (LAB)

## 1. Danh sách

| UC | Tên | Actor chính | Feature | Priority |
|---|---|---|---|---|
| UC-LAB-001 | Định nghĩa kịch bản kiểm thử | Operator, Analyst (BENCHMARK) | FEAT-LAB-001 | Phase 5 (bước 1) |
| UC-LAB-002 | Sinh và quản lý dataset | Operator, Analyst | FEAT-LAB-002 | Phase 5 (bước 1) |
| UC-LAB-003 | Chạy kiểm thử tải (load, spike, stress, soak, scalability) | Operator, Runner | FEAT-LAB-003, 004, 005, 006, 014 | Phase 5 (bước 1: load, spike; bước 2: stress, soak, scalability) |
| UC-LAB-004 | Chạy kiểm thử đồng thời | Operator, Runner | FEAT-LAB-007 | Phase 5 (bước 1) |
| UC-LAB-005 | Chạy failure simulation | Operator, Runner | FEAT-LAB-008, 015 | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog, hủy sự kiện + hoàn tiền hàng loạt) |
| UC-LAB-006 | Chạy algorithm benchmark | Analyst, Operator, CI | FEAT-LAB-009 | Phase 5 (bước 1) |
| UC-LAB-007 | Giám sát run | Operator, Analyst | FEAT-LAB-010 | Phase 5 (bước 1) |
| UC-LAB-008 | So sánh và đặt baseline | Operator, Analyst | FEAT-LAB-011 | Phase 5 (bước 1) |
| UC-LAB-009 | Xuất báo cáo | Operator, Analyst, Admin (đọc) | FEAT-LAB-012 | Phase 5 (bước 1) |
| UC-LAB-010 | Phê duyệt run phá hủy | Super Admin (qua engine phê duyệt MOD-01) | FEAT-LAB-004, 006, 008, 014, 015 | Phase 5 (bước 2; bước 1 chạy failure trên môi trường tạm `local`/`test`, không cần duyệt) |
| UC-LAB-011 | Cấu hình hỗn hợp hành vi người dùng ảo | Operator | FEAT-LAB-013 | Phase 5 (bước 2) |
| UC-LAB-012 | Theo dõi tính đúng và điều tra vi phạm | Operator, Analyst | FEAT-LAB-016 | Phase 5 (bước 1) |

```mermaid
flowchart LR
    OP["Operator"] --> U1["UC-LAB-001 Kịch bản"]
    OP --> U3["UC-LAB-003 Kiểm thử tải"]
    OP --> U4["UC-LAB-004 Đồng thời"]
    OP --> U5["UC-LAB-005 Failure"]
    AN["Analyst nền tảng"] --> U6["UC-LAB-006 Benchmark thuật toán"]
    AN --> U8["UC-LAB-008 So sánh"]
    SA["Super Admin"] --> U10["UC-LAB-010 Phê duyệt"]
    RN["Runner (service account)"] --> U7["UC-LAB-007 Giám sát/ingest"]
    CI["GitHub Actions"] --> U6
    OP --> U9["UC-LAB-009 Báo cáo"]
    OP --> U11["UC-LAB-011 Persona mix"]
    OP --> U12["UC-LAB-012 Tính đúng"]
    AN --> U12
```

---

## UC-LAB-001 — Định nghĩa kịch bản kiểm thử

| Mục | Nội dung |
|---|---|
| Actors | Operator; Analyst nền tảng (chỉ `BENCHMARK`) |
| Trigger | "Tạo kịch bản" trên SCR-LAB-002 |
| Preconditions | Môi trường test (module bật); PERM-LAB-001 |
| Postconditions | Scenario `DRAFT` |
| Main Flow | 1. Chọn loại. 2. Nhập `scriptRef` + hash. 3. Profile tải. 4. Ngưỡng + mục tiêu được kiểm chứng. 5. Fault plan (nếu `FAILURE`). 6. Lưu |
| Alternative | A1. Nhân bản/version mới từ scenario `LOCKED`. A2. Import YAML |
| Exception | E1. `LOCKED` → 409. E2. Loại không được phép → 403. E3. Thời lượng vượt → 422 |
| Business Rules | BR-LAB-010, 013, 019 |
| Permissions | PERM-LAB-001, 003, 004 |
| Requirements | FR-LAB-001 |
| Acceptance Criteria | AC-LAB-001, AC-LAB-002, AC-LAB-021 |

## UC-LAB-002 — Sinh và quản lý dataset

| Mục | Nội dung |
|---|---|
| Actors | Operator; Analyst (dataset benchmark) |
| Trigger | "Sinh dataset" trên SCR-LAB-003 |
| Preconditions | PERM-LAB-005; môi trường trong allowlist |
| Postconditions | Dataset `READY` với checksum |
| Main Flow | 1. Chọn môi trường, tham số, seed. 2. API 202. 3. Job sinh dữ liệu. 4. Tính checksum. 5. `READY` |
| Alternative | A1. Purge dataset (PERM-LAB-006). A2. Tham số v2: nhiều sự kiện/suất diễn/hạng vé, `seatStateMix`, `orderMix`, tài khoản tổng hợp (BR-LAB-026) |
| Exception | E1. Tham số vượt giới hạn → 422. E2. Lỗi sinh → `FAILED` + dọn dữ liệu |
| Business Rules | BR-LAB-001, 002, 014 |
| Permissions | PERM-LAB-005, 006 |
| Requirements | FR-LAB-002 |
| Acceptance Criteria | AC-LAB-003, AC-LAB-004, AC-LAB-043 |

## UC-LAB-003 — Chạy kiểm thử tải

| Mục | Nội dung |
|---|---|
| Actors | Operator; Runner; Super Admin (duyệt cho stress/soak trên môi trường chung) |
| Trigger | "Chạy" trên SCR-LAB-004 |
| Preconditions | Scenario hợp lệ; dataset `READY`; môi trường rảnh |
| Postconditions | Run `COMPLETED` với metric và verdict |
| Main Flow | 1. Chọn scenario, dataset, môi trường, commit. 2. Tạo run (`CREATED`; destructive → chờ duyệt UC-LAB-010). 3. Runner nhận, kiểm tra đích (BR-LAB-001), khóa môi trường. 4. Warm-up, đo. 5. Gửi chunk metric. 6. `FINISHED` → verdict, teardown, nhả khóa |
| Alternative | A1. Spike: profile đỉnh mở bán. A2. Stress: bậc tải đến điểm gãy. A3. Soak: kéo dài, đo drift. A4. Chạy trong CI với Testcontainers. A5. Scalability (FEAT-LAB-014): runner lặp warm-up → đo cho từng điểm của `scalePlan` trong cùng khóa môi trường; chiều `SUT_REPLICAS` trên môi trường dùng chung cần duyệt (UC-LAB-010); kết quả xem ở SCR-LAB-011. A6. Scenario có `userMix` → tải theo persona (UC-LAB-011) |
| Exception | E1. Môi trường bận → xếp hàng (409 nếu `failIfBusy=true`). E2. Đích production → 422. E3. Runner mất → `FAILED`. E4. Bão hòa generator → `INCONCLUSIVE`. E5. Điểm quy mô lỗi (replica không healthy) → điểm `FAILED`, verdict tối đa `INCONCLUSIVE` |
| Business Rules | BR-LAB-001, 003, 004, 005, 006, 008, 009, 013, 018, 019, 020, 023, 025 |
| Permissions | PERM-LAB-007, 009 |
| Requirements | FR-LAB-003, FR-LAB-004, FR-LAB-005, FR-LAB-006, FR-LAB-014 |
| Acceptance Criteria | AC-LAB-005, AC-LAB-006, AC-LAB-007, AC-LAB-008, AC-LAB-018, AC-LAB-020, AC-LAB-023, AC-LAB-031, AC-LAB-032 |

## UC-LAB-004 — Chạy kiểm thử đồng thời

| Mục | Nội dung |
|---|---|
| Actors | Operator; Runner |
| Trigger | Chạy scenario `CONCURRENCY` |
| Preconditions | Dataset có ghế/đơn mục tiêu ở trạng thái ban đầu xác định |
| Postconditions | Kết quả HTTP + kết quả truy vấn invariant |
| Main Flow | 1. Runner đặt barrier cho N VU. 2. Đồng loạt gửi hold cùng ghế (hoặc payment cùng đơn, hoặc batch refund). 3. Thu mã phản hồi. 4. Chạy SQL kiểm tra INV-001/002/004/005. 5. Verdict |
| Alternative | A1. Chạy lặp với hai chiến lược ADR-012 để so sánh |
| Exception | E1. Không chạy được truy vấn invariant → `INCONCLUSIVE` |
| Business Rules | BR-LAB-007 |
| Permissions | PERM-LAB-007 |
| Requirements | FR-LAB-007 |
| Acceptance Criteria | AC-LAB-009, AC-LAB-010, AC-LAB-025 |

## UC-LAB-005 — Chạy failure simulation

| Mục | Nội dung |
|---|---|
| Actors | Operator; Runner; Super Admin (duyệt trên môi trường chung) |
| Trigger | Chạy scenario `FAILURE` |
| Preconditions | Fault plan trong catalog; duyệt (nếu cần) |
| Postconditions | Timeline lỗi, thời gian phục hồi, kết quả kiểm tra phục hồi |
| Main Flow | WF-LAB-003 |
| Alternative | A1. Bước 1: `WORKER_KILL`, `DB_CONNECTION_DROP`. A2. Fault v2 `API_RESTART`, `PAYMENT_GATEWAY_SLOW`, `WEBHOOK_DUPLICATE`, `QUEUE_BACKLOG` (kiểm tra phục hồi theo [business-rules §3](business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi)). A3. Fault nghiệp vụ `EVENT_CANCEL_BULK_REFUND` (FEAT-LAB-015): chọn sự kiện của dataset, runner dùng tài khoản tổng hợp chạy WF-LAB-006 |
| Exception | E1. Fault không hỗ trợ → 422. E2. Môi trường không hồi phục → `FAILED` + cảnh báo. E3. Đích fault nghiệp vụ ngoài dataset → 422 `LAB_FAULT_TARGET_NOT_IN_DATASET`. E4. Thiếu điều khiển cổng mô phỏng → 422/`FAILED` (`PROVIDER_CONTROL_UNAVAILABLE`) |
| Business Rules | BR-LAB-007, 013, 017, 020, 022, 024, 025 |
| Permissions | PERM-LAB-007, 008 |
| Requirements | FR-LAB-008, FR-LAB-015 |
| Acceptance Criteria | AC-LAB-011, AC-LAB-019, AC-LAB-033, AC-LAB-034, AC-LAB-035, AC-LAB-036, AC-LAB-037, AC-LAB-038 |

## UC-LAB-006 — Chạy algorithm benchmark

| Mục | Nội dung |
|---|---|
| Actors | Analyst, Operator; GitHub Actions (CI) |
| Trigger | Chạy scenario `BENCHMARK` thủ công hoặc theo PR |
| Preconditions | Dataset benchmark |
| Postconditions | `lab.benchmark_results` |
| Main Flow | 1. Chọn thuật toán/version/quy mô. 2. Runner chạy lặp với cùng seed. 3. (Tùy chọn) đối chiếu OR-Tools. 4. Ghi kết quả |
| Alternative | A1. CI quy mô nhỏ, so baseline, post lên PR |
| Exception | E1. Timeout → ghi fallback |
| Business Rules | BR-LAB-003, 011, 016 |
| Permissions | PERM-LAB-007 |
| Requirements | FR-LAB-009 |
| Acceptance Criteria | AC-LAB-012 |

## UC-LAB-007 — Giám sát run

| Mục | Nội dung |
|---|---|
| Actors | Operator, Analyst; Runner (gửi dữ liệu) |
| Trigger | Mở SCR-LAB-005 khi run `RUNNING` |
| Preconditions | PERM-LAB-010 |
| Postconditions | — |
| Main Flow | 1. UI subscribe WS `lab.run_metrics`. 2. Runner gửi heartbeat + chunk. 3. UI cập nhật biểu đồ, cờ bão hòa |
| Alternative | A1. Ingest offline từ file JSON |
| Exception | E1. Mất heartbeat → `FAILED`. E2. Chunk trùng → bỏ qua |
| Business Rules | BR-LAB-006, 009, 018 |
| Permissions | PERM-LAB-010, PERM-LAB-015 |
| Requirements | FR-LAB-010 |
| Acceptance Criteria | AC-LAB-013, AC-LAB-022, AC-LAB-026, AC-LAB-041 |

## UC-LAB-008 — So sánh và đặt baseline

| Mục | Nội dung |
|---|---|
| Actors | Operator, Analyst |
| Trigger | Chọn run → "So sánh" / "Đặt làm baseline" |
| Preconditions | Run `COMPLETED` |
| Postconditions | Kết quả so sánh; baseline mới (nếu promote) |
| Main Flow | 1. Chọn 2–6 run. 2. Xem Δ, `comparable`, `regressions`. 3. Promote run đủ điều kiện |
| Alternative | A1. CI tự so với baseline. A2. So sánh trước/sau tối ưu: gán nhóm BEFORE/AFTER, nhập `optimizationRef`, xuất báo cáo (API-LAB-026) |
| Exception | E1. Run chưa xong → 422. E2. Run không đủ điều kiện baseline → 422 |
| Business Rules | BR-LAB-012, 016 |
| Permissions | PERM-LAB-011, 013 |
| Requirements | FR-LAB-011 |
| Acceptance Criteria | AC-LAB-014, AC-LAB-015, AC-LAB-042 |

## UC-LAB-009 — Xuất báo cáo

| Mục | Nội dung |
|---|---|
| Actors | Operator, Analyst, Admin (đọc) |
| Trigger | "Xuất báo cáo" trên SCR-LAB-006 |
| Preconditions | Run kết thúc, metadata đủ |
| Postconditions | File Markdown/JSON/CSV |
| Main Flow | 1. Chọn định dạng. 2. Kiểm tra metadata. 3. Sinh file với bảng Mục tiêu – Đo được – Quy đổi |
| Alternative | A1. Báo cáo so sánh |
| Exception | E1. Thiếu metadata → 422 liệt kê trường thiếu |
| Business Rules | BR-LAB-003, 004, 005 |
| Permissions | PERM-LAB-012 |
| Requirements | FR-LAB-012 |
| Acceptance Criteria | AC-LAB-016, AC-LAB-017, AC-LAB-024 |

## UC-LAB-010 — Phê duyệt run phá hủy

| Mục | Nội dung |
|---|---|
| Actors | Super Admin (không phải người tạo run); engine phê duyệt MOD-01 |
| Trigger | Run destructive `CREATED` với `approval_status=PENDING` → LAB tạo approval request `subject_type=LAB_RUN`, hiển thị trong hàng chờ phê duyệt chung (SCR-LAB-010 Deprecated) |
| Preconditions | PERM-LAB-008 |
| Postconditions | `APPROVED` (hiệu lực 24 giờ) hoặc `REJECTED` (run `CREATED → CANCELLED`, `cancel_reason=APPROVAL_REJECTED`) |
| Main Flow | 1. Super Admin xem tóm tắt (scenario, môi trường, thời gian dự kiến, fault plan) trong hàng chờ của engine MOD-01. 2. Duyệt/từ chối kèm lý do. 3. Engine phát `identity.approval.approved`/`rejected`. 4. LAB cập nhật `approval_status` (và hủy run nếu bị từ chối) |
| Alternative | A1. Duyệt hết hạn → run `CANCELLED` (`cancel_reason=APPROVAL_EXPIRED`); request còn `PENDING` được rút ở engine |
| Exception | E1. Tự duyệt → engine từ chối (quy tắc người duyệt ≠ người đề xuất). E2. Event phê duyệt giao lại → LAB xử lý idempotent theo `approvalRequestId` |
| Business Rules | BR-LAB-013 |
| Permissions | PERM-LAB-008 |
| Requirements | FR-LAB-004, FR-LAB-006, FR-LAB-008 |
| Acceptance Criteria | AC-LAB-019 |

## UC-LAB-011 — Cấu hình hỗn hợp hành vi người dùng ảo

| Mục | Nội dung |
|---|---|
| Actors | Operator |
| Trigger | Tab "Hành vi người dùng" trên SCR-LAB-002 |
| Preconditions | PERM-LAB-001/003; scenario `DRAFT` loại `LOAD`, `SPIKE`, `SOAK`, `STRESS` hoặc `SCALABILITY` |
| Postconditions | Scenario lưu `userMix` hợp lệ; khi chạy, metric theo persona và kiểm tra ghế kẹt sau TTL + grace |
| Main Flow | 1. Hệ thống tải catalog persona (API-LAB-022). 2. Operator chọn persona, đặt % và tham số. 3. UI kiểm tra tổng = 100, `groupSize` ≤ 6. 4. Lưu scenario. 5. Khi tạo run, hệ thống kiểm tra môi trường có điều khiển cổng mô phỏng nếu có `PAYMENT_FAILER` |
| Alternative | A1. Sao chép `userMix` từ scenario khác (version mới). A2. Bỏ `userMix` → hành vi mặc định của script |
| Exception | E1. Tổng ≠ 100 → 422 `LAB_PERSONA_MIX_INVALID`. E2. `groupSize` > 6 → 422 `LAB_GROUP_SIZE_EXCEEDED`. E3. Thiếu điều khiển cổng mô phỏng → 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` |
| Business Rules | BR-LAB-021, BR-LAB-022, BR-LAB-025 |
| Permissions | PERM-LAB-001, PERM-LAB-002, PERM-LAB-003, PERM-LAB-007 |
| Requirements | FR-LAB-013 |
| Acceptance Criteria | AC-LAB-027, AC-LAB-028, AC-LAB-029, AC-LAB-030 |

## UC-LAB-012 — Theo dõi tính đúng và điều tra vi phạm

| Mục | Nội dung |
|---|---|
| Actors | Operator, Analyst (đọc); runner |
| Trigger | Run `RUNNING` (panel tính đúng trên SCR-LAB-005) hoặc mở SCR-LAB-012 |
| Preconditions | PERM-LAB-010; run không phải `BENCHMARK` thuần |
| Postconditions | Bộ đếm `LIVE`/`FINAL` và bằng chứng được lưu; verdict phản ánh vi phạm |
| Main Flow | 1. Runner chạy truy vấn chỉ-đọc mỗi `correctnessSampleSeconds` và gửi trong `METRICS_CHUNK`. 2. UI nhận `lab.correctness_updated`. 3. Sau tải + TTL + grace, runner chạy kiểm tra cuối, gửi `correctnessFinal` + bằng chứng. 4. Control plane tính verdict (BR-LAB-007/025). 5. Vi phạm → event `lab.run.correctness_violated` → Notification Center MOD-14 cảnh báo Operator. 6. Operator mở bằng chứng, tra timeline MOD-20 trong môi trường test theo ID |
| Alternative | A1. Xem tổng hợp nhiều run trên SCR-LAB-012 (API-LAB-024) |
| Exception | E1. Truy vấn lỗi → "Không đo được", verdict tối đa `INCONCLUSIVE`. E2. Observer overhead → giãn chu kỳ lấy mẫu, cờ `observerOverhead` |
| Business Rules | BR-LAB-007, BR-LAB-025 |
| Permissions | PERM-LAB-010, PERM-LAB-015 |
| Requirements | FR-LAB-016 |
| Acceptance Criteria | AC-LAB-039, AC-LAB-040 |

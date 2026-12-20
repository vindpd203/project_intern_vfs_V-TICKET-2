# Use Cases — MOD-19 Event Digital Twin (TWN)

## 1. Danh sách

| UC | Tên | Actor chính | Feature | Priority |
|---|---|---|---|---|
| UC-TWN-001 | Tạo và cấu hình kịch bản (Digital Twin Builder) | Organizer, Analyst, Operator, Venue Manager (TWN-C1) | FEAT-TWN-001, 002, 004, 006, 008, 015, 016, 017 | Phase 5 |
| UC-TWN-002 | Chạy mô phỏng bán vé | Organizer, Analyst, Operator | FEAT-TWN-003, 004, 005, 011 | Phase 5 |
| UC-TWN-003 | Điều khiển run | Người khởi chạy, Operator | FEAT-TWN-009, 010 | Phase 5 |
| UC-TWN-004 | Mô phỏng sự cố và hoàn tiền | Operator, Analyst, Organizer (giới hạn) | FEAT-TWN-007 | Phase 5 |
| UC-TWN-005 | Dry-run phương án phục hồi | Operator, MOD-12 (hệ thống) | FEAT-TWN-007 | Phase 5 |
| UC-TWN-006 | So sánh kịch bản | Organizer, Analyst, Operator | FEAT-TWN-012 | Phase 5 |
| UC-TWN-007 | What-if Analysis | Analyst, Organizer | FEAT-TWN-013 | Phase 5 |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Mọi actor TWN, Accountant (doanh thu) | FEAT-TWN-011, 014 | Phase 5 |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem chi phí – lợi ích) | FEAT-TWN-018, 019, 020, 021 | Phase 5 |
| UC-TWN-010 | Chuyển cấu hình sang sự kiện thật | Organizer, Operator (chỉ `QUEUE_POLICY`); người duyệt (MOD-01); module đích (hệ thống) | FEAT-TWN-022 | Phase 5 |

```mermaid
flowchart LR
    ORG["Organizer"] --> UC1["UC-TWN-001 Tạo kịch bản"]
    ORG --> UC2["UC-TWN-002 Chạy mô phỏng"]
    ORG --> UC6["UC-TWN-006 So sánh"]
    AN["Analyst"] --> UC1
    AN --> UC2
    AN --> UC7["UC-TWN-007 What-if"]
    OP["Operator"] --> UC4["UC-TWN-004 Mô phỏng sự cố"]
    OP --> UC5["UC-TWN-005 Dry-run phục hồi"]
    OP --> UC3["UC-TWN-003 Điều khiển run"]
    RCV["MOD-12 RCV"] --> UC5
    ACC["Accountant"] --> UC8["UC-TWN-008 Tái lập và báo cáo"]
    AN --> UC8
    ORG --> UC9["UC-TWN-009 Phân tích quyết định"]
    AN --> UC9
    ORG --> UC10["UC-TWN-010 Chuyển cấu hình sang sự kiện thật"]
    OP --> UC10
    APR["Người duyệt (MOD-01)"] --> UC10
    TGT["Module đích (EVT/PRC/WRM/FAE/GSO/SSA)"] --> UC10
```

---

## UC-TWN-001 — Tạo và cấu hình kịch bản

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator; Venue Manager (chỉ đánh giá sơ đồ) |
| Trigger | Người dùng chọn "Tạo kịch bản" trên SCR-TWN-001 hoặc từ trang suất diễn |
| Preconditions | Đăng nhập; PERM-TWN-001; nguồn thuộc scope |
| Postconditions | Scenario `DRAFT` có snapshot, policy, behavior, cấu hình hàng đợi/giá/sơ đồ |
| Main Flow | 1. Chọn suất diễn nguồn. 2. Hệ thống tạo snapshot chỉ-đọc: cấu hình sự kiện, seat map version + trạng thái ghế (8 trạng thái), chính sách giá, cấu hình mở bán, `source_versions`. 3. Người dùng điền horizon. 4. Bước "Tập khách hàng": quy mô, phân phối, xem preview. 5. Bước "Hành vi & nhu cầu nhóm": chọn preset, chỉnh tỷ lệ, tỷ lệ thanh toán thành công, bỏ hàng đợi. 6. Bước "Hàng đợi" (loại chính sách), "Giá", "Sơ đồ & sức chứa", "Chiến lược ghế", "Sự cố & hoàn tiền". 7. Lưu |
| Alternative | A1. Tạo từ seat map version chưa có suất diễn. A2. Nhân bản scenario `LOCKED` thành version mới |
| Exception | E1. Ngoài scope → 404. E2. Vượt `simulation.max_seats` → 422. E3. Tổng tỷ lệ hành vi ≠ 100 → 422. E4. Tập khách vượt giới hạn → 422 `TWN_POPULATION_TOO_LARGE`. E5. Thay đổi sức chứa trên ghế không hợp lệ → 422 `TWN_CAPACITY_CHANGE_INVALID`. E6. Chiến lược ghế không hợp lệ → 422 `TWN_SEAT_STRATEGY_INVALID` |
| Business Rules | BR-TWN-001, 004, 005, 008, 009, 015, 018, 023, 024, 025, 026 |
| Permissions | PERM-TWN-001, PERM-TWN-002, PERM-TWN-003 |
| Requirements | FR-TWN-001, FR-TWN-002, FR-TWN-004, FR-TWN-006, FR-TWN-008, FR-TWN-015, FR-TWN-016, FR-TWN-017 |
| Acceptance Criteria | AC-TWN-001, AC-TWN-002, AC-TWN-003, AC-TWN-004, AC-TWN-013, AC-TWN-027, AC-TWN-028, AC-TWN-029, AC-TWN-030, AC-TWN-031, AC-TWN-032, AC-TWN-033, AC-TWN-034, AC-TWN-035 |

## UC-TWN-002 — Chạy mô phỏng bán vé

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator; Job worker (hệ thống) |
| Trigger | Nhấn "Chạy" trên SCR-TWN-003 |
| Preconditions | Scenario không `ARCHIVED`; quota còn; PERM-TWN-005 |
| Postconditions | Run `COMPLETED` với KPI và `result_hash`; scenario `LOCKED` |
| Main Flow | 1. Nhập seed (tùy chọn), tốc độ, mức log. 2. API tạo run `CREATED` (Idempotency-Key). 3. Worker nhận job → `RUNNING`. 4. Engine sinh agent, xử lý hàng đợi, chọn ghế qua thư viện allocation, hold, thanh toán, hết hạn. 5. Gửi tiến độ qua WebSocket. 6. Hết horizon → KPI, hash → `COMPLETED`, publish `simulation.run.completed` |
| Alternative | A1. Hết ghế sớm → dừng sớm. A2. `logLevel=SUMMARY` |
| Exception | E1. Quota → 429. E2. Timeout → `FAILED`. E3. Worker chết → WF-TWN-005 |
| Business Rules | BR-TWN-002, 003, 005, 006, 007, 010, 021 |
| Permissions | PERM-TWN-005, PERM-TWN-007 |
| Requirements | FR-TWN-003, FR-TWN-004, FR-TWN-005, FR-TWN-011 |
| Acceptance Criteria | AC-TWN-005, AC-TWN-006, AC-TWN-007, AC-TWN-008, AC-TWN-024, AC-TWN-025 |

## UC-TWN-003 — Điều khiển run

| Mục | Nội dung |
|---|---|
| Actors | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |
| Trigger | Nút Pause / Resume / Cancel / chọn tốc độ trên SCR-TWN-004 |
| Preconditions | Run ở trạng thái cho phép hành động |
| Postconditions | Trạng thái/tốc độ mới; kết quả cuối không đổi |
| Main Flow | 1. Gửi lệnh kèm `If-Match`. 2. Domain kiểm tra chuyển trạng thái. 3. Worker áp dụng tại ranh giới sự kiện. 4. WebSocket `simulation.run_status_changed` |
| Alternative | A1. Resume sau restart → fast-forward (WF-TWN-005) |
| Exception | E1. Trạng thái sai → 409. E2. Version lệch → 409 `TWN_VERSION_CONFLICT`. E3. Quá hạn tạm dừng → tự hủy |
| Business Rules | BR-TWN-010, 011, 022 |
| Permissions | PERM-TWN-006 |
| Requirements | FR-TWN-009, FR-TWN-010 |
| Acceptance Criteria | AC-TWN-014, AC-TWN-015, AC-TWN-016, AC-TWN-026 |

## UC-TWN-004 — Mô phỏng sự cố và hoàn tiền

| Mục | Nội dung |
|---|---|
| Actors | Operator, Analyst; Organizer (chỉ `SECTION_CLOSURE`) |
| Trigger | Bước "Sự cố" trong SCR-TWN-002 |
| Preconditions | Scenario `DRAFT`; PERM-TWN-010 |
| Postconditions | Run có KPI tác động sự cố |
| Main Flow | 1. Thêm sự cố (loại, thời điểm, thời lượng, tham số) và cấu hình hoàn tiền (chính sách, tỷ lệ xin hoàn, thời gian xử lý, xác suất nhận phương án thay thế). 2. Chạy run. 3. Engine áp đóng khu/hủy/hoãn/suy giảm. 4. KPI: khách/ghế/đơn bị ảnh hưởng, bỏ cuộc, doanh thu mất, số lượt và tổng tiền hoàn ước tính, doanh thu giữ lại |
| Alternative | A1. Nhiều sự cố chồng thời gian → áp tích các hệ số suy giảm |
| Exception | E1. Ngoài horizon → 422. E2. Loại không được phép với role → 403. E3. Cấu hình hoàn tiền sai → 422 `TWN_REFUND_CONFIG_INVALID` |
| Business Rules | BR-TWN-006, 017, 027 |
| Permissions | PERM-TWN-010 |
| Requirements | FR-TWN-007 |
| Acceptance Criteria | AC-TWN-010, AC-TWN-012, AC-TWN-023, AC-TWN-036 |

## UC-TWN-005 — Dry-run phương án phục hồi

| Mục | Nội dung |
|---|---|
| Actors | Operator (người tạo plan); MOD-12 RCV (gọi nội bộ) |
| Trigger | Operator nhấn "Dry-run" trên màn hình phương án của MOD-12 |
| Preconditions | Recovery plan `DRAFT`; incident có snapshot phạm vi ảnh hưởng; PERM-TWN-011 |
| Postconditions | Run `COMPLETED` (`purpose=RECOVERY_DRY_RUN`); event `simulation.run.completed` có `recoveryPlanId`; MOD-12 chuyển plan `SIMULATED` |
| Main Flow | 1. MOD-12 gọi API-TWN-022 (planId, snapshotRef, options). 2. TWN tạo scenario `RECOVERY_DRY_RUN` + run (seed ghi lại). 3. Engine áp phương án: giữ ghế thay thế, giữ nhóm, hoàn tiền mặc định; mô hình phản hồi khách theo xác suất. 4. KPI: số ghế tái phân bổ, nhóm bị tách, khách chấp nhận/từ chối/hết hạn, chi phí hoàn tiền ước tính. 5. Publish event |
| Alternative | A1. Dry-run nhiều chiến lược (Minimize Cost, Maximize Satisfaction, Balanced…) → mỗi chiến lược một run cùng seed để so sánh qua UC-TWN-006 |
| Exception | E1. Plan không `DRAFT` → 409 `TWN_RECOVERY_PLAN_NOT_DRAFT`. E2. Plan bị thay thế khi đang chạy → kết quả `STALE` |
| Business Rules | BR-TWN-013 (cùng seed khi so sánh chiến lược), BR-TWN-016 |
| Permissions | PERM-TWN-011 |
| Requirements | FR-TWN-007 |
| Acceptance Criteria | AC-TWN-011 |

## UC-TWN-006 — So sánh kịch bản

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator |
| Trigger | Chọn nhiều run trên SCR-TWN-003/SCR-TWN-001 → "So sánh" |
| Preconditions | 2–4 run `COMPLETED` trong scope |
| Postconditions | Kết quả so sánh hiển thị (không lưu) |
| Main Flow | 1. Chọn run và baseline. 2. API tính delta. 3. Hiển thị bảng, biểu đồ, diff cấu hình, cảnh báo |
| Alternative | A1. Xuất báo cáo so sánh (UC-TWN-008) |
| Exception | E1. Run chưa xong / số lượng sai → 422 |
| Business Rules | BR-TWN-012 |
| Permissions | PERM-TWN-008 |
| Requirements | FR-TWN-012 |
| Acceptance Criteria | AC-TWN-019, AC-TWN-020 |

## UC-TWN-007 — What-if Analysis

| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer |
| Trigger | "What-if" từ SCR-TWN-005 của run baseline |
| Preconditions | Baseline `COMPLETED`; quota còn |
| Postconditions | Scenario version mới + run mới cùng seed; delta hiển thị khi xong |
| Main Flow | 1. Chọn tham số cho phép và giá trị mới. 2. API-TWN-019 tạo version + run. 3. Theo dõi tiến độ. 4. Xem delta |
| Alternative | A1. Sweep tối đa 4 giá trị |
| Exception | E1. Trường không cho phép → 422. E2. Quota → 429 |
| Business Rules | BR-TWN-004, 007, 013 |
| Permissions | PERM-TWN-005, PERM-TWN-008 |
| Requirements | FR-TWN-013 |
| Acceptance Criteria | AC-TWN-021 |

## UC-TWN-008 — Tái lập run và xuất báo cáo

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator; Accountant (chỉ doanh thu) |
| Trigger | "Chạy lại với seed này" hoặc "Xuất báo cáo" |
| Preconditions | Run đã kết thúc |
| Postconditions | Run tái lập có `result_hash` so với run gốc; file báo cáo có metadata |
| Main Flow | 1. Replay: tạo run mới cùng scenario version + seed → so hash, hiển thị "Khớp"/"Không khớp". 2. Export: chọn định dạng → tải file |
| Alternative | A1. Khác engine version → cảnh báo trước khi replay |
| Exception | E1. Export khi đang chạy → 409 |
| Business Rules | BR-TWN-002, 003, 014, 015 |
| Permissions | PERM-TWN-005, PERM-TWN-009 |
| Requirements | FR-TWN-011, FR-TWN-014 |
| Acceptance Criteria | AC-TWN-017, AC-TWN-018, AC-TWN-022 |

## UC-TWN-009 — Phân tích quyết định và đề xuất cấu hình

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator; Accountant (chỉ xem phần chi phí – lợi ích) |
| Trigger | "Phân tích quyết định" trên SCR-TWN-006, SCR-TWN-009 hoặc SCR-TWN-011 |
| Preconditions | 1–4 ứng viên (run `COMPLETED` hoặc nhóm chạy lặp có ≥ 2 run `COMPLETED`) trong scope; PERM-TWN-012 |
| Postconditions | Bản ghi `sim.decision_analyses` bất biến; xuất hiện trong lịch sử; có thể xuất báo cáo và tạo yêu cầu chuyển cấu hình từ ứng viên được đề xuất |
| Main Flow | 1. (Tùy chọn) chạy lặp kịch bản để có dữ liệu rủi ro (FEAT-TWN-019). 2. Chọn ứng viên, gán nhãn, chọn baseline. 3. Nhập mô hình chi phí. 4. Đặt trọng số, ràng buộc cứng, ngưỡng rủi ro. 5. API-TWN-025 tính so sánh, chi phí – lợi ích, tác động khách, rủi ro, đề xuất. 6. Xem kết quả và giải thích trên SCR-TWN-010 |
| Alternative | A1. Một ứng viên → chỉ chi phí – lợi ích và rủi ro. A2. Không ứng viên đạt ràng buộc → `NO_FEASIBLE_CANDIDATE`. A3. Xuất báo cáo phân tích (API-TWN-033) |
| Exception | E1. Run chưa `COMPLETED` → 422. E2. Số ứng viên/nhãn sai → 422 `TWN_DECISION_CANDIDATE_COUNT_INVALID`. E3. Trọng số sai → 422 `TWN_DECISION_WEIGHTS_INVALID`. E4. Chi phí sai → 422 `TWN_COST_MODEL_INVALID` |
| Business Rules | BR-TWN-012, 028, 029, 030, 035, 036 |
| Permissions | PERM-TWN-005 (chạy lặp), PERM-TWN-012, PERM-TWN-013 |
| Requirements | FR-TWN-018, FR-TWN-019, FR-TWN-020, FR-TWN-021 |
| Acceptance Criteria | AC-TWN-037, AC-TWN-038, AC-TWN-039, AC-TWN-040 |

## UC-TWN-010 — Chuyển cấu hình sang sự kiện thật

| Mục | Nội dung |
|---|---|
| Actors | Organizer (tạo, rút); Operator (chỉ `QUEUE_POLICY`); người duyệt theo approval policy của MOD-01; module đích (MOD-02/07/05/16/15/06 — hệ thống) |
| Trigger | "Yêu cầu áp dụng vào sự kiện thật" trên SCR-TWN-010 (ứng viên được đề xuất) hoặc SCR-TWN-005 |
| Preconditions | Run `COMPLETED`, không `stale`/`partial`; suất diễn nguồn ở trạng thái cho phép (BR-TWN-034); không drift; không có yêu cầu mở cùng danh mục; PERM-TWN-014 |
| Postconditions | Mỗi danh mục một yêu cầu `PENDING_APPROVAL` có approval request; sau duyệt, module đích áp dụng và yêu cầu thành `APPLIED` (hoặc `APPLY_FAILED`); không bảng vận hành nào do TWN ghi |
| Main Flow | 1. Chọn danh mục. 2. Hệ thống hiển thị diff hiện hành ↔ đề xuất và các mục không chuyển được. 3. Nhập lý do, gửi (Idempotency-Key). 4. TWN kiểm tra drift và trạng thái đích, tạo yêu cầu + approval request, publish `twin.config.promotion_requested`. 5. Module đích lưu thay đổi chờ duyệt. 6. Người duyệt (khác người tạo) duyệt trên màn hình phê duyệt MOD-01 → `identity.approval.approved`. 7. TWN chuyển `APPROVED`; module đích áp dụng, gọi API-TWN-034 → `APPLIED`. 8. Người tạo nhận thông báo (MOD-14) |
| Alternative | A1. Từ chối → `REJECTED` với lý do. A2. Người tạo rút → `CANCELLED`. A3. Suất diễn đóng bán/hủy/hoãn khi chờ → `EXPIRED`. A4. Thay đổi sơ đồ/sức chứa được khuyến nghị → TWN chỉ hiển thị liên kết sang Seat Map Studio (MOD-03), Organizer làm theo WF04/WF21 |
| Exception | E1. Drift → 409 `TWN_PROMOTION_SOURCE_DRIFTED`. E2. Trạng thái đích → 409 `TWN_PROMOTION_TARGET_STATE_INVALID`. E3. Trùng yêu cầu → 409 `TWN_PROMOTION_ALREADY_PENDING`. E4. Trường không chuyển được → 422. E5. Không khác biệt → 422 `TWN_PROMOTION_NO_CHANGES`. E6. Module đích từ chối sau duyệt → `APPLY_FAILED` |
| Business Rules | BR-TWN-031, 032, 033, 034 |
| Permissions | PERM-TWN-014, PERM-TWN-015 (quyền duyệt thuộc MOD-01) |
| Requirements | FR-TWN-022 |
| Acceptance Criteria | AC-TWN-041, AC-TWN-042, AC-TWN-043, AC-TWN-044 |

# UI/UX — MOD-13 Simulation & Performance Laboratory (LAB)

> Performance Lab thuộc **Operations Center**, route prefix `/ops/lab/...` (prefix `/lab` cũ đã bỏ — spec-v2-mapping §7); riêng Lab Settings (Super Admin) nằm ở **Admin Portal** `/admin/lab/settings`. Chỉ có trong build/môi trường test.
> Admin/Super Admin thấy Operations Center vì có permission LAB tương ứng (portal chỉ là cách tổ chức giao diện; backend vẫn kiểm tra permission + scope). Danh mục màn hình chung: [screen-inventory.md](../../12-ui-ux/screen-inventory.md).
> Mọi trang có dải nhãn **"PERFORMANCE LAB — môi trường: {environmentId}"** và màu nền header khác biệt để không nhầm với hệ thống vận hành.
> Mọi màn hình: **⬜ Not Started (Planned)**.

## 1. Danh sách màn hình

| SCR | Portal | Route | Tên | Roles | Feature |
|---|---|---|---|---|---|
| SCR-LAB-001 | Operations Center | `/ops/lab` | Lab Dashboard | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin | FEAT-LAB-010, 011, 016 |
| SCR-LAB-002 | Operations Center | `/ops/lab/scenarios`, `/ops/lab/scenarios/:scenarioId` | Scenario Registry & Editor | Operator, Analyst (LAB-C1/LAB-C2), Super Admin; Admin đọc | FEAT-LAB-001, 013, 014 |
| SCR-LAB-003 | Operations Center | `/ops/lab/datasets` | Dataset Manager | Operator, Analyst (LAB-C3), Super Admin | FEAT-LAB-002 |
| SCR-LAB-004 | Operations Center | `/ops/lab/runs/new` | Launch Run | Operator, Analyst (BENCHMARK), Super Admin | FEAT-LAB-003…009, 013, 014, 015 |
| SCR-LAB-005 | Operations Center | `/ops/lab/runs/:runId` | Run Monitor (Test Dashboard theo run) | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin | FEAT-LAB-003…010, 013, 015, 016 |
| SCR-LAB-006 | Operations Center | `/ops/lab/runs/:runId/report` | Run Report | Operator, Analyst (LAB-C2), Admin, Super Admin | FEAT-LAB-012 |
| SCR-LAB-007 | Operations Center | `/ops/lab/compare?runIds=…` | Result Comparison | Operator, Analyst (LAB-C2), Super Admin | FEAT-LAB-011 |
| SCR-LAB-008 | Operations Center | `/ops/lab/benchmarks` | Algorithm Benchmark Board | Analyst, Operator, Super Admin | FEAT-LAB-009 |
| SCR-LAB-009 | Admin Portal | `/admin/lab/settings` | Lab Settings | Super Admin | FEAT-LAB-001 (policy) |
| SCR-LAB-010 | — | (`/lab/approvals` cũ) | Approval Queue — **Deprecated (ADR-014) → hàng chờ phê duyệt chung của engine MOD-01** | — | FEAT-LAB-004, 006, 008 |
| SCR-LAB-011 | Operations Center | `/ops/lab/runs/:runId/scalability` | Scalability Report | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin | FEAT-LAB-014 |
| SCR-LAB-012 | Operations Center | `/ops/lab/correctness` | Correctness Board | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin | FEAT-LAB-016 |

## 2. Chi tiết

### SCR-LAB-001 — Lab Dashboard

| Mục | Nội dung |
|---|---|
| Layout | Thẻ môi trường (rảnh/bận, run hiện tại) từ API-LAB-019 · bảng run gần đây (verdict chip, cờ hồi quy, cờ `colocated`, cờ bão hòa, chip tính đúng "0 bán trùng / 0 ghi trùng" hoặc đỏ khi vi phạm) · thẻ "Chờ duyệt" (số run `PENDING`, link sang hàng chờ phê duyệt của engine MOD-01) |
| APIs | API-LAB-010, API-LAB-019, API-LAB-024; WS `lab.run_status_changed` |
| States | Empty: "Chưa có run — đăng ký kịch bản đầu tiên" · Error: banner · Admin: ẩn mọi nút hành động |

### SCR-LAB-002 — Scenario Registry & Editor

| Mục | Nội dung |
|---|---|
| Components | `ScenarioTable` (lọc theo loại), `ScenarioForm` (loại, script ref + hash, profile tải dạng bảng stages, ngưỡng, mục tiêu, invariant checks, fault plan timeline — chọn fault từ catalog API-LAB-027, fault không hỗ trợ ở môi trường bị làm mờ kèm lý do), tab **Hành vi người dùng** `PersonaMixEditor` (thanh trượt % mỗi persona, tổng phải 100, tham số `groupSize`/`abandonMode`/`retries`), tab **Quy mô** `ScalePlanEditor` (chiều `LOAD`/`SUT_REPLICAS`, 3–6 điểm), `VersionHistory` |
| Validation | Zod theo [validations §1](validations.md#1-test-scenario); cảnh báo "Kịch bản phá hủy — cần Super Admin duyệt trên môi trường dùng chung" khi chọn STRESS/SOAK/FAILURE |
| States | `LOCKED`: form chỉ đọc + "Tạo version mới"; Analyst: chỉ chọn được `BENCHMARK` |
| APIs | API-LAB-001…005, API-LAB-022, API-LAB-027 |

### SCR-LAB-003 — Dataset Manager

| Mục | Nội dung |
|---|---|
| Components | `DatasetTable` (trạng thái, checksum rút gọn, rowCounts), `GenerateDatasetDialog` (môi trường, generator version, seed, tham số; nhóm v2: sự kiện/suất diễn/hạng vé, `seatStateMix` chỉ cho `BLOCKED`/`MAINTENANCE`/`RESERVED`, `viewRestrictedPct`, `orderMix`, tài khoản tổng hợp), `PurgeConfirmDialog` (nhập lại tên dataset) |
| States | `GENERATING`: progress; `FAILED`: lý do + "Thử lại"; `PURGED`: mờ, không chọn được cho run |
| APIs | API-LAB-006, 007, 008 |

### SCR-LAB-004 — Launch Run

| Mục | Nội dung |
|---|---|
| Inputs | Scenario (version), dataset (chỉ `READY` cùng môi trường), môi trường (từ allowlist), commit SHA (tự điền từ build nếu có), `dirty`, `failIfBusy`, ghi chú |
| Hiển thị | Tóm tắt: thời lượng dự kiến, cần duyệt hay không, mục tiêu được kiểm chứng, cảnh báo nếu runner khai báo chung máy với SUT (R07) |
| Actions | "Chạy" (API-LAB-009 với `Idempotency-Key` sinh phía client) |
| States | Môi trường bận: "Run sẽ xếp hàng sau run {id}"; Cần duyệt: "Run sẽ chờ Super Admin duyệt (hiệu lực 24 giờ)" |

### SCR-LAB-005 — Run Monitor

| Mục | Nội dung |
|---|---|
| Layout | Test Dashboard của đặc tả v2 mục 13.4 cho một run: header trạng thái + verdict tạm · biểu đồ RPS, response time p50/p95/p99, error rate, VU · biểu đồ **throughput nghiệp vụ** (hold/s, đơn PAID/s, payment/s, refund/s, vé/s, check-in/s) · biểu đồ SUT (CPU, RAM, DB connections, outbox length) · biểu đồ CPU generator với đường ngưỡng bão hòa · timeline fault và **thời gian phục hồi** mỗi fault (FAILURE) · **panel tính đúng** (6 bộ đếm, xanh khi 0, đỏ + link bằng chứng khi > 0, xám "Không đo được" khi `null`) · panel phễu theo persona (khi có `userMix`) · panel tiến độ hoàn tiền (fault `EVENT_CANCEL_BULK_REFUND`) |
| APIs | API-LAB-011, 012, 014, 023; WS `lab.run_metrics`, `lab.run_status_changed`, `lab.correctness_updated` |
| Actions | Abort (xác nhận + lý do) |
| States | Warm-up: vùng mờ "không tính vào kết quả" · Bão hòa: banner vàng "Load generator bão hòa — kết quả có thể không đáng tin" · Mất heartbeat: banner đỏ, sau 60 s chuyển `FAILED` · Kết thúc: link SCR-LAB-006 |

### SCR-LAB-006 — Run Report

| Mục | Nội dung |
|---|---|
| Sections | 1. Metadata tái lập (máy SUT/generator/DB, runtime versions, dataset + seed, commit + dirty, scenario version, môi trường, `colocated`) · 2. Bảng **Mục tiêu – Đo được – Quy đổi** · 3. Ngưỡng và verdict · 4. Invariant/recovery checks · 5. Biểu đồ · 6. Giới hạn của kết quả |
| Actions | Xuất `md`/`json`/`csv` (API-LAB-017); "Đặt làm baseline" (API-LAB-018) |
| States | Metadata thiếu: danh sách trường thiếu, nút xuất bị vô hiệu kèm giải thích; Partial: nhãn "Kết quả một phần" |

### SCR-LAB-007 — Result Comparison

| Mục | Nội dung |
|---|---|
| Components | `RunPicker` (2–6), `BaselineSelector`, `ComparisonTable` (Δ, Δ%, mũi tên tốt/xấu theo chiều metric), `DiffPanel` (commit, máy, dataset, cấu hình), `RegressionBadges`, chế độ **Trước/Sau tối ưu** (`BeforeAfterGrouping`: kéo run vào nhóm BEFORE/AFTER, ô `optimizationRef`, nút "Xuất báo cáo trước/sau") |
| API | API-LAB-016, API-LAB-026 |
| States | `comparable=false`: banner "Không so sánh trực tiếp được" + diff |

### SCR-LAB-008 — Algorithm Benchmark Board

| Mục | Nội dung |
|---|---|
| Components | Bảng thuật toán × quy mô × metric (latency p95, occupancy, orphan rate, optimality gap, timeout), biểu đồ log-scale theo quy mô, cột version thuật toán, lọc theo PoC (PoC-04/05/06/07) |
| APIs | API-LAB-010 (lọc `BENCHMARK`), API-LAB-011 |
| States | Có timeout: ô đánh dấu "fallback greedy" |

### SCR-LAB-009 — Lab Settings

| Mục | Nội dung |
|---|---|
| Inputs | Các policy `lab.*` (API-LAB-020/021, gồm `correctnessSampleSeconds`); allowlist môi trường hiển thị chỉ đọc kèm ghi chú "cấu hình trong file triển khai" |
| States | Non–Super Admin: không thấy menu |

### SCR-LAB-010 — Approval Queue (Deprecated)

| Mục | Nội dung |
|---|---|
| Trạng thái | **Deprecated (ADR-014) → hàng chờ phê duyệt chung của engine MOD-01** (spec-v2-mapping §4). Mã SCR giữ để truy vết, không tái sử dụng |
| Thay thế | Approval request `subject_type=LAB_RUN` hiển thị trong hàng chờ phê duyệt chung; LAB cung cấp nội dung tóm tắt (người tạo, scenario, môi trường, thời lượng, fault plan) qua payload của request. Quy tắc "không tự duyệt" do engine thực thi |

### SCR-LAB-011 — Scalability Report

| Mục | Nội dung |
|---|---|
| Layout | Bảng điểm quy mô (`scaleLabel`, trạng thái `MEASURED`/`FAILED`/`NOT_RUN`, throughput, p95, error rate, tài nguyên bão hòa) · biểu đồ throughput theo quy mô kèm đường tuyến tính lý tưởng · biểu đồ hiệu suất mở rộng E(n) · biểu đồ p95 theo quy mô · chú thích tài nguyên bão hòa đầu tiên |
| API | API-LAB-025 |
| States | Thiếu điểm: banner "Đường cong không đầy đủ — verdict tối đa INCONCLUSIVE"; điểm `FAILED` hiển thị lý do (replica không healthy); run không phải `SCALABILITY`: trang không có trong menu |
| Ghi chú | Không vẽ ngoại suy vượt điểm đo lớn nhất; quy đổi (nếu có) chỉ hiển thị trong Run Report, cột "Quy đổi" (BR-LAB-004) |

### SCR-LAB-012 — Correctness Board

| Mục | Nội dung |
|---|---|
| Layout | Bộ lọc scenario/môi trường/khoảng thời gian · bảng run × 6 bộ đếm (`double_sold_seats`, `duplicate_tickets`, `duplicate_payments`, `duplicate_refunds`, `duplicate_ledger_entries`, `duplicate_checkins`) ở phase `FINAL` · tổng số run có vi phạm · drill-down bằng chứng (danh sách ID, liên kết mở timeline MOD-20 trong môi trường test) |
| API | API-LAB-024, API-LAB-023 |
| States | Empty: "Chưa có run nào đo tính đúng" · Ô `null`: "Không đo được" (xám, không hiển thị 0) · Vi phạm: ô đỏ, sắp lên đầu |
| Ghi chú | Mục tiêu 0% bán trùng của đặc tả v2 là **yêu cầu tính đúng**; bảng chỉ hiển thị số đo thực của các run, không có số liệu mẫu |

## 3. Điều hướng

```mermaid
flowchart LR
    D["SCR-LAB-001 Dashboard"] --> S["SCR-LAB-002 Scenarios"]
    D --> DS["SCR-LAB-003 Datasets"]
    S --> L["SCR-LAB-004 Launch"]
    DS --> L
    L --> M["SCR-LAB-005 Monitor"]
    M --> R["SCR-LAB-006 Report"]
    R --> C["SCR-LAB-007 Compare"]
    D --> B["SCR-LAB-008 Benchmarks"]
    D --> CB["SCR-LAB-012 Correctness Board"]
    M --> SC["SCR-LAB-011 Scalability Report"]
    D -.->|"Chờ duyệt"| AP["Hàng chờ phê duyệt MOD-01"]
    ST["SCR-LAB-009 Settings (Admin Portal)"]
```

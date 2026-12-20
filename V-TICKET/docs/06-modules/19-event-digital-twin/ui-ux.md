# UI/UX — MOD-19 Event Digital Twin (TWN)

> Theo 6 portal của đặc tả v2 ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md)): cùng một bộ màn hình TWN được gắn vào **Organizer Portal** dưới `/organizer/twin/...` (Organizer, Venue Manager) và **Operations Center** dưới `/ops/simulation/...` (Operator, Analyst). Route cũ `/simulation/...` đã bỏ (Deprecated (ADR-014) → hai prefix trên).
> Admin/Super Admin xem chỉ đọc qua Admin Portal `/admin/simulation/...`; Accountant xem phần doanh thu – chi phí qua Finance Portal `/finance/simulation/...`. Portal chỉ tổ chức giao diện — quyền vẫn kiểm tra theo permission + scope ở backend.
> Tổng quan: [organizer-portal.md](../../12-ui-ux/organizer-portal.md), [operations-center.md](../../12-ui-ux/operations-center.md), [simulation-studio.md](../../12-ui-ux/simulation-studio.md) (một phần của Operations Center).
> Stack: React + TypeScript, TanStack Query (REST), Zustand (trạng thái run cục bộ), Zod (validate form), Canvas 2D cho heatmap sơ đồ ([ADR-006](../../18-decisions/ADR-006-canvas-2d-seat-map.md)).
> Mọi màn hình: **⬜ Not Started (Planned)**. Mọi trang hiển thị dải nhãn cố định **"Môi trường mô phỏng — dữ liệu không ảnh hưởng bán vé thật"**.

## 1. Danh sách màn hình

| SCR | Portal | Route | Tên | Roles | Feature |
|---|---|---|---|---|---|
| SCR-TWN-001 | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ doanh thu) | `/organizer/twin` · `/ops/simulation` · `/admin/simulation` · `/finance/simulation` | Simulation Dashboard | Organizer, Venue Manager (TWN-C1), Operator, Analyst, Admin/Super Admin (chỉ đọc), Accountant (TWN-C2) | FEAT-TWN-001, 003, 012 |
| SCR-TWN-002 | Organizer Portal · Operations Center | `/organizer/twin/scenarios/new`, `/organizer/twin/scenarios/:scenarioId/edit` · `/ops/simulation/scenarios/new`, `/ops/simulation/scenarios/:scenarioId/edit` | Digital Twin Builder (wizard) | Organizer, Venue Manager (TWN-C1), Operator, Analyst | FEAT-TWN-001, 002, 004, 006, 007, 008, 015, 016, 017 |
| SCR-TWN-003 | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | `/organizer/twin/scenarios/:scenarioId` · `/ops/simulation/scenarios/:scenarioId` · `/admin/simulation/scenarios/:scenarioId` | Scenario Detail | Như PERM-TWN-002 | FEAT-TWN-001, 003, 011, 019 |
| SCR-TWN-004 | Organizer Portal · Operations Center | `/organizer/twin/runs/:runId` · `/ops/simulation/runs/:runId` | Run Monitor (live) | Như PERM-TWN-007 (điều khiển cần PERM-TWN-006) | FEAT-TWN-003, 004, 007, 009, 010, 011 |
| SCR-TWN-005 | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) | `/organizer/twin/runs/:runId/results` · `/ops/simulation/runs/:runId/results` · `/admin/simulation/runs/:runId` · `/finance/simulation/runs/:runId` | Run Results & Event Log | Như PERM-TWN-007 | FEAT-TWN-003, 005, 007, 011, 016, 017, 022 |
| SCR-TWN-006 | Organizer Portal · Operations Center | `/organizer/twin/compare?runIds=…&baseline=…` · `/ops/simulation/compare?…` | Scenario Comparison | Như PERM-TWN-008 | FEAT-TWN-012, 017 |
| SCR-TWN-007 | Organizer Portal · Operations Center | `/organizer/twin/what-if?baselineRunId=…` · `/ops/simulation/what-if?…` | What-if Analysis | Analyst, Organizer, Operator | FEAT-TWN-013 |
| SCR-TWN-008 | (modal, theo portal của màn hình gốc) | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | Như PERM-TWN-009 | FEAT-TWN-014 |
| SCR-TWN-009 | Organizer Portal · Operations Center | `/organizer/twin/replications/:groupId` · `/ops/simulation/replications/:groupId` | Risk Forecast (chạy lặp) | Như PERM-TWN-007 | FEAT-TWN-019 |
| SCR-TWN-010 | Organizer Portal · Operations Center · Finance Portal (chỉ chi phí – lợi ích) | `/organizer/twin/decisions/new`, `/organizer/twin/decisions/:analysisId` · `/ops/simulation/decisions/…` · `/finance/simulation/decisions/:analysisId` | Decision Support (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Tạo: PERM-TWN-012; xem: PERM-TWN-013 | FEAT-TWN-018, 019, 020 |
| SCR-TWN-011 | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | `/organizer/twin/history?eventId=…` · `/ops/simulation/history?…` · `/admin/simulation/history?…` | Simulation History | Như PERM-TWN-013 | FEAT-TWN-021 |
| SCR-TWN-012 | Organizer Portal · Operations Center (chỉ `QUEUE_POLICY`) | Dialog trên SCR-TWN-005/010 + `/organizer/twin/promotions/:promotionId` · `/ops/simulation/promotions/:promotionId` | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | Tạo/rút: PERM-TWN-014; xem: PERM-TWN-015 | FEAT-TWN-022 |

## 2. Chi tiết màn hình

### SCR-TWN-001 — Simulation Dashboard

| Mục | Nội dung |
|---|---|
| Mục đích | Điểm vào: danh sách scenario, run gần đây, run đang chạy, quota |
| Portal | Organizer Portal (`/organizer/twin`) · Operations Center (`/ops/simulation`) · Admin Portal (`/admin/simulation`, chỉ đọc) · Finance Portal (`/finance/simulation`, chỉ doanh thu) |
| Entry points | Menu "Digital Twin" trong Organizer Portal; menu "Mô phỏng" trong Operations Center; nút "Tạo bản sao số" ở trang sự kiện/suất diễn (Organizer Portal) |
| Layout | Header (bộ lọc tổ chức cho role nền tảng, nút "Tạo kịch bản") · thẻ quota "Run đang chạy x/2" · bảng scenario · bảng run (trạng thái, seed, tiến độ) |
| Components | `QuotaBadge`, `ScenarioTable`, `RunTable` (chọn nhiều → "So sánh"), `RunStatusChip` |
| Data / APIs | API-TWN-002, API-TWN-010; WS `simulation.run_status_changed` |
| States | Loading: skeleton bảng · Empty: "Chưa có kịch bản — tạo kịch bản đầu tiên từ một suất diễn" · Error: banner + thử lại · Permission: Admin/Super Admin/Accountant ẩn nút tạo/chạy |
| Responsive | Desktop-first (≥ 1280 px); tablet: bảng cuộn ngang; mobile: chỉ xem danh sách |

### SCR-TWN-002 — Scenario Builder

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center |
| Mục đích | Tạo/sửa scenario `DRAFT` theo các bước (Digital Twin Builder — đặc tả 19.1, 19.2) |
| Layout | Stepper: 1. Cơ sở & sao chép cấu hình (suất diễn/seat map, horizon; panel "Đã sao chép" liệt kê 4 phần snapshot: sự kiện, sơ đồ ghế với số ghế theo 8 trạng thái, giá, cấu hình mở bán — kèm cảnh báo phần rỗng) → 2. Chính sách (TTL hold, max vé/đơn, admission TTL) → 3. Tập khách hàng (quy mô, phân phối, `PopulationPreview`) → 4. Hành vi & nhu cầu nhóm (tỷ lệ thanh toán thành công, bỏ hàng đợi) → 5. Hàng đợi (loại chính sách) → 6. Giá → 7. Sơ đồ & sức chứa → 8. Chiến lược ghế → 9. Sự cố & hoàn tiền → 10. Xem lại |
| Inputs | Form theo [validations.md](validations.md); bước Hành vi có slider tỷ lệ và tổng hiển thị trực tiếp; bước Sự cố có timeline kéo-thả trên trục thời gian mô phỏng |
| Actions | Lưu nháp (API-TWN-001/004/007/008), "Lưu và chạy" (API-TWN-009) |
| Validation | Zod phía client (tổng tỷ lệ = 100, xác suất 0–1, sự cố trong horizon); lỗi server hiển thị cạnh trường theo `code` |
| States | Disabled: scenario `LOCKED` → toàn bộ form chỉ đọc + nút "Tạo version mới"; Permission: Organizer không thấy loại sự cố hạ tầng; Venue Manager chỉ thấy bước Cơ sở/Tập khách hàng/Hành vi/Sơ đồ & sức chứa; Success: toast "Đã lưu kịch bản v{n}" |
| Navigation | Hủy → SCR-TWN-003 hoặc SCR-TWN-001; cảnh báo khi rời trang có thay đổi chưa lưu |

### SCR-TWN-003 — Scenario Detail

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) |
| Mục đích | Xem cấu hình, version, các run; khởi chạy run hoặc chạy lặp dự báo rủi ro |
| Components | `ScenarioSummary` (snapshot time, số ghế, hash), `VersionTimeline`, `RunTable`, `StartRunDialog` (seed, tốc độ, mức log) |
| Actions | Chạy (API-TWN-009), "Dự báo rủi ro" → chọn số lần lặp (API-TWN-024) → SCR-TWN-009, Tạo version (API-TWN-005; tùy chọn "Làm mới snapshot"), Archive (API-TWN-006), "Chạy lại với seed này", "Lịch sử" → SCR-TWN-011 |
| States | Archived: banner "Đã lưu trữ", ẩn nút chạy; Error quota: dialog giải thích 429 |

### SCR-TWN-004 — Run Monitor

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center |
| Mục đích | Theo dõi run trực tiếp và điều khiển |
| Layout | Trái: Canvas 2D heatmap sơ đồ (màu theo 8 trạng thái ghế mô phỏng, cùng bảng màu với sơ đồ bán vé thật; ghế `view_restriction` có pattern riêng) · Phải: KPI live (vé bán, occupancy, orphan rate, doanh thu, độ dài hàng đợi) · Dưới: timeline thời gian mô phỏng với marker sự cố |
| Components | `SimSeatHeatmapCanvas`, `KpiTiles`, `QueueLengthChart`, `SpeedSelector` (1×/10×/60×/600×/MAX), `RunControls` (Pause/Resume/Cancel), `SeedBadge` (sao chép) |
| Data / APIs | API-TWN-011, 012, 013, 014, 015; WS `simulation.run_progress`, `simulation.run_status_changed` |
| States | Loading: "Đang khởi tạo engine…" · Running: nút Pause · Paused: nút Resume, đồng hồ đứng · Completed: chuyển link sang SCR-TWN-005 · Failed: lý do (`TIMEOUT`, `NON_DETERMINISM_DETECTED`…) + nút "Chạy lại" · Disabled: điều khiển ẩn nếu thiếu PERM-TWN-006 · Mất WebSocket: banner "Mất kết nối realtime — đang thử lại", fallback polling API-TWN-011 mỗi 5 giây |
| Accessibility | Heatmap có bảng tóm tắt theo khu thay thế cho người dùng trình đọc màn hình; màu kèm pattern |

### SCR-TWN-005 — Run Results & Event Log

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) |
| Mục đích | Xem KPI cuối, phân rã doanh thu, KPI sức chứa/chiến lược ghế, KPI sự cố/hoàn tiền/phục hồi, tra cứu event log |
| Components | `KpiSummary`, `RevenueBreakdown` (tier/section/thời gian), `CapacityPanel`, `StrategyPanel` (chiến lược, version thư viện, số lần fallback), `IncidentImpactPanel`, `RefundImpactPanel`, `RecoveryDryRunPanel`, `EventLogTable` (lọc theo loại/agent, cursor), `ReproducibilityCard` (seed, engine, allocation lib, commit, hash) |
| APIs | API-TWN-011, 016, 017 |
| Actions | "What-if" → SCR-TWN-007; "So sánh" → SCR-TWN-006; "Phân tích quyết định" → SCR-TWN-010; "Yêu cầu áp dụng vào sự kiện thật" → SCR-TWN-012 (chỉ khi có PERM-TWN-014, run `COMPLETED` không `stale`/`partial`); "Xuất báo cáo" → SCR-TWN-008; "Chạy lại với seed này" |
| States | Event log hết hạn: thông báo "Event log đã được xóa theo chính sách lưu trữ 30 ngày; KPI vẫn còn" · Partial: nhãn "Kết quả một phần" với run `FAILED`/`CANCELLED` · Accountant: chỉ tab Doanh thu |

### SCR-TWN-006 — Scenario Comparison

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center |
| Components | `RunPicker` (2–4, mỗi run gán nhãn A/B/C…), `BaselineSelector`, `ComparisonTable` (bộ KPI chuẩn theo ví dụ 19.3: tham số khác nhau, tỷ lệ lấp đầy, số ghế lẻ, thời gian chờ trung bình, doanh thu; giá trị, Δ, Δ%), `OverlayCharts`, `ConfigDiffView`, `WarningsBanner` |
| API | API-TWN-018, API-TWN-021 |
| Validation | Chặn chọn run chưa `COMPLETED`; tối đa 4 |
| Actions | "Phân tích quyết định" → SCR-TWN-010 với các run đã chọn làm ứng viên |
| States | Warning: "Các run dùng snapshot khác nhau — chênh lệch có thể do dữ liệu đầu vào"; nhãn cố định "Kết quả mô phỏng giả định" (BR-TWN-035) |

### SCR-TWN-007 — What-if Analysis

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center |
| Components | `BaselineSummary`, `OverrideForm` (chỉ trường cho phép: holdTtlSeconds, maxTicketsPerOrder, admissionRatePerSecond, queueConfig.policyType, sharePct phân khúc, priceSensitivity, giá tier, populationSize, seatStrategy.strategy), `SweepEditor` (≤ 4 giá trị), `DeltaResult` |
| API | API-TWN-019, API-TWN-018 |
| States | Đang chạy: tiến độ từng run; Quota: thông báo 429 và số run có thể chạy |

### SCR-TWN-008 — Export Report Dialog

| Mục | Nội dung |
|---|---|
| Portal | Theo portal của màn hình mở dialog (Organizer Portal, Operations Center, Finance Portal) |
| Inputs | Định dạng (PDF/CSV/XLSX/JSON), các phần (KPI, doanh thu, hàng đợi, sức chứa, chiến lược ghế, sự cố & hoàn tiền, event log mẫu; với phân tích quyết định: chi phí – lợi ích, tác động khách, rủi ro, đề xuất, trạng thái chuyển cấu hình) |
| API | API-TWN-020, API-TWN-021, API-TWN-033 |
| States | PDF lớn: "Đang tạo báo cáo…" (202) rồi link tải; Error 409: "Run chưa kết thúc" |

### SCR-TWN-009 — Risk Forecast (chạy lặp)

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center |
| Mục đích | Theo dõi nhóm chạy lặp và xem phân phối KPI (FEAT-TWN-019) |
| Layout | Header (scenario, `masterSeed`, N) · thanh tiến độ `completed/failed/total` · lưới box-plot/histogram cho lấp đầy, ghế lẻ, thời gian chờ trung bình, doanh thu (mean, p5, p50, p95) · bảng replication (index, seed, trạng thái, hash) |
| Components | `ReplicationProgress`, `KpiDistributionChart`, `ReplicationTable`, `UseInDecisionButton` |
| Data / APIs | API-TWN-010 (`replicationGroupId`), API-TWN-011; WS `simulation.replication_progress` |
| Actions | "Hủy nhóm" (API-TWN-015 cho run còn lại); "Đưa vào phân tích quyết định" → SCR-TWN-010 |
| States | Đang chạy: biểu đồ cập nhật dần; Partial: banner "x/N replication thất bại — thống kê dựa trên phần hoàn tất" (EC-TWN-019); nhãn "Ước lượng trên mô hình, không phải xác suất thực tế" |
| Accessibility | Mỗi biểu đồ có bảng số liệu thay thế |

### SCR-TWN-010 — Decision Support

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center · Finance Portal (chỉ tab Chi phí – lợi ích) |
| Mục đích | Đặc tả 19.4: so sánh, chi phí – lợi ích, rủi ro, tác động khách hàng, đề xuất cấu hình (FEAT-TWN-018/019/020) |
| Layout | Bước tạo: `CandidatePicker` (1–4, nhãn A/B/C…, run hoặc nhóm lặp) → `CostModelForm` → `WeightsAndConstraintsForm` → Tính. Bước xem: tab "So sánh" (bảng KPI chuẩn 19.3) · "Chi phí – lợi ích" · "Tác động khách hàng" · "Rủi ro" · "Đề xuất" (xếp hạng, đóng góp từng tiêu chí, ứng viên bị loại và ràng buộc vi phạm) |
| Data / APIs | API-TWN-025, API-TWN-027 |
| Actions | "Yêu cầu áp dụng ứng viên {label}" → SCR-TWN-012; "Xuất báo cáo" → SCR-TWN-008 (API-TWN-033) |
| Validation | Zod: tổng trọng số = 1, số tiền nguyên ≥ 0, 1–4 ứng viên, nhãn không trùng |
| States | `NO_FEASIBLE_CANDIDATE`: "Không ứng viên nào đạt ràng buộc — nới ràng buộc hoặc thử kịch bản khác"; một ứng viên: ẩn tab Đề xuất; Accountant: chỉ tab Chi phí – lợi ích; nhãn cố định "Đề xuất từ mô hình — quyết định thuộc người có thẩm quyền" |

### SCR-TWN-011 — Simulation History

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) |
| Mục đích | Dòng thời gian mô phỏng và quyết định của một sự kiện/suất diễn (FEAT-TWN-021) |
| Layout | Bộ lọc (khoảng thời gian, loại mục, người tạo, trạng thái) · timeline dọc nhóm theo ngày; mỗi mục: icon loại, tóm tắt (KPI chính hoặc trạng thái promotion), người thực hiện, liên kết |
| Data / APIs | API-TWN-028 (cursor) |
| Actions | Mở mục; "Nhân bản để chạy lại" (API-TWN-005) |
| States | Empty: "Sự kiện này chưa có mô phỏng nào"; mục có event log hết hạn: ghi chú retention |

### SCR-TWN-012 — Config Promotion

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal · Operations Center (Operator, chỉ `QUEUE_POLICY`) |
| Mục đích | Tạo và theo dõi yêu cầu chuyển cấu hình sang sự kiện thật (FEAT-TWN-022) |
| Layout | Dialog tạo: chọn danh mục (chỉ danh mục cho phép theo role) → bảng diff `field / hiện hành / đề xuất / module đích` → mục "Không chuyển được" (sơ đồ, sức chứa, tập khách…) kèm liên kết Seat Map Studio `/organizer/studio/...` → ô lý do → Gửi. Trang trạng thái: timeline `PENDING_APPROVAL → APPROVED → APPLIED` (hoặc `REJECTED`/`CANCELLED`/`EXPIRED`/`APPLY_FAILED`), người duyệt, lý do, kết quả từ module đích |
| Data / APIs | API-TWN-029, API-TWN-031, API-TWN-032; WS `simulation.promotion_status_changed` |
| Validation | Lý do 10–1.000 ký tự; ít nhất một danh mục |
| States | Drift (409): "Cấu hình thật đã thay đổi sau thời điểm sao chép — tạo version mới với snapshot mới và chạy lại"; trạng thái suất diễn không cho phép (409); đã có yêu cầu đang chờ (409, liên kết tới yêu cầu đó); `APPLY_FAILED`: hiển thị lý do của module đích |
| Permission | Analyst, Venue Manager: không thấy nút tạo; người tạo thấy nút "Rút yêu cầu" khi `PENDING_APPROVAL` |

## 3. Điều hướng

```mermaid
flowchart LR
    D["SCR-TWN-001 Dashboard"] --> B["SCR-TWN-002 Builder"]
    D --> S["SCR-TWN-003 Scenario Detail"]
    B --> S
    S --> M["SCR-TWN-004 Run Monitor"]
    M --> R["SCR-TWN-005 Results"]
    R --> W["SCR-TWN-007 What-if"]
    R --> C["SCR-TWN-006 Compare"]
    D --> C
    R --> E["SCR-TWN-008 Export"]
    C --> E
    S --> RF["SCR-TWN-009 Risk Forecast"]
    C --> DS["SCR-TWN-010 Decision Support"]
    RF --> DS
    DS --> P["SCR-TWN-012 Config Promotion"]
    R --> P
    DS --> E
    S --> H["SCR-TWN-011 History"]
    D --> H
```

# Simulation Studio — V-TICKET 2.0

> Khu vực **mô phỏng** của [Operations Center](operations-center.md) (trụ cột Simulation): dựng kịch bản mở bán/sự cố, chạy Event Digital Twin tất định theo seed, so sánh kịch bản, what-if, dự báo rủi ro, hỗ trợ quyết định và **đề xuất** chuyển cấu hình sang sự kiện thật qua phê duyệt. Module chính: [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/ui-ux.md) (Phase 5). File này cũng mô tả **Performance Lab** `/ops/lab` (§8, [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md), Phase 5) — cùng nhóm người dùng và cùng nguyên tắc dữ liệu tách khỏi vận hành (INV-012).
> Màn hình chỉ **tham chiếu** bằng mã SCR. Tất cả: **⬜ Not Started (Planned)**.
> Route: Digital Twin hiện ở 4 portal theo role — `/ops/simulation` (Operator, Analyst), `/organizer/twin` (Organizer, Venue Manager), `/admin/simulation` (Admin, Super Admin — chỉ đọc), `/finance/simulation` (Accountant cấp tổ chức — TWN-C2). Lab: `/ops/lab` và `/admin/lab/settings`. Các prefix `/simulation`, `/lab`, `/analytics` đã bỏ (D14 — [sitemap §4](sitemap.md#4-prefix-đã-bỏ-và-route-mới-được-chấp-nhận-d14)); phân tích nay ở `/ops/analytics` ([operations-center §3](operations-center.md#3-cây-điều-hướng)).

## 1. Mục đích

- Cho Organizer/Operator/Analyst **thử trước** chính sách (hold TTL, max vé/đơn, admission, phòng chờ, phân phối, giá, sơ đồ) và sự cố, trước khi áp dụng thật.
- Kết quả **tái lập được**: cùng seed + cùng phiên bản scenario + cùng dataset → cùng kết quả (PoC-07, chưa thực hiện).
- Dữ liệu ghi vào schema `sim`, không bao giờ vào dữ liệu vận hành (INV-012). Giao diện phải làm người dùng **không thể nhầm** dữ liệu mô phỏng với thật (DP-10).
- Ngoại lệ duy nhất đi từ mô phỏng sang thật: **yêu cầu** chuyển cấu hình (SCR-TWN-012) qua phê duyệt `TWIN_CONFIG_PROMOTION` của MOD-01; module đích tự kiểm tra lại quy tắc/invariant và có quyền từ chối (BR-TWN-031).
- Trước Phase 5, dry-run phương án phục hồi chạy bằng engine nội bộ MOD-12/MOD-15; MOD-19 chỉ là tùy chọn từ Phase 5 (D4).

## 2. Người dùng

| Role | Digital Twin | Performance Lab | Ghi chú |
|---|---|---|---|
| ROLE-03 ORGANIZER | Tạo/chạy/so sánh kịch bản của tổ chức tại `/organizer/twin`; sự cố nghiệp vụ (TWN-C3); yêu cầu chuyển cấu hình | — | |
| ROLE-04 VENUE_MANAGER | Chỉ scenario đánh giá sơ đồ do mình tạo (TWN-C1) | — | Không có danh mục chuyển cấu hình |
| ROLE-07 OPERATOR | Toàn nền tảng tại `/ops/simulation`; yêu cầu chuyển cấu hình chỉ danh mục `QUEUE_POLICY` (TWN-C6) | Tạo kịch bản, dataset, chạy run, abort, baseline | Run phá hủy cần `LAB_RUN` |
| ROLE-08 ANALYST | Tổ chức hoặc nền tảng (TWN-C5); phân tích và đề xuất, **không** yêu cầu áp dụng | Chỉ Analyst nền tảng (LAB-C1..C3, LAB-C5); Analyst tổ chức: Deny | |
| ROLE-06 ACCOUNTANT | Chỉ cấp tổ chức: xem run/phân tích phần doanh thu và chi phí – lợi ích, xuất báo cáo (TWN-C2) tại `/finance/simulation`; cấp nền tảng: Deny | — | |
| ROLE-09 ADMIN | Chỉ đọc tại `/admin/simulation` | Chỉ đọc run/kịch bản | |
| ROLE-10 SUPER_ADMIN | Chỉ đọc tại `/admin/simulation` | Toàn quyền + cấu hình SCR-LAB-009 + duyệt `LAB_RUN` (LAB-C4, khác người đề xuất) | |

Quyền chi tiết: [MOD-19 roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md), [MOD-13 roles-permissions](../06-modules/13-performance-laboratory/roles-permissions.md). Không màn hình nào cấp cho role đang là Deny ở ma trận module ([screen-inventory §5](screen-inventory.md#5-kiểm-tra-role--quyền-module-deny)).

## 3. Cây điều hướng

```mermaid
flowchart LR
    D["SCR-TWN-001 Dashboard"] --> B["SCR-TWN-002 Builder"]
    D --> S["SCR-TWN-003 Scenario Detail"]
    S --> R["SCR-TWN-004 Run Monitor"]
    R --> RS["SCR-TWN-005 Results và Event Log"]
    RS -.-> X["SCR-TWN-008 Export (dialog)"]
    D --> C["SCR-TWN-006 So sánh"]
    RS --> W["SCR-TWN-007 What-if"]
    S --> RF["SCR-TWN-009 Risk Forecast"]
    RS --> DS["SCR-TWN-010 Decision Support"]
    RS --> PR["SCR-TWN-012 Config Promotion"]
    DS --> PR
    D --> H["SCR-TWN-011 History"]
    D --> FP["SCR-FAE-002 So sánh chính sách phân phối"]
```

Khung giao diện: `SimulationBanner` "MÔ PHỎNG — dữ liệu không ảnh hưởng vé thật" cố định, không đóng được, ở mọi route `/ops/simulation`, `/ops/lab`, `/organizer/twin`, `/admin/simulation`, `/finance/simulation`; nền `color.surface.sim` ([design-system](design-system.md)); mọi run hiển thị `SeedBadge`. Thời gian trong run là **thời gian mô phỏng** ("T+00:12:30 mô phỏng"), tách khỏi giờ thật. Cây route đầy đủ: [sitemap §3.5](sitemap.md#35-operations-center--ops) và [§3.2](sitemap.md#32-organizer-portal--organizer).

## 4. Màn hình (theo ID)

### 4.1. Digital Twin

<!-- GEN:screens-simulation:start -->
**13 màn hình** (+0 Deprecated) — sinh bằng script; cột Route liệt kê mọi route của màn hình (kể cả portal khác).

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-FAE-002 | So sánh mô phỏng chính sách | `/ops/simulation/access-policies` | OR, AN | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/organizer/twin`<br>`/ops/simulation`<br>`/admin/simulation`<br>`/finance/simulation` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-002 | Digital Twin Builder (wizard) | `/organizer/twin/scenarios/new`<br>`/organizer/twin/scenarios/:scenarioId/edit`<br>`/ops/simulation/scenarios/new`<br>`/ops/simulation/scenarios/:scenarioId/edit` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-003 | Scenario Detail | `/organizer/twin/scenarios/:scenarioId`<br>`/ops/simulation/scenarios/:scenarioId`<br>`/admin/simulation/scenarios/:scenarioId` | OR, VM, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-004 | Run Monitor (live) | `/organizer/twin/runs/:runId`<br>`/ops/simulation/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/organizer/twin/runs/:runId/results`<br>`/ops/simulation/runs/:runId/results`<br>`/admin/simulation/runs/:runId`<br>`/finance/simulation/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-006 | Scenario Comparison | `/organizer/twin/compare`<br>`/ops/simulation/compare` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-007 | What-if Analysis | `/organizer/twin/what-if`<br>`/ops/simulation/what-if` | OR, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-008 | Export Report Dialog | nhúng | OR, VM, AC, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-009 | Risk Forecast (chạy lặp) | `/organizer/twin/replications/:groupId`<br>`/ops/simulation/replications/:groupId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-010 | Decision Support | `/organizer/twin/decisions/new`<br>`/organizer/twin/decisions/:analysisId`<br>`/ops/simulation/decisions/…`<br>`/finance/simulation/decisions/:analysisId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-011 | Simulation History | `/organizer/twin/history`<br>`/ops/simulation/history`<br>`/admin/simulation/history` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-012 | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | `/organizer/twin/promotions/:promotionId`<br>`/ops/simulation/promotions/:promotionId` (nhúng) | OR, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-simulation:end -->

| Màn hình | Điểm thiết kế cần giữ |
|---|---|
| SCR-TWN-002 | Wizard: Cơ sở (suất diễn/seat map, horizon, arrival) → Chính sách → Hành vi → Hàng đợi → Giá → Sơ đồ → Sự cố; lưu nháp từng bước; hiển thị giả định mặc định (ví dụ hold 300 giây) và nguồn |
| SCR-TWN-004 | Heatmap Canvas (`SimSeatHeatmapCanvas` dựng trên `SeatCanvas`) + KPI (vé bán, occupancy, orphan rate, doanh thu, độ dài hàng đợi); tốc độ 1×/10×/60×/600×/MAX; bảng tóm tắt theo khu thay thế heatmap cho trình đọc màn hình; trạng thái ghế dùng đủ 8 trạng thái nội bộ ([design-system §2.2.1](design-system.md#221-chế-độ-nội-bộ--đủ-8-trạng-thái)) |
| SCR-TWN-005 | Event log lọc theo loại/thời gian; "Chạy lại với seed này"; Accountant chỉ thấy tab Doanh thu |
| SCR-TWN-006 | So sánh 2–4 run; màu diverging + nhãn chênh lệch có dấu (+/−) |
| SCR-TWN-007 | Thay một tham số từ baseline, giữ seed để so sánh công bằng |
| SCR-TWN-009 | Nhãn "Ước lượng trên mô hình, không phải xác suất thực tế"; replication thất bại một phần → banner "x/N replication thất bại" |
| SCR-TWN-010 | Nhãn cố định "Đề xuất từ mô hình — quyết định thuộc người có thẩm quyền"; Accountant chỉ tab Chi phí – lợi ích |
| SCR-TWN-012 | Diff cấu hình hiện hành ↔ đề xuất, cảnh báo drift; tiêu đề đỏ "Áp dụng cho sự kiện THẬT" tách khỏi dải mô phỏng; chỉ bật khi run `COMPLETED`, không `stale`/`partial` |

### 4.2. Performance Lab

Xem §8.

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Mô phỏng chiến lược bán trước khi mở bán | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | SCR-TWN-002 → 004 → 005 → 007 → 006 → 010 → (tùy chọn) 012 | 5 |
| Đánh giá sơ đồ mới (Venue Manager) | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | SCR-MAP-002 (Studio) → SCR-TWN-002 (bước Sơ đồ) → SCR-TWN-005 | 5 |
| Dry-run phương án phục hồi | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | SCR-RCV-004 "Dry-run" → engine nội bộ MOD-12/MOD-15 (trước Phase 5) hoặc run MOD-19 (từ Phase 5) → kết quả hiện lại ở SCR-RCV-004/005 cho người duyệt (D4) | 4 / 5 |
| So sánh chính sách phân phối công bằng | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | SCR-FAE-002 | 4 |
| Kiểm thử tải và phục hồi sự cố hệ thống | [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md) | SCR-LAB-004 → (nếu phá hủy) `LAB_RUN` tại SCR-ACC-027 → SCR-LAB-005 → 006 → 011/012 | 5 |
| Tổng kết sau sự kiện | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | SCR-TWN-011 → SCR-TWN-005 (đối chiếu dự báo với thực tế ở SCR-AIM-016) | 5 |

```mermaid
sequenceDiagram
    participant OR as Organizer
    participant TW as Digital Twin (MOD-19)
    participant AP as Engine phê duyệt (MOD-01)
    participant MD as Module đích (ví dụ MOD-05)
    OR->>TW: SCR-TWN-002 Dựng kịch bản, chạy run
    TW-->>OR: SCR-TWN-005 Kết quả (seed cố định)
    OR->>TW: SCR-TWN-010 Phân tích quyết định
    OR->>TW: SCR-TWN-012 Yêu cầu chuyển cấu hình
    TW->>AP: Tạo approval request TWIN_CONFIG_PROMOTION
    AP-->>MD: identity.approval.approved
    MD->>MD: Tự kiểm tra quy tắc, invariant rồi áp dụng hoặc từ chối
    TW-->>OR: WS simulation.promotion_status_changed
```

## 6. Hộp phê duyệt

Studio không có hộp phê duyệt riêng; mọi quyết định đi qua engine MOD-01:

| Loại | Người tạo | Nơi quyết định | Trang đối tượng |
|---|---|---|---|
| `TWIN_CONFIG_PROMOTION` | Organizer (mọi danh mục được phép), Operator (chỉ `QUEUE_POLICY`) | Hộp phê duyệt theo policy MOD-01 (SCR-ACC-027..030); người duyệt ≠ người tạo | SCR-TWN-012 |
| `LAB_RUN` (run phá hủy) | Operator, Analyst nền tảng, Super Admin | SCR-ACC-027 — Super Admin khác người đề xuất (LAB-C4) | SCR-LAB-005 |

SCR-LAB-010 (hàng chờ duyệt Lab riêng) đã **Deprecated** (ADR-014) — giữ trong danh mục, không dựng.

## 7. Thông báo, thời gian thực và hỗ trợ

| Sự kiện WS | Màn hình | Hành vi |
|---|---|---|
| `simulation.run_progress` | SCR-TWN-004 | Cập nhật KPI và heatmap theo nhịp (không theo từng sự kiện mô phỏng) |
| `simulation.run_status_changed` | SCR-TWN-001, SCR-TWN-004 | Running/Paused/Completed/Failed; Completed → link kết quả |
| `simulation.replication_progress` | SCR-TWN-009 | Tiến độ completed/failed/total |
| `simulation.promotion_status_changed` | SCR-TWN-012 | Trạng thái yêu cầu chuyển cấu hình; đồng thời có thông báo ở chuông (SCR-OPS-012) |
| `lab.run_metrics`, `lab.run_status_changed`, `lab.correctness_updated` | SCR-LAB-005, SCR-LAB-012 | RPS, p95, error rate, kiểm tra invariant theo thời gian thực |

Chuông thông báo và trung tâm hỗ trợ dùng chung của portal chứa route (Ops: [operations-center §7](operations-center.md#7-hộp-thông-báo-và-hỗ-trợ); Organizer: [organizer-portal §7](organizer-portal.md#7-hộp-thông-báo-và-hỗ-trợ)). Studio không có kênh hỗ trợ khách.

### 7.1. Empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Loading | "Đang khởi tạo engine…" |
| Empty | Dashboard chưa có kịch bản → "Chưa có kịch bản — tạo kịch bản đầu tiên từ một suất diễn" |
| Error | Lý do run thất bại theo mã (`TIMEOUT`, `NON_DETERMINISM_DETECTED`…) + "Chạy lại"; quota → dialog giải thích 429 |
| Mất WebSocket | Banner "Mất kết nối realtime — đang thử lại", fallback polling |
| Chỉ đọc | Admin/Super Admin (Twin), Accountant: ẩn điều khiển run, `ReadOnlyBanner` |
| Permission | Analyst cấp tổ chức mở `/ops/lab` → `ForbiddenState`; Accountant nền tảng mở `/finance/simulation` → `ForbiddenState` |
| Chưa tới phase | Trước Phase 5 các mục Twin/Lab ẩn khỏi menu; deep link → `FeatureUnavailableState` ([design-system §5](design-system.md#5-trạng-thái-chung-dùng-cho-mọi-màn-hình)) |

## 8. Performance Lab (`/ops/lab`)

Phòng thí nghiệm hiệu năng (MOD-13): chạy kịch bản tải/đồng thời/sự cố (k6, Testcontainers) trên môi trường `staging`/`perf-lab`/`local`, **không** nhắm môi trường demo/thật. Chỉ cấp nền tảng.

<!-- GEN:screens-lab:start -->
**11 màn hình** (+1 Deprecated) — sinh bằng script; cột Route liệt kê mọi route của màn hình (kể cả portal khác).

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-LAB-001 | Lab Dashboard | `/ops/lab` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-002 | Scenario Registry & Editor | `/ops/lab/scenarios`<br>`/ops/lab/scenarios/:scenarioId` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-003 | Dataset Manager | `/ops/lab/datasets` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-004 | Launch Run | `/ops/lab/runs/new` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-005 | Run Monitor (Test Dashboard theo run) | `/ops/lab/runs/:runId` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-006 | Run Report | `/ops/lab/runs/:runId/report` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-007 | Result Comparison | `/ops/lab/compare` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-008 | Algorithm Benchmark Board | `/ops/lab/benchmarks` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-009 | Lab Settings | `/admin/lab/settings` | SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-010 | Approval Queue | nhúng | — | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⚠️ Deprecated (ADR-014) |
| SCR-LAB-011 | Scalability Report | `/ops/lab/runs/:runId/scalability` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-012 | Correctness Board | `/ops/lab/correctness` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-lab:end -->

| Màn hình | Điểm thiết kế cần giữ |
|---|---|
| SCR-LAB-001 | Run gần đây, verdict, môi trường đang bận |
| SCR-LAB-002, SCR-LAB-003 | Version hóa; dataset chỉ `READY` mới chạy được |
| SCR-LAB-004 | Cảnh báo khi runner chung máy với hệ thống được đo (benchmark trên một máy); `Idempotency-Key` sinh phía client; run phá hủy hiện "Cần duyệt `LAB_RUN`" |
| SCR-LAB-005 | Vùng warm-up mờ "không tính vào kết quả"; banner "Load generator bão hòa — kết quả có thể không đáng tin"; panel kiểm tra invariant (không bán trùng ghế, không ghi trùng thanh toán) |
| SCR-LAB-006, SCR-LAB-007, SCR-LAB-011 | Luôn ghi cấu hình máy, commit SHA, seed, dataset; ghi rõ "kết quả đo trên cấu hình X", **không** trình bày như năng lực hệ thống đã đạt |
| SCR-LAB-008 | So sánh latency, occupancy, orphan rate giữa các thuật toán phân bổ trên cùng dataset (đối chiếu SCR-GSO-007 ở `/ops/optimization`) |
| SCR-LAB-012 | Bảng tính đúng: mỗi invariant có trạng thái + số vi phạm, link trace |
| SCR-LAB-009 | Cấu hình Lab tại `/admin/lab/settings` (Super Admin) |

Các mục tiêu benchmark của dự án (50.000 ghế/sự kiện, 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch) là **mục tiêu nghiên cứu, chưa đạt**; màn hình Lab hiển thị chúng như "ngưỡng mục tiêu" cạnh số đo, không phải kết quả.

## 9. Chuyển đổi giữa các portal

- Cùng một scenario/run mở được từ nhiều portal; URL giữ nguyên ID, chỉ prefix đổi theo portal hiện tại ([navigation §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh)). Link chia sẻ trỏ tới portal của người nhận theo role; không đủ quyền → `ForbiddenState`.
- Organizer mở run từ Organizer Portal → `/organizer/twin/...`; Operator cùng run → `/ops/simulation/...`.
- Từ SCR-TWN-012 đã duyệt, nút "Mở cấu hình thật" chuyển sang portal của module đích (ví dụ SCR-EVT-007 ở Organizer) — rời khung mô phỏng, `SimulationBanner` biến mất.

## 10. Quyết định mở

| ID | Nội dung | Trạng thái |
|---|---|---|
| UI-OD-18 | Digital Twin và Performance Lab có dùng chung một khung "Studio" (hai tab) trong Ops hay giữ hai khu vực `/ops/simulation` và `/ops/lab` như hiện tại | Mở |
| UI-OD-19 | Có cho phép chuyển chính sách từ kết quả mô phỏng sang cấu hình thật không | **Đã đóng** — có, chỉ qua SCR-TWN-012 + phê duyệt `TWIN_CONFIG_PROMOTION` (FEAT-TWN-022, BR-TWN-031) |

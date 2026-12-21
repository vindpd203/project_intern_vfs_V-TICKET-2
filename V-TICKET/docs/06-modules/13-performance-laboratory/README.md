# MOD-13 — Simulation & Performance Laboratory (LAB)

> Phòng thí nghiệm mô phỏng và kiểm thử hiệu năng: sinh dữ liệu và người dùng ảo, định nghĩa, chạy, giám sát, so sánh và báo cáo các bài kiểm thử **kỹ thuật**
> (load, stress, spike, soak, concurrency, scalability, failure, algorithm benchmark) trên **môi trường kiểm thử** — không bao giờ trên production.
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có code, chưa có script k6, chưa có kết quả đo nào.

## 1. Thông tin chung

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-13 |
| Mã | `LAB` |
| Tên EN | Simulation & Performance Laboratory |
| Tên VN | Phòng thí nghiệm mô phỏng và kiểm thử hiệu năng |
| Nhóm | D. Thông minh & vận hành ([docs/README §4](../../README.md#4-danh-mục-module-và-mã)); đặc tả v2: Nhóm F — Kiểm thử và vận hành |
| Đặc tả v2 | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M13** (13.1 User Simulation, 13.2 Performance Testing, 13.3 Failure Simulation, 13.4 Test Dashboard) — ánh xạ tại [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role (đặc tả v2) | Operator, Analyst, Admin, Super Admin |
| Portal | Operations Center `/ops/lab/...`; Lab Settings ở Admin Portal `/admin/lab/settings` |
| MOD cũ | MOD-19 (trước khi đánh số lại theo đặc tả v2, ADR-014) |
| Bounded Context | Simulation ([domain-model §1](../../08-system-design/domain-model.md)) — schema `lab` |
| Phase | **Phase 5 — Nghiên cứu chuyên sâu** ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Khung kiểm thử nền tảng (Jest, Testcontainers, k6 CLI) có từ Phase 1 và phục vụ PoC trước Phase 5, nhưng không phải control plane LAB |
| Dữ liệu sở hữu | `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` ([domain model §2](../../08-system-design/domain-model.md), [data-model.md](data-model.md)) |
| Trạng thái run | [domain-model §3.13](../../08-system-design/domain-model.md) (dùng chung với MOD-19, gồm `CREATED → CANCELLED`); LAB **không dùng** `PAUSED` |
| Công cụ | k6 (tải HTTP/WebSocket), Testcontainers (môi trường tạm cho integration/benchmark), Jest (benchmark thuật toán), GitHub Actions (CI), Docker Compose (môi trường perf-lab) |
| PoC phục vụ | PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50k ghế (phần đo), PoC-04/05 allocation, PoC-06 recovery matching, PoC-07 simulator tất định |
| Rủi ro chính | R07 benchmark trên một máy; R02 bán trùng ghế; R03 thanh toán trùng; R05 tối ưu quá thời gian |

## 2. Mô tả, mục tiêu, vấn đề

| Nội dung | Chi tiết |
|---|---|
| Vấn đề | Các mục tiêu quy mô của dự án chỉ có giá trị khi được đo lặp lại được; benchmark trên một máy dễ bị báo cáo sai (R07); kiểm chứng "không bán trùng ghế", "không ghi trùng thanh toán", "phục hồi giao dịch dở dang" cần bài test có kịch bản cố định |
| Mục tiêu | Mỗi con số hiệu năng của V-TICKET đều truy được về: kịch bản (version), dataset (seed), commit, cấu hình máy, cách quy đổi quy mô |
| Giá trị | Bằng chứng cho ADR (ADR-008 Redis, ADR-012 concurrency control), phát hiện hồi quy hiệu năng trong CI, so sánh thuật toán tái lập được |
| Đối tượng | Operator (ROLE-07), Analyst (ROLE-08, tạo chỉ benchmark thuật toán, đọc mọi kết quả), Admin (ROLE-09, chỉ đọc/xuất), Super Admin (ROLE-10, phê duyệt run phá hủy qua engine MOD-01, cấu hình); đội kỹ thuật chạy công cụ CLI ngoài RBAC (role-overview §1) và xem kết quả qua role Operator/Analyst |

### Mục tiêu quy mô được kiểm chứng (đều là **mục tiêu nghiên cứu**, chưa đạt)

| Mục tiêu | Bài kiểm thử LAB |
|---|---|
| 50.000 ghế mỗi sự kiện | Dataset FEAT-LAB-002; load/spike trên sơ đồ 50.000 ghế; PoC-03 (render) đo ở frontend |
| 200.000 người truy cập khi mở bán | Spike Testing (FEAT-LAB-005) qua Virtual Waiting Room |
| 50.000 người dùng đồng thời | Load Testing (FEAT-LAB-003) |
| 10.000 người cùng đặt một ghế | Concurrency Testing (FEAT-LAB-007) + bộ đếm tính đúng (FEAT-LAB-016) |
| Giữ ghế 5 phút, tối đa 6 vé/đơn | Kiểm tra quy tắc dưới tải (FEAT-LAB-007, FEAT-LAB-006) |
| Tái phân bổ 500–5.000 ghế | Algorithm Benchmark (FEAT-LAB-009) với thuật toán MOD-15/MOD-12 |
| Hoàn tiền hàng loạt 10.000 giao dịch | Concurrency (FEAT-LAB-007) trên batch refund MOD-08 + hủy sự kiện và hoàn tiền hàng loạt toàn luồng (FEAT-LAB-015) |
| 0% bán trùng ghế (đặc tả v2, INV-001) | Bộ đếm `double_sold_seats` = 0 trong mọi run (FEAT-LAB-016) |

### TWN vs LAB

| Tiêu chí | MOD-19 TWN | MOD-13 LAB |
|---|---|---|
| Câu hỏi trả lời | "Chính sách/sự cố này ảnh hưởng **kinh doanh** thế nào?" | "Hệ thống **chạy được** ở tải này không, nhanh bao nhiêu, có sai không?" |
| Cách làm | Mô hình sự kiện rời rạc trong bộ nhớ, thời gian mô phỏng | Tải thật (k6) lên instance hệ thống thật, thời gian thực |
| Người dùng | Organizer, Analyst, Operator | Operator, Analyst (benchmark), Super Admin, đội kỹ thuật |
| Môi trường | Chạy được trong mọi môi trường (kể cả production) vì chỉ ghi schema `sim` | **Chỉ môi trường test** (local, test, perf-lab); module tắt ở production |
| Đầu ra | KPI nghiệp vụ (lấp đầy, doanh thu, chờ) | p50/p95/p99, RPS, error rate, số vi phạm invariant, tài nguyên |
| Quan hệ | LAB đo hiệu năng và kiểm tra tất định của engine TWN | — |
| "User simulation" (đặc tả v2 13.1) | Agent trong mô hình, không tạo tải | Người dùng ảo (persona) gọi API thật của instance test (FEAT-LAB-013) |
| Workflow đặc tả | WF27 Mô phỏng chiến lược bán vé | WF28 (WF-GEN-028) Kiểm thử tải và phục hồi sự cố (cùng MOD-14) |

## 3. Chức năng chính

Toàn module thuộc **Phase 5**. Trong phase chia hai bước: **bước 1** = lát tối thiểu đo được (đăng ký kịch bản, dataset, load/spike/concurrency, 2 loại lỗi, giám sát, tính đúng, so sánh, báo cáo); **bước 2** = mở rộng (stress, soak, scalability, đủ fault catalog, persona, hủy sự kiện + hoàn tiền hàng loạt).

| FEAT | Chức năng | Mục đặc tả v2 | Ưu tiên |
|---|---|---|---|
| FEAT-LAB-001 | Quản lý kịch bản kiểm thử | (nền cho 13.2, 13.3) | Phase 5 (bước 1) |
| FEAT-LAB-002 | Quản lý dữ liệu giả lập | 13.1 | Phase 5 (bước 1; mở rộng v2: bước 2) |
| FEAT-LAB-003 | Load Testing | 13.2 | Phase 5 (bước 1) |
| FEAT-LAB-004 | Stress Testing | 13.2 | Phase 5 (bước 2) |
| FEAT-LAB-005 | Spike Testing | 13.2 | Phase 5 (bước 1) |
| FEAT-LAB-006 | Soak Testing | 13.2 | Phase 5 (bước 2) |
| FEAT-LAB-007 | Concurrency Testing | 13.1, 13.2 | Phase 5 (bước 1) |
| FEAT-LAB-008 | Failure Simulation | 13.3, 13.4 | Phase 5 (bước 1: worker dừng, mất kết nối DB; bước 2: đủ catalog) |
| FEAT-LAB-009 | Algorithm Benchmark | (bổ sung, phục vụ PoC-04..07) | Phase 5 (bước 1) |
| FEAT-LAB-010 | Performance Monitoring (Test Dashboard) | 13.4 | Phase 5 (bước 1) |
| FEAT-LAB-011 | So sánh kết quả (gồm trước/sau tối ưu) | 13.4 | Phase 5 (bước 1) |
| FEAT-LAB-012 | Xuất báo cáo | (bổ sung, R07) | Phase 5 (bước 1) |
| FEAT-LAB-013 | Mô phỏng hành vi người dùng ảo (persona mix) | 13.1 | Phase 5 (bước 2) |
| FEAT-LAB-014 | Scalability Testing | 13.2 | Phase 5 (bước 2) |
| FEAT-LAB-015 | Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | 13.3 | Phase 5 (bước 2) |
| FEAT-LAB-016 | Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | 13.4 | Phase 5 (bước 1) |

## 4. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Đăng ký kịch bản (tham chiếu script k6/benchmark trong repo + hash), ngưỡng, profile tải | Viết logic nghiệp vụ của module được test |
| Sinh dataset tổng hợp có seed trong DB của môi trường test | Dùng dữ liệu thật/PII |
| Điều phối runner, nhận kết quả, giám sát, so sánh, baseline, báo cáo | Chạy bất kỳ test nào vào production |
| Failure injection trong môi trường test (dừng container, ngắt kết nối, cổng thanh toán chậm, webhook trùng, tồn đọng hàng đợi, hủy sự kiện tổng hợp) | Hạ tầng giám sát production, dashboard kỹ thuật vận hành (MOD-14) |
| Người dùng ảo theo persona gọi API thật | Mô hình hành vi khách trong mô phỏng nghiệp vụ (MOD-19) |
| Thông báo kết quả run qua event | Gửi thông báo (Notification Center MOD-14), phê duyệt (engine MOD-01), báo cáo nghiệp vụ (MOD-11) |
| Benchmark thuật toán (allocation, recovery matching, engine TWN) | Mô phỏng nghiệp vụ (MOD-19) |

## 5. Input / Output

| Input | Nguồn |
|---|---|
| Script k6 / benchmark (đường dẫn trong repo + hash) | Đội kỹ thuật (Git) |
| Commit SHA, build artifact | GitHub Actions / người chạy |
| Cấu hình môi trường đích (allowlist) | File cấu hình triển khai (MOD-14), không sửa qua UI |
| Metrics từ SUT | Endpoint metrics/Prometheus của môi trường test (MOD-14) |

| Output | Đích |
|---|---|
| `lab.test_runs` + `lab.benchmark_results` | Lab UI, báo cáo |
| Báo cáo Markdown/JSON/CSV có metadata tái lập | PR, ADR, báo cáo cuối dự án |
| Domain event `lab.run.completed` | CI (gate hồi quy), MOD-14 |
| Event nội bộ `lab.run.*`, `lab.run.correctness_violated` | Notification Center MOD-14 |

## 6. Dependencies (tóm tắt)

Upstream: MOD-01 ACC (auth/RBAC, engine phê duyệt), MOD-14 OPS (môi trường, Docker Compose, CI, metrics, Notification Center). Đối tượng được test (SUT): MOD-02 EVT, MOD-04 BKG, MOD-05 WRM, MOD-08 PAY (gồm cổng thanh toán mô phỏng), MOD-09 TKT, MOD-06 SSA / MOD-15 GSO (thư viện allocation), MOD-18 REC, MOD-19 TWN (engine), MOD-12 RCV. Điều tra: MOD-20 TTM. Chi tiết: [dependencies.md](dependencies.md).

## 7. Tài liệu trong module

| File | Nội dung |
|---|---|
Số lượng đếm từ các file (20/12/2026, sau đồng bộ đặc tả v2):

| File | Nội dung |
|---|---|
| [features.md](features.md) | 16 feature (FEAT-LAB-001..016) + bảng ánh xạ 35 gạch đầu dòng đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | 15 permission (PERM-LAB-001..015), ma trận 10 role |
| [business-rules.md](business-rules.md) | 26 rule (BR-LAB-001..026) + fault catalog 11 fault |
| [use-cases.md](use-cases.md) | 12 use case (UC-LAB-001..012) |
| [user-stories.md](user-stories.md) | 21 story (US-LAB-001..021) |
| [workflows.md](workflows.md) | 7 workflow (WF-LAB-001..007) + liên kết WF11, WF13–WF15, WF23, WF24, WF27–WF29 |
| [state-machine.md](state-machine.md) | Test Run, Approval, Scenario, Dataset, điểm quy mô Scalability |
| [data-model.md](data-model.md) | Schema `lab` (4 bảng) |
| [api-specification.md](api-specification.md) | 27 API (API-LAB-001..027; API-LAB-013 Deprecated), 3 WebSocket event |
| [ui-ux.md](ui-ux.md) | 12 màn hình (SCR-LAB-001..012; SCR-LAB-010 Deprecated), `/ops/lab/...` |
| [validations.md](validations.md) | Ràng buộc trường (6 nhóm) |
| [edge-cases.md](edge-cases.md) | 18 edge case (EC-LAB-001..018) |
| [dependencies.md](dependencies.md) | Upstream/downstream |
| [test-cases.md](test-cases.md) | 70 test case dự kiến (TC-LAB-001..070) |
| [acceptance-criteria.md](acceptance-criteria.md) | 43 tiêu chí (AC-LAB-001..043) |
| [technical-design.md](technical-design.md) | Kiến trúc control plane/runner, phương pháp đo, mẫu báo cáo, persona, scalability, correctness sampler |

### File không tạo và lý do

| File | Lý do |
|---|---|
| `algorithms.md` | LAB không sở hữu thuật toán nghiệp vụ. "Thuật toán" của LAB là **phương pháp đo** (profile tải, phân vị, quy đổi quy mô, hiệu suất mở rộng, so sánh hồi quy, bộ đếm tính đúng) — đặc tả tại [features.md](features.md) (FEAT-LAB-003..016) và [technical-design.md §5–§7, §12](technical-design.md#5-phương-pháp-đo) |
| `complexity-analysis.md` | Không có thuật toán riêng để phân tích độ phức tạp; độ phức tạp của thuật toán được benchmark nằm ở module sở hữu (ví dụ [MOD-19](../19-event-digital-twin/complexity-analysis.md)) |
| `benchmark-plan.md` | Mỗi module thuật toán đã có `benchmark-plan.md` riêng (MOD-03, 05, 06, 07, 11, 12, 15–19); LAB là **nơi thực thi** các kế hoạch đó, không phải đối tượng benchmark. Một file riêng ở đây sẽ trùng với [technical-design.md](technical-design.md) và chiến lược chung [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md) / [performance-testing.md](../../14-testing/performance-testing.md) |

## 8. Liên kết

- [14-testing/performance-testing.md](../../14-testing/performance-testing.md) · [concurrency-testing.md](../../14-testing/concurrency-testing.md) · [failure-simulation.md](../../14-testing/failure-simulation.md)
- [11-algorithms/benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md)
- [16-devops/environments.md](../../16-devops/environments.md) · [ci-cd.md](../../16-devops/ci-cd.md)
- [MOD-19 Event Digital Twin](../19-event-digital-twin/README.md) · [ADR-010](../../18-decisions/ADR-010-simulation-data-isolation.md) · [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)
- [WF28 (WF-GEN-028) Kiểm thử tải và phục hồi sự cố](../../07-workflows/wf28-load-test-failure-recovery.md) · [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md)

### Nghiệm thu lát cắt đầu tiên

Bắt đầu với TC-LAB-001/002 trên môi trường cô lập. Lưu seed, checksum, cấu hình và phiên bản. Từ chối chạy kịch bản phá hủy trên đích chưa xác minh. Ghi riêng kết quả đo và mục tiêu, kể cả lượt dừng sớm.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

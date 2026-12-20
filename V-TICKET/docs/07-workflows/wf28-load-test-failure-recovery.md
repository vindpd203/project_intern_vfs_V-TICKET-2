# WF-GEN-028 — Kiểm thử tải và phục hồi sự cố

> Đặc tả v2: **WF28** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M13 §13.1–13.4, M14 §14.3–14.5). Module theo đặc tả: M13, M14.
> Trạng thái: **⬜ Not Started (Planned)**. Các con số 200.000 truy cập khi mở bán, 50.000 người dùng đồng thời, 10.000 người cùng một ghế, 10.000 hoàn tiền/lô là **mục tiêu nghiên cứu, chưa đo, chưa đạt được**. Không có kết quả benchmark nào trong tài liệu này.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-028 (spec WF28) |
| Module chính | MOD-13 LAB (kịch bản, dữ liệu giả lập, chạy tải, tiêm lỗi, báo cáo), MOD-14 OPS (môi trường, giám sát, cảnh báo, sao lưu/khôi phục) |
| Module liên quan | Module bị đo (SUT): MOD-04 BKG, MOD-05 WRM, MOD-08 PAY (điều khiển thử nghiệm của cổng mô phỏng — BR-LAB-022), MOD-09 TKT…; MOD-01 ACC (engine phê duyệt FEAT-ACC-028, loại `LAB_RUN`) |
| Actor | ROLE-08 Analyst hoặc ROLE-07 Operator (tạo và chạy run); ROLE-10 Super Admin (duyệt run `STRESS`/`SOAK`/`FAILURE` và `SCALABILITY` chiều `SUT_REPLICAS` trên môi trường dùng chung `perf-lab`/`staging` — BR-LAB-013); đội kỹ thuật (ngoài RBAC ứng dụng) |
| Trigger | Trước đợt mở bán lớn (diễn tập), sau thay đổi tối ưu (so sánh trước/sau), benchmark hồi quy trong CI (WF-LAB-004), PoC-01 → PoC-07 |
| Input | Loại run (`LOAD`, `STRESS`, `SPIKE`, `SOAK`, `CONCURRENCY`, `SCALABILITY`, `FAILURE`, `BENCHMARK`), scenario version (profile tải k6, hỗn hợp persona `user_mix` — BR-LAB-021, ngưỡng đạt/không đạt cố định trước — BR-LAB-010), dataset tất định (BR-LAB-014), môi trường đích (allowlist `local`, `test`, `perf-lab`, `staging` — tên môi trường theo MOD-14, quyết định D11), fault plan (với `FAILURE`), cấu hình máy, commit SHA |
| Điều kiện trước | Môi trường đích **không phải production**, chỉ lấy từ allowlist (BR-LAB-001); môi trường không bị khóa bởi run khác (BR-LAB-008); giám sát cơ bản hoạt động (health check, metrics) |
| Output | `lab.test_runs` `COMPLETED` với verdict, bảng 3 cột **Mục tiêu / Đo được / Quy đổi** (BR-LAB-004), thời gian phục hồi từng lỗi, kiểm tra invariant sau chạy; so sánh với baseline; `lab.run.completed` |
| Phase | **Phase 5** (MOD-13 đầy đủ, hoàn thiện MOD-14). Khung kiểm thử (Jest, Testcontainers) và giám sát cơ bản bắt đầu từ Phase 1 ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md)) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Danh mục lỗi tiêm (đặc tả §13.3)

| Lỗi | Kỳ vọng phục hồi (kiểm tra sau run) |
|---|---|
| Redis ngừng hoạt động | Đặt vé vẫn đúng nhờ PostgreSQL là nguồn sự thật (ADR-002); không ghế bán trùng |
| Database mất kết nối / khởi động lại | Request lỗi trả 503, không ghi dở; sau phục hồi không đơn treo không xử lý |
| Worker bị dừng | Hold quá hạn được thu hồi khi worker chạy lại; outbox xả hết |
| Server khởi động lại | Phiên client kết nối lại, đồng bộ snapshot + delta (WF-BKG-005) |
| WebSocket mất kết nối | Client nhận lại trạng thái ghế đúng sau reconnect |
| Payment Gateway phản hồi chậm | Payment `PENDING` được job phục hồi hỏi trạng thái (WF-PAY-008); không thu tiền hai lần |
| Webhook gửi nhiều lần | Idempotent: 0 payment `SUCCEEDED` trùng (INV-004) |
| Message Queue tồn đọng | Hàng đợi về 0 trong thời gian đo; cảnh báo được phát |
| Hủy sự kiện + hoàn tiền hàng loạt | Lô hoàn tất, 0 refund trùng, 0 hoàn vượt; chỉ trên dữ liệu của dataset (WF-LAB-006, BR-LAB-024, [WF-GEN-024](wf24-bulk-refund.md), TC-PAY-053) |

## 3. Các bước

1. **Chuẩn bị kịch bản** (API-LAB-001, SCR-LAB-002): chọn loại run, profile tải, hỗn hợp persona (FEAT-LAB-013, API-LAB-022), ngưỡng, dataset (API-LAB-006, SCR-LAB-003) sinh bằng generator có seed, chỉ trạng thái tĩnh (BR-LAB-026; §13.1: người dùng, sự kiện, sơ đồ ghế, đơn hàng, người mua cá nhân/nhóm, bỏ giỏ, thanh toán thất bại, nhiều người cùng chọn ghế).
2. **Phê duyệt** run phá hủy trên môi trường dùng chung (`perf-lab`, `staging`; môi trường tạm `local`, `test` không cần): LAB tạo approval request MOD-01 `subject_type = LAB_RUN` (BR-LAB-013, quyết định D9/D10; `lab.test_runs` chỉ giữ `approval_request_id`) → ROLE-10 Super Admin khác người tạo quyết định qua API-ACC-077 tại hộp phê duyệt chung; duyệt có hiệu lực 24 giờ. API-LAB-013 và SCR-LAB-010 Deprecated (ADR-014).
3. **Khóa môi trường** và kiểm tra sẵn sàng: OPS health check (API-OPS-002), scale-out nếu cần (WF-OPS-007), dashboard kỹ thuật (SCR-OPS-001 `/ops/system/health`, SCR-OPS-004).
4. **Chạy** (API-LAB-009, SCR-LAB-004/005): warm-up 60 giây không tính số liệu (BR-LAB-009); runner phát tải; với `FAILURE` tiêm lỗi theo fault plan (WF-LAB-003, danh mục lỗi API-LAB-027); với `CONCURRENCY` chạy kịch bản "10.000 người cùng một ghế" (WF-LAB-002); với `SCALABILITY` tăng dần theo `scale_plan` (FEAT-LAB-015, BR-LAB-023).
5. **Giám sát trong run** (đặc tả §13.4, §14.3): request/giây, throughput, p50/p95/p99, error rate, CPU/RAM, số kết nối DB, độ dài hàng đợi/outbox; cảnh báo OPS gắn nhãn môi trường lab (WF-OPS-005) — không gọi on-call production.
6. **Kiểm tra phục hồi** sau mỗi lỗi: hold quá hạn đã thu hồi, outbox về 0, không payment trùng, không vé mồ côi; đo **thời gian phục hồi**.
7. **Kiểm tra tính đúng** trong và sau run (FEAT-LAB-016, WF-LAB-007, API-LAB-023, SCR-LAB-012): số ghế bán trùng (INV-001), ghế `SOLD` không có đúng một vé (INV-002), payment trùng (INV-004), hoàn vượt (INV-005), check-in vé không hợp lệ (INV-006). Bộ đếm bắt buộc và phải bằng 0 — **bất kỳ vi phạm nào = FAIL** bất kể throughput (BR-LAB-007, BR-LAB-025).
8. **Kết quả**: run `COMPLETED` với verdict; metadata bắt buộc (cấu hình máy SUT và generator, phiên bản, commit SHA — BR-LAB-003); cảnh báo chạy chung máy (BR-LAB-005); bão hòa generator → kết quả không hợp lệ (BR-LAB-018); `lab.run.completed`.
9. **So sánh trước/sau tối ưu** (API-LAB-016, SCR-LAB-007): chỉ so trực tiếp khi cùng scenario version, dataset checksum, môi trường (BR-LAB-012); hồi quy > 10% so với baseline bị đánh dấu (BR-LAB-016); đặt baseline mới (API-LAB-018).
10. **Dọn dẹp** (BR-LAB-020): hủy hold/đơn tổng hợp còn treo, mở khóa môi trường.
11. **Diễn tập sao lưu/khôi phục** (nhánh riêng, §14.5, WF-OPS-006): khôi phục PITR vào instance cô lập, chạy truy vấn kiểm tra INV-001…INV-005, INV-013, ghi RTO/RPO đo được.

## 4. Sơ đồ tuần tự (run FAILURE)

```mermaid
sequenceDiagram
    autonumber
    actor AN as Analyst hoặc Operator
    participant LAB as MOD-13 LAB API
    participant ACC as MOD-01 Approval
    actor SA as Super Admin
    participant RN as Lab runner
    participant SUT as Môi trường đích
    participant OPS as MOD-14 Giám sát
    AN->>LAB: Tạo run FAILURE, fault plan, dataset
    LAB->>ACC: Approval request LAB_RUN
    ACC->>SA: identity.approval.requested
    SA->>ACC: API-ACC-077 duyệt
    ACC-->>LAB: identity.approval.approved
    LAB->>LAB: Khóa môi trường
    LAB->>RN: Giao run
    RN->>SUT: Warm-up 60 giây
    RN->>SUT: Tải nền đặt vé và thanh toán
    RN->>SUT: Tiêm lỗi WORKER_KILL
    SUT-->>OPS: Metrics, cảnh báo nhãn lab
    RN->>SUT: Khởi động lại worker
    RN->>SUT: Kiểm tra phục hồi và invariant
    RN->>LAB: Kết quả, fault_timeline, recovery_checks
    LAB->>LAB: Verdict, run COMPLETED, lab.run.completed
    LAB-->>AN: Báo cáo Mục tiêu, Đo được, Quy đổi
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["Tạo run"] --> B{"Môi trường là production?"}
    B -- "Có" --> X["Từ chối"]
    B -- "Không" --> C{"Run phá hủy trên môi trường dùng chung?"}
    C -- "Có" --> D{"Super Admin duyệt?"}
    D -- "Không" --> X
    D -- "Có" --> E
    C -- "Không" --> E{"Môi trường rảnh?"}
    E -- "Không" --> W["Xếp hàng chờ"]
    E -- "Có" --> F["Chạy, tiêm lỗi nếu FAILURE"]
    F --> G{"Generator bão hòa?"}
    G -- "Có" --> I["Kết quả không hợp lệ"]
    G -- "Không" --> H{"Vi phạm invariant?"}
    H -- "Có" --> J["FAIL tuyệt đối"]
    H -- "Không" --> K{"Đạt ngưỡng đã cố định?"}
    K -- "Có" --> L["PASS, so sánh baseline"]
    K -- "Không" --> M["FAIL theo ngưỡng"]
    L --> N{"Hồi quy lớn hơn 10%?"}
    N -- "Có" --> O["Đánh dấu hồi quy"]
    N -- "Không" --> P["Có thể đặt baseline mới"]
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Đạt ngưỡng, 0 vi phạm invariant | Báo cáo, có thể đặt baseline |
| Alternative — chạy trong CI | Benchmark hồi quy nhỏ trên môi trường `test` | WF-LAB-004, không cần phê duyệt |
| Alternative — phê duyệt hết hạn hoặc bị từ chối | Quá 24 giờ chưa chạy / `identity.approval.rejected` | Run không được chạy, tạo yêu cầu mới (WF-LAB-001) |
| Failure — vi phạm invariant | Ví dụ 1 ghế bán trùng | `FAIL`, tạo lỗi kỹ thuật ưu tiên cao |
| Failure — môi trường không hồi phục | Sau `durationSeconds` + 10 phút | `FAILED` (`ENVIRONMENT_UNRECOVERED`), giữ khóa môi trường, Operator xử lý thủ công |
| Cancellation | Người dùng dừng run (API-LAB-012) | Run kết thúc, dọn dẹp, kết quả không đưa vào so sánh |
| Expiry | Vượt `lab.max_run_minutes` (BR-LAB-019) | Runner tự dừng |
| Recovery | Mất runner giữa run | WF-LAB-005; run được đánh dấu không hợp lệ |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| LAB | `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` | Chỉ schema `lab` (INV-012); `lab.test_runs.approval_request_id` |
| SUT | Bảng nghiệp vụ **của môi trường đích không phải production** | Dữ liệu tổng hợp do run tạo, được dọn sau run (BR-LAB-002, BR-LAB-020) |
| ACC | `approval_requests`, `approval_steps` | `LAB_RUN` |
| OPS | `jobs`, `system_limits`, `feature_flags`, `recovery_runs` | Trạng thái job, cấu hình môi trường, đo thời gian phục hồi (WF-OPS-011) |
| Shared kernel | `audit_logs` | Ai chạy, ai duyệt, môi trường nào |

## 8. Domain events

`lab.run.completed` (LAB), `identity.approval.requested` / `approved` / `rejected` (ACC), `notification.delivery.failed` (OPS, khi kịch bản lỗi gửi thông báo); nội bộ LAB: `lab.run.correctness_violated`. Event nghiệp vụ do SUT phát trong run thuộc môi trường đích, không đi vào vận hành thật.

## 9. Xử lý lỗi và bù trừ

- Không có thao tác bù trừ dữ liệu thật: môi trường đích là môi trường thử, được dọn hoặc dựng lại.
- Run lỗi hạ tầng (generator bão hòa, mất runner) không được đưa vào báo cáo so sánh.
- Kết quả đo **không** được chép vào PROGRESS/Worklog như "đã đạt mục tiêu" khi chưa có báo cáo đủ metadata.

## 10. Quy tắc và invariant liên quan

INV-001, INV-002, INV-004, INV-005, INV-006, INV-012, INV-013 · BR-LAB-001, BR-LAB-002, BR-LAB-003, BR-LAB-004, BR-LAB-005, BR-LAB-007, BR-LAB-008, BR-LAB-009, BR-LAB-010, BR-LAB-012, BR-LAB-013, BR-LAB-016, BR-LAB-017, BR-LAB-018, BR-LAB-019, BR-LAB-020, BR-LAB-021, BR-LAB-022, BR-LAB-023, BR-LAB-024, BR-LAB-025, BR-LAB-026 · BR-ACC-053.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-LAB-001, WF-LAB-002, WF-LAB-003, WF-LAB-004, WF-LAB-005, WF-LAB-006, WF-LAB-007, WF-ACC-013, WF-OPS-011, WF-OPS-003, WF-OPS-004, WF-OPS-005, WF-OPS-006, WF-OPS-007, WF-BKG-005, WF-PAY-008 |
| Feature | FEAT-LAB-001 → FEAT-LAB-016, FEAT-ACC-028, FEAT-OPS-009, FEAT-OPS-010, FEAT-OPS-011, FEAT-OPS-012, FEAT-OPS-013, FEAT-OPS-014, FEAT-OPS-015, FEAT-OPS-018, FEAT-OPS-025 |
| API | API-LAB-001, API-LAB-006, API-LAB-009, API-LAB-011, API-LAB-012, API-LAB-014, API-LAB-016, API-LAB-017, API-LAB-018, API-LAB-019, API-LAB-022, API-LAB-023, API-LAB-024, API-LAB-025, API-LAB-027, API-ACC-077, API-OPS-001, API-OPS-002, API-OPS-003, API-OPS-004 (API-LAB-013 Deprecated → API-ACC-077) |
| Màn hình | SCR-LAB-001 → SCR-LAB-009, SCR-LAB-011, SCR-LAB-012 (route `/ops/lab/...`; SCR-LAB-010 Deprecated → hộp phê duyệt MOD-01), SCR-OPS-001, SCR-OPS-002, SCR-OPS-004, SCR-OPS-006 |
| Test (planned) | TC-PAY-053 |
| Tài liệu | [performance-testing.md](../14-testing/performance-testing.md), [failure-simulation.md](../14-testing/failure-simulation.md), [concurrency-testing.md](../14-testing/concurrency-testing.md), [monitoring.md](../16-devops/monitoring.md), [backup-recovery.md](../16-devops/backup-recovery.md), [benchmark-strategy.md](../11-algorithms/benchmark-strategy.md) |

## 12. Quyết định mở

- Hộp phê duyệt dành cho Super Admin với `LAB_RUN`: MOD-01 chưa liệt kê `LAB_RUN` trong loại chuẩn và policy mặc định (BR-ACC-052, BR-ACC-054).

## Liên kết

[WF-GEN-024](wf24-bulk-refund.md) · [MOD-13 workflows](../06-modules/13-performance-laboratory/workflows.md) · [MOD-14 workflows](../06-modules/14-infrastructure-devops/workflows.md)

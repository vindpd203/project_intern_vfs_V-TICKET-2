# Workflows — MOD-13 Simulation & Performance Laboratory (LAB)

> Chiến lược kiểm thử liên quan: [performance-testing.md](../../14-testing/performance-testing.md), [concurrency-testing.md](../../14-testing/concurrency-testing.md), [failure-simulation.md](../../14-testing/failure-simulation.md).

| WF | Tên | Nhánh bao phủ |
|---|---|---|
| WF-LAB-001 | Thực thi một run kiểm thử end-to-end | Thành công, chờ duyệt, từ chối, hết hạn duyệt, môi trường bận |
| WF-LAB-002 | Concurrency test "10.000 người cùng một ghế" | Thành công, phát hiện vi phạm, không kiểm tra được |
| WF-LAB-003 | Failure simulation và kiểm tra phục hồi | Lỗi, phục hồi, môi trường không hồi phục |
| WF-LAB-004 | Benchmark hồi quy trong CI | Liên hệ thống (GitHub Actions), hồi quy |
| WF-LAB-005 | Hủy run và mất runner | Hủy, mất kết nối, phục hồi |
| WF-LAB-006 | Hủy sự kiện tổng hợp và hoàn tiền hàng loạt | Thành công, quá thời hạn, đích ngoài dataset, phê duyệt bị từ chối |
| WF-LAB-007 | Giám sát tính đúng (ghế bán trùng, giao dịch ghi trùng) | Không vi phạm, vi phạm, không đo được, observer overhead |

### Liên kết workflow end-to-end (đặc tả v2 mục VI)

| WF đặc tả | Mã | Vai trò của LAB |
|---|---|---|
| WF28 Kiểm thử tải và phục hồi sự cố (M13, M14) | WF28 (WF-GEN-028) — [wf28-load-test-failure-recovery.md](../../07-workflows/wf28-load-test-failure-recovery.md) | LAB là module chính: WF-LAB-001 (chạy run), WF-LAB-003 (failure + phục hồi), WF-LAB-007 (tính đúng); MOD-14 cung cấp môi trường, metrics, điều khiển relay/job và Notification Center |
| WF11 Giữ ghế và nhả ghế | WF11 (WF-GEN-011) — [wf11-seat-hold-release.md](../../07-workflows/wf11-seat-hold-release.md) | Persona `CART_ABANDONER` (FEAT-LAB-013) và concurrency test (WF-LAB-002) đo luồng này dưới tải |
| WF13 Thanh toán và phát hành vé | WF13 (WF-GEN-013) — [wf13-payment-ticket-issuance.md](../../07-workflows/wf13-payment-ticket-issuance.md) | Fault `WEBHOOK_DUPLICATE`, persona `PAYMENT_FAILER` |
| WF14 Thanh toán muộn sau khi hold hết hạn | WF14 (WF-GEN-014) — [wf14-late-payment-after-hold-expiry.md](../../07-workflows/wf14-late-payment-after-hold-expiry.md) | Fault `PAYMENT_GATEWAY_SLOW` (EC-LAB-015) |
| WF15 Đã thanh toán nhưng chưa có vé | WF15 (WF-GEN-015) — [wf15-paid-without-ticket.md](../../07-workflows/wf15-paid-without-ticket.md) | Fault `QUEUE_BACKLOG`, `WORKER_KILL`: kiểm tra phục hồi "không vé mồ côi / không đơn PAID thiếu vé" |
| WF23 Hoãn/hủy sự kiện, WF24 Hoàn tiền hàng loạt | WF23 (WF-GEN-023), WF24 (WF-GEN-024) — [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md), [wf24-bulk-refund.md](../../07-workflows/wf24-bulk-refund.md) | WF-LAB-006 chạy hai luồng này thật trên dữ liệu tổng hợp |
| WF27 Mô phỏng chiến lược bán vé | WF27 (WF-GEN-027) — [wf27-sales-strategy-simulation.md](../../07-workflows/wf27-sales-strategy-simulation.md) | **Không thuộc LAB** (MOD-19 TWN và các module tối ưu); LAB chỉ benchmark tất định engine TWN (FEAT-LAB-009) |
| WF29 Truy vết giao dịch khi khiếu nại | WF29 (WF-GEN-029) — [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md) | Bằng chứng vi phạm tính đúng của LAB được điều tra bằng timeline MOD-20 trong môi trường test |

---

## WF-LAB-001 — Thực thi một run kiểm thử

| Mục | Nội dung |
|---|---|
| Actor | Operator; Super Admin (duyệt); Runner (`lab-runner`) |
| Trigger | POST API-LAB-009 |
| Input | `scenarioId`, `datasetId`, `environmentId`, `commitSha`, `Idempotency-Key` |
| DB changes | INSERT `lab.test_runs` (`CREATED`, `approval_status`); scenario → `LOCKED`; UPDATE run `RUNNING` + `environment_lock`; INSERT `lab.benchmark_results` khi `FINISHED`; UPDATE `COMPLETED`/`FAILED`, verdict, teardown |
| Events | `lab.run.completed` (canonical); nội bộ: `lab.run.created`, `lab.run.approved`, `lab.run.rejected`, `lab.run.started`, `lab.run.failed`, `lab.run.cancelled`; tiêu thụ `identity.approval.approved`/`rejected` (MOD-01) |
| Output | Run có verdict + báo cáo |
| Failure handling | Môi trường bận → 409 trước khi tạo; runner phát hiện đích không hợp lệ → `FAILED` (`TARGET_REJECTED`) không gửi request nào; lỗi giữa chừng → `FAILED` + teardown |

```mermaid
sequenceDiagram
    participant OP as Operator
    participant API as LAB API
    participant DB as PostgreSQL schema lab
    participant SA as Super Admin
    participant ENG as Engine phê duyệt MOD-01
    participant RN as lab-runner
    participant SUT as Hệ thống được test (môi trường test)
    OP->>API: POST /lab/runs (Idempotency-Key)
    API->>DB: Kiểm tra allowlist, dataset READY, INSERT run CREATED
    alt Destructive trên môi trường dùng chung
        API->>ENG: Tạo approval request LAB_RUN
        API-->>OP: 202 approvalStatus=PENDING
        SA->>ENG: Duyệt trong hàng chờ phê duyệt chung
        ENG-->>API: identity.approval.approved
        API->>DB: approval_status=APPROVED (hết hạn sau 24h)
    else Không cần duyệt
        API-->>OP: 202 approvalStatus=NOT_REQUIRED
    end
    RN->>API: Poll run sẵn sàng cho environmentId
    API->>DB: Lấy khóa môi trường, run RUNNING
    RN->>SUT: GET health - kiểm tra environment khác production
    RN->>SUT: Warm-up rồi tải theo profile k6
    loop Mỗi 10 giây
        RN->>API: runner-events METRICS_CHUNK + HEARTBEAT
    end
    RN->>SUT: Truy vấn kiểm tra invariant (nếu có)
    RN->>SUT: Teardown dữ liệu test
    RN->>API: FINISHED + summary + metadata máy
    API->>DB: INSERT benchmark_results, verdict, COMPLETED, nhả khóa
    API-->>OP: WS lab.run_status_changed + event lab.run.completed
```

```mermaid
flowchart TD
    A["Tạo run"] --> B{"Đích trong allowlist test?"}
    B -- "Không" --> X1["422 LAB_TARGET_NOT_ALLOWED"]
    B -- "Có" --> C{"Destructive và môi trường dùng chung?"}
    C -- "Có" --> D{"Super Admin khác người tạo duyệt trong 24h?"}
    D -- "Từ chối" --> X2["CANCELLED: cancel_reason APPROVAL_REJECTED"]
    D -- "Hết hạn" --> X3["CANCELLED: cancel_reason APPROVAL_EXPIRED"]
    D -- "Duyệt" --> E
    C -- "Không" --> E{"Môi trường rảnh?"}
    E -- "Không" --> W["Chờ trong hàng runner (vẫn CREATED)"] --> E
    E -- "Có" --> F["RUNNING"]
    F --> G["Đo, ingest, kiểm tra invariant"]
    G --> H["Teardown"] --> I["COMPLETED + verdict"]
```

## WF-LAB-002 — Concurrency test "10.000 người cùng một ghế"

| Mục | Nội dung |
|---|---|
| Actor | Runner (k6), Operator |
| Trigger | Run scenario `CONCURRENCY` |
| Input | `contentionTarget` = 1 `performance_seat` `AVAILABLE`; `concurrency` = 10.000 (mục tiêu); mỗi VU một user giả và `Idempotency-Key` riêng |
| DB changes (SUT) | Đúng 1 `seat_holds` `ACTIVE` cho ghế đó; `performance_seats.version` tăng 1 |
| Events (SUT) | Đúng 1 `booking.hold.created` cho ghế |
| Output | `successCount`, phân bố mã lỗi (`BKG_SEAT_UNAVAILABLE`), latency, `invariantViolations` |
| Failure handling | `successCount ≠ 1` hoặc truy vấn INV-001 trả > 0 dòng → `FAIL`; truy vấn không chạy được → `INCONCLUSIVE` |

```mermaid
flowchart TD
    S["Chuẩn bị ghế AVAILABLE, 10.000 user giả"] --> B["Barrier: mọi VU sẵn sàng"]
    B --> R["Đồng loạt POST hold cùng seatId"]
    R --> C["Thu mã phản hồi"]
    C --> Q["SQL: đếm hold hiệu lực theo ghế, ghế SOLD không có vé, đơn có 2 payment SUCCEEDED"]
    Q --> V{"successCount = 1 và 0 vi phạm?"}
    V -- "Có" --> P["PASS (chỉ về tính đúng, latency so ngưỡng riêng)"]
    V -- "Không" --> F["FAIL - lưu bằng chứng"]
```

Biến thể trong cùng workflow: (b) 1.000 nhóm 6 ghế chồng lấn; (c) thanh toán trùng cùng/khác `Idempotency-Key` cho một đơn (INV-004); (d) batch hoàn tiền 10.000 giao dịch song song với yêu cầu hoàn đơn lẻ (INV-005).

## WF-LAB-003 — Failure simulation và kiểm tra phục hồi

| Mục | Nội dung |
|---|---|
| Actor | Runner, Operator |
| Trigger | Run `FAILURE` |
| Input | `faultPlan[]` (catalog BR-LAB-017, gồm fault v2 `API_RESTART`, `PAYMENT_GATEWAY_SLOW`, `WEBHOOK_DUPLICATE`, `QUEUE_BACKLOG` — [business-rules §3](business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi)), tải nền (profile load nhỏ, có thể kèm `userMix`) |
| DB changes | `lab.test_runs.fault_timeline`, `recovery_checks` |
| Events | `lab.run.completed` |
| Output | `recoveryTimeSeconds` mỗi fault, `recoveryChecks[]`, `invariantViolations` |
| Failure handling | Môi trường không hồi phục sau `durationSeconds` + 10 phút → `FAILED` (`ENVIRONMENT_UNRECOVERED`), giữ khóa môi trường, cảnh báo Operator xử lý thủ công |

```mermaid
sequenceDiagram
    participant RN as lab-runner
    participant SUT as SUT (Docker Compose / Testcontainers)
    participant API as LAB API
    RN->>SUT: Tải nền (đặt vé, thanh toán)
    RN->>SUT: Fault WORKER_KILL tại t=120s (docker kill worker)
    RN->>API: METRICS_CHUNK (error rate, outbox length)
    RN->>SUT: Khởi động lại worker tại t+durationSeconds
    RN->>SUT: Chờ hold TTL 300s + grace 120s
    RN->>SUT: Kiểm tra phục hồi - hold quá hạn đã thu hồi, outbox về 0, không payment trùng, không vé mồ côi
    RN->>SUT: Kiểm tra riêng theo fault (business-rules §3) + bộ đếm tính đúng FINAL
    RN->>API: FINISHED + fault_timeline + recovery_checks
```

## WF-LAB-004 — Benchmark hồi quy trong CI

| Mục | Nội dung |
|---|---|
| Actor | GitHub Actions; Analyst/Operator (xem kết quả) |
| Trigger | Pull request chạm thư viện allocation/engine TWN (đường dẫn cụ thể là quyết định mở) |
| Input | Scenario `BENCHMARK` quy mô CI (TB-1 của MOD-19, quy mô nhỏ của MOD-06 SSA / MOD-15 GSO), dataset JSON có seed |
| DB changes | Nếu CI có kết nối LAB API: run + results; nếu không: artifact JSON để import sau |
| Events | `lab.run.completed` với `regressions[]` |
| Output | Bình luận PR (tóm tắt Δ so baseline), artifact báo cáo |
| Failure handling | Runner CI chia sẻ (máy không cố định) → `colocated`/biến động cao; hồi quy chỉ là **cảnh báo** cho tới khi có runner cố định (quyết định mở) |

```mermaid
flowchart LR
    PR["Pull request"] --> GA["GitHub Actions job benchmark"]
    GA --> TC["Testcontainers / Node script"]
    TC --> RES["Kết quả + metadata máy CI"]
    RES --> CMP{"So baseline: tệ hơn quá 10%?"}
    CMP -- "Có" --> WARN["Cảnh báo hồi quy trên PR"]
    CMP -- "Không" --> OK["Ghi nhận"]
```

## WF-LAB-005 — Hủy run và mất runner

| Mục | Nội dung |
|---|---|
| Actor | Operator/Analyst (abort); job giám sát |
| Trigger | POST API-LAB-012, hoặc không có heartbeat 60 s |
| Input | `runId`, `reason` |
| DB changes | `status=CANCELLED` (abort khi `RUNNING`; abort khi `CREATED` → `CANCELLED` với `cancel_reason=ABORTED_BEFORE_START`) hoặc `FAILED` (`RUNNER_LOST`); nhả khóa môi trường sau teardown (hoặc đánh dấu `teardownStatus=PENDING_MANUAL`) |
| Events | `lab.run.cancelled` / `lab.run.failed` |
| Output | Kết quả một phần (`partial=true`), không có verdict `PASS` |
| Failure handling | Runner quay lại sau khi đã bị đánh dấu `FAILED` → mọi chunk bị từ chối 409 `LAB_RUN_INVALID_STATE`; runner phải teardown và dừng |

```mermaid
flowchart TD
    A["RUNNING"] --> B{"Abort hoặc mất heartbeat?"}
    B -- "Abort" --> C["Gửi lệnh dừng cho runner (k6 stop)"] --> D["CANCELLED, partial"]
    B -- "Mất heartbeat 60s" --> E["FAILED RUNNER_LOST, partial"]
    D --> T{"Teardown xong?"}
    E --> T
    T -- "Có" --> U["Nhả khóa môi trường"]
    T -- "Không" --> V["teardownStatus=PENDING_MANUAL, môi trường bị chặn tới khi Operator xác nhận"]
```

## WF-LAB-006 — Hủy sự kiện tổng hợp và hoàn tiền hàng loạt

Chạy thật WF23 (WF-GEN-023) và WF24 (WF-GEN-024) trên dữ liệu tổng hợp của dataset (FEAT-LAB-015, BR-LAB-024). Quy mô 10.000 giao dịch là **mục tiêu nghiên cứu**.

| Mục | Nội dung |
|---|---|
| Actor | Runner (dùng tài khoản tổng hợp organizer và người duyệt của dataset); Operator theo dõi |
| Trigger | Fault `EVENT_CANCEL_BULK_REFUND` tới `atSecond` trong run `FAILURE` |
| Input | `eventRef` (sự kiện của dataset, N đơn `PAID`), `concurrentSingleRefunds`, `completionTimeoutMinutes` |
| DB changes (SUT, môi trường test) | `events.status` qua `CANCELLED` → `REFUND_PROCESSING` → trạng thái kết thúc theo MOD-02; `refund_batches`, `refunds` (MOD-08); `tickets` → `REVOKED` (MOD-09); bút toán sổ cái |
| DB changes (LAB) | `test_runs.fault_timeline`, `verdict_details.refundBatch`, `recovery_checks`; `benchmark_results` (`refund_batch_completion_s`, `throughput_refunds_per_s`) |
| Events (SUT) | `catalog.event.cancelled`, `catalog.event.refund_processing_started`, `identity.approval.requested/approved`, `payment.refund.requested/approved/succeeded/failed`, `ticket.ticket.revoked` — LAB chỉ quan sát (đếm), không tiêu thụ trong control plane |
| Output | Thời gian hoàn tất, throughput hoàn tiền, số retry, kết quả kiểm tra (hoàn đúng một lần, INV-005, vé thu hồi, sổ cái cân) |
| Failure handling | Đích ngoài dataset → 422 trước khi chạy; phê duyệt bị từ chối/chính sách sai → `FAILED` (`BUSINESS_PRECONDITION_FAILED`); quá thời hạn → `FAIL` (EC-LAB-014) |

```mermaid
sequenceDiagram
    participant RN as lab-runner
    participant EVT as MOD-02 EVT (môi trường test)
    participant ENG as Engine phê duyệt MOD-01
    participant PAY as MOD-08 PAY
    participant TKT as MOD-09 TKT
    participant API as LAB API
    RN->>RN: Kiểm tra eventRef thuộc lab_dataset_id của run
    RN->>EVT: Organizer tổng hợp hủy sự kiện (API thật)
    EVT-->>PAY: catalog.event.cancelled
    Note over PAY,ENG: Module sở hữu theo WF24 tạo yêu cầu phê duyệt hoàn tiền hàng loạt
    RN->>ENG: Người duyệt tổng hợp (khác người đề xuất) duyệt
    ENG-->>PAY: identity.approval.approved
    par Hoàn tiền hàng loạt
        PAY->>PAY: Batch refund N đơn, retry khi FAILED
    and Yêu cầu hoàn đơn lẻ song song
        RN->>PAY: concurrentSingleRefunds trên cùng đơn
    end
    PAY-->>TKT: payment.refund.succeeded
    TKT->>TKT: Thu hồi vé (REVOKED)
    loop Mỗi 10 giây
        RN->>API: METRICS_CHUNK (tiến độ refund, bộ đếm tính đúng)
    end
    RN->>RN: Kiểm tra: hoàn đúng một lần, INV-005, vé REVOKED, sổ cái cân
    RN->>API: FINISHED + refundBatch + recoveryChecks
```

## WF-LAB-007 — Giám sát tính đúng (ghế bán trùng, giao dịch ghi trùng)

| Mục | Nội dung |
|---|---|
| Actor | Runner; Operator/Analyst (xem); Notification Center MOD-14 (cảnh báo) |
| Trigger | Run không phải `BENCHMARK` thuần chuyển `RUNNING` |
| Input | Bộ truy vấn chỉ-đọc do BKG, TKT, PAY cung cấp (đã review), `correctnessSampleSeconds` |
| DB changes | `benchmark_results` metric tính đúng (`phase=LIVE_MAX`, `phase=FINAL`); `verdict_details.correctness` + bằng chứng |
| Events | WS `lab.correctness_updated`; nội bộ `lab.run.correctness_violated` khi > 0 |
| Output | 6 bộ đếm, bằng chứng ≤ 100 ID/bộ đếm, verdict |
| Failure handling | Truy vấn lỗi → `null` ("Không đo được"), verdict tối đa `INCONCLUSIVE`; truy vấn chậm → giãn chu kỳ, cờ `observerOverhead` (EC-LAB-016) |

```mermaid
flowchart TD
    S["Run RUNNING"] --> L["Lấy mẫu LIVE mỗi correctnessSampleSeconds"]
    L --> Q{"Truy vấn chạy được?"}
    Q -- "Không" --> N["Bộ đếm null - Không đo được"]
    Q -- "Có" --> C{"Bộ đếm lớn hơn 0?"}
    C -- "Có" --> V["Ghi bằng chứng, lab.run.correctness_violated, cảnh báo Operator"]
    C -- "Không" --> L
    N --> L
    V --> L
    L --> E["Tải dừng, chờ TTL + grace"]
    E --> F["Kiểm tra FINAL"]
    F --> R{"Mọi bộ đếm = 0 và đo được?"}
    R -- "Có" --> P["Không chặn verdict theo ngưỡng"]
    R -- "Có bộ đếm lớn hơn 0" --> X["FAIL"]
    R -- "Có bộ đếm null" --> I["Tối đa INCONCLUSIVE"]
```

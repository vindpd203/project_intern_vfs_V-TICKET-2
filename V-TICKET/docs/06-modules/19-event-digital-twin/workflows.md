# Workflows — MOD-19 Event Digital Twin (TWN)

> Luồng nội bộ module (`WF-TWN-NNN`). Luồng end-to-end liên module theo đặc tả v2 (mục VI):
> - **WF27 (WF-GEN-027) Mô phỏng chiến lược bán vé** — M07, M15, M17, M19: [wf27-sales-strategy-simulation.md](../../07-workflows/wf27-sales-strategy-simulation.md). TWN là luồng chính; WF-TWN-001, 004, 006, 007 là các bước chi tiết.
> - **WF05 (WF-GEN-005) Cấu hình và mở bán vé** — bước "Mô phỏng sự kiện → Phương án phù hợp?" của luồng tổng thể: [wf05-sales-configuration.md](../../07-workflows/wf05-sales-configuration.md); cấu hình được duyệt quay về MOD-02 qua WF-TWN-007.
> - **WF21 (WF-GEN-021) Thay đổi sơ đồ sau khi bán vé**, **WF22 (WF-GEN-022) Tái phân bổ ghế hàng loạt**, **WF23 (WF-GEN-023) Hoãn hoặc hủy sự kiện**: TWN cung cấp dry-run (WF-TWN-003) và mô phỏng hủy/hoãn + hoàn tiền; luồng chính thuộc MOD-03/MOD-12/MOD-02: [wf21](../../07-workflows/wf21-seat-map-change-after-sale.md), [wf22](../../07-workflows/wf22-bulk-reallocation.md), [wf23](../../07-workflows/wf23-event-postpone-cancel.md).
> - **WF28 (WF-GEN-028) Kiểm thử tải và phục hồi sự cố** thuộc MOD-13/MOD-14 — **không** phải TWN (TWN không tạo tải thật): [wf28-load-test-failure-recovery.md](../../07-workflows/wf28-load-test-failure-recovery.md).
> - **WF30 (WF-GEN-030) Tổng kết và phân tích sau sự kiện**: lịch sử mô phỏng (FEAT-TWN-021) có thể đối chiếu với kết quả thật; luồng thuộc MOD-02/08/09/11: [wf30-post-event-analysis.md](../../07-workflows/wf30-post-event-analysis.md).

| WF | Tên | Loại nhánh bao phủ |
|---|---|---|
| WF-TWN-001 | Tạo kịch bản và chạy run đến hoàn tất | Thành công, thay thế (hết ghế sớm), thất bại (quota) |
| WF-TWN-002 | Điều khiển run: tạm dừng, tiếp tục, hủy, hết hạn | Hủy, hết hạn, thất bại (timeout) |
| WF-TWN-003 | Dry-run phương án phục hồi | Liên module (MOD-12), thất bại, stale |
| WF-TWN-004 | What-if và so sánh | Thành công, thay thế (sweep) |
| WF-TWN-005 | Phục hồi run sau khi worker dừng | Phục hồi |
| WF-TWN-006 | Dự báo rủi ro và phân tích quyết định | Thành công, thay thế (một ứng viên, không ứng viên đạt), thất bại một phần (replication lỗi) |
| WF-TWN-007 | Chuyển cấu hình được phê duyệt sang sự kiện thật (liên module, thuộc WF27) | Thành công, từ chối, rút, hết hạn, drift, module đích từ chối |

---

## WF-TWN-001 — Tạo kịch bản và chạy run đến hoàn tất

| Mục | Nội dung |
|---|---|
| Actor | Organizer / Analyst / Operator; Job worker |
| Trigger | Tạo scenario rồi nhấn "Chạy" |
| Input | Scenario config, seed (tùy chọn), speed, logLevel, Idempotency-Key |
| DB changes | INSERT `sim.scenarios` (`DRAFT`); INSERT `sim.runs` (`CREATED`); UPDATE `sim.scenarios.status=LOCKED`; UPDATE `sim.runs` (`RUNNING`, tiến độ, `COMPLETED`, `kpi_summary`, `result_hash`); INSERT lô `sim.run_events` |
| Events | `simulation.scenario.created`, `simulation.run.started`, `simulation.run.completed` |
| Output | Run `COMPLETED`, KPI |
| Failure handling | Quota → 429, không tạo run; lỗi engine → `FAILED` (`WORKER_ERROR`) với stack trace trong log, không ghi KPI cuối |

```mermaid
sequenceDiagram
    participant U as Người dùng
    participant API as TWN API
    participant DB as PostgreSQL (schema sim)
    participant SNAP as Snapshot reader (chỉ-đọc)
    participant Q as Job queue (MOD-14)
    participant W as Simulation worker
    participant LIB as Allocation library
    U->>API: POST /simulation/scenarios
    API->>SNAP: Đọc seat map version + performance_seats (REPEATABLE READ)
    SNAP-->>API: Snapshot + hash
    API->>DB: INSERT sim.scenarios (DRAFT)
    U->>API: POST /simulation/runs (Idempotency-Key)
    API->>DB: Kiểm tra quota, INSERT sim.runs (CREATED, seed), scenario LOCKED
    API->>Q: Enqueue job simulate(runId)
    Q->>W: Giao job
    W->>DB: UPDATE run RUNNING
    loop Mỗi sự kiện theo simTime
        W->>LIB: allocate(seatState, request) - hàm thuần
        LIB-->>W: Ghế đề xuất
        W->>DB: INSERT lô sim.run_events (mỗi N sự kiện)
        W-->>U: WS simulation.run_progress
    end
    W->>DB: UPDATE run COMPLETED, kpi_summary, result_hash
    W->>API: Outbox simulation.run.completed
```

```mermaid
flowchart TD
    A["Yêu cầu chạy"] --> B{"Quota còn?"}
    B -- "Không" --> X["429 TWN_RUN_QUOTA_EXCEEDED"]
    B -- "Có" --> C["Run CREATED, ghi seed"]
    C --> D["Worker: RUNNING"]
    D --> E{"Còn sự kiện trước horizon?"}
    E -- "Có" --> F{"Còn ghế AVAILABLE trong mô hình?"}
    F -- "Có" --> G["Xử lý sự kiện kế tiếp"] --> E
    F -- "Không" --> H["Dừng sớm, ghi soldOutAtSimTime"]
    E -- "Không" --> I["Tính KPI, result_hash"]
    H --> I
    I --> J["COMPLETED + simulation.run.completed"]
```

## WF-TWN-002 — Điều khiển run

| Mục | Nội dung |
|---|---|
| Actor | Người khởi chạy, Operator; job định kỳ |
| Trigger | Lệnh pause/resume/cancel/speed; job kiểm tra timeout và hạn tạm dừng |
| Input | `runId`, `If-Match` |
| DB changes | UPDATE `sim.runs.status`, `paused_at`, `speed_factor`, `version+1`; `failure_reason`/`cancel_reason` |
| Events | `simulation.run.paused`, `simulation.run.resumed`, `simulation.run.cancelled`, `simulation.run.failed` |
| Output | Trạng thái mới qua WS `simulation.run_status_changed` |
| Failure handling | Lệnh trùng/đồng thời → optimistic lock, một lệnh thắng, lệnh kia 409 `TWN_VERSION_CONFLICT` |

```mermaid
flowchart TD
    P["Lệnh pause"] --> P1{"status = RUNNING?"}
    P1 -- "Không" --> PX["409 TWN_RUN_INVALID_STATE"]
    P1 -- "Có" --> P2["Worker dừng sau sự kiện hiện tại"] --> P3["PAUSED, ghi sim_clock_ms"]
    P3 --> R{"Resume trước max_pause_hours?"}
    R -- "Có" --> R1["RUNNING"]
    R -- "Không" --> R2["Job: CANCELLED (PAUSE_EXPIRED)"]
    R1 --> T{"Wall-clock vượt max_wall_clock_minutes?"}
    T -- "Có" --> T1["FAILED (TIMEOUT), KPI một phần"]
    T -- "Không" --> T2["Tiếp tục đến COMPLETED"]
    C["Lệnh cancel khi RUNNING/PAUSED"] --> C1["CANCELLED, giữ event log đã ghi"]
```

## WF-TWN-003 — Dry-run phương án phục hồi (liên module)

| Mục | Nội dung |
|---|---|
| Actor | Operator (qua UI MOD-12); MOD-12 RCV; TWN worker |
| Trigger | Operator yêu cầu dry-run plan `DRAFT` |
| Input | `recoveryPlanId`, `incidentId`, tham chiếu snapshot ghế bị ảnh hưởng, mô hình phản hồi khách (xác suất chấp nhận theo mức chênh lệch ghế) |
| DB changes | TWN: INSERT `sim.scenarios` (`purpose=RECOVERY_DRY_RUN`, `recovery_plan_id`), `sim.runs`, `sim.run_events`. MOD-12 (không phải TWN): UPDATE plan `DRAFT → SIMULATED` |
| Events | Publish `simulation.run.completed` {runId, purpose, recoveryPlanId, kpiSummary, stale}; consume `recovery.plan.submitted` để phát hiện plan đã rời `DRAFT` khi run đang chạy |
| Output | KPI phục hồi: ghế tái phân bổ, nhóm bị tách, khách chấp nhận/từ chối/hết hạn, chi phí hoàn tiền ước tính (VND) |
| Failure handling | Run `FAILED` → publish `simulation.run.failed` để MOD-12 hiển thị lỗi; plan vẫn `DRAFT`, Operator có thể dry-run lại |

```mermaid
sequenceDiagram
    participant OP as Operator
    participant RCV as MOD-12 RCV
    participant TWN as MOD-19 TWN
    participant W as Simulation worker
    participant ORG as Organizer
    OP->>RCV: Dry-run plan (DRAFT)
    RCV->>TWN: requestRecoveryDryRun(planId, snapshotRef)
    TWN->>TWN: Kiểm tra PERM-TWN-011, plan DRAFT
    TWN-->>RCV: runId (202)
    TWN->>W: Enqueue
    W->>W: Áp phương án + mô hình phản hồi khách
    alt Plan vẫn DRAFT khi kết thúc
        W->>TWN: COMPLETED
        TWN-->>RCV: simulation.run.completed (stale=false)
        RCV->>RCV: Plan DRAFT -> SIMULATED
        RCV-->>ORG: Plan kèm kết quả dry-run để duyệt
    else Plan đã SUPERSEDED/đổi trạng thái
        TWN-->>RCV: simulation.run.completed (stale=true)
        RCV->>RCV: Bỏ qua kết quả
    end
```

## WF-TWN-004 — What-if và so sánh

| Mục | Nội dung |
|---|---|
| Actor | Analyst, Organizer |
| Trigger | "What-if" trên run baseline |
| Input | `baselineRunId`, `overrides`, (tùy chọn) sweep ≤ 4 giá trị |
| DB changes | INSERT `sim.scenarios` (version mới, `parent_scenario_id`, `purpose=WHAT_IF`), INSERT `sim.runs` (`baseline_run_id`, cùng `seed`) |
| Events | `simulation.run.started`, `simulation.run.completed` |
| Output | Bảng delta KPI (qua API-TWN-018) |
| Failure handling | Một run trong sweep `FAILED` → các run còn lại vẫn so sánh được; run lỗi hiển thị riêng |

```mermaid
flowchart LR
    B["Run baseline COMPLETED"] --> O["Chọn overrides"]
    O --> V["Scenario version mới (WHAT_IF)"]
    V --> R1["Run cùng seed"]
    R1 --> C["So sánh với baseline"]
    C --> D["Delta KPI + configDiff"]
```

## WF-TWN-005 — Phục hồi run sau khi worker dừng

| Mục | Nội dung |
|---|---|
| Actor | Job worker, job giám sát (heartbeat) |
| Trigger | Heartbeat run `RUNNING` quá 60 s không cập nhật (đề xuất), hoặc Resume khi worker không còn trạng thái trong bộ nhớ |
| Input | `runId`, `events_processed`, `prefix_hash` đã lưu tại checkpoint gần nhất |
| DB changes | UPDATE `sim.runs.worker_id`, `recovery_count+1`; INSERT tiếp `sim.run_events` từ `seq` lớn nhất + 1 (PK `(run_id, seq)` chặn ghi trùng) |
| Events | `simulation.run.resumed` (reason=`WORKER_RECOVERY`) |
| Output | Run tiếp tục; `result_hash` cuối bằng hash của run không bị gián đoạn |
| Failure handling | Hash tiền tố lệch → `FAILED` (`NON_DETERMINISM_DETECTED`); `recovery_count` > 3 → `FAILED` (`WORKER_ERROR`) |

```mermaid
flowchart TD
    A["Heartbeat quá hạn"] --> B["Worker mới nhận job"]
    B --> C["Khởi tạo PRNG bằng seed"]
    C --> D["Fast-forward: xử lý lại sự kiện, không ghi DB, đến events_processed"]
    D --> E{"Hash tiền tố khớp prefix_hash?"}
    E -- "Có" --> F["Tiếp tục ghi từ seq kế tiếp"] --> G["COMPLETED"]
    E -- "Không" --> H["FAILED NON_DETERMINISM_DETECTED"]
```

## WF-TWN-006 — Dự báo rủi ro và phân tích quyết định

| Mục | Nội dung |
|---|---|
| Actor | Organizer / Analyst / Operator; Job worker |
| Trigger | "Dự báo rủi ro" trên SCR-TWN-003, rồi "Phân tích quyết định" trên SCR-TWN-006/009 |
| Input | `scenarioId`, `replications`, `masterSeed?`; ứng viên, mô hình chi phí, trọng số, ràng buộc, ngưỡng rủi ro |
| DB changes | INSERT N `sim.runs` (cùng `replication_group_id`) + cập nhật tiến độ/kết quả như WF-TWN-001; INSERT `sim.decision_analyses` |
| Events | `simulation.run.started`/`completed`/`failed` cho từng replication; WS `simulation.replication_progress` |
| Output | Phân phối KPI, chi phí – lợi ích, tác động khách hàng, xếp hạng và đề xuất |
| Failure handling | Replication lỗi → các replication khác tiếp tục (EC-TWN-019); quota → 429 trước khi tạo nhóm; phân tích sai đầu vào → 422, không ghi |

```mermaid
flowchart TD
    A["Scenario đã cấu hình"] --> B["Tạo nhóm chạy lặp N lần (masterSeed)"]
    B --> C{"Quota còn 1 suất?"}
    C -- "Không" --> X["429 TWN_RUN_QUOTA_EXCEEDED"]
    C -- "Có" --> D["Worker chạy tuần tự replication 0..N-1"]
    D --> E{"Ít nhất 2 replication COMPLETED?"}
    E -- "Không" --> F["Nhóm không dùng được cho phân tích"]
    E -- "Có" --> G["Chọn ứng viên A/B/C + mô hình chi phí + trọng số + ràng buộc"]
    G --> H["Chi phí - lợi ích, tác động khách, rủi ro"]
    H --> I{"Có ứng viên đạt ràng buộc?"}
    I -- "Không" --> J["NO_FEASIBLE_CANDIDATE"]
    I -- "Có" --> K["Xếp hạng + giải thích + đề xuất"]
    K --> L["Lưu sim.decision_analyses, hiển thị SCR-TWN-010"]
    J --> L
```

## WF-TWN-007 — Chuyển cấu hình được phê duyệt sang sự kiện thật (liên module)

| Mục | Nội dung |
|---|---|
| Actor | Organizer (hoặc Operator với `QUEUE_POLICY`); engine phê duyệt MOD-01 và người duyệt; module đích (MOD-02 EVT, MOD-07 PRC, MOD-05 WRM / MOD-16 FAE, MOD-15 GSO / MOD-06 SSA); Notification Center MOD-14 |
| Trigger | "Yêu cầu áp dụng vào sự kiện thật" từ ứng viên được đề xuất hoặc một run |
| Input | `runId` / (`decisionAnalysisId`, `label`), `categories[]`, `reason`, `Idempotency-Key` |
| DB changes | TWN: INSERT/UPDATE `sim.config_promotions`. MOD-01 (không phải TWN): `approval_requests`, `approval_steps`. Module đích (không phải TWN): bảng cấu hình của chính module (`event_policies`, `sales_phases`, `pricing_policies`, `access_policies`, …) |
| Events | Publish `twin.config.promotion_requested`, nội bộ `twin.config.promotion_applied`/`failed`/`rejected`/`cancelled`/`expired`; consume `identity.approval.approved`/`rejected`, `catalog.performance.*`, `catalog.event.*` |
| Output | Yêu cầu `APPLIED` (hoặc trạng thái kết thúc khác) và cấu hình mới có hiệu lực ở module đích |
| Failure handling | Drift/trạng thái đích/trùng → chặn trước khi tạo approval (409/422); module đích từ chối sau duyệt → `APPLY_FAILED`; mất event → outbox + consumer idempotent theo `promotionId` |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant TWN as MOD-19 TWN
    participant ACC as MOD-01 Approval engine
    participant TGT as Module đích
    participant APR as Người duyệt
    participant NTF as MOD-14 Notification
    ORG->>TWN: POST config-promotions (Idempotency-Key)
    TWN->>TWN: Kiểm tra quyền, run, drift, trạng thái suất diễn, trùng yêu cầu
    alt Không hợp lệ
        TWN-->>ORG: 409 hoặc 422
    else Hợp lệ
        TWN->>ACC: Tạo approval request (TWIN_CONFIG_PROMOTION)
        TWN->>TWN: Lưu PENDING_APPROVAL + outbox
        TWN-->>ORG: 202 promotions[]
        TWN-->>TGT: twin.config.promotion_requested
        TGT->>TGT: Xác thực, lưu thay đổi PENDING_APPROVAL của module
        APR->>ACC: Duyệt hoặc từ chối (người duyệt khác người tạo)
        alt Duyệt
            ACC-->>TWN: identity.approval.approved
            ACC-->>TGT: identity.approval.approved
            TWN->>TWN: APPROVED
            TGT->>TGT: Áp dụng cấu hình (tự kiểm tra quy tắc của module)
            TGT->>TWN: reportPromotionResult (APPLIED hoặc REJECTED_BY_TARGET)
            TWN->>TWN: APPLIED hoặc APPLY_FAILED
        else Từ chối
            ACC-->>TWN: identity.approval.rejected
            ACC-->>TGT: identity.approval.rejected
            TWN->>TWN: REJECTED (lưu lý do)
        end
        TWN-->>NTF: twin.config.promotion_* (thông báo người tạo)
    end
```

Ghi chú: TWN không ghi bảng của MOD-01 hay module đích; "tạo approval request" là lời gọi service interface của MOD-01 trong cùng monolith. Thay đổi sơ đồ và sức chứa được khuyến nghị không đi qua luồng này — Organizer thực hiện ở Seat Map Studio (WF04, hoặc WF21 khi đã mở bán).

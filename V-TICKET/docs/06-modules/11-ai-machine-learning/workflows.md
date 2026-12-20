# Workflows — MOD-11 AI & Machine Learning (AIM)

| WF | Tên | Loại | Trigger |
|---|---|---|---|
| WF-AIM-001 | Data pipeline (thu thập → làm sạch → feature) | Thành công, thất bại | Analyst, lịch, `simulation.run.completed` |
| WF-AIM-002 | Huấn luyện → đánh giá | Thành công, thất bại, phục hồi | Analyst |
| WF-AIM-003 | Promotion, rollback, kill switch | Phê duyệt, hủy, phục hồi | Analyst, Admin, Operator, Super Admin |
| WF-AIM-004 | Batch inference & phục vụ dự báo | Thành công, hết hạn, fallback | Lịch, `ml.model.promoted` |
| WF-AIM-005 | Cảnh báo bất thường — Deprecated (ADR-014) → WF-AIM-007 | Thay thế | Batch anomaly |
| WF-AIM-006 | Phục vụ gợi ý có consent | Thay thế, fallback | Request khách hàng |

---

## WF-AIM-001 — Data pipeline

| Mục | Nội dung |
|---|---|
| Actor | Analyst, OPS scheduler, Pipeline Python |
| Input | Nguồn, cửa sổ, loại event / run mô phỏng, spec feature |
| DB changes | INSERT `ml_datasets` (RAW, CLEANED, FEATURES) với `status` BUILDING → READY/FAILED; job OPS |
| Events | `ml.dataset.built`, `ml.dataset.failed` (nội bộ) |
| Output | Ba dataset liên kết qua `parent_dataset_id` |
| Failure handling | Lease hết → job claim lại, ghi đè file tạm theo `datasetId`; không bao giờ đổi dataset đã `READY` |

```mermaid
flowchart TD
    A["Yêu cầu dataset"] --> B["ml_datasets BUILDING + job"]
    B --> C["Pipeline claim job (lease)"]
    C --> D{"Nguồn?"}
    D -- "EVENT_LOG" --> E["Đọc view bút danh ml_src"]
    D -- "SIMULATION" --> F["Đọc sim.runs, sim.run_events (read-only)"]
    E --> G["Ghi Parquet RAW, checksum"]
    F --> G
    G --> H{"Có dòng?"}
    H -- "Không" --> X["FAILED AIM_DATASET_EMPTY"]
    H -- "Có" --> I["RAW READY"]
    I --> J["Làm sạch: dedupe event_id, bỏ tenant test, schema check"]
    J --> K["CLEANED READY + quality report"]
    K --> L["Feature as-of theo spec"]
    L --> M{"Leakage check"}
    M -- "Fail" --> Y["FAILED AIM_TEMPORAL_LEAKAGE"]
    M -- "Pass" --> N["FEATURES READY"]
```

## WF-AIM-002 — Huấn luyện → đánh giá

| Mục | Nội dung |
|---|---|
| Actor | Analyst, Pipeline |
| DB changes | `ml_model_versions`: QUEUED → TRAINING → TRAINED → EVALUATED (hoặc FAILED/CANCELLED) |
| Events | `ml.model_version.trained`, `ml.model_version.training_failed`, `ml.model_version.evaluated` |
| Failure handling | Timeout/OOM → FAILED có `failure_reason`; worker chết → lease hết → claim lại cùng `versionId` |

```mermaid
sequenceDiagram
    actor A as Analyst
    participant API as AIM API
    participant J as OPS jobs
    participant P as Python Pipeline
    participant S as Artifact Storage
    A->>API: POST training (dataset, algorithm, seed)
    API->>J: enqueue ml.train (version QUEUED)
    P->>API: claim job (service token)
    API-->>P: job + lease 10 min
    P->>P: train with seed
    P->>S: upload artifact
    P->>API: result (metrics, sha256, git sha)
    API->>API: version TRAINED
    A->>API: POST evaluation (holdout after training period)
    P->>API: claim eval job
    P->>S: load artifact, verify sha256
    P->>API: report (model vs baseline, REAL vs SYNTHETIC)
    API->>API: version EVALUATED
```

## WF-AIM-003 — Promotion, rollback, kill switch

> Đặc tả v2: phê duyệt chuyển sang engine MOD-01 — xem "WF-AIM-003 (đặc tả v2)" ở cuối file; nhánh D/E của sơ đồ dưới là thiết kế round 1.

| Mục | Nội dung |
|---|---|
| Actor | Analyst, Admin, Operator, Super Admin |
| DB changes | Version: EVALUATED → PENDING_APPROVAL → PRODUCTION / REJECTED; version cũ PRODUCTION → ARCHIVED; `ml_models.enabled` |
| Events | `ml.model_version.promotion_requested`, `ml.model.promoted` (canonical, `reason`=PROMOTION/ROLLBACK), `ml.model_version.rejected`, `ml.model.disabled` |
| Failure handling | Hai approve đồng thời → partial unique + `version` → một thắng; outbox đảm bảo event phát đúng một lần sau commit |

```mermaid
flowchart TD
    A["EVALUATED"] --> B{"Vượt baseline, leakage pass, tỷ lệ mô phỏng hợp lệ?"}
    B -- "Không" --> X["422, giữ EVALUATED"]
    B -- "Có" --> C["PENDING_APPROVAL"]
    C --> D{"Admin khác trainer/requester?"}
    D -- "Không" --> Y["403 AIM_SOD_VIOLATION"]
    D -- "Có" --> E{"Quyết định"}
    E -- "Reject" --> R["REJECTED"]
    E -- "Approve" --> F["Transaction: cũ ARCHIVED, mới PRODUCTION, outbox ml.model.promoted"]
    F --> G["Consumer nạp version mới"]
    G --> H{"Dự báo sai, sự cố?"}
    H -- "Rollback" --> I["Version từng PRODUCTION trở lại PRODUCTION"]
    H -- "Kill switch" --> K["Họ mô hình tắt, serving fallback"]
```

## WF-AIM-004 — Batch inference & phục vụ

| Bước | Mô tả | Lỗi / xử lý |
|---|---|---|
| 1 | Scheduler tạo job theo lịch (giờ/5 phút/ngày) hoặc khi `ml.model.promoted` | Họ bị tắt → bỏ qua |
| 2 | Pipeline claim, nạp artifact PRODUCTION, kiểm SHA-256 | Sai → dừng, cảnh báo, giữ dự báo cũ đến hết hạn |
| 3 | Tính feature as-of, dự báo, áp ràng buộc (≤ ghế còn bán, quantile đơn điệu) | Cold start → baseline + cờ |
| 4 | Ingest lô ≤ 10.000 dòng (`jobId`, `batchNo`) | Lỗi lô → retry cùng `batchNo` (idempotent) |
| 5 | API phục vụ đọc `predictions` còn hạn của version PRODUCTION | Không có → `reason=MODEL_UNAVAILABLE` |

DB changes: INSERT `predictions`; job retention xóa dự báo > 90 ngày. Event: `ml.prediction.batch_completed` (nội bộ).

## WF-AIM-005 — Cảnh báo bất thường

> Deprecated (ADR-014) → WF-AIM-007 (đặc tả v2: chấm điểm in-process, bảng `anomaly_alerts`, vòng đời OPEN → ACKNOWLEDGED → RESOLVED/DISMISSED).


```mermaid
sequenceDiagram
    participant P as Pipeline anomaly every 5 min
    participant API as AIM API
    participant WS as WebSocket /ws
    actor O as Operator
    P->>API: ingest alerts (score, topFeatures)
    API->>API: group same entity within 30 min, cap 50 per window
    API->>WS: ml.anomaly_detected
    WS-->>O: alert in Operations Center
    O->>API: acknowledge or dismiss (note)
    Note over O: Hành động (khóa tài khoản) làm tại MOD-01, không tự động
```

## WF-AIM-006 — Phục vụ gợi ý có consent

```mermaid
flowchart TD
    A["GET recommendations"] --> B{"Đăng nhập và có consent?"}
    B -- "Không" --> P["Danh sách phổ biến, personalized=false"]
    B -- "Có" --> C{"Họ mô hình bật và có PRODUCTION?"}
    C -- "Không" --> P
    C -- "Có" --> D["pseudo = HMAC(user_id, salt hiện hành)"]
    D --> E{"Có predictions còn hạn?"}
    E -- "Không" --> P
    E -- "Có" --> F["Lọc: PUBLISHED, chưa qua, còn ghế"]
    F --> G{"Đủ limit?"}
    G -- "Không" --> H["Bù bằng phổ biến"]
    G -- "Có" --> I["Trả gợi ý, personalized=true"]
    H --> I
```

---

## Bổ sung theo đặc tả v2 (Phase 5)

Liên kết luồng tổng thể: WF06 (WF-GEN-006) [wf06-event-discovery.md](../../07-workflows/wf06-event-discovery.md) — gợi ý sự kiện, sự kiện tương tự; WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md) — tín hiệu sở thích ghế (API-AIM-028), gợi ý khu vực; WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md) — làm mới dự báo theo khu (EC-AIM-017); WF26 (WF-GEN-026) [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) — WF-AIM-007; WF30 (WF-GEN-030) [wf30-post-event-analysis.md](../../07-workflows/wf30-post-event-analysis.md) — WF-AIM-009.

| WF | Tên | Loại | Trigger |
|---|---|---|---|
| WF-AIM-007 | Phát hiện & xử lý cảnh báo rủi ro (WF26 (WF-GEN-026)) | Thành công, gộp trùng, leo thang, bác bỏ | Chu kỳ 5 phút của `AnomalyScoringService` |
| WF-AIM-008 | Chạy báo cáo định kỳ & xuất file | Thành công, trễ dữ liệu, quá lớn, hết hạn | Lịch, người dùng |
| WF-AIM-009 | Tổng kết sau sự kiện (WF30 (WF-GEN-030)) | Thành công, tạm tính, suất hủy | `catalog.event.completed` |
| WF-AIM-010 | Giám sát mô hình & chế độ dự phòng | Xuống cấp, chưa đủ quan sát, chuyển dự phòng | Job giám sát hằng ngày, Super Admin |

Thay đổi luồng cũ: **WF-AIM-003** — bước "Admin khác trainer/requester?" và "Quyết định" chuyển sang engine phê duyệt MOD-01 (xem sơ đồ dưới); **WF-AIM-005** — Deprecated (ADR-014) → WF-AIM-007 (chấm điểm in-process, ghi `anomaly_alerts`, phát `ml.anomaly.detected`).

### WF-AIM-003 (đặc tả v2) — Promotion qua engine phê duyệt MOD-01

```mermaid
sequenceDiagram
    actor AN as Analyst
    participant AIM as MOD-11 AIM
    participant ACC as MOD-01 engine phê duyệt
    actor AD as Admin
    AN->>AIM: API-AIM-012 đề xuất promotion
    AIM->>AIM: Kiểm baseline, leakage, tỷ lệ mô phỏng
    AIM->>ACC: Tạo approval request ML_MODEL_VERSION
    ACC-->>AIM: approvalRequestId
    AIM->>AIM: EVALUATED sang PENDING_APPROVAL
    AD->>ACC: Duyệt tại hộp phê duyệt (SoD do engine kiểm)
    ACC-->>AIM: identity.approval.approved
    AIM->>AIM: Inbox, cũ ARCHIVED, mới PRODUCTION, outbox ml.model.promoted
    Note over AIM,ACC: Bị từ chối thì nhận identity.approval.rejected và chuyển REJECTED
```

## WF-AIM-007 — Phát hiện & xử lý cảnh báo rủi ro

| Mục | Nội dung |
|---|---|
| Actor | Hệ thống (`AnomalyScoringService`), Operator, Admin; MOD-16 FAE (consumer) |
| Input | Cửa sổ trượt 15 phút của `domain_events` (hold, order, payment, transfer, resale) — chỉ đọc |
| DB changes | `anomaly_alerts` INSERT/UPDATE; audit; outbox |
| Events | `ml.anomaly.detected` (canonical), `ml.alert.status_changed` (nội bộ); WebSocket `ml.anomaly_detected`, `ml.alert_updated` |
| Failure handling | Service lỗi → không chặn đặt vé, MOD-16 tiếp tục bằng luật riêng; mô hình tắt → chỉ chạy quy tắc (`detector=RULE`); vượt `ml.max_alerts_per_window` → một cảnh báo `SYSTEM_WIDE` |
| BR | BR-AIM-019, 040, 041, 042, 043 |

```mermaid
flowchart TD
    A["Chu kỳ 5 phút"] --> B["Tính đặc trưng theo chủ thể trong cửa sổ 15 phút"]
    B --> C{"Mô hình ANOMALY_DETECTION bật và có PRODUCTION?"}
    C -- "Có" --> D["Điểm Isolation Forest + quy tắc nghiệp vụ"]
    C -- "Không" --> E["Chỉ quy tắc nghiệp vụ"]
    D --> F{"Vượt ngưỡng?"}
    E --> F
    F -- "Không" --> Z["Kết thúc chu kỳ"]
    F -- "Có" --> G{"Đã có cảnh báo mở cùng dedupe_key?"}
    G -- "Có" --> H["Tăng occurrence_count, nâng severity, ml.alert_updated"]
    G -- "Không" --> I["INSERT OPEN + outbox ml.anomaly.detected"]
    I --> J["MOD-16 cập nhật điểm rủi ro (WF26)"]
    I --> K["Operations Center nhận ml.anomaly_detected"]
    K --> L{"HIGH hoặc CRITICAL quá SLA chưa nhận?"}
    L -- "Có" --> M["Ghi escalated_at, MOD-14 báo Admin trực"]
    L -- "Không" --> N["Operator nhận xử lý: ACKNOWLEDGED"]
    M --> N
    N --> O{"Kết luận"}
    O -- "Lạm dụng thật" --> P["Hành động tại module đích, RESOLVED CONFIRMED + action_refs"]
    O -- "Không cần hành động" --> Q["RESOLVED NO_ACTION"]
    O -- "Báo động giả" --> R["DISMISSED FALSE_POSITIVE"]
```

## WF-AIM-008 — Chạy báo cáo định kỳ & xuất file

| Bước | Mô tả | Lỗi / xử lý |
|---|---|---|
| 1 | Scheduler (MOD-14) gọi AIM lúc `report.schedule_local_time` giờ Việt Nam; AIM tạo `report_runs` `QUEUED` cho định nghĩa `ACTIVE` đến hạn (unique theo kỳ) | Trùng kỳ → bỏ qua (idempotent) |
| 2 | Worker claim `RUNNING`; kiểm độ trễ read model | Trễ > `report.data_lag_minutes` → chờ tối đa bằng ngưỡng rồi chạy với `dataAsOf` thực tế (EC-AIM-028) |
| 3 | Đọc `analytics_daily_facts` hoặc `ReportDataProvider` của module sở hữu; áp scope tổ chức, gộp nhóm nhỏ (BR-AIM-046) | Provider lỗi → `FAILED` + `failure_reason` |
| 4 | Ghi kết quả ngoài DB + SHA-256; `SUCCEEDED`; run cũ cùng kỳ `is_superseded` | — |
| 5 | Outbox `report.run.completed` → MOD-14 gửi thông báo cho người nhận còn quyền (EC-AIM-027) | Người nhận mất quyền → bỏ khỏi danh sách |
| 6 | Người dùng yêu cầu xuất (API-AIM-040) → `report_exports` `QUEUED → GENERATING → READY`; WebSocket `report.export_ready` | Vượt `report.max_rows.<FORMAT>` → 422 `AIM_REPORT_TOO_LARGE` |
| 7 | Tải qua link ký TTL `report.export_link_ttl_minutes`; mỗi lần tải ghi `audit_logs` | Quá hạn → 410 `AIM_EXPORT_EXPIRED`, xuất lại |

DB changes: `report_runs`, `report_exports`; job retention chuyển `EXPIRED`. Events: `report.run.completed` (canonical), `report.export.ready`, `report.export.expired` (nội bộ).

## WF-AIM-009 — Tổng kết sau sự kiện (WF30 (WF-GEN-030))

```mermaid
sequenceDiagram
    participant EVT as MOD-02 EVT
    participant AIM as MOD-11 AIM
    participant PAY as MOD-08 PAY
    participant OPS as MOD-14 OPS
    actor OR as Organizer
    EVT-->>AIM: catalog.event.completed
    AIM->>AIM: Tạo report_runs EVENT_POST_MORTEM (trigger EVENT)
    AIM->>AIM: Đọc read model, gọi ReportDataProvider các module
    AIM->>AIM: So sánh predictions với thực tế (FEAT-AIM-012, 022)
    alt Chưa có payment.settlement.completed
        AIM->>AIM: Gắn nhãn tạm tính
    end
    AIM-->>OPS: report.run.completed
    OPS-->>OR: Thông báo báo cáo tổng kết sẵn sàng
    PAY-->>AIM: payment.settlement.completed
    AIM->>AIM: Chạy lại, run cũ is_superseded
```

Suất `CANCELLED` không vào so sánh dự báo–thực tế (EC-AIM-018). Trước Phase 5, báo cáo sự kiện do MOD-02 cung cấp (SCR-EVT-013) — AIM không thay thế mà bổ sung khung báo cáo, so sánh dự báo và dữ liệu huấn luyện.

## WF-AIM-010 — Giám sát mô hình & chế độ dự phòng

```mermaid
flowchart TD
    A["Job giám sát hằng ngày"] --> B["Ghép predictions với actual_value đã quan sát"]
    B --> C{"Đủ 30 quan sát trong cửa sổ?"}
    C -- "Không" --> U["health_status UNKNOWN"]
    C -- "Có" --> D{"Kém baseline quá ngưỡng hoặc PSI quá ngưỡng?"}
    D -- "Không" --> OK["health_status OK"]
    D -- "Có" --> G["DEGRADED, ml.model.degraded, thông báo Analyst và Admin"]
    G --> H{"Super Admin chọn FALLBACK_ONLY?"}
    H -- "Có" --> I["serving_mode FALLBACK_ONLY, ml.model.serving_mode_changed"]
    H -- "Không" --> J["Giữ MODEL, Analyst huấn luyện lại hoặc rollback"]
    I --> K["Phục vụ bằng quy tắc, nhãn RULE_BASED_FALLBACK"]
```

Không tự rollback, không tự chuyển chế độ (BR-AIM-044, 045). Khi họ mô hình không có `PRODUCTION`, bị tắt hoặc `FALLBACK_ONLY` → quy tắc dự phòng; thiếu đầu vào → `NO_FORECAST` (EC-AIM-029).

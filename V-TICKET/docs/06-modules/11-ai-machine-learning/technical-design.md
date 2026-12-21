# Technical Design — MOD-11 AI & Machine Learning (AIM)

> **[Đã chốt]** = từ ADR Accepted / mindmap gốc; **[Đề xuất]** = cần review/ADR. Mindmap gốc (đánh số cũ, phân loại MVP/P1/P2) chỉ nêu "AI/ML hoãn sang P1/P2" và "Python + OR-Tools để đối chiếu" — kiến trúc ML dưới đây hoàn toàn là **đề xuất**.

## 1. Problem

Cần dự báo và phân tích từ dữ liệu giao dịch mà (1) không có lịch sử thật, (2) không được để ML ảnh hưởng tới đường găng bán vé (50.000 người dùng đồng thời là mục tiêu nghiên cứu), (3) không lộ PII cho Analyst, (4) mọi mô hình phải tái lập và thay thế/rollback được, (5) không tự động thay đổi giá/ghế.

## 2. Kiến trúc đề xuất

```mermaid
flowchart LR
    subgraph Monolith["Express Modular Monolith"]
        AIMAPI["Module ml: registry, approval, serving API"]
        OUTBOX["Outbox relay"]
    end
    subgraph Pipeline["Python offline pipeline (container riêng)"]
        EXT["extract"]
        CLN["clean"]
        FEA["features"]
        TRN["train / evaluate"]
        INF["batch inference"]
    end
    PG[("PostgreSQL: schema ml, view ml_src, sim read-only")]
    ST[("Artifact & dataset storage")]
    AIMAPI <--> PG
    Pipeline -->|"claim job / result / ingest qua /internal/ml"| AIMAPI
    EXT -->|"SELECT view bút danh"| PG
    Pipeline <--> ST
    AIMAPI --> OUTBOX
```

| Quyết định | Nội dung | Trạng thái |
|---|---|---|
| Tách runtime | Python chạy container riêng, **không** nằm trong process Express; giao tiếp qua `/internal/ml/*` + đọc DB chỉ qua view | [Đề xuất] |
| Một writer | Chỉ Express ghi bảng `ml.*` (pipeline gửi kết quả qua API) — giữ nguyên tắc module sở hữu dữ liệu | [Đề xuất] |
| Batch-first | Dự báo tính trước, serving chỉ đọc DB; riêng abandonment chấm điểm in-process bằng hệ số logistic (JSON) | [Đề xuất] |
| Registry | Bảng AIM thay MLflow (OD-AIM-3) | [Đề xuất] |
| Thư viện | pandas/polars, scikit-learn (HistGradientBoosting, IsolationForest, KMeans, LogisticRegression), joblib; LightGBM tùy chọn | [Đề xuất] |
| Modular monolith | Module `ml` theo ADR-001 | [Đã chốt] |
| Tách dữ liệu mô phỏng | Đọc `sim` read-only (INV-012, ADR-010) | [Đề xuất] ADR-010 |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| ML trong Express (TensorFlow.js/ONNX runtime) | Một ngôn ngữ | Hệ sinh thái DS yếu hơn Python; nặng process chính | Loại (trừ scoring logistic đơn giản) |
| Python service online (FastAPI) phục vụ real-time | Linh hoạt | Thêm service vận hành, latency vào đường găng | Hoãn — chưa cần cho Phase 5 |
| **Python batch offline + Express serving từ DB** | Cô lập tải, đơn giản, tái lập | Dự báo trễ tối đa 1 chu kỳ batch | **Chọn** |
| Feature store chuyên dụng (Feast) | Nhất quán online/offline | Quá nặng cho quy mô đồ án | Loại |

## 4. Data flow & lineage

1. `domain_events` → view `ml_src.v_events_pseudonymized` (HMAC user, bỏ PII) → RAW Parquet.
2. RAW → CLEANED (dedupe, lọc test) → FEATURES (as-of, spec hash).
3. FEATURES → train (seed) → artifact (SHA-256) → version.
4. Version PRODUCTION → batch inference → `predictions` (job_id, batch_no) → API serving.
Mỗi bước ghi id cha → truy vết ngược đầy đủ (BR-AIM-014).

## 5. Concurrency & transaction

- Claim job: `FOR UPDATE SKIP LOCKED` trên bảng job OPS, lease + heartbeat.
- Promote/rollback: một transaction + partial unique `PRODUCTION` + `version` (TC-AIM-041).
- Ingest: unique (`job_id`, `batch_no`, target, horizon) → `INSERT … ON CONFLICT DO NOTHING`.
- Serving không khóa; đọc dự báo còn hạn của version PRODUCTION.

## 6. Caching

- Policy (kill switch, ngưỡng) cache trong process ≤ 60 s.
- Hệ số logistic abandonment nạp vào bộ nhớ khi nhận `ml.model.promoted`.
- Gợi ý: không cache thêm ngoài DB (Redis chờ PoC-01/ADR-008).

## 7. Error handling & recovery

| Lỗi | Xử lý |
|---|---|
| Job pipeline chết | Lease hết → claim lại; kết quả idempotent theo `jobId` |
| Artifact sai checksum | Không nạp, giữ version cũ, cảnh báo (BR-AIM-021) |
| Dự báo sai rõ rệt | Rollback (BR-AIM-013) hoặc kill switch (BR-AIM-024) |
| Không có mô hình | API trả `reason`, UI hiển thị trạng thái rỗng có giải thích |

## 8. Security & privacy

- Bút danh HMAC-SHA256 với salt trong secret manager (không trong repo, không cho Analyst); xoay salt định kỳ (đề xuất 180 ngày) → EC-AIM-007.
- DB roles: `ml_analyst` (SELECT view + bảng ml), `ml_pipeline` (SELECT view + `sim`, không ghi ngoài API), không role nào đọc PII qua AIM.
- k-anonymity tối thiểu cho mọi báo cáo nhóm (BR-AIM-004).
- `/internal/ml/*` chỉ trong mạng nội bộ Docker + token service account ngắn hạn gắn `jobId`.
- Tuân thủ tinh thần Nghị định 13/2023/NĐ-CP: mục đích rõ ràng, consent cho cá nhân hóa, tối thiểu hóa, retention có hạn.
- Fairness: segment không dùng cho giá cá nhân (BR-AIM-025); abandonment không đổi thứ tự (BR-AIM-026).

## 9. Performance & scalability

| Hạng mục | Mục tiêu đề xuất (**chưa đo**) |
|---|---|
| API gợi ý p95 | ≤ 150 ms ở 200 RPS |
| API dự báo Organizer p95 | ≤ 300 ms |
| Batch nhu cầu (1.000 suất × 5 hạng × 60 ngày) | ≤ 10 phút |
| Huấn luyện GBM trên 10 triệu event mô phỏng | ≤ 60 phút (timeout) |
| Chấm điểm abandonment phòng 200.000 lượt (mục tiêu nghiên cứu) | ≤ 5 s mỗi phút, lấy mẫu nếu vượt |

AIM không nằm trên đường găng giữ ghế/thanh toán; batch chạy ngoài process API; khi tải mở bán cao có thể tạm dừng batch không khẩn cấp (gợi ý, segment) bằng lịch OPS.

## 10. Observability

| Metric | Cảnh báo |
|---|---|
| `ml_job_duration_seconds{type}`, `ml_job_failures_total` | Thất bại liên tiếp ≥ 3 |
| `ml_prediction_age_seconds{family}` | Dự báo nhu cầu cũ > 2 h khi có suất `ON_SALE` |
| `ml_forecast_error{family}` (so thực tế khi có) | WAPE vượt baseline 2 tuần liên tiếp → đề xuất rollback |
| `ml_alerts_open_total` | > 50 trong 15 phút |
| `ml_artifact_integrity_failures_total` | > 0 |
| Drift PSI của feature chính | PSI > 0.25 |

## 11. Patterns & SOLID

| Pattern | Dùng ở |
|---|---|
| Strategy | `Forecaster`, `AnomalyDetector`, `Recommender` theo thuật toán (baseline/cải tiến cùng interface `fit/predict`) |
| Template Method | Pipeline step: `load → validate → transform → write → report` |
| Registry | `ml_models`/`ml_model_versions` |
| Outbox | `ml.model.promoted` |
| Anti-corruption layer | View `ml_src` tách model nội bộ các module khỏi pipeline |

SOLID: SRP — tách extract/clean/feature/train/infer; OCP — thêm thuật toán bằng class mới đăng ký trong allowlist; LSP — baseline và mô hình cải tiến thay thế nhau trong evaluator; DIP — evaluator phụ thuộc interface `Model` chứ không phụ thuộc sklearn.


## 12. Bổ sung theo đặc tả v2 (Phase 5)

```mermaid
flowchart LR
    subgraph Monolith["Express Modular Monolith — module ml"]
        SCO["AnomalyScoringService (cron 5 phút)"]
        PRJ["AnalyticsProjection (consumer event)"]
        RPT["ReportScheduler + ReportWorker"]
        SRV["ServingFacade (MODEL hoặc FALLBACK)"]
        MON["ModelMonitoringJob (hằng ngày)"]
        APR["ApprovalResultConsumer"]
    end
    EVL[("domain_events")] -->|"chỉ đọc cửa sổ 15 phút"| SCO
    EVL -->|"outbox relay"| PRJ
    PRJ --> ADF[("analytics_daily_facts")]
    RPT --> ADF
    RPT -->|"ReportDataProvider"| MODS["MOD-04, 05, 08, 09, 10, 12"]
    RPT --> FS[("Lưu trữ file báo cáo")]
    SCO --> AA[("anomaly_alerts")]
    SCO -->|"outbox ml.anomaly.detected"| FAE["MOD-16 FAE"]
    ACC["MOD-01 engine phê duyệt"] -->|"identity.approval.*"| APR
    SRV --> PRED[("predictions")]
```

| Quyết định | Nội dung | Trạng thái |
|---|---|---|
| Chấm điểm bất thường in-process | Mô hình Isolation Forest do pipeline Python huấn luyện, xuất cây quyết định dạng JSON; `AnomalyScoringService` trong Express đọc `domain_events` (chỉ đọc), tính đặc trưng theo `user_id` nên không cần đảo bút danh; quy tắc nghiệp vụ (FEAT-AIM-020) là hàm thuần cấu hình bằng `ml.anomaly.*` | [Đề xuất] — thay ingest cảnh báo từ pipeline (WF-AIM-005 Deprecated (ADR-014)) |
| Read model phân tích | `analytics_daily_facts` cập nhật bởi consumer idempotent (`processed_events`); dựng lại bằng replay; không đọc bảng vận hành của module khác (BR-AIM-050) | [Đề xuất] — cần bổ sung domain-model |
| Khung báo cáo | `ReportScheduler` (job MOD-14) tạo run; `ReportWorker` claim `FOR UPDATE SKIP LOCKED`, gọi `ReportDataProvider` (port do module sở hữu dữ liệu triển khai — Dependency Inversion), ghi kết quả chuẩn hóa ra lưu trữ ngoài DB (OD-AIM-2) | [Đề xuất] |
| Renderer xuất file | CSV: stream thư viện chuẩn Node (UTF-8 BOM); XLSX: thư viện ghi dạng stream (ví dụ ExcelJS streaming writer); PDF: template HTML render bằng trình duyệt headless hoặc thư viện PDF thuần JS — chọn khi bắt đầu Phase 5 | [Đề xuất] — chưa chọn thư viện, chưa cài đặt |
| Phê duyệt | Promotion gọi engine MOD-01 qua service interface; kết quả nhận qua event (inbox); AIM không tự kiểm SoD nữa nhưng giữ CHECK DB làm lớp thứ hai | [Đề xuất] theo đặc tả v2 |
| Phục vụ & dự phòng | `ServingFacade` chọn nguồn: `PRODUCTION` còn hạn → mô hình; họ tắt/không có version/`FALLBACK_ONLY` → `FallbackRuleRegistry` (Strategy, mỗi họ một quy tắc thuần, có `ruleCode` + phiên bản); kết quả gắn `data_quality_flag = RULE_BASED_FALLBACK` | [Đề xuất] |
| Giám sát | Job hằng ngày ghép `predictions` với `actual_value` (điền từ read model), tính metric sống + PSI; chỉ đặt `health_status`, không tự rollback | [Đề xuất] |
| Tín hiệu sở thích ghế | API-AIM-028 in-process, đọc `predictions` họ `SEAT_PREFERENCE` (batch), test kiến trúc giới hạn importer là MOD-18/MOD-06 | [Đề xuất] |

### 12.1 Concurrency & idempotency bổ sung

| Tình huống | Cơ chế |
|---|---|
| Hai lần chấm điểm chồng nhau | Advisory lock theo tên job; partial unique `dedupe_key` + `ON CONFLICT DO UPDATE` |
| Event phê duyệt lặp | Inbox `processed_events` theo `event_id`; chuyển trạng thái có điều kiện `status = 'PENDING_APPROVAL' AND approval_request_id = :id` |
| Run lịch trùng kỳ | Partial unique `(definition_id, period_start, period_end)` |
| Xuất file lặp | Partial unique `(run_id, format, requested_by)` khi chưa kết thúc — trả export đang có |
| Projection nhận event trùng/đến muộn | Inbox + UPSERT cộng dồn theo `event_id` duy nhất; event muộn chỉ ảnh hưởng run sau (BR-AIM-047) |

### 12.2 Bảo mật bổ sung

- `subject_user_id` chỉ trả cho người có PERM-AIM-021/PERM-AIM-011; serializer theo role loại bỏ trường cho Analyst (test hợp đồng).
- Link tải file ký HMAC, TTL `report.export_link_ttl_minutes`, kiểm lại quyền khi tải; watermark người xuất trên XLSX/PDF; mỗi lần xuất/tải ghi `audit_logs` qua AuditService.
- Mẫu báo cáo không có cột PII; nhóm < `ml.min_group_size` bị gộp (BR-AIM-046).

### 12.3 Observability bổ sung

Metric đề xuất (chưa đo): thời gian một chu kỳ chấm điểm, số cảnh báo/chu kỳ theo loại, độ trễ projection (`now − max(event.occurred_at)` đã xử lý), thời gian chạy run/xuất theo mẫu và định dạng, số run `FAILED`, số họ ở `DEGRADED`/`FALLBACK_ONLY`. Dashboard kỹ thuật thuộc MOD-14.

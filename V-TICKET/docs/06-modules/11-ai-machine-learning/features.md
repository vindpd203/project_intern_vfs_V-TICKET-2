# Features — MOD-11 AI & Machine Learning (AIM)

> `FEAT-AIM-NNN` ↔ `FR-AIM-NNN` ([functional-requirements.md](../../04-requirements/functional-requirements.md)). Mọi feature: **⬜ Not Started (Planned)**.
> Mọi dự báo là **advisory**: hiển thị cho người có thẩm quyền quyết định; không module nào tự hành động dựa trên dự báo (BR-AIM-001).

> Đồng bộ đặc tả v2 ngày 20/12/2026 ([ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)): module là **MOD-11**, thuộc **Phase 5** ([docs/README.md §4](../../README.md)); AIM sở hữu thêm **khung báo cáo dùng chung** (§V.3 đặc tả) và bảng `anomaly_alerts` ([domain-model §2](../../08-system-design/domain-model.md)).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M11 (11.1–11.5) và §V.3 Dashboard & Reporting. Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Độ phủ |
|---|---|---|---|
| 11.1 | Dự báo nhu cầu mua vé | FEAT-AIM-005 | Đã có |
| 11.1 | Dự báo số lượng người truy cập | FEAT-AIM-014 | Mới |
| 11.1 | Dự báo số vé bán được | FEAT-AIM-005 (tách nhu cầu không ràng buộc và vé bán dự kiến bị chặn bởi ghế còn bán) | Mở rộng |
| 11.1 | Dự báo thời điểm bán hết | FEAT-AIM-007 | Đã có |
| 11.1 | Dự báo nhu cầu từng khu vực | FEAT-AIM-005 (thêm chiều khu vực theo sơ đồ MOD-03) | Mở rộng |
| 11.1 | Dự báo nhu cầu theo hạng vé | FEAT-AIM-005 | Đã có |
| 11.2 | Gợi ý sự kiện | FEAT-AIM-009 | Đã có |
| 11.2 | Gợi ý sự kiện tương tự | FEAT-AIM-009 (API-AIM-026, SCR-AIM-020) | Mở rộng |
| 11.2 | Gợi ý khu vực ngồi | FEAT-AIM-015 | Mới |
| 11.2 | Cá nhân hóa đề xuất ghế | FEAT-AIM-016 (tín hiệu sở thích cấp cho MOD-18 REC / MOD-06 SSA; gợi ý ghế cụ thể và giải thích vẫn ở MOD-18) | Mới |
| 11.2 | Học từ lịch sử lựa chọn của khách hàng | FEAT-AIM-016 | Mới |
| 11.3 | Dự báo doanh thu | FEAT-AIM-006 | Đã có |
| 11.3 | Dự báo tác động của khuyến mãi | FEAT-AIM-017 | Mới |
| 11.3 | Đánh giá hiệu quả giá vé | FEAT-AIM-018 | Mới |
| 11.3 | Dự báo tỷ lệ lấp đầy | FEAT-AIM-019 | Mới |
| 11.3 | Dự báo doanh thu từng khu vực | FEAT-AIM-006 (thêm chiều khu vực) | Mở rộng |
| 11.4 | Phát hiện hành vi mua vé bất thường | FEAT-AIM-008 (chấm điểm trong module `ml`, lưu `anomaly_alerts`) | Mở rộng |
| 11.4 | Phát hiện giữ ghế liên tục | FEAT-AIM-020 (bộ phát hiện `REPEATED_HOLD`) | Mới |
| 11.4 | Phát hiện giao dịch bất thường | FEAT-AIM-020 (bộ phát hiện `ABNORMAL_TRANSACTION`) | Mới |
| 11.4 | Phát hiện hành vi chuyển nhượng bất thường | FEAT-AIM-020 (bộ phát hiện `ABNORMAL_TRANSFER`) | Mới |
| 11.4 | Cảnh báo rủi ro cho bộ phận vận hành | FEAT-AIM-021 | Mới |
| 11.5 | Quản lý dataset | FEAT-AIM-001 | Đã có |
| 11.5 | Làm sạch dữ liệu | FEAT-AIM-002 | Đã có |
| 11.5 | Huấn luyện mô hình | FEAT-AIM-004 | Đã có |
| 11.5 | Quản lý phiên bản mô hình | FEAT-AIM-013 | Đã có |
| 11.5 | So sánh mô hình với phương pháp cơ sở | FEAT-AIM-012 | Đã có |
| 11.5 | Đánh giá độ chính xác | FEAT-AIM-012 | Đã có |
| 11.5 | Theo dõi sai số | FEAT-AIM-022 | Mới |
| 11.5 | Khôi phục mô hình trước đó | FEAT-AIM-013 (rollback) | Đã có |
| 11.5 | Sử dụng thuật toán theo quy tắc khi chưa đủ dữ liệu | FEAT-AIM-023 | Mới |
| V.3 | Dashboard tổng quan hệ thống | — (AIM chỉ cấp KPI nghiệp vụ toàn nền tảng trong FEAT-AIM-026) | Thuộc module khác → MOD-14 |
| V.3 | Dashboard ban tổ chức | FEAT-AIM-026 | Mới |
| V.3 | Dashboard từng sự kiện | — (báo cáo vận hành SCR-EVT-013; AIM bổ sung phân tích/tổng kết sau sự kiện trong FEAT-AIM-026) | Thuộc module khác → MOD-02 |
| V.3 | Dashboard doanh thu | FEAT-AIM-026 | Mới |
| V.3 | Dashboard hàng đợi | — (AIM cấp mẫu báo cáo định kỳ qua FEAT-AIM-024) | Thuộc module khác → MOD-05 |
| V.3 | Dashboard sơ đồ ghế | — (tồn kho ghế theo suất SCR-BKG-006; mẫu báo cáo qua FEAT-AIM-024) | Thuộc module khác → MOD-04 |
| V.3 | Dashboard check-in | — (mẫu báo cáo qua FEAT-AIM-024) | Thuộc module khác → MOD-09 |
| V.3 | Dashboard chuyển nhượng | — (mẫu báo cáo qua FEAT-AIM-024) | Thuộc module khác → MOD-09 |
| V.3 | Dashboard hoàn tiền | — (mẫu báo cáo qua FEAT-AIM-024) | Thuộc module khác → MOD-08 |
| V.3 | Dashboard sự cố | — (mẫu báo cáo qua FEAT-AIM-024) | Thuộc module khác → MOD-12 |
| V.3 | Báo cáo theo ngày, tuần, tháng | FEAT-AIM-024 | Mới |
| V.3 | Xuất CSV, Excel, PDF | FEAT-AIM-025 | Mới |

Tổng: 42 gạch đầu dòng — Đã có 12 · Mở rộng 5 · Mới 17 · Thuộc module khác 8. Căn cứ "thuộc module khác": [spec-v2-mapping §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả) — mỗi module giữ dashboard nghiệp vụ của mình, dashboard hệ thống/kỹ thuật thuộc MOD-14; AIM sở hữu khung báo cáo, xuất file và read model phân tích.

FEAT-AIM-010 (phân nhóm khách) và FEAT-AIM-011 (dự báo bỏ hàng đợi) **không có trong đặc tả v2** nhưng được giữ (không mâu thuẫn, phục vụ FEAT-AIM-024/026 và MOD-05); ưu tiên thấp nhất trong Phase 5.

## Tổng quan

| FEAT | Tên | Actor | API | SCR | Priority |
|---|---|---|---|---|---|
| FEAT-AIM-001 | Thu thập dữ liệu | Analyst, System | API-AIM-001, 002, 003, 009, 010 | SCR-AIM-001, 002 | Phase 5 — lõi |
| FEAT-AIM-002 | Làm sạch dữ liệu | Analyst, System | API-AIM-001, 003 | SCR-AIM-002 | Phase 5 — lõi |
| FEAT-AIM-003 | Feature Engineering | Analyst | API-AIM-004, 005 | SCR-AIM-003 | Phase 5 — lõi |
| FEAT-AIM-004 | Huấn luyện mô hình | Analyst, Pipeline | API-AIM-006, 009, 010 | SCR-AIM-004 | Phase 5 — lõi |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Organizer, Analyst | API-AIM-015, 016 | SCR-AIM-007 | Phase 5 — lõi |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Organizer, Accountant | API-AIM-015, 016 | SCR-AIM-007, 015 | Phase 5 — lõi |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Organizer, Operator | API-AIM-015, 016 | SCR-AIM-007 | Phase 5 — lõi |
| FEAT-AIM-008 | Phát hiện hành vi mua vé bất thường | Operator, Admin, System | API-AIM-017, 018 | SCR-AIM-008 | Phase 5 — lõi |
| FEAT-AIM-009 | Gợi ý sự kiện và sự kiện tương tự | Customer, Guest | API-AIM-015, 019, 020, 026 | SCR-AIM-011, 020 | Phase 5 — mở rộng |
| FEAT-AIM-010 | Phân nhóm khách hàng (ngoài đặc tả v2) | Analyst, Organizer | API-AIM-021 | SCR-AIM-009 | Phase 5 — mở rộng |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Operator, Organizer | API-AIM-022 | SCR-AIM-010 | Phase 5 — mở rộng |
| FEAT-AIM-012 | Đánh giá mô hình | Analyst | API-AIM-008, 011, 024 | SCR-AIM-005 | Phase 5 — lõi |
| FEAT-AIM-013 | Quản lý phiên bản mô hình | Analyst, Admin, Operator, Super Admin | API-AIM-007, 012, 014, 023 (API-AIM-013 Deprecated) | SCR-AIM-004, 012 (SCR-AIM-006 Deprecated) | Phase 5 — lõi |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Operator, Organizer, Analyst | API-AIM-015, 016, 025 | SCR-AIM-007, 016 | Phase 5 — mở rộng |
| FEAT-AIM-015 | Gợi ý khu vực ngồi | Customer, Guest | API-AIM-027 | SCR-AIM-021 | Phase 5 — mở rộng |
| FEAT-AIM-016 | Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế | Customer, System (consumer MOD-18, MOD-06) | API-AIM-015, 028 | SCR-AIM-021 | Phase 5 — mở rộng |
| FEAT-AIM-017 | Dự báo tác động khuyến mãi | Organizer, Analyst | API-AIM-029 | SCR-AIM-019 | Phase 5 — mở rộng |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Organizer, Analyst | API-AIM-030 | SCR-AIM-019 | Phase 5 — mở rộng |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Organizer, Operator | API-AIM-015, 016 | SCR-AIM-007 | Phase 5 — mở rộng |
| FEAT-AIM-020 | Bộ phát hiện bất thường nghiệp vụ (giữ ghế liên tục, giao dịch, chuyển nhượng) | System, Operator | API-AIM-017, 023 | SCR-AIM-008 | Phase 5 — lõi |
| FEAT-AIM-021 | Cảnh báo rủi ro cho bộ phận vận hành | Operator, Admin, Analyst (bút danh) | API-AIM-017, 018, 031, 032 | SCR-AIM-008 | Phase 5 — lõi |
| FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | Analyst, Admin, Operator | API-AIM-024, 033 | SCR-AIM-005, 018 | Phase 5 — lõi |
| FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu (rule-based fallback) | System, Super Admin, Analyst | API-AIM-023, 034 | SCR-AIM-012, 018 | Phase 5 — lõi |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Organizer, Accountant, Operator, Analyst, Admin | API-AIM-035..039, 046 | SCR-AIM-017 | Phase 5 — lõi |
| FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | Organizer, Accountant, Operator, Analyst, Admin | API-AIM-040, 041 | SCR-AIM-013..017 | Phase 5 — lõi |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Organizer, Accountant, Operator, Analyst | API-AIM-042..045 | SCR-AIM-013, 014, 015, 016 | Phase 5 — lõi |

---

## FEAT-AIM-001 — Thu thập dữ liệu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Thu thập dữ liệu (dataset RAW) |
| Mô tả | Pipeline trích xuất cửa sổ thời gian từ `domain_events` (qua view bút danh) hoặc từ `sim.runs`/`sim.run_events`, ghi file Parquet + bản ghi `ml_datasets` kind `RAW`, gắn nhãn nguồn `REAL`/`SYNTHETIC`/`MIXED` |
| Mục đích | Có dữ liệu huấn luyện tái lập được, không chứa PII, biết rõ nguồn gốc |
| Actor | ROLE-08 Analyst (yêu cầu); System (job hằng ngày); Pipeline Python |
| Điều kiện trước | Analyst có PERM-AIM-001; khoảng thời gian 1–365 ngày; với nguồn mô phỏng: run `COMPLETED` |
| Điều kiện sau | `ml_datasets` `READY` với `row_count`, `checksum_sha256`, `source_type`, `synthetic_ratio`, `sim_run_ids`, `salt_version`; hoặc `FAILED` có lý do |
| Input | `sourceType` (`EVENT_LOG`/`SIMULATION`), `from`, `to`, `eventTypes[]`, `organizationId?`, `simRunIds[]?` |
| Output | `datasetId`, `status`, báo cáo: số dòng theo event type, khoảng thời gian thực tế |
| Business Rules | BR-AIM-002, 003, 005, 006, 020, 028 |
| Main Flow | 1. Analyst gọi API-AIM-001 → bản ghi `BUILDING` + job `ml.dataset.build` (OPS) → 2. Pipeline claim job (API-AIM-009) → 3. Đọc view `ml_src.v_events_pseudonymized` (HMAC user_id, bỏ PII) → 4. Ghi Parquet, tính checksum → 5. Báo kết quả (API-AIM-010) → `READY` |
| Alternative Flow | A1 Job tự động hằng ngày (cửa sổ hôm qua). A2 Trigger từ `simulation.run.completed` khi kịch bản gắn cờ `export_to_ml` |
| Exception Flow | E1 Cửa sổ rỗng → `FAILED` `AIM_DATASET_EMPTY`. E2 Run mô phỏng chưa `COMPLETED` → 409 `AIM_SIM_RUN_NOT_COMPLETED`. E3 Pipeline mất lease → job claim lại, ghi đè file tạm, không tạo dataset thứ hai |
| Validation | `from < to`, ≤ 365 ngày; `eventTypes` thuộc danh mục event canonical; `organizationId` trong scope |
| Permissions | PERM-AIM-001, PERM-AIM-002, PERM-AIM-017 (pipeline) |
| Màn hình liên quan | SCR-AIM-001, SCR-AIM-002 |
| API dự kiến | API-AIM-001, 002, 003, 009, 010 |
| Dependencies | Shared kernel `domain_events`, MOD-19 TWN, MOD-14 OPS (job, lưu trữ), MOD-01 ACC (salt bút danh — secret do hệ thống giữ) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-001, AC-AIM-002, AC-AIM-027 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-002 — Làm sạch dữ liệu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Làm sạch dữ liệu (dataset CLEANED) |
| Mô tả | Từ dataset `RAW`: loại trùng theo `event_id` (event log at-least-once), loại event của tenant kiểm thử/lab, chuẩn hóa múi giờ UTC, kiểm tra schema theo `schema_version`, đánh dấu/loại outlier vô lý (giá âm, số vé > `order.max_tickets`), tạo báo cáo chất lượng |
| Mục đích | Mô hình không học từ dữ liệu trùng/hỏng |
| Actor | Analyst; Pipeline |
| Điều kiện trước | Dataset cha `READY`, kind `RAW` |
| Điều kiện sau | Dataset con kind `CLEANED`, `parent_dataset_id`, `quality_report` (jsonb) |
| Input | `parentDatasetId`, `cleaningProfile` (`default`/`strict`) |
| Output | `datasetId`, `qualityReport` {duplicatesRemoved, invalidRows, nullRates, schemaViolations} |
| Business Rules | BR-AIM-003, BR-AIM-005 |
| Main Flow | 1. API-AIM-001 (`kind=CLEANED`) → 2. Pipeline áp các bước cố định theo profile → 3. Ghi Parquet + báo cáo → `READY` |
| Alternative Flow | A1 `strict`: lỗi schema > 1% → `FAILED` thay vì loại dòng |
| Exception Flow | E1 Cha không `READY` → 409 `AIM_DATASET_NOT_READY`. E2 Sau làm sạch còn 0 dòng → `FAILED` `AIM_DATASET_EMPTY` |
| Validation | `cleaningProfile` enum |
| Permissions | PERM-AIM-001 |
| Màn hình liên quan | SCR-AIM-002 |
| API dự kiến | API-AIM-001, API-AIM-003 |
| Dependencies | MOD-14 OPS |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-003 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-003 — Feature Engineering

| Trường | Nội dung |
|---|---|
| Tên chức năng | Xây feature dataset |
| Mô tả | Áp `feature_spec` (định nghĩa trong repo pipeline, có version) lên dataset `CLEANED` → dataset `FEATURES`. Mọi feature tính **as-of** mốc dự báo (chỉ dùng dữ liệu trước mốc) |
| Mục đích | Feature nhất quán giữa huấn luyện và suy luận, không rò rỉ tương lai |
| Actor | Analyst |
| Điều kiện trước | Dataset `CLEANED` `READY`; spec tồn tại trong registry (API-AIM-005) |
| Điều kiện sau | Dataset `FEATURES` với `feature_spec_hash`, danh sách cột, thống kê phân phối |
| Input | `parentDatasetId`, `featureSpecId`, `featureSpecVersion`, `targetFamily` |
| Output | `datasetId`, `featureColumns[]`, `leakageCheck` (`PASSED`/`FAILED`) |
| Business Rules | BR-AIM-009, BR-AIM-014 |
| Main Flow | 1. Chọn spec → 2. API-AIM-004 → 3. Pipeline tính feature với cửa sổ trượt kết thúc tại `as_of` → 4. Kiểm tra leakage tự động (không cột nào có timestamp ≥ `as_of`) → `READY` |
| Alternative Flow | A1 Ví dụ feature nhu cầu: `hours_since_sales_open`, `sold_ratio_tier`, `holds_last_1h`, `queue_len_peak`, `price_vnd`, `day_of_week`, `days_to_show`, `venue_capacity`, `category` |
| Exception Flow | E1 Spec không tồn tại/không hợp lệ → 422 `AIM_FEATURE_SPEC_INVALID`. E2 Leakage check thất bại → `FAILED` `AIM_TEMPORAL_LEAKAGE` |
| Validation | `featureSpecVersion` semver; `targetFamily` thuộc 12 họ mô hình ([data-model §3](data-model.md)) |
| Permissions | PERM-AIM-003 |
| Màn hình liên quan | SCR-AIM-003 |
| API dự kiến | API-AIM-004, API-AIM-005 |
| Dependencies | MOD-02 EVT (metadata), MOD-07 PRC (giá lịch sử qua event `pricing.price.changed`) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-004 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-004 — Huấn luyện mô hình

| Trường | Nội dung |
|---|---|
| Tên chức năng | Huấn luyện mô hình (training run) |
| Mô tả | Analyst yêu cầu huấn luyện một họ mô hình trên dataset `FEATURES` với thuật toán + hyperparameter + seed; pipeline Python chạy offline, ghi artifact (joblib/JSON hệ số) có SHA-256, báo metric trên tập validation |
| Mục đích | Tạo phiên bản ứng viên có thể tái lập |
| Actor | Analyst; Pipeline |
| Điều kiện trước | Dataset `FEATURES` `READY`, `row_count ≥ ml.min_training_rows`, leakage `PASSED`; họ mô hình không bị kill switch |
| Điều kiện sau | `ml_model_versions` `TRAINED` (hoặc `FAILED`) với `dataset_id`, `algorithm`, `hyperparams`, `random_seed`, `code_git_sha`, `artifact_uri`, `artifact_sha256`, `metrics` |
| Input | `modelId`, `datasetId`, `algorithm`, `hyperparams`, `randomSeed` |
| Output | `versionId`, `status` |
| Business Rules | BR-AIM-014, 021, 022, 030, 024 |
| Main Flow | 1. API-AIM-006 → version `QUEUED` + job → 2. Pipeline claim (lease 10 phút, gia hạn heartbeat) → `TRAINING` → 3. Train với seed cố định → 4. Upload artifact, tính SHA-256 → 5. API-AIM-010 → `TRAINED` |
| Alternative Flow | A1 Analyst hủy khi `QUEUED` → `CANCELLED` |
| Exception Flow | E1 Dữ liệu không đủ → 422 `AIM_INSUFFICIENT_TRAINING_DATA`. E2 Quá 60 phút → `FAILED` `AIM_TRAINING_TIMEOUT`. E3 Worker chết → lease hết → job claim lại cùng `versionId` (không tạo version mới) |
| Validation | `algorithm` thuộc danh sách cho phép của họ mô hình; hyperparams theo JSON Schema của thuật toán; seed 0..2^31−1 |
| Permissions | PERM-AIM-004 |
| Màn hình liên quan | SCR-AIM-004 |
| API dự kiến | API-AIM-006, API-AIM-009, API-AIM-010 |
| Dependencies | MOD-14 OPS (job, lưu trữ, giới hạn tài nguyên container) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-005, AC-AIM-006 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-005 — Dự báo nhu cầu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo nhu cầu theo suất diễn × hạng vé / khu vực × ngày |
| Mô tả | Batch inference mỗi giờ cho suất diễn `ON_SALE`/`SCHEDULED`: số vé bán dự kiến mỗi ngày đến giờ diễn, quantile P10/P50/P90, bị chặn bởi số ghế còn bán được |
| Mục đích | BTC quyết định mở thêm suất, đổi đợt bán, phân bổ hạng vé — **do người quyết định** |
| Actor | Organizer (xem), Analyst (xem toàn cục), System (batch) |
| Điều kiện trước | Họ `DEMAND_FORECAST` có version `PRODUCTION` và không bị tắt |
| Điều kiện sau | `predictions` `family=DEMAND_FORECAST`, `expires_at = generated_at + 24h` |
| Input | `performanceId`, `tierId?`, `horizonDays` (≤ ngày diễn) |
| Output | `[{date, tierId, p10, p50, p90}]`, `modelVersionId`, `dataQualityFlag` (`OK`/`INSUFFICIENT_DATA`/`SYNTHETIC_ONLY`), `generatedAt` |
| Business Rules | BR-AIM-001, 008, 014, 015, 016, 007, 031, 032, 045 |
| Main Flow | 1. Job inference lấy suất diễn đang bán → 2. Tính feature as-of now → 3. Dự báo quantile → 4. Chặn `p_k ≤ remaining_sellable` → 5. Ingest (API-AIM-015) → 6. Organizer xem qua API-AIM-016 |
| Alternative Flow | A1 Cold start (ít hơn ngưỡng quan sát thật) → baseline đường cong bán mẫu + cờ `INSUFFICIENT_DATA` |
| Exception Flow | E1 Không có version `PRODUCTION`/bị tắt → API trả `predictions=[]`, `reason=MODEL_UNAVAILABLE`/`MODEL_DISABLED`. E2 Dự báo hết hạn → không hiển thị, ghi "Chưa có dự báo mới" |
| Validation | `horizonDays` 1..180; quantile đơn điệu P10 ≤ P50 ≤ P90 (sửa bằng sắp xếp nếu vi phạm, ghi metric) |
| Permissions | PERM-AIM-009, PERM-AIM-010 |
| Màn hình liên quan | SCR-AIM-007 |
| API dự kiến | API-AIM-015, API-AIM-016 |
| Dependencies | MOD-02 EVT, MOD-04 BKG (ghế còn bán qua event), MOD-07 PRC |
| Priority | Phase 5 — lõi |
| Mở rộng (đặc tả v2 — 11.1 "số vé bán được", "từng khu vực") | (1) Tách hai đại lượng: **nhu cầu không ràng buộc** `unconstrained{p10,p50,p90}` (có thể vượt sức chứa — phần vượt là nhu cầu bị từ chối, dùng cho quyết định mở thêm suất) và **vé bán dự kiến** `expectedSold{…}` = min(nhu cầu, ghế còn bán) cùng `cumulativeSoldAtShow{…}` (tổng vé bán dự kiến đến giờ diễn). Ghế còn bán tính theo 8 trạng thái ghế (BR-AIM-031). (2) Thêm chiều **khu vực** (`zoneId` = khu/section của phiên bản sơ đồ `PUBLISHED` MOD-03); dự báo theo khu được hòa giải (reconcile) để Σ khu = tổng hạng/suất (BR-AIM-032). Query API-AIM-016 `groupBy=tier\|zone`. Khi chưa đủ dữ liệu → fallback FEAT-AIM-023 |
| Acceptance Criteria | AC-AIM-007, 008, 025, 026, 031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-006 — Dự báo doanh thu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo doanh thu theo suất diễn/sự kiện |
| Mô tả | Doanh thu gộp dự kiến = Σ_tier (vé dự báo × giá hiện hành của hạng), quantile qua mô phỏng Monte Carlo từ phân phối nhu cầu; trừ tỷ lệ hoàn tiền lịch sử (nếu có dữ liệu) |
| Mục đích | BTC và Accountant lập kế hoạch tài chính |
| Actor | Organizer, Accountant (chỉ doanh thu), Analyst |
| Điều kiện trước | Có dự báo nhu cầu còn hạn; bảng giá hiện hành |
| Điều kiện sau | `predictions` `family=REVENUE_FORECAST` |
| Input | `eventId` hoặc `performanceId` |
| Output | `{p10Vnd, p50Vnd, p90Vnd, realizedVnd, priceTableVersion}` |
| Business Rules | BR-AIM-001, 014, 016, 031, 032 |
| Main Flow | 1. Sau batch nhu cầu → 2. Lấy mẫu 1.000 kịch bản nhu cầu từ quantile (nội suy) → 3. Nhân giá → 4. Lấy quantile doanh thu → 5. Ingest |
| Alternative Flow | A1 Giá thay đổi (`pricing.price.changed`) → đánh dấu dự báo cũ "dựa trên giá cũ" đến batch sau |
| Exception Flow | E1 Không có dự báo nhu cầu → không sinh doanh thu |
| Validation | Doanh thu là BIGINT VND ≥ 0, ≤ Σ(sức chứa còn lại × giá) + đã thực thu |
| Permissions | PERM-AIM-009 |
| Màn hình liên quan | SCR-AIM-007 |
| API dự kiến | API-AIM-015, API-AIM-016 |
| Dependencies | FEAT-AIM-005, MOD-07 PRC, MOD-08 PAY (doanh thu đã thực thu qua event) |
| Priority | Phase 5 — lõi |
| Mở rộng (đặc tả v2 — 11.3 "doanh thu từng khu vực") | Doanh thu dự kiến theo khu = Σ hạng trong khu (vé bán dự kiến theo khu × giá hiện hành của khu/hạng — MOD-07); Σ khu = tổng suất diễn (sai lệch chỉ do làm tròn VND). Accountant xem tại SCR-AIM-015 (Finance Portal), Organizer tại SCR-AIM-007 |
| Acceptance Criteria | AC-AIM-009, AC-AIM-026, AC-AIM-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-007 — Dự báo thời điểm bán hết

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo thời điểm bán hết (sell-out time) |
| Mô tả | Từ đường cong bán tích lũy dự báo: xác suất bán hết trước giờ diễn và quantile thời điểm bán hết theo hạng vé |
| Mục đích | BTC/Operator chuẩn bị hàng đợi, nhân sự, mở thêm suất |
| Actor | Organizer, Operator |
| Điều kiện trước | Có dự báo nhu cầu còn hạn |
| Điều kiện sau | `predictions` `family=SELLOUT_TIME` |
| Input | `performanceId` |
| Output | `{tierId, probSellOutBeforeShow, soldOutAtP10, soldOutAtP50, soldOutAtP90 \| null, alreadySoldOut}` |
| Business Rules | BR-AIM-001, 016 |
| Main Flow | Với mỗi mẫu Monte Carlo: cộng dồn nhu cầu theo ngày, tìm ngày đầu tiên ≥ ghế còn lại → phân phối thời điểm; tỷ lệ mẫu có bán hết = xác suất |
| Alternative Flow | A1 Đã bán hết (không còn ghế `AVAILABLE`) → `alreadySoldOut=true`, xác suất 1 |
| Exception Flow | E1 Xác suất < 10% → quantile thời điểm trả `null` ("Khó bán hết trước giờ diễn") |
| Validation | Thời điểm ≤ giờ diễn |
| Permissions | PERM-AIM-009, PERM-AIM-010 |
| Màn hình liên quan | SCR-AIM-007 |
| API dự kiến | API-AIM-015, API-AIM-016 |
| Dependencies | FEAT-AIM-005, MOD-04 BKG |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-010 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-008 — Phát hiện bất thường

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phát hiện hành vi mua vé bất thường (mô hình đa chiều) |
| Mô tả | Mỗi 5 phút trong đợt mở bán, chấm điểm từng thực thể bút danh (người dùng, thiết bị) theo cửa sổ 15 phút: tần suất hold, tỷ lệ release/expire, số ghế khác nhau chạm vào, tỷ lệ thanh toán lỗi, tốc độ re-join hàng đợi. Điểm vượt ngưỡng → cảnh báo cho Operator |
| Mục đích | Phát hiện bot/giữ ghế ác ý/lỗi thanh toán hàng loạt sớm |
| Actor | Operator (xử lý), Admin (xem), System |
| Điều kiện trước | Họ `ANOMALY_DETECTION` `PRODUCTION` |
| Điều kiện sau | Bản ghi `anomaly_alerts` loại `ABNORMAL_PURCHASE` trạng thái `OPEN` (xử lý theo FEAT-AIM-021); WebSocket `ml.anomaly_detected`; domain event `ml.anomaly.detected`. Cột `predictions.is_alert`/`alert_status` của bản trước: **Deprecated (ADR-014) → `anomaly_alerts`** |
| Input | Cửa sổ event 15 phút |
| Output | `{alertId, entityPseudoId, score, topFeatures[], windowStart, windowEnd}` |
| Business Rules | BR-AIM-001, 019, 002, 041, 043 |
| Main Flow | 1. Job trích feature cửa sổ → 2. Isolation Forest score → 3. Ngưỡng theo percentile đã hiệu chỉnh → 4. Gộp cảnh báo cùng thực thể trong 30 phút → 5. Ingest + push |
| Alternative Flow | A1 Đỉnh hợp lệ khi mở bán (mọi người cùng tăng) → feature chuẩn hóa theo mặt bằng chung của cửa sổ để giảm báo động giả |
| Exception Flow | E1 Quá `ml.max_alerts_per_window` (50) → gộp thành cảnh báo hệ thống "Bất thường diện rộng" |
| Validation | `score` 0..1 |
| Permissions | PERM-AIM-010, PERM-AIM-011 |
| Màn hình liên quan | SCR-AIM-008 |
| API dự kiến | API-AIM-017, API-AIM-018 (API-AIM-015 không còn nhận cảnh báo — xem phần mở rộng) |
| Dependencies | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY (events), MOD-14 OPS |
| Priority | Phase 5 — lõi |
| Mở rộng (đặc tả v2 — 11.4 "hành vi mua vé bất thường") | Chấm điểm chuyển vào module `ml` của Express (`AnomalyScoringService`), chạy mỗi 5 phút trên cửa sổ trượt 15 phút đọc `domain_events` (chỉ đọc); mô hình Isolation Forest do pipeline huấn luyện trên dữ liệu bút danh và xuất dạng JSON (cây) để chấm điểm trong process, giống cách FEAT-AIM-011 dùng hệ số logistic. Nhờ vậy cảnh báo mang `subject_user_id` thật cho Operator mà Analyst vẫn chỉ thấy bút danh (BR-AIM-043). Pipeline Python chỉ còn dùng cho huấn luyện và backtest. Loại cảnh báo: `ABNORMAL_PURCHASE`; các loại khác ở FEAT-AIM-020 |
| Acceptance Criteria | AC-AIM-011, AC-AIM-012, AC-AIM-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-009 — Gợi ý sự kiện

| Trường | Nội dung |
|---|---|
| Tên chức năng | Gợi ý sự kiện và sự kiện tương tự cho khách hàng |
| Mô tả | Top-N sự kiện `PUBLISHED` còn vé: cá nhân hóa (khách có consent) bằng hybrid item-item + nội dung; không cá nhân hóa (Guest / không consent) theo độ phổ biến theo thể loại/khu vực |
| Mục đích | Tăng khám phá sự kiện phù hợp |
| Actor | Customer, Guest |
| Điều kiện trước | Họ `EVENT_RECOMMENDATION` `PRODUCTION`, không bị tắt, không vi phạm BR-AIM-007 |
| Điều kiện sau | Không đổi dữ liệu vận hành; log phục vụ (tổng hợp) |
| Input | `limit` (≤ 20), `city?` |
| Output | `[{eventId, title, startAt, reasonCode}]`, `personalized` (bool) |
| Business Rules | BR-AIM-007, 017, 018, 015, 033 |
| Main Flow | 1. Batch hằng ngày ghi gợi ý theo `user_pseudo_id` → 2. Khi phục vụ: tính HMAC(user_id, salt hiện hành) → tra `predictions` → 3. Lọc thời gian thực: sự kiện còn `PUBLISHED`, chưa qua, còn ghế → 4. Bù bằng danh sách phổ biến nếu thiếu |
| Alternative Flow | A1 Không consent → danh sách phổ biến, `personalized=false` |
| Exception Flow | E1 Không có dự báo (salt mới xoay, khách mới) → phổ biến |
| Validation | `limit` 1..20 |
| Permissions | PERM-AIM-012, PERM-AIM-013 |
| Màn hình liên quan | SCR-AIM-011, SCR-AIM-020 |
| API dự kiến | API-AIM-015, API-AIM-019, API-AIM-020, API-AIM-026 |
| Dependencies | MOD-01 ACC (consent), MOD-02 EVT, MOD-04 BKG (còn ghế) |
| Priority | Phase 5 — mở rộng |
| Mở rộng (đặc tả v2 — 11.2 "sự kiện tương tự") | Trên trang chi tiết sự kiện (SCR-EVT-002) hiển thị khối "Sự kiện tương tự" (SCR-AIM-020) qua API-AIM-026: top-N (≤ 10) sự kiện còn mua được có độ tương tự item-item (đồng mua/đồng giữ ghế) kết hợp nội dung (thể loại, thành phố, ban tổ chức, khoảng giá) — tính batch hằng ngày, lưu `predictions` `family=EVENT_RECOMMENDATION`, `target_type=EVENT`. Không cần đăng nhập, không dùng dữ liệu cá nhân (BR-AIM-033). Học từ lịch sử lựa chọn của khách (11.2) cho gợi ý sự kiện đã có trong mô hình hybrid; phần học sở thích chỗ ngồi ở FEAT-AIM-016 |
| Acceptance Criteria | AC-AIM-013, 014, 015, 033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-010 — Phân nhóm khách hàng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phân nhóm khách hàng (segmentation) |
| Mô tả | k-means trên đặc trưng RFM (recency, frequency, monetary) + hành vi (tỷ lệ mua nhóm, khung giá ưa thích, tỷ lệ bỏ hàng đợi); báo cáo chỉ ở mức tổng hợp từng nhóm |
| Mục đích | Phân tích marketing, thiết kế đợt mở bán; **không** dùng cho định giá cá nhân hay quyền truy cập |
| Actor | Analyst, Organizer (tổng hợp khách của tổ chức) |
| Điều kiện trước | Họ `CUSTOMER_SEGMENTATION` `PRODUCTION` |
| Điều kiện sau | `predictions` `family=CUSTOMER_SEGMENTATION` (gán nhóm theo `user_pseudo_id`) + tóm tắt nhóm |
| Input | `organizationId?`, `asOf` |
| Output | `[{segmentId, label, size, medianRecencyDays, medianOrders, medianSpendVnd, groupRatio}]` |
| Business Rules | BR-AIM-004, 025, 028, 002 |
| Main Flow | 1. Batch tuần → 2. Chuẩn hóa feature (log + z-score) → 3. Gán nhóm theo centroid của version PRODUCTION → 4. Tổng hợp, ẩn nhóm < k |
| Alternative Flow | A1 Organizer: chỉ khách có giao dịch với tổ chức |
| Exception Flow | E1 Nhóm < 10 người → gộp vào "Khác" |
| Validation | `asOf` ≤ hôm nay |
| Permissions | PERM-AIM-014 |
| Màn hình liên quan | SCR-AIM-009 |
| API dự kiến | API-AIM-021 |
| Dependencies | MOD-04 BKG, MOD-08 PAY, MOD-05 WRM (events) |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-016, AC-AIM-017 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-011 — Dự báo bỏ hàng đợi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo bỏ hàng đợi (queue abandonment) |
| Mô tả | Logistic regression ước lượng xác suất một lượt `WAITING` chuyển `ABANDONED` trong 10 phút tới; tổng hợp theo phòng chờ: số lượt dự kiến bỏ, thời gian chờ ước tính đã hiệu chỉnh |
| Mục đích | Operator/Organizer điều chỉnh tốc độ admit, thông điệp chờ; hỗ trợ ước lượng tải |
| Actor | Operator, Organizer |
| Điều kiện trước | Họ `QUEUE_ABANDONMENT` `PRODUCTION`; phòng chờ mở |
| Điều kiện sau | Không đổi hàng đợi; dự báo tổng hợp lưu `predictions` (`target_type=QUEUE_ROOM`) mỗi phút |
| Input | `roomId` |
| Output | `{waitingCount, expectedAbandon10m, p10, p90, calibratedEtaMinutes, modelVersionId}` |
| Business Rules | BR-AIM-026, 001 |
| Main Flow | 1. Express đọc hệ số mô hình (JSON) của version PRODUCTION khi `ml.model.promoted` → 2. Mỗi phút tính p_i cho các lượt WAITING (feature: vị trí, thời gian đã chờ, tốc độ tiến, thiết bị, độ hot sự kiện) → 3. Σp_i, khoảng qua Poisson-binomial xấp xỉ chuẩn → 4. Lưu tổng hợp |
| Alternative Flow | A1 Không có mô hình → trả `reason=MODEL_UNAVAILABLE` |
| Exception Flow | E1 Phòng > 200.000 lượt (mục tiêu nghiên cứu khi mở bán) → lấy mẫu 10% và nhân tỷ lệ, ghi cờ `SAMPLED` |
| Validation | `roomId` tồn tại và trong scope |
| Permissions | PERM-AIM-010, PERM-AIM-009 |
| Màn hình liên quan | SCR-AIM-010 |
| API dự kiến | API-AIM-022 |
| Dependencies | MOD-05 WRM (đọc queue state qua service interface), MOD-16 FAE (ràng buộc công bằng) |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-018 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-012 — Đánh giá mô hình

| Trường | Nội dung |
|---|---|
| Tên chức năng | Đánh giá mô hình (evaluation & backtest) |
| Mô tả | Chạy đánh giá trên holdout theo thời gian + backtest rolling-origin; so sánh với baseline của họ trên **cùng** dữ liệu; báo metric chính + guardrail; phân tách kết quả theo nguồn dữ liệu (REAL vs SYNTHETIC) |
| Mục đích | Chỉ promote mô hình thực sự tốt hơn baseline |
| Actor | Analyst |
| Điều kiện trước | Version `TRAINED`; dataset đánh giá `READY`, khoảng thời gian **sau** dữ liệu huấn luyện |
| Điều kiện sau | Version `EVALUATED` với `evaluation_report` (jsonb) |
| Input | `versionId`, `evaluationDatasetId`, `folds` (1..12) |
| Output | `{primaryMetric, value, baselineValue, improvementPct, guardrails[], bySource{REAL, SYNTHETIC}, leakageCheck}` |
| Business Rules | BR-AIM-009, BR-AIM-010 |
| Main Flow | 1. API-AIM-011 → job → 2. Pipeline nạp artifact (kiểm SHA-256), chạy baseline và mô hình trên từng fold → 3. Báo cáo → `EVALUATED` |
| Alternative Flow | A1 Chưa có dữ liệu REAL → `bySource.REAL = null`, báo cáo ghi "Chỉ đánh giá trên dữ liệu mô phỏng" |
| Exception Flow | E1 Khoảng đánh giá chồng huấn luyện → 422 `AIM_TEMPORAL_LEAKAGE`. E2 Checksum artifact sai → `FAILED` `AIM_ARTIFACT_INTEGRITY` |
| Validation | `folds` 1..12; dataset cùng `targetFamily`, cùng `feature_spec_hash` |
| Permissions | PERM-AIM-005 |
| Màn hình liên quan | SCR-AIM-005 |
| API dự kiến | API-AIM-008, API-AIM-011, API-AIM-024 (theo dõi dự báo đang phục vụ so với thực tế) |
| Dependencies | FEAT-AIM-003, FEAT-AIM-004 |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-019, AC-AIM-020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-013 — Quản lý phiên bản mô hình

| Trường | Nội dung |
|---|---|
| Tên chức năng | Registry, promotion có phê duyệt, rollback, kill switch |
| Mô tả | Mỗi họ mô hình (`ml_models`) có nhiều version; Analyst đề xuất promote version `EVALUATED`; Admin (khác người huấn luyện/đề xuất) duyệt → `PRODUCTION`, version cũ `ARCHIVED`, phát `ml.model.promoted`; rollback về version từng `PRODUCTION`; Super Admin tắt/bật họ mô hình |
| Mục đích | Kiểm soát thay đổi mô hình như thay đổi phần mềm |
| Actor | Analyst, Admin, Operator (rollback khẩn cấp), Super Admin |
| Điều kiện trước | Promote: version `EVALUATED`, vượt baseline, leakage `PASSED`, BR-AIM-007 thỏa |
| Điều kiện sau | Đúng một version `PRODUCTION`/họ; outbox `ml.model.promoted` (`reason=PROMOTION`/`ROLLBACK`) |
| Input | Request: `versionId`, `justification`. Decision: `decision`, `note`. Rollback: `targetVersionId`, `reason`. Policy: `familyEnabled`, retention |
| Output | Trạng thái version, `promotedAt` |
| Business Rules | BR-AIM-010, 011, 012, 013, 024, 027, 007 |
| Main Flow | 1. API-AIM-012 → `PENDING_APPROVAL` → 2. Admin xem model card + báo cáo → API-AIM-013 approve → 3. Một transaction: version cũ `ARCHIVED`, version mới `PRODUCTION`, outbox → 4. Consumer nạp version mới |
| Alternative Flow | A1 Reject → `REJECTED` có lý do. A2 Rollback (API-AIM-014) → version đích `PRODUCTION` không cần duyệt lại. A3 Kill switch (API-AIM-023) → serving trả fallback |
| Exception Flow | E1 SoD → 403 `AIM_SOD_VIOLATION`. E2 Không vượt baseline → 422 `AIM_BASELINE_NOT_BEATEN`. E3 Hai lệnh duyệt đồng thời → một thắng, còn lại 409 `AIM_VERSION_CONFLICT` |
| Validation | `justification`/`note`/`reason` ≥ 20 ký tự |
| Permissions | PERM-AIM-006, 007, 008, 015, 016 |
| Màn hình liên quan | SCR-AIM-004, SCR-AIM-012; SCR-AIM-006 Deprecated (ADR-014) → hộp duyệt của engine phê duyệt MOD-01 |
| API dự kiến | API-AIM-007, 012, 014, 023; API-AIM-013 Deprecated (ADR-014) → API quyết định của engine phê duyệt MOD-01 |
| Dependencies | MOD-01 ACC (engine phê duyệt), MOD-14 OPS (outbox relay), consumer: MOD-07, MOD-05, MOD-02 dashboard |
| Priority | Phase 5 — lõi |
| Mở rộng (đặc tả v2 — §V.4 Approval Workflow, [spec-v2-mapping §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)) | Đề xuất promote (API-AIM-012) tạo **approval request** ở engine phê duyệt chung của MOD-01 (`subject_type=ML_MODEL_VERSION`, `subject_id=versionId`, chính sách yêu cầu người duyệt có PERM-AIM-007 và loại trừ `created_by`, `requested_by`); version giữ `PENDING_APPROVAL` và lưu `approval_request_id`. AIM tiêu thụ `identity.approval.approved` → transaction hoán đổi `PRODUCTION` + outbox `ml.model.promoted`; `identity.approval.rejected` → `REJECTED` kèm lý do từ engine. CHECK SoD trong DB của AIM giữ làm lớp phòng thủ thứ hai (BR-AIM-011). Rollback và kill switch không cần phê duyệt (giữ nguyên) |
| Acceptance Criteria | AC-AIM-021, 022, 023, 024, 025, 052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-014 — Dự báo lưu lượng truy cập khi mở bán

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo số lượng người truy cập (11.1) |
| Mô tả | Cho mỗi đợt mở bán của suất diễn: dự báo tổng lượt vào phòng chờ trong 60 phút đầu, đỉnh lượt đến/phút và số người truy cập duy nhất theo ngày đến khi mở bán, dạng P10/P50/P90. Tín hiệu chỉ ở mức **tổng hợp**: số `queue.entry.joined` của các đợt trước, số người đăng ký bốc thăm (MOD-16, qua `access.draw.completed`), bộ đếm truy cập trang sự kiện theo phút do MOD-14 cung cấp, sức chứa, khoảng giá, thể loại, số ngày từ khi công bố |
| Mục đích | Operator chuẩn bị tốc độ admit (MOD-05) và tài nguyên hạ tầng (MOD-14); Organizer ước lượng độ "nóng" của sự kiện — quyết định vẫn do người (BR-AIM-001) |
| Actor | ROLE-07 Operator, ROLE-03 Organizer (sự kiện của tổ chức), ROLE-08 Analyst, System |
| Điều kiện trước | Suất diễn `SCHEDULED`/`ON_SALE` có thời điểm mở bán đã cấu hình (MOD-02); họ `TRAFFIC_FORECAST` có version `PRODUCTION` hoặc dùng fallback (FEAT-AIM-023) |
| Điều kiện sau | `predictions` `family=TRAFFIC_FORECAST`, `target_type=PERFORMANCE`, `horizon_start` = thời điểm mở bán |
| Input | `performanceId` (hoặc danh sách đợt mở bán sắp tới cho Operator) |
| Output | `{salesOpenAt, firstHourArrivals{p10,p50,p90}, peakArrivalsPerMinute{p10,p50,p90}, uniqueVisitorsByDay[{date,p10,p50,p90}], signalsUsed[], dataQualityFlag, modelVersionId, generatedAt}` |
| Business Rules | BR-AIM-001, 015, 016, 045, 052 |
| Main Flow | 1. Batch hằng ngày và lần cuối 2 giờ trước giờ mở bán → 2. Tính feature as-of → 3. Dự báo quantile → 4. Ingest (API-AIM-015) → 5. Operator xem danh sách đợt mở bán sắp tới (API-AIM-025, SCR-AIM-016); Organizer xem thẻ "Lưu lượng" (API-AIM-016, SCR-AIM-007) |
| Alternative Flow | A1 Sự kiện có bốc thăm (MOD-16): số đăng ký là tín hiệu chính. A2 Chưa có dữ liệu lịch sử → fallback theo hệ số truy cập/sức chứa theo thể loại, cờ `RULE_BASED_FALLBACK` |
| Exception Flow | E1 Đợt mở bán bị dời (`catalog.performance.postponed`) → dự báo hết hạn ngay, tính lại ở batch kế. E2 MOD-14 chưa cung cấp bộ đếm truy cập → chỉ dự báo lượt vào phòng chờ; `signalsUsed` không có `PAGE_VIEWS` |
| Validation | Quantile đơn điệu, ≥ 0; `peakArrivalsPerMinute.p90 ≤ firstHourArrivals.p90` |
| Permissions | PERM-AIM-009 (Organizer), PERM-AIM-010 (Operator, Analyst) |
| Màn hình liên quan | SCR-AIM-007, SCR-AIM-016 |
| API dự kiến | API-AIM-015, API-AIM-016, API-AIM-025 |
| Dependencies | MOD-02 EVT (lịch mở bán), MOD-05 WRM (`queue.entry.*`), MOD-16 FAE (`access.draw.completed`), MOD-14 OPS (bộ đếm truy cập tổng hợp, job) |
| Ghi chú quy mô | 200.000 người truy cập khi mở bán là **mục tiêu nghiên cứu**, chưa đo; dự báo không thay cho kiểm thử tải của MOD-13 |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-015 — Gợi ý khu vực ngồi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Gợi ý khu vực ngồi (11.2) |
| Mô tả | Trên màn hình chọn ghế (SCR-BKG-001), xếp hạng tối đa 3 khu vực (khu/section của phiên bản sơ đồ `PUBLISHED` — MOD-03) phù hợp với khách cho số vé muốn mua. Điểm khu kết hợp: tín hiệu sở thích của khách (FEAT-AIM-016, chỉ khi có consent), số ghế `AVAILABLE` theo khu và khả năng còn khối ghế liền kề cho N vé (snapshot tồn kho của MOD-04, hàm đếm khối liền kề của MOD-17), khoảng giá của khu (MOD-07), tỷ lệ ghế có tầm nhìn hạn chế (`map_seats.view_restriction`). **Ranh giới:** AIM gợi ý *khu vực*; gợi ý *ghế cụ thể* kèm giải thích thuộc MOD-18 REC (WF09), phân bổ tự động thuộc MOD-06 SSA |
| Mục đích | Rút ngắn thời gian tìm ghế khi sơ đồ lớn (mục tiêu nghiên cứu 50.000 ghế/sự kiện) |
| Actor | ROLE-02 Customer, ROLE-01 Guest |
| Điều kiện trước | Suất diễn `ON_SALE`; khách mở SCR-BKG-001 |
| Điều kiện sau | Không tạo hold, không đổi dữ liệu vận hành (BR-AIM-035) |
| Input | `performanceId`, `quantity` (1..6), `priceMaxVnd?` |
| Output | `{items: [{zoneId, zoneName, availableSeats, hasContiguousBlock, priceFromVnd, priceToVnd, viewRestrictionShare, score, reasonCode}], personalized, reason?, inventoryAsOf}` |
| Business Rules | BR-AIM-017, 034, 035, 045 |
| Main Flow | 1. Khách mở trang chọn ghế, nhập số vé → 2. API-AIM-027 → 3. Kiểm consent (MOD-01) → 4. Lấy snapshot tồn kho theo khu + giá → 5. Chấm điểm, loại khu không đủ ghế → 6. Trả top 3 với `reasonCode` (ví dụ `NEAR_STAGE_LIKE_BEFORE`, `CONTIGUOUS_BLOCK_AVAILABLE`, `WITHIN_BUDGET`) → 7. Khách bấm khu → sơ đồ phóng tới khu đó |
| Alternative Flow | A1 Guest/không consent → xếp hạng theo độ phổ biến (tốc độ bán 24 giờ) × còn ghế × phù hợp ngân sách, `personalized=false`. A2 Khách chọn "Gợi ý ghế cụ thể" → chuyển sang luồng MOD-18 (WF09) |
| Exception Flow | E1 Không khu nào đủ ghế cho `quantity` → `items=[]`, `reason=NO_ZONE_AVAILABLE`. E2 Snapshot tồn kho không khả dụng → ẩn khối gợi ý, không chặn chọn ghế |
| Validation | `quantity` 1..6 (giới hạn 6 vé/đơn là chính sách mặc định); `priceMaxVnd` ≥ 0 |
| Permissions | PERM-AIM-018 |
| Màn hình liên quan | SCR-AIM-021 |
| API dự kiến | API-AIM-027 |
| Dependencies | MOD-03 MAP (khu, thuộc tính ghế), MOD-04 BKG (snapshot tồn kho — chỉ đọc), MOD-07 PRC (giá), MOD-17 FRG (đếm khối liền kề), MOD-18 REC (chuyển tiếp), MOD-01 ACC (consent) |
| Liên module | WF09 (WF-GEN-009) — [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md) |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-016 — Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Cá nhân hóa đề xuất ghế; học từ lịch sử lựa chọn của khách hàng (11.2) |
| Mô tả | Từ lịch sử (chỉ khách có consent, dữ liệu bút danh): ghế đã mua (khu, độ sâu hàng tương đối, độ lệch tâm, sát lối đi, khoảng giá tương đối, số vé/đơn), ghế chọn tay hay chấp nhận đề xuất (`booking.hold.created` có `allocationRequestId`/`optionId`), đề xuất bị bỏ qua. Batch hằng ngày tính **vector trọng số sở thích** + độ tin cậy cho mỗi `user_pseudo_id`; huấn luyện lại hằng tuần. Cung cấp cho MOD-18 REC và MOD-06 SSA qua interface API-AIM-028 dưới dạng **prior** trọng số — REC kết hợp với sở thích khai báo (`recommendation_profiles` do REC sở hữu) và giải thích; AIM không ghi bảng của REC/SSA |
| Mục đích | Đề xuất ghế hợp thói quen của khách mà không bắt khách khai báo lại mỗi lần |
| Actor | ROLE-02 Customer (hưởng lợi), System; consumer MOD-18, MOD-06 |
| Điều kiện trước | Consent cá nhân hóa (MOD-01); ≥ `ml.seat_pref_min_orders` đơn `PAID` có ghế; họ `SEAT_PREFERENCE` `PRODUCTION` |
| Điều kiện sau | `predictions` `family=SEAT_PREFERENCE`, `target_type=USER_PSEUDO`, TTL theo `ml.prediction_ttl_hours.SEAT_PREFERENCE` |
| Input | Interface: `userId`, `performanceId` |
| Output | `{weights: {stageDistance, centerOffset, aisle, rowDepth, priceBand, viewRestrictionTolerance}, preferredZoneTypes[], groupSizeTypical, confidence, basedOnOrders, modelVersionId, dataQualityFlag}` hoặc `null` |
| Business Rules | BR-AIM-017, 034, 036, 045 |
| Main Flow | 1. Batch: trích lịch sử bút danh → 2. Ước lượng trọng số (baseline tần suất có trọng số thời gian; cải tiến conditional logit — [algorithms.md A9](algorithms.md)) → 3. Ingest → 4. REC/SSA gọi API-AIM-028 khi khách yêu cầu đề xuất ghế → 5. AIM tính bút danh, đọc dự báo còn hạn, trả tín hiệu |
| Alternative Flow | A1 Chưa đủ đơn → `null`; REC dùng trọng số mặc định (fallback quy tắc FEAT-AIM-023). A2 Rút consent → `null` trong ≤ 60 s; dự báo của bút danh bị xóa ở batch kế |
| Exception Flow | E1 `identity.user.deleted` → xóa dự báo của bút danh. E2 Họ bị tắt → `null` + `reason=MODEL_DISABLED` |
| Validation | Σ\|w\| = 1; `confidence` 0..1 |
| Permissions | Interface nội bộ, không cấp cho role; chỉ MOD-18 và MOD-06 được phụ thuộc (dependency rule, kiểm bằng test kiến trúc) |
| Màn hình liên quan | Gián tiếp: SCR-AIM-021 và màn hình đề xuất ghế của MOD-18 |
| API dự kiến | API-AIM-015 (ingest), API-AIM-028 |
| Dependencies | MOD-04 BKG, MOD-06 SSA (log đề xuất), MOD-03 MAP (thuộc tính ghế), MOD-18 REC, MOD-01 ACC |
| Liên module | WF09 (WF-GEN-009) — [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md) |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-017 — Dự báo tác động khuyến mãi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo tác động của khuyến mãi (11.3) |
| Mô tả | What-if cho chương trình khuyến mãi nháp hoặc đang chạy (cấu hình ở MOD-02 — `promotions`, `vouchers`; áp dụng ở MOD-07): dự báo số lượt dùng, vé tăng thêm (incremental), chi phí giảm giá, thay đổi doanh thu ròng, thời điểm cạn ngân sách/giới hạn lượt và tỷ lệ "ăn mòn" (người vẫn mua dù không có khuyến mãi). Tối đa 15 chương trình mỗi lần (mục tiêu cấu hình 15 chương trình/sự kiện của đặc tả v2). Sau khi chương trình kết thúc, so dự báo với lượt dùng thật từ `pricing.voucher.redeemed` (FEAT-AIM-022) |
| Mục đích | Organizer cân nhắc mức giảm, ngân sách trước khi kích hoạt — kích hoạt vẫn ở MOD-02 |
| Actor | ROLE-03 Organizer, ROLE-08 Analyst |
| Điều kiện trước | Sự kiện thuộc tổ chức; có dự báo nhu cầu còn hạn hoặc fallback |
| Điều kiện sau | `predictions` `family=PROMOTION_IMPACT`, `target_type=EVENT` (để hậu kiểm); không đổi promotion/voucher, không giữ ngân sách (BR-AIM-037) |
| Input | `eventId`, `promotions[]` (`promotionId` hoặc cấu hình nháp: `type` ∈ `PERCENT`, `AMOUNT`, `QUANTITY`, `GROUP`, `MEMBER`; `value`, `tierIds[]`, `startAt`, `endAt`, `usageLimit`, `budgetVnd`, `combinable`) |
| Output | Mỗi chương trình: `{expectedRedemptions, incrementalTickets, discountCostVnd, netRevenueDeltaVnd` (đều `{p10,p50,p90}`), `budgetExhaustedAtP50?, cannibalizationRatio, assumptions[]}` + tổng hợp |
| Business Rules | BR-AIM-001, 016, 037, 045 |
| Main Flow | 1. Organizer mở SCR-AIM-019, chọn chương trình/nhập nháp → 2. API-AIM-029 → 3. Lấy độ co giãn theo hạng (FEAT-AIM-018) và tỷ lệ dùng lịch sử theo loại → 4. Monte Carlo trên phân phối nhu cầu → 5. Trả kết quả, lưu dự báo |
| Alternative Flow | A1 Chưa có lịch sử khuyến mãi → tỷ lệ dùng và độ co giãn mặc định (CP), cờ `RULE_BASED_FALLBACK`. A2 Nhiều chương trình kết hợp được (`combinable`) → xấp xỉ tương tác, ghi `INTERACTION_APPROXIMATED` trong `assumptions` |
| Exception Flow | E1 > 15 chương trình → 422 `AIM_TOO_MANY_PROMOTIONS`. E2 Cấu hình không hợp lệ → 422 `AIM_PROMOTION_CONFIG_INVALID`. E3 Sự kiện ngoài scope → 404 |
| Validation | `PERCENT` 1..100; `AMOUNT` ≥ 1.000 VND; `endAt > startAt`; `budgetVnd` ≥ 0; `usageLimit` ≥ 1 |
| Permissions | PERM-AIM-019 |
| Màn hình liên quan | SCR-AIM-019 |
| API dự kiến | API-AIM-029 |
| Dependencies | MOD-02 EVT (đọc cấu hình khuyến mãi qua service interface, `catalog.promotion.activated`), MOD-07 PRC (`pricing.voucher.redeemed`, bảng giá), FEAT-AIM-005, FEAT-AIM-018 |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-018 — Đánh giá hiệu quả giá vé

| Trường | Nội dung |
|---|---|
| Tên chức năng | Đánh giá hiệu quả giá vé (11.3) |
| Mô tả | Theo hạng hoặc khu: tỷ lệ bán (sell-through) so với đường cong kỳ vọng; ước lượng độ co giãn giá (hồi quy log-log có kiểm soát số ngày đến giờ diễn, ngày trong tuần) kèm khoảng tin cậy 95%; tác động từng lần đổi giá (`pricing.price.changed`) = bán thực tế sau đổi so với phản thực tế (dự báo theo giá cũ). Nhãn tư vấn: "Cầu cao so với giá", "Bán chậm so với kỳ vọng", "Chưa đủ dữ liệu". Không đề xuất giá cho từng khách |
| Mục đích | Organizer và người cấu hình chính sách giá MOD-07 có bằng chứng định lượng — thay đổi giá vẫn qua MOD-07 và phê duyệt chính sách giá |
| Actor | ROLE-03 Organizer, ROLE-08 Analyst |
| Điều kiện trước | Hạng có ≥ `ml.price_eval_min_days` ngày bán hoặc ≥ 2 mức giá |
| Điều kiện sau | Không đổi giá (BR-AIM-001) |
| Input | `eventId`, `performanceId?`, `groupBy` (`tier`/`zone`) |
| Output | `[{tierId \| zoneId, priceVnd, sellThroughPct, expectedSellThroughPct, elasticity{estimate, ci95Low, ci95High} \| null, priceChanges[{changedAt, fromVnd, toVnd, actualSoldAfter, counterfactualP50, effectPct}], label, dataQualityFlag}]` |
| Business Rules | BR-AIM-001, 025, 038 |
| Main Flow | 1. Mở tab "Giá" ở SCR-AIM-019 → 2. API-AIM-030 → 3. Đọc read model bán theo ngày + lịch sử giá (view của MOD-07) → 4. Ước lượng, gán nhãn → 5. Hiển thị |
| Alternative Flow | A1 Dữ liệu chưa đủ → chỉ sell-through so với đường cong mẫu, `elasticity=null`, cờ `INSUFFICIENT_DATA` |
| Exception Flow | E1 Giá đổi quá dày (định giá động) → hiệu ứng lẫn với thời gian, khoảng tin cậy rộng, nhãn `CONFOUNDED` trong `assumptions` (EC-AIM-020) |
| Validation | `groupBy` enum |
| Permissions | PERM-AIM-009 |
| Màn hình liên quan | SCR-AIM-019 |
| API dự kiến | API-AIM-030 |
| Dependencies | MOD-07 PRC (`price_history` view, `pricing.price.changed`), read model FEAT-AIM-026, FEAT-AIM-005 |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-019 — Dự báo tỷ lệ lấp đầy

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo tỷ lệ lấp đầy (11.3) |
| Mô tả | Dự báo tỷ lệ lấp đầy tại giờ diễn theo suất/khu/hạng (P10/P50/P90) và **số người dự kiến có mặt** = vé hợp lệ × tỷ lệ có mặt (học từ `ticket.ticket.checked_in` của suất tương tự). Định nghĩa theo 8 trạng thái ghế (BR-AIM-039): ghế `MAINTENANCE` và `BLOCKED` lý do `NOT_FOR_SALE`/`PRODUCTION` không thuộc mẫu số; vé mời phát hành từ ghế `RESERVED` tính riêng |
| Mục đích | Organizer đánh giá hiệu quả lấp đầy; Operator và MOD-09 chuẩn bị cổng, nhân sự check-in |
| Actor | ROLE-03 Organizer, ROLE-07 Operator |
| Điều kiện trước | Có dự báo nhu cầu còn hạn hoặc fallback |
| Điều kiện sau | `predictions` `family=OCCUPANCY_FORECAST` (`target_type=PERFORMANCE`/`ZONE`) |
| Input | `performanceId` |
| Output | `{capacitySellable, soldNow, occupancyAtShow{p10,p50,p90}, invitationsIssued, showUpRate{p10,p50,p90}, expectedAttendance{p10,p50,p90}, byZone[...], dataQualityFlag}` |
| Business Rules | BR-AIM-001, 016, 031, 032, 039 |
| Main Flow | 1. Sau batch nhu cầu → 2. occupancy = (đã bán + vé bán dự kiến) / sức chứa bán được → 3. Nhân tỷ lệ có mặt → 4. Ingest → 5. Xem ở SCR-AIM-007 |
| Alternative Flow | A1 Chưa có lịch sử check-in → tỷ lệ có mặt mặc định `ml.default_show_up_rate` (CP), cờ `RULE_BASED_FALLBACK` |
| Exception Flow | E1 Suất diễn bị hoãn/hủy → dự báo hết hạn (EC-AIM-018) |
| Validation | 0 ≤ occupancy ≤ 1; `expectedAttendance` ≤ vé hợp lệ + vé mời |
| Permissions | PERM-AIM-009, PERM-AIM-010 |
| Màn hình liên quan | SCR-AIM-007 |
| API dự kiến | API-AIM-015, API-AIM-016 |
| Dependencies | MOD-04 BKG (trạng thái ghế qua `booking.seat.status_changed`, `booking.order.paid`), MOD-09 TKT (`ticket.ticket.checked_in`), MOD-03 MAP |
| Priority | Phase 5 — mở rộng |
| Acceptance Criteria | AC-AIM-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-020 — Bộ phát hiện bất thường nghiệp vụ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phát hiện giữ ghế liên tục, giao dịch bất thường, chuyển nhượng bất thường (11.4) |
| Mô tả | Ba bộ phát hiện theo quy tắc có phiên bản (`rule_code@version`) kèm điểm thống kê, chạy trong `AnomalyScoringService` (module `ml`) mỗi 1–5 phút trên cửa sổ trượt của `domain_events` (chỉ đọc). **`REPEATED_HOLD`**: cùng người dùng/thiết bị có ≥ `ml.anomaly.hold_cycle_threshold` hold kết thúc `RELEASED`/`EXPIRED` không thành đơn cho cùng suất trong 30 phút, hoặc giữ lại cùng ghế ≥ 3 lần trong 30 phút (né thời hạn giữ ghế 5 phút). **`ABNORMAL_TRANSACTION`**: thanh toán lỗi ≥ 5 lần/10 phút; ≥ 3 phương thức thanh toán mô phỏng khác nhau/giờ; ≥ 3 yêu cầu hoàn tiền/7 ngày; nạp ví rồi yêu cầu hoàn ngay; đột biến `payment.payment.orphaned` theo suất (cảnh báo diện rộng, liên quan WF15). **`ABNORMAL_TRANSFER`**: một người chuyển ≥ 5 vé/24 giờ; một vé qua ≥ 3 lần chuyển/48 giờ; chuyển cho ≥ 10 người nhận/7 ngày; mua rồi chuyển hoặc niêm yết bán lại trong < 10 phút |
| Mục đích | Phát hiện sớm giữ ghế ác ý, gian lận thanh toán, phe vé — không trừng phạt tự động |
| Actor | System; Operator nhận cảnh báo (FEAT-AIM-021) |
| Điều kiện trước | Bộ phát hiện bật (`ml.family_enabled.ANOMALY_DETECTION`); ngưỡng hợp lệ |
| Điều kiện sau | `anomaly_alerts` (`detector=RULE`, `rule_code`, bằng chứng gồm danh sách `event_id`) hoặc tăng `occurrence_count` của cảnh báo đang mở (BR-AIM-041) |
| Input | Cửa sổ event `booking.hold.*`, `booking.order.*`, `payment.payment.*`, `payment.refund.requested`, `payment.wallet.topped_up`, `payment.payment.orphaned`, `ticket.transfer.*`, `ticket.ticket.transferred`, `resale.listing.created` |
| Output | `{alertId, anomalyType, ruleCode, severity, subjectType, evidence{counts, eventIds[], windowStart, windowEnd}}` |
| Business Rules | BR-AIM-001, 019, 040, 041 |
| Main Flow | 1. Mỗi chu kỳ đọc event mới theo `(event_type, occurred_at)` → 2. Cập nhật bộ đếm theo chủ thể → 3. So ngưỡng → 4. Tạo/gộp cảnh báo (FEAT-AIM-021) |
| Alternative Flow | A1 Đột biến diện rộng (nhiều chủ thể cùng vượt ngưỡng) → một cảnh báo `SYSTEM_WIDE` thay vì hàng loạt |
| Exception Flow | E1 Chu kỳ trước chưa xong → bỏ qua chu kỳ (không chạy chồng), metric `ml_anomaly_cycle_skipped_total`. E2 Đọc event lỗi → giữ con trỏ, chạy lại chu kỳ sau (không mất event) |
| Validation | Ngưỡng nằm trong khoảng cho phép ([validations.md](validations.md)) |
| Permissions | Cấu hình ngưỡng: PERM-AIM-015 |
| Màn hình liên quan | SCR-AIM-008, SCR-AIM-012 |
| API dự kiến | API-AIM-017, API-AIM-023 |
| Dependencies | MOD-04 BKG, MOD-08 PAY, MOD-09 TKT, MOD-10 RSL (domain event), MOD-14 OPS |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-041, AC-AIM-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-021 — Cảnh báo rủi ro cho bộ phận vận hành

| Trường | Nội dung |
|---|---|
| Tên chức năng | Cảnh báo rủi ro cho bộ phận vận hành (11.4) |
| Mô tả | Trung tâm cảnh báo trên bảng `anomaly_alerts`: loại (`ABNORMAL_PURCHASE`, `REPEATED_HOLD`, `ABNORMAL_TRANSACTION`, `ABNORMAL_TRANSFER`, `SYSTEM_WIDE`), mức độ (`LOW`, `MEDIUM`, `HIGH`, `CRITICAL`), bằng chứng, chủ thể; gộp trùng; phân công; xác nhận; xử lý với kết quả (`CONFIRMED`, `NO_ACTION`) hoặc bác bỏ (`FALSE_POSITIVE`); leo thang khi quá SLA; WebSocket cho Operations Center; thông báo qua Notification Center MOD-14; phát domain event `ml.anomaly.detected` (MOD-16 dùng làm tín hiệu điểm rủi ro — WF26). Hành động (hạn chế truy cập ở MOD-16, khóa tài khoản ở MOD-01, tạm ngừng giao dịch ở MOD-08, mở hồ sơ hỗ trợ ở MOD-09) thực hiện **ở module đích**; AIM chỉ lưu tham chiếu `action_refs` |
| Mục đích | Một nơi duy nhất để vận hành theo dõi và xử lý rủi ro, có truy vết |
| Actor | ROLE-07 Operator (xử lý), ROLE-09 Admin, ROLE-08 Analyst (chỉ xem bút danh), System |
| Điều kiện trước | Cảnh báo được tạo bởi FEAT-AIM-008/020 |
| Điều kiện sau | Trạng thái theo [state-machine §3](state-machine.md); outbox `ml.anomaly.detected` khi tạo mới; audit mọi thao tác |
| Input | Ack: `note`. Assign: `assigneeUserId`, `note?`. Resolve: `outcome`, `note`, `actionRefs[]`. Dismiss: `note` |
| Output | Cảnh báo cập nhật; WebSocket `ml.alert_updated` |
| Business Rules | BR-AIM-019, 027, 041, 042, 043 |
| Main Flow | 1. Cảnh báo `OPEN` → WebSocket + thông báo → 2. Operator xác nhận (`ACKNOWLEDGED`), tự nhận hoặc được phân công → 3. Xem bằng chứng, nếu cần hành động thì thực hiện ở module đích → 4. Resolve với kết quả + tham chiếu hành động |
| Alternative Flow | A1 Báo động giả → `DISMISSED` (nhãn `FALSE_POSITIVE` cho đánh giá mô hình). A2 Cảnh báo `HIGH`/`CRITICAL` chưa xác nhận sau `ml.alert_ack_sla_minutes` → ghi `escalated_at`, thông báo Admin trực (MOD-14) |
| Exception Flow | E1 Thao tác trên cảnh báo đã đóng → 409 `AIM_ALERT_ALREADY_CLOSED`. E2 Chuyển trạng thái sai → 409 `AIM_ALERT_INVALID_STATE`. E3 Người được phân công không có PERM-AIM-021 → 422 `AIM_ALERT_ASSIGNEE_INVALID`. E4 Analyst thao tác → 403 |
| Validation | `note` 20..2000 ký tự; `outcome` enum; `actionRefs[]` ≤ 10, mỗi phần tử `{module, refType, refId}` |
| Permissions | PERM-AIM-011, PERM-AIM-020, PERM-AIM-021 |
| Màn hình liên quan | SCR-AIM-008 |
| API dự kiến | API-AIM-017, API-AIM-018, API-AIM-031, API-AIM-032 |
| Dependencies | MOD-14 OPS (Notification Center, WebSocket, outbox relay), MOD-16 FAE (consumer `ml.anomaly.detected`), MOD-01/MOD-08/MOD-09 (đích hành động) |
| Liên module | WF26 (WF-GEN-026) — [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-043, AC-AIM-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-022 — Theo dõi sai số & drift mô hình đang phục vụ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Theo dõi sai số (11.5) |
| Mô tả | Job hằng ngày ghép dự báo với giá trị thực tế khi quan sát được (vé bán theo ngày, doanh thu cuối, thời điểm bán hết, lượt vào phòng chờ, lượt dùng voucher, tỷ lệ có mặt) — ghi `predictions.actual_value`; tính metric sống theo họ/phiên bản so với baseline chạy song song trên cùng mục tiêu (shadow baseline); PSI drift của feature chính; khi xấu hơn ngưỡng → `ml_models.health_status=DEGRADED`, thông báo Analyst/Admin, đề xuất rollback hoặc chuyển chế độ fallback — **người quyết định**, không tự rollback |
| Mục đích | Phát hiện mô hình xuống cấp trên dữ liệu thật (đặc biệt mô hình học từ dữ liệu mô phỏng — EC-AIM-002) |
| Actor | ROLE-08 Analyst, ROLE-09 Admin, ROLE-07 Operator (xem), System |
| Điều kiện trước | Có dự báo đã qua thời điểm quan sát |
| Điều kiện sau | `ml_model_versions.live_metrics` cập nhật; `ml_models.health_status` |
| Input | `modelId`, `from`, `to` |
| Output | `{versionId, primaryMetric, liveValue, baselineLiveValue, degradationPct, psiByFeature{}, healthStatus, observations, excludedNoActual}` |
| Business Rules | BR-AIM-014, 044, 045 |
| Main Flow | 1. Job ghép actual → 2. Tính metric theo cửa sổ `ml.monitoring_window_days` → 3. So ngưỡng → 4. Cập nhật trạng thái sức khỏe, thông báo (MOD-14) → 5. Analyst xem SCR-AIM-018 |
| Alternative Flow | A1 Không có actual (suất bị hủy) → loại khỏi metric, đếm `excludedNoActual` (EC-AIM-024) |
| Exception Flow | E1 Quá ít quan sát (< 30) → `healthStatus=UNKNOWN`, không kết luận |
| Validation | `from < to`, ≤ 180 ngày |
| Permissions | PERM-AIM-016 (xem), PERM-AIM-008 (rollback), PERM-AIM-015 (chế độ fallback) |
| Màn hình liên quan | SCR-AIM-005, SCR-AIM-018 |
| API dự kiến | API-AIM-024, API-AIM-033 |
| Dependencies | Read model FEAT-AIM-026 (giá trị thực tế), MOD-14 OPS (job, thông báo) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-045 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-023 — Thuật toán theo quy tắc khi chưa đủ dữ liệu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Rule-based fallback (11.5) |
| Mô tả | Mỗi họ mô hình đăng ký một **thuật toán quy tắc tất định** ([algorithms.md A15](algorithms.md)) dùng khi: (a) chưa có version `PRODUCTION`; (b) họ bị tắt (kill switch); (c) chưa đủ dữ liệu (BR-AIM-008, 036, 038); (d) Super Admin đặt `serving_mode=FALLBACK_ONLY` cho họ (ví dụ sau khi FEAT-AIM-022 báo `DEGRADED`). Kết quả mang `dataQualityFlag=RULE_BASED_FALLBACK` và `fallbackRule` (mã + phiên bản) để người xem biết đây không phải mô hình học máy. Tổng quát hóa cold-start của BR-AIM-008 cho mọi họ |
| Mục đích | Hệ thống vẫn hữu ích từ ngày đầu (chưa có dữ liệu thật) mà không "bịa" độ chính xác |
| Actor | System; ROLE-10 Super Admin (chế độ phục vụ); ROLE-08 Analyst (xem registry) |
| Điều kiện trước | Họ có fallback đăng ký |
| Điều kiện sau | Dự báo fallback có cờ; nếu fallback thiếu đầu vào → không có dự báo (`reason=NO_FORECAST`) |
| Input | Policy `servingMode` theo họ (API-AIM-023) |
| Output | Registry: `[{family, ruleCode, version, description, inputs[], limitations}]` |
| Business Rules | BR-AIM-008, 024, 045 |
| Main Flow | 1. Serving/batch xác định nguồn: mô hình hay fallback theo BR-AIM-045 → 2. Chạy fallback → 3. Gắn cờ → 4. UI hiển thị nhãn "Ước tính theo quy tắc" |
| Alternative Flow | A1 Super Admin chuyển `FALLBACK_ONLY` → hiệu lực ≤ 60 s; chuyển lại `MODEL` khi đã rollback/huấn luyện lại |
| Exception Flow | E1 Fallback cũng thiếu đầu vào (thể loại mới chưa có đường cong mẫu) → `reason=NO_FORECAST`, không trả số (EC-AIM-029) |
| Validation | `servingMode` ∈ `MODEL`, `FALLBACK_ONLY` |
| Permissions | PERM-AIM-015 (đổi chế độ), PERM-AIM-016 (xem registry) |
| Màn hình liên quan | SCR-AIM-012, SCR-AIM-018; nhãn trên SCR-AIM-007, 011, 019, 021 |
| API dự kiến | API-AIM-023, API-AIM-034 |
| Dependencies | FEAT-AIM-022 |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-024 — Khung báo cáo định kỳ (ngày, tuần, tháng)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Báo cáo theo ngày, tuần, tháng (§V.3) |
| Mô tả | **Danh mục mẫu báo cáo** (`report_definitions` loại `SYSTEM_TEMPLATE`) do các module đăng ký: mã mẫu, module sở hữu dữ liệu, nguồn dữ liệu (read model AIM hoặc `ReportDataProvider` của module — API-AIM-046), schema tham số, role/scope được phép, định dạng hỗ trợ. Mẫu ban đầu đề xuất: `SALES_SUMMARY`, `REVENUE_SUMMARY`, `POST_EVENT_SUMMARY`, `ANOMALY_SUMMARY` (dữ liệu AIM); `SEAT_INVENTORY_SUMMARY` (MOD-04), `QUEUE_SUMMARY` (MOD-05), `REFUND_SUMMARY` (MOD-08), `CHECKIN_SUMMARY`, `TRANSFER_SUMMARY` (MOD-09), `INCIDENT_SUMMARY` (MOD-12). Người dùng lưu định nghĩa (`SAVED`) với tham số, lịch `DAILY`/`WEEKLY`/`MONTHLY`, người nhận (cùng scope), định dạng; scheduler tạo `report_runs`, chạy, lưu snapshot kết quả, phát `report.run.completed`; MOD-14 gửi thông báo "Báo cáo sẵn sàng" |
| Mục đích | Một khung báo cáo dùng chung, mỗi module chỉ cung cấp dữ liệu nghiệp vụ của mình |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-07 Operator, ROLE-08 Analyst, ROLE-09 Admin; System (scheduler) |
| Điều kiện trước | Mẫu `ACTIVE`; người dùng có quyền với mẫu và scope tham số |
| Điều kiện sau | `report_runs` `SUCCEEDED` (snapshot bất biến, `data_as_of`) hoặc `FAILED`; outbox `report.run.completed` |
| Input | Định nghĩa: `templateCode`, `name`, `parameters` (ví dụ `organizationId`, `eventId?`, `performanceId?`), `schedule` (`NONE`, `DAILY`, `WEEKLY`, `MONTHLY`), `recipients[]`, `formats[]`. Chạy ngay: `definitionId` hoặc `templateCode` + `parameters` + `periodStart`/`periodEnd` |
| Output | `definitionId`; `runId`, `status`, `periodStart`, `periodEnd`, `dataAsOf`, `rowCount`, `summary` |
| Business Rules | BR-AIM-046, 047, 048, 050 |
| Main Flow | 1. Người dùng chọn mẫu ở SCR-AIM-017, đặt tham số và lịch → 2. API-AIM-036 → 3. Đến lịch (06:00 giờ Việt Nam): scheduler tạo run cho kỳ trước → 4. Worker gọi nguồn dữ liệu với `periodStart/periodEnd`, `dataAsOf` → 5. Lưu snapshot → `SUCCEEDED` → 6. Outbox `report.run.completed` → MOD-14 thông báo người nhận → 7. Nếu định nghĩa có `formats` → tạo export (FEAT-AIM-025) |
| Alternative Flow | A1 Chạy ngay (API-AIM-038). A2 Tạm dừng/tiếp tục/lưu trữ định nghĩa (API-AIM-037). A3 Chạy lại kỳ cũ → run mới, run cũ `is_superseded=true` (BR-AIM-047) |
| Exception Flow | E1 Nguồn dữ liệu lỗi → retry 3 lần (backoff) rồi `FAILED` + thông báo. E2 Kết quả vượt giới hạn → `FAILED` `AIM_REPORT_TOO_LARGE`, gợi ý thu hẹp tham số (EC-AIM-025). E3 Người tạo mất quyền/scope → lịch tự `PAUSED`, thông báo |
| Validation | Xem [validations.md](validations.md) (tham số theo JSON Schema của mẫu, ≤ 20 định nghĩa có lịch/người dùng, người nhận cùng scope) |
| Permissions | PERM-AIM-022, PERM-AIM-023 |
| Màn hình liên quan | SCR-AIM-017 |
| API dự kiến | API-AIM-035, 036, 037, 038, 039, 046 |
| Dependencies | MOD-14 OPS (scheduler/job, Notification Center, lưu trữ), các module cung cấp `ReportDataProvider` (MOD-04, 05, 08, 09, 12), MOD-01 (người dùng, scope) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-047, AC-AIM-048 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-025 — Xuất báo cáo CSV, Excel, PDF

| Trường | Nội dung |
|---|---|
| Tên chức năng | Xuất CSV, Excel, PDF (§V.3) |
| Mô tả | Từ một `report_runs` `SUCCEEDED` (hoặc một dashboard — tạo run on-demand với tham số đang xem), tạo `report_exports` định dạng `CSV` (UTF-8 có BOM để Excel đọc đúng tiếng Việt), `XLSX`, `PDF` (bản tóm tắt có bảng và biểu đồ tĩnh). File lưu ở kho lưu trữ (OD-AIM-2), tải qua link ký có hạn; PDF/XLSX có watermark người xuất + thời điểm; mỗi lần tải ghi audit. Nội dung file = đúng snapshot của run (không truy vấn lại) |
| Mục đích | BTC, kế toán, vận hành lưu trữ và chia sẻ báo cáo có kiểm soát |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-07 Operator, ROLE-08 Analyst, ROLE-09 Admin |
| Điều kiện trước | Run `SUCCEEDED`, còn quyền xem run; định dạng được mẫu hỗ trợ |
| Điều kiện sau | `report_exports` `READY` → sau `report.export_retention_days` → `EXPIRED`, file bị xóa |
| Input | `runId`, `format` |
| Output | `exportId`, `status`, `fileName`, `sizeBytes`, `expiresAt`; tải: redirect tới URL ký TTL 15 phút |
| Business Rules | BR-AIM-046, 049 |
| Main Flow | 1. Bấm "Xuất" → 2. API-AIM-040 (`Idempotency-Key`) → `QUEUED` → 3. Worker render → `READY` → 4. WebSocket/thông báo → 5. API-AIM-041 kiểm quyền lại, ghi audit, trả URL ký |
| Alternative Flow | A1 Định nghĩa có lịch kèm `formats` → export tạo tự động sau run |
| Exception Flow | E1 Vượt giới hạn dòng của định dạng → 422 `AIM_REPORT_TOO_LARGE` (gợi ý CSV hoặc lọc). E2 File hết hạn → 410 `AIM_EXPORT_EXPIRED`. E3 Mất quyền giữa lúc xuất và tải → 404 (ngoài scope) (EC-AIM-027). E4 Render lỗi → `FAILED` + `failure_reason` |
| Validation | `format` ∈ định dạng mẫu hỗ trợ; giới hạn dòng BR-AIM-049 |
| Permissions | PERM-AIM-024 |
| Màn hình liên quan | SCR-AIM-017 (tab "Tệp đã xuất"); nút "Xuất" trên SCR-AIM-013, 014, 015, 016 |
| API dự kiến | API-AIM-040, API-AIM-041 |
| Dependencies | MOD-14 OPS (job, lưu trữ file, Notification), kernel `audit_logs` |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-AIM-026 — Dashboard phân tích & tổng kết sau sự kiện

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dashboard ban tổ chức, dashboard doanh thu, phân tích sự kiện (§V.3) và tổng kết sau sự kiện (WF30) |
| Mô tả | AIM duy trì **read model phân tích** `analytics_daily_facts` (projection từ domain event, idempotent theo `event_id`, dựng lại được bằng replay — BR-AIM-050) với độ chi tiết tổ chức × sự kiện × suất × hạng × khu × ngày. Trên đó: (1) **Dashboard ban tổ chức** — KPI xuyên sự kiện của tổ chức (vé bán, doanh thu gộp/ròng, lấp đầy, hoàn tiền, chuyển nhượng/bán lại, check-in, so sánh kỳ trước); (2) **Phân tích sự kiện & tổng kết sau sự kiện** — sau `catalog.event.completed`: bán theo thời gian, lấp đầy theo khu, doanh thu theo hạng/khu/kênh, voucher, hoàn tiền, chuyển nhượng, tỷ lệ có mặt, số liệu hàng đợi, sự cố, cảnh báo bất thường, dự báo so với thực tế; (3) **Dashboard doanh thu** cho Accountant (Finance Portal) và Organizer; (4) **Tổng quan phân tích nền tảng** cho Operator/Analyst (KPI nghiệp vụ — dashboard kỹ thuật thuộc MOD-14). Dashboard vận hành thời gian thực của từng module (hàng đợi MOD-05, tồn kho ghế MOD-04, check-in/chuyển nhượng MOD-09, hoàn tiền MOD-08, sự cố MOD-12, báo cáo sự kiện SCR-EVT-013 của MOD-02) **giữ ở module đó** |
| Mục đích | Số liệu phân tích theo một định nghĩa duy nhất (BR-AIM-051), không mỗi màn hình một cách tính |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-07 Operator, ROLE-08 Analyst (tổng hợp/ẩn danh), ROLE-09 Admin |
| Điều kiện trước | Projection chạy; người dùng có scope |
| Điều kiện sau | Không đổi dữ liệu vận hành |
| Input | `from`, `to`, `organizationId?`, `eventId?`, `groupBy` (`day`, `week`, `month`, `tier`, `zone`, `channel`) |
| Output | `{kpis{ticketsSold, grossRevenueVnd, discountVnd, feeVnd, refundedVnd, netRevenueVnd, occupancyPct, checkinRate, transfers, resaleSold}, series[], breakdown[], dataAsOf, projectionLagSeconds}` |
| Business Rules | BR-AIM-004, 028, 046, 050, 051 |
| Main Flow | 1. Consumer nhận domain event → cập nhật fact (một transaction với `processed_events`) → 2. Người dùng mở dashboard → API-AIM-042/043/044/045 → 3. Hiển thị kèm "Dữ liệu tính đến …" → 4. Có thể xuất (FEAT-AIM-025) hoặc lưu thành báo cáo định kỳ (FEAT-AIM-024) |
| Alternative Flow | A1 Tổng kết sau sự kiện: khi nhận `catalog.event.completed`, scheduler tạo run `POST_EVENT_SUMMARY` gửi Organizer (WF30). A2 Analyst: chỉ số liệu tổng hợp, nhóm người < `ml.min_group_size` bị gộp |
| Exception Flow | E1 Projection trễ > 15 phút → banner "Số liệu đang cập nhật" (EC-AIM-028). E2 Đang dựng lại read model → hiển thị snapshot gần nhất có nhãn |
| Validation | `from < to`, ≤ 366 ngày; `groupBy` enum |
| Permissions | PERM-AIM-025, PERM-AIM-024 (xuất) |
| Màn hình liên quan | SCR-AIM-013, SCR-AIM-014, SCR-AIM-015, SCR-AIM-016 |
| API dự kiến | API-AIM-042, 043, 044, 045 |
| Dependencies | Domain event của MOD-02, 04, 05, 07, 08, 09, 10, 12 ([dependencies.md](dependencies.md)); số liệu đối soát chính thức vẫn ở MOD-08 |
| Liên module | WF30 (WF-GEN-030) — [wf30-post-event-analysis.md](../../07-workflows/wf30-post-event-analysis.md) |
| Priority | Phase 5 — lõi |
| Acceptance Criteria | AC-AIM-050, AC-AIM-051 |
| Implementation Status | ⬜ Not Started (Planned) |

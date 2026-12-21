# Test Cases — MOD-11 AI & Machine Learning (AIM)

> **Dự kiến, chưa thực thi.** Tầng: U unit (Jest cho Express, pytest cho pipeline), I integration (Testcontainers PostgreSQL), E E2E (Playwright), P performance (k6 / pytest-benchmark), M đánh giá mô hình (offline, theo [benchmark-plan.md](benchmark-plan.md)).
> Dữ liệu kiểm thử: dataset mô phỏng có seed cố định từ MOD-19 (ví dụ seed 20261220) — không dùng dữ liệu khách thật.

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Tầng | Kết quả |
|---|---|---|---|---|---|---|---|---|
| TC-AIM-001 | Positive | Tạo dataset RAW từ event log | 10.000 event mẫu trong cửa sổ | API-AIM-001 → pipeline chạy | `READY`, `row_count`=10.000, checksum, `source_type=REAL` | FEAT-AIM-001, AC-AIM-001 | I | |
| TC-AIM-002 | Security | Không PII trong dataset | Event có email, SĐT, tên trong payload gốc | Build RAW; quét file bằng regex email/SĐT/tên mẫu | 0 kết quả; cột người dùng là HMAC 64 hex | BR-AIM-002, BR-AIM-003, AC-AIM-001 | I | |
| TC-AIM-003 | Boundary | Cửa sổ không hợp lệ | — | `from=to`; cửa sổ 366 ngày; cửa sổ không có event | 422; 422 `AIM_INVALID_TIME_RANGE`; `FAILED` `AIM_DATASET_EMPTY` | FEAT-AIM-001, AC-AIM-001 | I | |
| TC-AIM-004 | Integration | Dataset từ mô phỏng | 3 `sim.runs` COMPLETED seed khác nhau | Phát `simulation.run.completed` có cờ export | Dataset `SYNTHETIC`, `synthetic_ratio=1`, `simRunIds` + seed | BR-AIM-006, AC-AIM-002 | I | |
| TC-AIM-005 | Security / Invariant | Không ghi chéo schema | Role `ml_pipeline` | Thử INSERT vào `sim.runs`, `orders`, `performance_seats` | Permission denied cả ba | BR-AIM-020, INV-012, AC-AIM-002 | I | |
| TC-AIM-006 | Positive | Làm sạch | RAW có 2% event trùng `event_id`, 1% event tenant test | Build CLEANED | Không trùng; không event test; `qualityReport` đếm đúng | FEAT-AIM-002, EC-AIM-004, 005, AC-AIM-003 | U, I | |
| TC-AIM-007 | Negative | Làm sạch dataset chưa READY | Cha `BUILDING` | Build CLEANED | 409 `AIM_DATASET_NOT_READY` | FEAT-AIM-002, AC-AIM-003 | I | |
| TC-AIM-008 | Business rule | Dataset bất biến & retention | Dataset READY | Thử ghi đè file; chạy job retention quá 180 ngày (dataset không bị PRODUCTION tham chiếu và có tham chiếu) | Ghi đè bị từ chối, checksum đổi → phát hiện; chỉ dataset không tham chiếu bị PURGED | BR-AIM-005, BR-AIM-023, AC-AIM-003 | I | |
| TC-AIM-009 | Positive / Leakage | Feature as-of | Dữ liệu dựng tay: event sau `as_of` có giá trị đặc biệt | Build FEATURES | Không feature nào chứa giá trị đặc biệt; `leakageCheck=PASSED` | BR-AIM-009, EC-AIM-003, AC-AIM-004 | U | |
| TC-AIM-010 | Negative | Spec không hợp lệ | — | Spec id không tồn tại; spec tham chiếu cột lạ | 422 `AIM_FEATURE_SPEC_INVALID` | FEAT-AIM-003, AC-AIM-004 | I | |
| TC-AIM-011 | Positive | Vòng đời huấn luyện | FEATURES READY 50.000 dòng | API-AIM-006 → pipeline | QUEUED→TRAINING→TRAINED; có `artifact_sha256`, `code_git_sha`, `random_seed`, `metrics` | FEAT-AIM-004, BR-AIM-014, AC-AIM-005 | I | |
| TC-AIM-012 | Reproducibility | Tái lập | Như TC-AIM-011 | Huấn luyện 2 lần cùng seed/dataset/code | Metric giống nhau (sai khác ≤ 1e-9); artifact hash giống nhau với thuật toán tất định | AC-AIM-005 | M | |
| TC-AIM-013 | Negative | Dữ liệu không đủ | FEATURES 999 dòng | Yêu cầu huấn luyện | 422 `AIM_INSUFFICIENT_TRAINING_DATA` | BR-AIM-030, AC-AIM-006 | I | |
| TC-AIM-014 | Recovery | Worker chết / timeout | Version TRAINING | Kill worker; chờ lease hết; worker mới claim; giả lập chạy > 60 phút | Cùng `versionId` được claim lại, không có version trùng; quá 60 phút → FAILED `AIM_TRAINING_TIMEOUT` | BR-AIM-022, EC-AIM-008, AC-AIM-006 | I | |
| TC-AIM-015 | Positive | Dự báo nhu cầu | Version PRODUCTION; suất ON_SALE | Batch inference; GET API-AIM-016 | P10 ≤ P50 ≤ P90 theo hạng/ngày; có `modelVersionId`, `generatedAt`; dự báo hết hạn không trả | BR-AIM-015, BR-AIM-016, AC-AIM-007 | I | |
| TC-AIM-016 | Boundary | Chặn theo sức chứa & giờ diễn | Hạng còn 50 ghế; horizon vượt ngày diễn; khu bị `BLOCKED` lý do `INCIDENT` và ghế `RECOVERY_HOLD` do MOD-12 | Inference | P90 tổng ≤ 50; không có ngày sau giờ diễn; ghế `BLOCKED`/`RECOVERY_HOLD` không tính vào ghế còn bán | FEAT-AIM-005, EC-AIM-014, AC-AIM-007 | U | |
| TC-AIM-017 | Business rule | Cold start | Không có dữ liệu thật, sự kiện mới mở bán 2 giờ | Inference | Baseline đường cong mẫu, cờ `INSUFFICIENT_DATA` | BR-AIM-008, EC-AIM-001, AC-AIM-008 | U, I | |
| TC-AIM-018 | Positive | Dự báo doanh thu | Dự báo nhu cầu + bảng giá | Batch | Doanh thu P10 ≤ P50 ≤ P90; P50 nằm trong [Σ P10×giá, Σ P90×giá]; có `realizedVnd` | FEAT-AIM-006, BR-AIM-016, AC-AIM-009 | U | |
| TC-AIM-019 | Permission | Scope dự báo | Organizer org A, Organizer org B, Accountant org A | GET forecasts sự kiện org A | A: 200 đủ; B: 404; Accountant: chỉ `revenue` | PERM-AIM-009, BR-AIM-028, AC-AIM-009 | I | |
| TC-AIM-020 | Positive | Dự báo bán hết | Hạng còn ghế, nhu cầu cao | Batch | `probSellOutBeforeShow` ∈ [0,1], `soldOutAtP10 ≤ P50 ≤ P90 ≤ giờ diễn` | FEAT-AIM-007, AC-AIM-010 | U | |
| TC-AIM-021 | Boundary | Đã bán hết / khó bán hết | Hạng 0 ghế AVAILABLE; hạng xác suất < 10% | Batch | `alreadySoldOut=true`, prob=1; thời điểm `null` khi prob < 0.1 | FEAT-AIM-007, AC-AIM-010 | U | |
| TC-AIM-022 | Positive (M) | Phát hiện bot mô phỏng | Dataset mô phỏng có 1% thực thể bot gắn nhãn | Chạy anomaly | Ghi precision/recall/F1; cảnh báo có `topFeatures`; > 50 cảnh báo/cửa sổ → gộp | FEAT-AIM-008, EC-AIM-013, AC-AIM-011 | M, I | |
| TC-AIM-023 | Business rule | Không hành động tự động | Cảnh báo OPEN cho thực thể X | Theo dõi lệnh gửi ACC/BKG/FAE/PAY trong 10 phút | Không có lệnh khóa/hủy hold; tài khoản X không đổi trạng thái | BR-AIM-001, BR-AIM-019, AC-AIM-011 | I | |
| TC-AIM-024 | Permission | Xử lý cảnh báo | Cảnh báo OPEN | Operator ack; Analyst ack; Operator ack lần 2 | 200; 403; 409 `AIM_ALERT_ALREADY_CLOSED` | PERM-AIM-011, AC-AIM-012 | I | |
| TC-AIM-025 | Positive | Gợi ý cá nhân hóa | Khách có consent, có predictions | GET API-AIM-019 | `personalized=true`, ≤ limit, có `reasonCode` | FEAT-AIM-009, BR-AIM-017, AC-AIM-013 | I | |
| TC-AIM-026 | Business rule | Lọc sự kiện không hợp lệ | Gợi ý chứa sự kiện đã hủy, đã qua, hết ghế, chưa publish | GET | Không có 4 sự kiện đó; bù bằng phổ biến | BR-AIM-018, EC-AIM-011, AC-AIM-013 | I | |
| TC-AIM-027 | Business rule | Rút consent | Khách đang có gợi ý cá nhân hóa | Rút consent tại ACC; chờ ≤ 60 s; GET | `personalized=false`, `reason=NO_CONSENT` | BR-AIM-017, EC-AIM-012, AC-AIM-014 | I | |
| TC-AIM-028 | Positive | Gợi ý phổ biến | Guest | GET API-AIM-020 `city=Hà Nội` | 200 không cần auth, sự kiện hợp lệ tại thành phố | PERM-AIM-013, AC-AIM-015 | I | |
| TC-AIM-029 | Business rule | Chặn mô hình mô phỏng hướng khách | Version gợi ý `syntheticRatio=0.8` EVALUATED vượt baseline | Đề xuất promote | 422 `AIM_SYNTHETIC_NOT_ALLOWED`; version họ nhu cầu cùng tỷ lệ → promote được, dự báo mang `SYNTHETIC_ONLY` | BR-AIM-007, EC-AIM-002, AC-AIM-015 | I | |
| TC-AIM-030 | Positive | Phân nhóm | Version segmentation PRODUCTION | GET API-AIM-021 | Mỗi nhóm `size ≥ 10`, mô tả trung vị | FEAT-AIM-010, AC-AIM-016 | I | |
| TC-AIM-031 | Boundary | Nhóm nhỏ | Một cluster có 9 người; tổ chức chỉ 7 khách | GET | Cluster 9 → gộp "Khác", `suppressedCount=9`; tổ chức 7 khách → không hiển thị nhóm | BR-AIM-004, EC-AIM-006, AC-AIM-016 | U, I | |
| TC-AIM-032 | Business rule | Không tra nhóm theo người | — | Liệt kê route AIM (OpenAPI); kiểm tra dependency rule PRC/FAE → AIM segment | Không có route nhận `userId` cho segment; build fail nếu PRC/FAE import segment service | BR-AIM-025, AC-AIM-017 | U | |
| TC-AIM-033 | Positive | Dự báo bỏ hàng đợi | Phòng 5.000 lượt mô phỏng | GET API-AIM-022 | Trả `expectedAbandon10m` có khoảng, `modelVersionId` | FEAT-AIM-011, AC-AIM-018 | I | |
| TC-AIM-034 | Business rule | Không đổi thứ tự hàng đợi | Phòng chờ có điểm abandonment | So sánh thứ tự admit có/không có AIM | Thứ tự giống hệt | BR-AIM-026, AC-AIM-018 | I | |
| TC-AIM-035 | Positive (M) | Báo cáo đánh giá | Version TRAINED, dataset đánh giá sau kỳ huấn luyện | API-AIM-011, 4 fold | Báo cáo có metric chính, baseline, % cải thiện, guardrail, `bySource` | FEAT-AIM-012, EC-AIM-002, AC-AIM-019 | M | |
| TC-AIM-036 | Negative | Đánh giá chồng thời gian | Dataset đánh giá chồng kỳ huấn luyện | API-AIM-011 | 422 `AIM_TEMPORAL_LEAKAGE` | BR-AIM-009, AC-AIM-020 | I | |
| TC-AIM-037 | Business rule | Leakage chặn promotion | Version có `leakageCheck=FAILED` ở dataset | Đề xuất promote | 422 `AIM_LEAKAGE_CHECK_FAILED` | BR-AIM-009, AC-AIM-020 | I | |
| TC-AIM-038 | Negative | Không vượt baseline | Cải thiện 3% (< 5%) | Đề xuất promote | 422 `AIM_BASELINE_NOT_BEATEN` | BR-AIM-010, AC-AIM-021 | I | |
| TC-AIM-039 | Permission / SoD | Tự duyệt | Admin X là `created_by`; Admin Y là `requested_by` | X, Y approve | 403 `AIM_SOD_VIOLATION` cả hai; Admin Z → 200 | BR-AIM-011, AC-AIM-022 | I | |
| TC-AIM-040 | Positive | Promote | Version PENDING_APPROVAL | Admin Z approve | Mới PRODUCTION, cũ ARCHIVED, đúng 1 `ml.model.promoted` trong outbox, audit | BR-AIM-012, BR-AIM-027, AC-AIM-022 | I | |
| TC-AIM-041 | Concurrency | Duyệt đồng thời | 2 version PENDING_APPROVAL cùng model | 2 approve song song | Đúng 1 PRODUCTION; request kia 409 | BR-AIM-012, EC-AIM-010, AC-AIM-022 | I | |
| TC-AIM-042 | Positive / Recovery | Rollback | v3 PRODUCTION, v2 `was_production` | Admin rollback về v2 | v2 PRODUCTION, v3 ARCHIVED, event `reason=ROLLBACK`, audit | BR-AIM-013, BR-AIM-027, AC-AIM-023 | I | |
| TC-AIM-043 | Negative / Permission | Rollback không hợp lệ | v1 chưa từng PRODUCTION; Operator chọn v1 khi v2 là liền trước | Rollback | 409 `AIM_ROLLBACK_TARGET_INVALID`; 403 với Operator | BR-AIM-013, AC-AIM-023 | I | |
| TC-AIM-044 | Business rule | Kill switch | Họ gợi ý bật | SA tắt; gọi API-AIM-019 trong 60 s; yêu cầu huấn luyện họ đó | ≤ 60 s trả `MODEL_DISABLED` + phổ biến; huấn luyện 409 `AIM_MODEL_DISABLED` | BR-AIM-024, EC-AIM-016, AC-AIM-024 | I | |
| TC-AIM-045 | Business rule | Lineage | Một prediction bất kỳ | Truy prediction → version → dataset → nguồn | Đủ: `datasetId`, `featureSpecHash`, `codeGitSha`, `randomSeed`, `artifactSha256`, cửa sổ/`simRunIds` | BR-AIM-014, AC-AIM-025 | I | |
| TC-AIM-046 | Business rule (architecture) | Advisory only | — | Dependency rule: module `ml` không import interface ghi của PRC/BKG/WRM/FAE/ACC; quét route AIM không có thao tác ghi dữ liệu nghiệp vụ | Không vi phạm | BR-AIM-001, AC-AIM-026 | U | |
| TC-AIM-047 | Security | Analyst không thấy PII | Role `ml_analyst` | SELECT `users`, `orders`; gọi API-AIM-024 với `targetType=USER_PSEUDO` | Permission denied; `targetId` là bút danh | BR-AIM-002, AC-AIM-027 | I | |
| TC-AIM-048 | Permission | Cô lập tổ chức | Analyst org A | List dataset/prediction org B | Không thấy (404/lọc) | BR-AIM-028, AC-AIM-028 | I | |
| TC-AIM-049 | Security / Idempotency | Ingest | — | Gọi `/internal/ml/predictions/batch` bằng JWT người dùng; service token gửi lô 2 lần | 403; lần 2 `duplicates`=toàn bộ, không có dòng trùng | BR-AIM-029, AC-AIM-029 | I | |
| TC-AIM-050 | Performance | API gợi ý | 1 triệu dòng predictions gợi ý | k6 200 RPS, 5 phút | Ghi p50/p95/p99; mục tiêu đề xuất p95 ≤ 150 ms (**chưa đo**); ghi cấu hình máy | AC-AIM-030 | P | |
| TC-AIM-051 | Performance | Batch inference nhu cầu | 1.000 suất diễn × 5 hạng × 60 ngày | Chạy job inference | Ghi thời gian, RAM; mục tiêu đề xuất ≤ 10 phút (**chưa đo**) | AC-AIM-030 | P | |
| TC-AIM-052 | Performance | Huấn luyện quy mô | Dataset mô phỏng 10 triệu event (≈ 200 run × 50.000 ghế — quy đổi từ mục tiêu nghiên cứu) | Huấn luyện GBM nhu cầu | Ghi thời gian, RAM; cảnh báo nếu vượt timeout 60 phút | BR-AIM-022, AC-AIM-030 | P | |
| TC-AIM-053 | Recovery | Ingest lỗi giữa lô | Job 5 lô, lỗi ở lô 3 | Retry | 5 lô đủ, không trùng, không mất | BR-AIM-029, EC-AIM-015, AC-AIM-029 | I | |
| TC-AIM-054 | Recovery / Security | Artifact sai checksum | Sửa 1 byte artifact PRODUCTION | Nạp khi serving/inference | Không nạp; giữ version đang chạy; cảnh báo; job FAILED `AIM_ARTIFACT_INTEGRITY` | BR-AIM-021, EC-AIM-009, AC-AIM-025 | I | |
| TC-AIM-055 | Integration | Consumer nhận promotion | WRM panel đang dùng hệ số v2 | Promote v3 | Panel dùng hệ số v3 trong ≤ 60 s; dashboard Organizer nhận `ml.forecast_updated` sau batch kế | AC-AIM-022 | I | |
| TC-AIM-056 | Recovery | Xoay salt | Gợi ý tính với salt v1 | Xoay sang v2; GET gợi ý; chạy batch | Trước batch: phổ biến (`reason=COLD_START`); sau batch: cá nhân hóa lại; không join chéo salt | EC-AIM-007, AC-AIM-014 | I | |
| TC-AIM-057 | Positive | Hòa giải dự báo theo khu | Sơ đồ 6 khu, 3 hạng; dự báo cấp suất có sẵn | Inference `groupBy=zone` | Σ khu = tổng suất cho từng quantile; mỗi khu có `zoneId` thuộc phiên bản sơ đồ đang gắn | FEAT-AIM-005, BR-AIM-032, AC-AIM-031 | U | |
| TC-AIM-058 | Boundary | Ghế còn bán theo 8 trạng thái | Khu có 10 ghế mỗi trạng thái (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) | Inference | `sellable=30`; `expectedSold.p90 ≤ 30`; nhu cầu không ràng buộc có thể > 30 | BR-AIM-031, AC-AIM-031 | U | |
| TC-AIM-059 | Positive | Doanh thu theo khu | Dự báo khu + giá theo hạng/khu | Batch doanh thu | Σ khu khớp tổng suất (lệch ≤ số khu × 1 VND); P10 ≤ P50 ≤ P90 | FEAT-AIM-006, AC-AIM-032 | U | |
| TC-AIM-060 | Business rule | Sự kiện tương tự | Danh sách tương tự của X chứa X, 1 sự kiện hủy, 1 đã qua, 1 hết ghế | GET API-AIM-026 không token | 200; không có 4 sự kiện trên; không có trường người dùng | BR-AIM-033, AC-AIM-033 | I | |
| TC-AIM-061 | Security / Positive | Cảnh báo mua bất thường & che chủ thể | Event bot mô phỏng | Chạy chu kỳ; GET API-AIM-017 bằng Operator và Analyst | Có `anomaly_alerts` `ABNORMAL_PURCHASE`; Operator thấy `subjectUserId`; Analyst không có trường này; `predictions` không có dòng `is_alert` mới | BR-AIM-043, AC-AIM-034 | I | |
| TC-AIM-062 | Positive | Dự báo lưu lượng | 3 đợt mở bán sắp tới; 1 sự kiện mới chưa có lịch sử | Batch; GET API-AIM-025 | Quantile đơn điệu; sự kiện mới có cờ `RULE_BASED_FALLBACK`; `signalsUsed` đúng nguồn | FEAT-AIM-014, AC-AIM-035 | I | |
| TC-AIM-063 | Business rule (architecture) | Dự báo lưu lượng không đổi cấu hình | — | Dependency rule: module `ml` không import interface ghi của MOD-05/MOD-14; so sánh cấu hình admit trước/sau batch | Không vi phạm; cấu hình không đổi | BR-AIM-052, AC-AIM-035 | U | |
| TC-AIM-064 | Positive / Business rule | Gợi ý khu vực | Khách A có consent, khách B không; suất `ON_SALE`; một khu chỉ còn ghế lẻ | GET API-AIM-027 `quantity=4` | A `personalized=true`, B `false`; khu chỉ có ghế lẻ không có trong top; số `seat_holds` không đổi; khi không khu nào đủ → `NO_ZONE_AVAILABLE` | BR-AIM-034, BR-AIM-035, AC-AIM-036 | I | |
| TC-AIM-065 | Business rule | Ngưỡng và consent của tín hiệu sở thích | Khách 2 đơn; khách 5 đơn có consent; khách 5 đơn rút consent | Gọi API-AIM-028 | `null`; trọng số Σ\|w\|=1 + `confidence`; `null` trong ≤ 60 s sau khi rút | BR-AIM-036, AC-AIM-037 | I | |
| TC-AIM-066 | Integration (contract) | Tín hiệu không vượt ràng buộc cứng | Tín hiệu ưu tiên khu có ghế lẻ; yêu cầu 4 ghế liền kề | MOD-18/MOD-06 dùng tín hiệu làm prior | Kết quả vẫn là 4 ghế liền kề, ≤ 6 vé/đơn; không thay đổi giá hay thứ tự hàng đợi | BR-AIM-034, AC-AIM-037 | I | |
| TC-AIM-067 | Positive | What-if khuyến mãi | 3 chương trình nháp, nhu cầu có sẵn | POST API-AIM-029 | Có khoảng cho từng chỉ số + tổng hợp + `assumptions`; trạng thái `promotions`/`vouchers` không đổi; có dòng `predictions` `PROMOTION_IMPACT` | BR-AIM-037, AC-AIM-038 | I | |
| TC-AIM-068 | Boundary / Negative | Giới hạn chương trình & kết hợp | 16 chương trình; 2 chương trình `combinable`; `PERCENT=0` | POST API-AIM-029 | 422 `AIM_TOO_MANY_PROMOTIONS`; `INTERACTION_APPROXIMATED` trong `assumptions`; 422 `AIM_PROMOTION_CONFIG_INVALID` | FEAT-AIM-017, EC-AIM-019, AC-AIM-038 | I | |
| TC-AIM-069 | Business rule | Độ co giãn & dữ liệu mỏng | Hạng A 20 ngày bán, 2 mức giá; hạng B 3 ngày; hạng C đổi giá 6 lần/2 ngày | GET API-AIM-030 | A có ước lượng + CI 95%; B `elasticity=null` + `INSUFFICIENT_DATA`; C có `CONFOUNDED`; không có `pricing.price.changed` mới | BR-AIM-038, EC-AIM-020, AC-AIM-039 | U | |
| TC-AIM-070 | Business rule | Định nghĩa lấp đầy | 1.000 ghế: 20 `MAINTENANCE`, 10 `BLOCKED NOT_FOR_SALE`, 5 `BLOCKED INCIDENT`, 50 `RESERVED` có vé mời | Inference lấp đầy | Mẫu số 970; vé mời 50 tách riêng; `expectedAttendance` ≤ vé hợp lệ + 50 | BR-AIM-039, AC-AIM-040 | U | |
| TC-AIM-071 | Positive / Business rule | Giữ ghế liên tục | Chủ thể có 5 hold `EXPIRED` cùng suất/30 phút; chủ thể khác giữ lại cùng ghế 3 lần | Chạy bộ phát hiện | 2 cảnh báo `REPEATED_HOLD` có `ruleCode@version`, ngưỡng, `eventIds`; không hold nào bị hủy bởi AIM | BR-AIM-019, BR-AIM-040, EC-AIM-021, AC-AIM-041 | I | |
| TC-AIM-072 | Positive | Giao dịch bất thường | 6 `payment.payment.failed`/10 phút một chủ thể; 40 `payment.payment.orphaned` một suất trong 15 phút | Chạy bộ phát hiện | `ABNORMAL_TRANSACTION` cho chủ thể; một cảnh báo `SYSTEM_WIDE` cho suất (không 40 cảnh báo) | BR-AIM-040, EC-AIM-022, AC-AIM-042 | I | |
| TC-AIM-073 | Positive | Chuyển nhượng bất thường | Vé qua 3 lần `ticket.ticket.transferred` trong 48 giờ; mua rồi `resale.listing.created` sau 5 phút | Chạy bộ phát hiện | 2 cảnh báo `ABNORMAL_TRANSFER` với bằng chứng chuỗi | BR-AIM-040, AC-AIM-042 | I | |
| TC-AIM-074 | Concurrency / Idempotency | Gộp cảnh báo & outbox | Cảnh báo `OPEN` khóa K | 2 worker cùng tạo cảnh báo K; phát hiện lặp lại 3 lần | Một cảnh báo, `occurrence_count=4`; outbox đúng 1 `ml.anomaly.detected` | BR-AIM-041, BR-AIM-043, AC-AIM-043 | I | |
| TC-AIM-075 | Business rule | Vòng đời & leo thang | Cảnh báo `HIGH` `OPEN` | Chờ 16 phút (đồng hồ giả lập); ack; resolve thiếu `outcome`; resolve đủ | Một thông báo leo thang qua MOD-14, `escalated_at` ghi một lần; 422 khi thiếu `outcome`; `RESOLVED` + audit | BR-AIM-042, AC-AIM-044 | I | |
| TC-AIM-076 | Permission | Quyền xử lý cảnh báo | Cảnh báo `OPEN`/`RESOLVED` | Analyst resolve; Operator assign cho Staff; Operator dismiss cảnh báo `RESOLVED` | 403; 422 `AIM_ALERT_ASSIGNEE_INVALID`; 409 `AIM_ALERT_ALREADY_CLOSED` | PERM-AIM-021, AC-AIM-044 | I | |
| TC-AIM-077 | Business rule | Giám sát xuống cấp | Version có 40 quan sát, kém baseline 25%; version khác 12 quan sát | Job giám sát | Version 1 `DEGRADED` + thông báo, vẫn `PRODUCTION`; version 2 `UNKNOWN` | BR-AIM-044, EC-AIM-024, AC-AIM-045 | I | |
| TC-AIM-078 | Business rule | Chọn nguồn phục vụ | 12 họ ở các tình huống: không `PRODUCTION`, tắt, `FALLBACK_ONLY`, đủ dữ liệu | Gọi serving từng họ | Đúng thứ tự BR-AIM-045; cờ `RULE_BASED_FALLBACK` + `fallbackRule` ở 3 tình huống đầu | BR-AIM-045, AC-AIM-046 | I | |
| TC-AIM-079 | Negative | Fallback thiếu đầu vào | Thể loại mới chưa có đường cong mẫu | Gọi dự báo nhu cầu | `reason=NO_FORECAST`, không có trường số | BR-AIM-045, EC-AIM-029, AC-AIM-046 | U | |
| TC-AIM-080 | Boundary | Biên kỳ báo cáo theo giờ Việt Nam | Lịch DAILY/WEEKLY/MONTHLY; thời điểm 2026-12-31 23:30 UTC+7 và 2027-01-01 00:30 UTC+7 | Scheduler tính kỳ | Event 23:30 thuộc ngày 31/12 và tháng 12; tuần ISO đúng; tháng 2 nhuận/không nhuận đúng số ngày | BR-AIM-048, AC-AIM-047 | U | |
| TC-AIM-081 | Business rule / Integration | Snapshot bất biến & sự kiện hoàn tất | Run tháng 11 `SUCCEEDED`; refund muộn thuộc tháng 11 đến sau | Đọc run cũ; chạy lại tháng 11 | Run cũ không đổi; run mới có số mới, run cũ `is_superseded=true`; mỗi run một `report.run.completed`; MOD-14 nhận event | BR-AIM-047, EC-AIM-026, AC-AIM-047 | I | |
| TC-AIM-082 | Permission | Scope báo cáo | Organizer org A, Analyst cấp tổ chức, Operator | Chạy mẫu với `organizationId` B; Analyst liệt kê mẫu; Operator chạy `REVENUE_SUMMARY` | 404; danh sách không có mẫu ngoài `allowed_roles`; 404/403 theo quy ước scope | BR-AIM-046, AC-AIM-048 | I | |
| TC-AIM-083 | Positive | Xuất 3 định dạng | Run 1.000 dòng tiếng Việt có dấu | Xuất CSV, XLSX, PDF | CSV mở đúng dấu (BOM); XLSX/PDF có watermark; tổng trong file = `summary` của run | BR-AIM-049, AC-AIM-049 | I | |
| TC-AIM-084 | Boundary / Security | Giới hạn, hết hạn, audit | Run 300.000 dòng | Xuất PDF; tải sau 20 phút bằng link cũ; tải sau 8 ngày; đổi role người dùng rồi tải | 422 `AIM_REPORT_TOO_LARGE`; link cũ bị từ chối, API-AIM-041 cấp link mới; 410 `AIM_EXPORT_EXPIRED`; 404 sau khi mất quyền; mỗi lần tải thành công có 1 dòng audit | BR-AIM-049, EC-AIM-027, AC-AIM-049 | I | |
| TC-AIM-085 | Positive | Định nghĩa chỉ số dashboard | Fixture event: 100 vé bán, 5 hoàn tiền thành công, voucher, phí | GET API-AIM-042, 043 | Doanh thu gộp/ròng, vé bán đúng công thức BR-AIM-051; dashboard và file xuất cùng số | BR-AIM-051, AC-AIM-050 | I | |
| TC-AIM-086 | Recovery / Idempotency | Projection idempotent & replay | Read model đã dựng | Gửi lại 1.000 event trùng; xóa và replay toàn bộ | Số liệu không đổi; `processed_events` chặn trùng | BR-AIM-050, EC-AIM-028, AC-AIM-050 | I | |
| TC-AIM-087 | Permission / Positive | Dashboard doanh thu kế toán | Accountant org A; dữ liệu org A, B | GET API-AIM-044 | Chỉ org A; tổng theo hạng/khu/kênh khớp tổng; có nhãn đối soát MOD-08 | BR-AIM-046, BR-AIM-051, AC-AIM-051 | I | |
| TC-AIM-088 | Integration | Promotion qua engine phê duyệt | Version `EVALUATED`; stub engine MOD-01 | Đề xuất; phát `identity.approval.approved`; lặp event; ca khác phát `rejected`; ca approver = trainer | `approval_request_id` lưu; `PRODUCTION` + 1 `ml.model.promoted` (event lặp không tạo thêm); `REJECTED` có lý do; approver trùng → giữ `PENDING_APPROVAL`, log `AIM_SOD_VIOLATION` | BR-AIM-011, BR-AIM-012, AC-AIM-052 | I | |
| TC-AIM-089 | Performance | Xuất báo cáo lớn | Run 500.000 dòng | Xuất XLSX | Ghi thời gian, RAM; mục tiêu đề xuất ≤ 5 phút (**chưa đo**); ghi cấu hình máy | FEAT-AIM-025 | P | |
| TC-AIM-090 | Performance | Chu kỳ chấm điểm bất thường | 200.000 chủ thể hoạt động trong cửa sổ (quy đổi từ mục tiêu nghiên cứu 200.000 người truy cập) | Chạy `AnomalyScoringService` | Ghi thời gian/chu kỳ, CPU; mục tiêu đề xuất < 5 phút để không chạy chồng (**chưa đo**) | FEAT-AIM-008, 020 | P | |
| TC-AIM-091 | Business rule | Sơ đồ mới sau khi bán (WF21) | Dự báo theo khu của phiên bản sơ đồ v1 | Phát `venue.seat_map_version.published` v2 cho suất | Dự báo theo khu v1 hết hạn ngay; batch kế dùng khu v2; gợi ý khu không trả khu v1 | BR-AIM-032, EC-AIM-017 | I | |

## Độ phủ

| Loại | TC |
|---|---|
| Positive | 001, 006, 011, 015, 018, 020, 025, 028, 030, 033, 040, 042, 057, 059, 061, 062, 064, 067, 071, 072, 073, 083, 085, 087 |
| Negative | 007, 010, 013, 036, 038, 043, 068, 079 |
| Boundary | 003, 016, 021, 031, 058, 068, 080, 084 |
| Permission / SoD / Security | 002, 005, 019, 024, 039, 047, 048, 049, 061, 076, 082, 084, 087 |
| Business rule | 008, 017, 023, 026, 027, 029, 032, 034, 037, 044, 045, 046, 060, 063, 064, 065, 069, 070, 071, 075, 077, 078, 081, 091 |
| Integration | 004, 055, 066, 081, 088 |
| Concurrency | 041, 074 |
| Recovery | 014, 053, 054, 056, 086 |
| Performance | 050, 051, 052, 089, 090 |
| Đánh giá mô hình (M) | 012, 022, 035 |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-040 | SEC-033 | Dùng role Analyst truy vấn báo cáo và kiểm tra tập huấn luyện | Chỉ dữ liệu tổng hợp hoặc ẩn danh, không có email hay số điện thoại gốc | Planned |

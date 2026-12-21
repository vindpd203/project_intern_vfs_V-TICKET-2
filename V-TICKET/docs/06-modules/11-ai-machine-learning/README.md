# MOD-11 — AI & Machine Learning (AIM)

> Dự báo và phân tích **mang tính tư vấn (advisory)** cho BTC, vận hành và khách hàng: dự báo nhu cầu/doanh thu/thời điểm bán hết/lưu lượng/lấp đầy, gợi ý sự kiện và khu vực, phân tích khuyến mãi và giá, phát hiện bất thường và cảnh báo rủi ro, phân nhóm khách, dự báo bỏ hàng đợi; vòng đời dữ liệu → huấn luyện → đánh giá → phiên bản → phê duyệt → giám sát → rollback/dự phòng theo quy tắc; và **khung báo cáo dùng chung** (báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF, dashboard phân tích, tổng kết sau sự kiện).
> Nhóm **E. AI, phân tích & xử lý sự cố** · Ưu tiên: **Phase 5 — Nghiên cứu chuyên sâu** · MOD cũ: MOD-13 · Nguồn đặc tả: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) §IV M11 (mục 11.1–11.5) và §V.3 (Dashboard & báo cáo dùng chung) · Mindmap gốc (đánh số cũ, phân loại MVP/P1/P2) chỉ ghi "AI/ML hoãn sang P1/P2".
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có source code, chưa có database.

## 1. Thông tin module

| Mục | Nội dung |
|---|---|
| Module ID | MOD-11 |
| Mã | AIM |
| Tên EN | AI & Machine Learning |
| Tên VN | Trí tuệ nhân tạo & Học máy |
| Nhóm | E. AI, phân tích & xử lý sự cố |
| Bounded context | Intelligence ([domain-model §1](../../08-system-design/domain-model.md)) |
| Bảng sở hữu | `ml_datasets`, `ml_models`, `ml_model_versions`, `predictions`; theo đặc tả v2: `anomaly_alerts`, `report_definitions`, `report_runs`, `report_exports` (đã có trong domain-model) và read model `analytics_daily_facts` (đề xuất, chờ domain-model) |
| Runtime | (1) Module `ml` trong Express monolith: registry, API, phục vụ dự báo, phê duyệt. (2) **Pipeline Python offline** tách riêng: trích xuất, làm sạch, feature, huấn luyện, đánh giá, batch inference |
| Ưu tiên | Phase 5 (khung báo cáo có thể cần sớm hơn — OD-AIM-8) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. 5W1H

| Câu hỏi | Trả lời |
|---|---|
| What | 26 chức năng: dữ liệu (thu thập, làm sạch, feature), mô hình (huấn luyện, đánh giá, phiên bản, giám sát, dự phòng theo quy tắc), dự báo/phân tích (nhu cầu, doanh thu, bán hết, lưu lượng, lấp đầy, khuyến mãi, giá), gợi ý (sự kiện, khu vực, tín hiệu sở thích ghế), bất thường & cảnh báo rủi ro, báo cáo & dashboard |
| Why | Chính sách bán vé đang "dựa trên cảm tính" (mindmap gốc (đánh số cũ) §1); BTC cần ước lượng nhu cầu, doanh thu, thời điểm bán hết; vận hành cần phát hiện bot/bất thường; khách cần gợi ý phù hợp |
| Who | Theo đặc tả v2: Customer, Organizer, Analyst, Operator. Chi tiết: Analyst (xây dữ liệu, huấn luyện, đánh giá, đề xuất, báo cáo bút danh), Organizer (dự báo, báo cáo, dashboard sự kiện của mình), Admin (duyệt promotion qua hộp phê duyệt MOD-01, rollback), Venue Manager (khối lấp đầy), Operator (cảnh báo bất thường, hàng đợi, rollback khẩn cấp), Accountant (dự báo doanh thu), Customer/Guest (gợi ý), Super Admin (kill switch, retention) |
| When | Batch: dataset hằng ngày, huấn luyện theo yêu cầu/hằng tuần, inference mỗi giờ khi suất diễn `ON_SALE`; anomaly mỗi 5 phút trong đợt mở bán; gợi ý tính lại hằng ngày |
| How | Event log + dữ liệu mô phỏng (MOD-19) → bút danh hóa → dataset bất biến → feature as-of → mô hình baseline/cải tiến → đánh giá theo thời gian → phê duyệt → batch predictions ghi qua API ingest |
| Input | `domain_events` (shared kernel), `sim.runs`/`sim.run_events` (MOD-19, chỉ đọc), metadata sự kiện (EVT), bảng giá (PRC), consent (ACC) |
| Output | `predictions` (có khoảng P10/P50/P90, version, cờ chất lượng dữ liệu), `anomaly_alerts`, gợi ý, báo cáo phân nhóm, `report_runs`/`report_exports`; event `ml.model.promoted`, `ml.anomaly.detected`, `report.run.completed` |
| Permission | `ml_*`, `prediction.*`, `recommendation.*`, `customer_segment.read`, `anomaly_alert.*`, `zone_recommendation.read`, `promotion_impact.simulate`, `report.*`, `analytics_dashboard.read` — [roles-permissions.md](roles-permissions.md) |
| Constraint | Advisory only — **không tự động đổi giá, ghế, hàng đợi** (BR-AIM-001); Analyst chỉ thấy dữ liệu bút danh/tổng hợp (BR-AIM-002); INV-012, INV-013 |
| Exception | Cold start, lệch phân phối mô phỏng–thực tế, rò rỉ dữ liệu tương lai (leakage), job huấn luyện lỗi, artifact sai checksum |
| Recovery | Rollback phiên bản, kill switch theo họ mô hình, fallback baseline, job lease + retry idempotent |
| Testing | [test-cases.md](test-cases.md), [benchmark-plan.md](benchmark-plan.md) |
| Dependency | Shared kernel event log, TWN, EVT, MAP, BKG, WRM, PAY, TKT, RSL, PRC, RCV, ACC (consent, engine phê duyệt), OPS (scheduler, Notification Center); consumer: FAE, REC, SSA — [dependencies.md](dependencies.md) |

## 3. Trung thực về dữ liệu (cold start & synthetic bias)

- Dự án **chưa có dữ liệu bán vé thật**. Giai đoạn đầu mọi mô hình huấn luyện trên dữ liệu **mô phỏng** (MOD-19, PRNG có seed) và dữ liệu sinh từ load test (MOD-13, nếu được gắn nhãn).
- Dữ liệu mô phỏng phản ánh **giả định** của người viết kịch bản (phân phối khách, độ nhạy giá) → mô hình học lại giả định đó (**synthetic-data bias**). Chỉ số đánh giá trên dữ liệu mô phỏng **không** chứng minh độ chính xác trên thị trường thật.
- Biện pháp: gắn nhãn nguồn dữ liệu (BR-AIM-006), cảnh báo trên UI khi mô hình chủ yếu học từ dữ liệu mô phỏng (BR-AIM-007), cold-start fallback có cờ `INSUFFICIENT_DATA` (BR-AIM-008), đánh giá lại trên dữ liệu thật ngay khi có (benchmark-plan §5).

## 4. Chức năng (26 feature)

| # | FEAT | Chức năng | Baseline đề xuất | Cải tiến đề xuất | Ưu tiên |
|---|---|---|---|---|---|
| 1 | FEAT-AIM-001 | Thu thập dữ liệu | — | — | Phase 5 — lõi |
| 2 | FEAT-AIM-002 | Làm sạch dữ liệu | — | — | Phase 5 — lõi |
| 3 | FEAT-AIM-003 | Feature Engineering | — | — | Phase 5 — lõi |
| 4 | FEAT-AIM-004 | Huấn luyện mô hình | — | — | Phase 5 — lõi |
| 5 | FEAT-AIM-005 | Dự báo nhu cầu | Seasonal naive / đường cong bán mẫu | Gradient boosting quantile | Phase 5 — lõi |
| 6 | FEAT-AIM-006 | Dự báo doanh thu | Nhu cầu baseline × giá | Tổng hợp từ quantile nhu cầu × bảng giá | Phase 5 — lõi |
| 7 | FEAT-AIM-007 | Dự báo thời điểm bán hết | Ngoại suy tuyến tính vận tốc bán | Đường cong tích lũy từ quantile nhu cầu | Phase 5 — lõi |
| 8 | FEAT-AIM-008 | Phát hiện bất thường | Robust z-score (MAD) | Isolation Forest | Phase 5 — lõi |
| 9 | FEAT-AIM-009 | Gợi ý sự kiện | Phổ biến theo thể loại/khu vực | Hybrid item-item co-occurrence + content | Phase 5 — mở rộng |
| 10 | FEAT-AIM-010 | Phân nhóm khách hàng | RFM theo ngũ phân vị | k-means trên RFM + hành vi | Phase 5 — mở rộng |
| 11 | FEAT-AIM-011 | Dự báo bỏ hàng đợi | Tỷ lệ bỏ theo nhóm vị trí | Logistic regression | Phase 5 — mở rộng |
| 12 | FEAT-AIM-012 | Đánh giá mô hình | — | — | Phase 5 — lõi |
| 13 | FEAT-AIM-013 | Quản lý phiên bản mô hình (phê duyệt qua engine MOD-01) | — | — | Phase 5 — lõi |
| 14 | FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Đợt bán tương tự | Gradient boosting quantile | Phase 5 — mở rộng |
| 15 | FEAT-AIM-015 | Gợi ý khu vực ngồi | Điểm giá trị + còn ghế liền kề | + tín hiệu sở thích (có consent) | Phase 5 — mở rộng |
| 16 | FEAT-AIM-016 | Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế | Phổ biến chung | Conditional logit co về mức chung | Phase 5 — mở rộng |
| 17 | FEAT-AIM-017 | Dự báo tác động khuyến mãi | Tỷ lệ dùng lịch sử | Gradient boosting + Monte Carlo | Phase 5 — mở rộng |
| 18 | FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Không kết luận | Hồi quy log-log hiệu ứng cố định | Phase 5 — mở rộng |
| 19 | FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Tỷ lệ có mặt mặc định | Beta-Binomial | Phase 5 — mở rộng |
| 20 | FEAT-AIM-020 | Bộ phát hiện bất thường nghiệp vụ (giữ ghế liên tục, giao dịch, chuyển nhượng) | Quy tắc ngưỡng | — | Phase 5 — lõi |
| 21 | FEAT-AIM-021 | Cảnh báo rủi ro cho bộ phận vận hành | — | — | Phase 5 — lõi |
| 22 | FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | — | — | Phase 5 — lõi |
| 23 | FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu | Registry quy tắc theo họ | — | Phase 5 — lõi |
| 24 | FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | — | — | Phase 5 — lõi |
| 25 | FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | — | — | Phase 5 — lõi |
| 26 | FEAT-AIM-026 | Dashboard phân tích & tổng kết sau sự kiện | — | — | Phase 5 — lõi |

FEAT-AIM-010 (phân nhóm) và FEAT-AIM-011 (bỏ hàng đợi) không có trong đặc tả v2 mục 11 — giữ lại, đánh dấu "ngoài đặc tả v2" ([features.md §Ánh xạ đặc tả v2](features.md)). Dashboard vận hành của từng module do module đó sở hữu; dashboard kỹ thuật/hệ thống thuộc MOD-14.

Chi tiết: [features.md](features.md), thuật toán: [algorithms.md](algorithms.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Batch training/inference offline (Python) | Online learning, deep learning, LLM |
| Registry mô hình trong bảng AIM | MLflow/feature store chuyên dụng (cân nhắc sau — OD-AIM-3) |
| Dự báo hiển thị cho người duyệt | Tự động định giá, tự động khóa tài khoản, tự động sắp xếp hàng đợi |
| Gợi ý sự kiện, sự kiện tương tự, gợi ý khu vực; tín hiệu sở thích ghế (API-AIM-028) | Chọn ghế cụ thể/đề xuất ghế (thuộc MOD-18 REC, MOD-06 SSA) |
| Khung báo cáo, xuất file, dashboard phân tích | Dashboard vận hành của module nghiệp vụ; dashboard kỹ thuật (MOD-14); quyết định hạn chế khách (MOD-16, MOD-01) |
| Dữ liệu bút danh, tổng hợp | Huấn luyện trên PII thô, bán/chia sẻ dữ liệu ra ngoài |

## 6. Input / Output

| Loại | Nội dung |
|---|---|
| Input | `domain_events` (booking, payment, queue, catalog, resale…), `sim.*` (chỉ đọc), `events/performances/ticket_tiers` (EVT), `price_tables` (PRC), consent cá nhân hóa (ACC) |
| Output | `ml_datasets`, `ml_model_versions` (artifact, metrics), `predictions`, `anomaly_alerts`, `report_*`; event `ml.model.promoted`, `ml.anomaly.detected`, `report.run.completed`; WebSocket `ml.anomaly_detected`, `ml.alert_updated`, `report.run_completed`, `report.export_ready` |

## 7. Quyết định còn mở

| # | Quyết định | Đề xuất |
|---|---|---|
| OD-AIM-1 | Vị trí mã Python pipeline | Thư mục riêng cùng cấp `V-TICKET/Backend` (ví dụ `V-TICKET/ML`) — chưa tạo |
| OD-AIM-2 | Lưu artifact/dataset | Volume Docker cục bộ (dev) → object storage tương thích S3 (sau) |
| OD-AIM-3 | Registry: bảng AIM vs MLflow | Bảng AIM (ít phụ thuộc); MLflow chỉ để theo dõi thử nghiệm nếu cần |
| OD-AIM-4 | Nơi lưu consent cá nhân hóa | MOD-01 ACC (AIM chỉ đọc) |
| OD-AIM-5 | Schema PostgreSQL cho bảng AIM | Schema `ml` riêng, DB role chỉ đọc `sim` và view bút danh |
| OD-AIM-6 | Mô hình nền tảng dùng dữ liệu nhiều tổ chức | Chỉ feature tổng hợp liên tổ chức; cần điều khoản dữ liệu với BTC |
| OD-AIM-7 | Ngưỡng tỷ lệ dữ liệu mô phỏng cho mô hình hướng khách hàng | 0.5 (BR-AIM-007) |
| OD-AIM-8 | Khung báo cáo dùng chung (FEAT-AIM-024..026) có cần trước Phase 5 không (đặc tả §V.3 là chức năng dùng chung, WF30 có phần Phase 2) | Trước Phase 5 dùng báo cáo riêng của MOD-02/MOD-08/MOD-09; cân nhắc kéo FEAT-AIM-024, 025 lên sớm nếu nhiều module cần xuất file |
| OD-AIM-9 | Thời hạn lưu `anomaly_alerts` đã đóng (làm nhãn huấn luyện) | Đề xuất `ml.prediction_retention_days` × 4; cần đối chiếu chính sách lưu trữ ở data-protection |
| OD-AIM-10 | Thư viện render XLSX/PDF | Chọn khi bắt đầu Phase 5 (technical-design §12) |
| OD-AIM-11 | Nguồn lượt xem trang cho tỷ lệ chuyển đổi và dự báo lưu lượng | Bộ đếm tổng hợp do MOD-14 cung cấp; chưa có thì hiển thị "Chưa có dữ liệu lượt xem" |

## 8. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | FEAT-AIM-001..026 (26) + ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-AIM-001..025 (25) |
| [business-rules.md](business-rules.md) | BR-AIM-001..052 (52) |
| [use-cases.md](use-cases.md) | UC-AIM-001..019 (19) |
| [user-stories.md](user-stories.md) | US-AIM-001..036 (36) |
| [workflows.md](workflows.md) | WF-AIM-001..010 (10; WF-AIM-005 Deprecated → WF-AIM-007); liên kết WF06, WF09, WF21, WF26, WF30 |
| [state-machine.md](state-machine.md) | Dataset, Model Version, Anomaly Alert (`anomaly_alerts`), Report Definition, Report Run, Report Export |
| [data-model.md](data-model.md) | 8 bảng sở hữu + 1 read model đề xuất |
| [api-specification.md](api-specification.md) | API-AIM-001..046 (46; API-AIM-013 Deprecated) |
| [ui-ux.md](ui-ux.md) | SCR-AIM-001..021 (21, cột Portal; SCR-AIM-006 Deprecated) |
| [validations.md](validations.md) | Kiểm tra theo tầng |
| [edge-cases.md](edge-cases.md) | EC-AIM-001..030 (30) |
| [dependencies.md](dependencies.md) | Upstream/downstream |
| [test-cases.md](test-cases.md) | TC-AIM-001..091 (91, dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-AIM-001..052 (52) |
| [technical-design.md](technical-design.md) | Kiến trúc pipeline, serving, bảo mật |
| [algorithms.md](algorithms.md) | A1–A7 + A8–A15 (đặc tả v2): mô hình, baseline vs cải tiến, pseudocode |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp huấn luyện/suy luận |
| [benchmark-plan.md](benchmark-plan.md) | Dataset, metric, quy trình đánh giá (chưa có kết quả) |

## 9. Liên kết

- Luồng tổng thể: [WF26 (WF-GEN-026)](../../07-workflows/wf26-anomaly-detection.md), [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md) · Phê duyệt: [MOD-01](../01-account-identity/README.md) · Notification/Scheduler: [MOD-14](../14-infrastructure-devops/README.md) · Đề xuất ghế: [MOD-18](../18-explainable-recommendation/README.md)
- Mô phỏng: [MOD-19 Event Digital Twin](../19-event-digital-twin/README.md), [11-algorithms/simulation.md](../../11-algorithms/simulation.md)
- Phòng thí nghiệm: [MOD-13](../13-performance-laboratory/README.md) · Định giá: [MOD-07](../07-dynamic-pricing/README.md) · Hàng đợi: [MOD-05](../05-virtual-waiting-room/README.md) · Công bằng: [MOD-16](../16-fair-access-engine/README.md)
- Bảo vệ dữ liệu: [data-protection.md](../../15-security/data-protection.md) · Role: [analyst.md](../../05-roles-permissions/analyst.md)
- ADR: [ADR-010 Simulation data isolation](../../18-decisions/ADR-010-simulation-data-isolation.md)

### Nghiệm thu lát cắt đầu tiên

Dùng TC-AIM-001/002 để kiểm nguồn dữ liệu và PII trước khi huấn luyện. Ghi khoảng thời gian, version và tập đánh giá tách khỏi dữ liệu học. Khi dự báo thiếu, tiếp tục đường đặt vé không phụ thuộc mô hình. Không cho mô hình sửa tồn.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

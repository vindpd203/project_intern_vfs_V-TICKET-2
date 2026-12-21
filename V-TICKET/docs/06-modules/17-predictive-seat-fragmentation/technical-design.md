# Technical Design — MOD-17 FRG

> Phân biệt: **[Đã chốt]** = theo quyết định đã Accepted (ADR-001, ADR-002, ADR-006 từ mindmap); **[Đề xuất]** = chưa chốt, cần ADR/PoC.

## 1. Problem

Đo và dự báo phân mảnh tồn kho ghế (tới 50.000 ghế/suất — mục tiêu nghiên cứu, chưa kiểm chứng) mà **không** ảnh hưởng luồng giữ ghế cạnh tranh cao (10.000 người cùng đặt một ghế — mục tiêu nghiên cứu), đồng thời cung cấp một hàm Δ phân mảnh đủ nhanh để SSA gọi cho mọi ứng viên.

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| `fragmentation` core (thư viện allocation, TypeScript thuần) | `computeSegments`, `detectOrphans`, `groupSizeDistribution`, `sellabilityTable`, `expectedLostRevenue`, `evaluateImpact`, `riskLevels`; thêm theo đặc tả v2: `servableGroups`, `rowSplitStats`, `zoneStats`, `compareOptions` (kèm `tieBreakKey`), `suggestAlternatives`, `groupDemandForecast`, `compareSummaries`, `alertDecision` (hàm thuần quyết định mở/đóng cảnh báo từ chuỗi chỉ số khu vực). Không phụ thuộc Express/pg | [Đề xuất] ADR-009; vị trí thư viện (`packages/allocation` theo mindmap vs trong `V-TICKET/Backend`) là quyết định mở |
| `FragmentationModule` (Express, trong modular monolith) | Controller API-FRG-*, `SnapshotService`, `RecommendationService`, `PolicyService`, `AlertService` (FEAT-FRG-010), `ComparisonService` (FEAT-FRG-012), event consumers, WS publisher; ghi audit qua `AuditService` (kernel `audit_logs`) | [Đã chốt] kiến trúc Modular Monolith (ADR-001); chi tiết module [Đề xuất] |
| Ports đọc | `SeatInventoryReadPort` (BKG), `SeatMapReadPort` (MAP), `PriceReadPort` (PRC), `CatalogReadPort` (EVT), `DemandForecastPort` (AIM, Phase 5) | [Đề xuất] |
| Ports cung cấp (in-process) | `FragmentationImpactPort` (`evaluate`, `compareOptions`) cho SSA/GSO/TWN; `FragmentationAlternativesPort` (`suggest`) cho SSA/REC; `FragmentationSnapshotPort` (`requestContextSnapshot`) cho GSO/RCV | [Đề xuất] |
| Thông báo | FRG **không** gửi thông báo trực tiếp: phát `fragmentation.alert.raised`/`resolved`, `fragmentation.recommendation.proposed` qua outbox và cung cấp template `FRG_ZONE_ALERT`, `FRG_RECOMMENDATION_PROPOSED` cho Notification Center MOD-14 | [Đã chốt] theo spec-v2-mapping §4 |
| Job | `frg.snapshot.run`, `frg.snapshot.watchdog`, `frg.recommendation.expire`, `frg.retention.purge`, `frg.alert.evaluate` (consumer sau snapshot) trên job runner của OPS | [Đề xuất] |
| Lưu trữ | PostgreSQL bảng `fragmentation_*` (JSONB cho segments/heatmap) | [Đã chốt] PostgreSQL (ADR-002); schema [Đề xuất] |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Quyết định |
|---|---|---|---|
| A. Snapshot định kỳ + hàm Δ cục bộ (chọn) | Không đụng đường găng; Δ cho SSA tính O(segment) | Heatmap trễ ≤ 1 chu kỳ | [Đề xuất] chọn |
| B. Duy trì segment index tăng dần theo từng event `booking.*` | Gần thời gian thực | Phức tạp, phải xử lý event lệch thứ tự, trạng thái trong bộ nhớ khó phục hồi | Xem xét sau Phase 3 nếu benchmark cho thấy cần |
| C. Tính trực tiếp bằng SQL (window function `LAG/LEAD` theo hàng) | Không chuyển dữ liệu ra app | Khó tái dùng trong SSA/TWN, khó test thuật toán | Chỉ dùng làm truy vấn đối chiếu trong test |
| D. Lưu segment thành bảng con (1 dòng/segment) | Truy vấn linh hoạt | Hàng chục nghìn INSERT mỗi snapshot | Chỉ khi JSONB > 1 MB (OD-FRG-03) |

## 4. Data flow

`booking.*` → consumer đánh dấu dirty (cờ in-memory theo `performanceId`; mất cờ khi restart không gây sai vì scheduler còn so `inventory_watermark` hiện tại với snapshot trước) → scheduler tick → `SnapshotService` mở tx read-only → nạp hàng theo section (stream, không nạp cả 50.000 ghế vào một mảng đối tượng nặng: dùng typed array `Uint8Array` trạng thái theo thứ tự hàng) → core tính → ghi kết quả + outbox → WS.

## 5. Concurrency & transaction

- Đọc: `BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY` — MVCC của PostgreSQL không chặn writer của BKG (BR-FRG-001, BR-FRG-011).
- Ghi: unique partial index chống 2 job; quyết định đề xuất dùng optimistic lock `version`.
- Khi có read replica (chưa có trong Phase 3), ưu tiên đọc replica — lag ghi vào `as_of`.
- Cảnh báo: unique partial index `ux_frg_alert_open` chống trùng khi hai consumer xử lý song song; xác nhận dùng optimistic lock `version`.
- `POST_CHANGE`: không bao giờ tái dùng snapshot đã bắt đầu đọc trước khi lô/phương án hoàn tất (BR-FRG-028) — nâng `PENDING` hoặc `followup_request`.
- `compareOptions`/`suggest` đọc trạng thái hàng do caller truyền vào (SSA đã đọc trong cùng lượt chấm điểm), không mở transaction riêng → không thêm tải DB vào đường giữ ghế.

## 6. Caching

| Cache | Key | Invalidate |
|---|---|---|
| Adjacency/row layout | `seat_map_version_id` | Không cần (version bất biến — INV-008) |
| Sellability table E(L) | `snapshotId` | Theo snapshot |
| Heatmap response | `ETag = snapshotId` | Snapshot mới |

Redis chưa dùng (ADR-008 chờ PoC-01); cache in-process đủ cho modular monolith một instance.

## 7. Error handling

Lỗi domain → problem+json `FRG_*`; lỗi job → `FAILED` + `failure_reason` + retry có backoff (10 s, 30 s, 90 s); assert thư viện (0 ≤ E ≤ L, tổng đếm khớp) vi phạm → `VALIDATION_FAILED` + cảnh báo (bug, không retry).

## 8. Security

RBAC scope theo [roles-permissions.md](roles-permissions.md); không PII (BR-FRG-016); DB role `frg_app` chỉ SELECT bảng BKG/MAP; audit các hành động on-demand, quyết định, đổi policy, export ([audit-logging.md](../../15-security/audit-logging.md)).

## 9. Performance, scalability, observability

| Hạng mục | Thiết kế |
|---|---|
| Mục tiêu (nghiên cứu, chưa đo) | Snapshot 50.000 ghế ≤ 2 s; `evaluateImpact` p95 ≤ 1 ms; xem [benchmark-plan.md](benchmark-plan.md) |
| Scalability | Snapshot tuyến tính theo số ghế; song song theo section nếu cần; nhiều performance chạy trên nhiều worker |
| Metrics | `frg_snapshot_duration_seconds` (histogram), `frg_snapshot_failures_total{reason}`, `frg_snapshot_staleness_seconds`, `frg_impact_eval_duration_seconds`, `frg_orphan_rate{performance}`, `frg_recommendations_total{type,status}`, `frg_alerts_open{performance}`, `frg_alerts_total{status}`, `frg_alternatives_duration_seconds`, `frg_alternatives_windows_scanned` |
| Logs/Tracing | Trace span `frg.snapshot` với `performanceId`, `snapshotId`; không log danh sách ghế đầy đủ |

## 10. Patterns & SOLID

| Pattern / Nguyên tắc | Áp dụng |
|---|---|
| Functional core / imperative shell | Core thuần trong thư viện; Express chỉ I/O |
| Ports & Adapters | Read ports cho BKG/MAP/PRC/EVT/AIM — test bằng fake |
| Strategy | `SellabilityModel` (`StatisticalDpModel` Phase 3, `MlDemandModel` Phase 5 từ AIM); `GroupDemandSource` (`Statistical`, `Assumed`, `AimModel`) |
| Specification / Rule engine nhỏ | Mỗi loại đề xuất là một `RecommendationRule` độc lập (OCP: thêm luật không sửa luật cũ) |
| Outbox | Phát `fragmentation.*` an toàn (ADR-007 đề xuất) |
| SRP / DIP | Service tách snapshot / recommendation / policy; phụ thuộc interface port, không phụ thuộc mô hình dữ liệu của BKG |

## 11. Quyết định mở

| ID | Câu hỏi | Phương án | Đề xuất |
|---|---|---|---|
| OD-FRG-01 | ~~Ưu tiên: mindmap gốc (đánh số cũ) xếp FRG là P2 nhưng SSA cần tiêu chí Fragmentation~~ | — | **Đã đóng** theo đặc tả v2: FRG và SSA cùng Phase 3; hàm đếm ghế lẻ là lát cắt cần trong cùng phase ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) |
| OD-FRG-02 | ~~Bổ sung `fragmentation_recommendations`, `fragmentation_policies` vào domain model~~ | — | **Đã đóng**: domain-model §7 đã chấp nhận ở mức đề xuất |
| OD-FRG-03 | Lưu segment dạng JSONB hay bảng con | Theo kích thước đo ở benchmark | JSONB trước, đo rồi quyết |
| OD-FRG-04 | Prior phân bố nhóm mặc định | Giá trị giả định trong features.md vs số liệu từ mô phỏng TWN | Hiệu chỉnh bằng TWN trước khi dùng thật |
| OD-FRG-05 | Khi cổng đối chiếu FRG quá hạn | Dùng cùng hàm thuần và snapshot cho Δ và khóa hòa trong toàn pool | Theo [BR-SSA-032](../06-smart-seat-allocation/business-rules.md), ghi LOCAL. Giữ nguyên trọng số và tiêu chí |
| OD-FRG-06 | Bổ sung `fragmentation_alerts` và cột `context_type`, `context_ref`, `followup_request` của `fragmentation_snapshots` vào domain model | (a) Bảng riêng (chọn); (b) lưu cảnh báo trong JSONB snapshot (không có vòng đời, không xác nhận được) | (a) — cần cập nhật [domain-model.md](../../08-system-design/domain-model.md) §7, ERD, data-dictionary |
| OD-FRG-07 | Ngưỡng "chất lượng tương đương" để áp quy tắc hòa A/B (BR-FRG-023) | (a) Dùng ngưỡng ε đa dạng hóa của SSA; (b) FRG tự định nghĩa ngưỡng | (a) theo [SSA §5.5](../06-smart-seat-allocation/algorithms.md), dự thảo v3. Khóa FRG áp trước đa dạng hóa trong pool |
| OD-FRG-08 | Phạm vi tìm phương án thay thế với hàng rất dài (sân vận động) | Cùng section (mặc định) vs giới hạn số hàng lân cận | Quyết định sau TC-FRG-072 (đo số cửa sổ và latency) |
| OD-FRG-09 | Cảnh báo theo tier khi section chứa nhiều tier | Chỉ section (đơn giản) vs cả section và tier | Hỗ trợ cả hai qua `zone_type`; mặc định chỉ đánh giá section, bật tier qua policy nếu cần (chưa có khóa policy — thêm khi có nhu cầu thực tế) |

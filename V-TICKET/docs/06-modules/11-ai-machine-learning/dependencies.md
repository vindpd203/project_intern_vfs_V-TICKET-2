# Dependencies — MOD-11 AI & Machine Learning (AIM)

> Tổng thể: [module-dependencies.md](../module-dependencies.md). AIM là module **chỉ đọc** đối với dữ liệu nghiệp vụ; output của AIM là dự báo tư vấn.

```mermaid
flowchart LR
    EL["Shared kernel domain_events"] -->|"view bút danh"| AIM["MOD-11 AIM"]
    TWN["MOD-19 TWN sim schema"] -->|"read-only, simulation.run.completed"| AIM
    LAB["MOD-13 LAB"] -->|"lab.run.completed (tùy chọn)"| AIM
    EVT["MOD-02 EVT"] -->|"metadata, catalog events"| AIM
    PRC["MOD-07 PRC"] -->|"price_history, pricing.price.changed"| AIM
    ACC["MOD-01 ACC"] -->|"consent cá nhân hóa"| AIM
    WRM["MOD-05 WRM"] -->|"trạng thái hàng đợi (đọc)"| AIM
    OPS["MOD-14 OPS"] -->|"jobs, storage, alerts"| AIM
    AIM -->|"dự báo (đọc)"| EVTD["Organizer dashboard"]
    AIM -->|"ml.model.promoted"| PRC
    AIM -->|"cảnh báo"| OC["Operations Center"]
    AIM -->|"gợi ý"| CP["Customer portal"]
    ACC -->|"identity.approval.approved/rejected"| AIM
    AIM -->|"ml.anomaly.detected"| FAE["MOD-16 FAE"]
    AIM -->|"API-AIM-028 tín hiệu sở thích ghế"| REC["MOD-18 REC, MOD-06 SSA"]
    AIM -->|"report.run.completed"| OPS
    BKG["MOD-04 BKG, MOD-08 PAY, MOD-09 TKT, MOD-10 RSL"] -->|"domain events, ReportDataProvider"| AIM
    RCV["MOD-12 RCV"] -->|"recovery.incident.*, ReportDataProvider"| AIM
    MAP["MOD-03 MAP"] -->|"venue.seat_map_version.published, khu vực"| AIM
```

> Cạnh mới theo đặc tả v2 (Phase 5): phê duyệt qua MOD-01, cảnh báo rủi ro cho MOD-16, tín hiệu sở thích ghế cho MOD-18/MOD-06, báo cáo và thông báo qua MOD-14, read model từ event của MOD-03/04/05/08/09/10/12.

## 1. Upstream

| Nguồn | Dữ liệu | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| `domain_events` (shared kernel) | Booking, payment, queue, catalog, resale, ticket events | Đọc batch qua view | Dataset FAILED, dùng dataset cũ | Dự báo cũ đến khi hết hạn |
| MOD-19 TWN | `sim.runs`, `sim.run_events`, seed | Đọc batch (read-only, INV-012) | Không tạo dataset mô phỏng | Dùng dataset READY trước đó |
| MOD-13 LAB | Kết quả tải có gắn nhãn | Đọc (tùy chọn) | Bỏ qua | — |
| MOD-02 EVT | Sự kiện, suất diễn, hạng vé, sức chứa, giờ diễn | Đọc view + events | Không lập lịch inference mới | — |
| MOD-04 BKG | Ghế còn bán (qua event `booking.*` và đếm tổng hợp) | Đọc | Không chặn được theo sức chứa → không ingest dự báo nhu cầu | Giữ dự báo cũ |
| MOD-07 PRC | Bảng giá/lịch sử giá | Đọc | Không tính doanh thu | Chỉ hiển thị nhu cầu |
| MOD-01 ACC | Consent cá nhân hóa, trạng thái tài khoản | Sync (cache ≤ 60 s) | Không xác định consent → **không** cá nhân hóa (fail-closed) | Gợi ý phổ biến |
| MOD-05 WRM | Lượt chờ, vị trí, thời gian chờ | Sync đọc qua service interface | Panel hiển thị "không khả dụng" | — |
| MOD-14 OPS | Job runner, lưu trữ file, metric, cảnh báo | Async | Job trễ | Dự báo hết hạn hiển thị "chưa có dự báo mới" |
| MOD-01 ACC (đặc tả v2) | Engine phê duyệt (`approval_requests`, policy `ML_MODEL_VERSION`), event `identity.approval.approved/rejected` | Sync tạo request + async kết quả | Không tạo được request → 503 `AIM_APPROVAL_ENGINE_UNAVAILABLE`, version giữ `EVALUATED` | — |
| MOD-03 MAP | Khu vực, loại khu, phiên bản sơ đồ (`venue.seat_map_version.published`) | Đọc + event | Không có khu → gợi ý/dự báo theo khu trả `NO_FORECAST` | Dự báo theo hạng |
| MOD-04 BKG, MOD-08 PAY, MOD-09 TKT, MOD-10 RSL, MOD-05 WRM, MOD-12 RCV | Domain event cho read model `analytics_daily_facts` và bộ phát hiện bất thường; `ReportDataProvider` cho báo cáo chi tiết | Async (consumer idempotent) + sync port | Projection trễ → nhãn "Dữ liệu trễ" (EC-AIM-028); provider lỗi → run `FAILED` | Replay event log |
| MOD-02 EVT | Khuyến mãi/voucher (`catalog.promotion.activated`, `pricing.voucher.redeemed`), cấu hình khuyến mãi nháp cho what-if | Event + đọc | What-if chỉ dùng chương trình truyền trong body | — |
| MOD-14 OPS (đặc tả v2) | Scheduler báo cáo, Notification Center (gửi "báo cáo sẵn sàng", leo thang cảnh báo), bộ đếm lượt xem trang tổng hợp | Async | Không gửi được thông báo → người dùng vẫn xem tại SCR-AIM-017 | Chuyển đổi hiển thị "Chưa có dữ liệu lượt xem" |

## 2. Downstream

| Consumer | Dữ liệu | Kiểu | Ràng buộc |
|---|---|---|---|
| Organizer dashboard (MOD-02 UI) | Dự báo nhu cầu/doanh thu/bán hết | Sync đọc API-AIM-016 | Advisory (BR-AIM-001) |
| MOD-07 PRC | `ml.model.promoted`, dự báo nhu cầu để hiển thị **gợi ý** giá | Async + đọc | Thay đổi giá do Organizer duyệt trong PRC |
| MOD-17 FRG | Dự báo nhu cầu theo hạng (tùy chọn) làm đầu vào dự báo phân mảnh | Đọc | Advisory |
| MOD-05 WRM / Operations Center | Dự báo bỏ hàng đợi, bán hết | Đọc | Không ảnh hưởng thứ tự (BR-AIM-026) |
| MOD-14 Operations Center | Cảnh báo bất thường | WebSocket | Không tự động khóa (BR-AIM-019) |
| Customer portal | Gợi ý sự kiện | Đọc API-AIM-019/020 | Consent |
| MOD-20 TTM | Event nội bộ `ml.*` | Async | Truy vết |
| MOD-16 FAE (đặc tả v2) | `ml.anomaly.detected` làm tín hiệu điểm rủi ro (WF26) | Async | Tín hiệu, không phải quyết định (BR-AIM-043); hạn chế chỉ dựa trên điểm AIM cần Operator xác nhận |
| MOD-18 REC, MOD-06 SSA | API-AIM-028 `SeatPreferenceProvider` (in-process) | Sync | Trả `null` → dùng mặc định; không vượt ràng buộc cứng (liền kề, tiếp cận, giới hạn 6 vé) |
| MOD-04 BKG (SCR-BKG-001) | API-AIM-027 gợi ý khu vực | Sync đọc | Không giữ ghế; lỗi → ẩn chip |
| MOD-02 EVT (SCR-EVT-002) | API-AIM-026 sự kiện tương tự | Sync đọc | Công khai, không cá nhân hóa |
| MOD-14 OPS | `report.run.completed`, `ml.model.degraded` → thông báo | Async | Chỉ gửi tới người còn quyền |

## 3. Events

| Publish | Consume |
|---|---|
| `ml.model.promoted`, `ml.anomaly.detected`, `report.run.completed` (canonical); nội bộ: `ml.dataset.built`, `ml.dataset.failed`, `ml.model_version.*`, `ml.model.disabled`, `ml.prediction.batch_completed`, `ml.alert.status_changed`, `ml.model.degraded`, `ml.model.serving_mode_changed`, `report.export.ready`, `report.export.expired` | `simulation.run.completed`, `lab.run.completed`, `catalog.event.published`, `catalog.event.cancelled`, `catalog.performance.sales_opened`, `pricing.price.changed`, `identity.user.deleted` (Phase 5 — loại user khỏi dataset tương lai; dataset `READY` cũ giữ nguyên theo BR-AIM-005 vì chỉ chứa ID giả danh; NULL hóa `anomaly_alerts.subject_user_id`); bổ sung theo đặc tả v2: xem danh sách đầy đủ ở [api-specification.md §5](api-specification.md) (approval, booking, payment, ticket, resale, voucher, catalog, queue, access, seat map, recovery, settlement) |

## 4. Lan truyền lỗi

| Lỗi | Ảnh hưởng | Không ảnh hưởng |
|---|---|---|
| Pipeline Python ngừng | Không có dataset/dự báo mới; dự báo cũ hết hạn sau 24 h | Bán vé, thanh toán, check-in (AIM không nằm trên đường găng giao dịch) |
| AIM API ngừng | Dashboard dự báo, gợi ý không hiển thị | Trang sự kiện vẫn hoạt động (khối gợi ý ẩn) |
| Mô hình sai | Dự báo sai hiển thị cho người duyệt | Không thay đổi dữ liệu vận hành nhờ BR-AIM-001; khắc phục bằng rollback/kill switch |

## 5. Yêu cầu gửi module khác

| Module | Yêu cầu |
|---|---|
| Shared kernel / MOD-14 | View `ml_src.v_events_pseudonymized`, DB role `ml_analyst`, `ml_pipeline`; job type `ml.*` |
| MOD-19 TWN | Cờ `export_to_ml` trên kịch bản; GRANT SELECT `sim.*` cho `ml_pipeline` |
| MOD-01 ACC | Lưu và cung cấp consent cá nhân hóa (OD-AIM-4); secret salt bút danh do hệ thống quản lý |
| MOD-05 WRM | Service interface đọc snapshot hàng đợi (không ghi) |
| MOD-01 ACC | Đăng ký `subject_type = ML_MODEL_VERSION` kèm policy (1 cấp, Admin, SoD: người duyệt ≠ người huấn luyện/đề xuất) trong engine phê duyệt |
| MOD-16 FAE | Consume `ml.anomaly.detected`; ghi tham chiếu hạn chế để Operator gắn vào `action_refs` |
| MOD-18 REC, MOD-06 SSA | Dùng API-AIM-028 thay vì tự đọc lịch sử mua; xử lý `null` |
| MOD-04, 05, 08, 09, 10, 12 | Triển khai `ReportDataProvider` (API-AIM-046) cho mẫu báo cáo của mình; bảo đảm các event liệt kê có trong catalog |
| MOD-14 OPS | Scheduler job `report.*`, mẫu thông báo "Báo cáo sẵn sàng"/"Cảnh báo quá hạn", bộ đếm lượt xem trang sự kiện dạng tổng hợp; dashboard kỹ thuật/hệ thống thuộc MOD-14 |
| MOD-02 EVT | Interface đọc cấu hình khuyến mãi/voucher của sự kiện (chỉ đọc) |

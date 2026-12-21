# Technical Design — MOD-19 Event Digital Twin (TWN)

> Mọi nội dung là **đề xuất (Proposed)** trừ khi ghi "Đã chốt". Module thuộc **Phase 5** (đặc tả v2). Đã chốt từ mindmap gốc: Modular Monolith (ADR-001),
> PostgreSQL (ADR-002), dữ liệu mô phỏng tách riêng, discrete-event simulation, PRNG có seed, dùng chung thư viện allocation.

## 1. Problem

Cần một simulator chạy được kịch bản mở bán quy mô mục tiêu (50.000 ghế, 200.000 người truy cập — **mục tiêu nghiên cứu, chưa kiểm chứng**) với kết quả **tất định**, dùng đúng logic phân bổ của vận hành, không bao giờ chạm dữ liệu thật, và đủ nhanh để Operator dry-run phương án phục hồi sát giờ diễn.

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| `simulation` module (Express) | Controller REST/WS, application service (scenario, run, comparison, report), authorization | Đề xuất |
| `SimulationEngine` | Thư viện TypeScript thuần (không I/O): event queue, PRNG, agent model, model invariants; nhận `ScenarioSpec` + `seed`, phát luồng `SimEvent` | Đề xuất; vị trí package là quyết định mở (cùng câu hỏi với `packages/allocation`) |
| `SnapshotReader` | Đọc seat map version + `performance_seats` trong transaction `REPEATABLE READ READ ONLY`, nén thành mảng byte | Đề xuất |
| `SimulationWorker` | Job consumer (queue riêng `simulation`), chạy engine, ghi lô `sim.run_events`, checkpoint, heartbeat, áp `speedFactor` | Đề xuất |
| `RunSupervisor` | Job định kỳ: heartbeat quá hạn → phục hồi; timeout; hết hạn pause; enqueue lại run `CREATED` bị mất | Đề xuất |
| `ReportGenerator` | CSV/JSON đồng bộ; PDF/XLSX qua job; báo cáo phân tích quyết định | Đề xuất |
| `TwinSnapshotBuilder` | Mở rộng `SnapshotReader`: chép `event_config_snapshot`, `pricing_snapshot`, `sales_config_snapshot`, `source_versions` qua service interface chỉ-đọc của EVT/PRC/WRM/FAE trong cùng transaction `REPEATABLE READ READ ONLY` | Đề xuất (v2) |
| `PopulationGenerator` | Sinh tập khách tổng hợp từ seed (hàm thuần trong engine) + preview | Đề xuất (v2) |
| `ReplicationRunner` | Một job chạy tuần tự N replication của nhóm; giữ một suất quota | Đề xuất (v2) |
| `DecisionAnalyzer` | Hàm thuần: so sánh, chi phí – lợi ích, tác động khách, thống kê rủi ro, chấm điểm đa tiêu chí; `analyzer_version` | Đề xuất (v2) |
| `PromotionService` | Lập diff danh mục cho phép, kiểm tra drift/trạng thái/trùng, gọi engine phê duyệt MOD-01, outbox; consumer `identity.approval.*`, `catalog.*`; nhận `reportPromotionResult` | Đề xuất (v2) |
| Schema `sim` + DB role `sim_writer` | Cô lập dữ liệu (INV-012) | Đề xuất — [ADR-010](../../18-decisions/ADR-010-simulation-data-isolation.md) (Proposed) |

```mermaid
flowchart TB
    subgraph API["Express - module simulation"]
        C["Controllers REST + WS gateway"] --> S["Application services"]
        S --> AZ["Authorization (scope, PERM-TWN)"]
        S --> SR["SnapshotReader (read-only)"]
    end
    S -->|"INSERT run + outbox (1 transaction)"| DB[("PostgreSQL schema sim")]
    S -->|"enqueue"| Q["Job queue: simulation"]
    Q --> W["SimulationWorker"]
    W --> E["SimulationEngine (pure)"]
    E --> AL["Allocation library (pure, ADR-009)"]
    E --> PR["Pricing evaluator (pure)"]
    E --> QP["Access policy evaluator (pure, MOD-16)"]
    E --> FR["Fragmentation scorer (pure, MOD-17)"]
    W -->|"batch INSERT run_events + checkpoint"| DB
    W -->|"progress"| WS["WS /ws simulation.run_progress"]
    SUP["RunSupervisor"] --> DB
    SUP --> Q
    S --> DA["DecisionAnalyzer (pure)"]
    S --> PS["PromotionService"]
    PS -->|"tạo approval request"| APV["MOD-01 Approval engine"]
    PS -->|"outbox twin.config.promotion_requested"| DB
```

## 3. Alternatives & trade-offs

| Quyết định | Phương án chọn (đề xuất) | Phương án khác | Lý do |
|---|---|---|---|
| Mô hình mô phỏng | Discrete-event simulation (DES) | Time-stepped (tick cố định); agent-based chạy thật trên hệ thống | DES bỏ qua khoảng rỗng, tất định dễ hơn; chạy trên hệ thống thật là việc của LAB |
| Ngôn ngữ engine | TypeScript (cùng stack, gọi trực tiếp thư viện allocation) | Python (SimPy) | Dùng chung thư viện allocation là yêu cầu cứng (BR-TWN-005); Python chỉ để đối chiếu thuật toán (OR-Tools) |
| Chuyển cấu hình sang sự kiện thật (v2) | TWN tạo approval request ở MOD-01 + event; module đích tự áp dụng và báo kết quả | TWN gọi trực tiếp API ghi của module đích sau khi duyệt; hoặc TWN ghi bảng cấu hình | Giữ INV-012 và quyền sở hữu dữ liệu (module chỉ ghi bảng mình sở hữu); module đích kiểm tra lại quy tắc của mình. Trade-off: cần hợp đồng `reportPromotionResult` với 6 module đích |
| Rủi ro (v2) | Chạy lặp nhiều seed (Monte Carlo trên mô hình), thống kê thực nghiệm | Khoảng tin cậy giải tích; bootstrap trên một run | Đơn giản, tất định, dùng lại engine; chi phí = N lần chạy (giới hạn 30) |
| Đề xuất (v2) | Chấm điểm đa tiêu chí có trọng số + ràng buộc cứng (min–max) | Tối ưu hóa tự động tìm cấu hình (search trên không gian tham số) | Minh bạch, giải thích được; tìm kiếm tự động là mở rộng sau (tốn quota) |
| Pause/crash recovery | Fast-forward tất định từ seed + `prefix_hash` | Serialize toàn bộ trạng thái (checkpoint table/object storage) | Không thêm bảng ngoài domain model; tận dụng tính tất định. Trade-off: resume chậm hơn với run dài (thời gian fast-forward ≤ thời gian đã chạy, không ghi DB) |
| Lưu event log | PostgreSQL partitioned, ghi lô, mức `SUMMARY` mặc định | File Parquet/object storage | Ít hạ tầng hơn cho lát đầu Phase 5; xem lại nếu dung lượng lớn (quyết định mở) |
| Worker | Process/queue riêng, giới hạn CPU | Chạy trong request thread | Không ảnh hưởng API bán vé |
| Snapshot | Đọc qua service interface chỉ-đọc của module nguồn trong một transaction READ ONLY, ưu tiên replica | Đọc từ event log (MOD-20) | Đơn giản cho lát đầu Phase 5; replay từ event log (MOD-20, cùng Phase 5) có thể dùng ở lát sau để mô phỏng "tại thời điểm T trong quá khứ" |

## 4. Data flow

1. Tạo scenario: `SnapshotReader` → nén → `sim.scenarios` (`DRAFT`).
2. Tạo run: transaction (quota lock → INSERT run → scenario `LOCKED` → outbox `simulation.run.started` khi worker nhận).
3. Worker: build `ScenarioSpec` → `engine.init(seed)` → vòng lặp `engine.step(n)` trả về lô `SimEvent` → hash tích lũy → ghi lô + checkpoint → WS progress (≤ 2 msg/s).
4. Kết thúc: KPI → `result_hash` → `COMPLETED` + outbox `simulation.run.completed`.

## 5. Concurrency & transaction

| Vấn đề | Giải pháp |
|---|---|
| Quota run đồng thời | `pg_advisory_xact_lock(hash(organization_id))` khi tạo run rồi đếm run hoạt động |
| Lệnh điều khiển đồng thời | Optimistic lock `version` + `If-Match`; UPDATE … WHERE `status` IN (…) AND `version`=? |
| Worker trùng nhận job | Lease job + cột `worker_id`; worker chỉ ghi khi `worker_id` khớp (fencing bằng `recovery_count`) |
| Ghi trùng event khi phục hồi | PK `(run_id, seq)`; ghi lô bắt đầu từ `events_processed + 1` |
| Snapshot vs giao dịch bán thật | READ ONLY transaction ngắn, không `FOR UPDATE`, không khóa bảng vận hành |

## 6. Determinism (BR-TWN-002) — quy tắc code

| Quy tắc | Lý do |
|---|---|
| Chỉ dùng `Prng` của engine (substream theo mục đích: arrival, behavior, payment, incident, tie-break) | Thêm/bớt một nguồn ngẫu nhiên không làm lệch các nguồn khác (giúp what-if) |
| Cấm `Math.random`, `Date.now`, `crypto.randomUUID` trong engine (lint rule) | Nguồn bất định |
| Hàng đợi sự kiện sắp theo `(simTime, priority, seq)` | Tie-break ổn định |
| Duyệt `Map`/`Set` theo khóa đã sắp | Không phụ thuộc thứ tự chèn ngoài ý muốn |
| Tiền là số nguyên VND (`bigint`/số nguyên an toàn) | Không lỗi làm tròn |
| Float chỉ dùng cho xác suất/điểm, so sánh có epsilon cố định, ghi `engine_version` + phiên bản Node | Float khác nền tảng hiếm nhưng có thể |
| Thư viện allocation phải tất định với cùng input (yêu cầu với MOD-06/07) | BR-TWN-005 |
| Hash: SHA-256 tích lũy trên bản ghi chuẩn hóa của từng `SimEvent` | So sánh nhanh, phát hiện lệch |

## 7. Error handling, security, observability

| Chủ đề | Thiết kế |
|---|---|
| Error handling | Lỗi validate → 4xx RFC 9457; lỗi engine → `FAILED` + `failure_reason`, không retry tự động (tất định → retry sẽ lỗi lại); lỗi hạ tầng worker → phục hồi tối đa 3 lần |
| Security | Scope tổ chức trên mọi query (`organization_id` từ role assignment, không từ client); snapshot không chứa user/order id; DB role `sim_writer` không ghi schema vận hành; audit cho hành động ghi/export |
| Caching | Không cache kết quả run (đã lưu DB); cache seat map version trong worker theo id (bất biến) |
| Performance | Engine giữ trạng thái ghế dạng `Uint8Array` theo index; agent dạng struct-of-arrays; xem [complexity-analysis.md](complexity-analysis.md) |
| Scalability | Nhiều worker song song cho nhiều run; một run chạy đơn luồng (tất định đơn giản). Song song hóa trong một run không nằm trong phạm vi Phase 5; nhóm chạy lặp chạy tuần tự trong một job (BR-TWN-029) |
| Observability | Metrics: `sim_runs_active`, `sim_events_processed_total`, `sim_run_duration_seconds`, `sim_worker_recoveries_total`, `sim_nondeterminism_total`; log có `runId`, `seed`; trace span cho tạo scenario/snapshot |

## 8. Patterns & SOLID

| Pattern / Nguyên tắc | Áp dụng |
|---|---|
| Strategy | `ArrivalProcess`, `BehaviorModel`, `IncidentModel`, `SeatChoiceStrategy` (tự chọn theo utility / gọi SSA / gọi GSO) |
| Ports & Adapters | Engine phụ thuộc interface `AllocationPort`, `PricingPort`; adapter gọi thư viện thật |
| Command | Lệnh điều khiển run (pause/resume/cancel/speed) |
| Observer | Worker phát `SimEvent` cho sink: DB writer, hasher, KPI aggregator, WS publisher |
| SRP | Engine không biết DB/WS; worker không chứa logic nghiệp vụ mô phỏng |
| OCP | Thêm loại sự cố/phân khúc mới bằng strategy mới, không sửa vòng lặp engine |
| DIP | Application service phụ thuộc `SimulationEnginePort`, dễ thay bằng test double (TC-TWN-055) |

## 9. Quyết định mở

| # | Câu hỏi | Phương án | Ảnh hưởng |
|---|---|---|---|
| 1 | Vị trí package engine (`packages/simulation`?) — repo hiện chỉ có `V-TICKET/Backend`, `V-TICKET/Frontend` | Cùng quyết định với `packages/allocation` | Cấu trúc build |
| 2 | Thuật toán PRNG cụ thể | `xoshiro256**` + `splitmix64` (đề xuất) vs PCG | Ghi vào `prng_algorithm`; chốt bằng PoC-07 |
| 3 | ~~Bổ sung chuyển `CREATED → CANCELLED` vào domain model §3.13~~ | **Đã đóng 20/12/2026**: domain model đã thêm; state-machine T7 | — |
| 4 | Lưu event log ở PostgreSQL hay object storage khi FULL log lớn | Đo trong TC-TWN-044 | Dung lượng DB |
| 5 | Ngưỡng quota/timeout (`simulation.*`) | Giá trị đề xuất trong BR-TWN-007/021/022 | Chốt sau PoC-07 |
| 6 | Mô hình phản hồi khách cho dry-run phục hồi (xác suất chấp nhận) | Tham số do Operator nhập vs học từ dữ liệu (MOD-11, cùng Phase 5) | Độ tin cậy dry-run |
| 7 | Kênh xác nhận "đã áp dụng" từ module đích | Service interface `reportPromotionResult` (đề xuất) vs mỗi module phát event riêng | Hợp đồng với MOD-02/07/05/16/15/06 |
| 8 | Nơi lưu cấu hình chiến lược phân bổ ghế theo sự kiện (đích của `SEAT_STRATEGY`) | Bảng cấu hình của MOD-15/MOD-06 (chưa có trong domain-model) | Nếu chưa có, `SEAT_STRATEGY` tạm thời không chuyển được |
| 9 | Approval policy cho `TWIN_CONFIG_PROMOTION` (một hay hai cấp; ai duyệt `PRICING` — có cần Accountant?) | Cấu hình ở engine phê duyệt MOD-01 | Thời gian chờ áp dụng |
| 10 | Giới hạn `replications` (2–30) và trọng số mặc định của đề xuất | Giá trị đề xuất trong BR-TWN-029/030 | Chốt sau khi có dữ liệu PoC-07 |

## 10. Bổ sung theo đặc tả v2 — tóm tắt kỹ thuật

| Chủ đề | Thiết kế |
|---|---|
| Snapshot 4 phần + version nguồn | Mỗi module nguồn cung cấp hàm đọc chỉ-đọc trả về cấu hình + `version` (hoặc `updated_at`); `source_versions` dùng cho kiểm tra drift (BR-TWN-032) |
| Seat states | Engine dùng bảng chuyển 8 trạng thái của domain-model §3.4 làm guard trong mô hình (`assertModelInvariants`) |
| Tập khách | Substream `population`; struct-of-arrays thêm cột hạng ưa thích, thành viên, voucher; hash tập khách = SHA-256 trên mảng thuộc tính chuẩn hóa |
| Sức chứa | Sự kiện `CAPACITY_CHANGED` theo `atSimMinute` hoặc kiểm tra `whenSoldPct` sau mỗi `ORDER_PAID` (giống trigger đổi giá) |
| Chiến lược ghế | `SeatChoiceStrategy` có 3 implementation; `GSO_BATCH` gom yêu cầu trong cửa sổ thời gian mô phỏng rồi gọi thư viện MOD-15 một lần |
| Hoàn tiền | Sự kiện `REFUND_REQUESTED`/`REFUND_COMPLETED` trong mô hình; tiền nguyên VND |
| Phân tích & đề xuất | `DecisionAnalyzer` thuần, chạy đồng bộ trong request (≤ 4 ứng viên × ≤ 30 replication đọc `kpi_summary`, không đọc event log) |
| Chuyển cấu hình | Partial unique index chống trùng; consumer idempotent theo `promotionId` + trạng thái đích; audit qua `AuditService` |

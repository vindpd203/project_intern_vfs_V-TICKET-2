# Technical Design — MOD-12 Adaptive Recovery Engine (RCV)

> Ký hiệu: **[Đã chốt]** = theo ADR Accepted / mindmap gốc (đánh số cũ M17) / quyết định ràng buộc trong [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md); **[Đề xuất]** = chưa quyết định, cần ADR hoặc PoC. Phase 4 (đặc tả v2 §X).

## 1. Problem

Khi một khu vực ghế bị đóng trước giờ diễn (và từ đặc tả v2 §12: ghế hỏng, đổi sân khấu, đổi sơ đồ sau mở bán, giảm sức chứa, đổi địa điểm, hoãn/hủy, thanh toán chưa có vé, sai lệch dữ liệu), hệ thống phải (a) chặn bán ghế hỏng ngay, (b) tìm phương án đổi ghế cho tới 500–5.000 ghế (**target**) trong vài phút, (c) không đổi ghế khi khách chưa đồng ý (INV-011), (d) không bán trùng ghế thay thế (INV-001), (e) có phê duyệt tách nhiệm vụ (SOD-02), (f) mọi bước đổi vé/tiền idempotent và truy vết được.

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| Module TypeScript `recovery` trong Modular Monolith | Controller → Application service (command handler) → Domain (aggregate Incident, RecoveryPlan, RecoveryOffer) → Repository (pg) | [Đã chốt] kiến trúc ADR-001; cấu trúc lớp [Đề xuất] |
| Recovery solver | Hàm thuần `solve(input, strategy, seed) → assignment` trong thư viện allocation (cùng SSA/GSO), không I/O | [Đề xuất] ADR-009; vị trí thư mục thư viện là quyết định mở |
| Saga điều phối giải quyết offer | Process manager lưu tiến độ trong `affected_bookings` + gọi BKG/TKT/PAY bằng khóa idempotent | [Đề xuất] |
| Outbox + domain event log | Mọi chuyển trạng thái ghi outbox trong cùng transaction | [Đề xuất] ADR-007 |
| Jobs | Expiry job (1 phút), reminder job (5 phút), approval-deadline watcher (5 phút) dùng bảng `jobs` của OPS | [Đề xuất] |
| Dry-run | Phase 4: dry-run nội bộ — chạy lại solver + kiểm tra khả dụng trên snapshot tồn kho đọc-only, không ghi bảng vận hành (`dryRunEngine=INTERNAL`); Phase 5: gửi `option + snapshot tồn kho` sang TWN, chạy trong schema `sim` | [Đề xuất] ADR-010; phân pha theo đặc tả v2 [Đã chốt] |
| Phê duyệt | `ApprovalPort` → engine MOD-01 (`subject_type` `RECOVERY_PLAN` (gồm nâng hạng miễn phí)/`REFUND_BATCH`); RCV đăng ký `ApprovalSubjectPort` cho plan và phản ứng với `identity.approval.*`; thay `plan_approvals` (Deprecated (ADR-014)) | [Đã chốt] spec-v2-mapping |
| Thông báo | Phát yêu cầu thông báo/domain event → MOD-14 Notification Center render template RCV | [Đã chốt] spec-v2-mapping |
| Event consumers (đặc tả v2) | `SeatMapChangeConsumer`, `OrphanedPaymentConsumer`, `ScheduleChangeConsumer` (hoãn/hủy), `ReconciliationConsumer`, `ApprovalResultConsumer` — tạo incident hệ thống idempotent theo (`source`,`source_ref`) | [Đề xuất] |
| Incremental recompute | `RecomputeService` khóa advisory theo `planId`, cố định gán đã chấp nhận, so với `approved_envelope` | [Đề xuất] |

```mermaid
flowchart TB
    subgraph RCV["recovery module"]
        C["Controllers REST /recovery, /me/recovery-offers"]
        A["Application services: IncidentService, PlanService, OfferService"]
        D["Domain: Incident, RecoveryPlan, RecoveryOffer, policies"]
        S["SolverPort -> allocation library"]
        G["ResolutionSaga"]
        J["Jobs: expiry, reminder, approval watcher, unassigned alert"]
        E["Event consumers: map change, orphaned payment, schedule change, approval result"]
        R["Repositories (pg)"]
    end
    C --> A --> D
    A --> S
    A --> R
    G --> BKGP["BookingPort"]
    G --> TKTP["TicketPort"]
    G --> PAYP["PaymentPort"]
    A --> TWNP["SimulationPort (Phase 5)"]
    A --> APP["ApprovalPort (MOD-01)"]
    A --> EVTP["CatalogPort (MOD-02 sales pause)"]
    E --> A
    J --> A
    R --> DB[("PostgreSQL: bảng RCV + outbox_messages")]
```

## 3. Alternatives & trade-offs

| Quyết định | Phương án chọn (đề xuất) | Phương án khác | Trade-off |
|---|---|---|---|
| Thời điểm giữ ghế thay thế | Hold RECOVERY khi **submit** | Giữ khi execute; giữ khi tạo plan | Submit: ghế không mất trong lúc duyệt nhưng khóa tồn kho lâu hơn; tạo plan: khóa quá sớm cho nhiều option; execute: rủi ro ghế bị bán khi chờ duyệt |
| Solver | Greedy + Hungarian (theo phân vùng) + MCMF | ILP OR-Tools trực tiếp trong production | ILP tối ưu hơn nhưng phụ thuộc Python runtime, khó giới hạn thời gian; dùng OR-Tools để đối chiếu offline (mindmap gốc (đánh số cũ) M17) |
| Đơn vị phục hồi | (order, chủ vé hiện tại) | Theo order; theo vé | Theo vé phá nhóm; theo order sai khi vé đã chuyển nhượng |
| Thực hiện đổi vé | Saga qua API module sở hữu | Một transaction DB xuyên bảng | Transaction lớn vi phạm ownership (ADR-001) và khó tách service sau này |
| Thông báo | Outbox → MOD-14 Notification Center | Gửi trực tiếp trong request | Gửi trực tiếp làm request chậm và mất thông báo khi rollback |
| Phê duyệt | Engine chung MOD-01 | Bảng `plan_approvals` riêng | Bảng riêng trùng chức năng với engine chung (đặc tả v2 §VI), khó áp chính sách nhiều cấp thống nhất |
| Tính lại sau `REQUEST_ALTERNATIVE` | Tăng dần trong `approved_envelope`, không duyệt lại | Plan con + duyệt lại mỗi lần | Duyệt lại mỗi lần chậm và gây tắc khi nhiều khách cùng yêu cầu; envelope cần PO xác nhận không làm yếu SOD-02 (quyết định mở) |
| Dry-run Phase 4 | Nội bộ | Chờ MOD-19 (Phase 5) | Chờ TWN chặn RCV một phase; dry-run nội bộ không mô phỏng hành vi khách (chỉ khả dụng tồn kho) |

## 4. Data flow chính

1. Confirm: RCV → BKG `blockSeats(performanceId, sectionIds, reason=INCIDENT, key)`; → TKT `lockTickets(…, reason=RECOVERY, key)`.
2. Assessment: đọc BKG/TKT bằng truy vấn read-only (`REPEATABLE READ`), tính `inventoryVersionHash = sha256(sorted(seatId:version))` cho tập ứng viên.
3. Plan: build `SolverInput` (bookings, candidates, weights, seed) → solver chạy song song mỗi chiến lược (worker thread, ADR-001 cho phép trong cùng process) → lưu options.
4. Submit: BKG `createRecoveryHold(seatIds, ttl, key=rcv-plan-{planId})` all-or-nothing.
5. Execute: tạo offers theo batch, outbox `recovery.offer.sent`.
6. Response: conditional update → outbox `recovery.offer.accepted` → ResolutionSaga.

## 5. Concurrency

| Tình huống | Cơ chế |
|---|---|
| Ghế thay thế vs khách mua | BKG đảm bảo INV-001 (conditional UPDATE `WHERE status='AVAILABLE'`, [ADR-012](../../18-decisions/ADR-012-seat-hold-concurrency-control.md)); RCV xử lý lỗi bằng rollback all-or-nothing |
| Hai Operator thao tác cùng plan | Optimistic lock `version`; 409 khi lệch |
| Duyệt đồng thời Business + Financial | Engine MOD-01 tuần tự hóa bước duyệt; RCV xử lý `identity.approval.approved` với `SELECT … FOR UPDATE` dòng plan, idempotent theo `approvalRequestId` |
| Hai khách cùng `REQUEST_ALTERNATIVE` | Khóa advisory theo `planId` trong recompute; hold RECOVERY qua BKG (INV-001) |
| Event cũ đến khi đơn EXPIRED | Kiểm trạng thái đơn trước khi tạo incident. WF14 hoàn qua PAY, không giữ lại ghế. |
| Event nguồn nhận trùng | Partial UNIQUE (`source`,`source_ref`) trên `incidents`; UNIQUE `payment_id` trên `affected_bookings` |
| Phản hồi vs expiry | Conditional UPDATE theo `status` và `deadline_at` |
| Job chạy nhiều instance | `FOR UPDATE SKIP LOCKED` khi lấy batch |

## 6. Transaction & consistency

- Mỗi lệnh RCV: 1 transaction cục bộ (bảng RCV + outbox). Thao tác module khác: eventual consistency qua saga, mỗi bước idempotent (`rcv-offer-{offerId}-{step}`).
- Không có trạng thái "nửa vời" nhìn thấy được với khách: offer chỉ hiển thị `ACCEPTED` + "vé đang phát hành" cho tới khi `ticket.ticket.issued` về.

## 7. Caching

- Hình học seat map theo `seatMapVersionId` (bất biến — INV-008): cache in-process LRU.
- Không cache trạng thái ghế (nguồn sự thật PostgreSQL — ADR-002).

## 8. Error handling

- Lỗi domain → problem+json với mã `RCV_*` ([api-specification.md](api-specification.md)).
- Lỗi module phụ thuộc → `503 RCV_DEPENDENCY_UNAVAILABLE`, không đổi trạng thái RCV.
- Saga: retry backoff, sau giới hạn → `RESOLUTION_FAILED` + cảnh báo (WF-RCV-005).

## 9. Security

- RBAC có scope + kiểm tra SoD theo user id (BR-RCV-012).
- PII che mặc định; danh sách khách chỉ đọc với audit (BR-RCV-024).
- Link trong email trỏ tới `/me/recovery-offers/:offerId` yêu cầu đăng nhập (không dùng token phản hồi không xác thực) — [Đề xuất]; cân nhắc magic-link ngắn hạn là quyết định mở.
- Không có endpoint cho Admin/Super Admin đổi ghế khách.

## 10. Performance & scalability

- Solver: phân vùng theo hạng/zone, top-K ứng viên, timeout 30 s, fallback greedy. Ước lượng độ phức tạp: [complexity-analysis.md](complexity-analysis.md).
- Ghi offer theo batch 500; thông báo bất đồng bộ.
- Mục tiêu 500–5.000 ghế là **target nghiên cứu**, đo trong [benchmark-plan.md](benchmark-plan.md) (PoC-06).

## 11. Observability

| Loại | Chỉ số / log |
|---|---|
| Metrics | `rcv_solver_duration_ms{strategy,algorithm}`, `rcv_solver_fallback_total`, `rcv_offers_total{status}`, `rcv_resolution_failed_total`, `rcv_time_to_first_offer_seconds` |
| Logs | JSON có `incidentId`, `planId`, `offerId`, `correlationId`, `traceId` |
| Tracing | OpenTelemetry span cho confirm, solve, submit, mỗi bước saga — dùng bởi MOD-20 |
| Alerts | Incident `REPORTED` > 10 phút chưa xác nhận; incident chưa gán > `recovery.unassigned_alert_minutes`; plan `PENDING_APPROVAL` khi cửa sổ < 60 phút; `RESOLUTION_FAILED` > 0; `sales_pause_state=REQUESTED` quá 2 phút |

## 12. Patterns & SOLID

| Pattern | Áp dụng |
|---|---|
| Aggregate / State pattern | Incident, RecoveryPlan, RecoveryOffer với bảng chuyển trạng thái tường minh |
| Strategy | `RecoveryStrategy` (5 chiến lược = 5 bộ trọng số + ràng buộc) |
| Ports & Adapters | `BookingPort`, `TicketPort`, `PaymentPort`, `SimulationPort`, `SolverPort`, `ApprovalPort`, `CatalogPort` — RCV phụ thuộc abstraction (DIP) |
| Saga / Process Manager | ResolutionSaga |
| Transactional Outbox | Phát event |
| Specification | Ràng buộc cứng ứng viên (accessibility, ngoài khu, hạng) |

SRP: solver không biết DB; saga không biết thuật toán. OCP: thêm chiến lược hoặc loại incident (danh mục BR-RCV-026) bằng handler mới, không sửa core.

## 13. Quyết định mở

- Vị trí thư viện allocation (`packages/allocation` theo mindmap gốc (đánh số cũ) vs trong `V-TICKET/Backend`).
- Magic-link cho khách phản hồi không cần đăng nhập.
- ~~Chủ sở hữu Notification service~~ — đã giải quyết: MOD-14 OPS (spec-v2-mapping).
- ~~Bổ sung chuyển trạng thái `ASSESSING → RESOLVED`, `PLANNING → RESOLVED` và `BLOCKED → SOLD` (khi dismiss) vào domain-model~~ — đã có trong domain-model §3.4, §3.12.
- `approved_envelope`: tính lại trong biên đã duyệt không cần duyệt lại — cần PO xác nhận tương thích SOD-02 (D17: còn mở).
- BR-RCV-036 tuân theo [WF15](../../07-workflows/wf15-paid-without-ticket.md). RCV chỉ cảnh báo theo mốc đề xuất 30 phút. PAY quyết định hoàn theo item. SLA chờ PO.
- Phạm vi dry-run nội bộ Phase 4 có đủ thay cho mô phỏng hành vi khách hay không (đánh giá lại khi MOD-19 sẵn sàng).

### Lịch sử phân bổ

Nếu lưu lịch sử phương án phân bổ, RCV gọi `AllocationHistoryPort` với mã plan và revision. Adapter thuộc SSA kiểm tra trùng rồi ghi lịch sử do SSA sở hữu. RCV chỉ ghi plan, offer và kết quả phục hồi của mình. Retry cùng revision không nhân đôi lịch sử.

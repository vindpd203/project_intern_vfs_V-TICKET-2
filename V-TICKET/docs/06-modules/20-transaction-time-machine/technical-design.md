# Technical Design — MOD-20 Transaction Time Machine (TTM)

> **[Đã chốt]** = ADR Accepted / mindmap gốc; **[Đề xuất]** = cần ADR/PoC.

## 1. Problem

Khi giao dịch dở dang (thanh toán thành công nhưng chưa có vé, hold kẹt `PAYMENT_PENDING`, refund trùng), đội vận hành cần (a) thấy toàn bộ lịch sử xuyên module, (b) biết trạng thái tại thời điểm bất kỳ, (c) tái hiện mà không chạm dữ liệu thật, (d) sửa sai bằng thao tác nghiệp vụ có duyệt — trong khi `domain_events`/`audit_logs` là append-only (INV-013) và sổ cái không được sửa (INV-003).

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| Event store dùng chung | `domain_events` append-only ghi qua Transactional Outbox, có `sequence`, `aggregate_version`, `correlation_id`, `causation_id`, `trace_id`, `schema_version` | Event log append-only + Outbox: [Đã chốt] theo mindmap gốc; chi tiết [Đề xuất] [ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| `StateProjector` port | Mỗi module sở hữu cung cấp hàm thuần `apply(state, event) → state` + `upcasters` cho aggregate của mình; TTM chỉ có registry | [Đề xuất] |
| Reconstruction service | snapshot ≤ T + fold; hash SHA-256 state chuẩn hóa | [Đề xuất] |
| Replay worker | Job (MOD-14 job runner) đọc theo batch sequence, ghi schema sandbox bằng DB role `ttm_replay` | [Đề xuất]; schema vs DB instance riêng là quyết định mở |
| Compensation orchestrator | Saga theo bước, gọi port `PaymentCommands`, `TicketCommands`, `BookingCommands` | [Đề xuất] |
| Tracing | OpenTelemetry SDK trong Express; propagate `traceparent` qua HTTP/WebSocket/job; lưu `trace_id` vào event + audit | OTel [Đề xuất]; backend (Jaeger/Tempo/khác) quyết định mở thuộc MOD-14 |
| PII masking | Serializer theo field metadata `@Pii(kind)`; reveal token ký HMAC, TTL 15 phút, gắn `targetRef` | [Đề xuất] |
| HistoryCatalog (v2) | Registry tĩnh 10 nhóm lịch sử → event type/audit action; job coverage đếm theo nhóm trên read replica | [Đề xuất] |
| ContextService (v2) | Facet SEAT_STATE/HOLDER/PRICE/MAP_VERSION/POLICY tại T; ưu tiên giá trị đã snapshot, fallback fold event (`DERIVED`) | [Đề xuất] |
| ConsistencyChecker (v2) | Job theo lô, luật C1–C6 là hàm thuần nhận dữ liệu từ query API BKG/PAY/TKT | [Đề xuất] |
| ResimulationRunner (v2) | Chạy lại lệnh qua adapter module với `OutboundPortRegistry` ở chế độ `STUB_ONLY`; kiểm trước khi chạy rằng không port nào trỏ tới adapter thật | [Đề xuất] |
| FlowTemplateMatcher, ImpactAnalyzer (v2) | Mẫu luồng có phiên bản (khai báo dạng dữ liệu); impact quét index event store theo chữ ký lỗi (job) | [Đề xuất] |
| InvestigationService (v2) | Aggregate `investigations`, outbox `ttm.investigation.completed`, consumer `payment.payment.orphaned`, xuất báo cáo PDF/CSV qua job MOD-14 | [Đề xuất]; thư viện render PDF là quyết định mở |
| ApprovalPort, AuditQueryPort (v2) | `ApprovalPort` gọi engine phê duyệt MOD-01; `AuditQueryPort` do TTM cung cấp cho MOD-01 (nhật ký hoạt động của tôi) | [Đề xuất] |

```mermaid
flowchart TB
    subgraph TTM["ttm module"]
        API["Controllers /ttm"]
        Q["Query services: Timeline, Search, Reconstruct, Compare"]
        REG["ProjectorRegistry"]
        RW["ReplayWorker"]
        CO["CompensationOrchestrator"]
        MASK["PiiMasker"]
    end
    API --> Q --> REG
    API --> RW
    API --> CO
    Q --> MASK
    REG --> P1["BKG projector"] & P2["PAY projector"] & P3["TKT projector"] & P4["RCV projector"]
    Q --> ES[("domain_events / audit_logs (read replica)")]
    RW --> ES
    RW --> SB[("ttm_sandbox_* schemas")]
    CO --> PAYC["PAY commands"] & TKTC["TKT commands"] & BKGC["BKG commands"]
    API --> TEL["Telemetry backend (MOD-14)"]
    API --> INV["InvestigationService"]
    INV --> FTM["FlowTemplateMatcher"] & IMP["ImpactAnalyzer"] & CTX["ContextService"]
    API --> CC["ConsistencyChecker"]
    RW --> RS["ResimulationRunner (stub ports only)"]
    CO --> APP["ApprovalPort (MOD-01)"]
    ACCM["MOD-01 activity log"] --> AQP["AuditQueryPort"] --> ES
```

## 3. Alternatives & trade-offs

| Quyết định | Chọn (đề xuất) | Thay thế | Trade-off |
|---|---|---|---|
| Nguồn tái dựng | Fold từ event store (event sourcing "nhẹ" — chỉ dùng cho truy vết, nguồn sự thật vẫn là bảng trạng thái, ADR-002) | Đọc bảng lịch sử/temporal tables | Event log đã có sẵn cho Outbox; temporal tables nhân đôi ghi và không có ngữ nghĩa nghiệp vụ |
| Ai biết cách fold | Module sở hữu (projector) | TTM tự viết mọi projector | TTM tự viết sẽ vi phạm ownership và lệch khi module đổi logic |
| Cô lập replay | Schema sandbox + DB role riêng | DB instance riêng; in-memory | Schema: rẻ, đơn giản trên một máy (R07); instance riêng an toàn hơn về tải |
| Sửa sai | Compensation qua API module | Script SQL có duyệt | SQL bỏ qua invariant domain, khó audit |
| Duyệt | SOD-06 + ngưỡng 2 người | Một người duyệt | Thêm độ trễ cho khoản lớn, đổi lại kiểm soát |

## 4. Data flow — điều tra & bù trừ

1. Search → index event store (read replica) → danh sách aggregate + anomaly rules (luật khai báo, ví dụ "có `payment.payment.succeeded` nhưng không có `booking.order.paid` sau 5 phút").
2. Reconstruct → snapshot + fold bằng projector → mask → trả.
3. Compensation → validate (danh mục, số tiền, `expectedVersion`) → duyệt → orchestrator gọi command API module với `Idempotency-Key = ttm-comp-{id}-step-{n}` → module ghi trong transaction của nó + phát event (event này lại xuất hiện trong timeline → khép vòng truy vết).

## 5. Concurrency

- Compensation: optimistic lock `version` + conditional update trạng thái; module đích kiểm `expectedVersion` của target.
- Replay: `FOR UPDATE SKIP LOCKED` khi worker nhận job; giới hạn phiên/user bằng đếm có khóa.
- Snapshot job: upsert theo unique key, tạo trùng vô hại.

## 6. Transaction & consistency

- TTM không tham gia transaction của module khác. Bước bù trừ: gọi module (transaction của module) → ghi kết quả bước (transaction TTM). Crash giữa hai bước an toàn nhờ idempotency.
- Đọc event từ read replica: chấp nhận độ trễ replica (hiển thị "dữ liệu tới sequence N").

## 7. Caching

- Projector registry, upcaster: in-memory.
- Kết quả reconstruct: không cache (rẻ nhờ snapshot); snapshot chính là cache có kiểm chứng.

## 8. Error handling

- Mã lỗi `TTM_*` theo [api-specification.md](api-specification.md).
- Replay lỗi → `FAILED` + drop sandbox; compensation lỗi → `FAILED` + retry thủ công.

## 9. Security

- RBAC + scope + SOD-06; PII masking mặc định; reveal token ngắn hạn; mọi truy cập audit (BR-TTM-018).
- DB role: `ttm_app` (SELECT event/audit, CRUD 3 bảng TTM), `ttm_replay` (SELECT event, CREATE/DROP schema `ttm_sandbox_*`). Không role nào của TTM có quyền ghi schema vận hành ([data-protection.md](../../15-security/data-protection.md)).
- Export ký link 1 giờ, file mã hóa at-rest.

## 10. Performance & scalability

| Thao tác | Độ phức tạp | Giới hạn |
|---|---|---|
| Timeline | O(k log n) với k event của aggregate (index) | `limit ≤ 500` |
| Reconstruct | O(s + e): đọc snapshot + fold e event sau snapshot; e ≤ 500 nhờ BR-TTM-012 | ≤ 50.000 event (lớn hơn → replay) |
| Replay | O(E) tuyến tính theo số event, batch 5.000 | ≤ 2.000.000 event, 30 phút |
| Search | O(log n) qua index khóa | Khóa hẹp bắt buộc |
| Ngữ cảnh tại thời điểm (v2) | O(f · (s + e)) với f facet (≤ 5) | Như reconstruct |
| Bước lỗi (v2) | O(k) với k event của một correlation | ≤ 200 event |
| Phạm vi ảnh hưởng (v2) | O(m log n) với m event khớp chữ ký trong khoảng | ≤ 7 ngày, job |
| Đối chiếu (v2) | O(S + O + P + T) tuyến tính theo số ghế/đơn/thanh toán/vé trong phạm vi | Một suất diễn (mục tiêu nghiên cứu 50.000 ghế — chưa đo) |

Không có target hiệu năng TTM trong master prompt; throughput replay được đo bởi TC-TTM-021 (MOD-13 LAB), không công bố trước khi đo.

## 11. Observability

| Loại | Nội dung |
|---|---|
| Metrics | `ttm_replay_events_per_second`, `ttm_replay_sessions{status}`, `ttm_reconstruct_duration_ms`, `ttm_compensations_total{status,type}`, `ttm_pii_reveals_total{role}` |
| Alerts | Compensation `FAILED`; reveal bởi SA (break-glass); export bởi Admin; replay làm tăng độ trễ replica > ngưỡng |
| Logs | JSON có `sessionId`/`compensationId`, `correlationId`, `traceId` |

## 12. Patterns & SOLID

| Pattern | Áp dụng |
|---|---|
| Event Sourcing (read-side) / Projection | Projector fold event → state |
| Registry + Strategy | ProjectorRegistry chọn projector theo aggregate type |
| Upcaster chain | Đọc event nhiều phiên bản |
| Saga / Process Manager | CompensationOrchestrator |
| Command (catalog) | Mỗi action bù trừ là một command có validator riêng |
| Ports & Adapters | Command ports tới PAY/TKT/BKG, TelemetryPort |

DIP: TTM phụ thuộc interface `StateProjector`, module sở hữu cài đặt. OCP: thêm aggregate/action bằng đăng ký mới. SRP: query service không có lệnh ghi; orchestrator không biết logic fold.

## 13. Quyết định mở

- Schema sandbox vs database instance riêng cho replay.
- Công cụ telemetry backend và thời gian lưu trace (đề xuất 7 ngày).
- Bổ sung state machine TTM (Replay Session, Snapshot, Compensation) vào domain-model §3.
- Ngưỡng `ttm.compensation_dual_approval_vnd` (đề xuất 50.000.000 VND).
- Tái dùng engine MOD-19 cho what-if hay tự fold trong TTM.
- (v2) `audit_logs` chưa có `correlation_id` ([audit-logging.md §1](../../15-security/audit-logging.md)) — đề xuất bổ sung để timeline ghép audit chính xác; hiện ghép theo `trace_id` + `resource_id`.
- (v2) Hình thức adapter chạy lại cho re-simulation ở BKG/PAY/TKT (command handler nhận port được tiêm) — cần các module đồng ý.
- (v2) Bảng `investigations`, `consistency_checks` và state machine Investigation/Consistency Check cần bổ sung vào domain-model §2/§7.
- (v2) Event compensation còn lại giữ context `recovery.*` (DEV-01 của domain-events.md) trong khi event mới dùng `ttm.*` — cân nhắc thống nhất toàn bộ sang `ttm.compensation.*`.

## 14. Bổ sung đặc tả v2 — an toàn của mô phỏng lại

| Lớp | Biện pháp |
|---|---|
| Ứng dụng | `OutboundPortRegistry` chế độ `STUB_ONLY` cho phiên RESIMULATION: `PaymentProviderPort`, `RefundPort`, `TicketIssuancePort`, `NotificationPort`, `OutboxPort` trả stub ghi nhận; thiếu stub → 422 trước khi chạy (BR-TTM-024) |
| Database | Chạy bằng role `ttm_replay`: chỉ ghi schema `ttm_sandbox_*`, không có quyền trên schema vận hành hay bảng outbox thật |
| Kiểm thử | TC-TTM-072 đếm lệnh provider, dòng outbox, vé/refund trước và sau; TC-TTM-073 cố tình cấu hình port thật |

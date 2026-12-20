# Technical Design — MOD-02 EVT

> **[Đã chốt]** = từ mindmap gốc (đánh số cũ) M02 / đặc tả v2 / ADR Accepted; **[Đề xuất]** = cần ADR/PoC. Chưa có source code.

## 1. Problem

| # | Vấn đề | Ràng buộc |
|---|---|---|
| 1 | Hai vòng đời (Event, Performance) độc lập nhưng phải nhất quán | domain-model §3.1–3.2; BR-EVT-030 |
| 2 | Cấu hình thay đổi sau khi đã bán không được làm hỏng vé | INV-008, INV-009, INV-011 |
| 3 | Mở bán đúng giờ, chịu job chết/trễ | Thời điểm tải cao nhất hệ thống |
| 4 | Hủy kích hoạt hoàn tiền/thu hồi vé hàng loạt qua nhiều module | Mục tiêu nghiên cứu 10.000 giao dịch hoàn tiền (chưa kiểm chứng) |
| 5 | Danh mục công khai chịu lượng đọc lớn khi mở bán | Mục tiêu nghiên cứu 200.000 người truy cập (chưa kiểm chứng) |
| 6 | Trạng thái bán của Event (14 trạng thái, đặc tả v2) tổng hợp từ Performance | domain-model §3.1; BR-EVT-031 |
| 7 | Khuyến mãi: cấu hình ở EVT, áp dụng/đếm lượt ở PRC | Không đếm hai nơi; tối đa 15 chương trình/sự kiện (mục tiêu đặc tả) |
| 8 | Quota theo đợt và chuyển vé còn lại phải nhất quán với số đã bán ở BKG | BR-EVT-053 |
| 9 | Duyệt (sự kiện, hủy, khuyến mãi) đi qua engine phê duyệt chung MOD-01 | BR-EVT-035 |

## 2. Proposed solution

| Thành phần | Giải pháp | Trạng thái |
|---|---|---|
| Kiến trúc | Module `catalog` trong Modular Monolith NestJS; giao tiếp với BKG/MAP/ACC qua service interface in-process và domain event | [Đã chốt] ADR-001 |
| Aggregate | `Event` là aggregate root chứa `Performance`, `TicketTier`, `SalesPhase`, `EventPolicy`; đổi trạng thái suất đi qua `EventLifecycleService` khóa dòng `events` | [Đề xuất] |
| State machine | Bảng chuyển trạng thái khai báo (`transitions: {from, to, guard, effects}`) + hàm `transition()` duy nhất; update có điều kiện `status + version` | [Đề xuất] |
| Chính sách | Bản ghi bất biến có phiên bản; đơn tham chiếu `policyVersionId` | [Đề xuất] |
| Scheduler | Job 15 giây đọc `sales_phases` đến hạn bằng `FOR UPDATE SKIP LOCKED`; job đối soát khi khởi động; thư viện queue/job do MOD-14 chọn | [Đề xuất] |
| Sự kiện | Transactional Outbox | [Đề xuất] ADR-007 |
| Danh mục công khai | Read model đơn giản (query trực tiếp có index) + `Cache-Control` + CDN; Redis tùy PoC-01 | [Đề xuất], ADR-008 |
| Báo cáo | Projection `performance_sales_stats` cập nhật từ events, có job dựng lại từ nguồn | [Đề xuất] |
| Phân bổ hạng | Quy tắc SECTION/ROW/SEAT/GA_AREA; phân giải O(số ghế) khi lưu và khi BKG pre-materialize | [Đề xuất] |
| Tổng hợp trạng thái | `EventStatusAggregator` (hàm thuần: tập trạng thái suất + cờ tạm dừng cấp sự kiện → trạng thái event) gọi trong `EventLifecycleService` | [Đề xuất] |
| Phê duyệt | `ApprovalGateway` tạo approval request ở MOD-01; `ApprovalResultConsumer` tiêu thụ `identity.approval.*` | [Đã chốt] theo đặc tả v2 (Approval → MOD-01) |
| Khuyến mãi | `PromotionService` (cấu hình, trạng thái, phát mã) + `PromotionScheduler`; publish `catalog.promotion.*` cho PRC; `PromotionStatsProjector` | [Đề xuất] |
| Khám phá | `HomeFeedQuery` (bộ sưu tập), tìm kiếm full-text không dấu trên PostgreSQL; `SaleSubscriptionNotifier` gửi yêu cầu tới Notification Center (MOD-14) | [Đề xuất]; công cụ tìm kiếm riêng chỉ khi đo thấy cần |
| Lịch địa điểm | `VenueScheduleService` dùng chung advisory lock với tạo suất | [Đề xuất] |
| Vé mời | `InvitationService` + BKG `reserveSeats`; phát hành qua đơn 0 đồng ở BKG | [Đề xuất] |
| Audit | `AuditService` của shared kernel (`audit_logs`), tra cứu qua MOD-20 | [Đã chốt] theo đặc tả v2 |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Một state machine chung Event+Performance | Đơn giản | Sai với domain model (suất hoãn riêng, hủy riêng) | Loại |
| Lưu tier trực tiếp trên từng ghế ở EVT | Truy vấn đơn giản | Trùng dữ liệu với `performance_seats` (BKG), 50.000 dòng/suất do EVT ghi | Loại; EVT lưu quy tắc, BKG lưu kết quả |
| Sửa chính sách tại chỗ (UPDATE) | Ít bảng | Mất căn cứ hoàn tiền cho đơn cũ | Loại; dùng phiên bản bất biến |
| Hủy đồng bộ (EVT gọi PAY/TKT trực tiếp) | Biết ngay kết quả | Transaction dài, 10.000 đơn, lỗi một bên làm hỏng cả lệnh | Loại; dùng event + projection tiến độ |
| Cron của OS cho mở bán | Đơn giản | Không HA, khó test | Loại; job trong ứng dụng, idempotent |
| Exclusion constraint cho trùng lịch | DB đảm bảo tuyệt đối | Cần `btree_gist`, buffer cố định trong biểu thức | Dùng **cả** advisory lock (logic linh hoạt) và exclusion (lưới an toàn) — chờ chốt khi thiết kế DB |

## 4. Components

```mermaid
flowchart TB
    subgraph catalog["Module catalog (EVT)"]
        EC["EventController / PerformanceController / VenueController"] --> ES["EventApplicationService"]
        AC["AdminEventController"] --> RS["ReviewService"]
        PC["PublicCatalogController"] --> CQ["CatalogQueryService (read)"]
        ES --> LC["EventLifecycleService (state machine)"]
        RS --> LC
        ES --> EM["EditabilityMatrix"]
        ES --> CL["SubmissionChecklist"]
        ES --> TR["TierResolver"]
        ES --> PV["PolicyVersioning"]
        SCH["SalesPhaseScheduler (job)"] --> LC
        CMP["CompletionJob"] --> LC
        RP["ReportProjector (consumer)"] --> ST[("performance_sales_stats")]
        LC --> AGG["EventStatusAggregator"]
        PRM["PromotionService"] --> OB
        PSP["PromotionStatsProjector"] --> PST[("promotion_stats")]
        INV["InvitationService"] --> OB
        VSS["VenueScheduleService"] --> REPO
        DSC["HomeFeedQuery / SearchQuery"] --> CQ
        SUB["SaleSubscriptionNotifier"] --> OB
        APR["ApprovalResultConsumer"] --> LC
        LC --> OB["OutboxWriter"]
        REPO["Prisma repositories"]
    end
    ES --> BKGI["BKG: InventoryQueryService / InventoryCommandService"]
    ES --> MAPI["MAP: SeatMapQueryService"]
    RS --> ACCI["ACC: IdentityQueryService / approval engine"]
    INV --> BKGI
    PRM --> PRCI["PRC: lượt dùng (read model)"]
    SUB --> NTFI["MOD-14 Notification Center"]
```

## 5. Data flow chính

1. **Mở bán**: Scheduler → `transition(SCHEDULED→ON_SALE)` + outbox `sales_opened{firstOpen}` → BKG consumer pre-materialize `performance_seats` (dùng `TierResolver` + holdback) → WRM mở phòng. BKG chỉ nhận hold khi đã materialize xong (BKG tự quản lý cờ sẵn sàng).
2. **Hủy**: request → (phê duyệt) → transaction: event/suất/phase CANCELLED + outbox → BKG/PAY/TKT/WRM/ACC xử lý → `payment.refund.*` → projection tiến độ.
3. **Duyệt**: nộp → `ApprovalGateway` tạo request ở MOD-01 → Admin quyết định → `identity.approval.*` → `ApprovalResultConsumer` → `transition()` có điều kiện `version`.
4. **Khuyến mãi**: Organizer cấu hình → (duyệt nếu vượt ngưỡng) → `PromotionScheduler` ACTIVE → `catalog.promotion.activated` → PRC áp dụng khi đặt vé → `pricing.voucher.redeemed` → `PromotionStatsProjector`.
5. **Kết thúc đợt**: Scheduler → ENDED + rollover quota trong cùng transaction → `catalog.sales_phase.closed`.
6. **Sửa khi đã bán**: `EditabilityMatrix` đọc số HELD/SOLD từ BKG → chặn/cho phép → lưu + outbox `catalog.event.updated`.

## 6. Concurrency & transaction

| Tình huống | Cơ chế |
|---|---|
| Sửa đồng thời | Optimistic lock `version` + `If-Match` |
| Trùng lịch venue | `pg_advisory_xact_lock(hashtext(venue_id))` (+ exclusion constraint tùy chọn) |
| Hai kết quả duyệt | Engine MOD-01 nhận một quyết định; EVT update có điều kiện `status='PENDING_REVIEW' AND version=:subjectVersion` |
| Scheduler nhiều instance | `FOR UPDATE SKIP LOCKED` + update có điều kiện → không phát trùng |
| Holdback vs hold | Conditional update tại BKG (INV-001/INV-009); EVT không giữ khóa ghế |
| Đổi trạng thái suất ảnh hưởng event | `SELECT … FOR UPDATE` dòng `events` trước khi đổi suất (BR-EVT-030) |
| Tạo yêu cầu hủy trùng | partial unique `(event_id) WHERE status='PENDING_APPROVAL'` + `Idempotency-Key` unique |
| Rollover quota đợt | `FOR UPDATE` các phase của suất; update có điều kiện `status='ACTIVE'` |
| Kho vé mời vs hold khách | BKG `reserveSeats` có điều kiện `status='AVAILABLE'`, all-or-nothing (INV-001) |
| Mục lịch địa điểm vs tạo suất | Cùng advisory lock theo venue |
| Phát mã voucher / vé mời trùng | `Idempotency-Key` + UNIQUE |
| Sửa khuyến mãi đồng thời | Optimistic `version`; khóa ưu đãi sau `first_redeemed_at` |

## 7. Caching

| Dữ liệu | Cache | Vô hiệu |
|---|---|---|
| Danh mục công khai, chi tiết sự kiện, trang chủ, danh mục sự kiện | HTTP cache 10–30s + CDN | `catalog.event.published/updated/postponed/cancelled/archived`, `sales_*`, thay đổi nổi bật/danh mục (purge theo slug/collection) |
| Trạng thái suất cho BKG | BKG cache ≤ 5s | Event `catalog.performance.*` |
| Chính sách theo `policyVersionId` | Vĩnh viễn (bất biến) | Không cần |

## 8. Error handling & security

- RFC 9457 `EVT_*`; lỗi phụ thuộc (BKG/MAP) → 503 kèm `Retry-After`, không lưu nửa vời.
- Mọi API Organizer kiểm tra scope qua `ScopeResolver` (event/performance/venue → organization); trả 404 cho tài nguyên ngoài scope để không lộ tồn tại.
- Mô tả sự kiện là Markdown giới hạn, sanitize phía server (chống XSS trên trang công khai); ảnh chỉ từ storage của hệ thống.
- `inviteCode` (thay `presaleCode`) lưu hash; không log. Mã voucher không log đầy đủ (che một phần).
- URL media chỉ từ storage hệ thống hoặc nhà cung cấp video được phép (BR-EVT-040); liên kết chia sẻ không chứa PII (BR-EVT-060); thống kê khuyến mãi không PII.
- Hành động vòng đời, holdback, nổi bật, danh mục, lịch địa điểm, vé mời, khuyến mãi ghi audit qua `AuditService`.

## 9. Performance & scalability

- Danh mục công khai là đường đọc nóng: index `(status, published_at)`, phân trang cursor, cache — đo trong TC-EVT-060 (chưa có số liệu).
- Phân giải tier cho suất 50.000 ghế: O(n) trong bộ nhớ khi lưu phân bổ; payload phân bổ dùng quy tắc theo section/row để tránh gửi 50.000 phần tử — quy mô 50.000 là **mục tiêu nghiên cứu**, cần PoC-03.
- Hủy quy mô lớn: EVT chỉ phát O(số suất) event; chi phí O(số đơn) nằm ở PAY/TKT — đo trong TC-EVT-061.

## 10. Observability

| Loại | Tín hiệu |
|---|---|
| Metrics | `catalog_phase_open_lag_seconds` (giờ mở thực tế − `startsAt`), `catalog_transition_total{aggregate,from,to}`, `catalog_projection_lag_seconds`, `catalog_cancellation_refund_progress` |
| Alerts | Phase open lag > 30s; thông báo mở bán trễ > 5 phút; projection khuyến mãi lệch khi đối soát; REFUND_PROCESSING kéo dài; projection lag > 60s; yêu cầu hủy PENDING khi còn < 24h tới giờ diễn; outbox lag catalog > 60s |
| Logs/Tracing | `traceId`, `eventId`, `performanceId`; span qua lời gọi BKG/MAP |

## 11. Patterns & SOLID

| Pattern / Nguyên tắc | Áp dụng |
|---|---|
| State pattern (bảng chuyển) | `EventLifecycleService` |
| Specification | `SubmissionChecklist`, `EditabilityMatrix` — mỗi điều kiện một specification test độc lập |
| Strategy | `TierResolver` theo `targetType` |
| Immutable versioning | `event_policies` |
| Transactional Outbox, Projection (CQRS nhẹ) | Sự kiện vòng đời, báo cáo |
| SRP | Tách lifecycle, checklist, tier resolver, scheduler |
| OCP | Thêm điều kiện checklist = thêm specification |
| DIP | Phụ thuộc interface `InventoryQueryService` (BKG), `SeatMapQueryService` (MAP), `IdentityQueryService` (ACC) |

## 12. Quyết định mở

| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | Hủy cần Admin phê duyệt khi có đơn PAID — có làm chậm BTC trong tình huống khẩn? | Giữ; Admin có SLA phản hồi; bán được tạm dừng ngay nên không phát sinh đơn mới |
| 2 | Pre-materialize `performance_seats` lúc `sales_opened` lần đầu hay lúc công khai | Theo domain-model: lúc ON_SALE; cân nhắc lúc công khai để tránh tải đúng giờ mở bán — cần PoC-01/03 |
| 3 | Đổi địa điểm khi hoãn | Ngoài EVT; cần quy trình MOD-12 RCV (Phase 4) |
| 4 | Chia sẻ venue giữa nhiều tổ chức | Ngoài Phase 1 |
| 6 | Khuyến mãi cấu hình ở Phase 1 nhưng PRC (áp dụng mã) ở Phase 4 | Cần thống nhất: hoặc PRC cung cấp lát cắt áp dụng voucher sớm, hoặc FEAT-EVT-032..035 chỉ hữu dụng từ Phase 4 |
| 7 | `event.archive_after_days`, `invitation.max_ratio`, `promotion.approval_budget_threshold_vnd` | Giá trị đề xuất, cần bổ sung vào domain-model §5 |
| 8 | Điều kiện `SALES_CLOSED` khi còn suất SCHEDULED có đợt tương lai | Cách hiểu của EVT (BR-EVT-031), chờ xác nhận domain-model |
| 5 | Exclusion constraint cần extension `btree_gist` | Chốt trong thiết kế DB ([constraints.md](../../09-database/constraints.md)) |

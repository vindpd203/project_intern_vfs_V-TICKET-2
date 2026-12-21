# Bounded Context & Context Map — V-TICKET 2.0

> Danh sách bounded context và ánh xạ module **khớp đúng** [domain-model.md §1](domain-model.md#1-bounded-context-và-module).
> File này bổ sung **quan hệ giữa các context** (context map). Trạng thái: **Proposed** — ranh giới sẽ được
> kiểm chứng khi tách module Express ([ADR-001](../18-decisions/ADR-001-modular-monolith.md), Accepted).

## 1. Phân loại subdomain

| Bounded Context | Module | Loại subdomain | Lý do |
|---|---|---|---|
| Inventory & Booking | MOD-04, MOD-05, MOD-16 | **Core** | Chống bán trùng, giữ ghế 5 phút, phòng chờ — khác biệt cạnh tranh chính |
| Allocation (thư viện thuần) | MOD-06, MOD-15, MOD-17, MOD-18 | **Core** | Trụ cột Optimization |
| Recovery | MOD-12, MOD-20 | **Core** | Trụ cột Recovery |
| Simulation | MOD-19, MOD-13 | **Core** | Trụ cột Simulation |
| Catalog | MOD-02 | Supporting | Sự kiện, suất diễn, hạng vé, chính sách, đợt mở bán, cấu hình khuyến mãi (Phase 1) |
| Venue & Layout | MOD-03 | Supporting | Sơ đồ ghế, phiên bản bất biến (INV-008) |
| Pricing | MOD-07 | Supporting | Định giá động Phase 4; lát cắt giá tĩnh + áp voucher từ Phase 2 |
| Payment | MOD-08 | Supporting | Phase 2, provider mô phỏng ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)) |
| Ticketing | MOD-09, MOD-10 | Supporting | Vé, check-in, chuyển nhượng/tặng, bán lại, hỗ trợ khách hàng |
| Intelligence | MOD-11 | Supporting | Phase 5; khung báo cáo dùng chung |
| Identity | MOD-01 | Generic | Xác thực, RBAC có scope, engine phê duyệt chung |
| Platform | MOD-14 | Generic | Không chứa luật nghiệp vụ; Notification Center, feature flag, giới hạn hệ thống, bảo trì |

### 1a. Kiểm chứng Phase 3 (21/12/2026)

**Ánh xạ context ↔ thư mục code.** 12 context ứng với 12 thư mục `Backend/src/modules/<folder>/`. Chỉ `identity` có code.

| Context | Thư mục | Loại theo bảng §1 | Loại theo ưu tiên triển khai | Ghi chú |
|---|---|---|---|---|
| Inventory & Booking | `booking` | Core | **Core**: MOD-04, MOD-05 (Phase 2) | MOD-16 ở Phase 4. Đề xuất làm WRM sau khi giữ ghế BKG đã chạy |
| Allocation | `allocation` | Core | **Core**: lõi MOD-06. Roadmap đặt ở Phase 3, lõi thuần có thể làm song song (PoC-04) | Chiều sâu kỹ thuật thật của dự án nằm ở đây và ở BKG |
| Recovery | `recovery` | Core | Hoãn (Phase 4–5) | Core về nghiên cứu, không phải về MVP |
| Simulation | `simulation` | Core | Hoãn (Phase 5) | Như trên |
| Catalog | `catalog` | Supporting | Supporting | |
| Venue & Layout | `venue-layout` | Supporting | Supporting | |
| Pricing | `pricing` | Supporting | Supporting: chỉ giá tĩnh + khóa giá | |
| Payment | `payment` | Supporting | Supporting: provider mô phỏng | |
| Ticketing | `ticketing` | Supporting | Supporting: chỉ MOD-09 phát vé, check-in | MOD-10 hoãn |
| Intelligence | `intelligence` | Supporting | Hoãn | |
| Identity | `identity` | Generic | Generic (đã có code) | Đang ôm cả engine phê duyệt, xem bên dưới |
| Platform | `platform` | Generic | Generic: health, migration, scheduler | |

**Điểm lệch đã phát hiện và cách xử lý:**

| Điểm lệch | Bằng chứng | Xử lý |
|---|---|---|
| "Allocation là thư viện thuần, không sở hữu trạng thái" nhưng SSA/GSO/FRG/REC sở hữu khoảng 20 bảng (log, cấu hình, lô) | [domain-model §1, §2](domain-model.md#2-thực-thể-chính-và-module-sở-hữu) | Tách hai phần trong cùng thư mục `allocation`: **lõi thuần** (hàm, không DB, ADR-009) và **adapter module** sở hữu bảng log/cấu hình (đường ghi duy nhất qua `AllocationHistoryPort`, DD-06). Context map chỉ dùng quan hệ Conformist cho lõi thuần |
| Identity vừa là xác thực/RBAC vừa là engine phê duyệt cho khoảng 15 module | §3 dòng "Identity (engine phê duyệt)" | Giữ chủ sở hữu MOD-01 theo ADR-014 (Accepted). Code đặt ở thư mục con riêng trong `identity`, cửa vào riêng `ApprovalService`. Xem xét tách context khi engine phê duyệt cần đổi độc lập với xác thực |
| Recovery gộp MOD-12 (phục hồi giao dịch) với MOD-20 (đọc event log, audit) | §1 | Chấp nhận vì cùng Phase 4–5. MOD-20 chỉ đọc, ghi bù trừ qua module sở hữu |

## 2. Context map

```mermaid
flowchart LR
    ID["Identity - MOD-01"]
    CAT["Catalog - MOD-02"]
    VEN["Venue & Layout - MOD-03"]
    INV["Inventory & Booking - MOD-04/05/16"]
    ALLOC["Allocation library - MOD-06/15/17/18"]
    PRC["Pricing - MOD-07"]
    PAY["Payment - MOD-08"]
    TKT["Ticketing - MOD-09/10"]
    AI["Intelligence - MOD-11"]
    RCV["Recovery - MOD-12/20"]
    SIM["Simulation - MOD-19/13"]
    PLT["Platform - MOD-14"]
    SK[["Shared Kernel: event envelope, domain_events, outbox_messages, audit_logs, Money, IDs"]]

    ID -->|"OHS: principal + scope"| CAT
    ID -->|"OHS: principal + scope"| INV
    VEN -->|"PL: venue.seat_map_version.published"| CAT
    VEN -->|"PL: geometry snapshot"| INV
    CAT -->|"Customer-Supplier: performance, policy, tier"| INV
    PRC -->|"Customer-Supplier: price quote, price lock"| INV
    INV -->|"Customer-Supplier: order amount"| PAY
    PAY -->|"PL: payment.payment.succeeded / failed"| INV
    INV -->|"PL: booking.order.paid"| TKT
    PAY -->|"PL: payment.refund.succeeded"| TKT
    ALLOC -->|"Conformist: AllocationInput / AllocationResult"| INV
    ALLOC -->|"Conformist"| RCV
    ALLOC -->|"Conformist"| SIM
    INV -->|"ACL: impact snapshot"| RCV
    TKT -->|"ACL: affected tickets"| RCV
    RCV -->|"Commands via OHS: recovery hold, reissue, refund"| INV
    INV -->|"ACL: anonymized snapshot"| SIM
    INV -->|"PL: booking events, anonymized"| AI
    AI -->|"PL: ml.model.promoted, predictions"| PRC
    AI -->|"PL: ml.anomaly.detected"| INV
    CAT -->|"PL: catalog.promotion.activated - cấu hình"| PRC
    ID -->|"OHS: ApprovalService, PL: identity.approval.approved/rejected"| CAT
    ID -->|"OHS: ApprovalService"| RCV
    ID -->|"OHS: ApprovalService"| PAY
    INV -->|"PL: domain events"| PLT
    TKT -->|"PL: support.case.created"| PLT
    PAY -->|"PL: payment.payment.orphaned"| RCV
```

Ký hiệu: **OHS** = Open Host Service (service interface công khai của module), **PL** = Published Language (domain event
có schema version), **ACL** = Anti-Corruption Layer, **Conformist** = phía downstream dùng nguyên mô hình của upstream.

## 3. Quan hệ chi tiết

| Upstream | Downstream | Kiểu quan hệ | Hợp đồng | Đồng bộ / bất đồng bộ |
|---|---|---|---|---|
| Identity | Mọi context | OHS + Conformist | `AuthPrincipal { userId, roles[], scopes[] }` từ JWT; event `identity.user.locked` | Sync (guard) + async |
| Venue & Layout | Catalog, Inventory & Booking | Published Language | `venue.seat_map_version.published`; snapshot hình học ghế bất biến | Async + đọc snapshot |
| Catalog | Inventory & Booking | Customer-Supplier | `catalog.performance.sales_opened/paused/closed/cancelled`; đọc `event_policies` (`hold.ttl_seconds`, `order.max_tickets`) | Async + sync read |
| Pricing | Inventory & Booking | Customer-Supplier | Báo giá phía server (INV-010), `price_locks` theo hold | Sync |
| Inventory & Booking | Payment | Customer-Supplier | Payment chỉ nhận `orderId` + số tiền do Booking tính; không tự đọc `orders` | Sync tạo payment |
| Payment | Inventory & Booking, Ticketing | Published Language | `payment.payment.succeeded/failed`, `payment.refund.succeeded/failed` | Async qua outbox |
| Inventory & Booking | Ticketing | Published Language | `booking.order.paid` → phát hành vé (`ticket.ticket.issued`) | Async |
| Allocation | Inventory & Booking, Recovery, Simulation | Conformist (thư viện) | Kiểu dữ liệu đầu vào/ra của thư viện; không truy cập DB ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) | In-process |
| Inventory & Booking, Ticketing, Payment | Recovery | ACL | Recovery dịch dữ liệu nguồn sang `affected_bookings`, `impact_assessments` của riêng mình | Sync read + async |
| Recovery | Inventory & Booking, Ticketing, Payment | OHS (command) | Tạo hold loại `RECOVERY`, phát hành lại vé, yêu cầu hoàn tiền — luôn qua service interface của module sở hữu (AP-01) | Sync trong từng bước saga |
| Inventory & Booking | Simulation | ACL | Snapshot ẩn danh sang schema `sim`; không ghi ngược ([ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)) | Batch |
| Inventory & Booking | Intelligence | Published Language | Event đã ẩn danh làm dữ liệu huấn luyện | Async/batch |
| Identity (engine phê duyệt) | Catalog, Venue & Layout, Pricing, Payment, Ticketing, Recovery, Intelligence, Simulation, Allocation (preset REC) | OHS + Published Language | `ApprovalService.requestApproval(subjectType, subjectId, …, tx)`; module hiện thực `ApprovalSubjectPort`; quyết định qua `identity.approval.approved/rejected`. Loại đối tượng theo registry D9 | Sync tạo request (cùng TX) + async quyết định |
| Catalog (cấu hình khuyến mãi) | Pricing (áp dụng) | Customer-Supplier | EVT giữ `promotions`/`vouchers` (cấu hình); PRC kiểm tra điều kiện, ghi `voucher_redemptions` + `pricing_usage_counters`; EVT đọc lượt dùng qua read model của PRC (D18) | Sync read + async |
| Mọi context nghiệp vụ | Platform (Notification Center) | Published Language | Domain event + template do module cung cấp; MOD-14 render và gửi; người nhận lấy qua resolver (MOD-02 lịch mở bán, MOD-09 chủ vé) | Async |
| Mọi context nghiệp vụ | Shared kernel `audit_logs` → Recovery (MOD-20 `AuditQueryPort`) | Shared Kernel + OHS | Ghi qua `AuditService` cùng TX; đọc/xuất chỉ qua MOD-20 (D12) | Sync ghi, sync đọc |
| Payment | Recovery (MOD-20), Ticketing | Published Language | `payment.payment.orphaned` (đã thu tiền nhưng không có vé/đơn — WF-GEN-015) | Async |
| Simulation (MOD-19) | Catalog, Pricing, Allocation | Published Language + phê duyệt | `twin.config.promotion_requested` → `TWIN_CONFIG_PROMOTION` qua MOD-01, module đích áp cấu hình (Phase 5) | Async |

## 4. Shared Kernel

Thành phần dùng chung, thay đổi cần đồng thuận của mọi module dùng nó:

| Thành phần | Nội dung | Ràng buộc |
|---|---|---|
| Event envelope | Schema ở [event-driven-design.md §4](event-driven-design.md#4-event-envelope-schema) | Thay đổi theo versioning rule |
| `domain_events`, `outbox_messages` | Bảng log append-only + outbox | INV-013 |
| `audit_logs` | Nhật ký kiểm toán, có `correlation_id` (D12); đọc qua MOD-20 | INV-013 |
| `idempotency_records`, `processed_events` | Kết quả request theo `Idempotency-Key`; inbox của consumer | AP-06 |
| Kiểu `Money` | `BIGINT` VND, không số thực | INV-010 |
| ID | UUID; tên event `<context>.<aggregate>.<past_verb>` | [docs/README.md §7](../README.md#7-quy-ước-kỹ-thuật-dùng-chung-trong-tài-liệu) |

Shared kernel **không** chứa thực thể nghiệp vụ (không chia sẻ `orders` hay `tickets`).

## 5. Quy tắc ranh giới (thực thi khi code)

1. Module chỉ import **public API** (export qua `index.ts`) của module khác — không import repository/dòng SQL của module khác. Đề xuất kiểm tra bằng lint rule ràng buộc import (ví dụ dependency-cruiser) — quyết định mở.
2. Không JOIN SQL xuyên context trên đường ghi. Báo cáo (MOD-11 `ReportDataProvider`) và analytics đọc view chỉ-đọc do module sở hữu dữ liệu cung cấp.
3. Allocation library không phụ thuộc Express, pg, hay thời gian hệ thống (seed và `now` truyền vào).
4. Simulation chỉ ghi vào `sim.*`, Performance Lab chỉ ghi vào `lab.*` (INV-012).
5. Bảng của chức năng dùng chung (`approval_*`, `notification_*`, `support_*`, `report_*`, `audit_logs`) chỉ do module sở hữu ghi; module nghiệp vụ chỉ giữ khóa tham chiếu (`approval_request_id`, `support_case_id`).

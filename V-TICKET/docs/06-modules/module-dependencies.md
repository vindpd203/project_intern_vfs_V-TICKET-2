# Module Dependencies — V-TICKET 2.0

> Đồ thị phụ thuộc giữa 20 module. **Đề xuất** — kiểm chứng khi khởi tạo bằng luật lint import (ví dụ `eslint-plugin-boundaries` hoặc `dependency-cruiser`).
> Context map chi tiết (OHS, ACL, Conformist): [bounded-context.md](../08-system-design/bounded-context.md). Phụ thuộc trong từng module: `NN-*/dependencies.md`.

## 1. Quy ước

| Ký hiệu | Ý nghĩa |
|---|---|
| `A --> B` | **Sync**: A gọi service interface của B trong cùng process (hoặc thư viện thuần B) |
| `A -->` có nhãn "tùy chọn" | Sync qua port có adapter mặc định (fallback) — A vẫn chạy khi B chưa được xây (P1/P2) |
| `A -.-> B` | **Async**: A tiêu thụ domain event do B publish (qua outbox) |

Phụ thuộc ngầm của **mọi** module, không vẽ để đồ thị đọc được: MOD-01 ACC (guard xác thực, `AuthPrincipal`) và MOD-14 OPS (logger, jobs, outbox relay, health, migration).

## 2. Đồ thị

```mermaid
flowchart TB
    subgraph F["F. Engineering"]
        LAB["MOD-13 LAB"]
        OPS["MOD-14 OPS"]
    end
    subgraph E["E. Simulation & Recovery"]
        TWN["MOD-19 TWN"]
        RCV["MOD-12 RCV"]
        TTM["MOD-20 TTM"]
    end
    subgraph C["C. Commerce & Finance"]
        PRC["MOD-07 PRC"]
        PAY["MOD-08 PAY"]
        TKT["MOD-09 TKT"]
        RSL["MOD-10 RSL"]
    end
    subgraph B["B. Booking & Distribution"]
        BKG["MOD-04 BKG"]
        WRM["MOD-05 WRM"]
        SSA["MOD-06 SSA"]
        GSO["MOD-15 GSO"]
        FAE["MOD-16 FAE"]
    end
    subgraph D["D. Intelligence"]
        AIM["MOD-11 AIM"]
        FRG["MOD-17 FRG"]
        REC["MOD-18 REC"]
    end
    subgraph A["A. Core Management"]
        ACC["MOD-01 ACC"]
        EVT["MOD-02 EVT"]
        MAP["MOD-03 MAP"]
    end

    EVT --> MAP
    BKG --> EVT
    BKG --> MAP
    BKG --> WRM
    BKG --> SSA
    BKG --> GSO
    BKG -->|"khóa giá Phase 2"| PRC
    BKG -->|"tùy chọn P1"| FAE
    BKG -->|"tùy chọn P1"| REC
    WRM --> EVT
    FAE --> EVT
    GSO --> SSA
    REC --> SSA
    REC -->|"tùy chọn P2"| AIM
    FRG --> SSA
    FRG --> MAP
    FRG -->|"tùy chọn P2"| AIM
    PRC --> EVT
    PRC -->|"tùy chọn P2"| AIM
    PAY --> BKG
    TKT --> BKG
    TKT --> EVT
    RSL --> TKT
    RSL --> PAY
    RSL --> EVT
    TWN --> SSA
    TWN --> GSO
    TWN --> MAP
    TWN --> EVT
    TWN --> BKG
    RCV --> BKG
    RCV --> TKT
    RCV --> PAY
    RCV --> TWN
    RCV --> GSO
    RCV --> EVT
    TTM --> BKG
    TTM --> PAY
    TTM --> TKT
    LAB --> TWN
    LAB --> SSA
    LAB --> GSO

    EVT -.-> MAP
    BKG -.-> PAY
    BKG -.-> EVT
    TKT -.-> BKG
    TKT -.-> PAY
    WRM -.-> EVT
    WRM -.-> FAE
    PRC -.-> BKG
    PRC -.-> AIM
    AIM -.-> BKG
    AIM -.-> FRG
    FRG -.-> BKG
    RCV -.-> EVT
    RCV -.-> PAY
```

## 3. Danh sách cạnh

### 3.1. Sync

| Từ | Tới | Dữ liệu/dịch vụ | Bắt buộc |
|---|---|---|---|
| EVT | MAP | Kiểm tra `seat_map_version` `PUBLISHED` khi gán cho performance | Có |
| BKG | EVT | Trạng thái performance (`ON_SALE`), `event_policies` (hold TTL, max vé), `ticket_tiers` | Có |
| BKG | MAP | Hình học ghế để sinh `performance_seats` | Có |
| BKG | WRM | Xác minh admission token khi tạo hold | Có (khi phòng chờ bật cho suất diễn) |
| BKG | SSA, GSO | Gọi thư viện với snapshot ghế do BKG cung cấp | Có |
| BKG | PRC | Báo giá, price lock | Bắt buộc cho hold mua vé Phase 2 (TASK-104). Tắt định giá động vẫn phải khóa giá tĩnh, lỗi khóa rollback |
| BKG | FAE | Kiểm tra quota/điều kiện presale | Tùy chọn — fallback không giới hạn quota |
| BKG | REC | Gợi ý + giải thích trên snapshot | Tùy chọn |
| WRM, FAE, PRC | EVT | Lịch mở bán, sự kiện, hạng vé | Có |
| GSO, REC, FRG | SSA | Primitive hình học/kề nhau/chấm điểm dùng chung | Có |
| FRG | MAP | Hình học cho snapshot phân mảnh | Có |
| REC, FRG, PRC | AIM | Dự báo/trọng số cá nhân hóa | Tùy chọn (P2) |
| PAY | BKG | Số tiền và trạng thái đơn khi tạo thanh toán | Có |
| TKT | BKG, EVT | Order items, performance cho check-in | Có |
| RSL | TKT, PAY, EVT | Khóa/chuyển vé, thanh toán, chính sách giá trần | Có |
| TWN | SSA, GSO, MAP, EVT, BKG | Thư viện allocation; snapshot sơ đồ/chính sách; snapshot tồn kho **ẩn danh** (ACL, ghi sang `sim`) | Có |
| RCV | BKG, TKT, PAY, TWN, GSO, EVT | Recovery hold, khóa/phát hành lại vé, yêu cầu hoàn tiền, dry-run, matching, thông tin suất diễn | Có |
| TTM | BKG, PAY, TKT | Thực thi giao dịch bù trừ qua API của module sở hữu (không ghi thẳng bảng) | Có |
| LAB | TWN, SSA, GSO | Chạy mô phỏng và benchmark thuật toán | Có |

### 3.2. Async (event)

| Consumer | Producer | Event | Phản ứng |
|---|---|---|---|
| EVT | MAP | `venue.seat_map_version.published` | Cho phép chọn version cho performance |
| BKG | PAY | `payment.payment.succeeded`, `payment.payment.failed` | Đơn `PAID` / hold về `ACTIVE` hoặc `EXPIRED` |
| BKG | EVT | `catalog.performance.sales_paused`, `catalog.performance.cancelled` | Chặn hold mới |
| TKT | BKG | `booking.order.paid` | Phát hành vé |
| TKT | PAY | `payment.refund.succeeded` | Thu hồi vé (`REVOKED`) |
| WRM | EVT | `catalog.performance.sales_opened` | Bắt đầu admission |
| WRM | FAE | `access.draw.completed` | Xếp thứ tự admission theo kết quả lottery |
| PRC | BKG | `booking.order.paid` | Tốc độ bán cho giá động |
| PRC | AIM | `ml.model.promoted` | Dùng mô hình dự báo mới |
| AIM | BKG | Event booking (ẩn danh hóa) | Dữ liệu huấn luyện |
| AIM | FRG | Snapshot phân mảnh (batch export) | Đặc trưng huấn luyện |
| FRG | BKG | `booking.hold.created`, `booking.order.paid`, `booking.hold.released` | Cập nhật snapshot phân mảnh |
| RCV | EVT | `catalog.performance.cancelled`, `catalog.performance.postponed` | Mở incident |
| RCV | PAY | `payment.refund.succeeded`, `payment.refund.failed` | Theo dõi tiến độ thực thi phương án |

TTM đọc toàn bộ `domain_events` (shared kernel) — không đăng ký từng event nên không vẽ.

## 4. Quy tắc phân tầng

| # | Quy tắc | Kiểm chứng |
|---|---|---|
| L-01 | Đồ thị gọi đồng bộ giữa các lõi không có chu trình. Không lồng callback ngược khi giữ khóa. Chiều ngược lại chỉ qua outbox (event hoặc command như RefundLatePayment), không gọi lại đồng bộ (ví dụ PAY → BKG sync, BKG ⇠ PAY async) | Lint import + review |
| L-02 | Lõi thư viện allocation (SSA, GSO, phần thuật toán của FRG/REC) là hàm thuần: **không** phụ thuộc BKG hay module stateful nào, không import `express`, `pg`, `zod` ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) | Lint |
| L-03 | Lõi thuần allocation không gọi BKG để lấy snapshot; caller (BKG, TWN, RCV, LAB) truyền snapshot vào | Review |
| L-04 | Chỉ module sở hữu ghi bảng của mình (AP-01); TTM/RCV thay đổi dữ liệu module khác qua API của module đó | Review + DB grant theo schema khi khả thi |
| L-05 | TWN/LAB chỉ ghi schema `sim`/`lab` (INV-012); đọc dữ liệu vận hành qua snapshot ẩn danh | DB role `vticket_sim`, `vticket_lab` |
| L-06 | Module MVP không phụ thuộc **bắt buộc** vào module P1/P2; phụ thuộc như vậy phải qua port có adapter mặc định | Review khi lập kế hoạch sprint |
| L-07 | OPS không phụ thuộc module nghiệp vụ nào | Lint |
| L-08 | MAP không gọi EVT. `venues` thuộc EVT ([domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)); MAP chỉ lưu `venue_id` làm tham chiếu (FK DB) để tránh chu trình EVT ↔ MAP | Review |

## 5. Thứ tự xây dựng suy ra

Thứ tự topo theo cạnh sync bắt buộc, lọc theo ưu tiên:

| Bước | Module | Ghi chú |
|---|---|---|
| 0 | OPS (CI, Docker, migration), shared kernel (outbox, audit, idempotency) | Nền cho mọi thứ — M1 |
| 1 | ACC | |
| 2 | MAP | |
| 3 | EVT | Cần MAP |
| 4 | SSA → GSO | Thư viện thuần; có thể làm song song với 1–3 (PoC-04/05) |
| 5 | WRM | Cần EVT |
| 6 | BKG | Cần EVT, MAP, WRM, SSA, GSO; cần lõi PRC trước checkout, FAE/REC có adapter mặc định |
| 7 | PAY | Cần BKG |
| 8 | TKT | Cần BKG |
| 9 | TWN | Cần thư viện allocation, MAP, EVT, BKG (snapshot) |
| 10 | RCV | Cần BKG, TKT, PAY, TWN, GSO |
| 11 | LAB | Xuyên suốt; benchmark từng phần ngay khi thành phần sẵn sàng |
| P1 | FAE, PRC động, REC, TTM | Lõi khóa giá PRC đã bắt buộc ở Phase 2, chỉ thay adapter tùy chọn |
| P2 | AIM, FRG, RSL | AIM trước FRG/PRC giá động |

Lộ trình theo phase: [roadmap.md](../17-planning/roadmap.md), [dependencies.md](../17-planning/dependencies.md).

### Đọc đồ thị khi nối adapter

Đồ thị lõi mô tả hướng phụ thuộc, không phải mọi lượt đọc lúc chạy. API điều phối được dùng cổng công khai để lấy dữ kiện, sau đó truyền giá trị vào use case. Không import repository của module khác. Ví dụ truy vấn trạng thái PAY cho reconciler BKG, thống kê BKG và hạn mức PRC cho EVT, metadata EVT cho ACC, dữ liệu tồn cho SSA/GSO. Không gọi PAY dưới khóa ghế. Khi cần bảo đảm nguyên tử, lớp điều phối gắn các port owner vào cùng Unit of Work, giữ thứ tự khóa, không tạo chuỗi gọi đệ quy. Gợi ý không phải hold. BKG kiểm lại toàn bộ chính sách và tồn khi nhận phương án.

### Hai trace runtime chuẩn

| Trace | Điểm commit | Timeout | Retry và kết cục khi lỗi |
|---|---|---|---|
| EVT gắn performance vào seat map version (EVT → MAP, đồng bộ trong process) | Transaction của EVT. EVT gọi port MAP `checkBindable(versionId, venueId)`, port khóa `FOR SHARE` trong cùng TX ([MAP API](03-seat-map-engine/api-specification.md), [technical-design](03-seat-map-engine/technical-design.md)). Archive bên MAP khóa `FOR UPDATE`, nên hai việc tuần tự hóa. | `lock_timeout` của TX. Hết hạn thì rollback toàn bộ, không gắn một phần. | Client gửi lại với cùng `Idempotency-Key`. Kết quả `NOT_BINDABLE` là lỗi nghiệp vụ, không retry. MAP không gọi ngược EVT (L-08). Sự kiện `venue.seat_map_version.published` chỉ để EVT cập nhật hiển thị; khi outbox chậm, EVT đọc đồng bộ qua `checkBindable`. |
| BKG chuyển lệnh hoàn khoản thu muộn (BKG → PAY qua outbox) | TX của BKG ghi trạng thái đơn và lệnh `RefundLatePayment` vào outbox ([WF14](../07-workflows/wf14-late-payment-after-hold-expiry.md)). Relay chỉ chuyển sau commit. | Timeout ở relay hoặc consumer PAY không làm mất lệnh, vì lệnh đã nằm trong outbox. | Relay retry theo `messageId`, PAY khử trùng theo `messageId` và khóa payment. PAY không gọi BKG dưới khóa; reconciler truy vấn trạng thái trước khi retry. |

## 6. Bảng trách nhiệm module (Phase 3, 21/12/2026)

Theo 12 context ứng với 12 thư mục `Backend/src/modules/<folder>/` ([bounded-context §1a](../08-system-design/bounded-context.md)). "Cung cấp" là những gì module khác được import qua `index.ts` hoặc tiêu thụ qua outbox. Chỉ `identity` đã có code; các cột còn lại là thiết kế.

| Context (thư mục) | MOD | Trách nhiệm | Sở hữu dữ liệu (chỉ module này ghi) | Cung cấp | Phụ thuộc sync | Cấm phụ thuộc |
|---|---|---|---|---|---|---|
| `identity` | 01 | Xác thực, phiên, RBAC có scope, engine phê duyệt | `users`, `sessions`, `refresh_tokens`, `role_assignments`, `approval_*`, … | `requireUser`, `authContext` (đã có); guard permission/scope, `ApprovalService` (Planned); `identity.*` | Không | Import mọi module nghiệp vụ. Dữ liệu đối tượng phê duyệt lấy qua `ApprovalSubjectPort` do module kia hiện thực |
| `catalog` | 02 | Sự kiện, suất diễn, địa điểm, hạng vé, chính sách, đợt bán, cấu hình khuyến mãi | `events`, `performances`, `venues`, `ticket_tiers`, `event_policies`, `sales_phases`, `promotions`, `vouchers` | Đọc performance, policy, tier; `catalog.performance.*` | MAP (`checkBindable`) | BKG, PRC, PAY, TKT. Số liệu của chúng đi vào qua lớp điều phối hoặc read model |
| `venue-layout` | 03 | Sơ đồ ghế, phiên bản bất biến | `seat_maps`, `seat_map_versions`, `map_*` | Snapshot hình học, `checkBindable`; `venue.seat_map_version.published` | Không | EVT (L-08), BKG |
| `booking` | 04, 05, 16 | Tồn kho ghế theo suất, hold, đơn, hàng đợi, phân phối công bằng | `performance_seats`, `seat_holds`, `orders`, `order_items`, `queue_*`, `access_*`, … (khoảng 24 bảng) | Hold, release, `beginPayment` (API-BKG-022), đọc đơn; `booking.*` | EVT, MAP, PRC, lõi allocation | PAY, TKT, RCV, TWN (đây là các bên gọi BKG). Không gọi PAY khi đang giữ khóa ghế |
| `allocation` | 06, 15, 17, 18 | Lõi thuật toán thuần + log/cấu hình gợi ý | `allocation_*`, `fragmentation_*`, `recommendation_*` | Hàm `(snapshot, request, config, seed) → result`; `AllocationHistoryPort` | MAP (FRG), AIM tùy chọn | Lõi thuần: `express`, `pg`, `zod`, BKG, đồng hồ hệ thống (L-02, L-03) |
| `pricing` | 07 | Báo giá, khóa giá, bộ đếm voucher, giá động | `price_*`, `voucher_redemptions`, `pricing_usage_counters`, `pricing_policies` | `quote`, `lockPrice`; `pricing.*` | EVT, AIM tùy chọn | BKG và PAY dạng sync. Chỉ tiêu thụ `booking.order.paid` |
| `payment` | 08 | Ví mô phỏng, thanh toán, sổ cái kép, hoàn tiền, đối soát, quyết toán | `wallets`, `payments`, `refunds`, `ledger_*`, `journal_entries`, `reconciliation_*`, `settlements` | API thanh toán; `payment.*` | BKG (đọc đơn, `beginPayment` (API-BKG-022)), ACC (phê duyệt) | Ghi `performance_seats`, `orders`, `tickets`. Gọi BKG khi đang khóa payment. Gọi TKT dạng sync |
| `ticketing` | 09, 10 | Vé, QR, check-in, chuyển nhượng, bán lại, hỗ trợ khách | `tickets`, `checkins`, `gates`, `ticket_transfers`, `support_*`, `resale_*` | `verify`, `checkIn`; `ticket.*`, `support.*` | BKG, EVT; PAY (chỉ RSL) | Ghi `performance_seats`, `payments` |
| `recovery` | 12, 20 | Sự cố, phương án phục hồi; truy vết, replay, bù trừ | `incidents`, `recovery_*`, `state_snapshots`, `replay_sessions`, `compensations`, `investigations` | `recovery.*`, `ttm.*`; `AuditQueryPort` | BKG, TKT, PAY, TWN, GSO, EVT | Ghi trực tiếp bảng module khác (L-04) |
| `simulation` | 19, 13 | Digital twin, Performance Lab | `sim.*`, `lab.*` | Kết quả mô phỏng, benchmark | Lõi allocation, MAP, EVT, BKG (snapshot ẩn danh) | Ghi schema vận hành (INV-012, L-05) |
| `intelligence` | 11 | Mô hình, dự báo, báo cáo | `ml_*`, `report_*`, `analytics_daily_facts`, `anomaly_alerts` | `ml.*`; khung báo cáo | Chỉ đọc qua `ReportDataProvider`/view | JOIN SQL xuyên context trên đường ghi. Gọi sync trong request đặt vé |
| `platform` | 14 | Jobs, health, migration, feature flag, Notification Center | `ops.*` | Scheduler, Notification Service, health | Không | Mọi module nghiệp vụ (L-07). Scheduler chỉ gọi use case của module sở hữu, không ghi bảng của module đó |

## 7. Quyền quyết định

| Câu hỏi | Trả lời | Cơ chế | Nguồn |
|---|---|---|---|
| Ai sở hữu dữ liệu ghế? | MAP sở hữu ghế vật lý (`map_seats`, bất biến khi version `PUBLISHED`). BKG sở hữu tồn kho theo suất (`performance_seats`), nguồn sự thật trạng thái ghế | ADR-002, INV-008 | [domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu) |
| Ai được đổi trạng thái ghế? | **Chỉ BKG** ghi `performance_seats`. PAY, RCV, Organizer/Operator chỉ yêu cầu qua public API hoặc event của BKG | Conditional `UPDATE … WHERE status=…`, cột "Module kích hoạt" | [domain-model §3.4](../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04) |
| Ai tạo đơn? | BKG, từ hold `ACTIVE` khi checkout (API-BKG-029). Đơn 0 đồng BKG chuyển `PAID` luôn, không có payment | Cùng TX với hold | [BKG API](04-booking-engine/api-specification.md) |
| Ai xác nhận thanh toán? | PAY xác nhận **payment** (callback mô phỏng ký HMAC → `SUCCEEDED` → `payment.payment.succeeded`). BKG xác nhận **đơn** khi tiêu thụ event: đơn `PAID`, ghế `SOLD`, hold `CONVERTED` trong một TX. Tiền về sau grace thì theo WF14, không cấp ghế | Outbox, consumer idempotent | [WF14](../07-workflows/wf14-late-payment-after-hold-expiry.md) |
| Ai phát vé? | TKT, khi tiêu thụ `booking.order.paid`; idempotent theo `order_item` | INV-002 | [WF15](../07-workflows/wf15-paid-without-ticket.md) |
| Ai quyết định hoàn tiền? | PAY sở hữu refund và kiểm điều kiện (BR-PAY-015..018, chính sách lấy từ `event_policies` của EVT). Khoản vượt ngưỡng hoặc refund thủ công được duyệt qua engine ACC, người duyệt khác người tạo (SOD-01). TKT thu hồi vé trước khi chi. BKG trả ghế chỉ sau `payment.refund.succeeded` (OD-REM-02 phương án A) | Saga WF16 | [WF16](../07-workflows/wf16-order-cancellation-refund.md) |
| Ai định giá? | PRC tính báo giá và khóa giá phía server (INV-010). BKG chép số tiền từ khóa giá vào `order_items`, không tự tính. PAY thu đúng số BKG báo. Phí nền tảng do PAY định nghĩa (`fee_policies`), BKG snapshot vào đơn | BKG gọi PRC trong TX checkout, lỗi thì rollback | §3.1 dòng BKG → PRC |
| Ai expire hold? | BKG. Expire lười ngay trong lệnh ghi, cộng sweeper định kỳ. Scheduler (OPS) chỉ kích hoạt use case của BKG. Hold `PAYMENT_PENDING` chỉ hết hạn sau `expires_at + payment.grace_seconds` | Cập nhật có điều kiện theo `status`; một bên thắng | [concurrency-strategy](../08-system-design/concurrency-strategy.md) |

## 8. Kiểm tra đồ thị (Phase 3, 21/12/2026)

| Kiểm tra | Kết quả | Cách kiểm |
|---|---|---|
| Chu trình sync | §2 có 42 cạnh sync, **không có chu trình** | Duyệt DFS trên khối Mermaid §2. Chưa có lint import vì mới có một module code |
| Cặp sync + async ngược chiều | PAY → BKG sync và BKG nhận event PAY; BKG → PRC sync và PRC nhận event BKG; FRG → AIM sync và AIM nhận dữ liệu FRG | Đúng mẫu L-01: chiều ngược chỉ qua outbox |
| Fan-out cao | BKG 8, RCV 6, TWN 5 | BKG là hub. Ở Phase 2 chỉ cho BKG gọi EVT, MAP, PRC, WRM và lõi allocation. FAE, REC đi qua adapter mặc định |
| Fan-in cao | EVT 8, SSA 6, BKG 5; ACC được gọi ngầm bởi mọi module (guard + phê duyệt) | Nguy cơ god module: ACC (xác thực + phê duyệt) và `booking` (3 MOD, khoảng 24 bảng). Giữ, nhưng tách thư mục con theo MOD bên trong `booking` và `identity` |
| Ghi chéo bảng | Không có cạnh nào ghi bảng của module khác. Ngoại lệ có chủ đích: bảng kernel (`domain_events`, `outbox_messages`, `audit_logs`, `idempotency_records`), ghi qua service dùng chung | L-04 |
| Mâu thuẫn đã sửa | Bản cũ của [design-patterns §7](../13-engineering/design-patterns.md) để Facade checkout của BKG gọi PAY tạo payment. Điều đó sinh thêm cạnh BKG → PAY sync, cùng với PAY → BKG tạo chu trình, vi phạm L-01. Đã sửa theo API-BKG-029 (`nextAction: PAYMENT`) và API-PAY-004 | Đối chiếu API spec |

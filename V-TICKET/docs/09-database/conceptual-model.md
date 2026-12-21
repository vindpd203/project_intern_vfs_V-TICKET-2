# Conceptual Model — V-TICKET 2.0

> Mô hình khái niệm: **những gì** hệ thống phải ghi nhớ và chúng liên hệ thế nào, chưa quan tâm kiểu dữ liệu hay index.
> Tên aggregate và trạng thái theo [domain-model §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn). Trạng thái: **Proposed**.

## 1. Câu hỏi nghiệp vụ mà dữ liệu phải trả lời

| # | Câu hỏi | Khái niệm cần lưu |
|---|---|---|
| Q1 | Ghế B-12-07 của suất 20:00 ngày 31/12 đang trống, đang giữ hay đã bán? | Performance Seat (trạng thái theo **suất diễn**, không theo ghế vật lý) |
| Q2 | Ai đang giữ ghế đó, giữ đến lúc nào? | Seat Hold + hạn TTL (mặc định 300 giây) |
| Q3 | Khách đã trả bao nhiêu, đã hoàn bao nhiêu, còn được hoàn bao nhiêu? | Order, Payment, Refund, sổ cái kép |
| Q4 | Vé này có hợp lệ để vào cổng 3 không, đã quét chưa? | Ticket, Check-in, Staff Assignment |
| Q5 | Khu C bị đóng — những ai bị ảnh hưởng, đổi họ sang đâu, họ đã đồng ý chưa? | Incident, Affected Booking, Recovery Plan/Option/Offer |
| Q6 | Vì sao đơn này ở trạng thái lỗi lúc 20:03:15? | Domain Event log (append-only) + Audit Log |
| Q7 | Nếu đổi chính sách mở bán thì tỉ lệ lấp đầy thay đổi ra sao? | Simulation Scenario/Run — tách khỏi dữ liệu thật |
| Q8 | Benchmark giữ ghế đạt bao nhiêu request/giây trên cấu hình máy nào? | Lab Test Run, Benchmark Result (mục tiêu nghiên cứu, **chưa đo**) |
| Q9 | Yêu cầu hủy sự kiện / lô hoàn tiền / phương án phục hồi này đang chờ ai duyệt, ai đã duyệt cấp 1? | Approval Request + Approval Step (engine chung ACC), đối tượng giữ `approval_request_id` |
| Q10 | Khách đã nhận thông báo "đến lượt mua" qua kênh nào, gửi lỗi lần nào? | Notification, Notification Delivery (MOD-14) + Notification Preference (MOD-01) |
| Q11 | Khách khiếu nại "đã trừ tiền nhưng không có vé" — hồ sơ xử lý ở đâu? | Support Case (MOD-09), Order Anomaly (MOD-04), Investigation (MOD-20) |
| Q12 | Voucher còn bao nhiêu lượt, người này còn được mua bao nhiêu vé? | Pricing Usage Counter (MOD-07), Purchase Allowance Usage (MOD-16) |

## 2. Khái niệm theo bounded context

```mermaid
flowchart LR
    subgraph Identity["Identity (ACC)"]
        U["User"]; O["Organization"]; RA["Role Assignment"]; AR["Approval Request"]
    end
    subgraph Catalog["Catalog (EVT)"]
        V["Venue"]; E["Event"]; P["Performance"]; TT["Ticket Tier"]; POL["Event Policy"]; PROMO["Promotion (cấu hình)"]
    end
    subgraph Layout["Venue & Layout (MAP)"]
        SM["Seat Map"]; SMV["Seat Map Version (bất biến khi PUBLISHED)"]; MS["Map Seat"]
    end
    subgraph Booking["Inventory & Booking (BKG, WRM, FAE)"]
        PS["Performance Seat"]; H["Seat Hold"]; OR["Order"]; Q["Queue Entry"]; AP["Access Policy"]; RK["Risk Assessment"]
    end
    subgraph Pricing["Pricing (PRC)"]
        PT["Price Table"]; PP["Pricing Policy"]; UC["Usage Counter"]
    end
    subgraph Payment["Payment (PAY)"]
        PAYM["Payment"]; RF["Refund"]; LG["Ledger (Journal Entry + Posting)"]
    end
    subgraph Ticketing["Ticketing (TKT, RSL)"]
        T["Ticket"]; CI["Check-in"]; RL["Resale Listing"]; SC["Support Case"]
    end
    subgraph Recovery["Recovery (RCV, TTM)"]
        I["Incident"]; RP["Recovery Plan"]; ROF["Recovery Offer"]; C["Compensation"]
    end
    O --> V --> SM --> SMV --> MS
    O --> E --> P
    P -->|"dùng 1 phiên bản"| SMV
    P --> PS
    MS -->|"sinh tồn kho khi mở bán"| PS
    U --> H --> PS
    H --> OR --> PAYM --> LG
    PAYM --> RF
    OR --> T --> CI
    T --> RL
    P --> I --> RP --> ROF
    ROF -->|"chấp nhận: vé mới"| T
    PROMO --> UC
    PT --> H
    RP -->|"cần duyệt"| AR
    E -->|"duyệt sự kiện"| AR
    T --> SC
```

| Context | Aggregate gốc | Thực thể con (cùng vòng đời) | Ghi chú khái niệm |
|---|---|---|---|
| Identity | User, Organization, Role Assignment, Approval Request | Credential, Session, Refresh Token, Organization Member, User Profile, Notification Preference, Approval Step | CUSTOMER gán ngầm, không lưu assignment ([role-overview §2.1](../05-roles-permissions/role-overview.md#21-scoped-rbac)); Approval Request là engine chung cho mọi module (D9) |
| Catalog | Event, Performance, Venue, Promotion | Ticket Tier, Sales Phase, Event Policy (version bất biến), Venue Zone/Gate, Invitation, Voucher | "Sold out" là thuộc tính dẫn xuất, không là trạng thái; Promotion/Voucher chỉ là cấu hình, bộ đếm ở PRC |
| Venue & Layout | Seat Map Version, Seat Map Change Request | Section, Row, Seat, Element, Layer, Revision | Bản `PUBLISHED` bất biến (INV-008) — vé đã bán tham chiếu ghế cụ thể; đổi sơ đồ đang bán qua Change Request được duyệt |
| Inventory & Booking | Performance Seat, Seat Hold, Order, Queue Room, Access Policy, Risk Assessment | Hold Item, Order Item, Zone Inventory, Order Anomaly, Queue Entry, Admission Token, Lottery Draw, Quota Bucket, Purchase Limit/Entitlement, Access Restriction/Appeal | Performance Seat = "bản sao theo suất" của Map Seat, 8 trạng thái; nguồn sự thật trạng thái ghế (ADR-002) |
| Allocation | (không có aggregate giao dịch) | Allocation Request/Result, Batch, Objective Profile, Fragmentation Snapshot/Alert, Recommendation Log | Thuật toán là hàm thuần; bảng chỉ là **log/kết quả/cấu hình**, không giữ ghế |
| Pricing | Price Table, Pricing Policy | Price Rule, Price Lock, Redemption, Usage Counter, Price Adjustment | Giá khóa theo từng ghế trong hold để INV-010 tính lại được; Promotion/Voucher thuộc Catalog |
| Payment | Payment, Refund, Wallet, Journal Entry, Settlement | Attempt, Receipt, Refund Item, Posting, Refund Batch, Wallet Hold, Settlement Line | Sổ cái kép append-only (INV-003); đơn 0 đồng không có Payment (D7) |
| Ticketing | Ticket, Resale Listing, Support Case | Ownership, Transfer, Check-in, Check-in Exception, Gate, Resale Transaction, Dispute, Risk Case, Support Message | Một vé đúng một chủ sở hữu hiện tại (INV-007) |
| Intelligence | ML Model, Anomaly Alert, Report Definition | Dataset, Model Version, Prediction, Report Run/Export | Chỉ dữ liệu ẩn danh/tổng hợp |
| Recovery | Incident, Recovery Plan, Compensation, Replay Session, Investigation | Incident Activity, Impact Assessment, Affected Booking, Option, Offer, Snapshot, Consistency Check | Không đổi ghế khi chưa có chấp nhận (INV-011); phê duyệt qua Approval Request (Identity) |
| Simulation | Scenario, Simulation Run, Lab Test Run, Config Promotion | Run Event, Decision Analysis, Benchmark Result, Dataset | Tách schema `sim`/`lab` (INV-012); đẩy cấu hình sang sự kiện thật chỉ qua phê duyệt |
| Platform | Notification, Job, Maintenance Window | Notification Delivery, Template, Feature Flag, System Limit, Recovery Run | Notification Center dùng chung (MOD-14), không chứa luật nghiệp vụ |

## 3. Quan hệ khái niệm then chốt

| Quan hệ | Bản số | Ý nghĩa nghiệp vụ | Invariant |
|---|---|---|---|
| Performance — Seat Map Version | n : 1 | Mỗi suất dùng đúng một phiên bản sơ đồ đã công bố | INV-008 |
| Performance — Performance Seat | 1 : n (đến 50.000 ghế — mục tiêu nghiên cứu) | Tồn kho theo suất, sinh trước khi `ON_SALE` (pre-materialize) | — |
| Performance Seat — Seat Hold (hiệu lực) | n : 0..1 | Một ghế thuộc tối đa một hold `ACTIVE`/`PAYMENT_PENDING` | INV-001 |
| Seat Hold — Order | 1 : 0..1 | Một hold chuyển thành tối đa một đơn | BR-BKG-012 |
| Order — Performance | n : 1 | Đơn chỉ chứa ghế của một suất | INV-014 |
| Order — Payment `SUCCEEDED` | 1 : 0..1 (đơn 0 đồng: 0) | Không ghi trùng thanh toán | INV-004 |
| Order — Refund | 1 : n | Σ hoàn ≤ Σ đã trả | INV-005 |
| Performance Seat `SOLD` — Ticket hợp lệ | 1 : 0..1 | Đúng một vé hợp lệ khi hoàn tất phát hành | INV-002 |
| Ticket — Owner hiện tại | n : 1 | Đúng một chủ sở hữu tại mỗi thời điểm | INV-007 |
| Ticket — Check-in `ACCEPTED` | 1 : 0..1 | Không dùng vé hai lần (trừ khi bật re-entry) | INV-006 |
| Incident — Recovery Plan | 1 : n (một plan hiện hành, còn lại `SUPERSEDED`) | Lập lại phương án khi bị từ chối | — |
| Đối tượng cần duyệt — Approval Request `PENDING` | 1 : 0..1 | Không gửi duyệt trùng cho cùng đối tượng (BR-ACC-052) | SOD-01..07 |
| Recovery Offer — Ticket mới | 1 : 0..1 | Chỉ phát hành vé thay thế khi khách `ACCEPTED` hoặc hành động mặc định đã duyệt | INV-011 |

## 4. Khái niệm xuyên suốt (Shared Kernel)

| Khái niệm | Vì sao cần | Lưu ở |
|---|---|---|
| Domain Event | Replay (MOD-20), tích hợp giữa module, giải thích "điều gì đã xảy ra" | `kernel.domain_events` |
| Outbox Message | Giao event at-least-once không mất khi crash | `kernel.outbox_messages` |
| Processed Event | Consumer idempotent khi event giao lặp | `kernel.processed_events` |
| Audit Log | "Ai làm gì, với quyền gì, vì sao" | `kernel.audit_logs` |
| Idempotency Record | Bấm "Giữ ghế"/"Thanh toán" nhiều lần không tạo hai kết quả | `kernel.idempotency_records` (Shared Kernel — đã chốt, [data-dictionary §3](data-dictionary.md#3-shared-kernel-schema-kernel)) ([database-overview §5](database-overview.md#5-quy-tắc-sở-hữu-dữ-liệu)) |

## 5. Ngoài phạm vi mô hình khái niệm

- Cổng thanh toán thật, hệ thống kế toán doanh nghiệp: không lưu; chỉ có provider mô phỏng ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)).
- Kênh gửi thật (email/SMS/push provider): chỉ lưu metadata giao nhận trong `ops.notification_deliveries` (Notification Center thuộc MOD-14 — [domain-model §6](../08-system-design/domain-model.md#6-quyết-định-còn-mở-liên-quan-domain)); xem [integration-events.md](../10-api/integration-events.md).
- Ghế khu đứng không đánh số: dùng bộ đếm `performance_zone_inventories` (MOD-04) thay vì dòng ghế riêng ([constraints.md](constraints.md#inv-009--không-bán-vượt-sức-chứa-hạng-vé)).

Mô hình logic tương ứng: [logical-model.md](logical-model.md).

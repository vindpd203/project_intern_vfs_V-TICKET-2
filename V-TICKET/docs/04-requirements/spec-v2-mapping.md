# Ánh xạ đặc tả v2 vào bộ tài liệu

> Ghi lại các quyết định khi đồng bộ [product-specification-v2.md](product-specification-v2.md) (đặc tả người dùng cung cấp ngày 20/12/2026) vào bộ tài liệu V-TICKET 2.0.
> Quyết định kiến trúc đi kèm: [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md).
> Khi tài liệu module mâu thuẫn với file này, file này và [domain-model.md](../08-system-design/domain-model.md) được ưu tiên.

## 1. Đánh số module

Đặc tả v2 đánh số lại module. Mã 3 ký tự (`ACC`, `BKG`, …) **giữ nguyên**, nên mọi mã `FEAT-/BR-/UC-/US-/AC-/TC-/API-/SCR-/PERM-/EC-<CODE>-NNN` không đổi. Chỉ số `MOD-NN` và tên thư mục thay đổi. Ký hiệu `M01` trong đặc tả tương đương `MOD-01`.

| MOD mới | Mã | Tên | Thư mục mới | MOD cũ | Thư mục cũ |
|---|---|---|---|---|---|
| MOD-01 | ACC | Account & Identity Management | `01-account-identity` | MOD-01 | (không đổi) |
| MOD-02 | EVT | Event Management | `02-event-management` | MOD-02 | (không đổi) |
| MOD-03 | MAP | Seat Map Engine | `03-seat-map-engine` | MOD-03 | (không đổi) |
| MOD-04 | BKG | Real-time Booking Engine | `04-booking-engine` | MOD-04 | (không đổi) |
| MOD-05 | WRM | Virtual Waiting Room | `05-virtual-waiting-room` | MOD-05 | (không đổi) |
| MOD-06 | SSA | Smart Seat Allocation | `06-smart-seat-allocation` | MOD-06 | (không đổi) |
| MOD-07 | PRC | Dynamic Pricing Engine | `07-dynamic-pricing` | MOD-09 | `09-pricing-promotion` |
| MOD-08 | PAY | Wallet & Payment | `08-wallet-payment` | MOD-10 | `10-wallet-payment` |
| MOD-09 | TKT | Ticket Issuance & Check-in | `09-ticket-checkin` | MOD-11 | `11-ticket-checkin` |
| MOD-10 | RSL | Ticket Resale Marketplace | `10-resale-marketplace` | MOD-12 | `12-resale-marketplace` |
| MOD-11 | AIM | AI & Machine Learning | `11-ai-machine-learning` | MOD-13 | `13-ai-machine-learning` |
| MOD-12 | RCV | Adaptive Recovery Engine | `12-adaptive-recovery` | MOD-17 | `17-adaptive-recovery` |
| MOD-13 | LAB | Simulation & Performance Laboratory | `13-performance-laboratory` | MOD-19 | `19-performance-laboratory` |
| MOD-14 | OPS | Infrastructure & DevOps | `14-infrastructure-devops` | MOD-20 | `20-infrastructure-devops` |
| MOD-15 | GSO | Global Seat Optimization | `15-global-seat-optimization` | MOD-07 | `07-global-seat-optimization` |
| MOD-16 | FAE | Fair Access Engine | `16-fair-access-engine` | MOD-08 | `08-fair-access-engine` |
| MOD-17 | FRG | Predictive Seat Fragmentation | `17-predictive-seat-fragmentation` | MOD-14 | `14-predictive-seat-fragmentation` |
| MOD-18 | REC | Explainable Seat Recommendation | `18-explainable-recommendation` | MOD-15 | `15-explainable-recommendation` |
| MOD-19 | TWN | Event Digital Twin | `19-event-digital-twin` | MOD-16 | `16-event-digital-twin` |
| MOD-20 | TTM | Transaction Time Machine | `20-transaction-time-machine` | MOD-18 | `18-transaction-time-machine` |

- Việc đổi tên thư mục và thay `MOD-NN` trong toàn bộ `V-TICKET/docs/**` cùng các file gốc (README.MD, AGENTS.md, PROGRESS.md) đã chạy bằng script một lượt, có ánh xạ một-một, nên không bị thay chồng.
- Mục nhật ký ngày 20/12/2026 (lần 1) trong [Worklog.md](../../../Worklog.md) **giữ số MOD cũ** vì là lịch sử; chỉ đường dẫn thư mục được sửa để link không hỏng.
- Mindmap gốc của người dùng [`mindmap/v-ticket.md`](../mindmap/v-ticket.md) dùng **đánh số cũ** (ví dụ "M10 Wallet & Payment") và không bị sửa. Khi trích dẫn mindmap gốc, ghi rõ "mindmap gốc (đánh số cũ)".
- Role: `R01`–`R10` trong đặc tả tương đương `ROLE-01`–`ROLE-10` (cùng thứ tự).

## 2. Ưu tiên: 5 phase thay cho MVP/P1/P2

| Phase | Tên | Module | Kết quả mong đợi (theo đặc tả) |
|---|---|---|---|
| Phase 1 | Nền tảng quản lý | MOD-01 ACC, MOD-02 EVT, MOD-03 MAP, MOD-14 OPS (cơ bản) | Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT | Khách hàng mua vé và tham dự trọn vẹn |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | Hoàn thiện lõi "đặt vé và tối ưu chỗ ngồi" |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07 PRC, MOD-10 RSL, MOD-12 RCV, MOD-16 FAE | Vận hành nghiệp vụ phức tạp, xử lý tình huống thực tế |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11 AIM, MOD-13 LAB, MOD-19 TWN, MOD-20 TTM, hoàn thiện MOD-14 OPS | Mô phỏng, dự báo, đo lường, truy vết |

**Nền tảng bắt đầu từ Phase 1** (theo ghi chú cuối mục X của đặc tả): bảng `domain_events` + outbox, `audit_logs`, `idempotency_records`, khung kiểm thử (Jest, Testcontainers) và giám sát cơ bản (health check, log tập trung). Đây là hạ tầng dùng chung, không phải toàn bộ MOD-20 TTM hay MOD-13 LAB.

**Lát cắt tối thiểu dùng trước phase chính thức** (thay cho DM-OPEN-04 cũ):

| Cần ở phase | Lát cắt | Thuộc module (phase chính thức) |
|---|---|---|
| Phase 2 | Bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold | MOD-07 PRC (Phase 4) |
| Phase 2 | Voucher cơ bản (mã giảm %/số tiền, giới hạn lượt) | Quản lý: MOD-02 EVT (Phase 1); áp dụng: MOD-07 PRC |
| Phase 2 | Hoàn vé đơn lẻ theo chính sách, không có phương án đổi ghế | MOD-08 PAY (Phase 2) |
| Phase 3 | Hàm đếm ghế lẻ (orphan) dùng trong chấm điểm | MOD-17 FRG (Phase 3, cùng phase) |

**Top 8 module điểm nhấn** (mục XI của đặc tả, là đề xuất, chưa phải tính năng độc quyền đã kiểm chứng): 1 MOD-12 RCV, 2 MOD-15 GSO, 3 MOD-19 TWN, 4 MOD-03 MAP, 5 MOD-17 FRG, 6 MOD-20 TTM, 7 MOD-06 SSA, 8 MOD-16 FAE.

## 3. Trạng thái chuẩn mới

Chi tiết chuyển trạng thái tại [domain-model.md §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn).

### 3.1. Ghế theo suất diễn (`performance_seats.status`) — 8 trạng thái

| Trạng thái | Ý nghĩa | Thay cho (bản trước) |
|---|---|---|
| `AVAILABLE` | Có thể giữ | `AVAILABLE` |
| `HELD` | Thuộc hold `ACTIVE` (loại `CUSTOMER` hoặc `ALLOCATION`) | `HELD` khi hold `ACTIVE` |
| `PAYMENT_PENDING` | Thuộc hold đang thanh toán (`PAYMENT_PENDING`) | `HELD` khi hold `PAYMENT_PENDING` |
| `SOLD` | Thuộc đơn `PAID`, có vé hợp lệ | `SOLD` |
| `BLOCKED` | Khóa nghiệp vụ, lý do `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND` | `BLOCKED` (trừ các lý do tách ra dưới) |
| `MAINTENANCE` | Ghế hỏng/đang bảo trì, không bán | `BLOCKED/OBSTRUCTED` khi ghế không dùng được |
| `RESERVED` | Để dành không bán công khai (vé mời, nhà tài trợ, nội bộ); chỉ phát hành qua luồng vé mời | Mới |
| `RECOVERY_HOLD` | Giữ làm ghế thay thế cho phương án phục hồi MOD-12 | `BLOCKED/RECOVERY_RESERVED` và hold loại `RECOVERY` |

- Ghế **bị che khuất tầm nhìn** (obstructed view) là **thuộc tính** của ghế trong sơ đồ (`map_seats.view_restriction`), không phải trạng thái: ghế vẫn bán được kèm cảnh báo và có thể có giá riêng.
- Trạng thái check-in và chuyển nhượng nằm trên **vé** (`tickets.status`), không nằm trên ghế.

### 3.2. Sự kiện (`events.status`) — 14 trạng thái

| Đặc tả | Mã | Đặc tả | Mã |
|---|---|---|---|
| Bản nháp | `DRAFT` | Đóng bán | `SALES_CLOSED` |
| Chờ kiểm duyệt | `PENDING_REVIEW` | Đang diễn ra | `IN_PROGRESS` |
| Đã phê duyệt | `APPROVED` | Hoàn thành | `COMPLETED` |
| Từ chối | `REJECTED` | Lưu trữ | `ARCHIVED` |
| Đã công bố | `PUBLISHED` | Hoãn | `POSTPONED` |
| Đang mở bán | `ON_SALE` | Đã hủy | `CANCELLED` |
| Tạm dừng bán | `SALES_PAUSED` | Xử lý hoàn tiền | `REFUND_PROCESSING` |

Các trạng thái bán (`ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`) của sự kiện được **tổng hợp từ suất diễn** theo quy tắc ở domain-model §3.1; suất diễn vẫn có vòng đời riêng (§3.2).

### 3.3. Vé (`tickets.status`)

Không thêm trạng thái mới. "Vé đang chuyển nhượng" trong đặc tả (mục 9.2) = `LOCKED` với `lock_reason` ∈ {`TRANSFER`, `RESALE`}; "Vé đã hủy" = `VOIDED` hoặc `REVOKED`; "Vé đã sử dụng" = `CHECKED_IN`.

## 4. Chức năng dùng chung (mục V của đặc tả)

Giữ 20 module, gắn mỗi nhóm chức năng dùng chung vào một module sở hữu. Module nghiệp vụ khác chỉ gọi qua service interface hoặc phát domain event.

| Nhóm | Module sở hữu | Bảng sở hữu (đề xuất) | Cách module khác dùng |
|---|---|---|---|
| Notification Center (in-app, email, SMS mô phỏng, push; template; đánh dấu đã đọc; gửi lại khi lỗi) | MOD-14 OPS | `notification_templates`, `notifications`, `notification_deliveries` | Module nghiệp vụ cung cấp template và phát domain event; Notification Service tiêu thụ event, render, gửi. Tùy chọn nhận thông báo của người dùng (`notification_preferences`) thuộc MOD-01 ACC |
| Customer Support (yêu cầu hỗ trợ, phân loại, phân công, trao đổi, tệp đính kèm, khiếu nại thanh toán/vé/chuyển nhượng, escalation, đóng, đánh giá) | MOD-09 TKT | `support_cases`, `support_messages`, `support_attachments` | Staff (theo sự kiện/cổng được giao) và Operator xử lý; khiếu nại thanh toán chuyển Accountant; liên kết sang timeline MOD-20 |
| Dashboard & Reporting (báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF) | MOD-11 AIM (khung báo cáo, read model phân tích) | `report_definitions`, `report_runs`, `report_exports` | Mỗi module giữ dashboard nghiệp vụ của mình (ví dụ dashboard hàng đợi ở MOD-05); dashboard hệ thống/kỹ thuật thuộc MOD-14 |
| Approval Workflow (duyệt tổ chức, sự kiện, đổi sơ đồ sau mở bán, chính sách giá, hoàn tiền hàng loạt, nâng hạng miễn phí, thanh quyết toán; lý do từ chối; lịch sử) | MOD-01 ACC (engine phê duyệt chung) | `approval_policies`, `approval_requests`, `approval_steps` | Module nghiệp vụ tạo approval request với `subject_type`/`subject_id`, giữ trạng thái `PENDING_APPROVAL` của đối tượng mình, và phản ứng với `identity.approval.approved`/`rejected`. Bảng phê duyệt riêng của module (ví dụ `plan_approvals` của RCV) chuyển sang tham chiếu `approval_requests` |
| Audit & Activity Log (ai, lúc nào, tài nguyên, trước/sau, lý do, kết quả, lịch sử phê duyệt; tra cứu/xuất theo quyền) | Ghi: Shared kernel `audit_logs` (qua `AuditService`); tra cứu/xuất: MOD-20 TTM | `audit_logs` (kernel) | Mọi module ghi qua `AuditService`; MOD-01 hiển thị nhật ký hoạt động người dùng là một bộ lọc trên cùng dữ liệu |

Quyết định này đóng khoảng trống "chưa có module sở hữu Notification" trong domain-model §6 bản trước.

## 5. Khuyến mãi: tách quản lý và áp dụng

Đặc tả v2 đặt **Promotion Management** ở MOD-02 (mục 2.7) và đổi MOD-07 thành **Dynamic Pricing Engine**.

| Phần | Module | Bảng |
|---|---|---|
| Tạo/cấu hình chương trình, mã giảm giá, loại giảm (%, số tiền, theo số lượng, nhóm, thành viên), giới hạn lượt, ngân sách, điều kiện kết hợp, thống kê hiệu quả | MOD-02 EVT | `promotions`, `vouchers` |
| Kiểm tra điều kiện, tính giảm giá vào báo giá, ghi nhận lượt dùng (đảm bảo giới hạn lượt/ngân sách trong transaction) | MOD-07 PRC | `voucher_redemptions` |

- Các FEAT/API/SCR/PERM khuyến mãi cũ của PRC thuộc phần **cấu hình** được đánh dấu `Deprecated → MOD-02 §2.7` và định nghĩa lại ở EVT; phần **áp dụng** giữ ở PRC. Mã cũ không tái sử dụng.
- Domain event `pricing.voucher.redeemed` giữ nguyên (PRC phát).

## 6. Workflow WF01–WF30

`07-workflows/` được viết lại theo 30 luồng của đặc tả. Mã: `WF-GEN-001` … `WF-GEN-030`, tương ứng một-một `WF01` … `WF30`. Ba luồng tổng thể của mục VII nằm ở [07-workflows/overall-flows.md](../07-workflows/overall-flows.md). Bảng ánh xạ từ mã workflow bản trước (WF-GEN-001…132, bản nháp cùng ngày chưa từng được baseline) sang mã mới nằm trong [07-workflows/README.md](../07-workflows/README.md). Luồng nội bộ module (`WF-<CODE>-NNN`) không đổi.

## 7. Sáu portal (mục VIII)

Một frontend, routing và phân quyền riêng cho từng portal.

| Portal | Người dùng | Route prefix | Gộp các khu vực cũ |
|---|---|---|---|
| Customer Portal | Guest, Customer | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | Customer portal |
| Organizer Portal | Organizer, Venue Manager | `/organizer/...` (Seat Map Studio: `/organizer/studio/...`; Digital Twin: `/organizer/twin/...`) | Organizer portal, Seat Map Studio `/studio` |
| Staff Portal | Staff | `/staff/...` | Staff check-in app |
| Finance Portal | Accountant | `/finance/...` | Finance workspace |
| Operations Center | Operator, Analyst | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`) | Operations Center, Analytics `/analytics`, Simulation Studio `/simulation`, Performance Lab `/lab` |
| Admin Portal | Admin, Super Admin | `/admin/...` | Administration portal |

Một người dùng nhiều role thấy nhiều portal; quyền vẫn kiểm tra theo permission + scope ở backend, portal chỉ là cách tổ chức giao diện.

## 8. Mục tiêu quy mô bổ sung

Đặc tả v2 thêm: **8 hạng vé**, **15 chương trình khuyến mãi** mỗi sự kiện (mục tiêu cấu hình), **0% bán trùng ghế** (tương ứng INV-001). Các mục tiêu 10.000 người cùng chọn một ghế, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch của bản trước vẫn giữ làm mục tiêu nghiên cứu. Tất cả là mục tiêu, chưa được đo.

## 9. Lĩnh vực áp dụng

Concert/lễ hội âm nhạc, sân vận động/thể thao, rạp chiếu phim, nhà hát, hội nghị/hội thảo, triển lãm, biểu diễn nghệ thuật, sự kiện nội bộ doanh nghiệp, khu vui chơi có phân bổ chỗ ngồi. Ảnh hưởng thiết kế: sơ đồ phải hỗ trợ cả ghế có số và khu đứng/không số (MOD-03), suất chiếu lặp nhiều lần mỗi ngày (MOD-02), vé nội bộ/vé mời không bán công khai (`RESERVED`).

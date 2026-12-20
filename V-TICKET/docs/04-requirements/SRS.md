# Software Requirements Specification (SRS) — V-TICKET 2.0

> Cấu trúc theo ISO/IEC/IEEE 29148 (Software Requirements Specification), rút gọn cho dự án.
> Trạng thái: **Draft** (đã đồng bộ theo [đặc tả v2](product-specification-v2.md) và [spec-v2-mapping.md](spec-v2-mapping.md)) — mọi yêu cầu ở trạng thái `⬜ Not Started (Planned)`.
> SRS không lặp lại nội dung chi tiết: nó **định nghĩa cấu trúc** và **trỏ tới** nơi định nghĩa gốc của từng loại yêu cầu. Số lượng mã trong file này được đếm bằng script từ tài liệu module (20/12/2026).

## 1. Introduction

### 1.1. Purpose

Đặc tả yêu cầu phần mềm của V-TICKET 2.0 để nhóm phát triển, Mentor và AI Coding Agent có cùng một nguồn tham chiếu khi thiết kế, hiện thực, kiểm thử và nghiệm thu.

### 1.2. Scope

V-TICKET là hệ thống web đặt vé sự kiện có ghế ngồi, gồm **20 module thuộc 7 nhóm A–G** theo đặc tả v2 (A. Quản lý nền tảng và sự kiện; B. Đặt vé và điều phối truy cập; C. Giá vé và tài chính; D. Vé điện tử và chuyển nhượng; E. AI, phân tích và xử lý sự cố; F. Kiểm thử và vận hành; G. 6 module đặc trưng), phục vụ **10 role** qua **6 portal**, triển khai theo **5 phase**. Hệ thống:

- **Làm:** quản lý tài khoản, tổ chức và phê duyệt; quản lý sự kiện, địa điểm, suất diễn, đợt mở bán, khuyến mãi; thiết kế sơ đồ ghế có phiên bản; giữ/bán ghế đồng thời không bán trùng (8 trạng thái ghế); phòng chờ ảo và phân phối công bằng; gợi ý, giải thích và phân bổ ghế tối ưu; dự báo phân mảnh; định giá động; ví và thanh toán **mô phỏng**, đối soát, thanh quyết toán; phát hành vé, check-in, chuyển nhượng, bán lại, hỗ trợ khách hàng; phục hồi sự cố có phê duyệt; mô phỏng tất định, phòng thí nghiệm hiệu năng; truy vết giao dịch; thông báo, báo cáo, audit dùng chung.
- **Không làm:** xem [BRD §4.2](BRD.md#42-ngoài-phạm-vi-out-of-scope).

Lĩnh vực áp dụng (concert, thể thao, rạp chiếu phim, nhà hát, hội nghị, triển lãm, biểu diễn nghệ thuật, sự kiện nội bộ, khu vui chơi): [PRD §4](PRD.md#4-lĩnh-vực-áp-dụng).

### 1.3. Definitions, acronyms, abbreviations

Thuật ngữ đầy đủ: [glossary.md](../01-overview/glossary.md).

| Thuật ngữ | Định nghĩa |
|---|---|
| Performance (suất diễn) | Một lần diễn của sự kiện, gắn một `seat_map_version` |
| Performance seat | Ghế cụ thể của một suất diễn — đơn vị tồn kho, nguồn sự thật trạng thái ghế; 8 trạng thái `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` |
| Hold | Lượt giữ ghế có thời hạn (TTL mặc định 300 giây), loại `CUSTOMER`, `ALLOCATION` hoặc `RECOVERY` |
| View restriction | Thuộc tính ghế bị hạn chế/che khuất tầm nhìn trên sơ đồ (`map_seats.view_restriction`) — không phải trạng thái ghế |
| Orphan seat | Ghế trống đơn lẻ bị kẹp giữa các ghế đã bán, khó bán |
| Admission token | Token cho phép người dùng rời phòng chờ vào luồng đặt vé |
| Approval request | Yêu cầu phê duyệt của engine chung MOD-01 (`approval_requests`), theo `subject_type` |
| Recovery plan / offer | Phương án phục hồi sự cố / đề nghị gửi từng khách bị ảnh hưởng |
| Dry-run | Chạy thử phương án, không ghi dữ liệu vận hành |
| Portal | Một trong 6 khu vực giao diện của cùng một frontend (Customer, Organizer, Staff, Finance, Operations Center, Admin) |
| Phase | Một trong 5 giai đoạn phát triển của đặc tả v2 §X |
| Idempotency-Key | Header bảo đảm request lặp lại không tạo tác dụng phụ lần hai |
| BRQ / FEAT / FR / NFR / BR / INV / WF | Business requirement / Feature / Functional requirement / Non-functional requirement / Business rule / Invariant / Workflow |

### 1.4. References

| Tài liệu | Vai trò |
|---|---|
| [product-specification-v2.md](product-specification-v2.md) | Đặc tả v2 — nguồn yêu cầu gốc |
| [spec-v2-mapping.md](spec-v2-mapping.md) | Quyết định đồng bộ: đánh số module, 8 trạng thái ghế, 14 trạng thái sự kiện, chức năng dùng chung, 6 portal, 5 phase |
| [docs/README.md](../README.md) | Quy ước mã, API, dữ liệu, danh mục module |
| [domain-model.md](../08-system-design/domain-model.md) | Thực thể, module sở hữu, trạng thái chuẩn |
| [business-requirements.md](../03-business-analysis/business-requirements.md) | `BRQ-NNN` |
| [business-invariants.md](../03-business-analysis/business-invariants.md) | `INV-NNN` |
| [business-rules.md](../03-business-analysis/business-rules.md) | `BR-GEN-NNN` + chỉ mục BR module |
| [functional-requirements.md](functional-requirements.md) | Danh sách tập trung `FR-<CODE>-NNN` |
| [non-functional-requirements.md](non-functional-requirements.md) | `NFR-NNN` |
| [role-overview.md](../05-roles-permissions/role-overview.md) | Role, scope, permission, SoD |
| [07-workflows/README.md](../07-workflows/README.md) | WF01–WF30 (`WF-GEN-001..030`) |
| [ADR register](../18-decisions/README.md) | Quyết định kiến trúc, gồm [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) |

### 1.5. Overview

§2 mô tả tổng quát; §3 giao diện ngoài; §4 yêu cầu chức năng theo module, chức năng dùng chung, trạng thái và workflow; §5 yêu cầu phi chức năng; §6 yêu cầu dữ liệu; §7 ràng buộc khác; §8 phương pháp xác minh.

## 2. Overall Description

### 2.1. Product perspective

Hệ thống mới, kiến trúc **Modular Monolith** ([ADR-001](../18-decisions/ADR-001-modular-monolith.md)). Ngữ cảnh chi tiết: [system-context.md](../08-system-design/system-context.md).

```mermaid
flowchart LR
    CU["Customer Portal: Guest, Customer"] -->|"HTTPS REST, WebSocket"| VT["V-TICKET (Modular Monolith)"]
    ORG["Organizer Portal: Organizer, Venue Manager"] -->|"HTTPS"| VT
    STF["Staff Portal: Staff (điện thoại tại cổng)"] -->|"HTTPS"| VT
    FIN["Finance Portal: Accountant"] -->|"HTTPS"| VT
    OPC["Operations Center: Operator, Analyst"] -->|"HTTPS, WebSocket"| VT
    ADM["Admin Portal: Admin, Super Admin"] -->|"HTTPS"| VT
    VT -->|"Callback idempotent"| PSP["Payment provider (mô phỏng)"]
    PSP -->|"Webhook"| VT
    VT -->|"Email, SMS, push mô phỏng"| NTF["Kênh thông báo (mô phỏng)"]
    VT --> PG[("PostgreSQL: schema vận hành, sim, lab")]
    VT -.->|"Chờ PoC-01"| RD[("Redis")]
```

### 2.2. Product functions (tóm tắt theo nhóm đặc tả v2)

| Nhóm | Module | Chức năng | BRQ |
|---|---|---|---|
| A. Quản lý nền tảng và sự kiện | MOD-01 ACC, MOD-02 EVT, MOD-03 MAP | Tài khoản, tổ chức, RBAC theo scope và tài nguyên, engine phê duyệt chung; khám phá sự kiện, sự kiện, địa điểm, suất diễn, hạng vé, đợt mở bán, khuyến mãi; Seat Map Studio, phiên bản sơ đồ | BRQ-001, 002, 027 |
| B. Đặt vé và điều phối truy cập | MOD-04 BKG, MOD-05 WRM, MOD-06 SSA | Kho ghế, giữ ghế, giỏ hàng, đơn hàng, vé mời; phòng chờ; 8 chế độ chọn ghế tự động | BRQ-003..006, 012, 014, 016 |
| C. Giá vé và tài chính | MOD-07 PRC, MOD-08 PAY | Giá động, khóa giá, áp dụng khuyến mãi; ví, thanh toán mô phỏng, hoàn tiền, sổ cái kép, đối soát, thanh quyết toán | BRQ-007, 010, 011, 019, 029 |
| D. Vé điện tử và chuyển nhượng | MOD-09 TKT, MOD-10 RSL | Phát hành vé, vé của tôi, check-in, cổng, hỗ trợ khách hàng; chuyển nhượng, tặng, bán lại | BRQ-008, 009, 026 |
| E. AI, phân tích và xử lý sự cố | MOD-11 AIM, MOD-12 RCV | Dự báo, gợi ý, phát hiện bất thường, quản lý mô hình, khung báo cáo; quản lý sự cố, phân tích tác động, tái phân bổ, xử lý khách hàng | BRQ-021, 023, 024, 032 |
| F. Kiểm thử và vận hành | MOD-13 LAB, MOD-14 OPS | Giả lập người dùng, kiểm thử hiệu năng, mô phỏng lỗi; hạ tầng, CI/CD, giám sát, cấu hình, sao lưu, Notification Center | BRQ-022, 031 |
| G. 6 module đặc trưng | MOD-15 GSO, MOD-16 FAE, MOD-17 FRG, MOD-18 REC, MOD-19 TWN, MOD-20 TTM | Tối ưu phân bổ nhiều nhóm; công bằng và chống lạm dụng; dự báo phân mảnh; giải thích đề xuất; digital twin; truy vết, tái hiện, bù trừ, tra cứu audit | BRQ-013, 015, 017, 018, 020, 025 |

### 2.3. User classes and characteristics

10 role theo [role-overview.md](../05-roles-permissions/role-overview.md); persona tại [user-personas.md](../03-business-analysis/user-personas.md).

| Lớp người dùng | Role | Portal | Tần suất | Thiết bị chính | Đặc điểm cần thiết kế |
|---|---|---|---|---|---|
| Khách công chúng | GUEST, CUSTOMER | Customer Portal | Thấp nhưng bùng nổ giờ mở bán | Điện thoại, laptop | Tải đỉnh, accessibility, không đào tạo |
| Người dùng tổ chức | ORGANIZER, VENUE_MANAGER | Organizer Portal | Hằng ngày khi có sự kiện | Laptop | Dữ liệu theo scope tổ chức/địa điểm |
| Tài chính | ACCOUNTANT | Finance Portal | Theo kỳ đối soát | Laptop | Số liệu chính xác, phê duyệt, xuất báo cáo |
| Hiện trường | STAFF | Staff Portal | Theo ca diễn | Điện thoại | Thao tác nhanh, mạng yếu, quyền có thời hạn theo cổng |
| Vận hành, phân tích | OPERATOR, ANALYST | Operations Center | Liên tục / theo dự án | Laptop, màn hình lớn | PII che, giám sát thời gian thực, mô phỏng |
| Quản trị | ADMIN, SUPER_ADMIN | Admin Portal | Liên tục | Laptop | SoD, phê duyệt, audit |

### 2.4. Operating environment

| Thành phần | Môi trường |
|---|---|
| Client | Trình duyệt hiện đại (Chrome, Edge, Firefox, Safari — 2 phiên bản gần nhất), hỗ trợ Canvas 2D và WebSocket |
| Server | Node.js (NestJS + TypeScript) trong container |
| Database | PostgreSQL (Prisma ORM) |
| Môi trường | `local`, `test` (CI), `staging`, `perf-lab`, `demo` — [environments.md](../16-devops/environments.md) |
| Triển khai | Docker Compose; CI GitHub Actions |

### 2.5. Design and implementation constraints

| Ràng buộc | Nguồn |
|---|---|
| Modular Monolith, mỗi module chỉ ghi bảng mình sở hữu | ADR-001, [domain-model.md §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu) |
| PostgreSQL là nguồn sự thật trạng thái ghế | ADR-002 |
| Canvas 2D cho sơ đồ ghế | ADR-006 |
| Thuật toán allocation là thư viện thuần, dùng chung cho runtime và mô phỏng | ADR-009 (Proposed) |
| Domain event log append-only + Transactional Outbox, có từ Phase 1 | ADR-007 (Proposed) |
| Dữ liệu mô phỏng ở schema riêng | ADR-010 (Proposed), INV-012 |
| Mọi phê duyệt qua engine chung MOD-01; bảng phê duyệt riêng của module chỉ giữ `approval_request_id` | [spec-v2-mapping.md §4](spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả) |
| REST `/api/v1`, JSON camelCase, lỗi RFC 9457 | [docs/README.md §7](../README.md#7-quy-ước-kỹ-thuật-dùng-chung-trong-tài-liệu) |

### 2.6. Assumptions and dependencies

Xem [BRD §7](BRD.md#7-giả-định). Phụ thuộc kỹ thuật mở: PoC-01 (Redis), PoC-03 (render 50.000 ghế), PoC-04/05 (allocation), PoC-06 (recovery matching), PoC-07 (simulator tất định). Phụ thuộc chéo phase: MOD-12 (Phase 4) dùng dry-run nội bộ trước khi có MOD-19 (Phase 5); câu hỏi mở tại [PRD §12](PRD.md#12-câu-hỏi-mở).

## 3. External Interface Requirements

### 3.1. User interfaces

Đặc tả v2 §VIII: 6 portal trong cùng một frontend, routing và phân quyền riêng ([spec-v2-mapping.md §7](spec-v2-mapping.md#7-sáu-portal-mục-viii)). Tiền tố cũ `/studio`, `/analytics`, `/simulation`, `/lab` đã bỏ.

| Portal | Route prefix | Role chính | Đặc tả |
|---|---|---|---|
| Customer Portal | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | GUEST, CUSTOMER | [customer-portal.md](../12-ui-ux/customer-portal.md) |
| Organizer Portal | `/organizer/...`; Seat Map Studio `/organizer/studio/...`; Digital Twin `/organizer/twin/...` | ORGANIZER, VENUE_MANAGER | [organizer-portal.md](../12-ui-ux/organizer-portal.md), [seat-map-studio.md](../12-ui-ux/seat-map-studio.md) |
| Staff Portal | `/staff/...` | STAFF | [screen-inventory.md](../12-ui-ux/screen-inventory.md) |
| Finance Portal | `/finance/...` | ACCOUNTANT | [screen-inventory.md](../12-ui-ux/screen-inventory.md) |
| Operations Center | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/timeline`) | OPERATOR, ANALYST | [operations-center.md](../12-ui-ux/operations-center.md), [simulation-studio.md](../12-ui-ux/simulation-studio.md) |
| Admin Portal | `/admin/...` (gồm hộp phê duyệt, `/admin/audit`) | ADMIN, SUPER_ADMIN | [administration-portal.md](../12-ui-ux/administration-portal.md) |

Yêu cầu chung: WCAG 2.1 AA cho luồng khách hàng (NFR-032), responsive từ 360 px cho Customer/Staff Portal (NFR-033), portal nội bộ tối ưu ≥ 1280 px và tách bundle theo route prefix (NFR-048), tiếng Việt. Khách hàng thấy 4 nhóm trạng thái ghế (Còn trống / Đang được giữ / Đã bán / Không bán); role nội bộ thấy đủ 8 trạng thái.

### 3.2. Hardware interfaces

| Thiết bị | Yêu cầu |
|---|---|
| Camera điện thoại của Staff | Quét QR vé qua trình duyệt (Web API camera); không yêu cầu máy quét chuyên dụng |

### 3.3. Software interfaces

| Hệ thống | Giao tiếp | Dữ liệu | Ghi chú |
|---|---|---|---|
| PostgreSQL | Prisma / SQL | Toàn bộ dữ liệu vận hành, schema `sim`, `lab` | Nguồn sự thật |
| Redis | Client Redis | Hàng đợi, cache, rate limit (dự kiến) | Chờ PoC-01, [ADR-008](../18-decisions/ADR-008-redis-usage.md) |
| Payment provider mô phỏng | REST + webhook | Payment intent, kết quả, refund | Idempotent, có kịch bản lỗi — [ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md) |
| Kênh thông báo (email, SMS, push) | Adapter mô phỏng của Notification Center MOD-14 | Vé, nhắc hạn, thông báo hoàn tiền, recovery offer, đến lượt hàng đợi | BR-GEN-014, NFR-049 |
| Nhà cung cấp danh tính Google (OIDC) | Authorization Code + PKCE | Đăng nhập liên kết | IdP thật hay mô phỏng: câu hỏi mở (PRD OQ-09) |
| Python + OR-Tools | Offline, đọc dữ liệu xuất | Kết quả đối chiếu ILP | Chỉ dùng trong LAB, không ở runtime |

### 3.4. Communications interfaces

| Kênh | Quy ước | Tài liệu |
|---|---|---|
| REST | HTTPS, base `/api/v1`, JSON camelCase, cursor pagination, `Idempotency-Key` cho hold/order/payment/refund | [api-conventions.md](../10-api/api-conventions.md) |
| WebSocket | Namespace `/ws`, event `<context>.<topic>` (`seat.status_changed`, `queue.position_updated`, `hold.expiring`, `notification.created`) | [websocket-events.md](../10-api/websocket-events.md) |
| Xác thực | JWT access (~15 phút) + refresh token xoay vòng (cookie httpOnly) | [authentication.md](../10-api/authentication.md) |
| Domain event nội bộ | `<context>.<aggregate>.<past_verb>` qua outbox | [domain-events.md](../10-api/domain-events.md) |

## 4. System Features (Functional Requirements)

### 4.1. Quy ước

- Mỗi feature `FEAT-<CODE>-NNN` được định nghĩa trong `features.md` của module sở hữu; bảng "Ánh xạ đặc tả v2" của mỗi `features.md` gắn từng gạch đầu dòng của đặc tả với feature.
- **`FR-<CODE>-NNN` là phát biểu yêu cầu của `FEAT-<CODE>-NNN` cùng số** (ví dụ FEAT-BKG-002 ↔ FR-BKG-002). FR được liệt kê tập trung tại [functional-requirements.md](functional-requirements.md).
- Mỗi FR truy vết tới BRQ (cấp module), US, AC, TC, API, SCR và mục đặc tả v2 tại [requirements-traceability.md](requirements-traceability.md).
- Use case và user story: [use-case-catalog.md](use-case-catalog.md), [user-story-catalog.md](user-story-catalog.md); tiêu chí chấp nhận: [acceptance-criteria.md](acceptance-criteria.md).
- Mã bị thay thế theo ADR-014 giữ nguyên, gắn nhãn Deprecated, không tái sử dụng.

### 4.2. Features theo module

Số FR hiệu lực đếm bằng script từ `features.md` (tổng 465 FR hiệu lực + 1 Deprecated: FR-PRC-010).

| Module | Mã FR | Feature (định nghĩa gốc) | Phase | FR hiệu lực | BRQ | Kích thích → Phản hồi tiêu biểu |
|---|---|---|---|---|---|---|
| MOD-01 | FR-ACC-NNN | [features.md](../06-modules/01-account-identity/features.md) | 1 | 29 | BRQ-027, 028, 030 | Đăng nhập → access + refresh token; tạo tổ chức → approval request `ORGANIZATION_VERIFICATION` → `identity.organization.verified` |
| MOD-02 | FR-EVT-NNN | [features.md](../06-modules/02-event-management/features.md) | 1 | 35 | BRQ-001, 011 | Gửi duyệt → `PENDING_REVIEW`; mở đợt bán → `ON_SALE` + `catalog.performance.sales_opened` |
| MOD-03 | FR-MAP-NNN | [features.md](../06-modules/03-seat-map-engine/features.md) | 1 | 39 | BRQ-002, 003 | Publish → version bất biến + `venue.seat_map_version.published`; đổi sơ đồ đang bán → `venue.seat_map_version.change_requested` + phê duyệt |
| MOD-04 | FR-BKG-NNN | [features.md](../06-modules/04-booking-engine/features.md) | 2 | 29 | BRQ-003..006 | Giữ ghế → ghế `HELD` hoặc `409 BKG_SEAT_UNAVAILABLE`; bắt đầu thanh toán → `PAYMENT_PENDING`; hết TTL → `booking.hold.expired` |
| MOD-05 | FR-WRM-NNN | [features.md](../06-modules/05-virtual-waiting-room/features.md) | 2 | 18 | BRQ-012 | Tham gia → `WAITING` + vị trí; tới lượt → admission token |
| MOD-06 | FR-SSA-NNN | [features.md](../06-modules/06-smart-seat-allocation/features.md) | 3 | 18 | BRQ-014, 016 | Yêu cầu nhóm k ghế + chế độ lựa chọn → top-k phương án có điểm |
| MOD-07 | FR-PRC-NNN | [features.md](../06-modules/07-dynamic-pricing/features.md) | 4 (lát cắt Phase 2) | 25 | BRQ-019 | Giữ ghế → khóa giá; áp voucher → `pricing.voucher.redeemed`; chính sách giá được duyệt → `pricing.policy.approved` |
| MOD-08 | FR-PAY-NNN | [features.md](../06-modules/08-wallet-payment/features.md) | 2 | 25 | BRQ-007, 010, 011, 029 | Webhook thành công → `payment.payment.succeeded`; webhook trùng → bỏ qua; đối soát lệch → `payment.reconciliation.discrepancy_found` |
| MOD-09 | FR-TKT-NNN | [features.md](../06-modules/09-ticket-checkin/features.md) | 2 | 27 | BRQ-008, 009 | Đơn `PAID` → vé `ISSUED`; quét QR → chấp nhận/từ chối; yêu cầu hỗ trợ → `support.case.created` |
| MOD-10 | FR-RSL-NNN | [features.md](../06-modules/10-resale-marketplace/features.md) | 4 | 18 | BRQ-026 | Mua listing → vé cũ `VOIDED`, vé mới `ISSUED` |
| MOD-11 | FR-AIM-NNN | [features.md](../06-modules/11-ai-machine-learning/features.md) | 5 | 26 | BRQ-018, 032 | Promote mô hình (sau phê duyệt) → `ml.model.promoted`; bất thường → `ml.anomaly.detected` |
| MOD-12 | FR-RCV-NNN | [features.md](../06-modules/12-adaptive-recovery/features.md) | 4 | 28 | BRQ-021, 023, 024 | Phương án được duyệt → thực thi → `recovery.offer.sent`; ghế thay thế ở `RECOVERY_HOLD` |
| MOD-13 | FR-LAB-NNN | [features.md](../06-modules/13-performance-laboratory/features.md) | 5 | 16 | BRQ-021, 022 | Chạy test → `lab.run.completed` + báo cáo có metadata |
| MOD-14 | FR-OPS-NNN | [features.md](../06-modules/14-infrastructure-devops/features.md) | 1 (cơ bản) → 5 | 29 | BRQ-022, 031 | Ngưỡng bị vượt → cảnh báo trên Operations Center; delivery lỗi hết lượt → `notification.delivery.failed` |
| MOD-15 | FR-GSO-NNN | [features.md](../06-modules/15-global-seat-optimization/features.md) | 3 | 19 | BRQ-015, 023 | Lô yêu cầu → kết quả phân bổ + chỉ số orphan; quá timeout → fallback greedy; `allocation.batch.completed` |
| MOD-16 | FR-FAE-NNN | [features.md](../06-modules/16-fair-access-engine/features.md) | 4 | 20 | BRQ-013 | Đóng đăng ký → rút thăm có seed → `access.draw.completed`; tín hiệu rủi ro → `access.risk.flagged` |
| MOD-17 | FR-FRG-NNN | [features.md](../06-modules/17-predictive-seat-fragmentation/features.md) | 3 | 12 | BRQ-018 | Snapshot → orphan rate + dự báo; vượt ngưỡng → `fragmentation.alert.raised` |
| MOD-18 | FR-REC-NNN | [features.md](../06-modules/18-explainable-recommendation/features.md) | 3 | 11 | BRQ-017 | Gợi ý → danh sách ghế + giải thích; what-if → so sánh phương án |
| MOD-19 | FR-TWN-NNN | [features.md](../06-modules/19-event-digital-twin/features.md) | 5 | 22 | BRQ-020, 021, 023 | Chạy kịch bản + seed → `simulation.run.completed` + chỉ số; đẩy cấu hình sang sự kiện thật → `twin.config.promotion_requested` + phê duyệt |
| MOD-20 | FR-TTM-NNN | [features.md](../06-modules/20-transaction-time-machine/features.md) | 5 | 19 | BRQ-025 | Truy vấn đơn → dòng thời gian event; đề xuất bù trừ → `ttm.compensation.proposed` + phê duyệt (SOD-06) |

### 4.3. Chức năng dùng chung (đặc tả v2 §V)

| Nhóm | Module sở hữu | Yêu cầu hệ thống | NFR |
|---|---|---|---|
| Notification Center | MOD-14 OPS | Tiêu thụ domain event, render template theo phiên bản, gửi in-app/email/SMS/push mô phỏng, đánh dấu đã đọc, retry và gửi lại thủ công; tôn trọng tùy chọn nhận thông báo (MOD-01) | NFR-049 |
| Customer Support | MOD-09 TKT | Yêu cầu hỗ trợ, phân loại, phân công, trao đổi, tệp đính kèm, escalation (khiếu nại thanh toán chuyển Accountant), đóng, đánh giá | NFR-026, NFR-028 |
| Dashboard & Reporting | MOD-11 AIM (khung báo cáo), dashboard nghiệp vụ ở từng module, dashboard hệ thống ở MOD-14 | Báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF theo quyền | NFR-026 |
| Approval Workflow | MOD-01 ACC | `approval_requests` theo `subject_type` (tổ chức, sự kiện, hủy sự kiện, đổi sơ đồ sau mở bán, bảng giá/chính sách giá, hoàn tiền, hoàn tiền hàng loạt, thanh quyết toán, phương án phục hồi, ngoại lệ check-in, bồi hoàn tranh chấp, mô hình ML, chạy LAB, đẩy cấu hình twin, bù trừ TTM, vé mời, gán role…); requester ≠ approver; lý do từ chối; lịch sử | NFR-050 |
| Audit & Activity Log | Ghi: kernel `audit_logs`; tra cứu/xuất: MOD-20 | Ai, lúc nào, tài nguyên, trước/sau, lý do, kết quả, `correlation_id`; append-only | NFR-028, INV-013 |

### 4.4. Trạng thái chuẩn

Định nghĩa gốc tại [domain-model.md §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn): ghế theo suất diễn 8 trạng thái; sự kiện 14 trạng thái (`DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED`, `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`, `POSTPONED`, `CANCELLED`, `REFUND_PROCESSING`) với trạng thái bán tổng hợp từ suất diễn; trạng thái chuyển nhượng và check-in nằm trên vé, không nằm trên ghế.

### 4.5. Luồng nghiệp vụ

30 luồng WF01–WF30 của đặc tả v2 §VI tương ứng một-một `WF-GEN-001..030` và 3 luồng tổng thể §VII: [07-workflows/README.md](../07-workflows/README.md), [overall-flows.md](../07-workflows/overall-flows.md). Truy vết WF → module: [requirements-traceability.md §6](requirements-traceability.md#6-wf01wf30--wf-gen--module).

## 5. Non-functional Requirements

Định nghĩa gốc: [non-functional-requirements.md](non-functional-requirements.md) — 50 NFR thuộc 13 nhóm (NFR-045..NFR-050 bổ sung theo đặc tả v2).

| Nhóm | NFR | Ghi chú |
|---|---|---|
| Performance, Scalability | NFR-001..NFR-011, NFR-045, NFR-046 | Mục tiêu nghiên cứu/benchmark, chưa đo (gồm 8 hạng vé, 15 khuyến mãi/sự kiện) |
| Availability & Resilience | NFR-012..NFR-014, NFR-049 | Giao thông báo tin cậy |
| Consistency & Correctness | NFR-015..NFR-020, NFR-047 | Zero double-sell (0% bán trùng), zero double-charge, không vượt giới hạn khuyến mãi là bắt buộc |
| Security, Privacy, Auditability | NFR-021..NFR-029, NFR-050 | Chi tiết bảo mật: [security-requirements.md](../15-security/security-requirements.md); kiểm toán phê duyệt |
| Observability | NFR-030..NFR-031 | |
| Usability & Accessibility | NFR-032..NFR-034, NFR-048 | WCAG 2.1 AA cho luồng khách hàng; đáp ứng của 6 portal |
| Maintainability, Testability, Portability | NFR-035..NFR-041 | |
| Determinism of Simulation | NFR-042..NFR-044 | |

## 6. Data Requirements

| Hạng mục | Yêu cầu | Tài liệu |
|---|---|---|
| Mô hình dữ liệu | Thực thể và module sở hữu theo domain model; bảng `snake_case` số nhiều, UUID PK, `timestamptz` UTC, tiền `BIGINT` VND, audit fields | [domain-model.md](../08-system-design/domain-model.md), [logical-model.md](../09-database/logical-model.md) |
| Toàn vẹn | INV-001..INV-015 thực thi ở DB/domain | [constraints.md](../09-database/constraints.md) |
| Phân loại dữ liệu | PII (tên, email, SĐT, thông tin người tham dự), dữ liệu tài chính (payment, ledger, settlement), dữ liệu vận hành, dữ liệu mô phỏng (schema `sim`/`lab`) | [data-protection.md](../15-security/data-protection.md) |
| Lưu trữ và vòng đời | Hold/queue entry hết hạn được dọn định kỳ; `audit_logs`, `domain_events`, `ledger_postings` append-only, không xóa | [data-lifecycle.md](../09-database/data-lifecycle.md) |
| Dữ liệu cho phân tích | Chỉ dạng ẩn danh/tổng hợp (BR-GEN-007) | MOD-11 |

## 7. Other Requirements

| Loại | Yêu cầu |
|---|---|
| Pháp lý | Tuân thủ quy định bảo vệ dữ liệu cá nhân của Việt Nam; thanh toán chỉ mô phỏng nên không xử lý dữ liệu thẻ thật |
| Kiểm toán | Audit log append-only cho hành động nhạy cảm và quyết định phê duyệt (BR-GEN-003, NFR-028, NFR-050) |
| Trung thực số liệu | Mọi số liệu hiệu năng kèm cấu hình máy, dataset, seed (BR-GEN-013, NFR-044) |

## 8. Verification

| Loại yêu cầu | Phương pháp xác minh | Tài liệu |
|---|---|---|
| FR | Unit, integration, E2E (Jest, Testcontainers, Playwright) | [test-strategy.md](../14-testing/test-strategy.md) |
| INV, BR | Test business rule + truy vấn kiểm tra invariant | [concurrency-testing.md](../14-testing/concurrency-testing.md) |
| NFR hiệu năng | k6 trong Performance Lab (môi trường `perf-lab`) | [performance-testing.md](../14-testing/performance-testing.md) |
| Phục hồi, sự cố | Failure simulation | [failure-simulation.md](../14-testing/failure-simulation.md) |
| Chấp nhận | UAT theo AC, theo phase | [acceptance-testing.md](../14-testing/acceptance-testing.md) |
| Truy vết | RTM sinh bằng script | [requirements-traceability.md](requirements-traceability.md) |

## 9. Liên kết

- [PRD](PRD.md) · [BRD](BRD.md) · [Architecture Overview](../08-system-design/architecture-overview.md) · [Đặc tả v2](product-specification-v2.md) · [Ánh xạ đặc tả v2](spec-v2-mapping.md)

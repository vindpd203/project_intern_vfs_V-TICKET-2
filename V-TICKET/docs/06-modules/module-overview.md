# Module Overview — V-TICKET 2.0

> Tổng quan 20 module theo **7 nhóm A–G** và **5 phase** của [đặc tả v2](../04-requirements/product-specification-v2.md) (ánh xạ: [spec-v2-mapping §1–§2](../04-requirements/spec-v2-mapping.md#1-đánh-số-module)). Mindmap gốc của người dùng dùng đánh số cũ và nhãn MVP/P1/P2 — không còn dùng làm ưu tiên.
> Bounded context theo [domain-model §1](../08-system-design/domain-model.md#1-bounded-context-và-module). Mọi số liệu ở mục 2 được **đếm bằng script** từ file của từng module ngày 20/12/2026 (ID định nghĩa ở cột đầu bảng hoặc tiêu đề), không ước lượng.
> Trạng thái mọi module: **⬜ Not Started (Planned)** — chưa có code.

## 1. Bảng tổng hợp theo nhóm

Cột "Role có quyền đặc thù" đếm số PERM còn hiệu lực của module mà role đó không bị Deny, **loại** quyền dùng chung cho mọi role đã đăng nhập (quy tắc ở [permission-matrix §2.2](../05-roles-permissions/permission-matrix.md#22-theo-role-số-ô-sau-chuẩn-hóa-gồm-cả-perm-deprecated)). Ký hiệu role: G CU OR VM ST AC OP AN AD SA = ROLE-01..10 (R01..R10).

### A. Quản lý nền tảng và sự kiện

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-01](01-account-identity/README.md) | ACC | Account & Identity Management / Tài khoản & Định danh | Phase 1 | Xác thực, hồ sơ và phân quyền có phạm vi cho 10 role; **engine phê duyệt chung** | G (1), CU (1), OR (17), VM (7), ST (3), AC (8), OP (11), AN (4), AD (20), SA (27) | Identity |
| [MOD-02](02-event-management/README.md) | EVT | Event Management / Quản lý sự kiện | Phase 1 | Vòng đời sự kiện (14 trạng thái), suất diễn, hạng vé, địa điểm, đợt mở bán; **quản lý khuyến mãi** (đặc tả §2.7) | OR (25), VM (8), ST (2), AC (8), OP (8), AN (7), AD (11), SA (11) | Catalog |
| [MOD-03](03-seat-map-engine/README.md) | MAP | Seat Map Engine / Sơ đồ ghế | Phase 1 | Seat Map Studio: thiết kế và hiển thị sơ đồ tới 50.000 ghế (mục tiêu nghiên cứu), phiên bản bất biến (INV-008), đổi sơ đồ sau mở bán có phê duyệt | OR (14), VM (14), ST (1), OP (8), AN (3), AD (4), SA (5) | Venue & Layout |

### B. Đặt vé và điều phối truy cập

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-04](04-booking-engine/README.md) | BKG | Real-time Booking Engine / Đặt vé thời gian thực | Phase 2 | Giữ ghế và tạo đơn không bán trùng; 8 trạng thái ghế, vé mời/nội bộ, đơn bất thường | CU (6), OR (7), VM (4), AC (3), OP (9), AN (1), AD (2), SA (5) | Inventory & Booking |
| [MOD-05](05-virtual-waiting-room/README.md) | WRM | Virtual Waiting Room / Phòng chờ ảo | Phase 2 | Điều tiết 200.000 người truy cập khi mở bán (mục tiêu nghiên cứu): hàng đợi, admission token, recall | G (4), CU (5), OR (5), OP (7), AN (1), AD (3), SA (4) | Inventory & Booking |
| [MOD-06](06-smart-seat-allocation/README.md) | SSA | Smart Seat Allocation / Phân bổ ghế thông minh | Phase 3 | Gợi ý k ghế liền nhau tốt nhất cho một nhóm, chấm điểm đa tiêu chí | CU (3), OR (6), VM (1), OP (5), AN (4), AD (3), SA (7) | Allocation (thư viện thuần) |

### C. Giá vé và tài chính

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-07](07-dynamic-pricing/README.md) | PRC | Dynamic Pricing Engine / Định giá động | Phase 4 | Bảng giá, chính sách định giá động có trần/sàn, khóa giá, **áp dụng** voucher (cấu hình khuyến mãi chuyển sang MOD-02) | CU (3), OR (15), ST (1), AC (8), OP (6), AN (6), AD (6), SA (7) | Pricing |
| [MOD-08](08-wallet-payment/README.md) | PAY | Wallet & Payment / Ví & Thanh toán | Phase 2 | Ví, thanh toán mô phỏng idempotent, sổ cái kép, hoàn tiền (đơn lẻ, hàng loạt), đối soát, **thanh quyết toán** | CU (6), OR (9), AC (26), OP (11), AN (1), AD (6), SA (3) | Payment |

### D. Vé điện tử và chuyển nhượng

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-09](09-ticket-checkin/README.md) | TKT | Ticket Issuance & Check-in / Phát hành vé & Soát vé | Phase 2 | Vé QR ký số, check-in một lần, cổng, chuyển nhượng tối thiểu, ngoại lệ check-in; **Customer Support** | CU (10), OR (12), VM (3), ST (9), AC (3), OP (15), AN (3), AD (11), SA (3) | Ticketing |
| [MOD-10](10-resale-marketplace/README.md) | RSL | Ticket Resale Marketplace / Chợ bán lại vé | Phase 4 | Bán lại có giá trần, giao dịch escrow, tranh chấp, rủi ro đầu cơ; **chính sách chuyển nhượng** (`TransferPolicyService`) | CU (10), OR (3), AC (6), OP (5), AN (1), AD (8), SA (11) | Ticketing |

### E. AI, phân tích và xử lý sự cố

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-11](11-ai-machine-learning/README.md) | AIM | AI & Machine Learning / Trí tuệ nhân tạo & Học máy | Phase 5 | Dự báo nhu cầu, phân nhóm khách, cảnh báo bất thường, model registry; **khung Dashboard & Reporting** | CU (1), OR (8), AC (5), OP (11), AN (16), AD (14), SA (11) | Intelligence |
| [MOD-12](12-adaptive-recovery/README.md) | RCV | Adaptive Recovery Engine / Phục hồi thích ứng | Phase 4 | Sự cố, phân tích tác động, phương án tái phân bổ 500–5.000 ghế (mục tiêu nghiên cứu), dry-run, offer, hoàn tiền phục hồi | CU (3), OR (14), VM (7), ST (3), AC (8), OP (26), AN (2), AD (7), SA (8) | Recovery |

### F. Kiểm thử và vận hành

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-13](13-performance-laboratory/README.md) | LAB | Simulation & Performance Laboratory / Phòng thí nghiệm mô phỏng & hiệu năng | Phase 5 | Kịch bản tải, benchmark thuật toán, failure injection, kết quả tái lập kèm cấu hình máy | OP (12), AN (11), AD (3), SA (14) | Simulation |
| [MOD-14](14-infrastructure-devops/README.md) | OPS | Infrastructure & DevOps / Hạ tầng & Vận hành kỹ thuật | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | CI/CD, jobs, observability, feature flag, cửa sổ bảo trì, giới hạn hệ thống, backup/restore; **Notification Center** | OP (8), AD (7), SA (12) | Platform |

### G. 6 module đặc trưng của V-TICKET 2.0

| MOD | Mã | Tên (đặc tả) / Tiếng Việt | Phase | Mục đích & chức năng chính | Role có quyền đặc thù (số PERM) | Bounded context |
|---|---|---|---|---|---|---|
| [MOD-15](15-global-seat-optimization/README.md) | GSO | Global Seat Optimization / Tối ưu ghế toàn cục | Phase 3 | Phân bổ nhiều nhóm cùng lúc theo batch, hồ sơ trọng số mục tiêu, đối chiếu OR-Tools | CU (4), OR (13), AC (2), OP (9), AN (6), AD (3), SA (4) | Allocation (thư viện thuần) |
| [MOD-16](16-fair-access-engine/README.md) | FAE | Fair Access Engine / Phân phối công bằng | Phase 4 | Lottery có seed, quota, giới hạn mua, quyền mua thành viên, đánh giá rủi ro bot, khiếu nại hạn chế | CU (7), OR (13), OP (11), AN (4), AD (8), SA (8) | Inventory & Booking |
| [MOD-17](17-predictive-seat-fragmentation/README.md) | FRG | Predictive Seat Fragmentation / Dự báo phân mảnh ghế | Phase 3 | Snapshot và dự báo phân mảnh, đề xuất giảm ghế lẻ, cảnh báo khu vực | OR (11), VM (3), AC (2), OP (10), AN (7), AD (5), SA (7) | Allocation (thư viện thuần) |
| [MOD-18](18-explainable-recommendation/README.md) | REC | Explainable Seat Recommendation / Gợi ý ghế có giải thích | Phase 3 | Gợi ý ghế kèm giải thích, what-if, preset gợi ý có phê duyệt | G (4), CU (8), OR (4), OP (2), AN (5), SA (2) | Allocation (thư viện thuần) |
| [MOD-19](19-event-digital-twin/README.md) | TWN | Event Digital Twin / Bản sao số sự kiện | Phase 5 | Mô phỏng sự kiện tất định (seed), chạy lặp, phân tích quyết định, đẩy cấu hình sang sự kiện thật có phê duyệt | OR (14), VM (11), AC (3), OP (15), AN (13), AD (4), SA (4) | Simulation |
| [MOD-20](20-transaction-time-machine/README.md) | TTM | Transaction Time Machine / Cỗ máy thời gian giao dịch | Phase 5 | Timeline sự kiện, snapshot, replay, bù trừ có phê duyệt, đối chiếu xuyên module, hồ sơ điều tra; **tra cứu/xuất audit log** | OR (1), AC (17), OP (23), AN (2), AD (16), SA (22) | Recovery |

## 2. Số lượng đặc tả theo module

Số ID định nghĩa trong file chuẩn của module (`features.md` → FEAT, `user-stories.md` → US, `use-cases.md` → UC, `acceptance-criteria.md` → AC, `business-rules.md` → BR, `edge-cases.md` → EC, `test-cases.md` → TC, `api-specification.md` → API, `ui-ux.md` → SCR, `roles-permissions.md` → PERM, `workflows.md` → WF nội module). Số trong ngoặc là số dòng định nghĩa có ghi `Deprecated (ADR-014)` — có thể là cả mục hoặc chỉ một phần (route/tham số cũ) của mục; vẫn tính trong tổng, mã không tái sử dụng. Riêng PERM: 8 mã Deprecated toàn phần (PERM-PRC-011..015, 017..019).

| MOD | Mã | Nhóm | Phase | FEAT | US | UC | AC | BR | EC | TC | API | SCR | PERM | WF |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| MOD-01 | ACC | A | Phase 1 | 29 | 43 | 23 | 56 | 58 | 32 | 105 | 80 (3) | 32 | 56 | 14 |
| MOD-02 | EVT | A | Phase 1 | 35 | 47 | 24 | 64 | 62 | 34 | 123 (1) | 91 | 26 (1) | 37 | 16 |
| MOD-03 | MAP | A | Phase 1 | 39 | 49 | 19 | 52 | 43 | 33 | 96 | 27 | 17 | 16 | 9 |
| MOD-04 | BKG | B | Phase 2 | 29 | 39 | 22 | 60 | 48 | 33 | 107 (2) | 32 | 11 | 21 (1) | 15 |
| MOD-05 | WRM | B | Phase 2 | 18 | 28 | 16 | 34 | 34 | 26 | 77 | 17 | 7 | 13 | 14 |
| MOD-06 | SSA | B | Phase 3 | 18 | 27 (1) | 10 | 53 (2) | 35 | 26 | 97 (2) | 13 (1) | 8 | 10 | 8 |
| MOD-07 | PRC | C | Phase 4 | 26 (2) | 34 (4) | 19 (3) | 57 (3) | 45 (2) | 28 | 87 (2) | 37 (12) | 18 (4) | 30 (8) | 11 (1) |
| MOD-08 | PAY | C | Phase 2 | 25 | 34 | 27 | 74 (1) | 55 (2) | 35 | 119 (1) | 63 (4) | 26 | 35 | 15 |
| MOD-09 | TKT | D | Phase 2 | 27 | 32 | 19 | 61 | 48 | 32 | 104 | 56 (2) | 24 | 32 | 13 (1) |
| MOD-10 | RSL | D | Phase 4 | 18 | 25 | 13 | 49 | 48 | 24 | 75 | 31 (1) | 16 | 23 | 9 |
| MOD-11 | AIM | E | Phase 5 | 26 (1) | 36 | 19 | 52 | 52 | 30 | 91 | 46 (2) | 21 (2) | 25 | 10 (1) |
| MOD-12 | RCV | E | Phase 4 | 28 | 37 | 23 | 56 | 44 (2) | 30 | 99 | 36 (1) | 14 | 32 | 11 |
| MOD-13 | LAB | F | Phase 5 | 16 | 21 | 12 | 43 | 26 | 18 | 70 | 27 (1) | 12 (1) | 15 | 7 |
| MOD-14 | OPS | F | Phase 1 | 29 | 29 | 19 | 35 | 41 | 30 | 80 | 29 | 13 | 14 | 12 |
| MOD-15 | GSO | G | Phase 3 | 19 | 28 | 15 | 48 | 39 | 27 | 85 | 27 | 12 | 19 | 10 |
| MOD-16 | FAE | G | Phase 4 | 20 | 28 | 24 | 48 | 40 | 26 | 86 | 48 | 20 | 30 | 10 |
| MOD-17 | FRG | G | Phase 3 | 12 | 17 | 12 | 37 | 29 | 24 | 73 | 22 | 9 | 11 | 8 |
| MOD-18 | REC | G | Phase 3 | 11 | 23 | 14 | 38 | 33 | 25 | 72 | 21 | 9 | 14 | 8 |
| MOD-19 | TWN | G | Phase 5 | 22 | 26 | 10 | 46 | 36 | 22 | 93 | 34 | 12 | 15 | 7 |
| MOD-20 | TTM | G | Phase 5 | 19 | 25 | 14 | 43 (1) | 30 | 22 (1) | 94 (1) | 37 (2) | 14 | 25 | 8 |
| **Tổng** | | | | **466** (3) | **628** (5) | **354** (3) | **1006** (7) | **846** (6) | **557** (1) | **1833** (9) | **774** (29) | **321** (8) | **473** (9) | **215** (3) |

Luồng end-to-end liên module theo đặc tả (WF01–WF30) nằm ở [07-workflows](../07-workflows/README.md), không tính trong cột WF ở trên.

## 3. Theo phase phát hành

| Phase | Tên | Module | Số FEAT | Số PERM |
|---|---|---|---|---|
| Phase 1 | Nền tảng quản lý | MOD-01 ACC, MOD-02 EVT, MOD-03 MAP, MOD-14 OPS (cơ bản) | 132 | 123 |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT | 99 | 101 |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | 60 | 54 |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07 PRC, MOD-10 RSL, MOD-12 RCV, MOD-16 FAE | 92 | 115 |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11 AIM, MOD-13 LAB, MOD-19 TWN, MOD-20 TTM, hoàn thiện MOD-14 OPS | 83 | 80 |

Số FEAT/PERM của MOD-14 OPS tính một lần ở Phase 1 (module trải từ Phase 1 tới Phase 5). Lát cắt tối thiểu dùng trước phase chính thức (bảng giá tĩnh và voucher cơ bản ở Phase 2, hàm đếm ghế lẻ ở Phase 3): [spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2). Nền tảng dùng chung có từ Phase 1: `domain_events` + outbox, `audit_logs`, `idempotency_records`, khung kiểm thử, giám sát cơ bản.

## 4. Chức năng dùng chung (đặc tả §V) và module sở hữu

| Nhóm chức năng | Module sở hữu | Bảng sở hữu | Module khác dùng thế nào |
|---|---|---|---|
| Approval Workflow | [MOD-01 ACC](01-account-identity/README.md) (engine) | `approval_policies`, `approval_requests`, `approval_steps` | Tạo request với `subject_type` theo registry (BR-ACC-052), giữ `PENDING_APPROVAL` của đối tượng mình, phản ứng `identity.approval.approved/rejected`; SoD tập trung (BR-ACC-053) — [role-overview §7](../05-roles-permissions/role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng) |
| Notification Center | [MOD-14 OPS](14-infrastructure-devops/README.md) | `ops.notification_templates`, `ops.notifications`, `ops.notification_deliveries` | Module nghiệp vụ cung cấp template + phát domain event; tùy chọn nhận thông báo ở MOD-01 (`notification_preferences`) |
| Customer Support | [MOD-09 TKT](09-ticket-checkin/README.md) | `support_cases`, `support_messages`, `support_attachments` | Staff/Operator/Admin xử lý; khiếu nại thanh toán chuyển Accountant (MOD-08); liên kết timeline MOD-20 |
| Dashboard & Reporting | [MOD-11 AIM](11-ai-machine-learning/README.md) (khung báo cáo) | `report_definitions`, `report_runs`, `report_exports`, `analytics_daily_facts` | Mỗi module giữ dashboard nghiệp vụ của mình; dashboard hệ thống/kỹ thuật thuộc MOD-14 |
| Audit & Activity Log | Ghi: shared kernel `audit_logs` (`AuditService`); tra cứu/xuất: [MOD-20 TTM](20-transaction-time-machine/README.md) | `audit_logs` (kernel) | Mọi module ghi qua `AuditService`; MOD-01 hiển thị nhật ký hoạt động người dùng là bộ lọc trên cùng dữ liệu (BR-ACC-057) |
| Promotion Management | Cấu hình: [MOD-02 EVT](02-event-management/README.md); áp dụng: [MOD-07 PRC](07-dynamic-pricing/README.md) | EVT: `promotions`, `vouchers`, `promotion_stats`; PRC: `voucher_redemptions`, `pricing_usage_counters` | PRC kiểm điều kiện và ghi lượt dùng trong transaction (D18) |
| Transfer policy | [MOD-10 RSL](10-resale-marketplace/README.md) (`TransferPolicyService`) | — | MOD-09 chuyển nhượng tối thiểu ở Phase 2, hỏi điều kiện qua RSL khi có (PERM-RSL-021) |

## 5. Module điểm nhấn

Top 8 theo đặc tả §XI (là **đề xuất**, chưa phải tính năng độc quyền đã kiểm chứng): 1 MOD-12 RCV, 2 MOD-15 GSO, 3 MOD-19 TWN, 4 MOD-03 MAP, 5 MOD-17 FRG, 6 MOD-20 TTM, 7 MOD-06 SSA, 8 MOD-16 FAE. Nhóm G là 6 module đặc trưng của V-TICKET 2.0.

## 6. Liên kết

- Phụ thuộc giữa module: [module-dependencies.md](module-dependencies.md)
- Role sử dụng module: [module-role-matrix.md](module-role-matrix.md) · Ma trận quyền: [permission-matrix.md](../05-roles-permissions/permission-matrix.md)
- Bộ tài liệu chuẩn của module: [README.md](README.md#2-bộ-tài-liệu-chuẩn-của-một-module)
- Phạm vi phát hành: [spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)

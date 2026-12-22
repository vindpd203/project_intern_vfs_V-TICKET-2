# Product Backlog — V-TICKET 2.0

> Backlog ở mức **TASK** cho lộ trình Phase 0–5 ([roadmap.md](roadmap.md)), đồng bộ với đặc tả v2 ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2), ADR-014).
> TASK-001..086 giữ nguyên mã của vòng 1 và được **gán lại phase**; TASK-087..138 là việc mới phát sinh từ đặc tả v2.
> SP là ước lượng. Các task có code một phần vẫn In Progress đến khi đủ bằng chứng nghiệm thu. Xem [tiến độ](../../../PROGRESS.md).
> Bảng task và thống kê được sinh bằng script từ dữ liệu backlog và đối chiếu với `features.md` của 20 module (mọi FEAT được tham chiếu đều tồn tại). Cập nhật: 21/12/2026.

## 1. Quy ước

| Cột | Ý nghĩa |
|---|---|
| MoSCoW | **Must** = bắt buộc để đạt "kết quả mong đợi" của phase ([milestones.md](milestones.md)); **Should** = thuộc phase nhưng cắt/hoãn được theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian); **Could** = mở rộng, chỉ làm khi còn thời gian. Không còn nhãn Won't: mọi module đều có phase trong đặc tả v2 |
| SP (ước lượng) | Thang Fibonacci 1–13. **Cơ sở ước lượng**: task vòng 1 giữ SP cũ; task mới ước lượng theo số FEAT được gom (~1–1,5 SP/FEAT cho CRUD/màn hình, cao hơn cho thuật toán, đồng thời, tiền) và so sánh với task vòng 1 có độ phức tạp tương tự. Task > 8 SP ghi "tách trước khi nhận" và phải tách trước khi vào sprint |
| FEAT liên quan | Mã FEAT có thật trong `06-modules/<module>/features.md`; `—` = task kỹ thuật/tài liệu không gắn FEAT. Một FEAT có thể xuất hiện ở nhiều task khi module ghi FEAT trải qua nhiều phase (ví dụ FEAT-OPS-026 Phase 1 → 2 → 5) |
| Phụ thuộc | TASK phải xong trước. Script kiểm tra: không task nào phụ thuộc task ở phase sau |
| Phase | Phase 0–5 theo [roadmap.md](roadmap.md); bảng ở §3 nhóm theo phase |
| `TASK-NNNx` | Phần tách của TASK-NNN cho lát cắt dọc (§6), ví dụ TASK-046a. Phần còn lại vẫn thuộc TASK-NNN ở §3. SP của phần tách là **ước lượng lại**, không cộng vào thống kê §5 |

## 2. Epic theo module

Epic gom theo **module chính** (mã đầu tiên trong cột Module). Phase chính thức của module theo đặc tả v2: Phase 1 ACC, EVT, MAP, OPS (cơ bản); Phase 2 BKG, WRM, PAY, TKT; Phase 3 SSA, GSO, FRG, REC; Phase 4 PRC, RSL, RCV, FAE; Phase 5 AIM, LAB, TWN, TTM, OPS (hoàn thiện). Epic có task ở phase sớm hơn phase chính thức là do **lát cắt tối thiểu** (PRC Phase 2, FRG Phase 3 cùng phase) hoặc PoC/nền tảng dùng chung.

| Epic (module chính) | Số task | Phase | SP (ước lượng) | Task |
|---|---|---|---|---|
| GEN | 18 | 0, 1, 5 | 79 | TASK-001, TASK-002, TASK-003, TASK-004, TASK-007, TASK-008, TASK-009, TASK-018, TASK-019, TASK-022, TASK-023, TASK-024, TASK-025, TASK-026, TASK-085, TASK-086, TASK-087, TASK-103 |
| ACC | 10 | 0, 1, 5 | 56 | TASK-005, TASK-035, TASK-036, TASK-037, TASK-081, TASK-090, TASK-091, TASK-092, TASK-093, TASK-094 |
| Tất cả | 1 | 0 | 13 | TASK-006 |
| BKG | 11 | 0, 2 | 61 | TASK-010, TASK-011, TASK-020, TASK-045, TASK-046, TASK-047, TASK-048, TASK-049, TASK-050, TASK-106, TASK-107 |
| MAP | 9 | 0, 1, 2 | 52 | TASK-012, TASK-041, TASK-042, TASK-043, TASK-044, TASK-099, TASK-100, TASK-101, TASK-118 |
| SSA | 6 | 3 | 28 | TASK-013, TASK-021, TASK-053, TASK-054, TASK-055, TASK-119 |
| GSO | 5 | 3 | 32 | TASK-014, TASK-056, TASK-057, TASK-058, TASK-120 |
| RCV | 7 | 4 | 47 | TASK-015, TASK-065, TASK-066, TASK-067, TASK-068, TASK-071, TASK-127 |
| TWN | 5 | 5 | 39 | TASK-016, TASK-069, TASK-070, TASK-134, TASK-135 |
| OPS | 17 | 0, 1, 2, 5 | 69 | TASK-017, TASK-028, TASK-029, TASK-030, TASK-031, TASK-032, TASK-033, TASK-034, TASK-082, TASK-083, TASK-084, TASK-088, TASK-089, TASK-102, TASK-116, TASK-117, TASK-138 |
| LAB | 6 | 0, 2, 5 | 31 | TASK-027, TASK-078, TASK-079, TASK-080, TASK-133, TASK-137 |
| EVT | 7 | 1 | 41 | TASK-038, TASK-039, TASK-040, TASK-095, TASK-096, TASK-097, TASK-098 |
| WRM | 3 | 2 | 16 | TASK-051, TASK-052, TASK-108 |
| PAY | 7 | 2 | 39 | TASK-059, TASK-060, TASK-061, TASK-064, TASK-109, TASK-110, TASK-111 |
| TKT | 6 | 2 | 35 | TASK-062, TASK-063, TASK-112, TASK-113, TASK-114, TASK-115 |
| FAE | 3 | 4 | 26 | TASK-072, TASK-128, TASK-129 |
| PRC | 5 | 2, 4 | 34 | TASK-073, TASK-104, TASK-105, TASK-124, TASK-125 |
| REC | 2 | 3 | 13 | TASK-074, TASK-123 |
| TTM | 2 | 5 | 21 | TASK-075, TASK-136 |
| RSL | 2 | 4 | 16 | TASK-076, TASK-126 |
| AIM | 4 | 5 | 37 | TASK-077, TASK-130, TASK-131, TASK-132 |
| FRG | 2 | 3 | 16 | TASK-121, TASK-122 |

## 3. Backlog

### 3.1. Phase 0 — Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao

Tổng: 26 task (1 task mới từ TASK-087), 119 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-001 | Kiểm tra repository (cấu trúc, `V-TICKET/Backend`, `V-TICKET/Frontend` rỗng, git chưa có commit) và ghi nhận hiện trạng | GEN | — | Must | 1 | — | 🔄 In Progress |
| TASK-002 | Thiết lập quy ước tài liệu, mã định danh, module code, trạng thái ([docs/README.md](../README.md)) | GEN | — | Must | 2 | TASK-001 | 🔄 In Progress |
| TASK-003 | Nghiên cứu thị trường, đối thủ, SWOT, khác biệt 3 trụ cột | GEN | — | Should | 3 | TASK-002 | 🔄 In Progress |
| TASK-004 | Phân tích nghiệp vụ: stakeholder, persona, journey, business rules, INV-001..015 | GEN | — | Must | 5 | TASK-002 | 🔄 In Progress |
| TASK-005 | Đặc tả 10 role, permission matrix, SOD-01..07, module-role matrix | ACC | — | Must | 5 | TASK-004 | 🔄 In Progress |
| TASK-006 | Đặc tả 20 module theo bộ 17 file chuẩn (+ 3 file thuật toán cho 11 module) | Tất cả | — | Must | 13 | TASK-004, TASK-005 | 🔄 In Progress |
| TASK-007 | FR/NFR, use case, user story, acceptance criteria, RTM | GEN | — | Must | 8 | TASK-006 | 🔄 In Progress |
| TASK-008 | Workflow liên module `WF-GEN-001..030` (WF01–WF30 của đặc tả v2) + 3 luồng tổng thể | GEN | — | Must | 5 | TASK-006 | 🔄 In Progress |
| TASK-087 | Đồng bộ bộ tài liệu theo đặc tả v2: đánh số lại module, 8 trạng thái ghế, 14 trạng thái sự kiện, WF01–WF30, 6 portal, 5 phase, chức năng dùng chung ([spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md), ADR-014) | GEN | — | Must | 8 | TASK-006..008 | 🔄 In Progress |
| TASK-009 | Review tài liệu: link hỏng, ID trùng, mâu thuẫn quyền/nghiệp vụ; đồng bộ README, PROGRESS, Worklog, AGENTS | GEN | — | Must | 3 | TASK-006..008, TASK-087 | 🔄 In Progress |
| TASK-017 | Chuẩn bị môi trường PoC tách biệt (Docker Compose PostgreSQL + Redis, dữ liệu sinh sẵn 50.000 ghế); vị trí thư mục PoC cần chốt, không trộn vào `Backend`/`Frontend` | OPS | — | Must | 2 | TASK-009 | ⬜ Not Started |
| TASK-010 | **PoC-01 concurrency**: N request đồng thời giữ cùng ghế/cùng nhóm ghế; so sánh `UPDATE … WHERE status='AVAILABLE'` trong một transaction vs Redis lock; đo latency p50/p95/p99, tỷ lệ lỗi, số double-sell | BKG | FEAT-BKG-002, 011 | Must | 8 | TASK-017 | ⬜ Not Started |
| TASK-011 | **PoC-02 idempotency**: `idempotency_records` cho hold/order/payment; replay cùng key cùng payload → cùng kết quả; cùng key khác payload → lỗi; request trùng đang xử lý | BKG, PAY | FEAT-BKG-012; FEAT-PAY-002 | Must | 5 | TASK-017 | ⬜ Not Started |
| TASK-012 | **PoC-03 render 50k ghế**: Canvas 2D, pan/zoom, hit-test chọn ghế, cập nhật trạng thái theo lô; đo FPS và thời gian vẽ đầu | MAP | FEAT-MAP-013, 036 | Must | 5 | TASK-017 | ⬜ Not Started |
| TASK-018 | Báo cáo PoC-01/02/03 (số đo + cấu hình máy); cập nhật ADR-008, ADR-012 sang Accepted/Rejected, bổ sung bằng chứng cho ADR-006 | GEN | — | Must | 3 | TASK-010..012 | ⬜ Not Started |
| TASK-019 | Architecture overview, bounded context, component diagram theo Modular Monolith (ADR-001) | GEN | — | Must | 5 | TASK-018 | ⬜ Not Started |
| TASK-020 | Concurrency + consistency strategy dựa trên số đo PoC-01/02; quyết định ADR-007 (outbox); chốt DM-OPEN-01 | BKG, PAY | — | Must | 3 | TASK-018 | ⬜ Not Started |
| TASK-027 | Test strategy, concurrency test plan, failure simulation plan | LAB | — | Must | 3 | TASK-019 | ⬜ Not Started |
| TASK-022 | Logical model, ERD, data dictionary, constraints cho bảng Phase 1–2 (partial unique index cho INV-001, 002, 004, 006; trigger INV-003, 008; DB role cho INV-012, 013) | GEN | — | Must | 8 | TASK-019, TASK-020 | ⬜ Not Started |
| TASK-023 | Indexing strategy, transaction boundaries, data lifecycle | GEN | — | Must | 3 | TASK-022 | ⬜ Not Started |
| TASK-024 | API conventions, error codes, đặc tả REST Phase 1–2 (`/api/v1`, problem+json, `Idempotency-Key`, cursor pagination) | GEN | — | Must | 5 | TASK-022 | ⬜ Not Started |
| TASK-025 | Catalog WebSocket events và domain events (danh sách canonical) | GEN | — | Must | 3 | TASK-024 | ⬜ Not Started |
| TASK-026 | Wireframe màn hình Phase 1–2 theo 6 portal: Customer Portal, Organizer Portal (gồm Seat Map Studio `/organizer/studio/...`), Staff Portal, Finance Portal, Admin Portal; Operations Center rút gọn (`/ops/...`) | GEN | — | Must | 5 | TASK-024, TASK-012 | 🔄 In Progress |
| TASK-028 | Hoàn thiện khung Express trong `V-TICKET/Backend`, chia module theo bounded context, rule cấm import chéo nội bộ module; thư viện allocation tạm đặt là module thuần trong Backend (chốt tại ADR-009, Phase 3) | OPS | — | Must | 3 | TASK-019 | 🔄 In Progress |
| TASK-029 | Nghiệm thu ở MS-1; trong lát cắt dọc làm ở Sprint 15, bước VS-5 (§6.3; nguồn gốc Phase 0). Khởi tạo React + TypeScript trong `V-TICKET/Frontend` (TanStack Query, Zustand, Zod) | OPS | — | Must | 3 | TASK-026 | 🔄 In Progress |
| TASK-030 | Docker Compose: PostgreSQL (+ Redis nếu ADR-008 Accepted); quản lý biến môi trường `local`/`test` | OPS | FEAT-OPS-001, 002 | Must | 2 | TASK-018 | 🔄 In Progress |

### 3.2. Phase 1 — Nền tảng quản lý

Tổng: 30 task (16 task mới từ TASK-087), 165 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-031 | Schema PostgreSQL + migration đầu (công cụ chờ ADR-015) (users, organizations, role_assignments, events, performances) | OPS | FEAT-OPS-004 | Must | 3 | TASK-022, TASK-028 | 🔄 In Progress |
| TASK-032 | GitHub Actions CI: lint, typecheck, Jest trên PostgreSQL service container (khung kiểm thử dùng chung; D-VS-12) | OPS | FEAT-OPS-003 | Must | 3 | TASK-028, TASK-029 | 🔄 In Progress |
| TASK-033 | Shared kernel: `domain_events` append-only + `outbox_messages` + dispatcher (ADR-007) | OPS | FEAT-OPS-006, 021 | Must | 5 | TASK-031 | 🔄 In Progress |
| TASK-034 | `audit_logs` append-only (INV-013) có `correlation_id` (D12) + `AuditService` ghi hành động nhạy cảm; nhật ký hoạt động MOD-01 là bộ lọc trên cùng dữ liệu | OPS, ACC | FEAT-OPS-021; FEAT-ACC-016 | Must | 2 | TASK-033 | ✅ Done |
| TASK-088 | `idempotency_records` dùng chung từ kết quả PoC-02: middleware `Idempotency-Key` cho mọi lệnh tạo hold/đơn/thanh toán/hoàn tiền | OPS | FEAT-OPS-021 | Must | 3 | TASK-011, TASK-031 | ⬜ Not Started |
| TASK-089 | Hạ tầng và giám sát cơ bản: health check, log tập trung có `correlationId`, job nền, reverse proxy (nginx frontend, DM-OPEN-08 đóng theo ADR-022), object storage cho media | OPS | FEAT-OPS-007, 008, 011, 016, 017 | Must | 5 | TASK-030, TASK-033 | 🔄 In Progress |
| TASK-035 | Đăng ký, đăng nhập, đăng xuất, JWT access ~15 phút + refresh token xoay vòng httpOnly cookie (ADR-011), khóa tài khoản | ACC | FEAT-ACC-001, 002, 003, 007, 015 | Must | 5 | TASK-031 | 🔄 In Progress |
| TASK-036 | Scoped RBAC guard: permission code `<resource>.<action>[.<scope>]` + kiểm tra scope own/organization/assigned | ACC | FEAT-ACC-014 | Must | 5 | TASK-035 | 🔄 In Progress |
| TASK-090 | Engine phê duyệt chung: `approval_policies`, `approval_requests`, `approval_steps`; registry 21 subject type (D9); SoD người tạo ≠ người duyệt; phát `identity.approval.requested/approved/rejected` | ACC | FEAT-ACC-028 | Must | 8 | TASK-036, TASK-034 | ⬜ Not Started |
| TASK-091 | Hộp phê duyệt theo portal và lịch sử phê duyệt | ACC | FEAT-ACC-029 | Should | 3 | TASK-090 | ⬜ Not Started |
| TASK-037 | Organization, thành viên, mời và gán role tổ chức; xác minh tổ chức qua `ORGANIZATION_VERIFICATION`; seed Admin/Super Admin đầu tiên | ACC | FEAT-ACC-012, 013 | Must | 3 | TASK-036, TASK-090 | ⬜ Not Started |
| TASK-092 | Xác thực mở rộng: xác thực email, quên/đặt lại mật khẩu, 2FA, OTP (SMS mô phỏng/email), đăng nhập Google (IdP thật hay mô phỏng: DM-OPEN-06) | ACC | FEAT-ACC-004, 005, 006, 008, 017, 018 | Should | 8 | TASK-035 | 🔄 In Progress |
| TASK-093 | Phiên và bảo mật tài khoản: quản lý phiên/thiết bị, lịch sử đăng nhập, cảnh báo đăng nhập bất thường, yêu cầu khóa/xóa tài khoản, tài khoản vi phạm | ACC | FEAT-ACC-009, 010, 021, 022, 023, 027 | Should | 8 | TASK-035, TASK-102 | 🔄 In Progress |
| TASK-094 | Hồ sơ, sở thích, tùy chọn thông báo; quản trị role & permission, lịch sử thay đổi quyền; chuyển quyền quản lý tổ chức | ACC | FEAT-ACC-011, 019, 020, 024, 025, 026 | Should | 8 | TASK-036, TASK-090 | 🔄 In Progress |
| TASK-038 | Event CRUD, sao chép, công khai + state machine 14 trạng thái (domain-model §3.1, gồm `APPROVED → DRAFT` theo D20), hoãn, hủy, kết thúc/lưu trữ | EVT | FEAT-EVT-001, 002, 003, 012, 013, 014, 015 | Must | 5 | TASK-036 | ⬜ Not Started |
| TASK-039 | Venue, performance (state machine), ticket tier, số lượng vé, sales phase, event policy (`hold.ttl_seconds`, `order.max_tickets`), chính sách hoàn tiền | EVT | FEAT-EVT-004, 005, 006, 007, 008, 009, 010 | Must | 5 | TASK-038 | ⬜ Not Started |
| TASK-040 | Duyệt/từ chối sự kiện qua engine phê duyệt (`EVENT_REVIEW`), chặn tự duyệt sự kiện của tổ chức mình (SOD-03) | EVT | FEAT-EVT-011 | Must | 2 | TASK-038, TASK-090 | ⬜ Not Started |
| TASK-095 | Khám phá sự kiện: trang chủ và bộ sưu tập, tìm kiếm/lọc/sắp xếp, yêu thích và theo dõi, đăng ký nhận thông báo mở bán, danh mục, media, nghệ sĩ/nhà tài trợ | EVT | FEAT-EVT-017, 018, 019, 020, 021, 022, 023 | Should | 8 | TASK-038, TASK-089 | ⬜ Not Started |
| TASK-096 | Địa điểm mở rộng: điều khoản và giới hạn độ tuổi, khu vực/cổng/tiện ích, lịch sử dụng và kiểm tra trùng lịch, xử lý khách bị ảnh hưởng khi đổi lịch/địa điểm | EVT | FEAT-EVT-024, 025, 026, 027 | Should | 5 | TASK-039 | ⬜ Not Started |
| TASK-097 | Cấu hình vé và đợt mở bán: loại vé (miễn phí, nhóm, thành viên, Early Bird), vé mời, quyền của vé, loại đợt/quota theo đợt; báo cáo sự kiện | EVT | FEAT-EVT-016, 028, 029, 030, 031 | Must | 8 | TASK-039 | ⬜ Not Started |
| TASK-098 | Quản lý khuyến mãi (chỉ cấu hình — D18/D19): chương trình, mã giảm giá, loại ưu đãi, giới hạn lượt/ngân sách/điều kiện kết hợp, thống kê hiệu quả đọc qua read model của PRC | EVT | FEAT-EVT-032, 033, 034, 035 | Must | 8 | TASK-097 | ⬜ Not Started |
| TASK-041 | Seat map + version `DRAFT → PUBLISHED → ARCHIVED`; trigger chặn UPDATE version đã publish (INV-008); cung cấp dữ liệu sơ đồ cho suất diễn | MAP | FEAT-MAP-023, 024 | Must | 5 | TASK-039 | ⬜ Not Started |
| TASK-042 | Sân khấu, khán đài, hàng ghế; sinh ghế theo section/row/lưới; đánh số ghế; gán tọa độ và ticket tier | MAP | FEAT-MAP-001, 002, 003, 004, 005 | Must | 3 | TASK-041 | ⬜ Not Started |
| TASK-043 | Renderer Canvas 2D (từ PoC-03) cho Preview và viewer cơ bản, hiển thị trạng thái ghế theo màu, chọn ghế | MAP | FEAT-MAP-021 | Must | 5 | TASK-012, TASK-042 | ⬜ Not Started |
| TASK-044 | Import/Export sơ đồ JSON có validate | MAP | FEAT-MAP-020 | Should | 5 | TASK-041 | ⬜ Not Started |
| TASK-099 | Seat Map Studio (`/organizer/studio/...`) — thao tác: Drag and Drop, Zoom/Pan, Rotate/Resize, Multi-select, Copy/Paste, Undo/Redo (Command Pattern) | MAP | FEAT-MAP-012, 013, 014, 015, 016, 017 | Must | 8 | TASK-043 | ⬜ Not Started |
| TASK-100 | Seat Map Studio — hình học và đối tượng: hàng ghế vòng cung, khu vực theo hình dạng, lối đi, vật cản, cổng, Group/Ungroup và căn chỉnh, khóa đối tượng/layer, Collision Detection | MAP | FEAT-MAP-006, 009, 010, 018, 027, 028, 029, 030 | Should | 8 | TASK-099 | ⬜ Not Started |
| TASK-101 | Cấu hình và kiểm tra sơ đồ: khu VIP, khu đứng, hỗ trợ tiếp cận, vùng giá, trạng thái mặc định của ghế (`MAINTENANCE`/`RESERVED`), `view_restriction`, kiểm tra sức chứa, khởi tạo từ mẫu, version history, khôi phục phiên bản, lịch sử chỉnh sửa | MAP | FEAT-MAP-007, 008, 011, 019, 026, 031, 032, 033, 034, 035 | Must | 8 | TASK-042 | ⬜ Not Started |
| TASK-102 | Notification Center giai đoạn 1 (MOD-14): kênh in-app + email, dispatch theo domain event, template seed, hộp thông báo đánh dấu đã đọc | OPS | FEAT-OPS-026, 027, 028, 029 | Must | 8 | TASK-033 | ⬜ Not Started |
| TASK-103 | Khung frontend 6 portal: routing theo route prefix (`/`, `/organizer`, `/staff`, `/finance`, `/ops`, `/admin`), điều hướng theo role; quyền vẫn kiểm tra ở backend; kiểm soát truy cập quản trị | GEN, OPS | FEAT-OPS-020 | Must | 5 | TASK-029, TASK-036 | ⬜ Not Started |

### 3.3. Phase 2 — Hoàn thiện hệ thống bán vé

Tổng: 30 task (15 task mới từ TASK-087), 168 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-104 | Lát cắt tối thiểu MOD-07: bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold, chi tiết giá và phí trước thanh toán | PRC | FEAT-PRC-001, 006, 020, 021 | Must | 5 | TASK-097, TASK-101 | ⬜ Not Started |
| TASK-045 | Pre-materialize `performance_seats` (8 trạng thái) khi suất diễn mở bán; trạng thái mặc định từ sơ đồ; snapshot `view_restricted` (D3) | BKG | FEAT-BKG-018 | Must | 3 | TASK-042, TASK-101 | ⬜ Not Started |
| TASK-046 | API tạo hold: cập nhật có điều kiện theo ADR-012, TTL 300 giây, ≤ 6 ghế, 1 hold hiệu lực/user/performance, `Idempotency-Key` | BKG | FEAT-BKG-001, 002, 011 | Must | 8 | TASK-045, TASK-010, TASK-088 | ⬜ Not Started |
| TASK-047 | Giải phóng ghế; job thu hồi hold hết hạn (chỉ ghế `HELD`; `PAYMENT_PENDING` sau grace period); phát `booking.hold.expired` | BKG | FEAT-BKG-003, 005 | Must | 3 | TASK-046 | ⬜ Not Started |
| TASK-048 | Tạo/hủy order từ hold: một performance/đơn (INV-014), tính tiền phía server (INV-010), chống tạo đơn trùng; đơn tổng 0 đồng `PENDING_PAYMENT → PAID` không cần payment (D7) | BKG | FEAT-BKG-007, 008, 012 | Must | 5 | TASK-046, TASK-104 | ⬜ Not Started |
| TASK-105 | Lát cắt voucher cơ bản: kiểm tra điều kiện, tính giảm, `voucher_redemptions` + `pricing_usage_counters` trong transaction tạo đơn (cấu hình ở TASK-098) | PRC, BKG | FEAT-PRC-008; FEAT-BKG-025 | Must | 5 | TASK-098, TASK-048, TASK-104 | ⬜ Not Started |
| TASK-049 | WebSocket `/ws`: `seat.status_changed`, `hold.expiring`; khách thấy trạng thái gộp, role nội bộ thấy 8 trạng thái (D15); xử lý nhiều tab, mất kết nối; gom lô cập nhật | BKG | FEAT-BKG-004, 006, 010, 013 | Must | 5 | TASK-046, TASK-033 | ⬜ Not Started |
| TASK-050 | Concurrency test (Jest + PostgreSQL service container, k6; D-VS-12) xác nhận 0 double-sell + truy vấn kiểm tra INV-001/009 | BKG, LAB | FEAT-BKG-011 | Must | 5 | TASK-046, TASK-048 | ⬜ Not Started |
| TASK-106 | BKG mở rộng kho vé: khóa/mở khóa ghế theo role (`BLOCKED`/`MAINTENANCE`/`RESERVED`), vé không phân ghế (khu đứng), đồng bộ và đối soát kho, phân bổ ghế theo đợt mở bán, phát hành vé mời từ ghế `RESERVED` | BKG | FEAT-BKG-016, 019, 020, 021, 029 | Must | 8 | TASK-045, TASK-097 | ⬜ Not Started |
| TASK-107 | BKG mở rộng checkout: kiểm tra trạng thái, giữ nguyên nhóm ghế, đổi ghế nguyên tử, thông tin người tham dự, xác nhận chuyển sang thanh toán, lịch sử và tìm kiếm đơn, đơn bất thường, phục hồi giao dịch | BKG | FEAT-BKG-009, 015, 022, 023, 024, 026, 027, 028 | Should | 8 | TASK-048 | ⬜ Not Started |
| TASK-051 | Waiting room: `queue_rooms`, `queue_entries`, số thứ tự, admission token TTL 600 giây, giới hạn lưu lượng; hold yêu cầu token hợp lệ | WRM | FEAT-WRM-001, 002, 005, 006, 012 | Must | 5 | TASK-046 | ⬜ Not Started |
| TASK-052 | `queue.position_updated` qua WebSocket, ước tính thời gian chờ, xử lý mất kết nối/tải lại, `ABANDONED`/`EXPIRED` | WRM | FEAT-WRM-003, 004, 007 | Should | 3 | TASK-051, TASK-049 | ⬜ Not Started |
| TASK-108 | WRM mở rộng: phiên trùng, điều chỉnh tốc độ, dashboard hàng đợi, cấu hình vòng đời phòng, thông báo đến lượt, bỏ lượt (`SKIPPED`), tự giảm lưu lượng khi quá tải, hàng đợi ưu tiên/ngẫu nhiên, theo đợt, thời gian chờ tối đa | WRM | FEAT-WRM-008, 009, 010, 011, 013, 014, 015, 016, 017, 018 | Should | 8 | TASK-051, TASK-102 | ⬜ Not Started |
| TASK-059 | Simulated payment provider (ADR-013): thành công/thất bại/timeout/callback trùng có cấu hình | PAY | FEAT-PAY-002 | Must | 5 | TASK-048 | ⬜ Not Started |
| TASK-060 | Payment idempotency + partial unique index một `SUCCEEDED`/đơn (INV-004); hold → `PAYMENT_PENDING` → `CONVERTED`, ghế → `SOLD`; thanh toán sát hạn | PAY, BKG | FEAT-PAY-013; FEAT-BKG-014 | Must | 3 | TASK-059, TASK-088 | ⬜ Not Started |
| TASK-061 | Sổ cái kép tối thiểu cho payment/refund (INV-003), ví mô phỏng không âm (INV-015), nạp tiền giả lập | PAY | FEAT-PAY-001, 010 | Should | 5 | TASK-060 | ⬜ Not Started |
| TASK-062 | Phát hành vé QR khi nhận `booking.order.paid` qua outbox (INV-002, INV-007); quản lý chủ sở hữu | TKT | FEAT-TKT-001, 002, 004 | Must | 3 | TASK-060, TASK-033 | ⬜ Not Started |
| TASK-063 | Check-in: kiểm tra vé, quét QR, chấp nhận một lần (INV-006), từ chối vé `VOIDED`/`REVOKED` | TKT | FEAT-TKT-005, 006, 007 | Must | 3 | TASK-062 | ⬜ Not Started |
| TASK-064 | Hoàn vé đơn lẻ theo chính sách (lát cắt Phase 2, không có phương án đổi ghế): phê duyệt qua engine (`REFUND`, SOD-01), tổng hoàn ≤ đã trả (INV-005), vé → `REVOKED` | PAY, TKT | FEAT-PAY-005, 006; FEAT-TKT-008 | Must | 5 | TASK-060, TASK-062, TASK-090 | ⬜ Not Started |
| TASK-109 | Ví và thanh toán đầy đủ: quản lý ví/số dư, khóa ví, giữ tiền (`wallet_holds`), yêu cầu thanh toán, thanh toán kết hợp voucher, biên nhận, điều kiện hoàn và phí hủy, theo dõi tiến độ hoàn tiền | PAY | FEAT-PAY-003, 014, 015, 016, 017, 019, 020, 021 | Should | 8 | TASK-061 | ⬜ Not Started |
| TASK-110 | Đối soát và thanh quyết toán: đối soát nhà cung cấp, thanh toán thành công nhưng chưa có vé (`payment.payment.orphaned`), tái dựng số dư, tổng hợp doanh thu, thanh quyết toán có phê duyệt (`SETTLEMENT`), phí nền tảng, lịch sử giao dịch, xuất CSV/Excel | PAY | FEAT-PAY-004, 008, 011, 012, 018, 022, 023, 024, 025 | Must | 8 | TASK-061, TASK-090 | ⬜ Not Started |
| TASK-111 | Hoàn tiền hàng loạt có phê duyệt (`REFUND_BATCH`) cho sự kiện hoãn/hủy (WF-GEN-024; đo 10.000 giao dịch là mục tiêu, thuộc Phase 5) | PAY | FEAT-PAY-007 | Should | 5 | TASK-064, TASK-110 | ⬜ Not Started |
| TASK-112 | Vé của tôi: vé PDF, gửi vé qua email, nhóm theo sự kiện, chi tiết vé và hướng dẫn vào cửa, yêu cầu hoàn vé, thông tin người tham dự, cấp lại vé | TKT | FEAT-TKT-003, 009, 013, 014, 015, 016, 017 | Should | 8 | TASK-062, TASK-102 | ⬜ Not Started |
| TASK-113 | Cổng và check-in mở rộng: cổng theo suất + phân công Staff, check-in mã thủ công, ngoại lệ có phê duyệt (`CHECKIN_EXCEPTION`), cổng quá tải, lịch sử xác thực và quét bất thường, thống kê check-in | TKT | FEAT-TKT-011, 012, 018, 019, 020, 021 | Should | 8 | TASK-063, TASK-090 | ⬜ Not Started |
| TASK-114 | Tặng/chuyển quyền sở hữu tối thiểu qua `TransferPolicyService` (D5, chủ sở hữu MOD-10); phí chuyển nhượng giữ bằng `wallet_holds`, thu khi người nhận chấp nhận (D6) | TKT, PAY | FEAT-TKT-010; FEAT-PAY-009 | Should | 5 | TASK-062, TASK-109 | ⬜ Not Started |
| TASK-115 | Customer Support (MOD-09): tạo và phân loại yêu cầu, phân công, trao đổi và đính kèm, khiếu nại thanh toán/vé/chuyển nhượng, theo dõi và chuyển cấp, đóng và đánh giá (liên kết timeline MOD-20 ẩn đến Phase 5) | TKT | FEAT-TKT-022, 023, 024, 025, 026, 027 | Should | 8 | TASK-062, TASK-102 | ⬜ Not Started |
| TASK-116 | Notification Center giai đoạn 2 (retry, gửi lại, chỉnh sửa và kích hoạt template, hộp thông báo trên Customer Portal) + metrics và alerting cơ bản | OPS | FEAT-OPS-009, 012, 026, 028, 029 | Should | 5 | TASK-102 | ⬜ Not Started |
| TASK-117 | Vận hành an toàn: feature flags, maintenance mode, system limits, rate limiting, backup `pg_dump`, operations dashboard cơ bản | OPS | FEAT-OPS-013, 018, 019, 022, 023, 024 | Should | 8 | TASK-089 | ⬜ Not Started |
| TASK-118 | Customer Seat Viewer: trạng thái ghế thời gian thực, giá từng ghế và lọc theo ngân sách/hạng, tìm ghế, heatmap | MAP | FEAT-MAP-022, 036, 037, 038 | Must | 5 | TASK-043, TASK-049, TASK-104 | ⬜ Not Started |
| TASK-078 | E2E Playwright luồng mua vé Phase 2 (phòng chờ → chọn ghế → hold → thanh toán mô phỏng → vé QR → check-in); E2E luồng recovery thuộc TASK-068 (Phase 4) | LAB | — | Must | 5 | TASK-063, TASK-051 | ⬜ Not Started |

### 3.4. Phase 3 — Tối ưu chỗ ngồi

Tổng: 15 task (5 task mới từ TASK-087), 89 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-013 | **PoC-04 ghế liền nhau**: brute force vs quét cửa sổ B1′ (ADR-009; prefix sum chỉ khi p95 > 50 ms), chấm điểm đa tiêu chí; đo latency theo kích thước sơ đồ | SSA | FEAT-SSA-004 | Must | 5 | TASK-017, TASK-045 | ⬜ Not Started |
| TASK-014 | **PoC-05 global allocation**: greedy tuần tự vs local search vs ILP (Python + OR-Tools); đo orphan rate, occupancy, thời gian; timeout + fallback | GSO | FEAT-GSO-003, 011 | Must | 8 | TASK-013 | ⬜ Not Started |
| TASK-021 | Báo cáo PoC-04/05; chốt vị trí và API của thư viện allocation thuần (ADR-009) | SSA, GSO | — | Must | 2 | TASK-013, TASK-014 | ⬜ Not Started |
| TASK-121 | Lát cắt tối thiểu MOD-17: hàm đếm ghế lẻ (orphan) dùng chung cho chấm điểm SSA/GSO | FRG | FEAT-FRG-002 | Must | 3 | TASK-021 | ⬜ Not Started |
| TASK-053 | Thư viện allocation: chấm điểm đa tiêu chí có trọng số cấu hình (khoảng cách, góc nhìn, hạn chế ghế lẻ), ràng buộc hard/soft | SSA | FEAT-SSA-005, 006, 007, 008 | Must | 5 | TASK-021, TASK-121 | ⬜ Not Started |
| TASK-054 | Tìm k ghế liền nhau (quét cửa sổ B1′ theo ADR-009), gợi ý nhóm ghế, timeout + fallback greedy, test đối chiếu brute force | SSA | FEAT-SSA-004, 009 | Must | 5 | TASK-053 | ⬜ Not Started |
| TASK-055 | API gợi ý ghế cho nhóm (ngân sách, số lượng, sở thích, so sánh phương án) → tạo hold từ kết quả gợi ý | SSA, BKG | FEAT-SSA-001, 002, 003, 010 | Must | 3 | TASK-054, TASK-046 | ⬜ Not Started |
| TASK-119 | SSA mở rộng: cấu hình chính sách phân bổ, tạm dừng/mở lại gợi ý, nhật ký và chỉ số, khai báo nhu cầu chi tiết, 8 chế độ lựa chọn ghế, ghế gần nhau khi không có khối liền, phương án thay thế, kiểm tra lại tình trạng ghế trước khi giữ | SSA | FEAT-SSA-011, 012, 013, 014, 015, 016, 017, 018 | Should | 8 | TASK-055 | ⬜ Not Started |
| TASK-056 | Global allocation: gom yêu cầu, danh sách phương án, greedy tuần tự + local search, hạn chế tách nhóm và ghế lẻ, hold loại `ALLOCATION`, log `allocation_results` | GSO, BKG | FEAT-GSO-001, 002, 003, 006, 007, 011, 012; FEAT-BKG-017 | Must | 8 | TASK-054, TASK-014 | ⬜ Not Started |
| TASK-057 | Đối chiếu ILP (Python + OR-Tools) trên cùng dataset/seed | GSO | — | Should | 5 | TASK-056 | ⬜ Not Started |
| TASK-058 | Benchmark orphan seat rate, occupancy, latency vs baseline; so sánh chiến lược; ghi cấu hình máy | GSO, LAB | FEAT-GSO-010 | Must | 3 | TASK-056 | ⬜ Not Started |
| TASK-120 | GSO mở rộng: tối ưu lấp đầy/doanh thu/ngân sách/công bằng, khách xem và xác nhận kết quả, phân tích kho ghế và nhu cầu nhóm, cân bằng khu vực, hồ sơ trọng số, chạy thử (dry-run), đánh giá kết quả | GSO | FEAT-GSO-004, 005, 008, 009, 013, 014, 015, 016, 017, 018, 019 | Should | 8 | TASK-056 | ⬜ Not Started |
| TASK-122 | FRG đầy đủ: cụm ghế trống, quy mô nhóm, dự báo khả năng bán và doanh thu mất, đánh giá ảnh hưởng, heatmap, đề xuất, năng lực nhóm 2–6, cảnh báo khu vực, vị trí thay thế, so sánh trước/sau (tách trước khi nhận) | FRG | FEAT-FRG-001, 003, 004, 005, 006, 007, 008, 009, 010, 011, 012 | Should | 13 | TASK-121, TASK-056 | ⬜ Not Started |
| TASK-074 | Giải thích gợi ý ghế: thiết lập sở thích và trọng số, xếp hạng, phân tích điểm số theo thành phần, giải thích kết quả | REC | FEAT-REC-001, 002, 003, 005, 006 | Must | 5 | TASK-053 | ⬜ Not Started |
| TASK-123 | REC mở rộng: Top-K, so sánh phương án, tính lại theo thời gian thực, giải thích khi không tìm được ghế, điều chỉnh ưu tiên, What-if; hiển thị ghế được đề xuất trên sơ đồ; preset có phê duyệt (`RECOMMENDATION_PRESET`) | REC, MAP | FEAT-REC-004, 007, 008, 009, 010, 011; FEAT-MAP-039 | Should | 8 | TASK-074, TASK-118 | ⬜ Not Started |

### 3.5. Phase 4 — Nghiệp vụ nâng cao

Tổng: 15 task (6 task mới từ TASK-087), 113 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-015 | **PoC-06 recovery matching**: greedy theo nhóm vs Hungarian/bipartite matching vs min-cost max-flow cho 500–5.000 ghế bị ảnh hưởng (mục tiêu nghiên cứu); đo thời gian, tỷ lệ giữ nhóm | RCV | FEAT-RCV-004, 006 | Must | 8 | TASK-056 | ⬜ Not Started |
| TASK-065 | Incident: báo cáo thủ công "đóng khu vực ghế", block ghế `INCIDENT`, impact analysis, xác định khách hàng bị ảnh hưởng | RCV | FEAT-RCV-001, 002, 003 | Must | 5 | TASK-062 | ⬜ Not Started |
| TASK-066 | Sinh phương án theo thuật toán chọn từ PoC-06 (giữ nhóm, nâng hạng, chênh lệch giá, chi phí bồi hoàn), hold loại `RECOVERY`, ghế → `RECOVERY_HOLD` | RCV | FEAT-RCV-004, 005, 006, 007, 008, 009, 010 | Must | 8 | TASK-015, TASK-065 | ⬜ Not Started |
| TASK-071 | Dry-run phương án (`DRAFT → SIMULATED`) bằng dry-run nội bộ/dry-run MOD-15 (D4); mô phỏng bằng MOD-19 là tùy chọn, bật ở Phase 5 (TASK-135) | RCV, GSO | FEAT-RCV-011 | Must | 3 | TASK-066, TASK-120 | ⬜ Not Started |
| TASK-067 | Phê duyệt phương án qua engine (`RECOVERY_PLAN`, SOD-02), gửi offer, tiếp nhận phản hồi (đồng ý/yêu cầu phương án khác/hoàn tiền), tính lại, hết hạn → hành động mặc định | RCV | FEAT-RCV-012, 013, 014, 015 | Must | 5 | TASK-071, TASK-090 | ⬜ Not Started |
| TASK-068 | Thực thi: phát hành lại vé (cũ `VOIDED`), hoàn tiền; báo cáo sau sự cố; không vi phạm INV-011; E2E Playwright luồng recovery | RCV, TKT, PAY | FEAT-RCV-016, 017, 018 | Must | 5 | TASK-067, TASK-064, TASK-111 | ⬜ Not Started |
| TASK-127 | RCV nhiều loại sự cố: phân loại và mức độ, phân công/dashboard, tạm dừng bán, ghế hỏng → `MAINTENANCE`, đổi sân khấu/giảm sức chứa, đổi sơ đồ sau mở bán (`SEAT_MAP_CHANGE`, WF-GEN-021), đổi địa điểm, hoãn/hủy, thanh toán thành công chưa có vé, sai lệch dữ liệu (tách trước khi nhận) | RCV, MAP | FEAT-RCV-019, 020, 021, 022, 023, 024, 025, 026, 027, 028; FEAT-MAP-025 | Should | 13 | TASK-068 | ⬜ Not Started |
| TASK-073 | Dynamic pricing: `pricing_policies` (theo tốc độ bán, thời gian, lấp đầy, nhu cầu khu vực, giảm giá khu bán chậm), giới hạn tăng giá, giá trần/sàn, lịch sử và lý do, phê duyệt `PRICING_POLICY` | PRC | FEAT-PRC-002, 003, 004, 005, 007, 017, 018, 019, 026 | Must | 8 | TASK-104, TASK-090 | ⬜ Not Started |
| TASK-124 | PRC ưu đãi nâng cao: giá nhóm, Early Bird, giá thành viên, luật kết hợp và tổ hợp ưu đãi, giá theo khu/hàng/ghế, giá theo đợt mở bán | PRC | FEAT-PRC-009, 011, 012, 013, 014, 015, 016 | Should | 8 | TASK-073, TASK-105 | ⬜ Not Started |
| TASK-125 | PRC phân tích: so sánh chính sách giá, dự báo doanh thu (theo quy tắc trước khi có MOD-11), mô phỏng thay đổi giá, tỷ lệ chuyển đổi theo giá | PRC | FEAT-PRC-022, 023, 024, 025 | Could | 8 | TASK-073 | ⬜ Not Started |
| TASK-076 | Resale Marketplace: đăng bán, tìm kiếm, giới hạn giá (giá trần 1,10 × giá gốc), khóa vé khi niêm yết, escrow, thanh toán, chuyển quyền, vô hiệu vé cũ và phát hành vé mới, hủy, phục hồi giao dịch | RSL | FEAT-RSL-001, 002, 003, 004, 005, 006, 007, 008, 009, 010, 012 | Must | 8 | TASK-062, TASK-109 | ⬜ Not Started |
| TASK-126 | RSL mở rộng: tranh chấp có phê duyệt (`RESALE_DISPUTE_REFUND`), kiểm tra điều kiện, lịch sử giao dịch, chính sách chuyển nhượng (`TransferPolicyService` đầy đủ, D5), phát hiện đầu cơ, tạm ngừng giao dịch bất thường, dashboard | RSL | FEAT-RSL-011, 013, 014, 015, 016, 017, 018 | Should | 8 | TASK-076, TASK-114 | ⬜ Not Started |
| TASK-072 | Fair Access: FIFO, Lottery có seed công bố, Time Window (+ pre-queue), Priority Queue, Quota theo nhóm khách, cấu hình chính sách | FAE | FEAT-FAE-001, 002, 004, 005, 006, 008 | Must | 8 | TASK-051 | ⬜ Not Started |
| TASK-128 | FAE giới hạn mua và chống lạm dụng: giới hạn mua/giữ ghế, quyền mua thành viên, phát hiện lạm dụng, chấm điểm rủi ro, xác minh bổ sung và hạn chế, khiếu nại, chống chiếm nhiều vị trí (tách trước khi nhận) | FAE | FEAT-FAE-012, 013, 014, 015, 016, 017, 018, 019 | Should | 13 | TASK-072, TASK-046 | ⬜ Not Started |
| TASK-129 | FAE phân tích: mô phỏng chính sách (không cần MOD-19), đánh giá tính công bằng, kiểm toán kết quả, so sánh hiệu quả chính sách | FAE | FEAT-FAE-009, 010, 011, 020 | Could | 5 | TASK-072 | ⬜ Not Started |

### 3.6. Phase 5 — Nghiên cứu chuyên sâu

Tổng: 22 task (9 task mới từ TASK-087), 147 SP ước lượng.

| ID | Task | Module | FEAT liên quan | MoSCoW | SP (ước lượng) | Phụ thuộc | Trạng thái |
|---|---|---|---|---|---|---|---|
| TASK-016 | **PoC-07 simulator tất định**: discrete-event loop, PRNG có seed, cấm `Date.now`/`Math.random` trong lõi; chạy 3 lần so sánh hash event log | TWN | FEAT-TWN-011 | Must | 5 | TASK-054 | ⬜ Not Started |
| TASK-069 | Simulator lõi: scenario, run (`CREATED → RUNNING ↔ PAUSED → COMPLETED`), seed, tốc độ, schema `sim` + DB role không ghi chéo (INV-012) | TWN | FEAT-TWN-001, 003, 009, 010, 011 | Must | 8 | TASK-016 | ⬜ Not Started |
| TASK-070 | Mô hình hành vi: người mua lẻ/nhóm/VIP, bỏ hàng đợi, bỏ giỏ, thanh toán lỗi; tập khách hàng giả lập; mô phỏng hàng đợi | TWN | FEAT-TWN-002, 004, 015 | Must | 5 | TASK-069 | ⬜ Not Started |
| TASK-134 | TWN mở rộng: mô phỏng doanh thu/giá/sự cố/sơ đồ/sức chứa/chiến lược ghế, so sánh kịch bản, What-if, xuất báo cáo, chi phí–lợi ích, chạy lặp nhiều seed, đề xuất cấu hình, lịch sử, chuyển cấu hình được duyệt sang sự kiện (`TWIN_CONFIG_PROMOTION`) (tách trước khi nhận) | TWN | FEAT-TWN-005, 006, 007, 008, 012, 013, 014, 016, 017, 018, 019, 020, 021, 022 | Should | 13 | TASK-070, TASK-090 | ⬜ Not Started |
| TASK-135 | Tích hợp sau khi có MOD-19 (D4): dry-run phương án phục hồi bằng mô phỏng; FAE Weighted Lottery và Hybrid Queue | TWN, RCV, FAE | FEAT-FAE-003, 007; FEAT-RCV-011 | Should | 8 | TASK-069, TASK-071, TASK-072 | ⬜ Not Started |
| TASK-075 | Transaction Time Machine: event timeline, tìm kiếm giao dịch, snapshot, tái dựng và so sánh trạng thái, replay `domain_events`, compensation có phê duyệt (`TTM_COMPENSATION`, SOD-06) | TTM | FEAT-TTM-001, 002, 003, 004, 005, 006, 010 | Must | 8 | TASK-033, TASK-090 | ⬜ Not Started |
| TASK-136 | TTM điều tra: root cause, distributed tracing, mô phỏng phương án thay thế, recovery history, tra cứu/xuất audit trail, danh mục lịch sử, point-in-time, đối chiếu xuyên module, mô phỏng lại cô lập, phát hiện bước lỗi, phạm vi ảnh hưởng, hồ sơ điều tra (tách trước khi nhận) | TTM | FEAT-TTM-007, 008, 009, 011, 012, 013, 014, 015, 016, 017, 018, 019 | Should | 13 | TASK-075 | ⬜ Not Started |
| TASK-077 | AI/ML dự báo: thu thập/làm sạch dữ liệu, feature engineering, huấn luyện, dự báo nhu cầu/doanh thu/thời điểm bán hết/lưu lượng mở bán/tác động khuyến mãi/hiệu quả giá/lấp đầy (tách trước khi nhận; phần Predictive Fragmentation của bản trước chuyển sang TASK-121, TASK-122) | AIM | FEAT-AIM-001, 002, 003, 004, 005, 006, 007, 014, 017, 018, 019 | Should | 13 | TASK-069 | ⬜ Not Started |
| TASK-130 | Khung báo cáo dùng chung (MOD-11): báo cáo định kỳ ngày/tuần/tháng, xuất CSV/Excel/PDF, dashboard phân tích | AIM | FEAT-AIM-024, 025, 026 | Should | 8 | TASK-033 | ⬜ Not Started |
| TASK-131 | Phát hiện bất thường và quản lý mô hình: phát hiện hành vi bất thường, cảnh báo rủi ro cho vận hành, đánh giá mô hình, quản lý phiên bản có phê duyệt (`ML_MODEL_VERSION`), theo dõi drift, thuật toán theo quy tắc khi thiếu dữ liệu | AIM | FEAT-AIM-008, 012, 013, 020, 021, 022, 023 | Should | 8 | TASK-077, TASK-090 | ⬜ Not Started |
| TASK-132 | Gợi ý sự kiện, gợi ý khu vực ngồi, học sở thích chỗ ngồi; FEAT ngoài đặc tả v2 (phân nhóm khách hàng, dự báo bỏ hàng đợi) | AIM | FEAT-AIM-009, 010, 011, 015, 016 | Could | 8 | TASK-077 | ⬜ Not Started |
| TASK-133 | LAB: kịch bản kiểm thử, dữ liệu giả lập, người dùng ảo theo persona, concurrency testing, algorithm benchmark, so sánh kết quả, xuất báo cáo, giám sát tính đúng (bán trùng, giữ ghế) | LAB | FEAT-LAB-001, 002, 007, 009, 011, 012, 013, 016 | Must | 8 | TASK-027, TASK-050 | ⬜ Not Started |
| TASK-079 | Load/stress/spike/soak test k6 kịch bản mở bán; performance monitoring; báo cáo quy đổi quy mô so với mục tiêu 200.000 truy cập / 50.000 đồng thời | LAB | FEAT-LAB-003, 004, 005, 006, 010 | Must | 5 | TASK-133, TASK-052 | ⬜ Not Started |
| TASK-080 | Failure simulation: Redis down (nếu dùng), DB quá tải, worker dừng, WebSocket mất kết nối | LAB | FEAT-LAB-008 | Should | 5 | TASK-079 | ⬜ Not Started |
| TASK-137 | Scalability testing; mô phỏng hủy sự kiện và hoàn tiền hàng loạt (mục tiêu nghiên cứu 10.000 giao dịch) | LAB | FEAT-LAB-014, 015 | Should | 5 | TASK-133, TASK-111 | ⬜ Not Started |
| TASK-138 | Hoàn thiện MOD-14: cache (Redis nếu ADR-008), tracing, restore + kế hoạch DR, horizontal scaling, rotate secret, kênh SMS/push mô phỏng | OPS | FEAT-OPS-005, 010, 014, 015, 025 | Should | 8 | TASK-117 | ⬜ Not Started |
| TASK-081 | Security review: auth, scope RBAC, rate limit, input validation, audit log | ACC, OPS | FEAT-OPS-020 | Must | 3 | TASK-078 | ⬜ Not Started |
| TASK-082 | Backup/restore PostgreSQL + kiểm tra phục hồi giao dịch dở dang (hold, payment pending) | OPS | FEAT-OPS-013, 014 | Must | 3 | TASK-080 | ⬜ Not Started |
| TASK-083 | Triển khai môi trường `demo` bằng Docker Compose, tài liệu dựng lại; CD và rollback | OPS | FEAT-OPS-002, 003 | Must | 3 | TASK-081, TASK-082 | ⬜ Not Started |
| TASK-084 | Monitoring hoàn chỉnh: metrics/log/trace, dashboard hold, queue, outbox lag | OPS | FEAT-OPS-009, 018 | Should | 3 | TASK-083 | ⬜ Not Started |
| TASK-085 | Báo cáo đánh giá cuối theo 3 trụ cột, số liệu có run id/seed/cấu hình máy | GEN | — | Must | 5 | TASK-084, TASK-058, TASK-079 | ⬜ Not Started |
| TASK-086 | Đồng bộ tài liệu cuối: RTM, PROGRESS, README, trạng thái từng FEAT | GEN | — | Must | 2 | TASK-085 | ⬜ Not Started |

## 4. Gán lại phase cho TASK-001..086

Lộ trình 24 phase của vòng 1 (Phase 00–23, MVP/P1/P2 theo mindmap gốc) được thay bằng Phase 0–5. Bảng dưới giữ truy vết cho người đã đọc bản trước.

| Phase cũ (vòng 1) | TASK | Phase mới | Ghi chú |
|---|---|---|---|
| 00–03 Discovery | TASK-001..009 | Phase 0 | Thêm TASK-087 (đồng bộ đặc tả v2); TASK-009 phụ thuộc thêm TASK-087 |
| 04 PoC | TASK-010, 011, 012, 017, 018 | Phase 0 | Chỉ PoC-01/02/03 trước khi khởi tạo dự án; TASK-018 chỉ báo cáo 3 PoC này |
| 04 PoC | TASK-013, 014 (PoC-04/05) | Phase 3 | Chạy đầu Phase 3, khi đã có `performance_seats` thật |
| 04 PoC | TASK-016 (PoC-07) | Phase 5 | Đầu Phase 5, trước simulator lõi |
| 17 Adaptive Recovery | TASK-015 (PoC-06) | Phase 4 | Đầu Phase 4 |
| 05–08 Design | TASK-019, 020, 022..027 | Phase 0 | Thiết kế chi tiết cho bảng/API/màn hình Phase 1–2; phase sau tinh chỉnh thiết kế ở đầu phase |
| 05 Design | TASK-021 (ADR-009) | Phase 3 | Cần số đo PoC-04/05; trước đó thư viện allocation là module thuần trong Backend (TASK-028, RISK-018) |
| 09 Project Initialization | TASK-028, 029, 030 | Phase 0 | Khung dự án |
| 09 Project Initialization | TASK-031, 032, 033 | Phase 1 | Nền tảng dùng chung bắt đầu Phase 1 (migration, khung kiểm thử, outbox) |
| 10 Core Management | TASK-034..040 | Phase 1 | TASK-034 chuyển sang shared kernel (`audit_logs` + `correlation_id`, D12); TASK-037, 040 dùng engine phê duyệt TASK-090 |
| 11 Seat Map Engine | TASK-041..044 | Phase 1 | MAP Phase 1 gồm Seat Map Studio (TASK-099..101), không còn "MVP rút gọn" |
| 12–13 Booking, Waiting Room | TASK-045..052 | Phase 2 | |
| 14–15 SSA, GSO | TASK-053..058 | Phase 3 | |
| 16 Payment & Ticket | TASK-059..064 | Phase 2 | TASK-064 = hoàn vé đơn lẻ (lát cắt Phase 2) |
| 17 Adaptive Recovery | TASK-065..068, 071 | Phase 4 | TASK-071 đổi nội dung theo D4: dry-run nội bộ/MOD-15, MOD-19 tùy chọn ở Phase 5 |
| 18 Event Simulation | TASK-069, 070 | Phase 5 | MOD-19 TWN dời sau MVP cũ |
| 19 Advanced Features | TASK-072, 073, 076 | Phase 4 | FAE, PRC, RSL |
| 19 Advanced Features | TASK-074 | Phase 3 | REC |
| 19 Advanced Features | TASK-075, 077 | Phase 5 | TTM, AIM; phần FRG của TASK-077 chuyển sang TASK-121, 122 (Phase 3) |
| 20 Testing & Performance | TASK-078 | Phase 2 | E2E luồng mua vé là tiêu chí của Phase 2 |
| 20 Testing & Performance | TASK-079, 080 | Phase 5 | MOD-13 LAB |
| 21–23 Hoàn thiện | TASK-081..086 | Phase 5 | |

## 5. Thống kê backlog

Đếm bằng script từ bảng §3.

| Chỉ số | Giá trị |
|---|---|
| Tổng task | 138 (TASK-001..138): 86 task vòng 1 + 52 task mới |
| Must / Should / Could | 95 / 40 / 3 |
| Task > 8 SP (phải tách trước khi nhận) | 7: TASK-006, 077, 122, 127, 128, 134, 136 |
| Task PoC | 7 (TASK-010..016) + 3 hỗ trợ (TASK-017, 018, 021) |
| Tổng SP ước lượng | 801 (task vòng 1: 408; task mới: 393) |
| SP theo phase | Phase 0: 119 (trong đó 53 SP tài liệu) · Phase 1: 165 · Phase 2: 168 · Phase 3: 89 · Phase 4: 113 · Phase 5: 147 |
| SP chỉ tính Must | 477 (Phase 0: 116 · 1: 112 · 2: 89 · 3: 47 · 4: 58 · 5: 55) |
| FEAT được gắn task | 465/466 FEAT; FEAT duy nhất không gắn là FEAT-PRC-010 (Deprecated (ADR-014) → MOD-02) |
| Trạng thái | 1 ✅ Done · 23 🔄 In Progress · 114 ⬜ Not Started (22/12/2026) |

So với vòng 1 (408 SP, trong đó 321 SP cho Phase 04–23 không gồm Phase 19), tổng ước lượng gần gấp đôi — phản ánh số chức năng tăng từ 275 lên 466 FEAT. Đây là tín hiệu của RISK-001 và RISK-023 ([risk-management.md](risk-management.md)).

Thống kê trên giữ ước lượng gốc của §3. Ước lượng lại cho lát cắt dọc ở §6 cao hơn nhiều task gốc (RISK-027).

## 6. Lát cắt dọc Phase 1

> Lập kế hoạch ngày 21/12/2026 sau khi PO duyệt lát cắt ([mvp-scope §3.2](mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)). Đây là **kế hoạch**, chưa task nào bắt đầu. Báo cáo đầy đủ: [IMPLEMENTATION-PLANNING-REPORT](../_audit/IMPLEMENTATION-PLANNING-REPORT.md).
> Đường chạy: ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT, cộng lõi SSA. Kết thúc ở check-in. **Không gồm hoàn tiền** (D-VS-07).
> SP là ước lượng lại theo đặc tả module và Phase 3. Chưa có velocity thực tế.

### 6.1. Hiện trạng code làm mốc

Đọc code ngày 21/12/2026, chưa chạy lại test.

| Phần | Đã có | Còn thiếu |
|---|---|---|
| MOD-01 Identity | 15 route ([auth.routes.ts](../../Backend/src/modules/identity/presentation/http/auth.routes.ts), [me.routes.ts](../../Backend/src/modules/identity/presentation/http/me.routes.ts)): đăng ký, đăng nhập, refresh xoay vòng, khóa tạm, xác thực email, quên mật khẩu, phiên, hồ sơ. Test ở `Backend/test/identity` | Outbox, audit, rate limit, `iss`/`aud`. FEAT-ACC-015 chưa có route. Chưa có scope: `User.roles` gộp mọi scope. Mới ghi role `CUSTOMER` |
| Nền tảng | Compose, Dockerfile, CI chạy `tsc`, build, Jest trên PostgreSQL service container | Migration runner (schema áp lại khi khởi động), outbox, audit, idempotency, job, request id, retry/timeout transaction, readiness, SIGTERM, lint backend. CI không dùng Testcontainers |
| 11 module khác | Thư mục chỉ có README | Toàn bộ |
| Frontend | Khung Vite với React | TanStack Query, Zustand, Zod, router |

### 6.2. Các bước tăng dần

Mỗi bước kết thúc bằng bằng chứng chạy được. PoC-03 (TASK-012), microbenchmark SSA (TASK-013a) và thư viện SSA (TASK-021a..054b) chạy trong bộ nhớ, có thể chen vào khi bước khác bị chặn. PoC-01 cần PostgreSQL.

| Bước | Mục tiêu | SP | Bằng chứng kết thúc |
|---|---|---:|---|
| VS-0 | Nền tảng và gate Phase 3 | 42 | CI áp migration lên DB rỗng; test route ↔ OpenAPI deny-by-default; test chéo tổ chức trả 404 (MT-11); kill relay không mất event; `/health/ready` trả 503 khi mất DB |
| VS-1 | PoC rủi ro cao | 20 | Báo cáo PoC-01 (0 double-sell, p50/p95/p99, cấu hình máy); số FPS 50.000 ghế; microbenchmark SSA trên bộ S/M/L/XL |
| VS-2 | Quản lý qua API | 54 | Tổ chức được xác minh, Staff thuộc tổ chức, sơ đồ được nhập và publish, sự kiện được Admin duyệt, suất diễn `ON_SALE` có hạng vé |
| VS-3 | Giữ ghế và đơn | 42 | Concurrency test giữ ghế xanh trên PostgreSQL; hold hết hạn trả ghế; đơn có giá do server tính |
| VS-4 | Thanh toán mô phỏng và vé | 39 | Bốn kịch bản thành công, thất bại, timeout, callback trùng; đơn thiếu vé có cờ "đã thu, chưa hoàn"; vé phát qua outbox; check-in đúng một lần |
| VS-5 | Giao diện khách và Staff | 36 | E2E Playwright từ chọn ghế đến check-in |
| VS-6 | Lõi SSA | 25 | TC-SSA-098..100 xanh; API-SSA-001 trả gợi ý tạo được hold |
| **Tổng** | | **258** | ≈ 21,5 sprint với giả định 12 SP/sprint |

### 6.3. Task

Phụ thuộc chỉ ghi task trong §6. Cột "Gốc" là SP của cả task ở §3.

| ID | Nội dung | Module | FEAT | SP | Gốc | Phụ thuộc | Bước | Chặn bởi |
|---|---|---|---|---:|---:|---|---|---|
| TASK-031a | Migration runner, baseline `0001` từ `schema.sql`, `schema_migrations`, service `migrate` chạy một lần, DB role migrator/app | OPS | FEAT-OPS-004 | 3 | 3 | — | VS-0 | ADR-022 |
| TASK-030a | Validate cấu hình bằng Zod (BR-OPS-001) | OPS | FEAT-OPS-001 | 1 | 2 | — | VS-0 | — |
| TASK-032a | CI: lint backend, job migration từ DB rỗng, sửa job `publish`; che token trong log và bật quét secret (VT-AUDIT-043, 044) | OPS | FEAT-OPS-003 | 2 | 3 | TASK-031a | VS-0 | — |
| TASK-089a | `/api/v1/health/live` và `/ready` (DB và phiên bản schema), tắt êm khi SIGTERM, sửa healthcheck Compose | OPS | FEAT-OPS-002, 011 | 2 | 5 | TASK-031a | VS-0 | ADR-022 |
| TASK-089b | Request id: `X-Request-Id`, AsyncLocalStorage, `traceId` trong problem+json, log JSON | OPS | FEAT-OPS-008 | 2 | 5 | — | VS-0 | — |
| TASK-089c | `withTransaction` retry có giới hạn với `40001`/`40P01`, `SET LOCAL lock_timeout`/`statement_timeout`, timeout pool; test ép deadlock trên PostgreSQL | OPS | — | 3 | 5 | — | VS-0 | ADR-020 |
| TASK-033a | Kernel: `domain_events`, `outbox_messages`, `audit_logs`, `EventPublisher`; GRANT chỉ INSERT/SELECT (INV-013) | OPS | FEAT-OPS-021 | 3 | 5 | TASK-031a | VS-0 | ADR-007 |
| TASK-034 | `AuditService` có `correlation_id` (giữ nguyên §3.2) | OPS, ACC | FEAT-OPS-021; FEAT-ACC-016 | 2 | 2 | TASK-033a, TASK-089b | VS-0 | — |
| TASK-089d | Job trong process API: advisory lock, `SKIP LOCKED`, clock tiêm được, dừng êm | OPS | FEAT-OPS-007 | 3 | 5 | TASK-089a | VS-0 | ADR-018 |
| TASK-033b | Outbox relay, `processed_events`, consumer registry; test kill relay và giao trùng | OPS | FEAT-OPS-006 | 5 | 5 | TASK-033a, TASK-089d | VS-0 | ADR-007, ADR-018 |
| TASK-035a | Phần còn lại của TASK-035: event qua outbox, audit, `iss`/`aud` (VT-AUDIT-046); bằng chứng nghiệm thu đăng ký, xác thực email (TC-ACC-011: chưa xác thực thì không giữ ghế), đăng nhập, refresh | ACC | FEAT-ACC-001, 002, 003, 004, 007 | 3 | 5 | TASK-033b, TASK-034 | VS-0 | ADR-011 |
| TASK-036a | `requirePermission(code, scopeResolver)`, registry permission, router public/protected, test route ↔ OpenAPI, test 401/403 | ACC | FEAT-ACC-014; FEAT-OPS-020 | 5 | 5 | TASK-031a | VS-0 | ADR-020 |
| TASK-036b | Nạp permission theo scope (sửa `User.roles`), ScopeResolver ORGANIZATION, API-ACC-042, test chéo tổ chức | ACC | FEAT-ACC-014 | 3 | 5 | TASK-036a | VS-0 | ADR-020 |
| TASK-088a | Gộp PoC-02 (TASK-011): viết test replay, khác payload, request đang xử lý trước; sau đó middleware `Idempotency-Key` + `idempotency_records` | OPS | FEAT-OPS-021; FEAT-BKG-012 | 5 | 3 + 5 | TASK-031a | VS-0 | — |
| TASK-017a | Dữ liệu sinh 50.000 ghế cho PoC trên DB thử riêng: DDL `booking` dự kiến và bảng cha giả lập, xóa sau khi đo (không ghi vào DB dùng chung, INV-012) | BKG, LAB | — | 2 | 2 | TASK-031a | VS-1 | D-VS-09 |
| TASK-010a | PoC-01 trên PostgreSQL: A, A′, O1b. Nhánh Redis hoãn (ADR-008). Tạo Evidence cho ADR-012 | BKG | FEAT-BKG-002, 011 | 5 | 8 | TASK-017a, TASK-089c | VS-1 | — |
| TASK-018a | Báo cáo PoC-01, đề xuất ADR-012 Accepted/Rejected có mục Evidence | GEN | — | 2 | 3 | TASK-010a | VS-1 | — |
| TASK-012 | PoC-03 làm thành engine dùng lại: camera, culling, lưới hit-test, chế độ danh sách; đo FPS và thời gian vẽ đầu (TC-MAP-049) | MAP | FEAT-MAP-013, 036 | 8 | 5 | — | VS-1 | — |
| TASK-013a | Bộ dữ liệu S/M/L/XL seed cố định, microbenchmark B0/B1/B1′ trong bộ nhớ (Q1–Q3) | SSA | FEAT-SSA-004 | 3 | 5 | — | VS-1 | — |
| TASK-110a | `FeeQuote` rút gọn: policy mặc định, công thức BR-PAY-019. BKG đọc khi tạo đơn (BR-BKG-039) | PAY | FEAT-PAY-008 | 2 | 8 | TASK-031a | VS-2 | — |
| TASK-090a | Engine phê duyệt một cấp cho `ORGANIZATION_VERIFICATION` và `EVENT_REVIEW`; requester ≠ approver; một yêu cầu `PENDING` mỗi đối tượng; phát `identity.approval.*` | ACC | FEAT-ACC-028 | 5 | 8 | TASK-036b, TASK-033b | VS-2 | D-VS-02 |
| TASK-091a | API quyết định API-ACC-075, 076, 077 (Should → Must) | ACC | FEAT-ACC-029 | 3 | 3 | TASK-090a | VS-2 | — |
| TASK-037a | Tạo, xem tổ chức; membership người tạo; gán ORGANIZER; xác minh qua engine; seed Admin đầu tiên có audit, mật khẩu đọc từ env | ACC | FEAT-ACC-012 | 5 | 3 | TASK-091a | VS-2 | D-VS-06 |
| TASK-037b | Thêm user đã có tài khoản vào tổ chức với role STAFF (API-ACC-032, không có lời mời) để qua kiểm `TKT_STAFF_NOT_MEMBER`; scope resolver cho Staff được phân công | ACC | FEAT-ACC-013, 014 | 3 | 3 | TASK-037a | VS-2 | D-VS-13 |
| TASK-039a | Venue (API-EVT-016, 017) | EVT | FEAT-EVT-004 | 2 | 5 | TASK-037a | VS-2 | — |
| TASK-041a | Schema sơ đồ và version giữ `sort_index`, `breaks` (một phần FEAT-MAP-009), `seat_type`, `is_aisle`, `default_status`, `view_restriction`; tạo sơ đồ BLANK (API-MAP-001); trigger INV-008; publish có checksum và `distance_to_stage`; outbox `venue.seat_map_version.published`; port `checkBindable`/`listSeats` | MAP | FEAT-MAP-023, 024, 026, 032, 038 | 5 | 5 | TASK-039a, TASK-033b | VS-2 | — |
| TASK-042a | Generator thuần sinh sơ đồ mẫu (hàng thẳng, đánh số) và schema import | MAP | FEAT-MAP-001, 002, 003, 004, 005 | 2 | 3 | TASK-041a | VS-2 | — |
| TASK-044a | Import JSON all-or-nothing (API-MAP-013), validate cấu trúc (API-MAP-009). Should → Must | MAP | FEAT-MAP-018, 020 | 3 | 5 | TASK-042a | VS-2 | — |
| TASK-041b | Đọc layout version (API-MAP-005) | MAP | FEAT-MAP-021, 024 | 2 | 5 | TASK-041a | VS-2 | — |
| TASK-038a | Tạo, sửa sự kiện khi `DRAFT`/`REJECTED`, policy v1 mặc định, xem sự kiện đã công khai (API-EVT-001..003, 008, 014, 015) | EVT | FEAT-EVT-001, 002, 012 | 5 | 5 | TASK-037a | VS-2 | D-VS-05 |
| TASK-040a | Nộp duyệt theo checklist BR-EVT-002 (cần suất, sơ đồ đã publish, hạng vé, mọi ghế có hạng, đợt mở bán); consumer `identity.approval.*` kiểm `subjectVersion`, SOD-03; công khai sau khi duyệt | EVT | FEAT-EVT-011 | 3 | 2 | TASK-038a, TASK-090a, TASK-039c, TASK-039d | VS-2 | D-VS-04 |
| TASK-039e | Job mở/đóng đợt bán: suất `ON_SALE` khi sự kiện đã công khai và đến `startsAt`; outbox `catalog.performance.sales_opened` | EVT | FEAT-EVT-010 | 2 | 5 | TASK-040a, TASK-089d | VS-2 | — |
| TASK-039b | Suất diễn gắn version `PUBLISHED`, khóa theo venue, buffer 60 phút (API-EVT-020) | EVT | FEAT-EVT-005 | 3 | 5 | TASK-038a, TASK-041b | VS-2 | — |
| TASK-041c | Sơ đồ theo suất dạng cột có ETag (API-MAP-016) | MAP | FEAT-MAP-024 | 2 | 5 | TASK-041b, TASK-039b | VS-2 | WS-10 |
| TASK-039c | Hạng vé và gán hạng cho ghế (API-EVT-028, 031); mỗi ghế đúng một hạng. Trước đợt mở bán đầu, BKG chưa có tồn kho nên bước gọi BKG của API-EVT-031 không có dữ liệu để kiểm | EVT | FEAT-EVT-006 | 5 | 5 | TASK-039b | VS-2 | — |
| TASK-039d | Tạo một đợt mở bán mỗi suất (API-EVT-036); EVT cung cấp policy `hold.ttl_seconds`, `order.max_tickets` qua port (API-EVT-035) | EVT | FEAT-EVT-008, 010 | 2 | 5 | TASK-039c | VS-2 | D-VS-05 |
| TASK-104a | Giá tĩnh theo hạng, snapshot giá vào đơn, khóa giá trong hold. Phụ thuộc TASK-039c thay cho TASK-097/101 | PRC | FEAT-PRC-001, 006, 020, 021 | 3 | 5 | TASK-039c | VS-3 | — |
| TASK-045a | Nạp `performance_seats` từ `listSeats` khi mở bán; hạng từ EVT; `default_status`; snapshot `view_restricted`; chỉ ghế có số | BKG | FEAT-BKG-018 | 5 | 3 | TASK-039e, TASK-041c | VS-3 | — |
| TASK-046a | Repository giữ ghế theo thứ tự khóa, lấy từ PoC-01; BR-BKG-002, 003, 004, 009, 033 (TTL, số ghế tối đa, một hold hiệu lực mỗi user, chỉ suất `ON_SALE`, giới hạn theo đợt); ghi thay đổi ghế vào outbox trong cùng transaction | BKG | FEAT-BKG-002, 011 | 5 | 8 | TASK-045a, TASK-018a | VS-3 | ADR-012 |
| TASK-046b | API-BKG-003 với Zod, `Idempotency-Key`, kiểm chủ sở hữu, khóa giá qua PRC (rollback khi lỗi); snapshot API-BKG-001 | BKG | FEAT-BKG-001, 002, 012 | 3 | 8 | TASK-046a, TASK-088a, TASK-036b, TASK-104a | VS-3 | WS-10, WS-11 |
| TASK-047a | Release (API-BKG-008); sweeper mỗi hold một transaction; hết hạn lười; ghi thay đổi ghế vào outbox | BKG | FEAT-BKG-003, 005 | 5 | 3 | TASK-046b, TASK-089d | VS-3 | — |
| TASK-048a | Tạo, hủy đơn; giá server (INV-010); một suất mỗi đơn (INV-014); phí từ `FeeQuote`; event đơn qua outbox. Đơn 0 đồng hoãn | BKG | FEAT-BKG-007, 008, 012 | 5 | 5 | TASK-046b, TASK-104a, TASK-110a | VS-3 | — |
| TASK-107a | Checkout API-BKG-029 (BR-BKG-040, hold còn ≥ 15 giây) và API-BKG-004, 005, 010. Should → Must | BKG | FEAT-BKG-026, 009 | 5 | 8 | TASK-048a | VS-3 | ADR-017 |
| TASK-049a | Gateway `ws`: JWT khi handshake, room công khai theo suất, `seq`/`epoch`, delta lấy từ outbox, gom 100 ms, catch-up qua API-BKG-002 | BKG | FEAT-BKG-006, 013, 004, 010 | 8 | 5 | TASK-046b, TASK-047a, TASK-033b | VS-3 | ADR-019, WS-10, WS-11 |
| TASK-050a | Concurrency test Jest trên PostgreSQL: C01 (quy mô vừa), C03, C18; truy vấn INV-001/009. C19 ở TASK-060c; C02, C21 ở TASK-060b; C11, C20 ở TASK-063a | BKG, LAB | FEAT-BKG-011 | 3 | 5 | TASK-047a, TASK-048a | VS-3 | — |
| TASK-061a | Sổ cái lõi: tài khoản tiền và escrow, `LedgerService.post()`, trigger cân bằng, chỉ INSERT, truy vấn trial balance (INV-003). Should → Must | PAY | FEAT-PAY-010, 003 | 3 | 5 | TASK-031a | VS-4 | — |
| TASK-059a | `PaymentProvider` và `SimulatedProvider` (SUCCESS, DECLINE, TIMEOUT, DELAYED_SUCCESS, DUPLICATE_CALLBACK, có seed); chữ ký HMAC; dedupe webhook | PAY | FEAT-PAY-002 | 5 | 5 | TASK-088a, TASK-033b | VS-4 | ADR-013 |
| TASK-060c | Phía BKG: `beginPayment` (API-BKG-022); consumer succeeded → `PAID`, ghế `SOLD`, `booking.order.paid` qua outbox (BR-BKG-028); failed/cancelled nhả hold khi `payment_id` khớp; test C19 và delta `SOLD` | BKG | FEAT-BKG-014 | 5 | 3 | TASK-107a, TASK-047a | VS-4 | ADR-017 |
| TASK-060a | `payments`, `payment_attempts`; API-PAY-004 (`SIM_CARD`): chèn `PENDING` trước, gọi `beginPayment` sau, gọi provider ngoài transaction | PAY | FEAT-PAY-002 | 5 | 3 | TASK-059a, TASK-061a, TASK-060c | VS-4 | ADR-017 |
| TASK-060b | Callback, `getStatus`, job cho payment `PENDING` quá hạn; outbox succeeded/failed/cancelled; API-PAY-005, 042; thành công sau grace giữ `SUCCEEDED` kèm cờ chưa hoàn; test C02, C21 | PAY | FEAT-PAY-013, 017 | 5 | 3 | TASK-060a | VS-4 | ADR-017 |
| TASK-060d | Reconciler BKG R1, R3, R5, R9; thanh toán thành công cho đơn đã `EXPIRED` (BR-BKG-015) và đơn `PAID` thiếu vé sau R5 ghi `order_anomalies`, trạng thái "đã thu, chưa hoàn" (D-VS-07) | BKG | FEAT-BKG-015 | 3 | 3 | TASK-060c, TASK-060b, TASK-089d | VS-4 | ADR-017 |
| TASK-113a | Phân công Staff theo suất (API-TKT-017, 019) và một cổng mặc định (API-TKT-038) | TKT | FEAT-TKT-012 | 3 | 8 | TASK-037b, TASK-039b | VS-4 | — |
| TASK-062a | `tickets`, `ticket_ownerships`; consumer `booking.order.paid` idempotent; partial unique cho INV-002; chủ sở hữu bắt buộc và lịch sử sở hữu cho INV-007; token mờ ≥ 128 bit lưu băm; API-TKT-001, 002, 003 rút gọn | TKT | FEAT-TKT-001, 002, 004 | 5 | 3 | TASK-060c | VS-4 | ADR-021, D-VS-11 |
| TASK-063a | API-TKT-011, 012: hai lớp chống dùng lại, idempotent theo `scan_id`, ghi mọi lượt quét | TKT | FEAT-TKT-005, 006, 007 | 5 | 3 | TASK-062a, TASK-113a | VS-4 | ADR-021 |
| TASK-029 | Khung Frontend: TanStack Query, Zustand, Zod, router (giữ nguyên §3.1) | OPS | — | 3 | 3 | — | VS-5 | — |
| TASK-103a | Khung Customer Portal và Staff Portal, đăng nhập, điều hướng theo role. Organizer và Admin dùng API trong lát cắt | GEN, OPS | — | 3 | 5 | TASK-029, TASK-036a | VS-5 | D-VS-08 |
| TASK-043a | Nối engine PoC-03 với layout thật (API-MAP-005, 016), chọn ghế, chế độ danh sách | MAP | FEAT-MAP-013 | 3 | 5 | TASK-012, TASK-041c, TASK-029 | VS-5 | — |
| TASK-118a | Viewer khách: snapshot và delta, WebSocket client, chọn ghế, giá từng ghế, banner mất kết nối | MAP | FEAT-MAP-036, 037 | 5 | 5 | TASK-043a, TASK-049a, TASK-104a | VS-5 | WS-10, WS-11 |
| TASK-107b | Giao diện checkout và thanh toán: SCR-BKG-002, 003, 005, SCR-PAY-002 | BKG, PAY | FEAT-BKG-026; FEAT-PAY-002 | 8 | 8 | TASK-107a, TASK-060b, TASK-103a | VS-5 | — |
| TASK-112a | Vé của tôi và mã QR (SCR-TKT-001, 002) | TKT | FEAT-TKT-004 | 3 | 8 | TASK-062a, TASK-103a | VS-5 | D-VS-11 |
| TASK-063b | Trang quét của Staff (SCR-TKT-005), cho phép dán token | TKT | FEAT-TKT-006 | 3 | 3 | TASK-063a, TASK-103a | VS-5 | — |
| TASK-078b | Script dựng dữ liệu demo qua API: Admin, tổ chức đã xác minh, sơ đồ, sự kiện đã duyệt, suất `ON_SALE`, Staff được phân công. Dùng cho E2E và demo (D-VS-08) | LAB | — | 3 | 5 | TASK-037b, TASK-039e, TASK-113a | VS-5 | — |
| TASK-078a | E2E Playwright không qua phòng chờ: cài Playwright, job CI trên Compose; chọn ghế, hold, checkout, thanh toán mô phỏng, vé, check-in | LAB | — | 5 | 5 | TASK-078b, TASK-118a, TASK-107b, TASK-112a, TASK-063b | VS-5 | — |
| TASK-021a | Đề xuất chốt ADR-009 theo số đo TASK-013a, scoring (OD-REM-09) và SC-08b cho PO duyệt. Bỏ phụ thuộc PoC-05 (TASK-014) | SSA | — | 2 | 2 | TASK-013a | VS-6 | — |
| TASK-121a | `computeSegments`, `countOrphans`, `h(t)`, `orphanDelta`; loại trừ theo BR-FRG-005 | FRG | FEAT-FRG-002, 006 | 3 | 3 | TASK-021a | VS-6 | — |
| TASK-053a | `scoreBlock` 6 tiêu chí, trọng số BALANCED cố định; lọc ràng buộc cứng trước khi chấm | SSA | FEAT-SSA-005, 006, 007, 008 | 5 | 5 | TASK-121a | VS-6 | ADR-009, OD-REM-09, SC-08b |
| TASK-054a | B1′: quét cửa sổ trên đoạn kề, DualHeap, Δ O(1), tie-break, `NO_RESULT`, timeout trả `PARTIAL` | SSA | FEAT-SSA-004, 009 | 5 | 5 | TASK-053a | VS-6 | — |
| TASK-054b | Oracle B0; TC-SSA-098 (SC-01..13), TC-SSA-099, TC-SSA-100 | SSA | FEAT-SSA-004 | 3 | 5 | TASK-054a | VS-6 | — |
| TASK-055a | BKG cung cấp port snapshot ghế (đọc bảng của BKG, layout qua port MAP `listSeats`); API-SSA-001 rút gọn nhận snapshot qua port, không đọc bảng module khác; PERM-SSA-001 | SSA, BKG | FEAT-SSA-001, 002, 003, 009 | 5 | 3 | TASK-054b, TASK-046b | VS-6 | — |
| TASK-055b | Nút gợi ý trên viewer: gọi API-SSA-001 rồi API-BKG-003 | SSA | FEAT-SSA-009 | 2 | 3 | TASK-055a, TASK-118a | VS-6 | — |

### 6.3.1. Mẫu thực thi theo task (RED → GREEN)

Bảng §6.3 dừng ở mức kế hoạch. Trước khi kéo một task vào sprint (DoR, [sprint-planning §5](sprint-planning.md#5-quy-tắc-lập-sprint)), người nhận điền mẫu dưới đây; reviewer phải tái hiện được RED và GREEN từ chính mô tả này trên **DB riêng**. Mẫu chỉ là kế hoạch kiểm chứng: chưa có dòng nào dưới đây đã chạy, không đánh dấu hoàn thành.

| Mục | Nội dung bắt buộc |
|---|---|
| AC | Mã `AC-…` và `BR-…`/`INV-…` mà task phải đáp ứng |
| Test case | Mã `TC-…` (hoặc ghi rõ "chưa có TC, cần bổ sung" kèm nguồn như NFR/ADR) |
| File test | Đường dẫn thật trong `V-TICKET/Backend/test/` |
| Seed / fixture | Dữ liệu sinh, hàm `setup()`/`clearDatabase()` ở `test/helpers.ts` (thêm bảng mới vào `clearDatabase`), role DB dùng trong test |
| Lệnh chạy | Chạy trong `V-TICKET/Backend`, DB riêng: `TEST_DATABASE_URL=postgresql://vticket:vticket@localhost:5433/vticket_test npm test -- <file>`; kiểm tra thêm `npm run lint` và `npm run build` |
| RED | Viết test trước, chạy, ghi **đúng lý do thất bại** (thông báo hoặc SQLSTATE). RED vì sai fixture hoặc thiếu `TEST_DATABASE_URL` không tính |
| GREEN | Code tối thiểu làm test đạt; chạy lại file test rồi toàn bộ `npm test` |
| Refactor | Việc dọn sau GREEN (theo ADR-016: `domain/`, `application/` không import `pg`/`express`/`zod`); chạy lại test và lint |
| Review | Mentor kiểm gì, và cách phá thử để thấy RED lại (ví dụ bỏ `REVOKE`, bỏ khóa) |
| DB riêng | Test dùng database `vticket_test` (dữ liệu bị xóa); tạo bằng `docker compose exec postgres createdb -U vticket vticket_test`; không dùng DB dev hay DB dùng chung |

Áp dụng cho các task sắp nhận (Sprint 2) và TASK-088a (Sprint 4, nơi audit nêu thiếu). Các task còn lại điền mẫu khi được kéo vào sprint.

**TASK-033a** — Kernel `domain_events`, `outbox_messages`, `audit_logs`, `EventPublisher` (Sprint 2; gate A duyệt 21/12/2026. Code + test cục bộ: migration `0003_event_log.sql`, [event-log.spec](../../Backend/test/shared/event-log.spec.ts); [CI 50959158290](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290) đạt job backend)

| Mục | Nội dung |
|---|---|
| AC | AC-OPS-004 (BR-OPS-021), INV-013 (append-only). Phần outbox giao trùng/kill relay là TC-OPS-013 của TASK-033b |
| Test case | TC-OPS-033 (role app không UPDATE/DELETE bảng append-only) |
| File test | `V-TICKET/Backend/test/shared/event-log.spec.ts` (mới); migration kế tiếp sau `0002_app_role.sql` trong `V-TICKET/Backend/db/migrations/` |
| Seed / fixture | Không seed. Sự kiện mẫu theo envelope ([event-driven-design §4](../08-system-design/event-driven-design.md#4-event-envelope-schema), cột ở [data-dictionary §3](../09-database/data-dictionary.md#3-shared-kernel-schema-kernel)): `{eventId:<uuid>, eventType:'test.created', schemaVersion:1, aggregateType:'test', aggregateId:<uuid>, aggregateVersion:1, correlationId:<uuid>, payload:{}}`; `sequence`, `recorded_at` do DB sinh. Schema đặt bảng (`kernel` theo data-dictionary hay `public` như migration hiện có) theo DB-OPEN-01, chốt cùng gate A; thêm 3 bảng kernel vào `clearDatabase`; kiểm quyền bằng client riêng chạy `SET ROLE vticket_app` |
| Thứ tự viết test | T1 publish ghi `domain_events` và `outbox_messages` cùng transaction; T2 lỗi sau publish thì cả hai rollback (0 dòng); T3 `vticket_app` UPDATE `audit_logs` bị từ chối; T4 `vticket_app` DELETE `domain_events` bị từ chối; T5 INSERT/SELECT vẫn được |
| RED | Lần 1: ts-jest báo `Cannot find module` tới `EventPublisher` (TS2307). Sau khi có khung rỗng, chưa có migration: `relation "domain_events" does not exist` (SQLSTATE 42P01). Sau khi có bảng, chưa `REVOKE`: T3 và T4 thất bại với "Received promise resolved instead of rejected" vì migration 0002 cấp DML mặc định cho bảng mới. GREEN chỉ hợp lệ khi T3 và T4 từng đỏ đúng lý do cuối |
| GREEN | Migration tạo 3 bảng và `REVOKE UPDATE, DELETE` trên `audit_logs`, `domain_events` từ `vticket_app`; `EventPublisher.publish(client, event)` INSERT cả hai bảng bằng client của transaction đang mở. T3 và T4 trả SQLSTATE 42501 (`permission denied`). Chạy lại file, rồi toàn bộ `npm test` |
| Refactor | Port ở `Backend/src/shared/application/`, adapter `pg` ở `Backend/src/shared/infrastructure/`; `npm run lint` |
| Review | Mentor kiểm: publish dùng đúng client của transaction (không mở pool riêng); phá thử bằng cách bỏ `REVOKE` thì T3/T4 phải đỏ lại |
| DB riêng | Có (`vticket_test`) |

**TASK-034** — `AuditService` có `correlation_id` (Sprint 2. Code + test cục bộ 21/12/2026: [audit.spec](../../Backend/test/shared/audit.spec.ts); chữ ký thực tế `record(tx, {actor, action, module, resourceType, resourceId, metadata…})` theo cột audit-logging §1; chưa có chỗ gọi nghiệp vụ — TASK-035a)

| Mục | Nội dung |
|---|---|
| AC | AC-OPS-008 (BR-OPS-015: `correlationId` xuyên suốt), INV-013. AC-ACC-037 (nhật ký người dùng là bộ lọc trên `audit_logs`, BR-ACC-057) chỉ hưởng dữ liệu; tra cứu thuộc MOD-20, ngoài task |
| Test case | TC-OPS-019 (phần audit; phần relay và job ở TASK-033b, 089d), TC-OPS-033 đã phủ ở TASK-033a |
| File test | `V-TICKET/Backend/test/shared/audit.spec.ts` (mới) |
| Seed / fixture | `setup()`; ngữ cảnh request của TASK-089b với `X-Request-Id: 0b6f2a3e-5c1d-4e8a-9f70-3d2c1b0a9e81` (UUID cố định, vì `audit_logs.correlation_id` là `uuid` theo [data-dictionary §3](../09-database/data-dictionary.md#3-shared-kernel-schema-kernel)); một actor giả (UUID cố định) |
| Thứ tự viết test | T1 `record` trong ngữ cảnh request ghi `correlation_id` bằng UUID trên; T2 ngoài ngữ cảnh request vẫn ghi `correlation_id` khác null (UUID mới); T3 audit ghi cùng transaction với nghiệp vụ, rollback thì không còn dòng audit.; T4 (CORR-ID-01, chốt 21/12/2026) `X-Request-Id` hợp lệ nhưng không phải UUID (ví dụ `req-test-001`): `correlation_id` là UUID mới, id gốc ghi ở `trace_id` |
| RED | Lần 1: `Cannot find module` tới `AuditService`. Sau khung rỗng ghi `correlation_id = NULL`: T1 thất bại với `Expected: "0b6f2a3e-…"`, `Received: null` |
| GREEN | `AuditService.record(client, {actorId, action, targetType, targetId, details})` đọc `correlationId` từ ngữ cảnh của TASK-089b; chạy lại file, rồi toàn bộ `npm test` |
| Refactor | Giữ `AuditService` trong `shared/application` + adapter `pg`; không để module nghiệp vụ tự INSERT `audit_logs`; `npm run lint` |
| Review | Mentor kiểm T3 (cùng transaction) và rằng `details` không chứa `password`/`refreshToken` ở các chỗ gọi hiện có |
| DB riêng | Có |

**TASK-089d** — Job trong process API: advisory lock, `SKIP LOCKED`, clock tiêm được, dừng êm (Sprint 2. Code + test cục bộ 21/12/2026: `0004_jobs.sql` (bảng `jobs` ở `public`), [jobs.spec](../../Backend/test/shared/jobs.spec.ts). Tick cron = advisory lock + `dedupe_key` theo mốc tick; chưa khởi động trong `main.ts` vì chưa có job thật — TASK-033b)

| Mục | Nội dung |
|---|---|
| AC | AC-OPS-007 (BR-OPS-012, 013, 014) |
| Test case | TC-OPS-018 (cron singleton: mỗi tick đúng một lần, rút gọn còn hai runner trong cùng process), TC-OPS-027 (kill giữa job, sau lease chạy lại một lần hiệu lực) |
| Hai cơ chế, không thay nhau | Theo [ADR-018](../18-decisions/ADR-018-in-process-jobs-outbox-relay.md) O1 và [OPS data-model §2](../06-modules/14-infrastructure-devops/data-model.md#2-opsjobs): **advisory lock** chỉ bảo đảm mỗi tick cron sinh việc đúng một lần (TC-OPS-018); **lease** (`ops.jobs.lease_expires_at`) + reaper xử lý job `RUNNING` của process đã chết (TC-OPS-027, EC-OPS-001). Advisory lock tự nhả khi kết nối chết, nên không dùng nó để mô phỏng "chết mà không nhả" |
| File test | `V-TICKET/Backend/test/shared/jobs.spec.ts` (mới) |
| Seed / fixture | `FakeClock` tiêm vào runner **chỉ để điều khiển tick**; so sánh hết lease dùng `now()` của DB (state-machine OPS), nên T2 seed job `RUNNING` có `lease_expires_at = now() - interval '1 second'` thay vì tua FakeClock. Hai `JobRunner` dùng cùng `Pool` (tối thiểu 3 kết nối vì advisory lock giữ một kết nối); handler đếm số lần chạy |
| Thứ tự viết test | T1 hai runner, 10 tick: handler chạy đúng 10 lần; T2 job `RUNNING` quá lease (seed như trên): reaper đưa về `QUEUED`, runner B lấy bằng `SKIP LOCKED` và chạy đúng một lần, `attempts` tăng 1; job `RUNNING` còn lease thì không bị lấy; T3 `stop()` chờ job đang chạy xong rồi mới trả về |
| RED | Lần 1: `Cannot find module` tới `JobRunner`. Sau khung chạy không khóa: T1 thất bại với `Expected: 10`, `Received: 20` (cả hai runner cùng chạy mỗi tick). Chưa có reaper: T2 thất bại vì job vẫn `RUNNING` (`Expected: "SUCCEEDED"`) |
| GREEN | `pg_try_advisory_lock` theo tên job cho tick cron; lấy việc từ `ops.jobs` bằng `FOR UPDATE SKIP LOCKED`, đặt `lease_expires_at`; reaper chuyển `RUNNING` quá lease về `QUEUED`; lock giải phóng trong `finally`; chạy lại file, rồi toàn bộ `npm test`. Schema của `ops.jobs` (`ops` hay `public`) theo quyết định DB-OPEN-01 |
| Refactor | Đưa `Clock` thành port trong `shared/application`; không để `setTimeout` thật trong test; `npm run lint` |
| Review | Mentor phá thử bằng cách bỏ advisory lock thì T1 đỏ; kiểm không có kết nối rò sau `stop()` |
| DB riêng | Có |

**TASK-036a** — `requirePermission(code, scopeResolver)`, router public/protected, test route ↔ OpenAPI (Sprint 2. Code + test cục bộ 21/12/2026: `0005_permissions.sql`, [authorization.spec](../../Backend/test/shared/authorization.spec.ts). Route công khai đánh dấu `publicRoute` thay cho router tách riêng; quyền Own gán role ngầm định `AUTHENTICATED`)

| Mục | Nội dung |
|---|---|
| AC | NFR-022 (100% endpoint khai báo permission, deny-by-default); [ADR-020](../18-decisions/ADR-020-express-authorization-cross-cutting.md) mục Validation. AC-ACC-023 (TC-ACC-046, chéo tổ chức) thuộc TASK-036b |
| Test case | Chưa có TC-ID riêng cho "route ↔ OpenAPI" và "401/403 từng route": cần bổ sung vào `test-cases.md` (MOD-01 hoặc TC-GEN) khi gate A duyệt. TC-ACC-055 thuộc TASK-036b |
| File test | `V-TICKET/Backend/test/shared/authorization.spec.ts` (mới); đối chiếu với `V-TICKET/docs/10-api/openapi.json` |
| Seed / fixture | `setup()` cộng một router thử có route `GET /api/v1/_test/protected` khai `requirePermission('test.read', scopeResolver)`; token từ `newTokenService()` cho user có và không có permission |
| Thứ tự viết test | T1 không token: 401 problem+json; T2 token không có `test.read`: 403; T3 token đủ quyền: 200; T4 route đăng ký mà không khai permission và không thuộc danh sách public: test liệt kê route thất bại; T5 mọi route đã đăng ký có trong OpenAPI và ngược lại |
| RED | Lần 1: `Cannot find module` tới `requirePermission`. Sau khung chỉ gọi `next()`: T2 thất bại với `Expected: 403`, `Received: 200`; T4 thất bại vì route chưa khai quyền nằm trong danh sách |
| GREEN | `requirePermission` kiểm permission từ `res.locals.auth` và gọi `scopeResolver`; router public tách khỏi protected; chạy lại file, rồi toàn bộ `npm test` |
| Refactor | Đặt middleware ở `Backend/src/shared/presentation/http/`; module khác chỉ import qua `index.ts` (ADR-016); `npm run lint` |
| Review | Mentor phá thử bằng cách thêm route không khai quyền thì T4 phải đỏ; kiểm tài nguyên của tổ chức khác trả **404** (không lộ tồn tại), 403 chỉ khi đối tượng trong scope nhưng thiếu permission ([access-control](../05-roles-permissions/access-control.md), MT-11). Ca chéo tổ chức có test ở TASK-036b |
| DB riêng | Có (token và permission nạp từ DB test) |

**TASK-088a** — Idempotency, gộp PoC-02 (Sprint 4; điền lại khi được kéo)

| Mục | Nội dung |
|---|---|
| AC | AC-BKG-019 (BR-BKG-011), AC-PAY-004 (BR-PAY-003, 006) |
| Test case | TC-BKG-034 (replay cùng key), TC-BKG-035 (cùng key khác payload: 422 `GEN_IDEMPOTENCY_KEY_REUSED`), TC-PAY-045 (song song cùng key: một kết quả hoặc 409 `GEN_IDEMPOTENCY_IN_PROGRESS`) |
| File test | `V-TICKET/Backend/test/shared/idempotency.spec.ts` (mới) |
| Seed / fixture | Một route thử `POST /api/v1/_test/commands` đếm số lần ghi vào bảng thử; hai payload khác nhau; không mock `idempotency_records` |
| Thứ tự viết test | Viết trước cả ba: T1 replay trả cùng body và cùng id, một bản ghi; T2 khác payload: 422; T3 request đang xử lý: 409 kèm `Retry-After`, sau đó cùng kết quả |
| RED | Lần 1: `Cannot find module` tới middleware idempotency. Sau khung bỏ qua key: T1 thất bại với `Expected: 1` bản ghi, `Received: 2`; T2 thất bại `Expected: 422`, `Received: 201` |
| GREEN | Middleware `Idempotency-Key` + `idempotency_records` (khóa theo key và hash payload); chạy lại file, rồi toàn bộ `npm test` |
| Refactor | Port ở `shared/application`, adapter `pg` ở `shared/infrastructure`; `npm run lint` |
| Review | Mentor kiểm T3 chạy trên PostgreSQL thật (không mock), phá thử bằng cách bỏ unique key thì T1 đỏ |
| DB riêng | Có |

### 6.4. Ngoài lát cắt

- **Làm sau lát cắt:** phần còn lại của các task đã tách (kể cả TASK-091, 112, 113); toàn bộ TASK-092..098, 099..101, 102, 105, 106, 108, 109, 111, 114..117, 119, 120, 122..138; phòng chờ TASK-051, 052. FEAT-ACC-005, 006, 009, 011 đã có code (TASK-092..094) nhưng không nằm trên đường chạy, nghiệm thu sau.
- **Việc đầu tiên sau lát cắt:** TASK-064a, hoàn tiền tự động do hệ thống cho `LATE_PAYMENT` và `TICKET_NOT_ISSUED` (BR-PAY-010, 5 SP, không cần engine phê duyệt). Sau đó mới đến hoàn vé theo yêu cầu (phần còn lại của TASK-064).
- **FEAT hoãn:** task trong lát cắt chạm 91 FEAT (ACC 11, OPS 10, EVT 9, MAP 16, BKG 17, PAY 6, TKT 7, SSA 9, FRG 2, PRC 4), nhiều FEAT chỉ một phần. Danh sách FEAT hoãn theo module ở [báo cáo §4](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#4-phạm-vi-lát-cắt).

### 6.5. Phụ thuộc ở §3 được thay trong lát cắt

| Task §3 | Phụ thuộc cũ | Trong lát cắt | Lý do |
|---|---|---|---|
| TASK-041 ↔ TASK-039 | 041 chờ 039, nhưng suất diễn cần sơ đồ đã publish | 039a → 041a … 041b → 039b → 041c | Gỡ vòng EVT ↔ MAP; API-MAP-016 đọc theo suất nên làm sau suất |
| TASK-040 | TASK-038, TASK-090 | Thêm TASK-039c, 039d; job mở bán TASK-039e sau TASK-040a | BR-EVT-002: chỉ nộp duyệt khi có suất, hạng vé, mọi ghế có hạng, đợt bán; BR-EVT-014: chỉ mở bán khi sự kiện đã công khai |
| TASK-113 | TASK-063, TASK-090 | TASK-037b, TASK-039b | `TKT_STAFF_NOT_MEMBER`: Staff phải thuộc tổ chức (API-ACC-032) |
| TASK-046 | TASK-045, 010, 088 | Thêm TASK-104a | module-dependencies: hold bắt buộc khóa giá ở PRC |
| TASK-055 | TASK-054, TASK-046 | Snapshot qua port của BKG | Allocation không đọc bảng module khác (module-dependencies L-03) |
| TASK-104 | TASK-097, TASK-101 | TASK-039c | 097 và 101 không có FEAT nào trong lát cắt |
| TASK-045 | TASK-042, TASK-101 | TASK-039d, TASK-041b | Chỉ cần cột `default_status`, `view_restriction` |
| TASK-048 | TASK-046, TASK-104 | Thêm TASK-110a | BR-BKG-039: đơn phải đọc phí |
| TASK-059, 060 | TASK-048, 059, 088 | Thêm TASK-033b, TASK-061a, TASK-107a | BR-BKG-040 buộc checkout trước thanh toán; INV-003 cần sổ cái |
| TASK-060 | Ghi ghế `SOLD` trong PAY | TASK-060c thuộc BKG | BR-PAY-053: PAY không ghi `performance_seats` |
| TASK-063 | TASK-062 | Thêm TASK-113a | BR-TKT-011: Staff cần phân công `ACTIVE` |
| TASK-021 | TASK-013, TASK-014 | Chỉ TASK-013a | Lõi SSA không chờ PoC-05 của GSO |
| TASK-037, 040 | Cần API-ACC-077 thuộc TASK-091 (Should) | TASK-091a là Must | Không có task Must nào mang endpoint quyết định |
| TASK-047 | TASK-046 | Thêm TASK-089d | ADR-018: job chạy trong process API |
| TASK-013, 054 | "Sliding window + prefix sum" | B1′ là baseline | ADR-009: prefix sum chỉ khi p95 thư viện trên bộ XL > 50 ms |

# V-TICKET 2.0 — Documentation Index

> Mục lục điều hướng và **quy ước chung** cho toàn bộ hệ thống tài liệu V-TICKET 2.0.
> Mọi tài liệu khác phải tuân thủ quy ước tại file này. Khi có mâu thuẫn, file này và
> [Domain Model](08-system-design/domain-model.md) là nguồn tham chiếu gốc.

- Phase 0 đang kiểm chứng thiết kế. Phase 1 đã có một phần [MOD-01](06-modules/01-account-identity/README.md). Xem [hợp đồng HTTP hiện tại](10-api/openapi.json) và [tiến độ](../../PROGRESS.md).
- Mọi API, màn hình, bảng dữ liệu, test case trong docs đều là **dự kiến (Planned)** trừ khi ghi rõ khác.
- Cập nhật lần cuối: 21/12/2026 (rà soát triển khai theo [đặc tả v2](04-requirements/product-specification-v2.md), ánh xạ tại [spec-v2-mapping.md](04-requirements/spec-v2-mapping.md), quyết định [ADR-014](18-decisions/ADR-014-spec-v2-alignment.md)).

---

## 1. Ánh xạ cấu trúc logic → cấu trúc thực tế

Repository đã có sẵn `V-TICKET/docs/` (chứa `mindmap/`). Theo quy tắc "kế thừa cấu trúc hiện có, không tạo hai bộ tài liệu trùng chức năng":

| Cấu trúc logic (master prompt) | Vị trí thực tế | Ghi chú |
|---|---|---|
| `docs/` | `V-TICKET/docs/` | Thư mục docs đã tồn tại trước nhiệm vụ này |
| `docs/19-mindmap/` | `V-TICKET/docs/mindmap/` | Dùng lại thư mục `mindmap/` có sẵn, không tạo `19-mindmap/` song song |
| `README.md` (root) | `README.MD` (root) | Giữ nguyên tên file hiện có (Windows không phân biệt hoa thường) |
| `Worklog.md`, `PROGRESS.md`, `AGENTS.md` | root repository | Đã tồn tại (rỗng) trước nhiệm vụ |

## 2. Mục lục tài liệu

**Tra cứu nhanh** · [Tiến độ](../../PROGRESS.md) · [API đang chạy](10-api/openapi.json) · [Bản mẫu tương tác](12-ui-ux/prototype.html) · [Truy vết kiểm thử](04-requirements/requirements-traceability.md#83-liên-kết-trực-tiếp-trong-test-case) · [Cách chạy kiểm tra](16-devops/ci-cd.md#kiểm-tra-tài-liệu-trên-máy-và-ci)

| # | Nhóm | Thư mục | Nội dung chính |
|---|---|---|---|
| 01 | Overview | [01-overview](01-overview/) | Tổng quan, tầm nhìn, vấn đề, mục tiêu, phạm vi, thuật ngữ |
| 02 | Product Research | [02-product-research](02-product-research/) | Thị trường, đối thủ, so sánh tính năng, SWOT, mô hình kinh doanh |
| 03 | Business Analysis | [03-business-analysis](03-business-analysis/) | Stakeholder, persona, journey, quy trình, business rules, invariants |
| 04 | Requirements | [04-requirements](04-requirements/) | PRD, BRD, SRS, FR, NFR, use case, user story, AC, traceability |
| 05 | Roles & Permissions | [05-roles-permissions](05-roles-permissions/) | 10 role, permission matrix, access control, data ownership |
| 06 | Modules | [06-modules](06-modules/) | Đặc tả chi tiết 20 module |
| 07 | Workflows | [07-workflows](07-workflows/) | Luồng nghiệp vụ end-to-end liên module |
| 08 | System Design | [08-system-design](08-system-design/) | Kiến trúc, domain model, bounded context, concurrency, consistency |
| 09 | Database | [09-database](09-database/) | Mô hình dữ liệu, ERD, data dictionary, ràng buộc, index |
| 10 | API | [10-api](10-api/) | Quy ước API, xác thực, phân quyền, mã lỗi, WebSocket, events |
| 11 | Algorithms | [11-algorithms](11-algorithms/) | Thuật toán sinh ghế, chọn ghế, tối ưu, hàng đợi, mô phỏng |
| 12 | UI/UX | [12-ui-ux](12-ui-ux/) | Design system, sitemap, screen inventory, các portal |
| 13 | Engineering | [13-engineering](13-engineering/) | Tech stack, coding convention, clean code, SOLID, patterns |
| 14 | Testing | [14-testing](14-testing/) | Chiến lược kiểm thử các tầng |
| 15 | Security | [15-security](15-security/) | Bảo mật xác thực, phân quyền, dữ liệu, audit |
| 16 | DevOps | [16-devops](16-devops/) | Hạ tầng, môi trường, Docker, CI/CD, giám sát, backup |
| 17 | Planning | [17-planning](17-planning/) | Roadmap, MVP, backlog, milestone, rủi ro, DoD |
| 18 | Decisions | [18-decisions](18-decisions/) | Architecture Decision Records |
| 19 | Mindmap | [mindmap](mindmap/) | Mindmap Top-down (Markdown nhập được vào XMind) |

## 3. Quy ước mã định danh

| Loại | Prefix | Định dạng | Ví dụ |
|---|---|---|---|
| Module | MOD | `MOD-NN` | MOD-04 |
| Role | ROLE | `ROLE-NN` | ROLE-02 |
| Feature | FEAT | `FEAT-<CODE>-NNN` | FEAT-BKG-001 |
| Functional Requirement | FR | `FR-<CODE>-NNN` | FR-BKG-001 |
| Non-functional Requirement | NFR | `NFR-NNN` | NFR-001 |
| Business Rule | BR | `BR-<CODE>-NNN` | BR-BKG-001 |
| Business Invariant | INV | `INV-NNN` | INV-001 |
| Use Case | UC | `UC-<CODE>-NNN` | UC-BKG-001 |
| User Story | US | `US-<CODE>-NNN` | US-BKG-001 |
| Acceptance Criteria | AC | `AC-<CODE>-NNN` | AC-BKG-001 |
| Test Case | TC | `TC-<CODE>-NNN` | TC-BKG-001 |
| API | API | `API-<CODE>-NNN` | API-BKG-001 |
| Screen | SCR | `SCR-<CODE>-NNN` | SCR-BKG-001 |
| Workflow | WF | `WF-<CODE>-NNN` | WF-BKG-001 |
| Permission | PERM | `PERM-<CODE>-NNN` | PERM-BKG-001 |
| Edge Case | EC | `EC-<CODE>-NNN` | EC-BKG-001 |
| Risk | RISK | `RISK-NNN` | RISK-001 |
| Architecture Decision | ADR | `ADR-NNN` | ADR-001 |
| Task | TASK | `TASK-NNN` | TASK-001 |

**Quy tắc:**

1. `<CODE>` là mã module 3 ký tự (bảng mục 4). Rule/feature xuyên module dùng `GEN` (ví dụ `BR-GEN-001`).
2. Mỗi mã chỉ được định nghĩa **một lần** (một "định nghĩa gốc" có heading). Nơi khác chỉ tham chiếu.
3. Không tái sử dụng mã đã xóa; khi bỏ một mục, đánh dấu `Deprecated` thay vì xóa mã.
4. Workflow liên module (thư mục `07-workflows/`) dùng `WF-GEN-NNN`; `WF-GEN-001`…`WF-GEN-030` tương ứng `WF01`…`WF30` của đặc tả v2.
5. Ký hiệu trong đặc tả v2: `M01`…`M20` ≡ `MOD-01`…`MOD-20` (đánh số mới); `R01`…`R10` ≡ `ROLE-01`…`ROLE-10`. Mindmap gốc [`mindmap/v-ticket.md`](mindmap/v-ticket.md) dùng **đánh số cũ** — khi trích dẫn phải ghi rõ.

## 4. Danh mục module và mã

Đánh số theo đặc tả v2 (cột "MOD cũ" để tra cứu tài liệu viết trước khi đổi số). Ưu tiên theo [lộ trình 5 phase](04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2). ⭐ = 8 module điểm nhấn do đặc tả đề xuất (thứ hạng trong ngoặc).

| MOD | Mã | Thư mục | Tên | Nhóm | Phase | MOD cũ |
|---|---|---|---|---|---|---|
| MOD-01 | ACC | [01-account-identity](06-modules/01-account-identity/) | Account & Identity Management | A. Nền tảng & sự kiện | Phase 1 | MOD-01 |
| MOD-02 | EVT | [02-event-management](06-modules/02-event-management/) | Event Management | A. Nền tảng & sự kiện | Phase 1 | MOD-02 |
| MOD-03 | MAP | [03-seat-map-engine](06-modules/03-seat-map-engine/) | Seat Map Engine ⭐(4) | A. Nền tảng & sự kiện | Phase 1 | MOD-03 |
| MOD-04 | BKG | [04-booking-engine](06-modules/04-booking-engine/) | Real-time Booking Engine | B. Đặt vé & điều phối truy cập | Phase 2 | MOD-04 |
| MOD-05 | WRM | [05-virtual-waiting-room](06-modules/05-virtual-waiting-room/) | Virtual Waiting Room | B. Đặt vé & điều phối truy cập | Phase 2 | MOD-05 |
| MOD-06 | SSA | [06-smart-seat-allocation](06-modules/06-smart-seat-allocation/) | Smart Seat Allocation ⭐(7) | B. Đặt vé & điều phối truy cập | Phase 3 | MOD-06 |
| MOD-07 | PRC | [07-dynamic-pricing](06-modules/07-dynamic-pricing/) | Dynamic Pricing Engine | C. Giá vé & tài chính | Phase 4 | MOD-09 |
| MOD-08 | PAY | [08-wallet-payment](06-modules/08-wallet-payment/) | Wallet & Payment | C. Giá vé & tài chính | Phase 2 | MOD-10 |
| MOD-09 | TKT | [09-ticket-checkin](06-modules/09-ticket-checkin/) | Ticket Issuance & Check-in | D. Vé điện tử & chuyển nhượng | Phase 2 | MOD-11 |
| MOD-10 | RSL | [10-resale-marketplace](06-modules/10-resale-marketplace/) | Ticket Resale Marketplace | D. Vé điện tử & chuyển nhượng | Phase 4 | MOD-12 |
| MOD-11 | AIM | [11-ai-machine-learning](06-modules/11-ai-machine-learning/) | AI & Machine Learning | E. AI, phân tích & xử lý sự cố | Phase 5 | MOD-13 |
| MOD-12 | RCV | [12-adaptive-recovery](06-modules/12-adaptive-recovery/) | Adaptive Recovery Engine ⭐(1) | E. AI, phân tích & xử lý sự cố | Phase 4 | MOD-17 |
| MOD-13 | LAB | [13-performance-laboratory](06-modules/13-performance-laboratory/) | Simulation & Performance Laboratory | F. Kiểm thử & vận hành | Phase 5 | MOD-19 |
| MOD-14 | OPS | [14-infrastructure-devops](06-modules/14-infrastructure-devops/) | Infrastructure & DevOps | F. Kiểm thử & vận hành | Phase 1 (cơ bản) → Phase 5 | MOD-20 |
| MOD-15 | GSO | [15-global-seat-optimization](06-modules/15-global-seat-optimization/) | Global Seat Optimization ⭐(2) | G. Module đặc trưng | Phase 3 | MOD-07 |
| MOD-16 | FAE | [16-fair-access-engine](06-modules/16-fair-access-engine/) | Fair Access Engine ⭐(8) | G. Module đặc trưng | Phase 4 | MOD-08 |
| MOD-17 | FRG | [17-predictive-seat-fragmentation](06-modules/17-predictive-seat-fragmentation/) | Predictive Seat Fragmentation ⭐(5) | G. Module đặc trưng | Phase 3 | MOD-14 |
| MOD-18 | REC | [18-explainable-recommendation](06-modules/18-explainable-recommendation/) | Explainable Seat Recommendation | G. Module đặc trưng | Phase 3 | MOD-15 |
| MOD-19 | TWN | [19-event-digital-twin](06-modules/19-event-digital-twin/) | Event Digital Twin ⭐(3) | G. Module đặc trưng | Phase 5 | MOD-16 |
| MOD-20 | TTM | [20-transaction-time-machine](06-modules/20-transaction-time-machine/) | Transaction Time Machine ⭐(6) | G. Module đặc trưng | Phase 5 | MOD-18 |

**Chức năng dùng chung** (giữ 20 module, gắn vào module sở hữu — [spec-v2-mapping.md §4](04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)):

- Notification Center → MOD-14.
- Customer Support → MOD-09.
- Dashboard & Reporting → MOD-11 (khung báo cáo), dashboard nghiệp vụ ở từng module.
- Approval Workflow → MOD-01.
- Audit & Activity Log → shared kernel (ghi) và MOD-20 (tra cứu).

## 5. Danh mục role

| Role ID | Mã kỹ thuật | Tên | Phạm vi gán quyền |
|---|---|---|---|
| ROLE-01 | `GUEST` | Khách vãng lai | Không xác thực |
| ROLE-02 | `CUSTOMER` | Khách hàng | Cá nhân (Own) |
| ROLE-03 | `ORGANIZER` | Ban tổ chức | Organization |
| ROLE-04 | `VENUE_MANAGER` | Quản lý địa điểm | Organization / Venue |
| ROLE-05 | `STAFF` | Nhân viên soát vé | Assigned (event/performance/gate) |
| ROLE-06 | `ACCOUNTANT` | Kế toán | Organization hoặc Platform |
| ROLE-07 | `OPERATOR` | Vận hành viên | Platform |
| ROLE-08 | `ANALYST` | Chuyên viên phân tích | Organization hoặc Platform |
| ROLE-09 | `ADMIN` | Quản trị viên | Platform (giới hạn) |
| ROLE-10 | `SUPER_ADMIN` | Quản trị cấp cao | Platform |

Đặc tả v2 đánh số role là `R01`…`R10`, cùng thứ tự với `ROLE-01`…`ROLE-10`.

Chi tiết: [05-roles-permissions/role-overview.md](05-roles-permissions/role-overview.md).

## 6. Quy ước trạng thái triển khai

| Ký hiệu | Ý nghĩa | Dùng cho |
|---|---|---|
| ⬜ Not Started | Chưa bắt đầu | Task, chức năng, phase |
| 🔄 In Progress | Đang thực hiện | |
| 🔍 In Review | Chờ review | |
| ✅ Completed | Hoàn thành **có bằng chứng** | |
| 🚧 Blocked | Bị chặn | |
| ⏸️ On Hold | Tạm dừng | |

- Theo dõi riêng **đặc tả** (Draft → In Review → Approved), **phát triển** (Planned → In Progress → Implemented) và **kiểm chứng** (Planned → Verified khi có bằng chứng nghiệm thu). Deprecated giữ nguyên mã. Route đang chạy có thể mới đáp ứng một phần feature.
- Khi trạng thái khác nhau, xem bảng từng API và test liên quan. Markdown mô tả đích nghiệp vụ, OpenAPI mô tả HTTP hiện có. Quy trình kiểm tra ở [CI](16-devops/ci-cd.md).
- Test case trong docs là **dự kiến**; cột kết quả chỉ được điền khi đã thực thi và có bằng chứng.

## 7. Quy ước kỹ thuật dùng chung trong tài liệu

| Chủ đề | Quy ước |
|---|---|
| Ngôn ngữ tài liệu | Tiếng Việt; thuật ngữ kỹ thuật giữ tiếng Anh khi phổ biến |
| Base URL API | `/api/v1` |
| Định dạng dữ liệu API | JSON, field `camelCase` |
| Lỗi API | RFC 9457 `application/problem+json` + field `code` dạng `<CODE>_<UPPER_SNAKE>` (ví dụ `BKG_SEAT_UNAVAILABLE`) |
| Idempotency | Header `Idempotency-Key` bắt buộc cho thao tác tạo hold, tạo đơn, thanh toán, hoàn tiền |
| Tên bảng | `snake_case`, số nhiều (`seat_holds`) |
| Khóa chính | UUID (ưu tiên UUIDv7 để sắp xếp theo thời gian — xem ADR đề xuất) |
| Tiền tệ | `BIGINT` theo đơn vị VND, không dùng số thực; MVP chỉ hỗ trợ VND |
| Thời gian | `timestamptz`, lưu UTC, hiển thị theo `Asia/Ho_Chi_Minh` |
| Domain event | `<context>.<aggregate>.<past_verb>` (ví dụ `booking.hold.created`) |
| WebSocket event | `<context>.<topic>` (ví dụ `seat.status_changed`) |
| Permission code | `<resource>.<action>[.<scope>]` (ví dụ `booking.read.own`) |
| Sơ đồ | Mermaid (flowchart, sequence, state, ER) |
| Portal / route prefix | Customer `/`, Organizer `/organizer` (Studio `/organizer/studio`, Twin `/organizer/twin`), Staff `/staff`, Finance `/finance`, Operations Center `/ops` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`), Admin `/admin` — [spec-v2-mapping.md §7](04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii) |

## 8. Bộ tài liệu chuẩn của một module

Xem [06-modules/README.md](06-modules/README.md) — mỗi module có 17 file chuẩn, module thuật toán bổ sung `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md`.

## 9. Quy tắc đồng bộ tài liệu

Xem [AGENTS.md](../../AGENTS.md) mục *Documentation Synchronization*. Tóm tắt:

- Đổi chức năng → `features.md`, `use-cases.md`, `acceptance-criteria.md`.
- Đổi quyền → `roles-permissions.md` của module, [permission-matrix.md](05-roles-permissions/permission-matrix.md), file role liên quan.
- Đổi nghiệp vụ → `business-rules.md`, `workflows.md`.
- Đổi dữ liệu → `data-model.md`, [ERD.md](09-database/ERD.md), [data-dictionary.md](09-database/data-dictionary.md).
- Đổi kiến trúc → [architecture-overview.md](08-system-design/architecture-overview.md) + ADR mới.

## 10. Liên kết quản lý dự án

- [V-TICKET/README.md](../README.md) — tổng quan dự án
- [PROGRESS.md](../../PROGRESS.md) — tiến độ hiện tại
- [Worklog.md](../../Worklog.md) — nhật ký làm việc theo ngày
- [AGENTS.md](../../AGENTS.md) — hướng dẫn cho AI Coding Agent

## Kiểm tra trước khi triển khai

Đọc [truy vết](04-requirements/requirements-traceability.md), [điều kiện nghiệm thu](17-planning/definition-of-done.md) và [quyết định còn mở](_audit/OPEN-DECISIONS.md). [Audit ban đầu](_audit/2026-12-21/00-AUDIT-SUMMARY.md) giữ bằng chứng lịch sử. [Kết quả sau chỉnh sửa](_audit/FINAL-READINESS-REPORT.md) tổng hợp đợt sửa đầu. Audit gần nhất là [Phase 5–7](_audit/00-PHASE-5-6-7-AUDIT-SUMMARY.md) (14 issue VT-P567, [kết luận](_audit/15-FINAL-READINESS-VERDICT.md), [lộ trình sửa](_audit/14-REMEDIATION-ROADMAP.md)); trạng thái xử lý từng issue sau đợt đồng bộ ghi ở [PROGRESS.md §2](../../PROGRESS.md#2-in-progress-tasks). Không tính thư mục _audit vào số tài liệu sản phẩm hoặc dùng số dòng lịch sử để ghi đè quy tắc hiện hành.

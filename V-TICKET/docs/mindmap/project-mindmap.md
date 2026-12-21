> Ghi chú: Mindmap tổng quan dự án theo Top-down Approach. Nhập vào XMind: File → Import → Markdown, chọn file này (nếu XMind tạo topic cho đoạn ghi chú này thì xóa topic đó). Mở rộng từ mindmap gốc v-ticket.md của tác giả (không sửa file gốc; mindmap gốc dùng đánh số module cũ). Đồng bộ đặc tả v2 ngày 20/12/2026: 04-requirements/product-specification-v2.md, spec-v2-mapping.md, ADR-014. Nguồn chi tiết: docs/README.md, 01-overview, 17-planning. Mọi chức năng đang ở trạng thái Not Started (Planned); mọi con số quy mô là mục tiêu thiết kế/kiểm thử, chưa đạt, chưa đo.

# V-TICKET 2.0 — Tổng quan dự án

## Product — Sản phẩm
- Tên đề tài
  - V-TICKET – Hệ thống đặt vé và tối ưu chỗ ngồi
  - V-TICKET – Ticket Booking and Seat Optimization System
  - Tên định hướng: Intelligent Ticketing & Adaptive Resource Optimization
- Phiên bản định hướng 2.0, yêu cầu gốc: đặc tả v2 (20 module, 10 role, 6 portal, 30 luồng nghiệp vụ)
- Loại dự án
  - Dự án thực tập / nghiên cứu, một lập trình viên
  - Thanh toán mô phỏng, không cổng thanh toán thật
- Trạng thái hiện tại
  - Phase 0 — tài liệu đã viết, chưa review xong; chưa chạy PoC
  - V-TICKET/Backend và V-TICKET/Frontend đang rỗng
  - 0 chức năng triển khai, 0 API chạy thật, 0 bảng dữ liệu
- Một câu mô tả
  - Bán vé sự kiện có sơ đồ ghế khi hàng chục nghìn người tranh cùng một tập ghế trong vài phút mở bán, kèm tối ưu chỗ ngồi, mô phỏng và phục hồi sự cố
- Lĩnh vực áp dụng
  - Concert, lễ hội; sân vận động, thể thao; rạp chiếu phim; nhà hát
  - Hội nghị, hội thảo; triển lãm; biểu diễn nghệ thuật
  - Sự kiện nội bộ doanh nghiệp; khu vui chơi có phân bổ chỗ ngồi

## Why — Vấn đề
- VĐ-01 Tải đột biến khi mở bán
  - Module: WRM, FAE, LAB
  - Rủi ro mindmap gốc: R07
- VĐ-02 Tranh chấp ghế, nguy cơ bán trùng
  - Module: BKG, PAY
  - Rủi ro mindmap gốc: R02, R03
- VĐ-03 Nhóm không có ghế liền nhau
  - Module: SSA, REC
- VĐ-04 Ghế lẻ làm giảm doanh thu
  - Module: GSO, FRG
  - Giả thuyết, chưa có số liệu công khai
- VĐ-05 Chính sách bán dựa trên cảm tính
  - Module: TWN, PRC
- VĐ-06 Sự cố sát giờ diễn xử lý thủ công
  - Module: RCV
- VĐ-07 Giao dịch dở dang khó truy vết
  - Module: TTM, PAY

## What — Ba trụ cột
### Optimization
- Câu hỏi: xếp k khách của một nhóm vào k ghế liền nhau nào; phân bổ nhiều nhóm sao cho ít ghế lẻ nhất
- MOD-06 SSA Smart Seat Allocation
- MOD-15 GSO Global Seat Optimization
- MOD-17 FRG Predictive Seat Fragmentation
- MOD-18 REC Explainable Seat Recommendation
- Cùng nằm trong Phase 3 — lõi "đặt vé và tối ưu chỗ ngồi"
- Chỉ số: occupancy rate, orphan seat rate, group satisfaction rate, allocation latency
- PoC-04 ghế liền nhau, PoC-05 global allocation — chạy đầu Phase 3
### Simulation
- Câu hỏi: mở bán với giá, sơ đồ, lịch, hành vi người mua này thì lấp đầy và doanh thu ra sao
- MOD-19 TWN Event Digital Twin
- MOD-13 LAB Simulation & Performance Laboratory
- Phase 5 — nghiên cứu chuyên sâu
- Discrete-event simulation, PRNG có seed, kết quả tái lập
- Dữ liệu tách riêng schema sim, lab (INV-012)
- PoC-07 simulator tất định — đầu Phase 5
### Recovery
- Câu hỏi: khu ghế bị đóng sát giờ diễn thì khách bị ảnh hưởng được xếp lại ra sao, ai duyệt, ai được hoàn tiền
- MOD-12 RCV Adaptive Recovery Engine — Phase 4
- MOD-20 TTM Transaction Time Machine — Phase 5
- Không đổi ghế đã xác nhận khi khách chưa chấp nhận (INV-011)
- PoC-06 recovery matching — đầu Phase 4
- Trước Phase 5: dry-run phương án dùng dry-run nội bộ / MOD-15; mô phỏng MOD-19 là tùy chọn từ Phase 5

## What — 7 nhóm chức năng, 20 module (đặc tả v2 §II, §IV)
### A. Quản lý nền tảng và sự kiện
- MOD-01 ACC Account & Identity Management — Phase 1
- MOD-02 EVT Event Management — Phase 1
- MOD-03 MAP Seat Map Engine — Phase 1
### B. Đặt vé và điều phối truy cập
- MOD-04 BKG Real-time Booking Engine — Phase 2
- MOD-05 WRM Virtual Waiting Room — Phase 2
- MOD-06 SSA Smart Seat Allocation — Phase 3
### C. Giá vé và tài chính
- MOD-07 PRC Dynamic Pricing Engine — Phase 4, lát cắt tối thiểu Phase 2
- MOD-08 PAY Wallet & Payment — Phase 2
### D. Vé điện tử và chuyển nhượng
- MOD-09 TKT Ticket Issuance & Check-in — Phase 2
- MOD-10 RSL Ticket Resale Marketplace — Phase 4
### E. AI, phân tích và xử lý sự cố
- MOD-11 AIM AI & Machine Learning — Phase 5
- MOD-12 RCV Adaptive Recovery Engine — Phase 4
### F. Kiểm thử và vận hành
- MOD-13 LAB Simulation & Performance Laboratory — Phase 5
- MOD-14 OPS Infrastructure & DevOps — cơ bản Phase 1, hoàn thiện Phase 5
### G. 6 module đặc trưng của V-TICKET 2.0
- MOD-15 GSO Global Seat Optimization — Phase 3
- MOD-16 FAE Fair Access Engine — Phase 4
- MOD-17 FRG Predictive Seat Fragmentation — Phase 3
- MOD-18 REC Explainable Seat Recommendation — Phase 3
- MOD-19 TWN Event Digital Twin — Phase 5
- MOD-20 TTM Transaction Time Machine — Phase 5
### Đánh số lại so với bản trước
- Mã 3 chữ giữ nguyên nên FEAT-/BR-/UC-… không đổi; chỉ MOD-NN và thư mục đổi
- Ví dụ: GSO MOD-07 → MOD-15, PRC MOD-09 → MOD-07, TTM MOD-18 → MOD-20
- Bảng ánh xạ đầy đủ: 04-requirements/spec-v2-mapping.md §1
### Quy mô đặc tả (đếm từ file 06-modules)
- 466 dòng FEAT, 1 Deprecated hoàn toàn (FEAT-PRC-010)
- Theo phase: Phase 1 — 114, Phase 2 — 112, Phase 3 — 61, Phase 4 — 91, Phase 5 — 87
- Bản trước (lần 1): 275 FEAT
### Top 8 module điểm nhấn — đề xuất, chưa kiểm chứng là độc quyền
- 1 MOD-12 RCV — tự tìm phương án thay thế khi hàng trăm ghế gặp sự cố
- 2 MOD-15 GSO — tối ưu phục vụ nhiều nhóm khách
- 3 MOD-19 TWN — mô phỏng quyết định kinh doanh trước khi mở bán
- 4 MOD-03 MAP — tự xây trình thiết kế sơ đồ ghế tương tác
- 5 MOD-17 FRG — dự báo và hạn chế ghế lẻ
- 6 MOD-20 TTM — tái hiện trạng thái giao dịch trong quá khứ
- 7 MOD-06 SSA — tìm chỗ ngồi theo nhiều ràng buộc
- 8 MOD-16 FAE — điều phối quyền mua công bằng khi quá tải

## What — Chức năng dùng chung
- Notification Center — MOD-14 OPS
- Customer Support — MOD-09 TKT
- Dashboard & Reporting — khung báo cáo MOD-11 AIM
- Approval Workflow — engine chung MOD-01 ACC
- Audit & Activity Log — ghi qua shared kernel audit_logs, tra cứu MOD-20 TTM

## Who — Người dùng và vai trò
### 10 role — R01–R10 ≡ ROLE-01..10
- ROLE-01 GUEST — xem và tìm kiếm sự kiện
- ROLE-02 CUSTOMER — đặt vé, thanh toán, chuyển nhượng, hoàn vé
- ROLE-03 ORGANIZER — tạo, cấu hình, quản lý sự kiện
- ROLE-04 VENUE_MANAGER — địa điểm, sơ đồ, tình trạng ghế
- ROLE-05 STAFF — kiểm vé, hỗ trợ tại sự kiện
- ROLE-06 ACCOUNTANT — đối soát, giao dịch, hoàn tiền
- ROLE-07 OPERATOR — điều phối mở bán, hàng đợi, xử lý sự cố
- ROLE-08 ANALYST — phân tích dữ liệu, dự báo, mô phỏng
- ROLE-09 ADMIN — quản lý và kiểm duyệt hoạt động nền tảng
- ROLE-10 SUPER_ADMIN — cấu hình và quyền toàn hệ thống
### 6 portal — một frontend, routing và phân quyền riêng
- Customer Portal — Guest, Customer — /
- Organizer Portal — Organizer, Venue Manager — /organizer/... (Seat Map Studio, Digital Twin)
- Staff Portal — Staff — /staff/...
- Finance Portal — Accountant — /finance/...
- Operations Center — Operator, Analyst — /ops/...
- Admin Portal — Admin, Super Admin — /admin/...
### Mô hình phân quyền
- Scoped RBAC: Own, Organization, Venue, Assigned, Platform
- Một người dùng nhiều role, nhiều tổ chức
- Permission code dạng resource.action.scope, mã PERM-CODE-NNN
- Phân tách nhiệm vụ SOD-01 đến SOD-07; nghiệp vụ rủi ro cao có thể duyệt hai cấp
### Stakeholder dự án
- SH-01 Nhóm phát triển (thực tập sinh)
- SH-02 Mentor / Reviewer (người giám sát dự án)
- SH-03 AI Coding Agent

## How — Phương pháp
- Autonomy at Work
- Top-down Approach (bộ mindmap này)
- Bottom-up Validation bằng PoC-01 đến PoC-07
- Evidence-based Decision bằng ADR
- Risk-driven Development (RISK-001 đến RISK-026)
- Documentation-driven Development
- Domain-Driven Design: 12 bounded context

## How — Kiến trúc nền tảng
- Modular Monolith — ADR-001 Accepted
- PostgreSQL là nguồn sự thật trạng thái ghế — ADR-002 Accepted
- Canvas 2D cho sơ đồ ghế — ADR-006 Accepted
- Transactional Outbox + domain event log append-only — ADR-007 Proposed
- Redis chờ PoC-01 — ADR-008 Proposed
- Allocation là thư viện thuần — ADR-009 Proposed
- Cô lập dữ liệu mô phỏng — ADR-010 Proposed
- Đồng bộ đặc tả v2 — ADR-014 Accepted
- Tech stack
  - Frontend: React + TypeScript, Canvas 2D, TanStack Query, Zustand, Zod
  - Backend: Node.js + Express + TypeScript, REST + WebSocket (ADR-015)
  - Data: PostgreSQL (`pg`), Redis (chờ PoC)
  - Thuật toán: thư viện allocation TypeScript, Python + OR-Tools để đối chiếu
  - Testing: Jest, Playwright, k6, Testcontainers
  - DevOps: Docker Compose, GitHub Actions

## When — Lộ trình 5 phase + Phase 0 (đặc tả v2 §X)
- Phase 0 Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao — milestone MS-0
  - Bộ tài liệu (đã viết dưới dạng tài liệu), PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50.000 ghế
- Phase 1 Nền tảng quản lý — MS-1 — ACC, EVT, MAP, OPS cơ bản
  - Kết quả mong đợi: ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán
  - Nền tảng dùng chung bắt đầu: domain_events + outbox, audit_logs, idempotency_records, Jest + Testcontainers, health check + log tập trung
- Phase 2 Hoàn thiện hệ thống bán vé — MS-2 — BKG, WRM, PAY, TKT
  - Kết quả mong đợi: khách mua vé và tham dự trọn vẹn
  - Lát cắt tối thiểu: bảng giá tĩnh, snapshot giá, khóa giá, voucher cơ bản (MOD-07); hoàn vé đơn lẻ (MOD-08)
- Phase 3 Tối ưu chỗ ngồi — MS-3 — SSA, GSO, FRG, REC
  - PoC-04, PoC-05 đầu phase; hàm đếm ghế lẻ của FRG dùng trong chấm điểm
- Phase 4 Nghiệp vụ nâng cao — MS-4 — PRC, RSL, RCV, FAE
  - PoC-06 đầu phase
- Phase 5 Nghiên cứu chuyên sâu — MS-5 — AIM, LAB, TWN, TTM, hoàn thiện OPS
  - PoC-07 đầu phase; Weighted Lottery, Hybrid của FAE bật ở phase này
- Thời lượng mỗi phase là ước lượng, xem 17-planning/roadmap.md — tín hiệu RISK-001 và RISK-023 (phạm vi tăng từ 275 lên 466 FEAT cho 1 intern)

## Mục tiêu thiết kế và kiểm thử (chưa đạt, chưa đo)
- TO-01 50.000 ghế mỗi sự kiện
- TO-02 200.000 người truy cập khi mở bán
- TO-03 50.000 người dùng đồng thời
- TO-04 10.000 người cùng đặt một ghế, đúng 1 thành công
- TO-05 Giữ ghế 5 phút (hold.ttl_seconds = 300)
- TO-06 Tối đa 6 vé mỗi đơn (order.max_tickets = 6)
- TO-07 Tái phân bổ 500–5.000 ghế
- TO-08 Hoàn tiền hàng loạt 10.000 giao dịch
- 8 hạng vé mỗi sự kiện
- 15 chương trình khuyến mãi mỗi sự kiện (mục tiêu cấu hình)
- 0% bán trùng ghế — tương ứng INV-001
- Ràng buộc đo: benchmark trên một máy, ghi cấu hình, số lớn hơn chỉ là quy đổi (RISK-007)

## Mục tiêu nghiệp vụ và chỉ số
- BO-01 Bán vé có ghế đánh số end-to-end
- BO-02 Phân phối vé công bằng khi cầu vượt cung
- BO-03 Xếp nhóm ngồi liền nhau và giảm ghế lẻ
- BO-04 Cho ban tổ chức thử chính sách trước khi mở bán
- BO-05 Xử lý sự cố đóng khu ghế có quy trình
- BO-06 Mọi giao dịch tiền và vé truy vết được
- Chỉ số correctness cố định
  - KPI-01 Double-sell count = 0
  - KPI-02 Duplicate payment count = 0
  - KPI-03 Ledger imbalance = 0
  - KPI-12 Simulation reproducibility = 100%
  - KPI-14 Refund batch completeness = 100%, 0 trùng
- Chỉ số tương đối so với baseline
  - KPI-06 Occupancy rate
  - KPI-07 Orphan seat rate
  - KPI-08 Group satisfaction rate
  - KPI-10 Recovery reallocation rate

## Nguyên tắc không thương lượng
- INV-001 Không bán trùng ghế
- INV-003 Sổ cái kép luôn cân
- INV-004 Không ghi trùng thanh toán
- INV-011 Không đổi ghế đã xác nhận khi khách chưa chấp nhận
- INV-012 Dữ liệu mô phỏng không ghi vào schema vận hành
- Người yêu cầu không tự phê duyệt (engine phê duyệt MOD-01)
- Không báo cáo tiến độ sai thực tế: tài liệu xong không đồng nghĩa chức năng xong

## Chuỗi Top-down mẫu
### Chuỗi Booking — giữ ghế
- Product: V-TICKET 2.0
  - Business Domain: Inventory & Booking
    - Module: MOD-04 BKG Real-time Booking Engine — Phase 2
      - Feature: FEAT-BKG-002 Giữ ghế
        - Role: ROLE-02 CUSTOMER
          - Use Case: UC-BKG-001 Chọn và giữ ghế
            - Business Rule: BR-BKG-001 một ghế tối đa một hold hiệu lực hoặc một đơn PAID
            - Business Rule: BR-BKG-002 hold TTL mặc định 300 giây
            - Business Rule: BR-BKG-003 tối đa 6 vé mỗi đơn
              - Technical Solution: conditional UPDATE performance_seats WHERE status = AVAILABLE trong một transaction + partial unique index (ADR-012 Proposed)
                - Test Case: TC-BKG-001 Giữ 1 ghế
                - Test Case: TC-BKG-003 Giữ 7 ghế
                - Test Case: TC-BKG-032 10.000 request cùng ghế (mục tiêu nghiên cứu)
### Chuỗi Recovery — đóng khu vực ghế
- Product: V-TICKET 2.0
  - Business Domain: Recovery
    - Module: MOD-12 RCV Adaptive Recovery Engine — Phase 4
      - Feature: FEAT-RCV-012 Phê duyệt
        - Role: ROLE-07 OPERATOR tạo, ROLE-03 ORGANIZER duyệt
          - Use Case: UC-RCV-005 Phê duyệt phương án
            - Business Rule: BR-RCV-011 phương án phải qua dry-run trước khi trình (Phase 4 dry-run nội bộ)
            - Business Rule: BR-RCV-012 phân tách Operator / Organizer / Accountant (SOD-02)
              - Technical Solution: state machine Recovery Plan DRAFT → SIMULATED → PENDING_APPROVAL → APPROVED, phê duyệt qua approval_requests loại RECOVERY_PLAN
                - Test Case: TC-RCV-025 Trình khi chưa dry-run
                - Test Case: TC-RCV-029 Người tạo plan tự duyệt
                - Test Case: TC-RCV-031 Organizer duyệt dưới ngưỡng

## Hệ thống tài liệu
- 01 Overview — tổng quan, tầm nhìn, vấn đề, mục tiêu, phạm vi, thuật ngữ
- 02 Product Research — thị trường, đối thủ, SWOT, mô hình kinh doanh
- 03 Business Analysis — stakeholder, persona, journey, quy trình, business rules, invariants
- 04 Requirements — đặc tả v2 và bảng ánh xạ, PRD, BRD, SRS, FR, NFR, UC, US, AC, RTM
- 05 Roles & Permissions — 10 role, permission matrix, data ownership
- 06 Modules — đặc tả 20 module
- 07 Workflows — WF-GEN-001..030 (WF01–WF30) + 3 luồng tổng thể
- 08 System Design — kiến trúc, domain model, concurrency, consistency
- 09 Database — mô hình dữ liệu, ERD, ràng buộc, index
- 10 API — quy ước, xác thực, mã lỗi, WebSocket, domain events
- 11 Algorithms — 12 tài liệu thuật toán
- 12 UI/UX — design system, sitemap, screen inventory, 6 portal
- 13 Engineering — tech stack, convention, clean code, SOLID, patterns
- 14 Testing — chiến lược kiểm thử các tầng
- 15 Security — xác thực, phân quyền, dữ liệu, audit
- 16 DevOps — hạ tầng, môi trường, Docker, CI/CD, giám sát, backup
- 17 Planning — roadmap 5 phase + Phase 0, phạm vi theo phase, backlog, milestone, rủi ro, DoD
- 18 Decisions — ADR register
- Mindmap — v-ticket.md (gốc, đánh số cũ) + 5 mindmap Top-down

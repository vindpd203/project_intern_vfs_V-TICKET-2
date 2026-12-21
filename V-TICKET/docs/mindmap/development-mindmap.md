> Ghi chú: Mindmap phát triển (Roadmap → Milestone → PoC → Risk → Open Decision → Definition of Done). Nhập vào XMind: File → Import → Markdown (xóa topic ghi chú này nếu XMind tạo ra). Mở rộng mục "MVP & Roadmap" của mindmap gốc v-ticket.md; từ đặc tả v2 (§X), lộ trình MVP/P1/P2 và 24 phase của bản trước được thay bằng 5 phase + Phase 0. Nguồn: 17-planning, 18-decisions, 04-requirements/spec-v2-mapping.md §2. Đây là kế hoạch, không phải tiến độ; trạng thái thực tế xem PROGRESS.md. Mọi thời lượng/effort là ước lượng cho 1 intern, không phải ngày cam kết.

# V-TICKET 2.0 — Kế hoạch phát triển

## Roadmap — Phase 0 + 5 phase (đặc tả v2 §X)
### Phase 0 Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao — milestone MS-0
- Bộ tài liệu 01–18 + mindmap — đã viết dưới dạng tài liệu, chưa review xong
- PoC-01 concurrency giữ ghế
- PoC-02 idempotency
- PoC-03 render 50.000 ghế
- Exit: ADR-008, ADR-012 thành Accepted hoặc Rejected dựa trên số đo PoC-01
### Phase 1 Nền tảng quản lý — MS-1 — Not Started
- Module: MOD-01 ACC, MOD-02 EVT, MOD-03 MAP, MOD-14 OPS cơ bản — 114 FEAT gắn Phase 1
- Kết quả mong đợi: ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán
- Nền tảng dùng chung bắt đầu từ Phase 1
  - domain_events + outbox
  - audit_logs
  - idempotency_records
  - Khung kiểm thử Jest + Testcontainers
  - Giám sát cơ bản: health check, log tập trung
- Engine phê duyệt chung MOD-01 cần có sớm vì nhiều module sau dùng
- Cấu hình khuyến mãi, voucher ở MOD-02
### Phase 2 Hoàn thiện hệ thống bán vé — MS-2 — Not Started
- Module: MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT — 112 FEAT gắn Phase 2
- Kết quả mong đợi: khách hàng mua vé và tham dự trọn vẹn
- Lát cắt tối thiểu dùng trước phase chính thức
  - Bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold — MOD-07
  - Voucher cơ bản: cấu hình MOD-02 từ Phase 1, áp dụng bằng lát cắt MOD-07
  - Hoàn vé đơn lẻ theo chính sách, chưa có phương án đổi ghế — MOD-08
  - Chính sách chuyển nhượng tối thiểu trong MOD-09 theo interface của MOD-10
- Exit: concurrency test 0 double-sell
### Phase 3 Tối ưu chỗ ngồi — MS-3 — Not Started
- Module: MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC — 61 FEAT gắn Phase 3
- Kết quả mong đợi: hoàn thiện lõi "đặt vé và tối ưu chỗ ngồi"
- PoC-04, PoC-05 chạy đầu phase
- Hàm đếm ghế lẻ của MOD-17 dùng trong chấm điểm SSA/GSO
### Phase 4 Nghiệp vụ nâng cao — MS-4 — Not Started
- Module: MOD-07 PRC, MOD-10 RSL, MOD-12 RCV, MOD-16 FAE — 91 FEAT gắn Phase 4
- Kết quả mong đợi: vận hành nghiệp vụ phức tạp, xử lý tình huống thực tế
- PoC-06 chạy đầu phase
- RCV dùng dry-run nội bộ / dry-run MOD-15 vì MOD-19 chưa có
### Phase 5 Nghiên cứu chuyên sâu — MS-5 — Not Started
- Module: MOD-11 AIM, MOD-13 LAB, MOD-19 TWN, MOD-20 TTM, hoàn thiện MOD-14 OPS — 87 FEAT gắn Phase 5
- Kết quả mong đợi: mô phỏng, dự báo, đo lường, truy vết
- PoC-07 chạy đầu phase
- Bật mô phỏng MOD-19 cho dry-run phục hồi; bật Weighted Lottery, Hybrid của MOD-16
### Quy mô và ước lượng
- 466 dòng FEAT, 1 Deprecated hoàn toàn (FEAT-PRC-010) — đếm từ 06-modules
- Bản trước 275 FEAT — phạm vi tăng là tín hiệu RISK-001, RISK-023
- Effort mỗi phase là ước lượng dựa trên story point của backlog và năng lực giả định, xem 17-planning/roadmap.md

## Milestones — mỗi phase một milestone
- MS-0 Phase 0 — tài liệu review xong, PoC-01/02/03 có báo cáo, ADR-008/012 được quyết định
- MS-1 Phase 1 — tạo sự kiện, sơ đồ ghế, cấu hình mở bán; shared kernel chạy trong CI
- MS-2 Phase 2 — mua vé end-to-end, 0 double-sell, 0 duplicate payment, check-in đúng một lần
- MS-3 Phase 3 — báo cáo orphan seat rate, occupancy, latency so với baseline, tái lập bằng seed
- MS-4 Phase 4 — kịch bản phục hồi end-to-end, định giá động có phê duyệt, bán lại, công bằng truy cập
- MS-5 Phase 5 — mô phỏng tất định, truy vết giao dịch, báo cáo cuối có run id / seed / cấu hình máy
- Milestone chỉ đánh dấu hoàn thành khi đủ exit criteria và có bằng chứng trong PROGRESS.md

## Backlog
- Giữ nguyên TASK-001..086, ánh xạ lại vào Phase 0–5
- Việc mới của đặc tả v2 thêm từ TASK-087 trở đi: engine phê duyệt, Notification Center, Customer Support, khung báo cáo, 6 portal
- Story point là ước lượng, hiệu chỉnh theo velocity thực tế

## Proof of Concept
### PoC-01 Concurrency — Phase 0 — TASK-010
- N request đồng thời giữ cùng ghế
- Conditional UPDATE trong transaction vs Redis lock
- Quyết định ADR-008, ADR-012
- Rủi ro: RISK-002, RISK-009
### PoC-02 Idempotency — Phase 0 — TASK-011
- idempotency_records cho hold, order, payment
- Quyết định ADR-013
- Rủi ro: RISK-003
### PoC-03 Render 50k ghế — Phase 0 — TASK-012
- Canvas 2D, pan/zoom, hit-test, cập nhật theo lô
- Xác nhận ADR-006
- Rủi ro: RISK-008
### PoC-04 Ghế liền nhau — đầu Phase 3 — TASK-013
- Brute force vs sliding window + prefix sum
- Rủi ro: RISK-005
### PoC-05 Global allocation — đầu Phase 3 — TASK-014
- Greedy vs local search vs ILP OR-Tools
- Quyết định ADR-009
- Rủi ro: RISK-005, RISK-019
### PoC-06 Recovery matching — đầu Phase 4 — TASK-015
- Greedy theo nhóm vs Hungarian vs min-cost max-flow
- 500–5.000 ghế bị ảnh hưởng là mục tiêu nghiên cứu
- Rủi ro: RISK-005, RISK-013
### PoC-07 Simulator tất định — đầu Phase 5 — TASK-016
- Discrete-event loop, PRNG có seed
- Quyết định ADR-010
- Rủi ro: RISK-011, RISK-012
### DoD cho PoC
- P1 Câu hỏi và tiêu chí định lượng ghi trước khi chạy
- P2 Mã PoC tách khỏi mã sản phẩm, chạy lại bằng một lệnh
- P3 Báo cáo có dataset, seed, quy mô thực tế, cấu hình máy
- P4 Không ngoại suy khi chưa đạt mục tiêu nghiên cứu
- P5 ADR liên quan được cập nhật
- P6 Rủi ro liên quan được đánh giá lại

## Risks
### High
- RISK-001 Phạm vi quá lớn cho 1 intern — từ R01 mindmap gốc
- RISK-002 Bán trùng ghế — từ R02
- RISK-003 Thanh toán trùng hoặc sát hạn hold — từ R03
- RISK-005 Tối ưu chạy quá thời gian — từ R05
- RISK-007 Benchmark chỉ trên một máy — từ R07
### Medium
- RISK-008 Canvas 2D chậm với 50.000 ghế
- RISK-009 Hot row làm tăng latency
- RISK-010 Expire job dừng, ghế kẹt HELD
- RISK-011 Mô phỏng không tất định
- RISK-012 Dữ liệu mô phỏng lẫn dữ liệu vận hành
- RISK-013 Recovery đổi ghế khi khách chưa đồng ý
- RISK-014 Outbox mất hoặc phát trùng event
- RISK-015 Báo cáo tiến độ sai thực tế
- RISK-016 Một người làm toàn bộ
- RISK-017 Lỗi scope RBAC lộ dữ liệu
- RISK-020 Thiếu dữ liệu thực
- RISK-021 WebSocket fan-out nghẽn trên một máy
### Low
- RISK-018 Vị trí thư viện allocation chưa chốt
- RISK-019 Python + OR-Tools khó tích hợp
- RISK-022 Lệch đồng hồ client/server
### Bổ sung theo đặc tả v2 — mức đánh giá xem risk-management.md
- RISK-023 Phạm vi tăng từ 275 lên 466 FEAT cho 1 intern
- RISK-024 Xung đột phụ thuộc giữa phase: RCV cần dry-run trước khi có MOD-19, chính sách chuyển nhượng MOD-10 cần ở Phase 2, khuyến mãi cần áp dụng trước MOD-07
- RISK-025 Engine phê duyệt chung MOD-01 là điểm phụ thuộc tập trung của 21 loại đối tượng
- RISK-026 Lát cắt tối thiểu dùng trước phase chính thức phải tái cấu trúc khi module đầy đủ ra đời
### Reserved
- RISK-004 — R04 không có trong mindmap gốc
- RISK-006 — R06 không có trong mindmap gốc

## Phạm vi theo phase
### Tiêu chí thành công xuyên phase
- 0 double-sell (mục tiêu 0% bán trùng ghế) — từ Phase 2, hồi quy các phase sau
- 0 duplicate payment — từ Phase 2
- Hold hết TTL được thu hồi, PAYMENT_PENDING không bị thu hồi trong grace period
- Không đơn nào vượt 6 vé hoặc trộn hai suất diễn
- SSA, GSO có báo cáo so với baseline, tái lập bằng seed — Phase 3
- Một kịch bản recovery end-to-end — Phase 4
- Mô phỏng tất định qua 3 lần chạy — Phase 5
- 50.000 ghế render Canvas 2D, đo và báo cáo kèm cấu hình máy
- Mọi FR của phase truy vết tới TC, PROGRESS đúng thực tế
### Nguyên tắc khi thiếu thời gian
- Giữ tiêu chí correctness (0 double-sell, 0 duplicate payment, ledger cân)
- Thu hẹp phase sau trước, không cắt nền tảng dùng chung của Phase 1
- Thứ tự cắt giảm chi tiết: 17-planning/mvp-scope.md

## Open Decisions
### Nghiệp vụ
- DM-OPEN-01 Đảm bảo INV-002 khi thu hồi/phát hành lại vé
- DM-OPEN-02 Thời điểm trả ghế về bán sau hoàn vé: đã chốt A (sau thu hồi vé và chi SUCCEEDED)
- OD-WRM-8, OD-WRM-9 Mang lượt chờ sang đợt sau, giới hạn gọi lại
- Tính lại phương án phục hồi trong giới hạn đã duyệt có cần duyệt lại không (SOD-02)
- Tài khoản Super Admin/Admin đầu tiên — seed migration có audit
### Kiến trúc
- Vị trí thư viện allocation — ADR-009, trước Phase 3
- Redis có dùng không — ADR-008 sau PoC-01
- Cơ chế giữ ghế — ADR-012 sau PoC-01
- Thư viện job queue cho worker — phụ thuộc ADR-008
- UUIDv7 làm khóa chính — chưa có ADR
- Đăng nhập Google thật hay IdP mô phỏng; nguồn GeoIP; proxy Caddy hay Nginx
### Mindmap gốc
- Nội dung D-003, D-004, D-005 (ADR-003..005 Reserved)
- R04, R06 có tồn tại hay không

## Definition of Done
### Nguyên tắc chung
- G1 Chỉ đánh dấu hoàn thành khi có bằng chứng kiểm chứng được
- G2 Hoàn thành tài liệu khác hoàn thành chức năng
- G3 Không vi phạm INV-001..INV-015
- G4 Không mở rộng phạm vi ngoài TASK
- G5 Số liệu hiệu năng kèm cấu hình máy, dataset, seed
- G6 Cập nhật Worklog.md và PROGRESS.md
### Task tài liệu
- D1 Đúng vị trí cấu trúc docs
- D2 Không file rỗng, không TODO
- D3 ID đúng quy ước, định nghĩa một nơi
- D4 Khớp domain-model và role-overview
- D5 Link nội bộ hợp lệ, Mermaid hiển thị được
- D6 Nội dung cụ thể cho V-TICKET
- D7 Đồng bộ file liên quan
- D8 API, màn hình, test case vẫn ghi Planned
### Feature
- F1 Đúng phạm vi
- F2 Đúng phân quyền, có TC Allow và Deny
- F3 Đúng business rule và invariant
- F4 Đạt acceptance criteria
- F5 Unit + integration pass, concurrency test cho hold/đơn/thanh toán
- F6 API đúng quy ước
- F7 Domain event qua outbox, audit hành động nhạy cảm
- F8 UI đủ trạng thái
- F9 Tài liệu đồng bộ
- F10 Code review, không lỗi lint/typecheck
- F11 Không báo cáo sai
### Milestone / release
- R1 Mọi exit criteria đạt có bằng chứng
- R2 Mọi TASK Must hoàn thành
- R3 CI xanh, migration chạy từ database rỗng
- R4 Hồi quy 0 double-sell, 0 duplicate payment từ MS-2
- R5 Môi trường demo dựng lại được
- R6 Risk register và ADR cập nhật
- R7 README, PROGRESS, Worklog, AGENTS đồng bộ

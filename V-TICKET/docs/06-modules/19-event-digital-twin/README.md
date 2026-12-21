# MOD-19 — Event Digital Twin (TWN)

> Mô hình số mô phỏng hoạt động của một sự kiện (đặc tả v2 §M19): Ban tổ chức tạo bản sao số của sự kiện/suất diễn để thử
> quyết định — mở bán, giá, sức chứa, sơ đồ, giữ ghế, giới hạn vé, hàng đợi, chiến lược tối ưu ghế, sự cố và hoàn tiền — bằng mô phỏng
> tất định **trên dữ liệu tách biệt** (schema `sim`), so sánh và nhận đề xuất, rồi chuyển cấu hình đã được phê duyệt sang sự kiện thật.
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có code, chưa có bảng, chưa có API chạy thật.

## 1. Thông tin chung

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-19 |
| Mã | `TWN` |
| Tên EN | Event Digital Twin |
| Tên VN | Mô hình số mô phỏng hoạt động của một sự kiện (bản sao số sự kiện) |
| Nhóm | G. Module đặc trưng (⭐ xếp hạng 3 trong 8 module điểm nhấn của đặc tả v2 §XI) |
| Đặc tả v2 | [product-specification-v2.md — M19](../../04-requirements/product-specification-v2.md), mục 19.1–19.4; ánh xạ: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role (theo đặc tả) | Organizer, Venue Manager, Analyst, Operator, Admin (chỉ đọc/hỗ trợ); thêm Super Admin (chỉ đọc) và Accountant (chỉ doanh thu – chi phí) theo [roles-permissions.md](roles-permissions.md) |
| Portal | Organizer Portal `/organizer/twin/...`; Operations Center `/ops/simulation/...` (route cũ `/simulation` đã bỏ) |
| Bounded Context | Simulation ([domain-model §1](../../08-system-design/domain-model.md)) |
| Phase | **Phase 5 – Nghiên cứu chuyên sâu** (đặc tả v2 §X). Mindmap gốc (đánh số cũ) xếp M16 Event Digital Twin là "MVP lõi"; đặc tả v2 dời ra sau các phase bán vé và tối ưu ghế |
| Trụ cột | Simulation (một trong ba trụ cột: Optimization – Simulation – Recovery) |
| Dữ liệu sở hữu | `sim.scenarios`, `sim.runs`, `sim.run_events`; mới vòng spec v2: `sim.decision_analyses`, `sim.config_promotions` (schema riêng — INV-012, [ADR-010](../../18-decisions/ADR-010-simulation-data-isolation.md)) |
| Trạng thái run | Theo [domain-model §3.13](../../08-system-design/domain-model.md): `CREATED → RUNNING ↔ PAUSED → COMPLETED`; `CREATED/RUNNING/PAUSED → CANCELLED`; `RUNNING/PAUSED → FAILED`. Trạng thái nội bộ: scenario, yêu cầu chuyển cấu hình ([state-machine.md](state-machine.md)) |
| PoC liên quan | PoC-07 simulator tất định |
| Thuật toán | [algorithms.md](algorithms.md) · [11-algorithms/simulation.md](../../11-algorithms/simulation.md) |

## 2. Mô tả, mục tiêu nghiệp vụ và vấn đề

| Nội dung | Chi tiết |
|---|---|
| Vấn đề | Chính sách bán vé (giá, lịch mở bán, giới hạn vé, phân phối) được quyết định theo cảm tính; sự cố sát giờ diễn được xử lý thủ công, không thử trước được; không có cách tái lập một tình huống để so sánh |
| Mục tiêu | Cho Organizer/Analyst/Operator chạy thử "điều gì xảy ra nếu…" trên mô hình của suất diễn: lấp đầy, ghế lẻ, doanh thu, thời gian chờ, tác động sự cố — với kết quả **tái lập được bằng random seed** |
| Giá trị | Quyết định chính sách dựa trên dữ liệu mô phỏng; dry-run phương án phục hồi (MOD-12) trước khi duyệt; đánh giá chính sách phân phối (MOD-16) và giá (MOD-07) mà không ảnh hưởng khách thật |
| Đối tượng | Organizer (ROLE-03), Venue Manager (ROLE-04, giới hạn ở đánh giá sơ đồ/sức chứa), Analyst (ROLE-08), Operator (ROLE-07), Admin (ROLE-09, chỉ đọc) theo đặc tả; Super Admin (ROLE-10) chỉ đọc; Accountant (ROLE-06) chỉ đọc doanh thu – chi phí mô phỏng |
| Khác biệt với MOD-13 LAB | Theo đặc tả v2: "M13 tập trung kiểm thử khả năng chịu tải và độ ổn định kỹ thuật. M19 tập trung mô phỏng kết quả kinh doanh và quyết định vận hành". TWN mô phỏng **nghiệp vụ** trong một mô hình sự kiện rời rạc (không tạo tải lên hệ thống thật, sự cố hạ tầng chỉ là suy giảm có tham số). LAB đo **hiệu năng kỹ thuật** bằng tải thật (k6) và gây lỗi hạ tầng thật trong môi trường test (WF28). Xem [MOD-13](../13-performance-laboratory/README.md) |

## 3. Chức năng chính

| FEAT | Chức năng | Đặc tả v2 | Phase |
|---|---|---|---|
| FEAT-TWN-001 | Tạo kịch bản mô phỏng — Digital Twin Builder (sao chép cấu hình sự kiện, sơ đồ ghế, giá, cấu hình mở bán) | 19.1 | Phase 5 |
| FEAT-TWN-002 | Cấu hình hành vi mua vé, nhu cầu theo nhóm, tỷ lệ bỏ hàng đợi, tỷ lệ thanh toán thành công | 19.1 | Phase 5 |
| FEAT-TWN-003 | Mô phỏng mở bán | 19.2 | Phase 5 |
| FEAT-TWN-004 | Mô phỏng hàng đợi và chính sách hàng đợi | 19.2 | Phase 5 |
| FEAT-TWN-005 | Mô phỏng doanh thu | 19.3 | Phase 5 |
| FEAT-TWN-006 | Mô phỏng thay đổi giá | 19.2 | Phase 5 |
| FEAT-TWN-007 | Mô phỏng sự cố và hoàn tiền (gồm đóng khu vực, dry-run phương án phục hồi) | 19.2 | Phase 5 |
| FEAT-TWN-008 | Mô phỏng thay đổi sơ đồ | 19.2 | Phase 5 |
| FEAT-TWN-009 | Điều chỉnh tốc độ mô phỏng | (kỹ thuật) | Phase 5 |
| FEAT-TWN-010 | Pause/Resume | (kỹ thuật) | Phase 5 |
| FEAT-TWN-011 | Random Seed | (kỹ thuật, PoC-07) | Phase 5 |
| FEAT-TWN-012 | So sánh kịch bản | 19.3, 19.4 | Phase 5 |
| FEAT-TWN-013 | What-if Analysis (thay đổi thời gian giữ ghế, giới hạn vé…) | 19.2, 19.3 | Phase 5 |
| FEAT-TWN-014 | Xuất báo cáo | 19.4 | Phase 5 |
| FEAT-TWN-015 | Tập khách hàng giả lập | 19.1 | Phase 5 |
| FEAT-TWN-016 | Mô phỏng thay đổi sức chứa (tăng/giảm) | 19.2 | Phase 5 |
| FEAT-TWN-017 | Mô phỏng chiến lược tối ưu ghế | 19.2 | Phase 5 |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | 19.4 | Phase 5 |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | 19.4 | Phase 5 |
| FEAT-TWN-020 | Đề xuất cấu hình phù hợp | 19.4 | Phase 5 |
| FEAT-TWN-021 | Lịch sử mô phỏng | 19.4 | Phase 5 |
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | 19.4 | Phase 5 |

Chi tiết: [features.md](features.md).

## 4. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Discrete-event simulation (DES) với PRNG có seed, kết quả tất định | Tạo tải thật lên API/DB (thuộc MOD-13 LAB) |
| Tập khách giả lập; agent mua lẻ / đi nhóm / VIP; nhạy cảm giá, nhạy cảm vị trí; nhu cầu theo nhóm; bỏ hàng đợi, bỏ giỏ; thanh toán lỗi | Dự báo bằng ML (MOD-11 có thể cung cấp phân phối tổng hợp làm tham số đầu vào) |
| Gọi **cùng thư viện allocation** (ADR-009) và cùng chính sách như vận hành thật | Thay đổi dữ liệu vận hành: giá, sơ đồ, hold, đơn, vé, chính sách |
| Mô phỏng sự cố: đóng khu vực ghế; Redis down, DB quá tải, worker dừng, WebSocket mất kết nối (dạng suy giảm có tham số) | Gây lỗi hạ tầng thật (thuộc failure simulation của MOD-13) |
| Dry-run phương án phục hồi cho MOD-12; mô phỏng chính sách cho MOD-16 | Phê duyệt/thực thi phương án phục hồi (MOD-12) |
| So sánh run, what-if, chạy lặp đánh giá rủi ro, chi phí – lợi ích, tác động khách, đề xuất cấu hình, lịch sử, xuất báo cáo | Gửi thông báo cho khách thật (thông báo cho người dùng nội bộ đi qua Notification Center MOD-14) |
| Thay đổi sức chứa, chiến lược tối ưu ghế, hủy/hoãn và hoàn tiền — trong mô hình | Tạo hoàn tiền/giao dịch thật; tự ghi cấu hình vào sự kiện thật |
| Yêu cầu chuyển cấu hình đã phê duyệt (giờ giữ ghế, giới hạn vé, giá, hàng đợi, chiến lược ghế) qua engine phê duyệt MOD-01 | Phê duyệt (MOD-01) và áp dụng cấu hình (module đích); chuyển thay đổi sơ đồ/sức chứa (làm ở MOD-03/MOD-04) |

## 5. Input / Output

| Input | Nguồn |
|---|---|
| Seat map version (bất biến, INV-008), ảnh chụp trạng thái `performance_seats` (8 trạng thái) | MOD-03 MAP, MOD-04 BKG (đọc, chỉ-đọc) |
| Cấu hình sự kiện, trạng thái sự kiện/suất diễn, chương trình khuyến mãi | MOD-02 EVT |
| Event policy (hold TTL 300 s, tối đa 6 vé/đơn…), ticket tiers, sales phases | MOD-02 EVT |
| Bảng giá, quy tắc giá | MOD-07 PRC |
| Cấu hình hàng đợi, access policy | MOD-05 WRM, MOD-16 FAE |
| Phương án phục hồi `DRAFT` cần dry-run | MOD-12 RCV |
| Tham số hành vi, tập khách, seed, tốc độ, mô hình chi phí, trọng số | Người dùng (Organizer Portal / Operations Center) |
| Kết quả phê duyệt yêu cầu chuyển cấu hình | MOD-01 ACC (`identity.approval.*`) |

| Output | Đích |
|---|---|
| KPI: vé bán, lấp đầy (occupancy), số và tỷ lệ ghế lẻ, doanh thu (VND), chuyển đổi, thời gian chờ trung bình/p95, tỷ lệ bỏ, số khách bị ảnh hưởng, hoàn tiền ước tính | Organizer Portal, Operations Center, báo cáo |
| Phân tích quyết định (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Organizer Portal, Operations Center, Finance Portal (chỉ đọc) |
| `twin.config.promotion_requested` (yêu cầu chuyển cấu hình) | MOD-02, MOD-07, MOD-05/16, MOD-15/06 (module đích), MOD-14 (thông báo), MOD-20 (timeline) |
| Event log mô phỏng (`sim.run_events`) và `result_hash` để kiểm chứng tái lập | Người dùng, MOD-13 (kiểm thử PoC-07) |
| Domain event `simulation.run.completed` | MOD-12 (chuyển plan `DRAFT → SIMULATED`), MOD-16, MOD-14 (thông báo) |

## 6. Dependencies (tóm tắt)

Upstream: MOD-01 ACC (xác thực, scope, engine phê duyệt), MOD-02 EVT, MOD-03 MAP, MOD-04 BKG (snapshot chỉ-đọc), MOD-06 SSA / MOD-15 GSO / MOD-17 FRG (thư viện thuần), MOD-05 WRM, MOD-16 FAE, MOD-07 PRC, MOD-11 AIM (tùy chọn), MOD-14 OPS (job worker). Downstream: MOD-12 RCV, MOD-16 FAE, MOD-13 LAB, module đích của chuyển cấu hình (MOD-02, 07, 05, 16, 15, 06), MOD-14 OPS (Notification), MOD-20 TTM. Luồng liên module chính: WF27 (WF-GEN-027). Chi tiết: [dependencies.md](dependencies.md).

## 7. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | 22 feature (FEAT-TWN-001..022) đầy đủ template + bảng ánh xạ đặc tả v2 (33 mục) |
| [roles-permissions.md](roles-permissions.md) | Ma trận quyền 10 role, PERM-TWN-001..015 (15), điều kiện TWN-C1..C6 |
| [business-rules.md](business-rules.md) | BR-TWN-001..036 (36) |
| [use-cases.md](use-cases.md) | UC-TWN-001..010 (10) |
| [user-stories.md](user-stories.md) | US-TWN-001..026 (26) |
| [workflows.md](workflows.md) | WF-TWN-001..007 (7); liên kết WF05, WF21, WF22, WF23, WF27, WF28, WF30 |
| [state-machine.md](state-machine.md) | Simulation Run (chuẩn §3.13), Scenario, Config Promotion (nội bộ module); ánh xạ 8 trạng thái ghế trong mô hình |
| [data-model.md](data-model.md) | `sim.scenarios`, `sim.runs`, `sim.run_events`, `sim.decision_analyses`, `sim.config_promotions` |
| [api-specification.md](api-specification.md) | API-TWN-001..034 (34), WebSocket, domain events, mã lỗi |
| [ui-ux.md](ui-ux.md) | SCR-TWN-001..012 (12) trên Organizer Portal `/organizer/twin/...` và Operations Center `/ops/simulation/...` |
| [validations.md](validations.md) | Ràng buộc trường dữ liệu |
| [edge-cases.md](edge-cases.md) | EC-TWN-001..022 (22) |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | TC-TWN-001..093 (93, dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-TWN-001..046 (46) |
| [technical-design.md](technical-design.md) | Kiến trúc engine DES, worker, tái lập |
| [algorithms.md](algorithms.md) | DES, PRNG, mô hình hành vi, sự cố, tập khách, sức chứa, chiến lược ghế, hoàn tiền, chạy lặp, chi phí – lợi ích và đề xuất |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch đo PoC-07 và quy mô |

Không bỏ qua file nào: module là module thuật toán nên có đủ 17 file chuẩn + 3 file thuật toán.

## 8. Liên kết

- Luồng liên module: WF27 (WF-GEN-027) [wf27-sales-strategy-simulation.md](../../07-workflows/wf27-sales-strategy-simulation.md); xem thêm [workflows.md](workflows.md)
- Giao diện: [organizer-portal.md](../../12-ui-ux/organizer-portal.md), [operations-center.md](../../12-ui-ux/operations-center.md), [simulation-studio.md](../../12-ui-ux/simulation-studio.md)
- Ánh xạ đặc tả: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md), [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)
- Quyết định: [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md), [ADR-010](../../18-decisions/ADR-010-simulation-data-isolation.md)
- Mục tiêu quy mô (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán…) là **mục tiêu nghiên cứu**, chưa đạt được — xem [benchmark-plan.md](benchmark-plan.md). Bảng ví dụ A/B/C của đặc tả 19.3 là kết quả **giả định**, không phải số đo.

### Nghiệm thu lát cắt đầu tiên

Dùng TC-TWN-001/002, thử sao chép suất khác tổ chức và cấu hình tỷ lệ sai trước khi chạy. Lưu seed, snapshot và version. So hai lần chạy trên cùng đầu vào, đối chiếu số vé và tổng tiền mô phỏng, không phát event vận hành.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

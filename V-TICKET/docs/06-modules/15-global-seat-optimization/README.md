# MOD-15 — Global Seat Optimization (GSO)

> **Tối ưu chỗ ngồi toàn cục** — xem xét tác động của việc phân bổ ghế đối với **nhiều khách hàng và toàn bộ kho ghế**:
> phân bổ nhiều nhóm cùng lúc trong một lô (batch), tối đa khách được phục vụ và nhóm ngồi cạnh nhau, giảm ghế lẻ,
> cân bằng lấp đầy giữa khu, tối ưu doanh thu theo chính sách — không bao giờ di chuyển ghế đã bán hoặc đang giữ hợp lệ.
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có code, chưa có database, chưa có benchmark.

## 1. Thông tin module

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-15 (bản trước: MOD-07 — [spec-v2-mapping.md §1](../../04-requirements/spec-v2-mapping.md)) |
| Mã | GSO |
| Tên tiếng Anh | Global Seat Optimization |
| Tên tiếng Việt | Tối ưu chỗ ngồi toàn cục |
| Nhóm | G. Module đặc trưng (⭐ điểm nhấn thứ 2 theo đặc tả v2 mục XI — là đề xuất, chưa kiểm chứng) |
| Đặc tả v2 | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục "M15. Global Seat Optimization"; ánh xạ từng gạch đầu dòng: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Bounded context | Allocation (thư viện thuần) — xem [domain-model.md](../../08-system-design/domain-model.md) §1 |
| Trụ cột | Optimization |
| Phase | **Phase 3 — Tối ưu chỗ ngồi** ([docs/README.md §4](../../README.md)). Nguồn batch `LOTTERY` phụ thuộc MOD-16 FAE nên thuộc Phase 4 |
| Role (đặc tả v2) | Organizer, Operator, Analyst; Customer là người hưởng lợi qua Customer Portal |
| PoC liên quan | PoC-05 global allocation (dùng PoC-04 của MOD-06 làm bộ sinh ứng viên) |
| Rủi ro chính | R05 tối ưu quá thời gian, R07 benchmark trên một máy, R02 bán trùng ghế (gián tiếp qua commit) |
| Implementation Status | ⬜ Not Started (Planned) |

## 2. Mô tả

MOD-06 SSA giải bài toán **một nhóm**: tìm k ghế liền nhau tốt nhất. Khi nhiều nhóm cạnh tranh cùng một vùng ghế
(mở bán "chỗ tốt nhất", kết quả bốc thăm), xếp tham lam từng nhóm theo thứ tự đến tạo ra **ghế lẻ** (orphan seat),
**tách nhóm** về sau và lãng phí doanh thu. GSO gom các yêu cầu trong một **cửa sổ thời gian** thành một
`allocation_batch`, sinh ứng viên cho từng nhóm bằng thư viện SSA, rồi giải bài toán **set packing đa mục tiêu** để chọn
tổ hợp khối ghế tốt nhất cho cả lô — có **timeout và fallback greedy** để luôn trả kết quả kịp thời.

GSO là **thư viện thuần** (ADR-009, Proposed — [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md)) cộng một
lớp điều phối batch mỏng: thuật toán không ghi trạng thái ghế. Kết quả được giữ chỗ qua MOD-04 bằng hold loại
`ALLOCATION`; MOD-04 kiểm tra lại từng ghế khi commit (PostgreSQL là nguồn sự thật — ADR-002).

Theo đặc tả v2, MOD-06 tìm ghế phù hợp cho **một** khách; MOD-15 nhìn **toàn bộ** kho ghế và nhu cầu: phân tích ghế trống,
cấu trúc dãy và nhu cầu theo cỡ nhóm, cho Organizer cấu hình trọng số mục tiêu, chạy thử chiến lược trên kho ghế hiện tại
trước khi áp dụng, so sánh chiến lược (DP, bipartite matching, min-cost max-flow, IP, CP, đa mục tiêu, heuristic) và đánh giá
kết quả so với phân bổ lần lượt. Ví dụ đặc tả: hàng A còn 6 ghế, hàng B còn 4; nhóm 4 và nhóm 6 — phân bổ lần lượt phục vụ 4
khách, tối ưu toàn cục phục vụ 10 ([algorithms.md §11](algorithms.md)). Ràng buộc: chỉ ghế `AVAILABLE` là ứng viên, ghế
`SOLD`/`HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD` không bao giờ bị di chuyển (BR-GSO-033).

## 3. Mục tiêu nghiệp vụ và giá trị

| Mục tiêu | Giá trị | Chỉ số đo (định nghĩa tại [algorithms.md](algorithms.md) §8) |
|---|---|---|
| Tăng tỷ lệ lấp đầy khi bán theo lô | Doanh thu ban tổ chức tăng, ít ghế trống "chết" | Occupancy rate |
| Giảm ghế lẻ | Ghế lẻ khó bán → mất doanh thu | Orphan seat rate |
| Giữ nhóm ngồi cạnh nhau | Trải nghiệm khách đi nhóm (persona khách đi nhóm trong mindmap) | Group satisfaction rate, split rate |
| Tôn trọng ngân sách và hạng vé | Không "ép" khách mua đắt hơn | Budget violation = 0 (ràng buộc cứng) |
| Công bằng theo thứ tự ưu tiên | Người đến trước / trúng thăm trước không bị thiệt | Priority inversion count |
| Kết quả kịp thời | Khách không chờ quá lâu khi mở bán | Allocation latency p95 |
| So sánh chiến lược tái lập được | Ra quyết định dựa trên bằng chứng (ADR) | Optimality gap so với ILP, tập Pareto |
| Phục vụ nhiều khách và nhóm ngồi cạnh nhau nhất | Ví dụ đặc tả: 10 thay vì 4 khách | Customers served, groups seated together, uplift so với GREEDY |
| Cân bằng lấp đầy giữa khu | Tránh khu trước kín, khu sau trống | Balance score |
| Thấy trước trước khi áp dụng | Không giữ ghế nào khi chạy thử | Báo cáo chạy thử so với baseline |

Mục tiêu quy mô (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời) là **mục tiêu nghiên cứu/benchmark**, **chưa đạt được**.

## 4. Đối tượng sử dụng

| Role | Vai trò trong module |
|---|---|
| ROLE-03 Organizer | Phân tích kho ghế/nhu cầu, quản lý hồ sơ trọng số, chạy thử và áp dụng, tạo/cấu hình/mở/đóng batch, duyệt commit (MANUAL_APPROVAL), xem đánh giá |
| ROLE-07 Operator | Giám sát batch, đóng sớm/hủy khẩn cấp, ép fallback, phân tích, chạy thử, so sánh chiến lược, đánh giá |
| ROLE-08 Analyst | Phân tích (dữ liệu tổng hợp), chạy thử và so sánh chiến lược trên dữ liệu ẩn danh, đánh giá |
| ROLE-02 Customer | Người hưởng lợi: gửi yêu cầu "chỗ tốt nhất", xem kết quả, chấp nhận (thanh toán) hoặc từ chối |
| ROLE-06 Accountant | Đọc chỉ số doanh thu tổng hợp (qua báo cáo Finance Portal) |
| ROLE-09 Admin, ROLE-10 Super Admin | Đọc batch/đánh giá; Super Admin cấu hình giới hạn solver nền tảng. **Không** gán ghế/sửa kết quả |

Ma trận đầy đủ: [roles-permissions.md](roles-permissions.md).

## 5. Chức năng chính

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-GSO-001 | Gom yêu cầu phân bổ | Phase 3 (nguồn LOTTERY: Phase 4) |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 |
| FEAT-GSO-006 | Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | Phase 3 |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 |
| FEAT-GSO-008 | Đảm bảo ngân sách | Phase 3 |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Phase 3 (PoC-05) |
| FEAT-GSO-011 | Timeout và Fallback | Phase 3 |
| FEAT-GSO-012 | Commit kết quả (hold `ALLOCATION`) | Phase 3 |
| FEAT-GSO-013 | Khách xem/xác nhận kết quả phân bổ | Phase 3 |
| FEAT-GSO-014 | Phân tích kho ghế trống và cấu trúc dãy | Phase 3 |
| FEAT-GSO-015 | Phân tích nhu cầu theo nhóm | Phase 3 |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 |
| FEAT-GSO-017 | Hồ sơ trọng số mục tiêu | Phase 3 |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Phase 3 |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 |

Chi tiết và ánh xạ đặc tả v2: [features.md](features.md).

## 6. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Batch loại `BEST_AVAILABLE`, `DRY_RUN` (Phase 3), `LOTTERY` (Phase 4, nhận từ MOD-16) | Chọn ghế cho **một** nhóm (MOD-06 SSA) |
| Phân tích kho ghế, cấu trúc dãy, nhu cầu theo nhóm (chỉ đọc) | Định nghĩa segment/ghế lẻ và dự báo phân mảnh (MOD-17 FRG — GSO dùng lại hàm) |
| Hồ sơ trọng số, cân bằng khu, chạy thử trên kho ghế hiện tại, đánh giá kết quả | Mô phỏng kịch bản bán vé đầy đủ (MOD-19 TWN, WF27 — gọi thư viện GSO) |
| Bộ giải đa nhóm dùng lại cho tái phân bổ (thư viện) | Sự cố, phương án, offer tái phân bổ (MOD-12 RCV, WF21, WF22) |
| | Di chuyển ghế đã bán/đang giữ để tối ưu (bị cấm — BR-GSO-033) |
| | Gửi thông báo (Notification Center MOD-14), báo cáo định kỳ (MOD-11), tra cứu nhật ký (MOD-20) |
| Sinh ứng viên qua thư viện SSA, tối ưu đa nhóm, validator ràng buộc cứng | Ghi trạng thái ghế (MOD-04 BKG sở hữu `performance_seats`, `seat_holds`) |
| Greedy, largest-first, local search (live); DP + matching, MCMF, ILP, CP, Pareto (offline/dry-run); fallback | Định giá, thay đổi giá, khuyến mãi (MOD-07 PRC, MOD-02) |
| Commit kết quả bằng hold `ALLOCATION` qua MOD-04 | Thanh toán (MOD-08), phát hành vé (MOD-09) |
| Chỉ số: latency, occupancy, khách phục vụ, nhóm ngồi cạnh nhau, orphan, satisfaction, balance, revenue, inversion | Tổ chức bốc thăm/hàng đợi (MOD-16, MOD-05) |
| So sánh chiến lược tái lập (seed) | Giải thích gợi ý cho khách (MOD-18 REC) |

## 7. Input / Output

| Loại | Nội dung |
|---|---|
| Input | Yêu cầu nhóm (số vé 1–6, hạng vé, ngân sách, sở thích, số ghế tiếp cận, cho phép tách), snapshot ghế `AVAILABLE` của suất diễn (8 trạng thái ghế chỉ để phân tích), giá theo ghế theo chính sách giá, sơ đồ (phiên bản `PUBLISHED`, section/khu), cấu hình batch hoặc hồ sơ trọng số (7 trọng số, khu, mục tiêu khu, chiến lược, timeout, M), thứ tự ưu tiên (thời điểm gửi hoặc rank bốc thăm), phân bố nhu cầu (chạy thử) |
| Output | Lời giải: mỗi nhóm → một khối ghế (hoặc `UNASSIGNED` + lý do); chỉ số lô; run log từng chiến lược; hold `ALLOCATION` cho nhóm được gán; báo cáo phân tích, so sánh chiến lược, đánh giá; event `allocation.batch.completed`, `allocation.batch.finalized`, `allocation.item.resolved` |

## 8. Dependencies (tóm tắt)

Upstream: MOD-02 EVT (performance, ticket tier, policy), MOD-03 MAP (sơ đồ, section), MOD-04 BKG (snapshot/đếm ghế, tạo hold), MOD-06 SSA (sinh/chấm điểm ứng viên), MOD-17 FRG (segment, ghế lẻ), MOD-05 WRM (admission token), MOD-07 PRC (giá theo chính sách), MOD-16 FAE (Phase 4).
Downstream: MOD-04 BKG (hold/order), MOD-12 RCV (thư viện cho WF21/WF22), MOD-19 TWN (WF27), MOD-13 LAB (dry-run, benchmark), MOD-14 Notification Center, MOD-11 Reporting, MOD-18 REC (dùng chung hàm điểm).
Luồng đầu–cuối: WF10, WF21, WF22, WF27 ([workflows.md](workflows.md#liên-kết-luồng-đầucuối)). Chi tiết: [dependencies.md](dependencies.md).

## 9. Danh sách file

Số lượng đếm từ các file của module (sau đồng bộ đặc tả v2 ngày 20/12/2026).

| File | Nội dung |
|---|---|
| [features.md](features.md) | 19 feature (FEAT-GSO-001..019), ánh xạ 22 gạch đầu dòng đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-GSO-001..019 |
| [business-rules.md](business-rules.md) | BR-GSO-001..039 có phân loại |
| [use-cases.md](use-cases.md) | UC-GSO-001..015 |
| [user-stories.md](user-stories.md) | US-GSO-001..028 |
| [workflows.md](workflows.md) | WF-GSO-001..010, liên kết WF10/WF21/WF22/WF27 |
| [state-machine.md](state-machine.md) | Vòng đời `allocation_batch`, `allocation_batch_item`, hồ sơ trọng số |
| [data-model.md](data-model.md) | `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits`, `allocation_objective_profiles` |
| [api-specification.md](api-specification.md) | API-GSO-001..027, WebSocket, domain events |
| [ui-ux.md](ui-ux.md) | SCR-GSO-001..012 theo 4 portal |
| [validations.md](validations.md) | Validation theo tầng |
| [edge-cases.md](edge-cases.md) | EC-GSO-001..027 |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | TC-GSO-001..085 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-GSO-001..048 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật (đề xuất) |
| [algorithms.md](algorithms.md) | Mô hình toán, greedy, local search, ILP, ví dụ đặc tả (§11), DP, matching, MCMF, CP, Pareto (§12) |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ, gồm chiến lược mới |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch PoC-05 và benchmark (chưa có kết quả) |

Không bỏ qua file nào. `state-machine.md` mô tả vòng đời **thực thể batch/batch item/hồ sơ** (thuật toán là hàm thuần không có trạng thái).

## 10. Quyết định còn mở

| # | Quyết định | Đề xuất hiện tại |
|---|---|---|
| OD-GSO-1 | TTL hold `ALLOCATION` (`gso.allocation_hold_ttl_seconds`) | 900 giây (dài hơn hold CUSTOMER 300 giây vì khách không chủ động chọn ghế, cần thời gian xem kết quả) |
| OD-GSO-2 | Vị trí thư viện allocation (`packages/allocation` theo mindmap vs trong `V-TICKET/Backend`) | Chờ quyết định chung với MOD-06 |
| OD-GSO-3 | Chạy solver trong process Express hay worker riêng (worker_threads/job queue) | Worker riêng qua job queue của MOD-14 để không chặn event loop |
| OD-GSO-4 | ILP/CP-SAT có chạy online (live batch nhỏ) hay chỉ offline đối chiếu | Chỉ offline/dry-run ở Phase 3 (BR-GSO-039) |
| OD-GSO-5 | Bốn bảng `allocation_batch*`, `allocation_solver_limits` đã có trong [domain-model.md](../../08-system-design/domain-model.md); bảng mới `allocation_objective_profiles` và các cột mới (`objective_profile_id`, `profile_version`, `source_kind`, `source_dry_run_id`, `expires_at`, `evaluation`) chưa có | Bổ sung vào domain model, ERD, data dictionary |
| OD-GSO-6 | Commit mode mặc định cho `BEST_AVAILABLE` | `AUTO` (khách đang chờ); `LOTTERY` bắt buộc `MANUAL_APPROVAL` |
| OD-GSO-7 | Đưa `DP_SEGMENT_MATCHING` / `MCMF_ZONE_BALANCE` vào nhóm chiến lược live | Chờ PoC-05 (Q7) và ADR |
| OD-GSO-8 | Interface mới phía MOD-04: `countSeatsByStatus`, `orderQuantityHistogram` (phân tích) | Đề xuất với MOD-04; đến khi có, phân tích chỉ dùng snapshot AVAILABLE + item đang chờ |
| OD-GSO-9 | Payload `venue.seat_map_version.change_requested` có danh sách performance bị ảnh hưởng không | Nếu không, GSO tra performance theo `seat_map_version_id` |

## 11. Tài liệu liên quan

- Thuật toán dùng chung: [global-optimization.md](../../11-algorithms/global-optimization.md), [fairness.md](../../11-algorithms/fairness.md), [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md), [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md)
- Hàm chấm điểm nhóm: [MOD-06 algorithms.md](../06-smart-seat-allocation/algorithms.md)
- Luồng đầu–cuối: [WF10](../../07-workflows/wf10-global-seat-optimization.md), [WF21](../../07-workflows/wf21-seat-map-change-after-sale.md), [WF22](../../07-workflows/wf22-bulk-reallocation.md), [WF27](../../07-workflows/wf27-sales-strategy-simulation.md)
- Đặc tả và quyết định: [product-specification-v2.md](../../04-requirements/product-specification-v2.md), [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md), [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)
- Quy ước chung: [docs/README.md](../../README.md), [business-invariants.md](../../03-business-analysis/business-invariants.md), [role-overview.md](../../05-roles-permissions/role-overview.md)

## Trình tự kiểm chứng

Giữ cùng snapshot và tập ứng viên khi so greedy với local search. Loại nghiệm vi phạm trước khi xét F. [GSO §6](algorithms.md) quy định gap riêng cho mô hình tuyến tính và [TC-GSO-037](test-cases.md) kiểm tra cận. GSO chỉ ghi bảng batch của mình, mọi thao tác ghi lịch sử allocation trong các luồng submit, solve, repair đi qua [AllocationHistoryPort](../06-smart-seat-allocation/data-model.md) nguồn GSO_BATCH.

# MOD-06 — Smart Seat Allocation (SSA)

> **Mã module:** `MOD-06` · `SSA` · **Tên tiếng Anh:** Smart Seat Allocation · **Tên tiếng Việt:** Phân bổ chỗ ngồi thông minh — "tự động lựa chọn ghế phù hợp cho từng khách hàng" (đặc tả v2)
> **Nhóm:** B. Bán vé & phân phối · **Phase:** Phase 3 — Tối ưu chỗ ngồi ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) · **Trụ cột:** Optimization · Top 8 module điểm nhấn: hạng 7
> **Đặc tả nguồn:** [product-specification-v2.md](../../04-requirements/product-specification-v2.md) — M06 Smart Seat Allocation, mục 6.1–6.4 (bản đồ phủ: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2)); luồng WF09, WF10
> **Trạng thái thực tế:** ⬜ Not Started (Planned) — chỉ có tài liệu, chưa có code, chưa có PoC-04, chưa có số đo.

## 1. Mô tả

SSA nhận yêu cầu của **một nhóm khách** (số vé, ngân sách tổng/mỗi vé, hạng vé, khu vực, khoảng cách tới sân khấu, ưu tiên trung tâm/lối đi/ngồi cạnh nhau, nhu cầu tiếp cận, cho phép tách nhóm, một trong 8 chế độ lựa chọn) cho **một suất diễn**, quét ảnh chụp (snapshot) tồn kho ghế và trả về **danh sách phương án ghế đã xếp hạng** kèm điểm và lý do. SSA là **thư viện thuần** (pure library — [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md)): không giữ ghế, không ghi `performance_seats`. Khách so sánh, có thể xem phương án thay thế, rồi chọn một phương án; SSA **kiểm tra lại** trạng thái ghế ngay trước khi giữ, sau đó khách **giữ ghế qua MOD-04** — BKG vẫn kiểm tra nguyên tử tại thời điểm giữ (INV-001) vì gợi ý có thể đã lỗi thời. Câu giải thích cho từng phương án do MOD-18 REC sinh từ mã lý do SSA trả về.

## 2. Mục tiêu nghiệp vụ & vấn đề giải quyết

| Vấn đề (mindmap "Why") | Giá trị SSA mang lại |
|---|---|
| Nhóm không có ghế liền nhau | Tìm k ghế liền nhau trên cùng hàng, không vượt lối đi; fallback tách 2 hàng liền kề khi khách cho phép |
| Ghế lẻ làm giảm doanh thu | Phạt/tránh phương án để lại ghế trống đơn lẻ (orphan seat) |
| Khách mất thời gian dò sơ đồ 50.000 ghế (mục tiêu nghiên cứu) | Trả top 3–5 phương án tốt nhất theo ngân sách, nhu cầu và chế độ lựa chọn, có so sánh (A/B/C, giá mỗi vé, ngân sách còn lại, điểm /100) và phương án thay thế |
| Chính sách dựa trên cảm tính | Hàm chấm điểm minh bạch, trọng số cấu hình theo sự kiện, log để đo |

## 3. Đối tượng sử dụng

Role theo đặc tả v2: **Customer, Organizer, Analyst**. Các role vận hành/quản trị bên dưới giữ từ bản trước.

| Role | Sử dụng |
|---|---|
| ROLE-02 Customer | Khai báo nhu cầu, chọn chế độ, nhận/so sánh gợi ý, xem phương án thay thế, kiểm tra lại trước khi giữ, đánh giá lựa chọn thủ công |
| ROLE-03 Organizer | Cấu hình trọng số chế độ Cân bằng, bật/tắt chế độ, chính sách ghế lẻ của sự kiện, xem trước, tạm dừng gợi ý, xem chỉ số |
| ROLE-07 Operator | Tạm dừng gợi ý khi quá tải (kill switch), xem log/chỉ số |
| ROLE-08 Analyst | Xem log ẩn danh, chỉ số, xem trước trọng số để phân tích |
| ROLE-10 Super Admin | Cấu hình trọng số mặc định nền tảng |
| Hệ thống | MOD-15 GSO, MOD-18 REC, MOD-12 RCV, MOD-19 TWN gọi thư viện nội bộ; MOD-17 FRG cung cấp đánh giá tác động phân mảnh |

Ma trận đầy đủ: [roles-permissions.md](roles-permissions.md).

## 4. Chức năng chính

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-SSA-001 | Nhập ngân sách, tính tổng chi phí | Phase 3 |
| FEAT-SSA-002 | Nhập số lượng vé | Phase 3 |
| FEAT-SSA-003 | Chọn hạng vé, nhu cầu tiếp cận (hồ sơ sở thích cũ → FEAT-SSA-015) | Phase 3 |
| FEAT-SSA-004 | Tìm ghế liền nhau | Phase 3 |
| FEAT-SSA-005 | Tính khoảng cách | Phase 3 |
| FEAT-SSA-006 | Tính góc nhìn | Phase 3 |
| FEAT-SSA-007 | Tính điểm ghế (hàm chấm điểm dùng chung, mức liền kề) | Phase 3 |
| FEAT-SSA-008 | Hạn chế ghế lẻ (tác động phân mảnh từ MOD-17) | Phase 3 |
| FEAT-SSA-009 | Gợi ý nhóm ghế, xếp hạng theo chế độ, mã lý do | Phase 3 |
| FEAT-SSA-010 | So sánh phương án | Phase 3 |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ theo sự kiện (+ mặc định nền tảng) | Phase 3 |
| FEAT-SSA-012 | Tạm dừng/mở lại gợi ý (kill switch) | Phase 3 |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Phase 3 |
| FEAT-SSA-014 | Khai báo nhu cầu chi tiết (ngân sách mỗi vé, khu vực, khoảng cách, ưu tiên) | Phase 3 |
| FEAT-SSA-015 | Chế độ lựa chọn ghế (8 chế độ) | Phase 3 |
| FEAT-SSA-016 | Tìm ghế gần nhau khi không có khối liền | Phase 3 |
| FEAT-SSA-017 | Tìm phương án thay thế | Phase 3 |
| FEAT-SSA-018 | Kiểm tra lại tình trạng ghế trước khi giữ | Phase 3 |

Chi tiết: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Gợi ý cho **một** nhóm (1–6 vé, theo `order.max_tickets`) trên **một** suất diễn, 8 chế độ lựa chọn, phương án thay thế, kiểm tra lại trước khi giữ | Phân bổ nhiều nhóm cùng lúc → [MOD-15 GSO](../15-global-seat-optimization/README.md) |
| Hàm chấm điểm 6 tiêu chí (Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility) | Hồ sơ sở thích cá nhân, học trọng số, giải thích bằng ngôn ngữ tự nhiên → [MOD-18 REC](../18-explainable-recommendation/README.md) (tái sử dụng hàm điểm) |
| Ràng buộc cứng/mềm, chống ghế lẻ, 3 dạng tách nhóm (2 hàng, cùng hàng qua lối đi, 3 hàng cho nhóm đông), gợi ý nới ràng buộc | Giữ ghế, chống bán trùng, tạo đơn → [MOD-04 BKG](../04-booking-engine/README.md) |
| Log yêu cầu/kết quả để đo và cho REC/TWN; mã lý do có cấu trúc | Dự báo phân mảnh theo thời gian, định nghĩa ghế lẻ → [MOD-17 FRG](../17-predictive-seat-fragmentation/README.md); câu giải thích → MOD-18 REC |
| Khu ghế có số (seated) | Khu đứng (general admission) — không có khái niệm liền nhau |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| `quantity`, `budgetVnd`, `perTicketBudgetVnd`, `tierIds`, `sectionIds`, `maxStageDistanceM`, `selectionMode`, `preferCenter`, `preferAisle`, `preferTogether`, `accessibilityCount`, `accessibilityType`, `allowSplit` | Customer (API-SSA-001) |
| Snapshot trạng thái ghế (`performance_seats`: status 8 giá trị, tier); chỉ `AVAILABLE` được gợi ý | MOD-04 (đọc, cache ≤ 1 giây; kiểm tra lại đọc trực tiếp) |
| Hình học ghế: tọa độ, khu, hàng, thứ tự, lối đi, sân khấu, `seat_type`, thuộc tính tầm nhìn hạn chế | MOD-03 (`seat_map_versions` PUBLISHED) |
| Giá tham khảo theo ghế/hạng/khu | Bảng giá tĩnh (lát cắt MOD-07 dùng từ Phase 2); giá động MOD-07 (Phase 4) |
| Tác động phân mảnh | MOD-17 FRG (`FragmentationImpactPort`, FEAT-FRG-006) |
| Trọng số chế độ Cân bằng, chế độ được bật, chính sách ghế lẻ, số phương án | `allocation_policies` (SSA); trọng số 7 chế độ cố định: [algorithms.md §3.3](algorithms.md#33-chế-độ-lựa-chọn-selection-mode) |

| Output | Đích |
|---|---|
| Danh sách phương án xếp hạng: nhãn A/B/C, ghế, tổng giá và giá mỗi vé, ngân sách còn lại, điểm S và `displayScore` /100, breakdown 6 tiêu chí, `reasonCodes`, `orphanDelta`, `splitShape`, `snapshotAt` | Customer UI, MOD-18, MOD-15 |
| Kết quả kiểm tra lại (`ALL_AVAILABLE`/`SOME_UNAVAILABLE`) + phương án thay thế | Customer UI → hold MOD-04 |
| Gợi ý nới ràng buộc (`relaxationHints`) khi không có kết quả | Customer UI |
| Log `allocation_requests`, `allocation_results` | Analyst, MOD-11, MOD-19 |

## 7. Dependencies (tóm tắt)

Upstream: MOD-03 (hình học), MOD-04 (snapshot), MOD-02 (trạng thái suất diễn), MOD-07 (giá), MOD-17 (tác động phân mảnh), MOD-05 (admission), MOD-01 (xác thực, `identity.user.deleted`). Downstream: MOD-04 (hold từ phương án), MOD-15, MOD-18, MOD-12, MOD-19. Chi tiết: [dependencies.md](dependencies.md).

## 8. Danh mục tài liệu module

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 (32 gạch đầu dòng), 18 feature (FEAT-SSA-001..018), template đầy đủ |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-SSA-001..010 (đồng bộ v2 không thêm permission) |
| [business-rules.md](business-rules.md) | BR-SSA-001..035 có phân loại |
| [use-cases.md](use-cases.md) | UC-SSA-001..010 |
| [user-stories.md](user-stories.md) | US-SSA-001..027 |
| [workflows.md](workflows.md) | WF-SSA-001..008; liên kết WF08–WF11 (WF-GEN-008..011) |
| [state-machine.md](state-machine.md) | Vòng đời `allocation_request` (thay cho entity giao dịch — SSA là hàm thuần; thêm chuyển `STALE` do kiểm tra lại) và `allocation_suspension` |
| [data-model.md](data-model.md) | `allocation_requests`, `allocation_results`, `allocation_policies`, `allocation_suspensions` (v2: chỉ thêm cột) |
| [api-specification.md](api-specification.md) | API-SSA-001..013 + service interface nội bộ |
| [ui-ux.md](ui-ux.md) | SCR-SSA-001..008 (có trường Portal) |
| [validations.md](validations.md) | Validation theo tầng |
| [edge-cases.md](edge-cases.md) | EC-SSA-001..026 |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | TC-SSA-001..097 (dự kiến, chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-SSA-001..053 |
| [technical-design.md](technical-design.md) | Kiến trúc, cache snapshot, hiệu năng |
| [algorithms.md](algorithms.md) | Hàm chấm điểm, 8 chế độ, cờ ưu tiên, sliding window + prefix sum, 3 dạng tách, phương án thay thế, kiểm tra lại, ghế lẻ, ví dụ mục 6.4 |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch PoC-04 |

Không bỏ qua file nào. `state-machine.md` mô tả vòng đời của **yêu cầu phân bổ** vì SSA không sở hữu aggregate giao dịch.

## 9. Liên kết

- Lý thuyết chung: [seat-selection.md](../../11-algorithms/seat-selection.md), [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md)
- Luồng liên module: WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md), WF10 (WF-GEN-010) [wf10-global-seat-optimization.md](../../07-workflows/wf10-global-seat-optimization.md)
- Domain model: [domain-model.md](../../08-system-design/domain-model.md) · Invariants: [business-invariants.md](../../03-business-analysis/business-invariants.md)

## Hướng dẫn triển khai Phase 3

Bắt đầu bằng [năm ca tính tay](../../11-algorithms/seat-selection.md), kiểm tra [điểm và thứ tự §3–7](algorithms.md) bằng oracle trước khi đo [PoC-04](benchmark-plan.md). Chạy fixture v2 riêng với đề xuất v3. Khách tự xác nhận, MOD-04 quyết định hold nguyên tử. [DD-06](data-model.md) đặt AllocationHistoryPort ở adapter ứng dụng SSA, lõi tính không ghi dữ liệu.

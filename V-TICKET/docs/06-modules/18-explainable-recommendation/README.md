# MOD-18 — Explainable Seat Recommendation (REC)

> **Tên tiếng Anh:** Explainable Seat Recommendation · **Tên tiếng Việt:** Hệ thống giải thích lý do đề xuất chỗ ngồi (gợi ý chỗ ngồi có giải thích) · **Mã:** `REC` · **Module ID:** MOD-18 (bản trước: MOD-15) · **Nhóm:** G. Module đặc trưng · **Bounded context:** Allocation (thư viện thuần) — [domain-model.md](../../08-system-design/domain-model.md)
> **Ưu tiên:** **Phase 3 — Tối ưu chỗ ngồi** ([docs/README.md §4](../../README.md#4-danh-mục-module-và-mã), [spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); mindmap gốc (đánh số cũ) M15 xếp nhóm P1 · **Đặc tả:** [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M18 (§18.1 Recommendation Explanation, §18.2 Recommendation Comparison, §18.3 What-if Recommendation) · **Role theo đặc tả:** Customer, Analyst, Organizer · **Trạng thái thực tế:** ⬜ Not Started (Planned) — chưa có code, bảng hay API.

## 1. Mô tả

REC gợi ý cho khách hàng **K phương án ghế tốt nhất** (mỗi phương án là một tập k ghế cho nhóm k người, k ≤ 6) theo sở thích và trọng số cá nhân, kèm **giải thích trung thực** "vì sao ghế này được đề xuất" bằng tiếng Việt dễ hiểu, cho phép so sánh các phương án, **điều chỉnh ưu tiên và tính lại**, **thử tình huống What-if** (tăng ngân sách, ngồi xa hơn, tách hai nhóm, đổi suất diễn), **giải thích vì sao không tìm được ghế**, và **tự cập nhật theo thời gian thực** khi ghế bị người khác giữ. REC **tái sử dụng nguyên hàm chấm điểm đa tiêu chí của MOD-06 SSA** (Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility); REC bổ sung: hồ sơ sở thích, bộ trọng số, xếp hạng Top-K, phân rã điểm theo tiêu chí, giải thích bằng đại lượng thực (mét, độ, VND, số ghế lẻ), so sánh có ưu/nhược điểm, tính lại theo ưu tiên, What-if, tính lại tăng dần.

Gợi ý **không phải** giữ ghế: giữ ghế luôn đi qua BKG (INV-001 do BKG bảo đảm).

## 2. Mục tiêu nghiệp vụ, vấn đề, giá trị

| Hạng mục | Nội dung |
|---|---|
| Vấn đề | Với sơ đồ tới 50.000 ghế (mục tiêu nghiên cứu, chưa đạt), khách khó tự tìm k ghế liền nhau hợp ngân sách trong 5 phút giữ ghế; gợi ý "hộp đen" làm khách nghi ngờ bị đẩy ghế đắt |
| Mục tiêu | Giảm thời gian chọn ghế; tăng tỷ lệ nhóm ngồi liền nhau (chỉ số "Group satisfaction rate" của mindmap); minh bạch tiêu chí |
| Giá trị cho Customer | Phương án phù hợp, giải thích rõ đánh đổi giá – vị trí, không phải tự dò sơ đồ |
| Giá trị cho Organizer/Analyst | Dữ liệu ẩn danh về sở thích, hiệu quả trọng số, nhật ký giải thích bút danh hóa và phân bố lý do "không tìm được ghế"; preset trọng số theo sự kiện |
| Giá trị hệ thống | Hướng khách vào phương án ít tạo ghế lẻ (tiêu chí Fragmentation từ MOD-17), minh bạch trong giải thích |

## 3. Đối tượng sử dụng

Theo đặc tả v2: ROLE-02 Customer, ROLE-08 Analyst, ROLE-03 Organizer. Chính: ROLE-02 Customer (và ROLE-01 Guest có điều kiện), ROLE-08 Analyst. Phụ: ROLE-03 Organizer (duyệt preset qua engine phê duyệt MOD-01, xem tổng hợp và nhật ký giải thích của sự kiện mình), ROLE-07 Operator (tắt khẩn cấp), ROLE-10 Super Admin (preset nền tảng). Chi tiết: [roles-permissions.md](roles-permissions.md).

## 4. Chức năng chính

| FEAT | Chức năng | Ưu tiên |
|---|---|---|
| FEAT-REC-001 | Thiết lập sở thích (+ tổng ngân sách nhóm) | Phase 3 |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 |
| FEAT-REC-003 | Xếp hạng ghế | Phase 3 |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 |
| FEAT-REC-005 | Phân tích điểm số (+ nhật ký giải thích cho Analyst/Organizer) | Phase 3 (đánh giá offline: Phase 5, cần MOD-13 LAB) |
| FEAT-REC-006 | Giải thích kết quả (theo từng tiêu chí, ngân sách, phương án đối chiếu) | Phase 3 |
| FEAT-REC-007 | So sánh phương án (+ khoảng cách thực, ưu/nhược điểm) | Phase 3 |
| FEAT-REC-008 | Tính toán lại theo thời gian thực | Phase 3 |
| FEAT-REC-009 | Giải thích khi không tìm được ghế phù hợp | Phase 3 |
| FEAT-REC-010 | Điều chỉnh ưu tiên và tính lại kết quả | Phase 3 |
| FEAT-REC-011 | Phân tích What-if | Phase 3 |

Chi tiết và bảng ánh xạ từng gạch đầu dòng đặc tả v2: [features.md](features.md#ánh-xạ-đặc-tả-v2).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Ghế có số của performance `ON_SALE` | Khu đứng (không có ghế để gợi ý) |
| Hồ sơ sở thích, preset trọng số, log gợi ý | Định nghĩa công thức tiêu chí (thuộc MOD-06 SSA) |
| Top-K, phân rã điểm, giải thích dạng template, so sánh 2–4 phương án, tính lại theo ưu tiên, What-if 4 kịch bản, giải thích khi không có kết quả | Giữ ghế, tạo đơn (BKG), tính giá cuối (PRC/BKG); cấp admission cho suất diễn khác (WRM) |
| Tính lại tăng dần theo `seat.status_changed` | Gợi ý cá nhân hóa bằng ML/collaborative filtering (MOD-11, Phase 5) |
| Kill switch theo performance | Phân bổ nhiều nhóm cùng lúc (MOD-15 GSO); engine phê duyệt (MOD-01), gửi thông báo (MOD-14), lưu audit (shared kernel) |

## 6. Input / Output

| Input | Nguồn | Output | Đích |
|---|---|---|---|
| Sở thích, trọng số, số lượng, ràng buộc (ngân sách mỗi ghế/tổng nhóm, tiếp cận, cho phép tách hàng), kịch bản What-if | Customer | Top-K phương án + điểm + phân rã + giải thích theo tiêu chí; lý do không có kết quả; kết quả What-if | Customer Portal |
| Ứng viên, vector tiêu chí c_i, đại lượng thực (mét, độ, ghế lẻ) | SSA (thư viện) | Giải thích tiếng Việt, bảng so sánh có ưu/nhược điểm | Customer Portal |
| Tiêu chí Fragmentation | FRG (qua SSA) | `recommendation.updated` (WS) | Phiên của khách |
| Trạng thái ghế, `seat.status_changed` | BKG | `recommendation_logs` (ẩn danh hóa cho Analyst) | Analyst, Organizer (Operations Center, Organizer Portal), AIM (Phase 5) |
| Giá hiện hành | PRC | Tổng hợp hiệu quả, đánh giá offline | Analytics |
| Admission token (nếu phòng chờ bật) | WRM | — | — |

## 7. Dependencies (tóm tắt)

Upstream: SSA, FRG (qua SSA), MAP, BKG, PRC, EVT, WRM, ACC (kể cả engine phê duyệt), OPS (Notification Center). Downstream: Customer Portal, Operations Center, Organizer Portal, AIM (Phase 5), LAB, TWN. Luồng đầu-cuối: WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md). Chi tiết: [dependencies.md](dependencies.md).

## 8. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 (22 gạch đầu dòng), FEAT-REC-001..011 (11) |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-REC-001..014 (14) |
| [business-rules.md](business-rules.md) | BR-REC-001..033 (33) |
| [use-cases.md](use-cases.md) | UC-REC-001..014 (14) |
| [user-stories.md](user-stories.md) | US-REC-001..023 (23) |
| [workflows.md](workflows.md) | WF-REC-001..008 (8), liên kết WF07/WF08/WF09/WF11 |
| [state-machine.md](state-machine.md) | Vòng đời phiên gợi ý và preset |
| [data-model.md](data-model.md) | `recommendation_profiles`, `recommendation_logs` (+ `recommendation_settings` đã ghi nhận ở domain-model §7) |
| [api-specification.md](api-specification.md) | API-REC-001..021 (21), WebSocket, events |
| [ui-ux.md](ui-ux.md) | SCR-REC-001..009 (9), có cột Portal |
| [validations.md](validations.md) | Kiểm tra dữ liệu |
| [edge-cases.md](edge-cases.md) | EC-REC-001..025 (25) |
| [dependencies.md](dependencies.md) | Phụ thuộc |
| [test-cases.md](test-cases.md) | TC-REC-001..072 (72, dự kiến — chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-REC-001..038 (38) |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật, quyết định mở |
| [algorithms.md](algorithms.md) | Top-K, phân rã, đa dạng, tính lại tăng dần; giải thích theo tiêu chí, phễu không có kết quả, tính lại, What-if |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch đo (chưa có kết quả) |

Lý thuyết chọn ghế dùng chung: [11-algorithms/seat-selection.md](../../11-algorithms/seat-selection.md). Không bỏ qua file chuẩn nào.

## Kiểm tra giải thích

Đối chiếu [vector SSA](../06-smart-seat-allocation/algorithms.md) với tổng đóng góp trước làm tròn. Hiển thị rõ tiêu chí bị bỏ và chế độ ưu tiên giá hoặc khoảng cách. Không suy từ điểm hiển thị rằng ghế được giữ. Lịch sử allocation dùng [AllocationHistoryPort](../06-smart-seat-allocation/data-model.md) nguồn REC, không truy cập trực tiếp repository SSA.

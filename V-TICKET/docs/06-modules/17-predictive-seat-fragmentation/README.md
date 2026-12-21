# MOD-17 — Predictive Seat Fragmentation (FRG)

> **Module:** MOD-17 (đặc tả v2 — M17; MOD-14 trong bản đánh số trước) · **Tên EN:** Predictive Seat Fragmentation ⭐ (điểm nhấn thứ 5) · **Tên tiếng Việt:** Dự báo và hạn chế phân mảnh ghế · **Mã:** `FRG` · **Nhóm:** G. Module đặc trưng · **Bounded context:** Allocation (thư viện thuần) — xem [domain-model.md](../../08-system-design/domain-model.md)
> **Phase:** Phase 3 — Tối ưu chỗ ngồi (cùng MOD-06 SSA, MOD-15 GSO, MOD-18 REC; [spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); phần dùng mô hình MOD-11 thuộc Phase 5.
> **Nguồn yêu cầu:** [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M17 (bài toán, 13 chức năng, ví dụ A/B) — ánh xạ từng bullet: [features.md § Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2).
> **Trạng thái thực tế:** ⬜ Not Started (Planned) — chưa có code, chưa có bảng, chưa có API chạy thật.

## 1. Mô tả

FRG phân tích **tồn kho ghế theo suất diễn** (`performance_seats`, do BKG sở hữu) ở chế độ **chỉ đọc** để phát hiện các cụm ghế trống liền nhau (segment), ghế lẻ (orphan seat), dự báo khả năng bán của từng cụm dựa trên phân bố quy mô nhóm khách, ước tính doanh thu có nguy cơ mất, đánh giá tác động phân mảnh của từng lượt giữ ghế ứng viên và đưa ra **đề xuất tư vấn** (advisory). Đặc tả v2 bổ sung: năng lực phục vụ nhóm 2–6 người, hàng bị chia, tỷ lệ ghế đơn, phân mảnh theo khu vực, dự báo nhu cầu theo nhóm, so sánh phương án (ví dụ hàng 8 ghế: ưu tiên ghế 1–4 thay vì 3–6), đề xuất vị trí thay thế, cảnh báo khu vực có nguy cơ cao, so sánh trước/sau tối ưu. Bài toán đặc tả: "còn 100 ghế trống nhưng toàn ghế đơn — nhóm 4 người không mua được". FRG **không bao giờ** đổi trạng thái ghế, giá hay chính sách phân bổ — mọi thay đổi do module sở hữu (PRC, SSA, GSO, BKG) thực hiện với quyền và audit của module đó.

## 2. Mục tiêu nghiệp vụ, vấn đề, giá trị

| Hạng mục | Nội dung |
|---|---|
| Vấn đề (mindmap gốc, mục "Why"; đặc tả v2 M17 "Bài toán") | "Ghế lẻ làm giảm doanh thu"; "Nhóm không có ghế liền nhau". Khi bán 50.000 ghế (mục tiêu nghiên cứu, chưa đạt), các lượt đặt nhỏ lẻ để lại ghế đơn giữa hai ghế đã bán mà nhóm ≥ 2 người không mua được |
| Mục tiêu | Đo được `orphan rate` và `occupancy` (mục "Kiểm chứng" của mindmap gốc); trả lời "còn phục vụ được nhóm k người không"; cung cấp tiêu chí `fragmentation` cho chấm điểm đa tiêu chí của SSA; cảnh báo sớm khu vực có nguy cơ tồn ghế |
| Giá trị cho Organizer | Biết khu nào sẽ tồn ghế, số tiền có nguy cơ mất, nhận đề xuất (giảm giá ghế lẻ, chỉnh trọng số phân bổ) |
| Giá trị cho Operator | Lớp heatmap rủi ro trên Operations Center; snapshot theo yêu cầu sau khi đóng khu vực ghế do sự cố |
| Giá trị cho Analyst | Dữ liệu tổng hợp (không PII) để đánh giá thuật toán SSA/GSO theo orphan rate |

## 3. Đối tượng sử dụng

Chính (theo đặc tả v2): ROLE-03 Organizer, ROLE-08 Analyst, ROLE-07 Operator. Phụ: ROLE-04 Venue Manager (đọc heatmap theo venue để cải thiện bố trí lối đi), ROLE-06 Accountant (đọc tổng doanh thu có nguy cơ mất), ROLE-09/10 (đọc, cấu hình mặc định). Hệ thống: MOD-06 SSA, MOD-15 GSO, MOD-18 REC, MOD-19 TWN gọi hàm thư viện; MOD-15 GSO, MOD-12 RCV yêu cầu snapshot trước/sau. Portal: Operations Center (`/ops/optimization/fragmentation/...`), Organizer Portal, Finance Portal (view doanh thu rút gọn), Admin Portal (cấu hình mặc định). Chi tiết: [roles-permissions.md](roles-permissions.md).

## 4. Chức năng chính

| FEAT | Chức năng | Bullet đặc tả v2 | Phase |
|---|---|---|---|
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | 17.2, 17.3, 17.4, 17.7 | Phase 3 |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | 17.1, 17.5 | Phase 3 |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | 17.9 | Phase 3 (mô hình MOD-11: Phase 5) |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | — (nền cho 17.7, 17.10) | Phase 3 |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | — (nền cho 17.13) | Phase 3 |
| FEAT-FRG-006 | Đánh giá ảnh hưởng và dự báo phân mảnh sau mỗi lựa chọn | 17.8, ví dụ A/B | Phase 3 |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | 17.12 | Phase 3 |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | — (hành động sau cảnh báo) | Phase 3 |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | 17.6 | Phase 3 |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | 17.10 | Phase 3 |
| FEAT-FRG-011 | Đề xuất vị trí thay thế | 17.11, ví dụ A/B | Phase 3 |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | 17.13 | Phase 3 (dữ liệu RCV: Phase 4; TWN: Phase 5) |

Độ phủ đặc tả: 13 bullet — Đã có 3, Mở rộng 6, Mới 4. Chi tiết từng chức năng: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Ghế có số (seated) trong `map_rows` của phiên bản sơ đồ đã publish | Khu đứng (general admission) — không có hình học ghế |
| Snapshot định kỳ/theo yêu cầu/trước-sau tối ưu, lưu `fragmentation_snapshots`; cảnh báo khu vực `fragmentation_alerts` | Ghi/khóa `performance_seats`, `seat_holds`, `orders`; giữ ghế cho phương án thay thế |
| Hàm thuần `computeSegments`, `detectOrphans`, `evaluateImpact`, `servableGroups`, `compareOptions`, `suggestAlternatives` trong thư viện allocation | Tự động áp dụng giảm giá hay đổi trọng số SSA; đánh giá "chất lượng tương đương" (thuộc SSA) |
| Phát domain event cảnh báo/đề xuất + template thông báo | Gửi thông báo (Notification Center MOD-14); báo cáo Excel/PDF định kỳ (khung báo cáo MOD-11) |
| Dự báo dựa trên phân bố nhóm thống kê + DP; mô hình ML từ AIM ở giai đoạn sau | Huấn luyện mô hình (thuộc MOD-11 AIM) |
| Heatmap rủi ro (dữ liệu) cho lớp heatmap của MOD-03 | Render Canvas (thuộc MOD-03 MAP) |

## 6. Input / Output

| Input | Nguồn | Output | Đích |
|---|---|---|---|
| Trạng thái `performance_seats` (đọc) | BKG | `fragmentation_snapshots` (segments, orphans, chỉ số) | Dashboard Analytics, API |
| Hình học hàng/ghế, lối đi (`map_rows`, `map_seats`, `map_elements`) | MAP | `deltaOrphanSeats` cho điểm SSA, `orphanPiecesCreated` cho khóa hòa | SSA, GSO (gọi đồng bộ) |
| Số vé của đơn `PAID` (tổng hợp) | BKG | Phân bố quy mô nhóm, xác suất bán, doanh thu kỳ vọng mất | Organizer, Accountant |
| Giá hiện hành theo ghế/hạng | PRC | Heatmap rủi ro (`seatId → risk, level`) | MAP heatmap layer, Ops Center |
| Trạng thái suất diễn, `order.max_tickets` | EVT | Đề xuất tư vấn (`fragmentation_recommendations`) | Organizer → PRC/SSA/GSO/BKG |
| Sự kiện hoàn tất lô GSO / phương án RCV | GSO, RCV | Năng lực nhóm 2–6, chỉ số khu vực, so sánh trước/sau | Ops Center, Organizer, GSO/RCV |
| Dự báo nhu cầu (Phase 5) | AIM | Cảnh báo khu vực `fragmentation.alert.raised`; phương án thay thế | Notification Center MOD-14; SSA/REC (WF09) |

## 7. Ghi chú ưu tiên

Theo đặc tả v2, toàn bộ module thuộc **Phase 3** cùng SSA/GSO/REC; hàm đếm ghế lẻ (orphan) mà SSA dùng để chấm điểm là lát cắt cần ngay trong cùng phase ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Phụ thuộc phase muộn hơn: áp dụng `ORPHAN_DISCOUNT` cần giá động MOD-07 (Phase 4); so sánh trước/sau cho tái phân bổ cần MOD-12 (Phase 4); nguồn dự báo mô hình cần MOD-11 và hiệu chỉnh bằng mô phỏng cần MOD-19 (Phase 5) — trước đó dùng nguồn thống kê. Cách tách "MVP/P2" của mindmap gốc (đánh số cũ, FRG là M14 và xếp P2) được thay thế; OD-FRG-01 đã đóng.

## 8. Dependencies (tóm tắt)

Upstream: MAP, BKG, EVT, PRC, ACC, GSO/RCV (sự kiện hoàn tất), AIM (Phase 5). Downstream: SSA, GSO, REC, RCV, MAP (heatmap layer), PRC (nhận đề xuất), TWN, LAB, OPS (Notification Center), AIM (khung báo cáo). Workflow đầu-cuối: WF09, WF10, WF22, WF27 ([workflows.md](workflows.md)). Chi tiết: [dependencies.md](dependencies.md).

## 9. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 + 12 feature FEAT-FRG-001..012 |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-FRG-001..011 |
| [business-rules.md](business-rules.md) | BR-FRG-001..029 |
| [use-cases.md](use-cases.md) | UC-FRG-001..012 |
| [user-stories.md](user-stories.md) | US-FRG-001..017 |
| [workflows.md](workflows.md) | WF-FRG-001..008; liên kết WF09, WF10, WF22, WF27 |
| [state-machine.md](state-machine.md) | Phân loại 8 trạng thái ghế; vòng đời snapshot, đề xuất, cảnh báo |
| [data-model.md](data-model.md) | `fragmentation_snapshots`, `fragmentation_recommendations`, `fragmentation_policies`, `fragmentation_alerts` (đề xuất) |
| [api-specification.md](api-specification.md) | API-FRG-001..022, WebSocket, domain events |
| [ui-ux.md](ui-ux.md) | SCR-FRG-001..009 theo 6 portal |
| [validations.md](validations.md) | Kiểm tra dữ liệu theo tầng |
| [edge-cases.md](edge-cases.md) | EC-FRG-001..024 |
| [dependencies.md](dependencies.md) | Phụ thuộc module, sự kiện |
| [test-cases.md](test-cases.md) | TC-FRG-001..073 (dự kiến, chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-FRG-001..037 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật, quyết định mở OD-FRG-01..09 |
| [algorithms.md](algorithms.md) | Segment, orphan, phân bố nhóm, DP khả năng bán, Δ tác động, năng lực nhóm, quy tắc hòa A/B, vị trí thay thế, cảnh báo |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch đo Q1–Q8 (chưa có kết quả) |

Lý thuyết dùng chung: [11-algorithms/seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md). Không bỏ qua file chuẩn nào.

## Kiểm tra kết nối SSA

So hàm thuần với đếm lại toàn snapshot theo BR-FRG-004/005 ở cả ba ngưỡng. Dùng deltaOrphanSeats cho điểm và orphanPiecesCreated cho khóa hòa, kiểm tra cả LOCAL và FRG theo [SSA §7](../06-smart-seat-allocation/algorithms.md). Trong đề xuất v3, FRG nhận nhóm hòa do SSA lập và không quyết định ε.

# Product Vision — V-TICKET 2.0

> Tầm nhìn sản phẩm, người dùng mục tiêu, giá trị theo persona, ba trụ cột và 8 module điểm nhấn **đề xuất** theo đặc tả v2 §XI.
> Các tính năng dưới đây là **định hướng nghiên cứu**, trạng thái ⬜ Not Started (Planned).

## 1. Vision statement

> **Với người mua vé:** mở bán không còn là cuộc đua F5 — ai vào hàng đợi đúng giờ đều có cơ hội như nhau, nhóm đi cùng được ngồi cạnh nhau, và khi có sự cố ghế, khách được đề nghị phương án thay thế rõ ràng thay vì một email hủy đơn.
>
> **Với ban tổ chức:** mỗi quyết định bán vé (giá, sơ đồ, lịch mở bán, chính sách phân phối) có thể **thử trước trên bản sao số** và được đo bằng chỉ số (lấp đầy, ghế lẻ, doanh thu) thay vì cảm tính.
>
> **Về kỹ thuật:** chứng minh bằng PoC và benchmark tái lập được rằng một Modular Monolith trên PostgreSQL có thể bán vé không trùng ghế, không trùng thanh toán, và phục hồi được mọi giao dịch dở dang.

Phát biểu ngắn (elevator pitch): *V-TICKET là hệ thống bán vé có ghế đánh số, tối ưu cách xếp ghế, mô phỏng đợt mở bán trước khi diễn ra và tự đề xuất phương án phục hồi khi sự cố xảy ra.*

## 2. Người dùng mục tiêu

| Persona | Role | Bối cảnh | Giai đoạn phục vụ |
|---|---|---|---|
| Người mua lẻ | ROLE-02 CUSTOMER | Mua 1–2 vé concert hot, tranh ghế với hàng chục nghìn người | Phase 2 |
| Khách đi nhóm | ROLE-02 CUSTOMER | Mua 3–6 vé, cần ngồi liền nhau | Phase 2 (chọn tay), Phase 3 (gợi ý ghế nhóm) |
| Khách cần hỗ trợ tiếp cận | ROLE-02 CUSTOMER | Cần ghế xe lăn/ghế đồng hành, lối đi gần | Phase 2 (lọc ghế tiếp cận), Phase 3 (ràng buộc accessibility trong SSA) |
| Ban tổ chức | ROLE-03 ORGANIZER | Tạo sự kiện, cấu hình hạng vé, mở bán, duyệt phương án phục hồi | Phase 1 |
| Vận hành viên | ROLE-07 OPERATOR | Giám sát đợt mở bán, xử lý sự cố, thực thi phương án đã duyệt | Phase 2 (giám sát), Phase 4 (phục hồi) |
| Quản trị viên | ROLE-09 ADMIN | Duyệt tổ chức/sự kiện, quản lý người dùng | Phase 1 |
| Quản lý địa điểm | ROLE-04 VENUE_MANAGER | Dựng và publish sơ đồ ghế, quản lý tình trạng ghế | Phase 1 |
| Nhân viên soát vé | ROLE-05 STAFF | Quét vé tại cổng được phân công, hỗ trợ khách | Phase 2 |
| Kế toán | ROLE-06 ACCOUNTANT | Đối soát, duyệt hoàn tiền vượt ngưỡng, thanh quyết toán | Phase 2 |
| Chuyên viên phân tích | ROLE-08 ANALYST | Chạy mô phỏng, so sánh thuật toán trên dữ liệu ẩn danh | Phase 3 (so sánh thuật toán), Phase 5 (mô phỏng, dự báo) |
| Quản trị cấp cao | ROLE-10 SUPER_ADMIN | Cấu hình hệ thống, role/permission | Phase 1 |

Giai đoạn phục vụ theo 5 phase của đặc tả v2 §X ([roadmap.md](../17-planning/roadmap.md)); mindmap gốc chỉ phục vụ 4 role ở giai đoạn đầu, đặc tả v2 bật đủ 10 role theo module của từng phase. Persona chi tiết: [user-personas.md](../03-business-analysis/user-personas.md).

## 3. Value proposition theo persona

| Persona | Nỗi đau hiện tại | V-TICKET mang lại | Module |
|---|---|---|---|
| Người mua lẻ | Web sập lúc mở bán; đã thanh toán vẫn bị hủy đơn vì "hết vé" (xem [problem-statement.md](problem-statement.md)) | Phòng chờ ảo có thứ tự rõ ràng; ghế được giữ 5 phút có đếm ngược; chỉ hiển thị "thành công" khi ghế đã thuộc đơn `PAID` | WRM, BKG, PAY |
| Khách đi nhóm | Ghế còn trống nhưng rải rác, nhóm phải ngồi tách | Gợi ý k ghế liền nhau tốt nhất theo điểm đa tiêu chí, kèm lý do | SSA, REC |
| Khách cần hỗ trợ tiếp cận | Ghế phù hợp bị người khác giữ hoặc không được đánh dấu | Ràng buộc cứng accessibility, quota riêng | SSA, FAE |
| Ban tổ chức | Đặt giá/lịch mở bán theo cảm tính; ghế lẻ cuối đợt không bán được | Chạy thử kịch bản trên Digital Twin; chỉ số orphan rate/occupancy; phân bổ toàn cục giảm ghế lẻ | TWN, GSO, FRG |
| Vận hành viên | Sự cố sát giờ diễn xử lý bằng bảng tính và gọi điện | Phân tích tác động tự động, sinh phương án theo 5 chiến lược, dry-run trước khi duyệt | RCV, TWN |
| Kế toán | Hoàn tiền hàng loạt thủ công, khó đối soát | Sổ cái kép, refund batch idempotent, đối soát tự động | PAY |
| Quản trị/Kỹ thuật | Giao dịch dở dang không truy vết được | Event log append-only, snapshot, replay, giao dịch bù trừ có phê duyệt | TTM |

## 4. Ba trụ cột

### 4.1. Optimization

- Bài toán: tìm k ghế liền nhau tốt nhất cho một nhóm (SSA); phân bổ nhiều nhóm cùng lúc (GSO); giảm ghế lẻ, tăng lấp đầy.
- Tiêu chí chấm điểm: Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility.
- Ràng buộc cứng: số vé, hạng vé, ngân sách, accessibility, liền nhau. Ràng buộc mềm: vị trí trung tâm, góc nhìn, sở thích.
- Thuật toán: baseline brute force/greedy → quét cửa sổ trượt B1′ (prefix sum chỉ khi p95 > 50 ms, ADR-009 Proposed), local search → đối chiếu ILP (OR-Tools); timeout + fallback greedy.
- Kiểm chứng: PoC-04, PoC-05.

### 4.2. Simulation

- Mô phỏng hành vi (người mua lẻ/nhóm/VIP, nhạy cảm giá/vị trí, bỏ hàng đợi, bỏ giỏ, thanh toán lỗi), kinh doanh (giá, sơ đồ, lịch mở bán, chính sách phân phối) và sự cố (Redis down, DB quá tải, worker dừng, WebSocket mất kết nối, đóng khu ghế).
- Kỹ thuật: discrete-event simulation, PRNG có seed (cùng seed → cùng kết quả), dùng chung thư viện allocation với hệ thống thật, dữ liệu tách schema `sim`.
- Kiểm chứng: PoC-07.

### 4.3. Recovery

- Quy trình: phát hiện → phân tích tác động → xác định khách → thu ràng buộc → sinh ứng viên ghế → tối ưu giữ nhóm → so sánh phương án → BTC phê duyệt → thông báo, khách xác nhận → phát hành lại vé hoặc hoàn tiền → báo cáo sau sự cố.
- 5 chiến lược: Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced.
- Nguyên tắc: không tự đổi ghế đã xác nhận (INV-011), giới hạn vòng lặp và hạn phản hồi, phương án cuối là hoàn tiền, dry-run trước khi duyệt (Phase 4: dry-run nội bộ MOD-12 / dry-run MOD-15; từ Phase 5 có thể dùng mô phỏng MOD-19), phê duyệt qua engine phê duyệt chung MOD-01.
- Kiểm chứng: PoC-06.

## 5. Tám module điểm nhấn (đề xuất của đặc tả v2 §XI)

Đặc tả v2 §XI đề xuất 8 module đáng đầu tư nhất về chiều sâu kỹ thuật và khả năng trình diễn. Đây là **điểm nhấn đề xuất**, **chưa thể kết luận** là tính năng độc quyền trên thị trường: so sánh chỉ dựa trên thông tin công khai ([feature-comparison.md](../02-product-research/feature-comparison.md)), và chưa có kết quả PoC/benchmark nào.

| Xếp hạng | Module | Trụ cột | Điểm nổi bật (đặc tả) | Ghi chú so với thị trường (nguồn công khai) | Cách kiểm chứng dự kiến | Phase |
|---|---|---|---|---|---|---|
| 1 | MOD-12 RCV Adaptive Recovery Engine | Recovery | Tự tìm phương án thay thế khi hàng trăm ghế gặp sự cố | Không tìm thấy công cụ re-seating công khai ở đối thủ đã khảo sát | PoC-06: Greedy vs Hungarian vs Min-Cost Max-Flow cho 500–5.000 ghế (mục tiêu nghiên cứu) | 4 |
| 2 | MOD-15 GSO Global Seat Optimization | Optimization | Tối ưu khả năng phục vụ nhiều nhóm khách | Không tìm thấy công bố tương đương; Eventbrite chỉ công bố "best available" cùng hàng | PoC-05: GSO vs greedy tuần tự vs ILP OR-Tools, cùng seed | 3 |
| 3 | MOD-19 TWN Event Digital Twin | Simulation | Mô phỏng quyết định kinh doanh trước khi mở bán | Không tìm thấy công bố tương đương | PoC-07: cùng seed chạy lại → event log giống hệt | 5 |
| 4 | MOD-03 MAP Seat Map Engine | Optimization (nền tảng) | Tự xây trình thiết kế sơ đồ ghế tương tác | Năng lực sơ đồ ghế phổ biến; điểm nhấn là tự xây editor + render 50.000 ghế | PoC-03: FPS, thời gian vẽ đầu với 50.000 ghế (mục tiêu) | 1 |
| 5 | MOD-17 FRG Predictive Seat Fragmentation | Optimization | Dự báo và hạn chế ghế lẻ khó bán | Không tìm thấy công bố tương đương | Backtest trên dữ liệu mô phỏng: dự báo vs phân mảnh cuối đợt | 3 |
| 6 | MOD-20 TTM Transaction Time Machine | Recovery | Tái hiện trạng thái giao dịch trong quá khứ | Thường là công cụ nội bộ, không công bố | Replay tái dựng đúng trạng thái một đơn sau chuỗi lỗi mô phỏng | 5 |
| 7 | MOD-06 SSA Smart Seat Allocation | Optimization | Tìm chỗ ngồi theo nhiều ràng buộc | Eventbrite: nhóm trong cùng một hàng; SeatGeek Deal Score chấm listing | PoC-04: brute force / greedy / sliding window | 3 |
| 8 | MOD-16 FAE Fair Access Engine | Optimization (phân phối) | Điều phối quyền mua công bằng khi quá tải | Queue-it có pre-queue ngẫu nhiên; Ticketmaster có Verified Fan | Mô phỏng phân bố cơ hội mua (KPI-13) | 4 |

MOD-18 REC (gợi ý ghế có giải thích) không thuộc top 8 của đặc tả nhưng vẫn là phần của trụ cột Optimization ở Phase 3.

**Module không thuộc nhóm điểm nhấn** và lý do:

| Module | Lý do |
|---|---|
| MOD-07 Dynamic Pricing | Đã có trên thị trường (Ticketmaster Official Platinum — "market-based pricing") và đang bị cơ quan quản lý chú ý (CMA, Anh); V-TICKET ưu tiên minh bạch giá và mô phỏng chính sách |
| MOD-10 Resale | Đã phổ biến (AXS Official Resale, DICE waiting list, SeatGeek marketplace) |
| MOD-11 AI & ML | Là hạ tầng phục vụ FRG/REC và khung báo cáo, không phải giá trị trực tiếp cho người dùng |
| MOD-05 Waiting Room | Bắt buộc phải có nhưng đã có sản phẩm thương mại (Queue-it, Ticketmaster Smart Queue) |

## 6. Nguyên tắc sản phẩm

1. **Correctness trước performance**: một vé bán trùng tệ hơn mười giây chờ.
2. **Minh bạch với khách**: hiển thị thời gian giữ ghế còn lại, vị trí trong hàng đợi, lý do gợi ý ghế, lý do và lựa chọn khi có sự cố.
3. **Khách quyết định ghế của mình**: hệ thống đề xuất, không tự đổi (INV-011).
4. **Mọi quyết định có số đo**: thuật toán so với baseline trên cùng seed; benchmark ghi cấu hình máy.
5. **Trung thực về phạm vi**: thanh toán mô phỏng, benchmark một máy, kết quả nghiên cứu không phải cam kết production.

## 7. Liên kết

[problem-statement.md](problem-statement.md) · [objectives.md](objectives.md) · [project-scope.md](project-scope.md) · [product-differentiation.md](../02-product-research/product-differentiation.md) · [mindmap gốc](../mindmap/v-ticket.md)

## Kiểm chứng giá trị qua một buổi mở bán

Một nhóm mua vé cần biết chỗ nào ngồi cùng nhau, tổng chi phí và điều gì xảy ra nếu hai người cùng chọn. Organizer cần giảm khoảng trống khó bán, Staff cần phân biệt quét lại với vé khác cùng khu. Dùng cùng sơ đồ và chuỗi yêu cầu để so chọn tuần tự với gợi ý theo nhóm. Báo cáo tỷ lệ nhóm đủ chỗ, số ghế lẻ còn lại, thời gian phản hồi và số vi phạm ràng buộc. Không coi tăng lấp đầy là thành công nếu bán trùng hoặc vượt ngân sách.

Để kiểm chứng sở thích, đưa hai phương án khác nhau về giá và khoảng cách cho người tham gia tự nguyện, đảo thứ tự trình bày và ghi lựa chọn, lý do, phương án bỏ mua. Công bố cỡ mẫu và giới hạn, tách riêng khỏi mô phỏng. Chưa có kết quả người dùng. Xem [mục tiêu](objectives.md) và [phạm vi](../17-planning/mvp-scope.md).

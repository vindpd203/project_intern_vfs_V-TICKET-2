# SWOT Analysis — V-TICKET 2.0

> SWOT của **V-TICKET với tư cách dự án nghiên cứu thực tập** (một lập trình viên, thanh toán mô phỏng), không phải của một doanh nghiệp.
> Cơ sở: [market-research.md](market-research.md), [competitor-analysis.md](competitor-analysis.md), [mindmap gốc](../mindmap/v-ticket.md) (rủi ro R01–R07).
> Điểm mạnh dưới đây là **thiết kế dự kiến**, chưa được chứng minh bằng code hay benchmark.

## 1. Ma trận SWOT

| | Tích cực | Tiêu cực |
|---|---|---|
| **Nội bộ** | **S — Strengths**<br>S1. Ba trụ cột Optimization–Simulation–Recovery gắn với các vấn đề có bằng chứng công khai ([problem-statement.md](../01-overview/problem-statement.md))<br>S2. Correctness được thiết kế từ đầu: 15 invariant (INV-001..015), chống bán trùng bằng cập nhật có điều kiện trên PostgreSQL, idempotency, sổ cái kép<br>S3. Thuật toán allocation là thư viện thuần dùng chung cho hệ thống thật và simulator → kết quả mô phỏng phản ánh đúng logic thật<br>S4. Phương pháp evidence-based: PoC-01..07, ADR, benchmark có seed<br>S5. Kiến trúc Modular Monolith đơn giản vận hành cho một người | **W — Weaknesses**<br>W1. Một lập trình viên, 20 module, 466 dòng FEAT — phạm vi rất lớn (R01)<br>W2. Benchmark chỉ trên một máy; số liệu quy mô là quy đổi (R07)<br>W3. Không có dữ liệu người mua thật; hành vi mô phỏng là giả định tham số<br>W4. Thanh toán mô phỏng — chưa đối mặt độ trễ/lỗi thật của cổng thanh toán<br>W5. Thuật toán tối ưu có thể vượt thời gian cho phép (R05) |
| **Bên ngoài** | **O — Opportunities**<br>O1. Sự cố mở bán tại VN (2023, 2024) cho thấy nhu cầu về hàng đợi ổn định và nhất quán đơn hàng<br>O2. Không tìm thấy công bố về công cụ tái xếp ghế, mô phỏng đợt bán ở các nền tảng đã khảo sát → khoảng trống nghiên cứu<br>O3. Xu hướng quản lý (CMA, chính phủ Anh, FTC) đề cao minh bạch giá và chống đầu cơ → thiết kế minh bạch từ đầu là lợi thế<br>O4. Công cụ mã nguồn mở sẵn có: OR-Tools, k6, Testcontainers | **T — Threats**<br>T1. Đối thủ lớn có thể đã có công cụ nội bộ tương tự nhưng không công bố — khác biệt có thể chỉ là "công khai hóa"<br>T2. Yêu cầu pháp lý về bán lại và định giá thay đổi nhanh (kế hoạch cấm bán lại trên giá gốc tại Anh, 11/2025)<br>T3. Bot ngày càng tinh vi; giải pháp chống bot thương mại nằm ngoài phạm vi<br>T4. Kỳ vọng "50.000 người đồng thời" dễ bị hiểu nhầm là kết quả đã đạt |

## 2. Chiến lược từ SWOT

| Loại | Chiến lược | Hành động cụ thể | Module / tài liệu |
|---|---|---|---|
| SO | Dùng correctness (S2) để giải vấn đề nhất quán đơn hàng (O1) | PoC-01/02 ở Phase 0, BKG + PAY ở Phase 2 | BKG, PAY |
| SO | Dùng thư viện allocation chung (S3) để lấp khoảng trống mô phỏng/phục hồi (O2) | TWN và RCV gọi cùng `allocation` library; dry-run phương án phục hồi | TWN, RCV |
| WO | Giảm rủi ro phạm vi (W1: 466 dòng FEAT sau đặc tả v2) bằng thứ tự 5 phase | Làm tuần tự Phase 1 → 5, lát cắt tối thiểu thay vì kéo cả module lên sớm; Digital Twin và một phần Recovery dời ra sau lõi bán vé | [mvp-scope.md](../17-planning/mvp-scope.md) |
| WO | Bù thiếu dữ liệu thật (W3) bằng tham số hóa minh bạch | Mỗi kịch bản mô phỏng ghi rõ phân phối giả định | TWN |
| ST | Dùng minh bạch (S4) để giảm rủi ro hiểu nhầm (T4) | Mọi báo cáo benchmark ghi cấu hình máy, seed, "quy đổi" | LAB |
| ST | Thiết kế chính sách cấu hình được (S2) trước thay đổi pháp lý (T2) | `resale.max_price_ratio`, `order.max_tickets` là configurable policy | RSL, EVT |
| WT | Timeout + fallback greedy (W5) để không chặn đặt vé khi tải cao | SSA/GSO trả greedy khi quá thời gian | SSA, GSO |
| WT | Không hứa chống bot hoàn toàn (T3) | Rate limit + admission token; mô phỏng bot để đo tác động | WRM, TWN |

## 3. Liên kết rủi ro

Các điểm W và T được theo dõi như rủi ro dự án tại [risk-management.md](../17-planning/risk-management.md). Ánh xạ với rủi ro mindmap: W1 ↔ R01, W5 ↔ R05, W2 ↔ R07; S2 xử lý R02 (bán trùng) và R03 (thanh toán trùng, sát hạn).

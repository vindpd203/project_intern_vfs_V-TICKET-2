# User Stories — MOD-13 Simulation & Performance Laboratory (LAB)

> Epic: **EP-LAB Performance Laboratory**. AC chi tiết: [acceptance-criteria.md](acceptance-criteria.md).
> **DoD chung**: script k6/benchmark nằm trong repo và được review; scenario đăng ký với hash script; chạy được trên môi trường Docker Compose `perf-lab` và/hoặc Testcontainers;
> báo cáo mẫu sinh ra có đủ metadata BR-LAB-003; không có cách nào nhắm vào production (test BR-LAB-001 xanh); tài liệu module cập nhật.

| US | Vai trò / Mong muốn / Mục đích | Diễn giải | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|
| US-LAB-001 | **As an** Operator, **I want** đăng ký kịch bản kiểm thử có version và ngưỡng cố định, **so that** mọi kết quả gắn với một định nghĩa test không thể sửa sau khi chạy | Scenario khóa sau run đầu | FEAT-LAB-001 | Phase 5 (bước 1) | MOD-14 | AC-LAB-001, AC-LAB-002, AC-LAB-021 |
| US-LAB-002 | **As an** Operator, **I want** sinh dataset 50.000 ghế, người dùng và đơn giả bằng seed, **so that** mọi run dùng dữ liệu tái tạo được, không có PII | Dataset tất định, purge được | FEAT-LAB-002 | Phase 5 (bước 1) | MOD-02, MOD-03, MOD-04, MOD-08 (seed qua service) | AC-LAB-003, AC-LAB-004 |
| US-LAB-003 | **As an** Operator, **I want** chạy load test ở mức người dùng đồng thời mục tiêu, **so that** tôi biết độ trễ và tỷ lệ lỗi các luồng đặt vé | Mục tiêu 50.000 đồng thời là mục tiêu nghiên cứu | FEAT-LAB-003 | Phase 5 (bước 1) | US-LAB-001, US-LAB-002 | AC-LAB-005, AC-LAB-018, AC-LAB-020, AC-LAB-023 |
| US-LAB-004 | **As an** Operator, **I want** chạy stress test tăng dần, **so that** tôi biết điểm gãy và cách hệ thống suy giảm | Cần Super Admin duyệt trên môi trường chung | FEAT-LAB-004 | Phase 5 (bước 2) | US-LAB-003, US-LAB-013 | AC-LAB-006, AC-LAB-019 |
| US-LAB-005 | **As an** Operator, **I want** mô phỏng đỉnh mở bán qua waiting room, **so that** tôi chứng minh hệ thống hấp thụ được đột biến truy cập | Mục tiêu 200.000 truy cập khi mở bán | FEAT-LAB-005 | Phase 5 (bước 1) | MOD-05 | AC-LAB-007, AC-LAB-017 |
| US-LAB-006 | **As an** Operator, **I want** chạy soak test nhiều giờ, **so that** tôi phát hiện rò rỉ và tồn đọng job | Drift heap/connection/outbox | FEAT-LAB-006 | Phase 5 (bước 2) | US-LAB-013 | AC-LAB-008, AC-LAB-019 |
| US-LAB-007 | **As an** Operator, **I want** cho 10.000 người cùng giữ một ghế và kiểm tra invariant sau đó, **so that** tôi có bằng chứng không bán trùng ghế, không thanh toán trùng | PoC-01, PoC-02 | FEAT-LAB-007 | Phase 5 (bước 1) | MOD-04, MOD-08, ADR-012 | AC-LAB-009, AC-LAB-010, AC-LAB-025 |
| US-LAB-008 | **As an** Operator, **I want** dừng worker hoặc ngắt DB giữa lúc có tải, **so that** tôi kiểm chứng giao dịch dở dang được phục hồi | Fault catalog | FEAT-LAB-008 | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog) | US-LAB-013 (chỉ khi chạy trên môi trường dùng chung) | AC-LAB-011, AC-LAB-019 |
| US-LAB-009 | **As an** Analyst, **I want** benchmark các thuật toán phân bổ trên cùng dataset và seed, **so that** so sánh tái lập được và có số liệu cho PoC-04/05/06/07 | Có đối chiếu OR-Tools | FEAT-LAB-009 | Phase 5 (bước 1) | MOD-06 SSA, MOD-15 GSO, MOD-19 TWN, MOD-12 RCV | AC-LAB-012 |
| US-LAB-010 | **As an** Operator, **I want** theo dõi metric của run trực tiếp, **so that** tôi dừng sớm run lỗi và biết khi nào máy tạo tải bị bão hòa | Heartbeat runner | FEAT-LAB-010 | Phase 5 (bước 1) | US-LAB-003 | AC-LAB-013, AC-LAB-022, AC-LAB-026 |
| US-LAB-011 | **As an** Analyst, **I want** so sánh run với baseline, **so that** tôi phát hiện hồi quy hiệu năng giữa các commit | Cờ `comparable`, `regression` | FEAT-LAB-011 | Phase 5 (bước 1) | US-LAB-003 | AC-LAB-014, AC-LAB-015 |
| US-LAB-012 | **As an** Operator, **I want** xuất báo cáo có cấu hình máy, dataset, seed, commit và cách quy đổi, **so that** người đọc không nhầm số quy đổi với số đo | R07 | FEAT-LAB-012 | Phase 5 (bước 1) | US-LAB-003 | AC-LAB-016, AC-LAB-017, AC-LAB-024 |
| US-LAB-013 | **As a** Super Admin, **I want** duyệt các run phá hủy trên môi trường dùng chung, **so that** môi trường của nhóm không bị làm hỏng ngoài kế hoạch | Không tự duyệt; duyệt trong hàng chờ của engine phê duyệt MOD-01 (ADR-014) | FEAT-LAB-004, FEAT-LAB-006, FEAT-LAB-008 | Phase 5 (bước 2) | Engine phê duyệt MOD-01 | AC-LAB-019 |
| US-LAB-014 | **As an** Operator, **I want** khai báo tỷ lệ người mua cá nhân, nhóm, bỏ giỏ hàng, thanh toán thất bại trong một kịch bản, **so that** tải gần với hành vi thật và lộ lỗi thu hồi hold | Persona chạy trên API công khai, seed tất định | FEAT-LAB-013 | Phase 5 (bước 2) | US-LAB-001, MOD-08 (cổng mô phỏng) | AC-LAB-027, AC-LAB-028, AC-LAB-029, AC-LAB-030 |
| US-LAB-015 | **As an** Operator, **I want** chạy cùng workload ở 3–6 mức quy mô trong một run, **so that** tôi biết hệ thống mở rộng tuyến tính tới đâu và có cơ sở hợp lệ cho quy đổi | Hiệu suất mở rộng, tài nguyên bão hòa đầu tiên | FEAT-LAB-014 | Phase 5 (bước 2) | US-LAB-003 | AC-LAB-031, AC-LAB-032 |
| US-LAB-016 | **As an** Operator, **I want** hủy một sự kiện tổng hợp có nhiều đơn đã thanh toán và đo luồng hoàn tiền hàng loạt, **so that** tôi chứng minh không hoàn trùng/hoàn vượt ở quy mô mục tiêu 10.000 giao dịch | Qua API thật, không vượt phê duyệt | FEAT-LAB-015 | Phase 5 (bước 2) | US-LAB-002, US-LAB-013 | AC-LAB-033, AC-LAB-034 |
| US-LAB-017 | **As an** Operator, **I want** thấy số ghế bán trùng và số giao dịch ghi trùng ngay trong lúc chạy và sau run, **so that** một hệ thống nhanh nhưng sai không bao giờ được coi là đạt | Bộ đếm phải = 0; "không đo được" khác 0 | FEAT-LAB-016 | Phase 5 (bước 1) | MOD-04, MOD-08, MOD-09 (truy vấn chỉ-đọc) | AC-LAB-039, AC-LAB-040 |
| US-LAB-018 | **As an** Operator, **I want** tiêm lỗi khởi động lại server, cổng thanh toán chậm, webhook trùng và tồn đọng hàng đợi, **so that** tôi kiểm chứng giao dịch dở dang được phục hồi đúng | Mở rộng fault catalog | FEAT-LAB-008 | Phase 5 (bước 2) | US-LAB-008, MOD-14 | AC-LAB-035, AC-LAB-036, AC-LAB-037, AC-LAB-038 |
| US-LAB-019 | **As an** Analyst, **I want** xem thông lượng giao dịch nghiệp vụ tách khỏi RPS, **so that** tôi không nhầm request lỗi/đọc với giao dịch hoàn tất | hold/s, đơn PAID/s, refund/s… | FEAT-LAB-010 | Phase 5 (bước 2) | US-LAB-010 | AC-LAB-041 |
| US-LAB-020 | **As an** Analyst, **I want** xuất báo cáo so sánh nhóm run trước và sau một tối ưu, **so that** quyết định kỹ thuật (ADR) có bằng chứng tái lập | Có `optimizationRef`, cảnh báo khi không so sánh được | FEAT-LAB-011 | Phase 5 (bước 2) | US-LAB-011 | AC-LAB-042 |
| US-LAB-021 | **As an** Operator, **I want** sinh dataset có nhiều sự kiện, hạng vé, ghế khóa/bảo trì/để dành và đơn ở nhiều trạng thái, **so that** kịch bản kiểm thử phản ánh dữ liệu vận hành thật | Trạng thái động chỉ qua luồng thật | FEAT-LAB-002 | Phase 5 (bước 2) | US-LAB-002 | AC-LAB-043 |

## Phân bổ theo release

| Release | Stories |
|---|---|
| Trước Phase 5 (PoC, dùng khung kiểm thử nền tảng từ Phase 1 — Jest, Testcontainers, k6 chạy CLI; chưa có control plane LAB) | Kịch bản PoC-01/02/04/05/07 tương ứng US-LAB-002, 007, 009; kết quả được import vào LAB khi module sẵn sàng (API-LAB-015 ingest offline) |
| Phase 5 (bước 1) | US-LAB-001, 002, 003, 005, 007, 008 (2 loại lỗi), 009, 010, 011, 012, 017 |
| Phase 5 (bước 2) | US-LAB-004, 006, 008 (đầy đủ), 013, 014, 015, 016, 018, 019, 020, 021 |

# User Stories — MOD-19 Event Digital Twin (TWN)

> Epic: **EP-TWN Event Digital Twin**. AC chi tiết (Given/When/Then) tại [acceptance-criteria.md](acceptance-criteria.md).
> **DoD chung** cho mọi story: code + unit test (Jest) cho engine; integration test với Testcontainers PostgreSQL chứng minh không ghi schema vận hành;
> test tái lập (cùng seed → cùng hash) xanh; API theo [api-specification.md](api-specification.md); audit log cho hành động ghi; tài liệu module cập nhật; review được duyệt.

| US | Vai trò / Mong muốn / Mục đích | Diễn giải | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|
| US-TWN-001 | **As an** Organizer, **I want** tạo kịch bản mô phỏng từ suất diễn của tôi, **so that** tôi thử chính sách bán vé mà không ảnh hưởng khách thật | Kịch bản là bản sao số của suất diễn, chụp trạng thái ghế và chính sách hiện hành | FEAT-TWN-001 | Phase 5 | MOD-02, MOD-03, MOD-04 | AC-TWN-001, AC-TWN-002, AC-TWN-027 |
| US-TWN-002 | **As an** Analyst, **I want** cấu hình tỷ lệ khách lẻ/nhóm/VIP và độ nhạy giá/vị trí, **so that** mô phỏng phản ánh đúng tệp khách | Bao gồm bỏ hàng đợi, bỏ giỏ, thanh toán lỗi | FEAT-TWN-002 | Phase 5 | US-TWN-001 | AC-TWN-003, AC-TWN-004 |
| US-TWN-003 | **As an** Organizer, **I want** chạy mô phỏng mở bán và xem lấp đầy, ghế lẻ, chuyển đổi, **so that** tôi chọn cấu hình bán phù hợp | Engine dùng cùng thư viện allocation như vận hành | FEAT-TWN-003 | Phase 5 | US-TWN-001, MOD-06 | AC-TWN-005, AC-TWN-006, AC-TWN-024, AC-TWN-025 |
| US-TWN-004 | **As an** Operator, **I want** mô phỏng tốc độ admission của phòng chờ, **so that** tôi chọn tốc độ không làm quá tải hệ thống mà khách không chờ quá lâu | KPI thời gian chờ p50/p95, tỷ lệ bỏ hàng đợi | FEAT-TWN-004 | Phase 5 | MOD-05 | AC-TWN-007 |
| US-TWN-005 | **As an** Organizer, **I want** xem doanh thu mô phỏng theo hạng vé và thời gian, **so that** tôi dự báo doanh thu trước khi mở bán | Có doanh thu mất do bỏ giỏ/thanh toán lỗi | FEAT-TWN-005 | Phase 5 | US-TWN-003 | AC-TWN-008 |
| US-TWN-006 | **As an** Analyst, **I want** lập lịch thay đổi giá trong mô phỏng, **so that** tôi so sánh chiến lược giá | Sandbox, không đổi giá thật | FEAT-TWN-006 | Phase 5 | MOD-07 | AC-TWN-009 |
| US-TWN-007 | **As an** Operator, **I want** tiêm sự cố (đóng khu vực ghế, Redis down, DB quá tải…) vào mô phỏng, **so that** tôi biết tác động trước khi nó xảy ra thật | Sự cố hạ tầng là suy giảm có tham số | FEAT-TWN-007 | Phase 5 | US-TWN-003 | AC-TWN-010, AC-TWN-012, AC-TWN-023 |
| US-TWN-008 | **As a** Venue Manager, **I want** mô phỏng một sơ đồ nháp, **so that** tôi đánh giá bố trí trước khi publish | Không thay đổi dữ liệu sơ đồ | FEAT-TWN-008 | Phase 5 | MOD-03 | AC-TWN-013 |
| US-TWN-009 | **As an** Analyst, **I want** đổi tốc độ mô phỏng (1×…MAX), **so that** tôi vừa quan sát vừa lấy kết quả nhanh | Tốc độ không đổi kết quả | FEAT-TWN-009 | Phase 5 | US-TWN-003 | AC-TWN-014 |
| US-TWN-010 | **As an** Analyst, **I want** tạm dừng và tiếp tục mô phỏng, **so that** tôi xem trạng thái sơ đồ tại một thời điểm | Chịu được restart worker | FEAT-TWN-010 | Phase 5 | US-TWN-003 | AC-TWN-015, AC-TWN-016, AC-TWN-026 |
| US-TWN-011 | **As an** Analyst, **I want** chạy lại run với cùng seed và được kết quả y hệt, **so that** kết quả kiểm chứng được | PoC-07 simulator tất định | FEAT-TWN-011 | Phase 5 | US-TWN-003 | AC-TWN-017, AC-TWN-018 |
| US-TWN-012 | **As an** Organizer, **I want** so sánh 2–4 kịch bản cạnh nhau, **so that** tôi chọn phương án tốt nhất | Cảnh báo khi không so sánh trực tiếp được | FEAT-TWN-012 | Phase 5 | US-TWN-003 | AC-TWN-019, AC-TWN-020 |
| US-TWN-013 | **As an** Analyst, **I want** thay một tham số và xem chênh lệch so với baseline, **so that** tôi biết tác động riêng của thay đổi đó | Cùng seed (common random numbers) | FEAT-TWN-013 | Phase 5 | US-TWN-012 | AC-TWN-021 |
| US-TWN-014 | **As an** Organizer, **I want** xuất báo cáo mô phỏng, **so that** tôi lưu hồ sơ quyết định và chia sẻ | Có metadata tái lập và nhãn "mô phỏng" | FEAT-TWN-014 | Phase 5 | US-TWN-003 | AC-TWN-022 |
| US-TWN-015 | **As an** Operator, **I want** dry-run phương án phục hồi trước khi gửi duyệt, **so that** Organizer duyệt dựa trên kết quả mô phỏng | MOD-12 nhận kết quả qua `simulation.run.completed` | FEAT-TWN-007 | Phase 5 | MOD-12 | AC-TWN-011 |
| US-TWN-016 | **As an** Analyst, **I want** sinh một tập khách hàng giả lập có quy mô và phân phối ngân sách, cỡ nhóm, hạng ưa thích, **so that** kịch bản mở bán có nhu cầu sát thực tế mà không dùng dữ liệu khách thật | Ghim seed để mọi run dùng cùng tập khách; preview trước khi chạy | FEAT-TWN-015 | Phase 5 | US-TWN-002 | AC-TWN-029, AC-TWN-030 |
| US-TWN-017 | **As an** Organizer, **I want** mô phỏng mở thêm ghế để dành hoặc rút bớt ghế khỏi bán, **so that** tôi biết nên mở thêm/giữ lại bao nhiêu ghế | Chỉ trong mô hình; ghế đã bán không bị rút | FEAT-TWN-016 | Phase 5 | US-TWN-003, MOD-03 | AC-TWN-033, AC-TWN-034 |
| US-TWN-018 | **As an** Organizer, **I want** so sánh chiến lược phân bổ ghế (khách tự chọn, đề xuất, tối ưu toàn cục), **so that** tôi chọn chiến lược ít ghế lẻ và giữ nhóm ngồi liền | Cùng seed, dùng thư viện thật của MOD-06/15/17 | FEAT-TWN-017 | Phase 5 | US-TWN-013, MOD-06, MOD-15 | AC-TWN-035 |
| US-TWN-019 | **As an** Organizer, **I want** thấy doanh thu ròng sau chi phí và tác động tới khách (thời gian chờ, không mua được, nhóm bị tách) của từng kịch bản, **so that** tôi không chọn phương án chỉ vì doanh thu cao | Chi phí do tôi nhập; số tiền nguyên VND | FEAT-TWN-018 | Phase 5 | US-TWN-012 | AC-TWN-037 |
| US-TWN-020 | **As an** Analyst, **I want** chạy lặp một kịch bản với nhiều seed và xem khả năng vượt ngưỡng rủi ro, **so that** tôi biết kết quả dao động thế nào | Ước lượng trên mô hình | FEAT-TWN-019 | Phase 5 | US-TWN-011 | AC-TWN-038 |
| US-TWN-021 | **As an** Organizer, **I want** hệ thống xếp hạng các kịch bản theo trọng số và ràng buộc của tôi kèm giải thích, **so that** tôi ra quyết định nhanh mà vẫn hiểu lý do | Đề xuất, không tự quyết | FEAT-TWN-020 | Phase 5 | US-TWN-019 | AC-TWN-039 |
| US-TWN-022 | **As an** Organizer, **I want** xem lại toàn bộ lịch sử mô phỏng và quyết định của sự kiện, **so that** tôi có hồ sơ vì sao chọn cấu hình hiện tại | Gồm cả yêu cầu chuyển cấu hình | FEAT-TWN-021 | Phase 5 | US-TWN-003 | AC-TWN-040 |
| US-TWN-023 | **As an** Organizer, **I want** gửi cấu hình đã được đề xuất sang sự kiện thật để phê duyệt, **so that** không phải nhập tay lại và có dấu vết phê duyệt | Qua engine phê duyệt MOD-01; module đích tự áp dụng | FEAT-TWN-022 | Phase 5 | US-TWN-021, MOD-01 | AC-TWN-041, AC-TWN-042, AC-TWN-043, AC-TWN-044 |
| US-TWN-024 | **As an** Organizer, **I want** bản sao số tự chép cấu hình sự kiện, sơ đồ, giá và cấu hình mở bán hiện hành, **so that** kịch bản xuất phát đúng từ sự kiện thật | Snapshot bất biến, ghi version nguồn | FEAT-TWN-001 | Phase 5 | US-TWN-001 | AC-TWN-028 |
| US-TWN-025 | **As an** Organizer, **I want** mô phỏng hủy/hoãn suất diễn và lượng hoàn tiền phát sinh, **so that** tôi chuẩn bị ngân sách và phương án thay thế | Chỉ ước tính, không tạo hoàn tiền thật | FEAT-TWN-007 | Phase 5 | US-TWN-007 | AC-TWN-036 |
| US-TWN-026 | **As an** Operator, **I want** mô phỏng các chính sách hàng đợi (FIFO, lottery, time window, quota…) và tỷ lệ bỏ hàng đợi, **so that** tôi chọn chính sách cân bằng giữa công bằng và thời gian chờ | Dùng bộ đánh giá chính sách của MOD-16 | FEAT-TWN-004, FEAT-TWN-002 | Phase 5 | US-TWN-004, MOD-16 | AC-TWN-031, AC-TWN-032 |

## Phân bổ story theo release

| Release | Stories |
|---|---|
| Phase 5 — lõi (trước đây "MVP": mindmap gốc (đánh số cũ) M16 [MVP lõi], giai đoạn M3–M4 "Event Simulation") | US-TWN-001, 002, 003, 004, 005, 007 (đóng khu vực ghế), 009, 010, 011, 012, 014, 015, 016, 018, 019, 021, 023, 024 |
| Phase 5 — mở rộng (trước đây "P1") | US-TWN-006, 007 (sự cố hạ tầng), 008, 013, 017, 020, 022, 025, 026 |

Ghi chú: theo đặc tả v2, Digital Twin chuyển từ "MVP lõi" của mindmap gốc sang Phase 5 (sau các phase bán vé và tối ưu ghế). US-TWN-015 (dry-run cho MOD-12) vì vậy chỉ khả dụng từ Phase 5, trong khi MOD-12 thuộc Phase 4 — xem [dependencies.md §3](dependencies.md#3-downstream).

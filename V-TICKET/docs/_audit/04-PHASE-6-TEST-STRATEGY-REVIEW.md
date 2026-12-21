# 04 PHASE 6 TEST STRATEGY REVIEW

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## QA · có thể bắt đầu từng lớp

14-testing/test-strategy §§1–10 có mục tiêu, pyramid, quy ước ID, môi trường, entry/exit, mức lỗi, hồi quy và kiểm invariant. Dùng unit cho policy và thuật toán, integration PostgreSQL thật cho constraint, quyền và giao dịch, API cho status/schema, Playwright cho hành trình J01–14, k6 cho tải. Không cần tỷ lệ pyramid cố định. PostgreSQL service theo D-VS-12 thắng ghi chú Testcontainers cũ. Không thay DB bằng mock khi kiểm lock. Chỉ dùng adapter mô phỏng để điều khiển timeout và callback. Tránh lặp mọi tổ hợp policy trên trình duyệt.

## Điều kiện chạy và kết luận

Dev chuẩn bị seed tất định theo run, hai tenant, Customer A/B, Staff khác cổng, suất ON_SALE và bản đồ cố định. QA kiểm DB riêng đã migrate, dọn theo run, không tái dùng dữ liệu thật. J03 dùng clock trang và BE nhưng clock DB sau khóa cần fixture TTL ngắn và xác nhận serverNow, tránh sleep cố định. Auth kiểm token hết hạn/reuse, SEC và TC-GEN-015/016, object khác tenant, route chưa khai quyền, SoD, PII và giới hạn tần suất. FE kiểm loading, lỗi 409, reconnect và thao tác bàn phím. Không kiểm thử tấn công.

Đề xuất PASS khi đúng response và hậu điều kiện DB/outbox, FAIL khi một invariant sai, BLOCKED khi thiếu setup hoặc ADR. TC-BKG-001 đo TTL 300 giây và version, nhưng TC-BKG-032 còn mâu thuẫn. Với AC định tính như ổn định ở L4, yêu cầu chốt cửa sổ, số admit và tiêu chí bão hòa trước chạy. Ghi lỗi theo severity §7, SHA, seed, trace đã lọc, expected/actual, owner, fix và retest cùng seed rồi hồi quy theo module. Thiếu manifest chứng minh đóng lỗi. Không có quyền miễn INV cho Admin.

## Sự cố

failure-simulation F01 DB chậm, F02 DB down, F03 Redis nếu áp dụng. Kiểm timeout có giới hạn, rollback sạch, ready 503, cache không cấp ghế. Thử dừng relay sau commit, restart phát lại không trùng, provider timeout truy vấn trạng thái trước retry, mất WS lấy snapshot, dừng sweeper theo dõi RB-04. Mỗi ca cần baseline, mốc tiêm lỗi, tiêu chí dừng, dọn dữ liệu, thời gian hội tụ và bằng chứng sau phục hồi. Giao Operator giám sát và QA đối chiếu. Drill ngoài demo.

23/23 nhóm C4 có ít nhất một FEAT và TC đại diện theo RTM (bảng 11), không chứng minh đủ E2E hoặc đủ nhánh. Mẫu 10 luồng từ chọn ghế tới hoàn tiền tương ứng dòng 11–20 bảng đó cũng có 10/10 liên kết. Không có kết quả chạy theo luồng.

## Rà từng feature theo Then

Trích được vế Then cho 1.006 AC riêng biệt từ mục hoặc bảng của module. Một AC có thể liên kết nhiều FEAT. Đây là dấu hiệu để chọn ca review, chữ hoa có thể chỉ là tên API, con số chưa chắc là ngưỡng. Không tự chấm AC đạt theo từ khóa. AC-SSA-032 cần kiểm pseudonym ổn định bằng cùng input trong phạm vi seed đã định, không lộ PII. AC-LAB-007 cần định nghĩa khi nào hàng đợi trở lại ổn định và giữ NOT_VERIFIED nếu dưới 200.000. AC-BKG-018 ghi 409/503, khác C01. Đề nghị ghi A giữ A01, B cùng suất bị 409, chủ A không đổi và đúng một item active khi không quá tải.

| Feature | AC | Số liên kết | Dấu hiệu trong Then | Kiểm tiếp |
|---|---|---|---|---|
| FEAT-ACC-001 | AC-ACC-001, 002 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-002 | AC-ACC-003, 004, 029 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-003 | AC-ACC-005, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-004 | AC-ACC-006, 007 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-005 | AC-ACC-008 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-006 | AC-ACC-009, 010 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-007 | AC-ACC-011, 012 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-008 | AC-ACC-013, 014 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-009 | AC-ACC-015, 031 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-010 | AC-ACC-016 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-ACC-011 | AC-ACC-017, 018, 032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-012 | AC-ACC-019, 020, 033 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-013 | AC-ACC-021, 022, 034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-014 | AC-ACC-023..025, 035 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-015 | AC-ACC-026, 027, 036 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-016 | AC-ACC-028, 037 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-ACC-017 | AC-ACC-038, 039 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-018 | AC-ACC-040, 041 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-019 | AC-ACC-042 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-020 | AC-ACC-043 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-021 | AC-ACC-044, 045 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-022 | AC-ACC-046 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-023 | AC-ACC-047 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-ACC-024 | AC-ACC-048 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-025 | AC-ACC-049 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-026 | AC-ACC-050 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-027 | AC-ACC-051 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-028 | AC-ACC-052, 053, 056 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-ACC-029 | AC-ACC-054, 055 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-001 | AC-EVT-001, 002 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-002 | AC-EVT-003, 004 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-003 | AC-EVT-005 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-004 | AC-EVT-006, 007 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-005 | AC-EVT-008, 009, 043, 064 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-006 | AC-EVT-010, 063 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-007 | AC-EVT-011, 012 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-008 | AC-EVT-013, 014, 049 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-009 | AC-EVT-015 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-010 | AC-EVT-016, 017, 052, 058 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-011 | AC-EVT-018, 019, 061 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-012 | AC-EVT-020, 021, 062 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-013 | AC-EVT-022, 023 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-014 | AC-EVT-024..026, 060 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-015 | AC-EVT-027, 028, 058, 059 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-016 | AC-EVT-029, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-017 | AC-EVT-031, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-018 | AC-EVT-033 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-019 | AC-EVT-034 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-020 | AC-EVT-035 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-021 | AC-EVT-036 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-022 | AC-EVT-037 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-023 | AC-EVT-038 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-024 | AC-EVT-039 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-025 | AC-EVT-040 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-026 | AC-EVT-041, 042 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-027 | AC-EVT-044 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-028 | AC-EVT-045, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-029 | AC-EVT-047 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-030 | AC-EVT-048 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-031 | AC-EVT-050, 051 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-032 | AC-EVT-053, 057 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-033 | AC-EVT-054 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-034 | AC-EVT-055 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-EVT-035 | AC-EVT-056 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-001 | AC-MAP-001 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-002 | AC-MAP-002 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-MAP-003 | AC-MAP-003, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-004 | AC-MAP-004, 028, 046 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-005 | AC-MAP-005 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-006 | AC-MAP-006 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-007 | AC-MAP-007, 050 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-008 | AC-MAP-008 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-009 | AC-MAP-009 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-MAP-010 | AC-MAP-010, 047 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-011 | AC-MAP-011, 029, 048 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-012 | AC-MAP-012 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-MAP-013 | AC-MAP-013 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-MAP-014 | AC-MAP-014 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-015 | AC-MAP-015 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-016 | AC-MAP-016 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-017 | AC-MAP-017 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-MAP-018 | AC-MAP-018, 052 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-019 | AC-MAP-019, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-020 | AC-MAP-020, 028 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-021 | AC-MAP-021 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-022 | AC-MAP-022, 051 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-023 | AC-MAP-023, 026, 027 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-024 | AC-MAP-024, 029, 044 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-025 | AC-MAP-025, 049 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-026 | AC-MAP-031, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-027 | AC-MAP-033 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-028 | AC-MAP-034 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-029 | AC-MAP-035 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-030 | AC-MAP-036 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-031 | AC-MAP-037 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-032 | AC-MAP-038 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-033 | AC-MAP-039 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-034 | AC-MAP-040 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-035 | AC-MAP-041 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-036 | AC-MAP-042 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-037 | AC-MAP-043 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-038 | AC-MAP-044 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-MAP-039 | AC-MAP-045 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-001 | AC-BKG-001, 002 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-002 | AC-BKG-003..006, 031 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-003 | AC-BKG-007, 008 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-004 | AC-BKG-009 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-BKG-005 | AC-BKG-010, 011, 032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-006 | AC-BKG-012, 033 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-007 | AC-BKG-013, 014, 034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-008 | AC-BKG-015 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-009 | AC-BKG-016, 030, 035 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-010 | AC-BKG-017, 036 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-011 | AC-BKG-004, 018, 037 | 3 | mã/số, trạng thái, phủ định | 006 · sai khác 503 |
| FEAT-BKG-012 | AC-BKG-019, 020, 038 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-013 | AC-BKG-021, 039 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-BKG-014 | AC-BKG-022, 023, 040 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-015 | AC-BKG-024, 025, 029, 041 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-016 | AC-BKG-026, 042 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-017 | AC-BKG-027, 043 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-018 | AC-BKG-028, 044 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-019 | AC-BKG-045, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-020 | AC-BKG-047 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-021 | AC-BKG-048, 049 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-022 | AC-BKG-050 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-023 | AC-BKG-051 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-024 | AC-BKG-052 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-025 | AC-BKG-053 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-026 | AC-BKG-054, 055 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-027 | AC-BKG-056, 057 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-028 | AC-BKG-058 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-BKG-029 | AC-BKG-059, 060 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-001 | AC-WRM-001, 002 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-002 | AC-WRM-003, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-003 | AC-WRM-004 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-004 | AC-WRM-005 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-WRM-005 | AC-WRM-006, 007, 031 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-006 | AC-WRM-008 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-007 | AC-WRM-009, 010, 032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-008 | AC-WRM-011, 012 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-WRM-009 | AC-WRM-013, 014, 034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-010 | AC-WRM-015, 020, 033 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-011 | AC-WRM-016, 017 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-012 | AC-WRM-018, 019 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-013 | AC-WRM-021 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-014 | AC-WRM-022, 023 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-015 | AC-WRM-024 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-WRM-016 | AC-WRM-025, 026 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-017 | AC-WRM-027, 028 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-WRM-018 | AC-WRM-029 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-001 | AC-SSA-001..003, 050 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-002 | AC-SSA-004, 005 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-003 | AC-SSA-006..009, 053 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-004 | AC-SSA-008, 010, 011 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-005 | AC-SSA-012, 013 | 2 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-SSA-006 | AC-SSA-013, 014, 040 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-007 | AC-SSA-015..017, 044 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-008 | AC-SSA-018, 019, 052 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-009 | AC-SSA-003, 020..023, 051 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-010 | AC-SSA-023..025, 034, 050 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-011 | AC-SSA-026..029 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-012 | AC-SSA-030, 031 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-SSA-013 | AC-SSA-032..034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-014 | AC-SSA-035..038 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-015 | AC-SSA-039..042 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-016 | AC-SSA-043, 044 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-017 | AC-SSA-045, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-SSA-018 | AC-SSA-047..049 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-001 | AC-PRC-001, 002, 056 | 3 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-002 | AC-PRC-003, 004, 028 | 3 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-003 | AC-PRC-005, 006, 045 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-004 | AC-PRC-007, 044 | 2 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-005 | AC-PRC-008, 009, 032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-006 | AC-PRC-010..012, 030 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-007 | AC-PRC-013, 014, 051 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-008 | AC-PRC-015..018, 029, 031 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-009 | AC-PRC-036 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-010 | AC-PRC-019 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-011 | AC-PRC-020, 037 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-012 | AC-PRC-021, 038 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-013 | AC-PRC-022..024 | 3 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-014 | AC-PRC-025..027 | 3 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-015 | AC-PRC-033, 034 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-016 | AC-PRC-035 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-017 | AC-PRC-042, 043 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-018 | AC-PRC-046 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-019 | AC-PRC-047 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-020 | AC-PRC-048, 049, 057 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-021 | AC-PRC-050 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-022 | AC-PRC-052 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-PRC-023 | AC-PRC-053 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-024 | AC-PRC-054 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-025 | AC-PRC-055, 057 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PRC-026 | AC-PRC-039..041 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-001 | AC-PAY-001, 002 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-002 | AC-PAY-003..006, 060 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-003 | AC-PAY-007, 009 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-004 | AC-PAY-008, 009, 061 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-005 | AC-PAY-010..012, 062, 063 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-006 | AC-PAY-013, 014, 064 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-007 | AC-PAY-015..017, 065 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-008 | AC-PAY-018, 019, 066 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-009 | AC-PAY-020, 021 | 2 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-010 | AC-PAY-022, 023, 026, 067, 068 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-011 | AC-PAY-024..026, 069..071 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-012 | AC-PAY-027, 028, 072, 073 | 4 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-013 | AC-PAY-029..031, 074 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-014 | AC-PAY-032..034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-015 | AC-PAY-035, 036 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-016 | AC-PAY-037, 038 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-017 | AC-PAY-039..042 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-018 | AC-PAY-043, 044 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-019 | AC-PAY-045, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-020 | AC-PAY-047..049 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-021 | AC-PAY-050, 051 | 2 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-022 | AC-PAY-052, 053 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-023 | AC-PAY-054 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-024 | AC-PAY-055..057 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-PAY-025 | AC-PAY-058, 059 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-001 | AC-TKT-001, 002 | 2 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TKT-002 | AC-TKT-003, 004, 025, 060 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-003 | AC-TKT-005 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-004 | AC-TKT-006, 007, 026 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-005 | AC-TKT-008, 009, 045 | 3 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-006 | AC-TKT-010, 011 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-007 | AC-TKT-012, 013 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TKT-008 | AC-TKT-014, 015 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-009 | AC-TKT-016, 017, 061 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-010 | AC-TKT-018..020, 037..040 | 7 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-011 | AC-TKT-021, 022, 046 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-012 | AC-TKT-023, 024, 049 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-013 | AC-TKT-027, 028 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-014 | AC-TKT-029, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-015 | AC-TKT-031, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-016 | AC-TKT-033, 034 | 2 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-TKT-017 | AC-TKT-035, 036 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-018 | AC-TKT-041, 042 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-019 | AC-TKT-043, 044 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-020 | AC-TKT-047, 048 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-021 | AC-TKT-050, 051 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-022 | AC-TKT-052, 053 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-023 | AC-TKT-054, 055 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-024 | AC-TKT-056 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-025 | AC-TKT-057 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TKT-026 | AC-TKT-058 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TKT-027 | AC-TKT-059 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-001 | AC-RSL-001..004, 007, 031 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-002 | AC-RSL-005, 032, 040 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-003 | AC-RSL-003, 006, 007, 031 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-004 | AC-RSL-001, 008, 029 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-005 | AC-RSL-013, 017 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-006 | AC-RSL-009..012, 014, 030, 032 | 7 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-007 | AC-RSL-015, 047 | 2 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-008 | AC-RSL-015, 016 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-009 | AC-RSL-015, 016 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-010 | AC-RSL-018..020, 033 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-011 | AC-RSL-021..024, 045, 046 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-012 | AC-RSL-025..027, 043 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-013 | AC-RSL-034 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-014 | AC-RSL-039 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-015 | AC-RSL-035..038 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-016 | AC-RSL-041 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-017 | AC-RSL-042..044, 049 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RSL-018 | AC-RSL-048 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-001 | AC-AIM-001, 002, 027 | 3 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-002 | AC-AIM-003 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-AIM-003 | AC-AIM-004 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-004 | AC-AIM-005, 006, 029, 030 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-005 | AC-AIM-007, 008, 025, 026, 028..031 | 8 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-006 | AC-AIM-009, 026, 032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-007 | AC-AIM-010, 026 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-AIM-008 | AC-AIM-011, 012, 034 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-009 | AC-AIM-013..015, 030, 033 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-010 | AC-AIM-016, 017, 028 | 3 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-AIM-011 | AC-AIM-018 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-012 | AC-AIM-019, 020 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-013 | AC-AIM-021..025, 052 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-014 | AC-AIM-035 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-015 | AC-AIM-036 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-016 | AC-AIM-037 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-AIM-017 | AC-AIM-038 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-018 | AC-AIM-039 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-019 | AC-AIM-040 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-AIM-020 | AC-AIM-041, 042 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-021 | AC-AIM-043, 044 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-022 | AC-AIM-045 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-023 | AC-AIM-046 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-024 | AC-AIM-047, 048 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-025 | AC-AIM-049 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-AIM-026 | AC-AIM-048, 050, 051 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-001 | AC-RCV-001..003, 051 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-002 | AC-RCV-004, 056 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-RCV-003 | AC-RCV-005 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-004 | AC-RCV-006, 052 | 2 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-005 | AC-RCV-007, 008, 029, 052 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-006 | AC-RCV-009 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-007 | AC-RCV-010, 047 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-008 | AC-RCV-011 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-RCV-009 | AC-RCV-012, 049, 050 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-010 | AC-RCV-013, 050 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-011 | AC-RCV-014, 015, 055 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-012 | AC-RCV-016..018, 030, 047 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-013 | AC-RCV-019, 020, 048 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-014 | AC-RCV-021..023, 045 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-015 | AC-RCV-024, 045, 046 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-016 | AC-RCV-025 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-RCV-017 | AC-RCV-026, 049, 053 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-018 | AC-RCV-027, 028, 054 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-019 | AC-RCV-031 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-020 | AC-RCV-032, 033 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-021 | AC-RCV-034 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-022 | AC-RCV-035 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-023 | AC-RCV-036 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-024 | AC-RCV-037, 038 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-025 | AC-RCV-039 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-026 | AC-RCV-040, 041 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-027 | AC-RCV-042, 043 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-RCV-028 | AC-RCV-044 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-001 | AC-LAB-001, 002, 021 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-002 | AC-LAB-003, 004, 043 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-003 | AC-LAB-005, 018, 020, 023 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-004 | AC-LAB-006, 019 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-005 | AC-LAB-007, 017 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-LAB-006 | AC-LAB-008, 019 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-007 | AC-LAB-009, 010, 025 | 3 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-LAB-008 | AC-LAB-011, 019, 035..038 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-009 | AC-LAB-012, 021 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-010 | AC-LAB-013, 022, 026, 041 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-011 | AC-LAB-014, 015, 042 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-012 | AC-LAB-016, 017, 024 | 3 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-013 | AC-LAB-027..030 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-014 | AC-LAB-031, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-015 | AC-LAB-033, 034 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-LAB-016 | AC-LAB-039, 040 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-001 | AC-OPS-001, 033 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-002 | AC-OPS-002 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-003 | AC-OPS-003 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-004 | AC-OPS-004, 034 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-005 | AC-OPS-005 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-006 | AC-OPS-006 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-007 | AC-OPS-007, 016 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-008 | AC-OPS-008 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-009 | AC-OPS-009, 017 | 2 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-010 | AC-OPS-010 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-011 | AC-OPS-011, 017 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-012 | AC-OPS-012, 018 | 2 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-OPS-013 | AC-OPS-013, 035 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-014 | AC-OPS-014 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-015 | AC-OPS-015 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-016 | AC-OPS-019 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-017 | AC-OPS-020 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-018 | AC-OPS-021 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-019 | AC-OPS-022 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-020 | AC-OPS-023 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-021 | AC-OPS-024 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-022 | AC-OPS-025 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-023 | AC-OPS-026 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-024 | AC-OPS-027 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-025 | AC-OPS-028 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-026 | AC-OPS-029 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-027 | AC-OPS-030 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-028 | AC-OPS-031 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-OPS-029 | AC-OPS-032 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-001 | AC-GSO-001..006, 034, 035, 048 | 9 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-002 | AC-GSO-007, 008, 039 | 3 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-003 | AC-GSO-009, 010, 033, 036, 039 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-004 | AC-GSO-011, 012, 036, 037 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-005 | AC-GSO-013, 047 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-006 | AC-GSO-014, 015, 037 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-007 | AC-GSO-016, 038 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-008 | AC-GSO-017, 018 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-009 | AC-GSO-019, 020 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-010 | AC-GSO-021..023, 036, 046 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-011 | AC-GSO-024..026 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-012 | AC-GSO-027..029, 034, 039, 048 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-013 | AC-GSO-030..032 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-014 | AC-GSO-040 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-015 | AC-GSO-041 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-016 | AC-GSO-042 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-017 | AC-GSO-043 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-018 | AC-GSO-044 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-GSO-019 | AC-GSO-045 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-001 | AC-FAE-001, 002 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-002 | AC-FAE-003..005 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-003 | AC-FAE-006, 007 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-004 | AC-FAE-008, 009, 047 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-005 | AC-FAE-010, 011 | 2 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-FAE-006 | AC-FAE-012, 013, 031 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-007 | AC-FAE-014, 015 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-008 | AC-FAE-016..018, 048 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-009 | AC-FAE-019, 020 | 2 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-010 | AC-FAE-021, 022, 045, 046 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-011 | AC-FAE-005, 023..025 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-012 | AC-FAE-026..028 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-013 | AC-FAE-029, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-014 | AC-FAE-031, 032 | 2 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-015 | AC-FAE-033..035, 037 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-016 | AC-FAE-036, 037 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-017 | AC-FAE-038, 039 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-018 | AC-FAE-040, 041 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-FAE-019 | AC-FAE-042, 043 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FAE-020 | AC-FAE-044 | 1 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-FRG-001 | AC-FRG-001..003, 022..024, 031 | 7 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-002 | AC-FRG-004..006, 022, 025 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-003 | AC-FRG-007, 008, 026 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-004 | AC-FRG-009, 010 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-FRG-005 | AC-FRG-011, 012 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-006 | AC-FRG-013..015, 027, 028 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-007 | AC-FRG-016, 017, 029 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-008 | AC-FRG-018, 019 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-009 | AC-FRG-025, 030, 031 | 3 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-010 | AC-FRG-032, 033 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-011 | AC-FRG-028, 034, 035 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-FRG-012 | AC-FRG-036, 037 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-001 | AC-REC-001, 002, 024 | 3 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-002 | AC-REC-003..005 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-003 | AC-REC-006..008 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-004 | AC-REC-009..011, 021, 022, 024 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-005 | AC-REC-012, 013, 023, 038 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-006 | AC-REC-014, 015, 025..028 | 6 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-007 | AC-REC-016, 017, 031 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-008 | AC-REC-018..020 | 3 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-009 | AC-REC-029, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-010 | AC-REC-032, 033 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-REC-011 | AC-REC-034..037 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-001 | AC-TWN-001, 002, 023, 027, 028 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-002 | AC-TWN-003, 004, 031 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-003 | AC-TWN-005, 006, 024, 025 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-004 | AC-TWN-007, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-005 | AC-TWN-008 | 1 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TWN-006 | AC-TWN-009 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-007 | AC-TWN-010..012, 023, 036 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-008 | AC-TWN-013 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-009 | AC-TWN-014 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-TWN-010 | AC-TWN-015, 016, 026 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-011 | AC-TWN-017, 018 | 2 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-012 | AC-TWN-019, 020, 045 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-013 | AC-TWN-021 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-014 | AC-TWN-022, 046 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-015 | AC-TWN-029, 030 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-016 | AC-TWN-033, 034 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-017 | AC-TWN-035 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-TWN-018 | AC-TWN-037 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-019 | AC-TWN-038 | 1 | mã/số, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-020 | AC-TWN-039 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-021 | AC-TWN-040 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TWN-022 | AC-TWN-041..044 | 4 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-001 | AC-TTM-001, 002, 027 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-002 | AC-TTM-003, 004, 027 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-003 | AC-TTM-005 | 1 | trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-004 | AC-TTM-006, 007, 042 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-005 | AC-TTM-008, 033 | 2 | trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TTM-006 | AC-TTM-009..011 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-007 | AC-TTM-012, 038 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-008 | AC-TTM-013 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-009 | AC-TTM-014 | 1 | phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-010 | AC-TTM-015..019, 024, 039 | 7 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-011 | AC-TTM-020 | 1 | đọc thủ công | xác nhận nhánh từ chối trong TC |
| FEAT-TTM-012 | AC-TTM-021..023, 040, 041 | 5 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-013 | AC-TTM-025, 026 | 2 | mã/số, trạng thái | xác nhận nhánh từ chối trong TC |
| FEAT-TTM-014 | AC-TTM-028..030 | 3 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-015 | AC-TTM-031, 032 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-016 | AC-TTM-034, 035 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-017 | AC-TTM-036 | 1 | mã/số | xác nhận nhánh từ chối trong TC |
| FEAT-TTM-018 | AC-TTM-037 | 1 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |
| FEAT-TTM-019 | AC-TTM-038, 043 | 2 | mã/số, trạng thái, phủ định | đối chiếu hậu điều kiện với TC |


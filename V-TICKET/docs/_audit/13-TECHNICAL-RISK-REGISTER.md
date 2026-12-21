# 13 TECHNICAL RISK REGISTER

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

Mức tin cậy áp dụng cho phát hiện tĩnh. Nguyên nhân là suy luận từ cấu trúc tài liệu. Tình huống lỗi là giả định kiểm chứng, chưa ghi nhận sự cố. S ≤ 1 ngày, M 2–3 ngày soạn và review, chưa gồm triển khai.

### VT-P567-001 — Kiểm vé quá sớm

- **Phase** · 7
- **Category** · DR
- **Severity** · Critical
- **Priority** · P0
- **Affected Module** · OPS BKG TKT
- **Source File** · 16-devops/backup-recovery.md
- **Line hoặc Section** · 5–7
- **Evidence** · Đòi một vé cho mọi SOLD trước replay, khác business-invariants INV-002
- **Current Specification** · Đòi một vé cho mọi SOLD trước replay
- **Expected Specification** · Fixture PAID chưa vé qua tiền kiểm, vé trùng bị chặn, chỉ mở sau đối soát
- **Missing Information** · Kiểm tối đa một theo ghế và item, replay cô lập, đối soát WF15 rồi kiểm đúng một khi hoàn tất
- **Root Cause** · Chưa tách invariant tức thời và sau hội tụ
- **Business Impact** · PITR sau PAID trước consumer hợp lệ bị bác, lùi mốc có thể mất đơn
- **Technical Impact** · Kiểm vé quá sớm — Chưa tách invariant tức thời và sau hội tụ
- **Failure Scenario** · PITR sau PAID trước consumer hợp lệ bị bác, lùi mốc có thể mất đơn
- **Recommended Solution** · Kiểm tối đa một theo ghế và item, replay cô lập, đối soát WF15 rồi kiểm đúng một khi hoàn tất
- **Alternative Solution** · Chờ drain trước snapshot, không bảo vệ PITR tùy ý
- **Trade-offs** · không bảo vệ PITR tùy ý
- **Estimated Effort** · M
- **Dependencies** · INV-002, R5
- **Acceptance Criteria** · Fixture PAID chưa vé qua tiền kiểm, vé trùng bị chặn, chỉ mở sau đối soát
- **Verification Method** · Đối chiếu 5–7 với INV-002, R5, kiểm bằng ca Fixture PAID chưa vé qua tiền kiểm, vé trùng bị chặn, chỉ mở sau đối soát
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-002 — Log thư chứa token

- **Phase** · 7
- **Category** · Logging
- **Severity** · Critical
- **Priority** · P0
- **Affected Module** · ACC OPS
- **Source File** · 16-devops/ci-cd.md
- **Line hoặc Section** · Nghiệm thu
- **Evidence** · Backend/src/shared/infrastructure/mail/console-mailer.ts in text, ci.yml failure gọi compose logs
- **Current Specification** · Backend/src/shared/infrastructure/mail/console-mailer.ts in text
- **Expected Specification** · Ép lỗi với thư giả, artifact và console không chứa địa chỉ hoặc link
- **Missing Information** · Quy định sink thư cô lập, log theo allowlist, cấm xuất body cả khi lỗi
- **Root Cause** · Lọc biến shell không bao phủ stdout của container
- **Business Impact** · Smoketest đăng ký rồi lỗi, người xem log có thể thấy link xác minh
- **Technical Impact** · Log thư chứa token — Lọc biến shell không bao phủ stdout của container
- **Failure Scenario** · Smoketest đăng ký rồi lỗi, người xem log có thể thấy link xác minh
- **Recommended Solution** · Quy định sink thư cô lập, log theo allowlist, cấm xuất body cả khi lỗi
- **Alternative Solution** · Tắt log mail, giảm dữ liệu chẩn đoán
- **Trade-offs** · giảm dữ liệu chẩn đoán
- **Estimated Effort** · S
- **Dependencies** · SEC, smoke
- **Acceptance Criteria** · Ép lỗi với thư giả, artifact và console không chứa địa chỉ hoặc link
- **Verification Method** · Đối chiếu Nghiệm thu với SEC, smoke, kiểm bằng ca Ép lỗi với thư giả, artifact và console không chứa địa chỉ hoặc link
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-003 — Gate outbox chưa thống nhất

- **Phase** · 5
- **Category** · Planning
- **Severity** · High
- **Priority** · P1
- **Affected Module** · OPS ACC
- **Source File** · 17-planning/dependencies.md
- **Line hoặc Section** · 5
- **Evidence** · ADR-007 gắn PoC-02 ở dependencies, PoC-01 ở 18-decisions/README, Sprint 2 đòi quyết định trước PoC
- **Current Specification** · ADR-007 gắn PoC-02 ở dependencies
- **Expected Specification** · Một bảng duy nhất nêu người duyệt, thứ tự và điều kiện dừng
- **Missing Information** · PO ghi riêng gate thiết kế trước S2 và gate lag sau PoC, đồng bộ ADR-018/020
- **Root Cause** · Lẫn duyệt thiết kế và xác nhận tải
- **Business Impact** · Dev tự chốt relay, có thể mất thông báo sau lỗi
- **Technical Impact** · Gate outbox chưa thống nhất — Lẫn duyệt thiết kế và xác nhận tải
- **Failure Scenario** · Dev tự chốt relay, có thể mất thông báo sau lỗi
- **Recommended Solution** · PO ghi riêng gate thiết kế trước S2 và gate lag sau PoC, đồng bộ ADR-018/020
- **Alternative Solution** · Đưa PoC lên trước, kéo dài lịch
- **Trade-offs** · kéo dài lịch
- **Estimated Effort** · M
- **Dependencies** · D-VS-01
- **Acceptance Criteria** · Một bảng duy nhất nêu người duyệt, thứ tự và điều kiện dừng
- **Verification Method** · Đối chiếu 5 với D-VS-01, kiểm bằng ca Một bảng duy nhất nêu người duyệt, thứ tự và điều kiện dừng
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-004 — Tiền nhiệm cùng sprint

- **Phase** · 5
- **Category** · DoR
- **Severity** · Medium
- **Priority** · P2
- **Affected Module** · MS-VS
- **Source File** · 17-planning/sprint-planning.md
- **Line hoặc Section** · 3
- **Evidence** · DoR §2 yêu cầu đã xong, 27 cạnh nội sprint
- **Current Specification** · DoR §2 yêu cầu đã xong
- **Expected Specification** · Duyệt topo 70 nút, không nhận task còn cạnh mở
- **Missing Information** · Chốt kiểm DoR khi kéo task, hiển thị blocked đến DoD tiền nhiệm
- **Root Cause** · Lẫn cam kết sprint và kéo việc
- **Business Impact** · 034 khởi động khi 033a chưa xong làm sai hợp đồng audit
- **Technical Impact** · Tiền nhiệm cùng sprint — Lẫn cam kết sprint và kéo việc
- **Failure Scenario** · 034 khởi động khi 033a chưa xong làm sai hợp đồng audit
- **Recommended Solution** · Chốt kiểm DoR khi kéo task, hiển thị blocked đến DoD tiền nhiệm
- **Alternative Solution** · Tách sprint, giảm song song
- **Trade-offs** · giảm song song
- **Estimated Effort** · S
- **Dependencies** · backlog §6.3
- **Acceptance Criteria** · Duyệt topo 70 nút, không nhận task còn cạnh mở
- **Verification Method** · Đối chiếu 3 với backlog §6.3, kiểm bằng ca Duyệt topo 70 nút, không nhận task còn cạnh mở
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-005 — Thiếu bước RED theo task

- **Phase** · 5
- **Category** · TDD
- **Severity** · High
- **Priority** · P1
- **Affected Module** · MS-VS
- **Source File** · 17-planning/product-backlog.md
- **Line hoặc Section** · 6.3
- **Evidence** · 088a có test trước nhưng thiếu lệnh, fixture, lỗi kỳ vọng và bằng chứng theo bước
- **Current Specification** · 088a có test trước nhưng thiếu lệnh
- **Expected Specification** · Reviewer tái hiện RED và GREEN trên DB riêng từ mô tả
- **Missing Information** · Thêm mẫu AC, file, seed, lệnh, RED đúng lỗi, GREEN, refactor và review cho task sắp lấy
- **Root Cause** · Bảng 9 cột dừng ở mức kế hoạch
- **Business Impact** · Test replay xanh vì mock, bỏ sót ghi kép
- **Technical Impact** · Thiếu bước RED theo task — Bảng 9 cột dừng ở mức kế hoạch
- **Failure Scenario** · Test replay xanh vì mock, bỏ sót ghi kép
- **Recommended Solution** · Thêm mẫu AC, file, seed, lệnh, RED đúng lỗi, GREEN, refactor và review cho task sắp lấy
- **Alternative Solution** · Gắn checklist PR, phát hiện muộn
- **Trade-offs** · phát hiện muộn
- **Estimated Effort** · S
- **Dependencies** · DoR, TC
- **Acceptance Criteria** · Reviewer tái hiện RED và GREEN trên DB riêng từ mô tả
- **Verification Method** · Đối chiếu 6.3 với DoR, TC, kiểm bằng ca Reviewer tái hiện RED và GREEN trên DB riêng từ mô tả
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-006 — PASS trái nhau

- **Phase** · 6
- **Category** · Concurrency
- **Severity** · High
- **Priority** · P1
- **Affected Module** · BKG LAB
- **Source File** · 14-testing/performance-testing.md
- **Line hoặc Section** · 7 L1
- **Evidence** · C01 cấm 5xx, TC-BKG-032 nhận 503, NFR-011 ghi cả 9999 x 409 và trần 5xx
- **Current Specification** · C01 cấm 5xx
- **Expected Specification** · 1×201 + 9998×409 + 1×503 fail C01 ở mọi tài liệu
- **Missing Information** · Tách C01 nghiêm ngặt và stress L6, yêu cầu barrier cùng log overlap
- **Root Cause** · Trộn correctness và stress
- **Business Impact** · Một 503 có thể được báo đạt dù không trả đúng mã
- **Technical Impact** · PASS trái nhau — Trộn correctness và stress
- **Failure Scenario** · Một 503 có thể được báo đạt dù không trả đúng mã
- **Recommended Solution** · Tách C01 nghiêm ngặt và stress L6, yêu cầu barrier cùng log overlap
- **Alternative Solution** · Báo hai verdict trên cùng run, khó tái hiện
- **Trade-offs** · khó tái hiện
- **Estimated Effort** · S
- **Dependencies** · PoC-01
- **Acceptance Criteria** · 1×201 + 9998×409 + 1×503 fail C01 ở mọi tài liệu
- **Verification Method** · Đối chiếu 7 L1 với PoC-01, kiểm bằng ca 1×201 + 9998×409 + 1×503 fail C01 ở mọi tài liệu
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-007 — Oracle bỏ sót hold rỗng

- **Phase** · 6
- **Category** · SQL
- **Severity** · Critical
- **Priority** · P0
- **Affected Module** · BKG TKT
- **Source File** · 14-testing/concurrency-testing.md
- **Line hoặc Section** · 3
- **Evidence** · JOIN item active loại hold không item, GROUP BY ghế gom NULL, checkins chỉ group ticket
- **Current Specification** · JOIN item active loại hold không item
- **Expected Specification** · Hai hold đứng hợp lệ không báo trùng, hold rỗng bị phát hiện, retry scan không thêm dòng
- **Missing Information** · LEFT JOIN và coalesce tổng, tách khu đứng, kiểm scan_id và refund theo trạng thái
- **Root Cause** · SQL mẫu chưa thử phản ví dụ
- **Business Impact** · Hold có seat_count dương mất toàn bộ item vẫn qua kiểm, tồn kho sai
- **Technical Impact** · Oracle bỏ sót hold rỗng — SQL mẫu chưa thử phản ví dụ
- **Failure Scenario** · Hold có seat_count dương mất toàn bộ item vẫn qua kiểm, tồn kho sai
- **Recommended Solution** · LEFT JOIN và coalesce tổng, tách khu đứng, kiểm scan_id và refund theo trạng thái
- **Alternative Solution** · Đối soát qua snapshot độc lập, thêm chi phí
- **Trade-offs** · thêm chi phí
- **Estimated Effort** · M
- **Dependencies** · data-model BKG, C16/C20
- **Acceptance Criteria** · Hai hold đứng hợp lệ không báo trùng, hold rỗng bị phát hiện, retry scan không thêm dòng
- **Verification Method** · Đối chiếu 3 với data-model BKG, C16/C20, kiểm bằng ca Hai hold đứng hợp lệ không báo trùng, hold rỗng bị phát hiện, retry scan không thêm dòng
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-008 — Sai hướng gap

- **Phase** · 6
- **Category** · Algorithm
- **Severity** · High
- **Priority** · P1
- **Affected Module** · GSO RCV
- **Source File** · 11-algorithms/algorithm-overview.md
- **Line hoặc Section** · Optimality gap
- **Evidence** · Công thức opt trừ H và biên trên áp cho cả min ở seat-reallocation §2
- **Current Specification** · Công thức opt trừ H và biên trên áp cho cả min ở seat-reallocation §2
- **Expected Specification** · Ví dụ min cho +20%, opt 0 không chia, timeout không ghi optimal
- **Missing Information** · Tách min/max, bound/optimal và gap tuyệt đối khi opt 0
- **Root Cause** · Không phân biệt chiều và opt bằng 0
- **Business Impact** · Opt 100, chi phí 120 cho âm 20%, chọn nhầm heuristic
- **Technical Impact** · Sai hướng gap — Không phân biệt chiều và opt bằng 0
- **Failure Scenario** · Opt 100, chi phí 120 cho âm 20%, chọn nhầm heuristic
- **Recommended Solution** · Tách min/max, bound/optimal và gap tuyệt đối khi opt 0
- **Alternative Solution** · Chỉ báo chi phí thô, khó so quy mô
- **Trade-offs** · khó so quy mô
- **Estimated Effort** · S
- **Dependencies** · benchmark-strategy
- **Acceptance Criteria** · Ví dụ min cho +20%, opt 0 không chia, timeout không ghi optimal
- **Verification Method** · Đối chiếu Optimality gap với benchmark-strategy, kiểm bằng ca Ví dụ min cho +20%, opt 0 không chia, timeout không ghi optimal
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-009 — Khóa triển khai không thống nhất

- **Phase** · 7
- **Category** · Config
- **Severity** · High
- **Priority** · P1
- **Affected Module** · OPS ACC
- **Source File** · 06-modules/14-infrastructure-devops/validations.md
- **Line hoặc Section** · 1
- **Evidence** · JWT_ACCESS_SECRET và JWT_REFRESH_SECRET khác JWT_PRIVATE_KEY ở deployment §6.5, config.ts optional
- **Current Specification** · JWT_ACCESS_SECRET và JWT_REFRESH_SECRET khác JWT_PRIVATE_KEY ở deployment §6.5
- **Expected Specification** · Demo thiếu khóa phải dừng, restart đúng khóa giữ token hợp lệ
- **Missing Information** · Thống nhất profile và khóa bắt buộc demo, kiểm rotation kid và từ chối khi thiếu
- **Root Cause** · Bảng kiểm cũ lệch ES256
- **Business Impact** · Khởi động bằng khóa tạm làm mất hiệu lực phiên sau restart
- **Technical Impact** · Khóa triển khai không thống nhất — Bảng kiểm cũ lệch ES256
- **Failure Scenario** · Khởi động bằng khóa tạm làm mất hiệu lực phiên sau restart
- **Recommended Solution** · Thống nhất profile và khóa bắt buộc demo, kiểm rotation kid và từ chối khi thiếu
- **Alternative Solution** · Preflight pipeline, có thể bị bỏ qua khi chạy tay
- **Trade-offs** · có thể bị bỏ qua khi chạy tay
- **Estimated Effort** · M
- **Dependencies** · ADR-011
- **Acceptance Criteria** · Demo thiếu khóa phải dừng, restart đúng khóa giữ token hợp lệ
- **Verification Method** · Đối chiếu 1 với ADR-011, kiểm bằng ca Demo thiếu khóa phải dừng, restart đúng khóa giữ token hợp lệ
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-010 — Trạng thái pipeline cũ

- **Phase** · 7
- **Category** · CI
- **Severity** · Medium
- **Priority** · P2
- **Affected Module** · OPS
- **Source File** · 16-devops/ci-cd.md
- **Line hoặc Section** · 1–3 và cuối
- **Evidence** · Còn ghi set -eux và thiếu gitleaks, workflow đã set -eu và có secrets, publish không needs docs
- **Current Specification** · Còn ghi set -eux và thiếu gitleaks
- **Expected Specification** · Đối chiếu needs và trigger, mô tả đúng tác động từng job fail
- **Missing Information** · Tách job hiện có, run đã chạy và gate release, chọn rõ docs có chặn không
- **Root Cause** · Trộn trạng thái cũ và mục tiêu
- **Business Impact** · Reviewer nghĩ mọi job chặn publish dù docs có thể đỏ
- **Technical Impact** · Trạng thái pipeline cũ — Trộn trạng thái cũ và mục tiêu
- **Failure Scenario** · Reviewer nghĩ mọi job chặn publish dù docs có thể đỏ
- **Recommended Solution** · Tách job hiện có, run đã chạy và gate release, chọn rõ docs có chặn không
- **Alternative Solution** · Dùng checklist thủ công, dễ bỏ sót
- **Trade-offs** · dễ bỏ sót
- **Estimated Effort** · S
- **Dependencies** · ci.yml
- **Acceptance Criteria** · Đối chiếu needs và trigger, mô tả đúng tác động từng job fail
- **Verification Method** · Đối chiếu 1–3 và cuối với ci.yml, kiểm bằng ca Đối chiếu needs và trigger, mô tả đúng tác động từng job fail
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-011 — Nhầm probe và hành động

- **Phase** · 7
- **Category** · Monitoring
- **Severity** · High
- **Priority** · P1
- **Affected Module** · OPS
- **Source File** · 16-devops/monitoring.md
- **Line hoặc Section** · 5–8
- **Evidence** · Ghi live restart sau 3 lỗi, Backend/Dockerfile ready retries 5, chưa đủ bước RB
- **Current Specification** · Ghi live restart sau 3 lỗi
- **Expected Specification** · Diễn tập live 200 ready 503 không restart vòng lặp, DB lên và kiểm invariant trước mở
- **Missing Information** · Ghi rõ probe, người xử lý, cô lập DB, bước phục hồi và tiêu chí mở lại cho RB-03/04
- **Root Cause** · Đồng nhất unhealthy với restart
- **Business Impact** · DB mất kết nối, trực ca chờ restart không có cơ chế chứng minh
- **Technical Impact** · Nhầm probe và hành động — Đồng nhất unhealthy với restart
- **Failure Scenario** · DB mất kết nối, trực ca chờ restart không có cơ chế chứng minh
- **Recommended Solution** · Ghi rõ probe, người xử lý, cô lập DB, bước phục hồi và tiêu chí mở lại cho RB-03/04
- **Alternative Solution** · Chỉ drill thủ công trên demo, phục hồi chậm
- **Trade-offs** · phục hồi chậm
- **Estimated Effort** · M
- **Dependencies** · ADR-022
- **Acceptance Criteria** · Diễn tập live 200 ready 503 không restart vòng lặp, DB lên và kiểm invariant trước mở
- **Verification Method** · Đối chiếu 5–8 với ADR-022, kiểm bằng ca Diễn tập live 200 ready 503 không restart vòng lặp, DB lên và kiểm invariant trước mở
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-012 — Hai chính sách PITR

- **Phase** · 7
- **Category** · Backup
- **Severity** · High
- **Priority** · P1
- **Affected Module** · OPS
- **Source File** · 16-devops/deployment.md
- **Line hoặc Section** · 6.6
- **Evidence** · backup-recovery §2–3 chọn WAL demo, deployment chỉ bật sau drill
- **Current Specification** · backup-recovery §2–3 chọn WAL demo
- **Expected Specification** · Drill có mốc commit, phục hồi, RPO/RTO đo và phê duyệt
- **Missing Information** · Chọn RPO demo, kho ngoài host, WAL nếu giữ 15 phút, thử mất host
- **Root Cause** · Chưa chốt RPO và cơ chế cùng lúc
- **Business Impact** · Mất host sát cuối ngày có thể mất gần 24h dù mục tiêu 15 phút
- **Technical Impact** · Hai chính sách PITR — Chưa chốt RPO và cơ chế cùng lúc
- **Failure Scenario** · Mất host sát cuối ngày có thể mất gần 24h dù mục tiêu 15 phút
- **Recommended Solution** · Chọn RPO demo, kho ngoài host, WAL nếu giữ 15 phút, thử mất host
- **Alternative Solution** · Chấp nhận RPO dài hơn có duyệt, giảm chi phí
- **Trade-offs** · giảm chi phí
- **Estimated Effort** · M
- **Dependencies** · NFR-014, bucket
- **Acceptance Criteria** · Drill có mốc commit, phục hồi, RPO/RTO đo và phê duyệt
- **Verification Method** · Đối chiếu 6.6 với NFR-014, bucket, kiểm bằng ca Drill có mốc commit, phục hồi, RPO/RTO đo và phê duyệt
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-013 — Thiếu ánh xạ run

- **Phase** · 6
- **Category** · Trace
- **Severity** · Medium
- **Priority** · P2
- **Affected Module** · ACC OPS
- **Source File** · 14-testing/test-strategy.md
- **Line hoặc Section** · 4
- **Evidence** · Chỉ 5 mã TC trực tiếp trong 11 file Jest, Worklog ghi tổng 52
- **Current Specification** · Chỉ 5 mã TC trực tiếp trong 11 file Jest
- **Expected Specification** · Truy từ AC-OPS-001 tới assertion và log đã lọc của một run
- **Missing Information** · Nối TC với tên test, SHA, kết quả, defect và lần chạy lại
- **Root Cause** · Thiếu manifest từng phiên bản
- **Business Impact** · Không biết ca nào cần retest khi đổi auth
- **Technical Impact** · Thiếu ánh xạ run — Thiếu manifest từng phiên bản
- **Failure Scenario** · Không biết ca nào cần retest khi đổi auth
- **Recommended Solution** · Nối TC với tên test, SHA, kết quả, defect và lần chạy lại
- **Alternative Solution** · Bảng tay cho critical path, dễ cũ
- **Trade-offs** · dễ cũ
- **Estimated Effort** · S
- **Dependencies** · CI report
- **Acceptance Criteria** · Truy từ AC-OPS-001 tới assertion và log đã lọc của một run
- **Verification Method** · Đối chiếu 4 với CI report, kiểm bằng ca Truy từ AC-OPS-001 tới assertion và log đã lọc của một run
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

### VT-P567-014 — Chưa tái lập phép đo WS

- **Phase** · 6
- **Category** · Performance
- **Severity** · High
- **Priority** · P1
- **Affected Module** · BKG LAB
- **Source File** · 14-testing/performance-testing.md
- **Line hoặc Section** · 7 L3
- **Evidence** · NFR-003 đo commit tới client, websocket-events.md mô tả delta seq, không đủ quy tắc ghép thời điểm
- **Current Specification** · NFR-003 đo commit tới client
- **Expected Specification** · Replay có batch chậm tăng p95 tương ứng và nêu số mẫu mất
- **Missing Information** · Gắn trace theo epoch và seq, ghi sai số clock, batch, mất mẫu và dropped iterations
- **Root Cause** · Thiếu giao thức đồng hồ và mất mẫu
- **Business Impact** · Đo sau batch bỏ sót thời gian đợi khiến latency thấp giả
- **Technical Impact** · Chưa tái lập phép đo WS — Thiếu giao thức đồng hồ và mất mẫu
- **Failure Scenario** · Đo sau batch bỏ sót thời gian đợi khiến latency thấp giả
- **Recommended Solution** · Gắn trace theo epoch và seq, ghi sai số clock, batch, mất mẫu và dropped iterations
- **Alternative Solution** · Đo loopback cùng máy, giảm tính đại diện
- **Trade-offs** · giảm tính đại diện
- **Estimated Effort** · M
- **Dependencies** · ADR-019
- **Acceptance Criteria** · Replay có batch chậm tăng p95 tương ứng và nêu số mẫu mất
- **Verification Method** · Đối chiếu 7 L3 với ADR-019, kiểm bằng ca Replay có batch chậm tăng p95 tương ứng và nêu số mẫu mất
- **Confidence Level** · Cao về hiện trạng, tác động NOT VERIFIED

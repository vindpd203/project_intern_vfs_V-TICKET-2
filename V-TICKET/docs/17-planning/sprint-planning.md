# Sprint Planning — V-TICKET 2.0

> **Đây là kế hoạch đề xuất**, chưa có sprint nào kết thúc và chưa có velocity thực tế.
> Thứ tự sprint dưới đây theo **lát cắt dọc** đã duyệt 21/12/2026 ([product-backlog §6](product-backlog.md#6-lát-cắt-dọc-phase-1)). Kế hoạch cũ "PoC trước khung dự án" không còn đúng vì khung Express và Identity đã có; PoC-01/03 chạy ở Sprint 4–5 trên code thật.
> Task và story point: [product-backlog.md](product-backlog.md). Phase và milestone: [roadmap.md](roadmap.md), [milestones.md](milestones.md).

## 1. Nhịp sprint đề xuất

| Hạng mục | Đề xuất |
|---|---|
| Độ dài sprint | 2 tuần (10 ngày làm việc) |
| Sprint Planning | Đầu sprint, với mentor/PO: chọn TASK theo thứ tự phụ thuộc, chốt sprint goal |
| Check-in | Hằng tuần với mentor; hằng ngày ghi [Worklog.md](../../../Worklog.md) |
| Sprint Review / Demo | Cuối sprint: demo bằng chứng (báo cáo PoC, test xanh, màn hình chạy) — không demo bằng slide thay cho kết quả |
| Retrospective | Cuối sprint: so SP kế hoạch vs thực tế, cập nhật giả định năng lực |
| Cập nhật tiến độ | Cuối sprint cập nhật [PROGRESS.md](../../../PROGRESS.md) theo [definition-of-done.md](definition-of-done.md) |
| Đầu mỗi phase | Một buổi planning riêng: rà phạm vi phase trong [mvp-scope.md](mvp-scope.md), tách task > 8 SP, tinh chỉnh thiết kế (bảng, API, màn hình) của phase |

## 2. Giả định năng lực

| Giả định | Giá trị | Ghi chú |
|---|---|---|
| Nhân lực | 1 intern (full-stack) + mentor review | Không có QA/DevOps riêng |
| Thời gian tập trung | ~6,5 giờ/ngày × 10 ngày ≈ 65 giờ/sprint | Đã trừ họp, học công nghệ mới, viết Worklog |
| Quy đổi | 1 SP ≈ 5 giờ (giả định) | Chưa có dữ liệu lịch sử |
| Năng lực kế hoạch | **~12 SP/sprint** | Hiệu chỉnh cuối Sprint 3 bằng SP hoàn thành thực tế của Sprint 1–3 (§4), sau đó theo trung bình 2 sprint gần nhất |
| Buffer | Không xếp quá 13 SP/sprint | Dành chỗ cho lỗi, học Express/pg/OR-Tools/Canvas |

Sprint 0 (tài liệu) được thực hiện có hỗ trợ của AI agent nên **không dùng** để tính velocity.

## 3. Sprint theo lát cắt dọc

Mỗi sprint ≤ 13 SP. Task, SP và phụ thuộc lấy từ [product-backlog §6.3](product-backlog.md#63-task). Sprint 0 (tài liệu, Phase 2–4 lập kế hoạch) làm có AI agent hỗ trợ, không dùng tính velocity.

| Sprint | Sprint Goal | TASK | SP | Điều kiện kết thúc | Quyết định cần có trước |
|---|---|---|---:|---|---|
| 1 | Migration, cấu hình, CI, request id, transaction an toàn (🔄 còn 031a và 032a, xem [tiến độ](../../../PROGRESS.md)) | 031a, 030a, 032a, 089b, 089a, 089c | 13 | CI áp migration lên DB rỗng; `/health/ready` đúng; test deadlock retry xanh; token không lọt log CI | ADR-015, ADR-016, ADR-022, ADR-020 (phần transaction), D-VS-07, D-VS-12 |
| 2 | Event log, audit, job, guard quyền (✅ 4 task, 22/12/2026, [CI 50959158290](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290)) | 033a, 034, 089d, 036a | 13 | Bảng append-only từ chối UPDATE; route chưa khai báo quyền bị chặn | Gate A ([dependencies §5.1](dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền)): ADR-007, ADR-018, ADR-020 (phần còn lại) |
| 3 | Outbox, quyền theo tổ chức, phí (còn 035a và 110a) | 033b, 036b, 035a, 110a | 13 | Kill relay không mất event; truy cập chéo tổ chức trả 404 (không lộ tồn tại, MT-11) | ADR-011 |
| 4 | Idempotency và PoC-01 | 088a, 017a, 010a | 12 | Replay cùng key cùng kết quả; số đo A/A′/O1b trên DB thử | D-VS-09 |
| 5 | Báo cáo PoC-01, PoC-03, đo SSA | 018a, 012, 013a | 13 | Evidence cho ADR-012; FPS 50.000 ghế; microbenchmark SSA | — |
| 6 | Phê duyệt và tổ chức | 090a, 091a, 037a | 13 | Admin duyệt xác minh tổ chức; requester không tự duyệt | D-VS-02, D-VS-03, D-VS-06 |
| 7 | Staff, venue, sơ đồ | 037b, 039a, 041a, 042a | 12 | Staff thuộc tổ chức; version đã publish không sửa được (INV-008) | D-VS-13 |
| 8 | Nhập sơ đồ, sự kiện, suất | 044a, 041b, 038a, 039b | 13 | Import JSON; suất gắn version `PUBLISHED` | — |
| 9 | Hạng vé, đợt bán, nộp duyệt | 041c, 039c, 039d, 040a | 12 | Sự kiện đủ checklist BR-EVT-002 được duyệt và công khai | WS-10, D-VS-04, D-VS-05 |
| 10 | Mở bán, giá, tồn kho, phân công Staff | 039e, 104a, 045a, 113a | 13 | Suất `ON_SALE`, `performance_seats` đủ ghế; Staff được phân công | — |
| 11 | Giữ ghế và hết hạn | 046a, 046b, 047a | 13 | C01, C03, C18 qua repository; hold hết hạn trả ghế | ADR-012, WS-11 |
| 12 | Đơn, checkout, kiểm đồng thời | 048a, 107a, 050a | 13 | Concurrency test giữ ghế xanh; checkout từ chối hold còn < 15 giây | ADR-017 |
| 13 | Realtime, sổ cái, đề xuất SSA | 049a, 061a, 021a | 13 | Delta có `seq`; sổ cái cân; đề xuất ADR-009 có số đo | ADR-019 |
| 14 | Provider, `beginPayment`, hàm ghế lẻ | 059a, 060c, 121a | 13 | C19 xanh; guard `payment_id` có test | ADR-013 |
| 15 | Thanh toán và khung Frontend | 060a, 060b, 029 | 13 | Bốn kịch bản thanh toán; C02, C21 xanh | — |
| 16 | Reconciler, phát vé, check-in | 060d, 062a, 063a | 13 | Vé phát qua outbox; C11, C20 xanh; đơn thiếu vé có cờ | ADR-021, D-VS-11 |
| 17 | Khung portal, viewer | 103a, 043a, 118a | 11 | Khách thấy ghế đổi trạng thái gần thời gian thực | D-VS-08 |
| 18 | Checkout UI, vé của tôi | 107b, 112a | 11 | Khách thanh toán và xem QR trên giao diện | — |
| 19 | Trang quét, dữ liệu demo, E2E | 063b, 078b, 078a | 11 | E2E từ chọn ghế đến check-in xanh trong CI | — |
| 20 | Lõi SSA | 053a, 054a, 054b | 13 | TC-SSA-098..100 xanh | ADR-009, OD-REM-09, SC-08b |
| 21 | API gợi ý, nghiệm thu lát cắt | 055a, 055b + đồng bộ tài liệu | 7 | Đủ exit criteria MS-VS ([milestones](milestones.md#0-ms-vs--lát-cắt-dọc)) | — |

**Kiểm tra thứ tự phụ thuộc.** Đã duyệt topo 70 task của [§6.3 backlog](product-backlog.md#63-task) theo bảng trên (script tạm, không lưu trong repository): không cạnh nào trỏ ngược sang sprint sau. 27 cạnh nằm **trong cùng sprint** (ví dụ 032a và 089a sau 031a ở Sprint 1, 034 sau 033a ở Sprint 2, 035a sau 033b ở Sprint 3, 054a sau 053a ở Sprint 20). Cạnh 089d → 033b đi qua ranh giới Sprint 2 → 3 nên không phải tiền nhiệm cùng sprint. Đổi thứ tự hoặc sprint của task thì chạy lại kiểm tra này.

Tổng 258 SP. Lịch xếp 21 sprint với trần 13 SP; ở năng lực giả định 12 SP/sprint là ≈ 21,5 sprint ≈ 43 tuần. Thư viện SSA (TASK-021a..054b), PoC-03 và microbenchmark SSA không cần DB nên có thể kéo lên khi sprint khác bị chặn bởi quyết định.

## 4. Đo velocity và lập lại kế hoạch

| Thời điểm | Việc |
|---|---|
| Cuối Sprint 3 | Tính SP hoàn thành thực tế của Sprint 1–3. Lập lại §3 theo velocity thật. Nếu < 70% kế hoạch, chọn cắt theo [báo cáo Phase 4 §8](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#8-lịch-và-phương-án-cắt) |
| Cuối mỗi bước VS | Đánh giá lại RISK-027 và rủi ro High trong [risk-management.md](risk-management.md) |
| Sau MS-VS | Lập kế hoạch phần còn lại của Phase 1–2 từ §3 backlog, bắt đầu bằng TASK-064a |

Phân bổ chỉ báo cho toàn bộ backlog vòng trước (~63 sprint) không còn dùng để lập lịch. Con số đó vẫn là tín hiệu của RISK-001 và RISK-023.

## 5. Quy tắc lập sprint

| Quy tắc | Lý do |
|---|---|
| Không đưa task vào sprint khi phụ thuộc chưa ✅, trừ tiền nhiệm cùng sprint theo hai dòng dưới | Tránh làm lại khi PoC/ADR đổi hướng |
| DoR ([definition-of-done.md §2](definition-of-done.md#2-definition-of-ready-trước-khi-nhận-task-vào-sprint)) kiểm **khi kéo task**, không chỉ khi lập kế hoạch sprint. Task còn tiền nhiệm chưa đạt DoD giữ trạng thái **blocked** và chỉ bắt đầu khi từng tiền nhiệm đạt DoD | Tránh 034 khởi động khi 033a chưa xong và làm sai hợp đồng audit |
| Tiền nhiệm cùng sprint chỉ được phép khi (1) ô TASK của sprint liệt kê theo thứ tự thực hiện và tiền nhiệm đứng trước (đã kiểm: 27 cạnh nội sprint đều đúng thứ tự), (2) cạnh nằm trong kiểm tra topo §3. Ví dụ: 034 chờ 033a (Sprint 2); 035a chờ 033b (Sprint 3). Tiền nhiệm trượt sang sprint sau thì task phụ thuộc trượt theo, không đóng "gần xong" | Duyệt topo giữ nguyên thứ tự khi tiền nhiệm trượt |
| Task > 8 SP phải tách trước khi nhận (TASK-006, 077, 122, 127, 128, 134, 136) | Một intern khó kiểm soát task lớn |
| Task chặn bởi ADR Proposed hoặc quyết định `D-VS-*` chưa chốt không vào sprint. Ngoại lệ duy nhất: ADR có gate A trong [dependencies §5.1](dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền) (ADR-007, ADR-018, phần còn lại của ADR-020) — task vào sprint khi **gate A đã được duyệt và ghi ngày** trong §5.1 trước ngày bắt đầu sprint, dù ADR còn Proposed chờ gate B. Gate A chưa duyệt thì Sprint 2 chưa bắt đầu | Tránh làm lại khi quyết định đổi hướng, nhưng không chặn vĩnh viễn task cần thiết kế đã duyệt mà chỉ chờ số đo tải |
| Mỗi sprint có ít nhất một bằng chứng chạy được hoặc đo được | Chống "tiến độ trên giấy" (RISK-015) |
| Task Must của phase hiện tại ưu tiên trước mọi task Should/Could | Giữ kết quả mong đợi của phase (RISK-001, RISK-023) |
| Không kéo task của phase sau lên sớm, trừ lát cắt tối thiểu và lát cắt dọc (§3) | Tránh phụ thuộc chéo phase ngoài kế hoạch (RISK-024, RISK-026) |
| PoC của phase (PoC-04/05, 06, 07) nằm ở sprint đầu tiên của phase đó | Quyết định thuật toán trước khi viết code sản phẩm |
| Velocity thực tế < 70% kế hoạch trong 2 sprint liên tiếp → kích hoạt cắt giảm theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian) | Trigger của RISK-001 |

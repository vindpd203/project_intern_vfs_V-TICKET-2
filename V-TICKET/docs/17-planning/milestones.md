# Milestones — V-TICKET 2.0

> Mỗi phase của [roadmap.md](roadmap.md) kết thúc bằng một milestone **MS-0 … MS-5**. Mã `MS-` dùng để không nhầm với ký hiệu module `M01`–`M20` của đặc tả v2.
> Thay cho milestone M1–M5 của mindmap gốc (đánh số cũ) — ánh xạ ở §1.
> Một milestone chỉ được đánh dấu ✅ khi **mọi** exit criteria đạt và bằng chứng được liên kết trong [PROGRESS.md](../../../PROGRESS.md).
> Hiện tại: chưa milestone nào đạt; Phase 0 đang thực hiện phần tài liệu (từ 20/12/2026).

## 0. MS-VS — Lát cắt dọc

Mốc giao đầu tiên theo quyết định 21/12/2026 ([mvp-scope §3.2](mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)). Gồm task VS-0..VS-6 ở [product-backlog §6](product-backlog.md#6-lát-cắt-dọc-phase-1), ước lượng ~Sprint 21 ([sprint-planning §3](sprint-planning.md#3-sprint-theo-lát-cắt-dọc)). Đạt MS-VS **không** có nghĩa đạt MS-1 hay MS-2: exit criteria của hai mốc đó giữ nguyên cho phạm vi đầy đủ.

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| Migration chạy từ DB rỗng trong CI; readiness và tắt êm hoạt động | Link CI + test |
| Deny-by-default: mọi route có khai báo quyền; truy cập chéo tổ chức bị từ chối | Test route ↔ OpenAPI, TC permission |
| Organizer tạo sự kiện, nhập và publish sơ đồ, thêm Staff, Admin duyệt; suất diễn `ON_SALE` | Integration test và script dữ liệu demo qua API (TASK-078b; UI Organizer/Admin ngoài lát cắt, D-VS-08) |
| PoC-01 có số đo; ADR-012 được PO quyết định theo Evidence | Báo cáo PoC-01 |
| Concurrency: 0 double-sell (C01 quy mô vừa, C03, C18), 0 payment `SUCCEEDED` trùng (C02, C21), sweeper và thanh toán (C19), check-in (C11, C20) | Báo cáo test có số request thực tế, cấu hình máy |
| Thanh toán mô phỏng: thành công, thất bại nhiều lần giữ hold (ADR-017), timeout, callback trùng; sổ cái cân | Integration test |
| `booking.order.paid` → vé qua outbox; check-in đúng một lần (INV-006) | Integration test |
| E2E Playwright từ chọn ghế đến check-in | Link CI (TASK-078a) |
| Lõi SSA: TC-SSA-098..100 xanh; microbenchmark có cấu hình máy; không tuyên bố giảm ghế lẻ hay p95 API | Báo cáo benchmark |
| Thanh toán muộn hoặc đơn `PAID` thiếu vé dừng ở trạng thái "đã thu, chưa hoàn" có cờ (D-VS-07) | Test + ghi chú demo |

## 1. Tổng quan

Thời điểm là **ước lượng tương đối** theo năng lực giả định ~12 SP/sprint 2 tuần ([sprint-planning.md §2](sprint-planning.md#2-giả-định-năng-lực)) và tổng SP mỗi phase trong [product-backlog.md](product-backlog.md); không phải ngày cam kết.

| Milestone | Phase | TASK | Thời điểm ước lượng (toàn bộ task) | Thời điểm ước lượng (chỉ Must) | Trạng thái |
|---|---|---|---|---|---|
| MS-VS | Lát cắt dọc (Phase 1–2 rút gọn + lõi SSA) | TASK ở [product-backlog §6.3](product-backlog.md#63-task) | ~Sprint 21 | ~Sprint 21 | 🔄 In Progress (Sprint 1 code xong 21/12/2026, chờ CI GitHub) |
| MS-0 | Phase 0 — Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao | TASK-001..012, 017..020, 022..028, 030, 087 | ~Sprint 6 | ~Sprint 6 | 🔄 In Progress (tài liệu) |
| MS-1 | Phase 1 — Nền tảng quản lý | TASK-029 (Sprint 15 của lát cắt), 031..044, 088..103 | ~Sprint 20 | ~Sprint 15 | ⬜ Not Started |
| MS-2 | Phase 2 — Hoàn thiện hệ thống bán vé | TASK-045..052, 059..064, 078, 104..118 | ~Sprint 34 | ~Sprint 23 | ⬜ Not Started |
| MS-3 | Phase 3 — Tối ưu chỗ ngồi | TASK-013, 014, 021, 053..058, 074, 119..123 | ~Sprint 41 | ~Sprint 27 | ⬜ Not Started |
| MS-4 | Phase 4 — Nghiệp vụ nâng cao | TASK-015, 065..068, 071..073, 076, 124..129 | ~Sprint 51 | ~Sprint 32 | ⬜ Not Started |
| MS-5 | Phase 5 — Nghiên cứu chuyên sâu | TASK-016, 069, 070, 075, 077, 079..086, 130..138 | ~Sprint 63 | ~Sprint 36 | ⬜ Not Started |

Cột thời điểm của MS-0..MS-5 tính theo lịch sprint cũ, trước lát cắt dọc. Lập lại sau MS-VS. Ánh xạ từ milestone của mindmap gốc (đánh số cũ): M1 "Kiểm chứng" → MS-0 (chỉ PoC-01/02/03; PoC-04/05/07 dời về đầu Phase 3/5); M2 "Bán vé" → MS-1 + MS-2; M3/M4 "Ba trụ cột" → MS-3 (Optimization), MS-4 (Recovery), MS-5 (Simulation); M5 "Hoàn thiện" → MS-5.

## 2. MS-0 — Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| Đủ tài liệu `01`–`18` + mindmap theo đặc tả v2; không file rỗng/TODO; không link hỏng, không ID trùng | Kết quả script kiểm tra của TASK-009 |
| 20 module, 10 role, 30 workflow WF-GEN-001..030, 6 portal nhất quán với [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md) và SOD-01..07 | Báo cáo review TASK-009 |
| PoC-01: số double-sell = 0 với phương án được chọn; p50/p95/p99 cho SQL có điều kiện vs Redis lock | Báo cáo PoC-01: script, số request đồng thời thực tế, cấu hình máy |
| PoC-02 (gộp vào TASK-088a): replay cùng `Idempotency-Key` trả cùng kết quả; khác payload bị từ chối | Báo cáo PoC-02 + test tự động |
| PoC-03: FPS và thời gian vẽ đầu cho 50.000 ghế | Báo cáo PoC-03 (trình duyệt, cấu hình máy) |
| ADR-008, ADR-012 Accepted/Rejected; ADR-007 quyết định (gate A thiết kế trước Sprint 2, gate B đo outbox lag ở PoC-01: [dependencies §5.1](dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền)); DM-OPEN-01 chốt | File ADR có mục Evidence |
| Schema, API, wireframe Phase 1–2 cập nhật theo kết quả PoC | Diff tài liệu + Worklog |
| Khung Backend khởi động được, Compose chạy PostgreSQL. Kiểm khung Frontend ở TASK-029 thuộc MS-1 | Lệnh chạy + log |
| PROGRESS tách tài liệu, PoC và tính năng theo bằng chứng. Đối chiếu 15 route Identity với test và OpenAPI, không suy ra 15 feature xong | [PROGRESS.md](../../../PROGRESS.md) |

## 3. MS-1 — Nền tảng quản lý

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| Nền tảng dùng chung chạy trong CI: migration từ DB rỗng, outbox không mất event khi rollback, `audit_logs` append-only có `correlation_id`, `idempotency_records`, health check | Link CI xanh + test tích hợp |
| Organizer tạo sự kiện → venue → suất diễn → 8 hạng vé → đợt mở bán → cấu hình khuyến mãi; Venue Manager thiết kế sơ đồ trên Studio và publish version | E2E test + ảnh/video demo |
| Sự kiện đi đúng state machine 14 trạng thái; Admin duyệt qua `approval_requests` (`EVENT_REVIEW`), người tạo không tự duyệt (SOD-03) | Test state machine + permission |
| Engine phê duyệt chung có registry 21 subject type (D9); requester ≠ approver cho mọi loại | Unit/integration test |
| Version sơ đồ đã publish không sửa được (INV-008); ghế có trạng thái mặc định `MAINTENANCE`/`RESERVED` và `view_restriction` | Test DB trigger + test dữ liệu |
| Scoped RBAC: test Allow/Deny/Own/Organization cho role Phase 1 | Bộ TC permission xanh |
| Notification Center gửi in-app + email cho đăng ký, duyệt tổ chức/sự kiện | Integration test |

## 4. MS-2 — Hoàn thiện hệ thống bán vé

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| Customer qua phòng chờ, giữ tối đa 6 ghế, hold hết hạn sau 300 giây trả ghế; `PAYMENT_PENDING` được bảo vệ trong grace period | Integration test (đồng hồ giả lập) xanh trong CI |
| Concurrency test: **0 double-sell**, INV-001/INV-009 đúng sau test | Báo cáo test (số request thực tế, cấu hình máy) + truy vấn kiểm tra |
| Thanh toán mô phỏng: callback trùng/replay không tạo 2 payment `SUCCEEDED` (INV-004); đơn tổng 0 đồng `PAID` không có payment (D7) | Test concurrency thanh toán |
| Giá lấy từ bảng giá tĩnh, snapshot vào đơn; voucher cơ bản không vượt giới hạn lượt dưới tải đồng thời | Integration test lát cắt PRC |
| `booking.order.paid` → `ticket.ticket.issued` qua outbox; vé check-in đúng một lần (INV-006) | Integration test |
| Hoàn vé đơn lẻ: tổng hoàn ≤ đã trả (INV-005), người tạo không tự duyệt (SOD-01); đối soát và thanh quyết toán qua phê duyệt | Test business rule + permission |
| E2E luồng mua vé (phòng chờ → chọn ghế → hold → thanh toán → vé QR → check-in) xanh trong CI | Link CI (TASK-078) |
| WebSocket phát `seat.status_changed`, `hold.expiring`, `queue.position_updated`; khách thấy trạng thái gộp (D15) | Test tích hợp WebSocket |

## 5. MS-3 — Tối ưu chỗ ngồi

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| PoC-04, PoC-05 so sánh thuật toán trên cùng dataset + seed; ADR-009 quyết định | Báo cáo PoC-04/05, dataset và seed được lưu |
| SSA trả k ≤ 6 ghế liền nhau hoặc "không có lời giải" trong timeout; khớp brute force trên dataset nhỏ | Unit/property test + báo cáo latency |
| GSO có báo cáo orphan seat rate, occupancy, latency so với baseline greedy và ILP (nếu chạy được) | Báo cáo benchmark: dataset, seed, cấu hình máy |
| Hàm đếm ghế lẻ MOD-17 dùng chung cho SSA/GSO, có test | Unit test |
| REC giải thích được điểm từng thành phần cho mỗi phương án đề xuất | Test + ảnh màn hình |

## 6. MS-4 — Nghiệp vụ nâng cao

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| PoC-06 chọn thuật toán matching có số đo (500–5.000 ghế là mục tiêu nghiên cứu; báo cáo quy mô thực tế đạt được) | Báo cáo PoC-06 |
| Kịch bản "đóng khu vực ghế" chạy end-to-end: Incident và Recovery Plan đi hết vòng đời, ghế thay thế ở `RECOVERY_HOLD`, dry-run nội bộ/MOD-15 (D4) | E2E test + báo cáo sau sự cố |
| Phê duyệt `RECOVERY_PLAN` qua engine đúng SOD-02; offer hết hạn áp dụng hành động mặc định; không ghế đã xác nhận nào bị đổi khi chưa có chấp nhận (INV-011) | Test permission + nhánh accept/decline/alternative/expire |
| Chính sách giá động chỉ áp dụng sau phê duyệt `PRICING_POLICY`; giá trong hold không đổi | Test business rule |
| Resale: giá ≤ giá trần, vé cũ vô hiệu, vé mới phát hành, escrow đúng | Integration test |
| FAE: kết quả Lottery tái lập được từ seed công bố | Test tất định |

## 7. MS-5 — Nghiên cứu chuyên sâu

| Exit criteria | Bằng chứng yêu cầu |
|---|---|
| PoC-07 và simulator: cùng seed + kịch bản + phiên bản code → cùng hash event log qua 3 lần chạy; dữ liệu chỉ trong schema `sim` (INV-012) | Log + hash; test DB role ghi chéo bị từ chối |
| Chuyển cấu hình mô phỏng sang sự kiện thật chỉ sau phê duyệt `TWIN_CONFIG_PROMOTION` | Test permission |
| TTM tái dựng trạng thái một đơn/ghế tại thời điểm quá khứ từ `domain_events`; compensation qua phê duyệt (SOD-06) | Integration test |
| Load test k6 kịch bản mở bán; mỗi mục tiêu nghiên cứu (200.000 truy cập, 50.000 đồng thời, 10.000 người/ghế, hoàn tiền hàng loạt 10.000 giao dịch) được báo cáo **đạt / chưa đạt / quy đổi** | Báo cáo benchmark ghi cấu hình máy, tỷ lệ quy đổi |
| Failure simulation (worker dừng, WebSocket mất kết nối, DB quá tải) có kết quả phục hồi | Báo cáo failure test |
| Không còn lỗi bảo mật mức High mở; backup/restore thử thành công | Báo cáo security review + log restore |
| Môi trường `demo` dựng lại được từ tài liệu; dashboard hiển thị hold/queue/outbox lag | Hướng dẫn trong `16-devops/deployment.md` + ảnh dashboard |
| Báo cáo cuối theo 3 trụ cột: mọi số liệu có run id / seed / cấu hình máy; RTM và PROGRESS khớp thực tế | Báo cáo cuối + review mentor |

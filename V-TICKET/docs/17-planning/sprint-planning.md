# Sprint Planning — V-TICKET 2.0

> **Đây là kế hoạch đề xuất**, chưa có sprint nào kết thúc và chưa có velocity thực tế.
> Thứ tự sprint đầu theo Phase 0 ([roadmap.md §4.1](roadmap.md#41-phase-0--tài-liệu-nền-tảng-kỹ-thuật--poc-rủi-ro-cao)): **tài liệu → PoC-01/02/03 → thiết kế → khởi tạo dự án**; không khởi tạo framework trước khi PoC rủi ro cao có kết quả.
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
| Năng lực kế hoạch | **~12 SP/sprint** | Hiệu chỉnh sau Sprint 2 bằng SP hoàn thành thực tế (trung bình 2 sprint gần nhất) |
| Buffer | Không xếp quá 13 SP/sprint | Dành chỗ cho lỗi, học NestJS/Prisma/OR-Tools/Canvas |

Sprint 0 (tài liệu) được thực hiện có hỗ trợ của AI agent nên **không dùng** để tính velocity.

## 3. Các sprint đầu (Phase 0 và đầu Phase 1)

| Sprint | Mục tiêu (Sprint Goal) | TASK | SP (ước lượng) | Điều kiện kết thúc | Phase |
|---|---|---|---|---|---|
| Sprint 0 | Hoàn thiện hệ thống tài liệu theo đặc tả v2 | TASK-001..009, TASK-087 | 53 (không tính velocity) | TASK-009 review xong: không link hỏng, không ID trùng, PROGRESS đúng thực tế | 0 |
| Sprint 1 | Có câu trả lời đo được cho rủi ro bán trùng ghế | TASK-017, TASK-010 | 10 | Báo cáo PoC-01: số double-sell, p95/p99 của 2 phương án, cấu hình máy | 0 |
| Sprint 2 | Chống ghi trùng request + render sơ đồ lớn | TASK-011, TASK-012 | 10 | PoC-02 chứng minh replay an toàn; PoC-03 có số FPS với 50.000 ghế | 0 |
| Sprint 3 | Chốt ADR theo bằng chứng + kiến trúc | TASK-018, TASK-019, TASK-020 | 11 | ADR-008, ADR-012 Accepted/Rejected; ADR-007 quyết định; DM-OPEN-01 chốt | 0 |
| Sprint 4 | Schema bảo vệ invariant cho Phase 1–2 | TASK-022, TASK-027 | 11 | Mỗi INV liên quan Phase 1–2 có cơ chế DB hoặc domain ghi rõ; có concurrency test plan | 0 |
| Sprint 5 | Hợp đồng API Phase 1–2 | TASK-023, TASK-024, TASK-025 | 11 | Mỗi API Phase 1–2 truy vết tới FR; catalog event canonical | 0 |
| Sprint 6 | Wireframe 6 portal + khung Backend | TASK-026, TASK-028, TASK-030 | 10 | Wireframe màn hình Phase 1–2; NestJS khởi động; Docker Compose chạy PostgreSQL | 0 |
| Sprint 7 | Khung Frontend + migration + CI + idempotency | TASK-029, TASK-031, TASK-032, TASK-088 | 12 | CI xanh (lint, typecheck, Jest, Testcontainers); migration chạy từ DB rỗng | 0 → 1 |
| Sprint 8 | Event log, audit, xác thực | TASK-033, TASK-034, TASK-035 | 12 | Test outbox không mất event khi rollback; đăng nhập + refresh rotation có test | 1 |

Kết thúc Sprint 6 ≈ đạt **MS-0** (TASK-029 dồn sang Sprint 7 do giới hạn 13 SP/sprint).

## 4. Phân bổ chỉ báo các sprint sau

Chỉ để định hướng; lập lại ở mỗi Sprint Planning theo velocity thực tế. SP = tổng SP ước lượng của phase trong [product-backlog.md](product-backlog.md) trừ phần đã xếp ở §3.

| Sprint (chỉ báo, toàn bộ task) | Phase | SP còn lại (ước lượng) | Sprint nếu chỉ làm Must | Milestone |
|---|---|---|---|---|
| Sprint 9–20 | Phase 1 — Nền tảng quản lý (MOD-01, 02, 03, 14 cơ bản) | 144 | Sprint 9–15 | MS-1 |
| Sprint 21–34 | Phase 2 — Hoàn thiện hệ thống bán vé (MOD-04, 05, 08, 09 + lát cắt PRC) | 168 | Sprint 16–23 | MS-2 |
| Sprint 35–41 | Phase 3 — Tối ưu chỗ ngồi (PoC-04/05, MOD-06, 15, 17, 18) | 89 | Sprint 24–27 | MS-3 |
| Sprint 42–51 | Phase 4 — Nghiệp vụ nâng cao (PoC-06, MOD-07, 10, 12, 16) | 113 | Sprint 28–32 | MS-4 |
| Sprint 52–63 | Phase 5 — Nghiên cứu chuyên sâu (PoC-07, MOD-11, 13, 19, 20, OPS hoàn thiện) | 147 | Sprint 33–36 | MS-5 |

Với giả định ~12 SP/sprint, toàn bộ backlog cần ~63 sprint (~125 tuần) — vượt xa thời lượng thường có của một kỳ thực tập. Kế hoạch thực tế sẽ do mentor/PO chọn mức cắt theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian) (RISK-001, RISK-023).

## 5. Quy tắc lập sprint

| Quy tắc | Lý do |
|---|---|
| Không đưa task vào sprint khi phụ thuộc chưa ✅ | Tránh làm lại khi PoC/ADR đổi hướng |
| Task > 8 SP phải tách trước khi nhận (TASK-006, 077, 122, 127, 128, 134, 136) | Một intern khó kiểm soát task lớn |
| Mỗi sprint có ít nhất một bằng chứng chạy được hoặc đo được | Chống "tiến độ trên giấy" (RISK-015) |
| Task Must của phase hiện tại ưu tiên trước mọi task Should/Could | Giữ kết quả mong đợi của phase (RISK-001, RISK-023) |
| Không kéo task của phase sau lên sớm, trừ lát cắt tối thiểu đã liệt kê | Tránh phụ thuộc chéo phase ngoài kế hoạch (RISK-024, RISK-026) |
| PoC của phase (PoC-04/05, 06, 07) nằm ở sprint đầu tiên của phase đó | Quyết định thuật toán trước khi viết code sản phẩm |
| Velocity thực tế < 70% kế hoạch trong 2 sprint liên tiếp → kích hoạt cắt giảm theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian) | Trigger của RISK-001 |

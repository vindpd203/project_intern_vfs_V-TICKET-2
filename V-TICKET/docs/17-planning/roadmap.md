# Roadmap — V-TICKET 2.0

> Lộ trình theo **5 phase của đặc tả v2** ([product-specification-v2.md §X](../04-requirements/product-specification-v2.md#x-thứ-tự-ưu-tiên-phát-triển), quyết định ánh xạ tại [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2), ADR-014), cộng **Phase 0** cho tài liệu, nền tảng kỹ thuật và PoC rủi ro cao.
> Thay cho lộ trình 24 phase (Phase 00–23, MVP/P1/P2) của vòng 1; bảng gán lại task: [product-backlog.md §4](product-backlog.md#4-gán-lại-phase-cho-task-001086).
> Đây là **kế hoạch**, không phải tiến độ thực tế. Trạng thái thực tế: [PROGRESS.md](../../../PROGRESS.md). Cập nhật: 21/12/2026.

## 1. Nguyên tắc lập lộ trình

| Nguyên tắc | Áp dụng |
|---|---|
| Thứ tự theo đặc tả v2 | Phase 1–5 và module của từng phase lấy nguyên từ mục X của đặc tả; không đổi module sang phase khác. Phần module phase sau cần dùng sớm được làm dưới dạng **lát cắt tối thiểu** ([mvp-scope.md §2](mvp-scope.md#2-nền-tảng-dùng-chung-và-lát-cắt-tối-thiểu)) |
| Risk-driven Development | Rủi ro bán trùng ghế (RISK-002), thanh toán trùng (RISK-003) và render sơ đồ lớn (RISK-008) được kiểm chứng bằng PoC-01/02/03 **trước** khi chốt thiết kế chịu tải. PoC còn lại chạy ở đầu phase cần đến nó: PoC-04/05 đầu Phase 3, PoC-06 đầu Phase 4, PoC-07 đầu Phase 5 |
| Nền tảng sớm | Theo ghi chú cuối mục X của đặc tả: ghi nhận lịch sử giao dịch, kiểm thử và giám sát cơ bản bắt đầu từ Phase 1 (`domain_events` + outbox, `audit_logs`, `idempotency_records`, Jest trên PostgreSQL service container (D-VS-12), health check + log tập trung) để Phase 5 (MOD-20 TTM, MOD-13 LAB, MOD-11 AIM) có dữ liệu |
| Bottom-up Validation | Quyết định kiến trúc còn mở (ADR-008, ADR-009, ADR-012) chỉ chốt khi có số đo PoC tương ứng |
| Evidence-based Decision | Phase chỉ được đánh dấu ✅ khi đủ exit criteria **và** có bằng chứng theo [definition-of-done.md](definition-of-done.md) |
| Thời lượng | Chỉ ghi **thời lượng tương đối (tuần, ước lượng)** cho 1 intern, không cam kết ngày lịch. Giả định năng lực: [sprint-planning.md §2](sprint-planning.md#2-giả-định-năng-lực) |

## 2. Ánh xạ đặc tả v2 → phase → milestone

| Phase | Tên | Module (đặc tả v2, đánh số mới) | Kết quả mong đợi (theo đặc tả) | Milestone |
|---|---|---|---|---|
| Phase 0 | Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao | GEN; PoC trên BKG, PAY, MAP | Bộ tài liệu truy vết được; PoC-01/02/03 có số đo; khung dự án chạy được | MS-0 |
| Phase 1 | Nền tảng quản lý | MOD-01 ACC, MOD-02 EVT, MOD-03 MAP, MOD-14 OPS (cơ bản) | Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán | MS-1 |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT | Khách hàng mua vé và tham dự trọn vẹn | MS-2 |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC | Hoàn thiện lõi "đặt vé và tối ưu chỗ ngồi" | MS-3 |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07 PRC, MOD-10 RSL, MOD-12 RCV, MOD-16 FAE | Vận hành nghiệp vụ phức tạp, xử lý tình huống thực tế | MS-4 |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11 AIM, MOD-13 LAB, MOD-19 TWN, MOD-20 TTM, hoàn thiện MOD-14 OPS | Mô phỏng, dự báo, đo lường, truy vết | MS-5 |

- Chi tiết milestone: [milestones.md](milestones.md). Phụ thuộc và critical path: [dependencies.md](dependencies.md). Phạm vi từng phase: [mvp-scope.md](mvp-scope.md).
- Thay đổi lớn so với vòng 1: MOD-19 TWN và MOD-12 RCV (trước là "MVP lõi"/"MVP 1 kịch bản" trong mindmap gốc, đánh số cũ M16/M17) dời sang Phase 5/Phase 4; MOD-17 FRG và MOD-18 REC (trước P2/P1) lên Phase 3; MOD-07 PRC (trước P1) thành Phase 4 nhưng có lát cắt bảng giá tĩnh + voucher ở Phase 2.
- Ba trụ cột của đề tài vẫn giữ: **Optimization** hoàn chỉnh ở Phase 3, **Recovery** ở Phase 4, **Simulation** ở Phase 5.

## 3. Tổng quan trạng thái

SP và số tuần là **ước lượng**: tổng SP của các TASK trong [product-backlog.md](product-backlog.md) chia năng lực giả định ~12 SP/sprint 2 tuần ([sprint-planning.md §2](sprint-planning.md#2-giả-định-năng-lực)). Chưa có velocity thực tế để hiệu chỉnh.

| Phase | Tên | Task | SP ước lượng (toàn bộ / chỉ Must) | Thời lượng ước lượng (toàn bộ / chỉ Must) | Trạng thái |
|---|---|---|---|---|---|
| Phase 0 | Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao | 26 | 119 / 116 (53 SP tài liệu không tính velocity) | ~11 tuần cho phần còn lại sau tài liệu | 🔄 In Progress (khung, tài liệu, còn PoC) |
| Phase 1 | Nền tảng quản lý | 30 | 165 / 112 | ~28 / ~19 tuần | 🔄 Một phần Identity |
| Phase 2 | Hoàn thiện hệ thống bán vé | 30 | 168 / 89 | ~28 / ~15 tuần | ⬜ Not Started |
| Phase 3 | Tối ưu chỗ ngồi | 15 | 89 / 47 | ~15 / ~8 tuần | ⬜ Not Started |
| Phase 4 | Nghiệp vụ nâng cao | 15 | 113 / 58 | ~19 / ~10 tuần | ⬜ Not Started |
| Phase 5 | Nghiên cứu chuyên sâu | 22 | 147 / 55 | ~25 / ~9 tuần | ⬜ Not Started |

- **Tổng sau phần tài liệu ≈ 748 SP ≈ 62 sprint ≈ 125 tuần** cho 1 intern; nếu chỉ làm task Must ≈ 427 SP ≈ 36 sprint ≈ 71 tuần. Vòng 1 ước lượng ≈ 54 tuần cho phạm vi MVP. Mức tăng này là tín hiệu của RISK-001 và RISK-023 (số FEAT tăng từ 275 lên 466); thứ tự cắt giảm tại [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian).
- Số FEAT theo **phase bắt đầu** ghi trong `features.md` của module (đếm bằng script): Phase 1: 114 · Phase 2: 112 · Phase 3: 61 · Phase 4: 91 · Phase 5: 87 · 1 FEAT Deprecated (FEAT-PRC-010) — tổng 466.
- Từ 21/12/2026, thứ tự làm là **lát cắt dọc** ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT + lõi SSA: 258 SP ước lượng lại, ~21,5 sprint, mốc MS-VS ([product-backlog §6](product-backlog.md#6-lát-cắt-dọc-phase-1), [milestones §0](milestones.md#0-ms-vs--lát-cắt-dọc)). Phase 0–5 vẫn là danh mục phạm vi; lát cắt lấy phần nhỏ của Phase 1–3.
- Phase 0 đang thực hiện. Khung dự án và CI đã có trước PoC. Còn thiếu số đo PoC-01/02/03 để qua MS-0. Phần xác thực Identity của Phase 1 đã bắt đầu.

## 4. Chi tiết phase

### 4.1. Phase 0 — Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Bộ tài liệu đủ để phát triển theo tài liệu; trả lời bằng số đo ba rủi ro kỹ thuật chặn thiết kế schema (bán trùng, thanh toán trùng, render 50.000 ghế); khung dự án chạy được |
| Deliverables | `docs/01`–`18` + mindmap đồng bộ đặc tả v2 (TASK-001..009, 087); PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50k ghế + báo cáo (TASK-010..012, 017, 018); system design, database, API, wireframe cho Phase 1–2 (TASK-019, 020, 022..027); khung Express/React, Docker Compose (TASK-028..030) |
| Modules | GEN; PoC trên MOD-04 BKG, MOD-08 PAY, MOD-03 MAP |
| Exit criteria | Không link hỏng/ID trùng; ADR-008, ADR-012 Accepted/Rejected có mục Evidence; schema Phase 1–2 có cơ chế cho INV-001, 002, 004, 006, 008, 013; khung Backend/Frontend khởi động được |
| Phụ thuộc | — |

### 4.2. Phase 1 — Nền tảng quản lý

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Organizer/Venue Manager tạo sự kiện, địa điểm, suất diễn, hạng vé, đợt mở bán, khuyến mãi (cấu hình) và thiết kế sơ đồ ghế trên Seat Map Studio; Admin duyệt tổ chức và sự kiện qua engine phê duyệt chung |
| Nền tảng dùng chung | Migration đầu, CI (lint, typecheck, Jest trên PostgreSQL service container, D-VS-12), `domain_events` + outbox, `audit_logs` có `correlation_id`, `idempotency_records`, health check + log tập trung, job nền (TASK-031..034, 088, 089) |
| Deliverables | MOD-01: xác thực JWT + refresh rotation (ADR-011), scoped RBAC, tổ chức, engine phê duyệt (`approval_requests`, 21 subject type theo D9), hồ sơ, phiên (TASK-035..037, 090..094). MOD-02: 14 trạng thái sự kiện, venue, suất diễn, hạng vé, đợt mở bán, vé mời, khám phá sự kiện, cấu hình khuyến mãi (TASK-038..040, 095..098). MOD-03: version bất biến, Studio, cấu hình ghế, kiểm tra sơ đồ (TASK-041..044, 099..101). MOD-14: Notification Center giai đoạn 1 (TASK-102). Khung 6 portal (TASK-103) |
| Workflow | WF-GEN-001..006 ([07-workflows/README.md](../07-workflows/README.md)) |
| Exit criteria | Xem [milestones.md §3](milestones.md#3-ms-1--nền-tảng-quản-lý) |
| Phụ thuộc | Phase 0 (MS-0) |

### 4.3. Phase 2 — Hoàn thiện hệ thống bán vé

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Khách hàng đi trọn luồng: phòng chờ → chọn ghế → giữ ghế → đơn + voucher → thanh toán mô phỏng → vé QR → check-in; Accountant đối soát, hoàn vé, thanh quyết toán; Staff kiểm vé và hỗ trợ |
| Lát cắt tối thiểu | MOD-07: bảng giá tĩnh, snapshot giá, khóa giá (TASK-104); voucher cơ bản (TASK-105); MOD-08: hoàn vé đơn lẻ (TASK-064) |
| Deliverables | MOD-04: 8 trạng thái ghế, hold TTL 300 giây, ≤ 6 vé/đơn, khu đứng, vé mời từ `RESERVED`, WebSocket (TASK-045..050, 106, 107). MOD-05: phòng chờ, admission token (TASK-051, 052, 108). MOD-08: provider mô phỏng (ADR-013), INV-004, sổ cái kép, ví, đối soát, thanh quyết toán, hoàn tiền hàng loạt (TASK-059..061, 064, 109..111). MOD-09: vé QR, check-in, cổng, tặng/chuyển tối thiểu (D5, D6), Customer Support (TASK-062, 063, 112..115). MOD-14: Notification giai đoạn 2, vận hành an toàn (TASK-116, 117). MOD-03: Customer Seat Viewer (TASK-118). E2E luồng mua vé (TASK-078) |
| Workflow | WF-GEN-007, 008, 011..016, 018..020, 023..025, 030 (lõi; phần dùng MOD-10/11/12/20 bật ở phase sau) — phase của từng luồng theo [07-workflows/README.md §3](../07-workflows/README.md#3-danh-mục-wf-gen-001--wf-gen-030) |
| Exit criteria | Xem [milestones.md §4](milestones.md#4-ms-2--hoàn-thiện-hệ-thống-bán-vé) |
| Phụ thuộc | Phase 1 (MS-1), PoC-01, PoC-02 |

### 4.4. Phase 3 — Tối ưu chỗ ngồi

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Hoàn thiện lõi tên đề tài: gợi ý ghế đa tiêu chí, tối ưu phân bổ nhiều nhóm, hạn chế ghế lẻ, giải thích kết quả |
| PoC đầu phase | PoC-04 ghế liền nhau, PoC-05 global allocation (TASK-013, 014); báo cáo + ADR-009 (TASK-021) |
| Lát cắt tối thiểu | Hàm đếm ghế lẻ MOD-17 dùng trong chấm điểm SSA/GSO (TASK-121) — cùng phase, làm trước |
| Deliverables | MOD-06: thư viện allocation thuần, sliding window + prefix sum, 8 chế độ chọn ghế (TASK-053..055, 119). MOD-15: greedy + local search, đối chiếu ILP, hold `ALLOCATION`, dry-run, benchmark (TASK-056..058, 120). MOD-17: phân tích và dự báo phân mảnh (TASK-122). MOD-18: giải thích, Top-K, What-if (TASK-074, 123) |
| Workflow | WF-GEN-009, 010 |
| Exit criteria | Xem [milestones.md §5](milestones.md#5-ms-3--tối-ưu-chỗ-ngồi) |
| Phụ thuộc | Phase 2 (MS-2: cần `performance_seats` và hold thật) |

### 4.5. Phase 4 — Nghiệp vụ nâng cao

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Xử lý tình huống thực tế: sự cố ghế/sơ đồ/sự kiện có phương án phục hồi, giá động có phê duyệt, chuyển nhượng/bán lại, phân phối công bằng |
| PoC đầu phase | PoC-06 recovery matching (TASK-015) |
| Deliverables | MOD-12: incident → impact → phương án (ghế `RECOVERY_HOLD`) → dry-run nội bộ/MOD-15 (D4) → phê duyệt `RECOVERY_PLAN` (SOD-02) → offer → phát hành lại vé/hoàn tiền; nhiều loại sự cố (TASK-065..068, 071, 127). MOD-07: `pricing_policies` có phê duyệt, ưu đãi nâng cao, phân tích (TASK-073, 124, 125). MOD-10: resale, `TransferPolicyService` đầy đủ (TASK-076, 126). MOD-16: FIFO/Lottery/Time Window/Priority/Quota, giới hạn mua, chống lạm dụng (TASK-072, 128, 129); Weighted Lottery và Hybrid để Phase 5 (D4) |
| Workflow | WF-GEN-017, 021, 022, 026 (lõi, quy tắc FAE); phần MOD-12 của WF-GEN-014, 015, 023, 024; phần công bằng của WF-GEN-007 |
| Exit criteria | Xem [milestones.md §6](milestones.md#6-ms-4--nghiệp-vụ-nâng-cao) |
| Phụ thuộc | Phase 3 (MS-3: thư viện allocation, GSO dry-run), Phase 2 (hoàn tiền, phát hành lại vé) |

### 4.6. Phase 5 — Nghiên cứu chuyên sâu

| Hạng mục | Nội dung |
|---|---|
| Mục tiêu | Mô phỏng tất định trước khi vận hành, dự báo, đo lường hiệu năng, truy vết và tái hiện giao dịch; hoàn thiện hạ tầng |
| PoC đầu phase | PoC-07 simulator tất định (TASK-016) |
| Deliverables | MOD-19: simulator lõi, hành vi người mua, so sánh kịch bản, chuyển cấu hình có phê duyệt `TWIN_CONFIG_PROMOTION` (TASK-069, 070, 134); tích hợp dry-run RCV và FAE Weighted Lottery/Hybrid (TASK-135). MOD-20: timeline, replay, compensation `TTM_COMPENSATION`, điều tra (TASK-075, 136). MOD-11: dự báo, phát hiện bất thường, khung báo cáo (TASK-077, 130..132). MOD-13: kịch bản, load/stress/spike/soak, failure simulation, giám sát tính đúng (TASK-079, 080, 133, 137). MOD-14 hoàn thiện: tracing, DR, scaling, monitoring, demo (TASK-082..084, 138). Security review và báo cáo cuối (TASK-081, 085, 086) |
| Workflow | WF-GEN-027, 028, 029; mô hình MOD-11 của WF-GEN-026; khung báo cáo/dự báo của WF-GEN-030; phần MOD-20 của WF-GEN-015, 020, 025; dry-run MOD-19 của WF-GEN-022 |
| Exit criteria | Xem [milestones.md §7](milestones.md#7-ms-5--nghiên-cứu-chuyên-sâu) |
| Phụ thuộc | Phase 4 (MS-4); dữ liệu `domain_events`/`audit_logs` tích lũy từ Phase 1 |

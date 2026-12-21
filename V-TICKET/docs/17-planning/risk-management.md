# Risk Management — V-TICKET 2.0

> Sổ đăng ký rủi ro (Risk Register). Mã `RISK-001..007` ánh xạ trực tiếp từ mục *Rủi ro chính* của
> mindmap gốc ([`mindmap/v-ticket.md`](../mindmap/v-ticket.md)); rủi ro bổ sung bắt đầu từ `RISK-008`; `RISK-023..026` bổ sung khi đồng bộ đặc tả v2 (ADR-014).
> Phương pháp: Risk-driven Development — rủi ro điểm cao được xử lý bằng PoC trước khi viết code sản phẩm.

## 1. Thang đánh giá

| Điểm | Xác suất (P) | Ảnh hưởng (I) |
|---|---|---|
| 1 | Hiếm | Không đáng kể, sửa trong ngày |
| 2 | Thấp | Trễ một task |
| 3 | Trung bình | Trễ một sprint hoặc giảm một tính năng Should |
| 4 | Cao | Trễ milestone hoặc mất một tiêu chí thành công của phase |
| 5 | Gần như chắc chắn | Đề tài không chứng minh được trụ cột cốt lõi / sai dữ liệu tiền, vé |

**Score = P × I**: ≥ 15 **High**, 8–14 **Medium**, ≤ 7 **Low**. Đánh giá lại mỗi Sprint Review.

Owner dùng vai trò trong dự án: **Intern** (người phát triển duy nhất), **Mentor/PO** (người review và chốt phạm vi).
Trạng thái: `Open` (chưa có biện pháp chạy), `Mitigating` (đang xử lý), `Monitoring` (đã giảm, theo dõi trigger), `Closed`, `Reserved` (mã giữ chỗ).

## 2. Ánh xạ từ mindmap

| Mindmap | Risk ID | Ghi chú |
|---|---|---|
| R01 phạm vi quá lớn | RISK-001 | |
| R02 bán trùng ghế | RISK-002 | |
| R03 thanh toán trùng, sát hạn | RISK-003 | |
| R04 | RISK-004 | **Không có trong mindmap** — mã giữ chỗ, không gán rủi ro khác để giữ ánh xạ 1-1 |
| R05 tối ưu quá thời gian | RISK-005 | |
| R06 | RISK-006 | **Không có trong mindmap** — mã giữ chỗ |
| R07 benchmark trên một máy | RISK-007 | |

## 3. Risk Register

| ID | Rủi ro | Module | P | I | Score | Mitigation | Contingency | Owner | Trigger | Status |
|---|---|---|---|---|---|---|---|---|---|---|
| RISK-001 | Phạm vi quá lớn: 20 module, 466 FEAT, backlog ước lượng 801 SP (≈ 748 SP sau phần tài liệu ≈ 125 tuần) cho 1 intern | Tất cả | 5 | 4 | 20 High | Lộ trình 5 phase theo đặc tả v2 + Phase 0; Must trước Should/Could; lát cắt tối thiểu thay vì kéo cả module lên sớm; task > 8 SP phải tách | Cắt theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian), giữ tiêu chí 2, 3, 6, 7 | Mentor/PO | Velocity < 70% kế hoạch 2 sprint liên tiếp; milestone trễ > 1 sprint | Mitigating |
| RISK-002 | Bán trùng ghế khi nhiều người giữ cùng ghế (mục tiêu nghiên cứu 10.000 người/ghế) | BKG | 3 | 5 | 15 High | PoC-01 trước khi thiết kế schema; `UPDATE … WHERE status='AVAILABLE'` trong một transaction + partial unique index (INV-001, ADR-012); concurrency test trong CI | Khóa bán performance bị ảnh hưởng, đối soát bằng truy vấn INV-001/002, xử lý qua quy trình RCV | Intern | Bất kỳ test nào phát hiện 1 ghế thuộc 2 hold/đơn hiệu lực | Open |
| RISK-003 | Thanh toán trùng hoặc thanh toán sát lúc hold hết hạn (ghế đã trả về bán nhưng tiền đã trừ) | PAY, BKG | 3 | 5 | 15 High | PoC-02; `Idempotency-Key`; partial unique index một payment `SUCCEEDED`/đơn (INV-004); hold `PAYMENT_PENDING` + grace period (`payment.grace_seconds`) | Tự động hoàn tiền thanh toán đến sau khi hold đã `EXPIRED`, ghi audit | Intern | Callback thanh toán đến khi hold không còn hiệu lực; 2 payment cho 1 đơn trong log | Open |
| RISK-004 | — (R04 không tồn tại trong mindmap) | — | — | — | — | — | — | Mentor/PO | Xác nhận với tác giả mindmap nếu R04 từng tồn tại | Reserved |
| RISK-005 | Thuật toán tối ưu (SSA, GSO, matching recovery) chạy quá thời gian cho phép | SSA, GSO, RCV | 4 | 4 | 16 High | PoC-04/05 (đầu Phase 3) và PoC-06 (đầu Phase 4) đo latency theo kích thước; timeout cứng + fallback greedy; ILP chỉ dùng đối chiếu ngoại tuyến | Trả kết quả greedy và ghi nhận chất lượng thấp hơn; giảm phạm vi tìm kiếm (theo section) | Intern | Latency p95 vượt timeout cấu hình trong benchmark | Open |
| RISK-006 | — (R06 không tồn tại trong mindmap) | — | — | — | — | — | — | Mentor/PO | Xác nhận với tác giả mindmap nếu R06 từng tồn tại | Reserved |
| RISK-007 | Benchmark chỉ chạy trên một máy → số liệu không đại diện cho 200.000 truy cập / 50.000 đồng thời | LAB | 5 | 3 | 15 High | Ghi rõ cấu hình máy, tỷ lệ quy đổi; tách máy sinh tải và máy chạy hệ thống nếu có thể; không benchmark trên CI runner | Báo cáo mục tiêu ở dạng "chưa đạt / quy đổi", không ngoại suy | Intern | Báo cáo hiệu năng thiếu cấu hình máy hoặc dùng số ngoại suy | Open |
| RISK-008 | Canvas 2D chậm với 50.000 ghế trên máy cấu hình thấp | MAP | 3 | 3 | 9 Medium | PoC-03; vẽ theo lớp, cập nhật theo lô, spatial index cho hit-test, ẩn chi tiết khi zoom xa | Hiển thị theo section trước, vào chi tiết khi chọn section | Intern | FPS đo được dưới ngưỡng chấp nhận chốt tại PoC-03 | Open |
| RISK-009 | Tranh chấp dòng (hot row) làm tăng latency/timeout dù không bán trùng | BKG | 4 | 3 | 12 Medium | Transaction ngắn, không giữ khóa qua lời gọi ngoài; waiting room điều tiết; cân nhắc Redis theo ADR-008 | Trả `BKG_SEAT_UNAVAILABLE` nhanh thay vì chờ khóa | Intern | p99 giữ ghế vượt ngưỡng hoặc lỗi lock timeout trong PoC-01 | Open |
| RISK-010 | Expire job dừng → ghế kẹt ở `HELD`, giảm tồn kho bán được | BKG, OPS | 3 | 4 | 12 Medium | Job idempotent, chạy lại được; truy vấn hold quá hạn đọc `expires_at` thay vì tin job; cảnh báo số hold quá hạn | Chạy job thủ công; failure test "worker dừng" (TASK-080) | Intern | Số hold `ACTIVE` có `expires_at` < now tăng liên tục | Open |
| RISK-011 | Mô phỏng không tất định (dùng `Date.now`, `Math.random`, thứ tự Promise/Map) | TWN | 3 | 4 | 12 Medium | PoC-07 (đầu Phase 5); đồng hồ ảo + PRNG có seed tiêm vào; lint cấm API không tất định trong lõi | Khoanh vùng nguồn nhiễu bằng so sánh event log từng bước | Intern | Hai lần chạy cùng seed cho hash khác nhau | Open |
| RISK-012 | Dữ liệu mô phỏng/kiểm thử ghi lẫn vào dữ liệu vận hành | TWN, LAB | 2 | 5 | 10 Medium | Schema `sim`, `lab` + DB role không quyền ghi chéo (INV-012, ADR-010) | Xóa theo `run_id`, đối soát tồn kho ghế | Intern | Bản ghi có `run_id` mô phỏng xuất hiện trong bảng vận hành | Open |
| RISK-013 | Recovery đổi ghế đã xác nhận khi khách chưa đồng ý, hoặc khách không phản hồi kịp trước giờ diễn | RCV, TKT | 2 | 5 | 10 Medium | Workflow offer bắt buộc (INV-011); hạn phản hồi `recovery.offer_response_hours`; hành động mặc định đã duyệt là hoàn tiền | Hoàn tiền + vé `REVOKED`, báo cáo sau sự cố | Intern | Vé đổi ghế không có `recovery.offer.accepted` tương ứng | Open |
| RISK-014 | Outbox mất hoặc phát trùng event → đơn `PAID` nhưng không có vé, hoặc phát hành 2 vé | BKG, TKT, OPS | 3 | 4 | 12 Medium | Outbox trong cùng transaction (ADR-007); consumer idempotent; partial unique index vé theo ghế (INV-002) | Job đối soát đơn `PAID` không có vé | Intern | Outbox lag tăng; đơn `PAID` không có `ticket.ticket.issued` sau ngưỡng | Open |
| RISK-015 | Báo cáo tiến độ sai thực tế (tài liệu xong bị hiểu là chức năng xong) | GEN | 3 | 4 | 12 Medium | [definition-of-done.md](definition-of-done.md); mọi ✅ phải có bằng chứng; tách "tài liệu" và "triển khai" trong PROGRESS | Rà soát lại PROGRESS mỗi Sprint Review | Mentor/PO | Mục ✅ không có link bằng chứng | Monitoring |
| RISK-016 | Một người làm toàn bộ (single point of knowledge), đường cong học Express, pg, OR-Tools, Canvas | Tất cả | 4 | 3 | 12 Medium | Sprint đầu dành cho PoC để học có mục tiêu; Worklog hằng ngày; AGENTS.md để AI agent/dev khác tiếp tục | Mentor review sớm; thu hẹp phạm vi | Mentor/PO | Task cùng loại trễ > 2 lần | Open |
| RISK-017 | Lỗi scope RBAC làm lộ dữ liệu giữa tổ chức hoặc PII khách | ACC | 3 | 4 | 12 Medium | Kiểm tra scope tập trung trong guard; TC permission cho từng PERM; Analyst chỉ dữ liệu ẩn danh | Thu hồi quyền, rà audit log | Intern | Test truy cập chéo tổ chức trả 200 | Open |
| RISK-018 | Vị trí thư viện allocation chưa chốt (`packages/allocation` theo mindmap gốc vs repo chỉ có `Backend`/`Frontend`) trong khi khung dự án dựng ở Phase 0, còn ADR-009 chỉ chốt sau PoC-04/05 (Phase 3) → tái cấu trúc muộn | SSA, GSO, TWN | 3 | 2 | 6 Low | Phase 0 đặt thư viện là module thuần trong Backend, không phụ thuộc Express (TASK-028); ADR-009 chốt ở TASK-021 | Giữ module thuần trong Backend, tách package sau | Mentor/PO | TASK-053 bắt đầu khi ADR-009 còn Proposed | Open |
| RISK-019 | Môi trường Python + OR-Tools khó tích hợp với pipeline TypeScript | GSO | 3 | 2 | 6 Low | Chỉ dùng ngoại tuyến để đối chiếu, trao đổi qua file dataset JSON | Bỏ ILP, so sánh greedy vs local search với cận trên lý thuyết | Intern | Không chạy được ILP trong 2 ngày công | Open |
| RISK-020 | Thiếu dữ liệu thực (sơ đồ địa điểm, hành vi mua) → mô phỏng và benchmark không đại diện | TWN, GSO | 4 | 3 | 12 Medium | Sinh dữ liệu tổng hợp có tham số công khai; ghi rõ giả định trong báo cáo | Phân tích độ nhạy theo tham số | Intern | Kết quả thay đổi mạnh khi đổi một tham số giả định | Open |
| RISK-021 | WebSocket fan-out cho số lượng lớn client trên một máy gây nghẽn | BKG, WRM | 3 | 3 | 9 Medium | Gom lô `seat.status_changed`, room theo performance/section, giới hạn payload | Client fallback polling qua REST | Intern | Độ trễ cập nhật trạng thái ghế tăng trong load test | Open |
| RISK-022 | Lệch đồng hồ client/server làm hiển thị sai thời gian giữ ghế còn lại | BKG | 2 | 2 | 4 Low | Server là nguồn thời gian; trả `expiresAt` tuyệt đối (UTC) và thời gian server | Event `hold.expiring` từ server | Intern | Khiếu nại/test thấy đếm ngược lệch > vài giây | Open |
| RISK-023 | Phạm vi tăng theo đặc tả v2: số chức năng từ 275 lên 466 FEAT (đếm từ `features.md` của 20 module), 52 task mới (TASK-087..138); ước lượng SP của task mới chưa có dữ liệu lịch sử nên có thể lệch lớn | Tất cả | 5 | 4 | 20 High | Mentor/PO chọn mức cắt trước khi bắt đầu Phase 1; ghi rõ cơ sở ước lượng ([product-backlog.md §1](product-backlog.md#1-quy-ước)); hiệu chỉnh SP sau Sprint 2 và mỗi đầu phase | Thu hẹp phạm vi trong phase theo [mvp-scope.md §7](mvp-scope.md#7-thứ-tự-cắt-giảm-khi-thiếu-thời-gian); dời task Should/Could | Mentor/PO | SP thực tế của một phase vượt > 25% ước lượng; số FEAT tăng thêm khi đặc tả thay đổi | Mitigating |
| RISK-024 | Xung đột phụ thuộc giữa phase: module phase sớm cần chức năng của module phase muộn (RCV Phase 4 cần dry-run MOD-19 Phase 5; FAE Weighted Lottery/Hybrid; MOD-09 chuyển nhượng Phase 2 cần chính sách MOD-10 Phase 4; khuyến mãi cấu hình Phase 1 nhưng PRC Phase 4; Support cần timeline MOD-20) | RCV, FAE, TKT, RSL, EVT, PRC | 4 | 3 | 12 Medium | Áp dụng D4, D5, D19; bảng phụ thuộc chéo phase ([dependencies.md §4](dependencies.md#4-phụ-thuộc-chéo-phase-và-cách-xử-lý)); port/interface tối giản; ẩn chức năng phụ thuộc bằng feature flag | Dời phần phụ thuộc sang phase của module sở hữu | Intern | Task bị chặn bởi task ở phase sau; phát hiện phụ thuộc chưa có trong dependencies §4 | Open |
| RISK-025 | Engine phê duyệt chung MOD-01 là điểm phụ thuộc tập trung: 21 subject type (D9) từ nhiều module; thiết kế sai làm tắc duyệt sự kiện, hoàn tiền, thanh quyết toán, phục hồi hoặc làm sai SoD | ACC (+ EVT, MAP, PRC, PAY, TKT, RSL, RCV, AIM, LAB, TWN, TTM) | 3 | 4 | 12 Medium | Làm ở Phase 1 (TASK-090) với registry đủ subject type; module giữ trạng thái `PENDING_APPROVAL` của mình và chỉ phản ứng với `identity.approval.approved`/`rejected`; test SoD requester ≠ approver cho mọi loại | Policy một bước mặc định; Admin duyệt thủ công có audit | Intern | Module cần subject type ngoài registry; test SoD thất bại | Open |
| RISK-026 | Lát cắt tối thiểu (bảng giá tĩnh, voucher cơ bản, chuyển nhượng tối giản, hoàn vé đơn lẻ, dry-run nội bộ) phải tái cấu trúc khi module đầy đủ ra đời ở Phase 3–5; dữ liệu cũ (snapshot giá, redemption) phải tương thích | PRC, TKT, RSL, PAY, RCV | 4 | 2 | 8 Medium | Đặt lát cắt trong module sở hữu chính thức với interface ổn định; dùng schema đích (`pricing_usage_counters`, `voucher_redemptions`, `wallet_holds`) ngay từ lát cắt; test hồi quy luồng mua vé | Migration dữ liệu + feature flag chuyển dần | Intern | PR của Phase 4 phải đổi schema/API công khai của lát cắt Phase 2 | Open |
| RISK-027 | Ước lượng thấp: ước lượng lại lát cắt dọc (258 SP) cao hơn nhiều task gốc, ví dụ TASK-039 5 → 13 SP, phần thanh toán của TASK-060 3 → 15 SP. Velocity 12 SP/sprint chưa được đo | Tất cả | 4 | 4 | 16 High | Đo velocity cuối Sprint 3, lập lại lịch ([sprint-planning §4](sprint-planning.md#4-đo-velocity-và-lập-lại-kế-hoạch)); task ≤ 8 SP; ghi SP thực tế mỗi task | Cắt theo [báo cáo Phase 4 §8](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#8-lịch-và-phương-án-cắt) | Mentor/PO | Velocity < 70% kế hoạch sau Sprint 3 | Open |
| RISK-028 | WS-10 (hình dạng snapshot) và WS-11 (gộp trạng thái ghế) chưa chốt chặn API giữ ghế, gateway WebSocket và viewer (TR-02, TR-06 của Phase 3) | BKG, MAP | 3 | 4 | 12 Medium | Chốt trước Sprint 9 (WS-10) và Sprint 11 (WS-11) | Phương án A của WS-10 (thêm `mapSeatId`), client tự gộp trạng thái cho demo local | Mentor/PO | Sprint 9 bắt đầu khi WS-10 chưa chốt | Open |
| RISK-029 | Quyết định chậm: 10 trong 12 ADR còn Proposed chặn lát cắt (007, 009, 011, 012, 013, 017, 018, 019, 021 và phần còn lại của ADR-020; ADR-008, 010 không chặn; ADR-015, 016, 022 và phần transaction của ADR-020 đã Accepted 21/12/2026) và 13 quyết định D-VS (D-VS-07, 12 đã duyệt; D-VS-01 duyệt một phần: còn ADR-007, 018, 020 trước Sprint 2 và các ADR sau) | Tất cả | 4 | 3 | 12 Medium | Bảng quyết định theo sprint ([báo cáo Phase 4 §9](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po)); duyệt theo lô trước Sprint 1 (lô Sprint 1 đã duyệt 21/12/2026: ADR-015, 016, 022, phần transaction ADR-020) | Kéo task SSA (VS-6) và PoC-03 lên khi bị chặn | Mentor/PO | Sprint không đủ task không bị chặn | Open |

## 4. Tổng hợp

| Mức | Số rủi ro | ID |
|---|---|---|
| High (≥ 15) | 7 | RISK-001, 002, 003, 005, 007, 023, 027 |
| Medium (8–14) | 17 | RISK-008, 009, 010, 011, 012, 013, 014, 015, 016, 017, 020, 021, 024, 025, 026, 028, 029 |
| Low (≤ 7) | 3 | RISK-018, 019, 022 |
| Reserved | 2 | RISK-004, 006 |

Năm trong bảy rủi ro High trùng năm rủi ro chính của mindmap gốc; RISK-023 phát sinh từ đặc tả v2; RISK-027 phát sinh khi ước lượng lại lát cắt dọc. RISK-002, 003 được xử lý bằng PoC-01/02 ở Phase 0 (MS-0); RISK-005 bằng PoC-04/05/06 ở đầu Phase 3–4; RISK-007 bằng quy tắc báo cáo áp dụng cho mọi số đo; RISK-001, 023 bằng cắt giảm phạm vi có kiểm soát.

RISK-001 và RISK-023 chuyển Mitigating từ 21/12/2026: PO duyệt lát cắt dọc ([mvp-scope §3.2](mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)). Rủi ro kỹ thuật Phase 3 ([TECHNICAL-READINESS §8](../_audit/TECHNICAL-READINESS-REPORT.md#8-rủi-ro-kỹ-thuật)) ánh xạ vào sổ này: TR-01 → RISK-017; TR-02, TR-06 → RISK-028; TR-03, TR-07, TR-09 → RISK-002, RISK-009; TR-04 → RISK-003; TR-05 → RISK-001; TR-08 → RISK-021; TR-10 xử lý ở TASK-035a (VT-AUDIT-046) và TASK-032a (VT-AUDIT-043, 044); TR-11 ở TASK-089a, 031a; TR-12 → QR-OD-1.

# Phạm vi theo phase — V-TICKET 2.0

> Tên file giữ `mvp-scope.md` để không làm hỏng liên kết; nội dung thay phạm vi "MVP / P1 / P2" của mindmap gốc (đánh số cũ) bằng **phạm vi theo Phase 0–5** của đặc tả v2 ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2), ADR-014).
> Đã có khung Express, PostgreSQL và 15 route Identity. Phạm vi còn lại theo [tiến độ](../../../PROGRESS.md).
> Lộ trình: [roadmap.md](roadmap.md). Task: [product-backlog.md](product-backlog.md). Cập nhật: 20/12/2026.

## 1. Phân loại 20 module theo phase

Số FEAT đếm bằng script từ `features.md` của từng module, xếp theo **phase bắt đầu** ghi ở cột Phase (một số FEAT ghi nhiều phase, ví dụ "Phase 1 → Phase 5"). Nhãn mindmap gốc chỉ để truy vết lịch sử.

| Nhóm | MOD | Mã | Module | Phase chính thức | FEAT (phase bắt đầu) | Nhãn mindmap gốc (đánh số cũ) |
|---|---|---|---|---|---|---|
| A | MOD-01 | ACC | Account & Identity Management | 1 | 29 (P1: 29) | MVP cơ bản |
| A | MOD-02 | EVT | Event Management | 1 | 35 (P1: 35) | MVP |
| A | MOD-03 | MAP | Seat Map Engine | 1 | 39 (P1: 34, P2: 4, P3: 1) | MVP rút gọn |
| B | MOD-04 | BKG | Real-time Booking Engine | 2 | 29 (P2: 29) | MVP |
| B | MOD-05 | WRM | Virtual Waiting Room | 2 | 18 (P2: 18) | MVP nhẹ |
| B | MOD-06 | SSA | Smart Seat Allocation | 3 | 18 (P3: 18) | MVP |
| C | MOD-07 | PRC | Dynamic Pricing Engine | 4 (lát cắt Phase 2) | 26 (P4: 25, Deprecated: 1) | P1 |
| C | MOD-08 | PAY | Wallet & Payment | 2 | 25 (P2: 25) | MVP mô phỏng |
| D | MOD-09 | TKT | Ticket Issuance & Check-in | 2 | 27 (P2: 27) | MVP cơ bản |
| D | MOD-10 | RSL | Ticket Resale Marketplace | 4 | 18 (P4: 18) | P2 |
| E | MOD-11 | AIM | AI & Machine Learning | 5 | 26 (P5: 26) | P2 |
| E | MOD-12 | RCV | Adaptive Recovery Engine | 4 | 28 (P4: 28) | MVP 1 kịch bản |
| F | MOD-13 | LAB | Simulation & Performance Laboratory | 5 | 16 (P5: 16) | Xuyên suốt |
| F | MOD-14 | OPS | Infrastructure & DevOps | 1 (cơ bản) → 5 (hoàn thiện) | 29 (P1: 16, P2: 9, P5: 4) | Xuyên suốt |
| G | MOD-15 | GSO | Global Seat Optimization | 3 | 19 (P3: 19) | MVP |
| G | MOD-16 | FAE | Fair Access Engine | 4 | 20 (P4: 20) | P1 |
| G | MOD-17 | FRG | Predictive Seat Fragmentation | 3 | 12 (P3: 12) | P2 |
| G | MOD-18 | REC | Explainable Seat Recommendation | 3 | 11 (P3: 11) | P1 |
| G | MOD-19 | TWN | Event Digital Twin | 5 | 22 (P5: 22) | MVP lõi |
| G | MOD-20 | TTM | Transaction Time Machine | 5 | 19 (P5: 19) | P1 |

Tổng: **466 FEAT** (vòng 1: 275), trong đó FEAT-PRC-010 Deprecated (ADR-014) → MOD-02. Theo phase bắt đầu: Phase 1: 114 · Phase 2: 112 · Phase 3: 61 · Phase 4: 91 · Phase 5: 87. Nhóm A–G theo mục IV của đặc tả v2.

## 2. Nền tảng dùng chung và lát cắt tối thiểu

### 2.1. Nền tảng bắt đầu từ Phase 1

Theo ghi chú cuối mục X của đặc tả: lịch sử giao dịch, kiểm thử và giám sát cơ bản phải có từ đầu để các module Phase 5 có dữ liệu. Đây là hạ tầng dùng chung, **không** phải toàn bộ MOD-20 TTM hay MOD-13 LAB.

| Nền tảng | Dùng cho | Task |
|---|---|---|
| `domain_events` append-only + Transactional Outbox (ADR-007) | Mọi domain event; nguồn dữ liệu cho replay MOD-20 ở Phase 5 | TASK-033a, 033b |
| `audit_logs` append-only (INV-013) có `correlation_id` (D12) | Hành động nhạy cảm của mọi module; tra cứu/xuất qua MOD-20 ở Phase 5 | TASK-034 |
| `idempotency_records` + middleware `Idempotency-Key` | Tạo hold/đơn/thanh toán/hoàn tiền (từ Phase 2) | TASK-088 |
| Khung kiểm thử: Jest trên PostgreSQL service container trong CI (D-VS-12) | Test invariant, permission, concurrency từ Phase 1 | TASK-032 |
| Giám sát cơ bản: health check, log tập trung có `correlationId`, job nền | Vận hành Phase 1–4 trước khi có monitoring hoàn chỉnh (Phase 5) | TASK-089 |
| Engine phê duyệt chung MOD-01 (`approval_requests`) | 21 subject type (D9) — duyệt tổ chức, sự kiện ngay Phase 1 | TASK-090, 091 |
| Notification Center MOD-14 giai đoạn 1 | Thông báo xác thực, duyệt, mở bán từ Phase 1 | TASK-102 |

### 2.2. Lát cắt tối thiểu dùng trước phase chính thức

| Cần ở phase | Lát cắt | Thuộc module (phase chính thức) | Task | Ghi chú |
|---|---|---|---|---|
| Phase 2 | Bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold | MOD-07 PRC (Phase 4) | TASK-104 | Thay cho DM-OPEN-04 cũ |
| Phase 2 | Voucher cơ bản (giảm %/số tiền, giới hạn lượt) | Cấu hình: MOD-02 EVT (Phase 1, TASK-098); áp dụng: MOD-07 PRC | TASK-105 | Bộ đếm lượt dùng ở `pricing_usage_counters` của PRC (D18, D19) |
| Phase 2 | Hoàn vé đơn lẻ theo chính sách, không có phương án đổi ghế | MOD-08 PAY (Phase 2) | TASK-064 | Phương án đổi ghế thuộc MOD-12 (Phase 4) |
| Phase 2 | Tặng/chuyển quyền sở hữu qua `TransferPolicyService` tối giản | Chủ sở hữu chính sách: MOD-10 RSL (Phase 4) | TASK-114 | D5; phí giữ bằng `wallet_holds` (D6) |
| Phase 3 | Hàm đếm ghế lẻ (orphan) dùng trong chấm điểm | MOD-17 FRG (Phase 3, cùng phase) | TASK-121 | Làm trước TASK-053 |
| Phase 4 | Dry-run phương án phục hồi bằng dry-run nội bộ/MOD-15 | MOD-19 TWN (Phase 5) là tùy chọn | TASK-071 | D4; tích hợp MOD-19 ở TASK-135 |

## 3. Phạm vi từng phase

### 3.1. Phase 0 — Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao

| Trong phạm vi | Ngoài phạm vi phase này |
|---|---|
| Bộ tài liệu `docs/01`–`18` + mindmap theo đặc tả v2; PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50.000 ghế; system design, database, API, wireframe cho Phase 1–2; khung Express/React, Docker Compose | PoC-04/05 (đầu Phase 3), PoC-06 (đầu Phase 4), PoC-07 (đầu Phase 5); code chức năng nghiệp vụ |

### 3.2. Phase 1 — Nền tảng quản lý (MOD-01, 02, 03, 14 cơ bản)

| Module | Trong phạm vi |
|---|---|
| ACC | Đăng ký/đăng nhập, JWT + refresh rotation (ADR-011), xác thực email, 2FA/OTP, đăng nhập Google (DM-OPEN-06), phiên/thiết bị, scoped RBAC, tổ chức và thành viên, engine phê duyệt chung + hộp phê duyệt, hồ sơ, tùy chọn thông báo, quản trị role & permission |
| EVT | 14 trạng thái sự kiện (gồm `APPROVED → DRAFT`, D20), venue, suất diễn, hạng vé, đợt mở bán, chính sách bán/hoàn, duyệt qua `EVENT_REVIEW` (SOD-03), khám phá sự kiện, vé mời, **cấu hình** khuyến mãi |
| MAP | Seat Map Studio (`/organizer/studio/...`) đầy đủ thao tác, hàng cong, khu đứng, vùng giá, trạng thái mặc định ghế (`MAINTENANCE`/`RESERVED`), `view_restriction` (thuộc tính, không phải trạng thái — D3), version bất biến (INV-008), kiểm tra sơ đồ, Import/Export JSON |
| OPS (cơ bản) | Docker Compose, CI, migration, job nền, log, health check, reverse proxy, object storage media, kiểm soát truy cập quản trị, Notification Center in-app + email |
| Portal | Khung frontend 6 portal; dùng thực tế ở Phase 1: Customer Portal (khám phá), Organizer Portal, Admin Portal |

> **Đã duyệt 21/12/2026 — lát cắt dọc làm trước.** Mục tiêu giao đầu tiên là một đường chạy hết: ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT, cộng lõi thuật toán SSA. Lý do: Phase 1 có 114 FEAT, quá sức một người ([báo cáo sẵn sàng kỹ thuật §3](../_audit/TECHNICAL-READINESS-REPORT.md#3-đánh-giá-kiến-trúc)). Các FEAT Phase 1 không nằm trên đường này làm sau lát cắt. Bảng trên và cột Phase trong `features.md` giữ nguyên làm danh mục. Task và FEAT của lát cắt: [product-backlog §6](product-backlog.md#6-lát-cắt-dọc-phase-1) (lập kế hoạch 21/12/2026). Lát cắt không gồm hoàn tiền (D-VS-07).

### 3.3. Phase 2 — Hoàn thiện hệ thống bán vé (MOD-04, 05, 08, 09)

| Module | Trong phạm vi |
|---|---|
| BKG | `performance_seats` 8 trạng thái (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`); hold TTL 300 giây, ≤ 6 vé/đơn, `Idempotency-Key`; khu đứng; phân bổ theo đợt; vé mời từ `RESERVED`; đơn tổng 0 đồng (D7); WebSocket với trạng thái gộp cho khách (D15) |
| WRM | Phòng chờ theo suất/đợt, admission token TTL 600 giây, vị trí và thời gian chờ, bỏ lượt (`SKIPPED`), giảm lưu lượng khi quá tải |
| PAY | Provider mô phỏng (ADR-013), một payment `SUCCEEDED`/đơn (INV-004), sổ cái kép (INV-003), ví và `wallet_holds`, hoàn vé đơn lẻ, hoàn tiền hàng loạt (`REFUND_BATCH`), đối soát, thanh toán thành công chưa có vé, thanh quyết toán (`SETTLEMENT`), xuất báo cáo tài chính |
| TKT | Vé QR, check-in một lần (INV-006), cổng và phân công Staff, ngoại lệ check-in (`CHECKIN_EXCEPTION`), vé của tôi, tặng/chuyển tối thiểu (D5, D6), **Customer Support** |
| Lát cắt | Bảng giá tĩnh + voucher cơ bản (MOD-07), Customer Seat Viewer (MOD-03) |
| OPS | Notification giai đoạn 2, metrics/alerting cơ bản, feature flags, maintenance mode, system limits, rate limiting, backup `pg_dump` |
| Portal | Thêm Staff Portal (`/staff/...`), Finance Portal (`/finance/...`), Operations Center cơ bản (`/ops/...`) |

### 3.4. Phase 3 — Tối ưu chỗ ngồi (MOD-06, 15, 17, 18)

| Module | Trong phạm vi |
|---|---|
| SSA | Thư viện allocation thuần (vị trí theo ADR-009), chấm điểm đa tiêu chí, k ghế liền nhau (sliding window + prefix sum), timeout + fallback, 8 chế độ chọn ghế |
| GSO | Gom yêu cầu, greedy + local search, đối chiếu ILP (Python + OR-Tools), hold `ALLOCATION`, hồ sơ trọng số, dry-run, benchmark orphan rate/occupancy. `MANUAL_APPROVAL` của GSO là bước xác nhận vận hành trong batch, không phải phê duyệt qua engine MOD-01 (D10) |
| FRG | Hàm đếm ghế lẻ (làm trước), phát hiện và dự báo phân mảnh, heatmap, cảnh báo, đề xuất (phần dùng mô hình MOD-11 chờ Phase 5) |
| REC | Giải thích theo thành phần điểm, Top-K, so sánh, What-if, preset có phê duyệt (`RECOMMENDATION_PRESET`) |
| Portal | Operations Center `/ops/optimization/...` |

### 3.5. Phase 4 — Nghiệp vụ nâng cao (MOD-07, 10, 12, 16)

| Module | Trong phạm vi |
|---|---|
| RCV | Nhiều loại sự cố (đóng khu vực, ghế hỏng → `MAINTENANCE`, đổi sân khấu, đổi sơ đồ sau mở bán WF-GEN-021, đổi địa điểm, hoãn/hủy, thanh toán chưa có vé); phương án với ghế `RECOVERY_HOLD`; dry-run nội bộ/MOD-15 (D4); phê duyệt `RECOVERY_PLAN` qua `approval_requests` (không còn `plan_approvals`, D10); offer, phát hành lại vé, hoàn tiền (INV-011) |
| PRC | `pricing_policies` có phê duyệt `PRICING_POLICY`, giá động theo tốc độ bán/thời gian/lấp đầy/khu vực, giới hạn tăng giá, ưu đãi nâng cao, phân tích |
| RSL | Đăng bán, escrow, chuyển quyền, giá trần, tranh chấp (`RESALE_DISPUTE_REFUND`), `TransferPolicyService` đầy đủ (D5), phát hiện đầu cơ |
| FAE | FIFO, Lottery có seed, Time Window, Priority, Quota; giới hạn mua; chống lạm dụng, chấm điểm rủi ro, khiếu nại. **Weighted Lottery và Hybrid Queue để Phase 5** (D4) |
| Portal | `/ops/incidents/...`, `/ops/fairness`, `/admin/fairness`, `/resale/...` |

### 3.6. Phase 5 — Nghiên cứu chuyên sâu (MOD-11, 13, 19, 20, hoàn thiện MOD-14)

| Module | Trong phạm vi |
|---|---|
| TWN | Simulator tất định (schema `sim`, INV-012), hành vi người mua, so sánh kịch bản, chạy lặp nhiều seed, chuyển cấu hình được duyệt sang sự kiện (`TWIN_CONFIG_PROMOTION`); bật dry-run MOD-19 cho RCV và FAE Weighted Lottery/Hybrid |
| TTM | Timeline, tìm kiếm, snapshot, tái dựng trạng thái, replay, compensation (`TTM_COMPENSATION`, SOD-06), điều tra; tra cứu/xuất audit trail |
| AIM | Dự báo nhu cầu/doanh thu/lấp đầy, phát hiện bất thường, quản lý phiên bản mô hình (`ML_MODEL_VERSION`), **khung báo cáo dùng chung** (CSV/Excel/PDF) |
| LAB | Kịch bản, persona, load/stress/spike/soak, failure simulation, giám sát tính đúng, đo mục tiêu 10.000 giao dịch hoàn tiền hàng loạt; môi trường `perf-lab` (D11) |
| OPS (hoàn thiện) | Tracing, restore + DR, horizontal scaling, Redis nếu ADR-008 Accepted, monitoring hoàn chỉnh, môi trường `demo` |
| Portal | `/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/timeline`, `/organizer/twin/...`, `/finance/timeline`, `/admin/audit`, `/admin/simulation`, `/finance/simulation` |

## 4. Ngoài phạm vi đề tài

| Hạng mục | Lý do |
|---|---|
| Cổng thanh toán thật, nạp tiền ví thật | PAY là **mô phỏng** (ADR-013) |
| Gửi SMS/push thật | Kênh SMS/push của Notification Center là mô phỏng |
| Đăng nhập Google qua IdP thật | Còn mở (DM-OPEN-06); mặc định đề xuất IdP mô phỏng/sandbox |
| Multi-region, nhiều cụm database | Benchmark trên một máy (RISK-007) |
| Ứng dụng di động native | 6 portal dùng chung một frontend web |

## 5. Role theo phase

Định nghĩa 10 role tại [role-overview.md](../05-roles-permissions/role-overview.md) (R01–R10 trong đặc tả ≡ ROLE-01..10). Bảng dưới là phase **bắt đầu dùng** role trong luồng thật, theo đề xuất DM-OPEN-03 của [domain-model.md](../08-system-design/domain-model.md).

| Role | Bắt đầu | Lý do |
|---|---|---|
| ROLE-01 GUEST | Phase 1 | Khám phá sự kiện trên Customer Portal |
| ROLE-02 CUSTOMER | Phase 1 (đăng ký) · Phase 2 (mua vé) | |
| ROLE-03 ORGANIZER | Phase 1 | Tạo sự kiện, cấu hình bán |
| ROLE-04 VENUE_MANAGER | Phase 1 | Đặc tả v2 giao thiết kế sơ đồ cho Venue Manager ở Phase 1 |
| ROLE-05 STAFF | Phase 2 | Check-in, hỗ trợ tại sự kiện |
| ROLE-06 ACCOUNTANT | Phase 2 | Duyệt hoàn tiền (SOD-01), đối soát, thanh quyết toán |
| ROLE-07 OPERATOR | Phase 2 | Điều phối mở bán, hàng đợi; xử lý sự cố đầy đủ ở Phase 4 |
| ROLE-08 ANALYST | Phase 3 | Phân tích phân mảnh/tối ưu; dự báo và mô phỏng ở Phase 5 |
| ROLE-09 ADMIN | Phase 1 | Duyệt tổ chức, sự kiện; quản lý người dùng |
| ROLE-10 SUPER_ADMIN | Phase 1 | Quản trị role & permission; tài khoản đầu tiên tạo bằng seed có audit |

## 6. Tiêu chí thành công theo phase

Là **điều kiện nghiệm thu dự kiến**, chưa có kết quả. Mục tiêu quy mô của đặc tả (50.000 ghế/sự kiện, 200.000 truy cập khi mở bán, 50.000 người dùng đồng thời, 8 hạng vé, 15 chương trình khuyến mãi, 0% bán trùng ghế) và của vòng 1 (10.000 người cùng một ghế, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch) là **mục tiêu nghiên cứu**, chưa được đo.

| # | Tiêu chí | Phase | Cách kiểm chứng | Liên quan |
|---|---|---|---|---|
| 1 | Organizer tạo sự kiện với 8 hạng vé và cấu hình được 15 chương trình khuyến mãi; Studio thiết kế được sơ đồ có hàng cong, khu đứng | 1 | E2E + dữ liệu mẫu | EVT, MAP |
| 2 | **0 double-sell**: không ghế nào thuộc hai hold hiệu lực hoặc hai đơn `PAID` | 2 | Concurrency test (mục tiêu N = 10.000 request/ghế; báo cáo N thực tế và cấu hình máy) + truy vấn INV-001/INV-002 | BKG, PoC-01, RISK-002 |
| 3 | **0 duplicate payment**: mỗi đơn tối đa một payment `SUCCEEDED`; đơn tổng 0 đồng không có payment (D7) | 2 | Replay `Idempotency-Key`, callback trùng, thanh toán sát hạn | PAY, PoC-02, RISK-003 |
| 4 | Hold hết TTL (300 giây) được thu hồi; ghế `PAYMENT_PENDING` không bị thu hồi trong grace period | 2 | Integration test với đồng hồ giả lập | BKG |
| 5 | Luồng mua vé đầy đủ (phòng chờ → chọn ghế → hold → thanh toán mô phỏng → vé QR → check-in) pass E2E trong CI | 2 | Playwright (TASK-078) | Tất cả Phase 2 |
| 6 | SSA trả k ghế liền nhau hoặc "không có lời giải" trong timeout; GSO có báo cáo orphan seat rate, occupancy so với baseline greedy, tái lập bằng seed | 3 | Benchmark harness, PoC-04/05 | SSA, GSO, FRG |
| 7 | **Một kịch bản recovery end-to-end** ("đóng khu vực ghế") đi hết vòng đời Incident và Recovery Plan, dry-run nội bộ, phê duyệt đúng SOD-02, offer accept/decline/expire đều xử lý | 4 | E2E + báo cáo sau sự cố | RCV, PoC-06, INV-011 |
| 8 | **Mô phỏng tất định**: cùng seed + kịch bản + phiên bản code → event log giống hệt qua 3 lần chạy | 5 | So sánh hash event log `sim.run_events` | TWN, PoC-07 |
| 9 | Sơ đồ đến 50.000 ghế render bằng Canvas 2D; FPS và thời gian tải được **đo và báo cáo** kèm cấu hình máy | 0 (PoC-03) · 1 (app) | PoC-03 + đo lại trong app | MAP, RISK-008 |
| 10 | Mỗi FR của phase đang làm truy vết được tới TC trong RTM; PROGRESS phản ánh đúng thực tế | Mọi phase | Review tài liệu | GEN |

## 7. Thứ tự cắt giảm khi thiếu thời gian

Tổng ước lượng ≈ 748 SP ≈ 125 tuần cho 1 intern (chỉ Must ≈ 427 SP ≈ 71 tuần) — [roadmap.md §3](roadmap.md#3-tổng-quan-trạng-thái). Nếu thời gian thực tế ngắn hơn, cắt theo thứ tự (cắt mục 1 trước). **Không** cắt tiêu chí 2, 3, 6, 7 ở §6 và không cắt phase nào khỏi đặc tả — chỉ thu hẹp phạm vi trong phase.

| Thứ tự | Cắt / thu hẹp | Ảnh hưởng |
|---|---|---|
| 1 | Bỏ task Could (TASK-125, 129, 132) | Mất phân tích giá/công bằng nâng cao, gợi ý sự kiện AI |
| 2 | Phase 5: TWN chỉ giữ simulator lõi + 1 kịch bản (TASK-016, 069, 070); AIM chỉ giữ khung báo cáo; TTM chỉ timeline + replay (TASK-075) | Trụ cột Simulation vẫn chứng minh được tính tất định |
| 3 | Phase 4: RCV chỉ 1 kịch bản "đóng khu vực ghế" (bỏ TASK-127); FAE chỉ FIFO/Lottery/Quota (bỏ TASK-128); RSL bỏ TASK-126 | Trụ cột Recovery còn 1 kịch bản như vòng 1 |
| 4 | Phase 3: FRG chỉ hàm đếm ghế lẻ (bỏ TASK-122); REC chỉ giải thích theo thành phần điểm (bỏ TASK-123); ILP chỉ chạy dataset nhỏ | Đối chiếu yếu hơn |
| 5 | Phase 2: bỏ phần còn lại của TASK-107, 112, 113 và TASK-108 (mở rộng checkout, phòng chờ, vé của tôi, cổng); Support (TASK-115) chỉ tạo/đóng yêu cầu. **Không** cắt TASK-107a, 112a, 113a của lát cắt: BR-BKG-040 buộc checkout trước thanh toán, BR-TKT-011 buộc Staff có phân công | Luồng mua vé lõi giữ nguyên |
| 6 | Phase 1: Studio chỉ giữ TASK-099, 101 (bỏ hình học nâng cao TASK-100); ACC bỏ TASK-092..094 (giữ đăng nhập email + JWT) | Sơ đồ cong/đa hình phải nhập JSON |

Bảng trên áp dụng cho phạm vi đầy đủ. Phương án cắt riêng cho lát cắt dọc: [báo cáo Phase 4 §8](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#8-lịch-và-phương-án-cắt).

Kích hoạt cắt giảm: velocity thực tế < 70% kế hoạch trong 2 sprint liên tiếp ([sprint-planning.md §5](sprint-planning.md#5-quy-tắc-lập-sprint)), hoặc trigger của RISK-001/RISK-023.

## 8. Quyết định mở liên quan phạm vi

| # | Câu hỏi | Lựa chọn đề xuất | Cần chốt trước |
|---|---|---|---|
| 1 | Tài khoản Super Admin/Admin đầu tiên được tạo thế nào? | Seed qua migration có audit (2 Super Admin cho two-person rule SOD-04, theo DM-OPEN-03) | Phase 1 |
| 2 | Vị trí thư viện allocation (`packages/allocation` theo mindmap gốc, repo chỉ có `V-TICKET/Backend`, `V-TICKET/Frontend`) | Tạm là module thuần trong Backend từ Phase 0; chốt ADR-009 sau PoC-04/05 | Phase 3 |
| 3 | Redis có cần không? | Theo PoC-01 → ADR-008 | Cuối Phase 0 |
| 4 | Thứ tự thu hồi vé ↔ trả ghế khi hoàn tiền (DM-OPEN-02, D8) | ✅ Đã chốt 21/12/2026 — phương án A | Phase 2 (TASK-064) |
| 5 | Bảo đảm INV-002 khi phát hành lại vé (DM-OPEN-01) | Chốt tại consistency strategy sau PoC-01/02 | Cuối Phase 0 (TASK-020) |
| 6 | Mang thứ tự hàng đợi sang đợt sau, giới hạn lượt gọi lại (OD-WRM-8, OD-WRM-9) | Còn mở (D17) | Phase 2 (TASK-108) |
| 7 | MOD-12 tính lại phương án trong giới hạn đã duyệt có cần duyệt lại không (DM-OPEN-05, SOD-02) | Còn mở (D17) | Phase 4 (TASK-067) |
| 8 | IdP Google thật hay mô phỏng (DM-OPEN-06); nguồn GeoIP (DM-OPEN-07); Caddy hay Nginx (DM-OPEN-08 đã đóng 21/12/2026 theo ADR-022: nginx frontend) | DM-OPEN-06, 07 còn mở (D17) | Phase 1 (TASK-092, 093, 089) |
| 9 | Thứ tự làm Phase 1 khi 114 FEAT quá sức một người | ✅ Đã chốt 21/12/2026 — lát cắt dọc ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT + lõi SSA ([§3.2](#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)) | Phase 4 (lập backlog) |
| 10 | Các quyết định cần chốt trước từng sprint của lát cắt (D-VS-01..13) | Xem [báo cáo Phase 4 §9](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po) | Theo sprint ở [sprint-planning §3](sprint-planning.md#3-sprint-theo-lát-cắt-dọc) |

### Mốc trình diễn để kiểm chứng, không đổi phạm vi Must

Lát cắt dọc (MS-VS) là phần đầu của mốc này. Hoàn một phần và khu đứng nằm sau lát cắt. Sau PoC nền, đi qua một sự kiện, một suất và sơ đồ đã công bố, một lượt mua và quét vé. Lặp với tranh chấp ghế, hết hạn, trả tiền nhưng lỗi phát hành, hoàn một phần và kiểm tồn. Chạy riêng fixture khu đứng trước khi bật bán loại này. So first-fit và gợi ý nhóm trên cùng snapshot. Ưu tiên hoàn thiện một đường đo được trước khi mở rộng portal. Đây là thứ tự trình diễn đề xuất, chưa thay đổi phase hay cam kết mốc giao. Ghi velocity thực tế sau từng sprint và cập nhật dự báo thay vì coi 125 tuần là lịch cố định.

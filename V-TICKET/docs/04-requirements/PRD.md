# Product Requirements Document (PRD) — V-TICKET 2.0

| Thuộc tính | Giá trị |
|---|---|
| Sản phẩm | V-TICKET — Hệ thống đặt vé và tối ưu chỗ ngồi (Ticket Booking and Seat Optimization System) |
| Phiên bản định hướng | 2.0 |
| Trạng thái tài liệu | Draft — đã đồng bộ theo đặc tả v2, chờ review của Mentor |
| Trạng thái triển khai | Phase 0 và một phần Identity — xem [tiến độ](../../../PROGRESS.md) |
| Nguồn yêu cầu | [product-specification-v2.md](product-specification-v2.md) (đặc tả v2 — nguồn yêu cầu gốc của vòng này), quyết định đồng bộ [spec-v2-mapping.md](spec-v2-mapping.md) + [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md); mindmap gốc [v-ticket.md](../mindmap/v-ticket.md) (đánh số cũ); [business-requirements.md](../03-business-analysis/business-requirements.md) (`BRQ-NNN`, chỉ tham chiếu) |

## 1. Vấn đề

| # | Vấn đề (mindmap "Why") | Hệ quả | BRQ giải quyết |
|---|---|---|---|
| 1 | Tải đột biến khi mở bán | Sập hệ thống, khách gặp lỗi, bot chiếm ưu thế | BRQ-012, BRQ-013 |
| 2 | Tranh chấp ghế, nguy cơ bán trùng | Mất uy tín, tranh chấp tại cổng | BRQ-004, BRQ-005 |
| 3 | Nhóm không có ghế liền nhau | Trải nghiệm kém, nhóm bỏ mua | BRQ-014, BRQ-016 |
| 4 | Ghế lẻ làm giảm doanh thu | Ghế không bán được | BRQ-015, BRQ-018 |
| 5 | Chính sách bán dựa trên cảm tính | Giá/lịch mở bán không tối ưu | BRQ-019, BRQ-020 |
| 6 | Sự cố sát giờ diễn xử lý thủ công | Chậm, tách nhóm, đổi ghế không hỏi khách | BRQ-021, BRQ-023, BRQ-024 |
| 7 | Giao dịch dở dang khó truy vết | Trừ tiền không có vé, hoàn trùng | BRQ-007, BRQ-025 |

## 2. Mục tiêu và phi mục tiêu

### 2.1. Mục tiêu sản phẩm

| # | Mục tiêu | Đo bằng (xem §10) |
|---|---|---|
| G1 | Bán vé có ghế đúng đắn tuyệt đối dưới tranh chấp cao (tỷ lệ bán trùng cho phép 0% — đặc tả v2 §I.1) | M1, M2 |
| G2 | Ghế tốt hơn cho nhóm và ít ghế lẻ hơn baseline — lõi "đặt vé và tối ưu chỗ ngồi" của Phase 3 | M4, M5, M6 |
| G3 | Ra quyết định kinh doanh dựa trên mô phỏng tái lập | M8 |
| G4 | Phục hồi sự cố có kiểm soát, tôn trọng quyền lợi khách | M9, M10 |
| G5 | Có bằng chứng kỹ thuật trung thực (PoC, benchmark ghi rõ cấu hình máy) | M11 |
| G6 | Vận hành nghiệp vụ có kiểm soát: mọi quyết định nhạy cảm đi qua engine phê duyệt chung, có audit | M12 |

### 2.2. Phi mục tiêu (Non-goals) của phiên bản 2.0

- Tích hợp cổng thanh toán thật (chỉ **thanh toán mô phỏng**, [ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)).
- Gửi email/SMS/push thật tới khách hàng thật: Notification Center (MOD-14) dùng kênh mô phỏng.
- Đa tiền tệ, đa ngôn ngữ ngoài tiếng Việt, đa vùng (multi-region).
- Ứng dụng mobile native: 6 portal là một frontend web responsive (đặc tả v2 §VIII).
- Multi-tenancy nâng cao.
- Vận hành production thật với khách hàng thật.

## 3. Người dùng mục tiêu và 6 portal

Chi tiết persona tại [user-personas.md](../03-business-analysis/user-personas.md); role, scope, SoD tại [role-overview.md](../05-roles-permissions/role-overview.md). Đặc tả v2 §VIII chia giao diện thành **6 portal trong cùng một frontend**, routing và phân quyền riêng ([spec-v2-mapping.md §7](spec-v2-mapping.md#7-sáu-portal-mục-viii)). Một người dùng nhiều role thấy nhiều portal; quyền vẫn kiểm tra theo permission + scope ở backend.

| Portal | Role | Route prefix | Chức năng (đặc tả v2) | Phase bắt đầu có màn hình |
|---|---|---|---|---|
| Customer Portal | ROLE-01 GUEST, ROLE-02 CUSTOMER | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | Tìm kiếm, đặt vé, quản lý vé | Phase 1 (khám phá sự kiện), Phase 2 (mua vé) |
| Organizer Portal | ROLE-03 ORGANIZER, ROLE-04 VENUE_MANAGER | `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`) | Quản lý sự kiện, địa điểm, sơ đồ | Phase 1 |
| Staff Portal | ROLE-05 STAFF | `/staff/...` | Quét QR, kiểm vé, hỗ trợ | Phase 2 |
| Finance Portal | ROLE-06 ACCOUNTANT | `/finance/...` | Thanh toán, đối soát, hoàn tiền | Phase 2 |
| Operations Center | ROLE-07 OPERATOR, ROLE-08 ANALYST | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`) | Giám sát, tối ưu, mô phỏng, xử lý sự cố | Phase 1 (giám sát cơ bản) → Phase 5 |
| Admin Portal | ROLE-09 ADMIN, ROLE-10 SUPER_ADMIN | `/admin/...` | Quản trị toàn bộ nền tảng, hộp phê duyệt | Phase 1 |

Các tiền tố cũ `/studio`, `/analytics`, `/simulation`, `/lab` đã bỏ. Danh mục màn hình: [screen-inventory.md](../12-ui-ux/screen-inventory.md); yêu cầu đáp ứng theo portal: NFR-048.

## 4. Lĩnh vực áp dụng

Theo đặc tả v2 §I.2 và [spec-v2-mapping.md §9](spec-v2-mapping.md#9-lĩnh-vực-áp-dụng):

| Lĩnh vực | Ảnh hưởng đến thiết kế |
|---|---|
| Concert, lễ hội âm nhạc | Tải đột biến khi mở bán (MOD-05, MOD-16), khu đứng không đánh số (MOD-03, MOD-04 FEAT-BKG-019) |
| Sân vận động, sự kiện thể thao | Sơ đồ lớn đến 50.000 ghế (mục tiêu), nhiều cổng vào (MOD-09) |
| Rạp chiếu phim | Suất chiếu lặp nhiều lần mỗi ngày (MOD-02 suất diễn), sơ đồ nhỏ dùng lại |
| Nhà hát, chương trình biểu diễn nghệ thuật | Ghế có số, hạng vé theo khu, ghế hạn chế tầm nhìn (thuộc tính `view_restriction`) |
| Hội nghị, hội thảo; triển lãm | Vé theo phiên, khu đứng, thông tin người tham dự (FEAT-BKG-024) |
| Sự kiện nội bộ doanh nghiệp | Vé mời không bán công khai từ ghế `RESERVED` (FEAT-BKG-029), đợt mở bán theo thành viên |
| Khu vui chơi, giải trí có phân bổ chỗ ngồi | Phân bổ ghế tự động (MOD-06, MOD-15) |

## 5. Quy mô mục tiêu

Đặc tả v2 §I.1 và master prompt. Đây là **mục tiêu thiết kế và kiểm thử (research target), chưa phải năng lực đã chứng minh**; chưa có số đo nào. NFR hiện thực ở [non-functional-requirements.md §1](non-functional-requirements.md#1-mục-tiêu-benchmark-của-dự-án).

| Thông số | Mục tiêu | NFR |
|---|---|---|
| Số ghế mỗi sự kiện | 50.000 | NFR-008, NFR-002 |
| Người truy cập khi mở bán | 200.000 | NFR-009 |
| Người dùng đồng thời | 50.000 | NFR-010 |
| Người cùng đặt một ghế | 10.000 | NFR-011 |
| Thời gian giữ ghế mặc định | 5 phút | NFR-017 |
| Số vé tối đa mỗi đơn | 6 | NFR-019 |
| Số hạng vé | 8 | NFR-045 |
| Chương trình khuyến mãi | 15 (mỗi sự kiện) | NFR-046, NFR-047 |
| Tỷ lệ bán trùng ghế cho phép | 0% | NFR-015 |
| Tái phân bổ ghế khi sự cố | 500–5.000 ghế | NFR-006 |
| Hoàn tiền hàng loạt | 10.000 giao dịch | NFR-007 |
| Số module / số role | 20 / 10 | Ràng buộc cấu trúc |

## 6. Tổng quan giải pháp theo trụ cột

```mermaid
flowchart LR
    subgraph FOUND["Nền tảng bán vé (Phase 1-2)"]
        F1["Identity, Event, Seat Map"]
        F2["Booking + Waiting Room"]
        F3["Payment mô phỏng + Ticket"]
    end
    subgraph OPT["Optimization (Phase 3)"]
        O1["Smart Seat Allocation (1 nhóm)"]
        O2["Global Seat Optimization (nhiều nhóm)"]
        O3["Fragmentation + Explainable Recommendation"]
    end
    subgraph REC["Recovery (Phase 4-5)"]
        R1["Adaptive Recovery"]
        R2["Transaction Time Machine"]
    end
    subgraph SIM["Simulation (Phase 5)"]
        S1["Event Digital Twin (seed tất định)"]
        S2["Performance Lab"]
    end
    F1 --> F2 --> F3
    O1 --> F2
    O3 --> O1
    O2 --> R1
    S1 -.->|"dry-run tùy chọn"| R1
    F3 --> R2
```

| Trụ cột | Giải pháp | Kỹ thuật chính (đề xuất) |
|---|---|---|
| Nền tảng | Giữ ghế nguyên tử bằng cập nhật có điều kiện trong PostgreSQL, hold có TTL, 8 trạng thái ghế, outbox + event log từ Phase 1 | [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md), [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Optimization | Tìm k ghế liền nhau (quét cửa sổ trượt B1′ làm baseline; prefix sum chỉ khi đo p95 > 50 ms, ADR-009 đang Proposed), 8 chế độ lựa chọn ghế, chấm điểm đa tiêu chí (khoảng cách, góc nhìn, liền kề, giá, phân mảnh, tiếp cận); phân bổ lô nhiều nhóm bằng greedy/local search, đối chiếu ILP OR-Tools; timeout + fallback greedy; giải thích kết quả | Thư viện thuần TypeScript ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) |
| Simulation | Discrete-event simulation, PRNG có seed, dùng chung thư viện allocation, dữ liệu schema riêng | [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md) |
| Recovery | Impact analysis → sinh ứng viên → matching (greedy theo nhóm, Hungarian, Min-Cost Max-Flow) → so sánh chiến lược → duyệt qua engine MOD-01 → offer → phát hành lại/hoàn tiền; truy vết và bù trừ ở MOD-20 | MOD-12, MOD-20 |

Trước Phase 5, dry-run phương án phục hồi dùng dry-run nội bộ của MOD-12/MOD-15; mô phỏng MOD-19 là tùy chọn và bật ở Phase 5 (quyết định D4 khi đồng bộ đặc tả v2).

## 7. Module theo nhóm A–G và phase

Đánh số theo đặc tả v2 ([docs/README.md §4](../README.md#4-danh-mục-module-và-mã)); mã 3 ký tự giữ nguyên nên mọi `FEAT-<CODE>-NNN` không đổi. Số feature hiệu lực đếm bằng script từ `features.md` (không tính mã Deprecated) — danh sách FR tại [functional-requirements.md](functional-requirements.md).

| Nhóm | Module | Chức năng chính (đặc tả v2 §II) | Phase | Feature hiệu lực |
|---|---|---|---|---|
| A. Quản lý nền tảng và sự kiện | [MOD-01 ACC](../06-modules/01-account-identity/features.md) | Quản lý tài khoản, phân quyền; engine phê duyệt chung | 1 | 29 |
| | [MOD-02 EVT](../06-modules/02-event-management/features.md) | Quản lý sự kiện, mở bán; cấu hình khuyến mãi | 1 | 35 |
| | [MOD-03 MAP](../06-modules/03-seat-map-engine/features.md) | Thiết kế sơ đồ chỗ ngồi (Seat Map Studio) | 1 | 39 |
| B. Đặt vé và điều phối truy cập | [MOD-04 BKG](../06-modules/04-booking-engine/features.md) | Đặt vé và giữ ghế thời gian thực | 2 | 29 |
| | [MOD-05 WRM](../06-modules/05-virtual-waiting-room/features.md) | Phòng chờ trực tuyến | 2 | 18 |
| | [MOD-06 SSA](../06-modules/06-smart-seat-allocation/features.md) | Tự động lựa chọn ghế (8 chế độ) | 3 | 18 |
| C. Giá vé và tài chính | [MOD-07 PRC](../06-modules/07-dynamic-pricing/features.md) | Định giá vé động; áp dụng khuyến mãi | 4 (lát cắt từ Phase 2) | 25 |
| | [MOD-08 PAY](../06-modules/08-wallet-payment/features.md) | Ví, thanh toán, đối soát | 2 | 25 |
| D. Vé điện tử và chuyển nhượng | [MOD-09 TKT](../06-modules/09-ticket-checkin/features.md) | Phát hành vé, kiểm soát vào cửa; Customer Support | 2 | 27 |
| | [MOD-10 RSL](../06-modules/10-resale-marketplace/features.md) | Sàn chuyển nhượng vé | 4 | 18 |
| E. AI, phân tích và xử lý sự cố | [MOD-11 AIM](../06-modules/11-ai-machine-learning/features.md) | Dự báo, phân tích thông minh; khung báo cáo | 5 | 26 |
| | [MOD-12 RCV](../06-modules/12-adaptive-recovery/features.md) | Xử lý sự cố, tái phân bổ ghế | 4 | 28 |
| F. Kiểm thử và vận hành | [MOD-13 LAB](../06-modules/13-performance-laboratory/features.md) | Giả lập, kiểm thử hiệu năng | 5 | 16 |
| | [MOD-14 OPS](../06-modules/14-infrastructure-devops/features.md) | Hạ tầng, vận hành; Notification Center | 1 (cơ bản) → 5 | 29 |
| G. 6 module đặc trưng | [MOD-15 GSO](../06-modules/15-global-seat-optimization/features.md) | Tối ưu chỗ ngồi toàn cục | 3 | 19 |
| | [MOD-16 FAE](../06-modules/16-fair-access-engine/features.md) | Công bằng khi mua vé | 4 | 20 |
| | [MOD-17 FRG](../06-modules/17-predictive-seat-fragmentation/features.md) | Dự báo phân mảnh ghế | 3 | 12 |
| | [MOD-18 REC](../06-modules/18-explainable-recommendation/features.md) | Giải thích kết quả đề xuất ghế | 3 | 11 |
| | [MOD-19 TWN](../06-modules/19-event-digital-twin/features.md) | Mô phỏng sự kiện trước khi vận hành | 5 | 22 |
| | [MOD-20 TTM](../06-modules/20-transaction-time-machine/features.md) | Truy vết, tái hiện giao dịch; tra cứu audit | 5 | 19 |
| | **Tổng** | | | **465** (+1 Deprecated: FEAT-PRC-010) |

## 8. Phạm vi theo 5 phase

Lộ trình theo đặc tả v2 §X, thay cho MVP/P1/P2 của bản trước. Cột điều kiện dùng phase lõi của từng workflow theo [07-workflows/README.md §3](../07-workflows/README.md) ([spec-v2-mapping.md §2](spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Kế hoạch chi tiết: [roadmap.md](../17-planning/roadmap.md), [milestones.md](../17-planning/milestones.md).

| Phase | Tên | Module | Kết quả mong đợi (đặc tả) | Điều kiện hoàn thành cấp sản phẩm |
|---|---|---|---|---|
| Phase 1 | Nền tảng quản lý | MOD-01, MOD-02, MOD-03, MOD-14 (cơ bản) | Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế, cấu hình mở bán | Luồng lõi WF01–WF06 chạy end-to-end; sự kiện chỉ công khai sau khi duyệt qua engine MOD-01 |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04, MOD-05, MOD-08, MOD-09 | Khách hàng mua vé và tham dự trọn vẹn | Luồng lõi WF07, WF08, WF11–WF16, WF18–WF20, WF23–WF25, WF30 chạy end-to-end (phần mở rộng thuộc phase sau); M1 = 0, M2 = 0 |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06, MOD-15, MOD-17, MOD-18 | Hoàn thiện lõi "đặt vé và tối ưu chỗ ngồi" | WF09, WF10 chạy; báo cáo M4–M6 so với baseline (PoC-04, PoC-05) |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07, MOD-10, MOD-12, MOD-16 | Vận hành nghiệp vụ phức tạp, xử lý tình huống thực tế | WF17, WF21, WF22, WF26 chạy (dry-run nội bộ, chưa cần MOD-19); M10 = 0 (PoC-06) |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11, MOD-13, MOD-19, MOD-20, hoàn thiện MOD-14 | Mô phỏng, dự báo, đo lường, truy vết | WF27–WF29 chạy; M8 (PoC-07), M11; đo các mục tiêu quy mô ở §5 |

**Nền tảng từ Phase 1** (đặc tả v2 §X): bảng `domain_events` + outbox, `audit_logs`, `idempotency_records`, khung kiểm thử (Jest, Testcontainers), giám sát cơ bản. **Lát cắt tối thiểu trước phase chính thức**: bảng giá tĩnh, snapshot giá, khóa giá trong hold và voucher cơ bản (MOD-07, dùng ở Phase 2); hoàn vé đơn lẻ (MOD-08, Phase 2); hàm đếm ghế lẻ (MOD-17, dùng ở Phase 3).

## 9. Chức năng dùng chung và điểm nhấn

### 9.1. Chức năng dùng chung (đặc tả v2 §V)

Giữ 20 module, mỗi nhóm gắn vào một module sở hữu ([spec-v2-mapping.md §4](spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)):

| Nhóm | Module sở hữu | Module khác dùng thế nào |
|---|---|---|
| Notification Center (in-app, email, SMS mô phỏng, push; template; gửi lại khi lỗi) | MOD-14 OPS | Cung cấp template, phát domain event; tùy chọn nhận thông báo ở MOD-01 |
| Customer Support (yêu cầu hỗ trợ, phân công, escalation, đánh giá) | MOD-09 TKT | Staff/Operator xử lý; khiếu nại thanh toán chuyển Accountant; liên kết timeline MOD-20 |
| Dashboard & Reporting (báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF) | MOD-11 AIM (khung báo cáo) | Mỗi module giữ dashboard nghiệp vụ của mình; dashboard hệ thống ở MOD-14 |
| Approval Workflow (tổ chức, sự kiện, đổi sơ đồ sau mở bán, chính sách giá, hoàn tiền hàng loạt, phương án phục hồi, thanh quyết toán…) | MOD-01 ACC (`approval_requests`) | Module tạo request theo `subject_type`, phản ứng `identity.approval.approved`/`rejected`; người yêu cầu ≠ người duyệt |
| Audit & Activity Log | Ghi: shared kernel `audit_logs`; tra cứu/xuất: MOD-20 TTM | Mọi module ghi qua `AuditService`; nhật ký hoạt động người dùng ở MOD-01 là bộ lọc trên cùng dữ liệu |

### 9.2. Top 8 module điểm nhấn (đề xuất)

Theo đặc tả v2 §XI — đây là **đề xuất** về chiều sâu kỹ thuật và khả năng trình diễn, **chưa thể kết luận là tính năng độc quyền trên thị trường** và chưa có kết quả đo.

| Xếp hạng | Module | Điểm nổi bật (đặc tả) | Bằng chứng cần có |
|---|---|---|---|
| 1 | MOD-12 RCV Adaptive Recovery Engine | Tìm phương án thay thế khi hàng trăm ghế gặp sự cố | PoC-06, NFR-006 |
| 2 | MOD-15 GSO Global Seat Optimization | Tối ưu phục vụ nhiều nhóm khách | PoC-05, M4–M6 |
| 3 | MOD-19 TWN Event Digital Twin | Mô phỏng quyết định kinh doanh trước khi mở bán | PoC-07, NFR-042 |
| 4 | MOD-03 MAP Seat Map Engine | Tự xây dựng trình thiết kế sơ đồ ghế tương tác | PoC-03, NFR-002 |
| 5 | MOD-17 FRG Predictive Seat Fragmentation | Dự báo và hạn chế ghế lẻ khó bán | M5 so với baseline |
| 6 | MOD-20 TTM Transaction Time Machine | Tái hiện trạng thái giao dịch trong quá khứ | NFR-029 |
| 7 | MOD-06 SSA Smart Seat Allocation | Tìm chỗ ngồi theo nhiều ràng buộc | PoC-04, NFR-004 |
| 8 | MOD-16 FAE Fair Access Engine | Điều phối quyền mua công bằng khi quá tải | Kết quả bốc thăm tái lập, kiểm toán được |

## 10. Chỉ số thành công

Mọi chỉ số dưới đây là **mục tiêu**, chưa có số đo. Đo trong môi trường lab/mô phỏng theo [benchmark-strategy.md](../11-algorithms/benchmark-strategy.md).

| ID | Chỉ số | Mục tiêu | Cách đo |
|---|---|---|---|
| M1 | Số vi phạm bán trùng ghế (INV-001/002) | 0 (tỷ lệ cho phép 0%) | Truy vấn kiểm tra invariant sau mỗi test đồng thời và mỗi run mô phỏng |
| M2 | Số đơn có > 1 payment `SUCCEEDED` (INV-004) | 0 | Truy vấn kiểm tra sau test retry/idempotency |
| M3 | Hold API p95 dưới tải mục tiêu | Theo [NFR-001](non-functional-requirements.md) | k6 |
| M4 | Group satisfaction rate (nhóm nhận ghế liền nhau) | Cao hơn baseline greedy tuần tự trên cùng seed | Dry-run MOD-15 (Phase 3), mô phỏng MOD-19 (Phase 5) |
| M5 | Orphan seat rate | Thấp hơn baseline greedy tuần tự trên cùng seed | MOD-15 + MOD-17 |
| M6 | Occupancy rate | Không thấp hơn baseline | Dry-run MOD-15 / mô phỏng MOD-19 |
| M7 | Allocation latency | Theo NFR-004, NFR-005 | Benchmark LAB |
| M8 | Tính tất định mô phỏng | 100% run lặp lại cùng seed cho kết quả trùng khớp | So sánh hash chuỗi event |
| M9 | Tỷ lệ khách bị ảnh hưởng được tái phân bổ giữ nhóm | Báo cáo theo từng chiến lược (không đặt ngưỡng tuyệt đối trước PoC-06) | Dry-run + báo cáo sau sự cố |
| M10 | Số lần đổi ghế không có chấp nhận/hành động mặc định đã duyệt (INV-011) | 0 | Audit log + kiểm tra recovery offers |
| M11 | Báo cáo benchmark có đủ metadata (cấu hình máy, dataset, seed) | 100% | Review báo cáo LAB |
| M12 | Quyết định phê duyệt có người yêu cầu ≠ người duyệt và có audit | 100% (NFR-050) | Truy vấn `approval_steps` ↔ `audit_logs` |

## 11. Giả định và phụ thuộc

| Loại | Nội dung |
|---|---|
| Giả định | Payment provider mô phỏng đủ để chứng minh idempotency và xử lý callback trễ |
| Giả định | Benchmark chạy trên một máy, kết quả quy đổi quy mô có ghi phương pháp (rủi ro R07) |
| Phụ thuộc | PoC-01 quyết định dùng Redis hay chỉ PostgreSQL ([ADR-008](../18-decisions/ADR-008-redis-usage.md)) |
| Phụ thuộc | PoC-03 quyết định khả năng render 50.000 ghế bằng Canvas 2D ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)) |
| Phụ thuộc chéo phase | MOD-12 (Phase 4) dùng dry-run nội bộ/dry-run MOD-15; mô phỏng MOD-19 và chiến lược Weighted Lottery/Hybrid của MOD-16 bật ở Phase 5 |
| Phụ thuộc chéo phase | Chuyển nhượng vé (WF17) dùng chính sách của MOD-10; MOD-09 hiện thực tối thiểu cùng interface ở Phase 2 |

## 12. Câu hỏi mở

| ID | Câu hỏi | Ảnh hưởng | Người quyết định |
|---|---|---|---|
| OQ-01 | Grace period thanh toán sát hạn hold là bao lâu (đề xuất 120 giây)? | BKG, PAY | Nhóm phát triển + Mentor |
| OQ-02 | Thời điểm trả ghế về bán sau hoàn vé (`refund_returns_inventory`, DM-OPEN-02) — thời điểm đã chốt phương án A (21/12/2026); còn mở giá trị mặc định của cờ | BKG, PAY, GSO | Organizer (theo sự kiện) + PO |
| OQ-03 | Dùng Redis cho hold/queue hay chỉ PostgreSQL? | BKG, WRM | PoC-01 → ADR-008 |
| OQ-04 | Vị trí thư viện allocation (`packages/allocation` hay trong `V-TICKET/Backend`)? | SSA, GSO, FRG, TWN | ADR-009 |
| OQ-05 | Check-in offline thuộc Phase 2 hay phase sau? | TKT | Mentor |
| OQ-06 | Ngưỡng duyệt hoàn tiền mặc định cho tổ chức mới là bao nhiêu? | PAY | Organizer + Accountant |
| OQ-07 | Pre-materialize `performance_seats` khi mở bán hay sinh lười? | BKG | ADR (đề xuất pre-materialize) |
| OQ-08 | Chiến lược phục hồi mặc định (Balanced hay Maximize Satisfaction)? | RCV | Organizer + PoC-06 |
| OQ-09 | Đăng nhập Google dùng IdP thật hay IdP mô phỏng; nguồn GeoIP cho phát hiện đăng nhập bất thường | ACC | PO |
| OQ-10 | Reverse proxy Caddy hay Nginx | OPS | Nhóm phát triển |
| OQ-11 | Chuyển lượt hàng đợi giữa các đợt mở bán và giới hạn số lần gọi lại lượt (OD-WRM-8, OD-WRM-9) | WRM | PO |
| OQ-12 | Tính lại phương án phục hồi trong giới hạn đã duyệt có cần duyệt lại không (SOD-02) | RCV, ACC | PO |

## 13. Liên kết

- [BRD](BRD.md) · [SRS](SRS.md) · [Functional Requirements](functional-requirements.md) · [Non-functional Requirements](non-functional-requirements.md) · [Requirements Traceability](requirements-traceability.md)
- [Đặc tả v2](product-specification-v2.md) · [Ánh xạ đặc tả v2](spec-v2-mapping.md) · [Workflows WF01–WF30](../07-workflows/README.md) · [Roadmap](../17-planning/roadmap.md)

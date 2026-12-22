# Dependencies & Critical Path — V-TICKET 2.0

> Phụ thuộc giữa phase, PoC, lát cắt tối thiểu và quyết định kiến trúc (ADR) theo lộ trình Phase 0–5 ([roadmap.md](roadmap.md)).
> Phụ thuộc giữa **module** ở mức thiết kế xem [module-dependencies.md](../06-modules/module-dependencies.md). Tất cả là **kế hoạch**.

## 1. Đồ thị phụ thuộc phase / PoC

Nút tô đỏ = critical path; nét đứt = phụ thuộc mềm (tùy chọn hoặc chỉ bật ở phase sau).

```mermaid
flowchart LR
    subgraph P0["Phase 0 - Tài liệu, nền tảng kỹ thuật và PoC"]
        DOC["Tài liệu theo đặc tả v2"]
        POC1["PoC-01 Concurrency"]
        POC2["PoC-02 Idempotency"]
        POC3["PoC-03 Render 50k ghế"]
        ADR0["ADR-008, ADR-012, ADR-007"]
        DES["Thiết kế Phase 1-2"]
        INIT["Khung dự án"]
    end

    subgraph P1["Phase 1 - Nền tảng quản lý"]
        FND["Nền tảng dùng chung: outbox, audit, idempotency, CI, giám sát"]
        APR["Engine phê duyệt MOD-01"]
        ACC["MOD-01 ACC"]
        EVT["MOD-02 EVT + cấu hình khuyến mãi"]
        MAP["MOD-03 MAP + Studio"]
        NTF["MOD-14 Notification giai đoạn 1"]
    end

    subgraph P2["Phase 2 - Hoàn thiện bán vé"]
        PRCS["Lát cắt PRC: giá tĩnh + voucher"]
        BKG["MOD-04 BKG"]
        WRM["MOD-05 WRM"]
        PAY["MOD-08 PAY + hoàn vé đơn lẻ"]
        TKT["MOD-09 TKT + tặng/chuyển tối thiểu + Support"]
    end

    subgraph P3["Phase 3 - Tối ưu chỗ ngồi"]
        POC45["PoC-04, PoC-05 + ADR-009"]
        FRGS["Lát cắt FRG: đếm ghế lẻ"]
        SSA["MOD-06 SSA"]
        GSO["MOD-15 GSO + dry-run"]
        FRG["MOD-17 FRG"]
        REC["MOD-18 REC"]
    end

    subgraph P4["Phase 4 - Nghiệp vụ nâng cao"]
        POC6["PoC-06 Recovery matching"]
        RCV["MOD-12 RCV"]
        PRC["MOD-07 PRC đầy đủ"]
        RSL["MOD-10 RSL"]
        FAE["MOD-16 FAE"]
    end

    subgraph P5["Phase 5 - Nghiên cứu chuyên sâu"]
        POC7["PoC-07 Simulator tất định"]
        TWN["MOD-19 TWN"]
        TTM["MOD-20 TTM"]
        AIM["MOD-11 AIM"]
        LAB["MOD-13 LAB"]
        OPS5["MOD-14 hoàn thiện"]
    end

    DOC --> POC1 & POC2 & POC3
    POC1 & POC2 --> ADR0
    ADR0 & POC3 --> DES --> INIT
    INIT --> FND --> APR
    FND --> ACC --> APR
    APR --> EVT
    EVT --> MAP
    POC3 --> MAP
    FND --> NTF
    EVT --> PRCS
    MAP --> BKG
    POC1 & POC2 --> BKG
    PRCS --> BKG
    BKG --> WRM
    BKG --> PAY --> TKT
    BKG --> POC45 --> FRGS --> SSA --> GSO
    GSO --> FRG
    SSA --> REC
    GSO --> POC6 --> RCV
    PAY --> RCV
    TKT --> RCV
    PRCS --> PRC
    TKT --> RSL
    WRM --> FAE
    RCV --> POC7
    SSA --> POC7 --> TWN
    FND --> TTM
    TWN -.-> RCV
    TWN -.-> FAE
    FND -.-> LAB
    TWN --> AIM
    LAB --> OPS5

    classDef crit fill:#fde2e2,stroke:#c0392b,stroke-width:2px
    class DOC,POC1,ADR0,DES,INIT,FND,ACC,APR,EVT,MAP,BKG,PAY,TKT,POC45,FRGS,SSA,GSO,POC6,RCV,POC7,TWN,LAB,OPS5 crit
```

Nét đứt `TWN -.-> RCV` và `TWN -.-> FAE`: MOD-19 chỉ được **bật thêm** cho dry-run phương án phục hồi và Weighted Lottery/Hybrid Queue ở Phase 5 (D4); Phase 4 không chờ MOD-19.

## 2. Critical path

Thời lượng tính từ SP ước lượng của task trên đường găng chia ~12 SP/sprint 2 tuần; là **ước lượng**, chưa có velocity thực tế.

| Thứ tự | Mắt xích | Vì sao nằm trên critical path | Thời lượng ước lượng |
|---|---|---|---|
| 1 | Tài liệu → PoC-01/02 → ADR-008/012 → thiết kế Phase 1–2 → khung dự án | Cơ chế giữ ghế và Redis quyết định schema và hạ tầng | ~11 tuần sau phần tài liệu |
| 2 | Nền tảng dùng chung → MOD-01 (RBAC + engine phê duyệt) → MOD-02 → MOD-03 | Sự kiện cần duyệt qua `approval_requests`; booking cần suất diễn + sơ đồ đã publish | Phần Must của Phase 1 ~19 tuần |
| 3 | MOD-04 hold/order → MOD-08 thanh toán → MOD-09 vé | Luồng mua vé tuần tự; lát cắt PRC phải có trước khi tạo đơn | Phần Must của Phase 2 ~15 tuần |
| 4 | PoC-04/05 → đếm ghế lẻ → SSA → GSO | Recovery (Phase 4) dùng thư viện allocation và GSO dry-run | Phần Must của Phase 3 ~8 tuần |
| 5 | PoC-06 → RCV (incident → phương án → phê duyệt → thực thi) | Trụ cột Recovery | Phần Must của Phase 4 ~10 tuần |
| 6 | PoC-07 → simulator → LAB → hoàn thiện OPS → báo cáo cuối | Trụ cột Simulation và đánh giá cuối | Phần Must của Phase 5 ~9 tuần |

- Với **một intern**, các nhánh song song (WRM, Support, PRC đầy đủ, RSL, FAE, AIM, TTM) thực tế chạy tuần tự; critical path chỉ quyết định **thứ tự** và **cái gì không được trễ**.
- MOD-19 TWN không còn nằm trước MOD-12 RCV như vòng 1 (khi đó Phase 18 Event Simulation chặn Phase 17 Adaptive Recovery). Theo D4, RCV dùng dry-run nội bộ/MOD-15 nên critical path ngắn hơn và phù hợp thứ tự phase của đặc tả.

### 2.1. Critical path của lát cắt dọc

Đường dài nhất theo SP trong đồ thị phụ thuộc của [product-backlog §6.3](product-backlog.md#63-task), tính bằng script: **101 SP**.

031a → 089a → 089d → 033b → 090a → 091a → 037a → 039a → 041a → 041b → 039b → 039c → 040a → 039e → 045a → 046a → 046b → 048a → 107a → 060c → 060a → 060b → 107b → 078a

| Đoạn | Vì sao |
|---|---|
| Migration → job → outbox relay | Mọi module sau cần migration và outbox |
| Phê duyệt → tổ chức → venue → sơ đồ → suất → hạng vé → nộp duyệt → mở bán | BR-EVT-002 và BR-EVT-014: chỉ nộp duyệt khi đủ suất, hạng, đợt bán; chỉ mở bán khi sự kiện đã công khai |
| Tồn kho → giữ ghế → đơn → checkout → thanh toán | BR-BKG-040, ADR-017 |
| Checkout UI → E2E | Bằng chứng cuối của lát cắt |

- Với một người làm, tổng SP (258) quyết định thời lượng, không phải critical path. Critical path chỉ cho biết task nào trễ thì cả lát cắt trễ.
- PoC-01 → ADR-012 (TASK-017a, 010a, 018a) không nằm trên đường dài nhất nhưng phải xong trước TASK-046a.
- Sổ cái và provider (TASK-061a, 059a), lõi SSA, PoC-03 có dư thời gian.

## 3. Bảng phụ thuộc phase

| Phase | Phụ thuộc trực tiếp | Loại | Ghi chú |
|---|---|---|---|
| Phase 0 | — | — | Tài liệu đang làm; PoC-01/02/03 dùng INV-001, INV-004 làm tiêu chí đúng/sai |
| Phase 1 | Phase 0 (MS-0) | Finish-to-Start | Khung dự án + schema Phase 1; ADR-012 phải được chốt sau PoC-01 (hiện Proposed) |
| Phase 2 | Phase 1 (MS-1), PoC-01, PoC-02 | Finish-to-Start | Cần suất diễn, sơ đồ đã publish, đợt mở bán, khuyến mãi đã cấu hình, engine phê duyệt (hoàn vé, thanh quyết toán) |
| Phase 3 | Phase 2 (MS-2) | Finish-to-Start | PoC-04/05 chạy trên `performance_seats` thật; gợi ý ghế tạo hold |
| Phase 4 | Phase 3 (MS-3), Phase 2 | Finish-to-Start | RCV cần thư viện allocation, GSO dry-run, hoàn tiền, phát hành lại vé; PRC đầy đủ thay lát cắt Phase 2 |
| Phase 5 | Phase 4 (MS-4), dữ liệu từ Phase 1 | Finish-to-Start | TTM/AIM dùng `domain_events`, `audit_logs` tích lũy từ Phase 1 |

## 4. Phụ thuộc chéo phase và cách xử lý

Các điểm module phase sớm cần chức năng của module phase muộn (xem RISK-024, RISK-026 trong [risk-management.md](risk-management.md)).

| Cần | Ở phase | Phụ thuộc module (phase chính thức) | Cách xử lý | Nguồn |
|---|---|---|---|---|
| Giá vé khi tạo đơn | 2 | MOD-07 PRC (4) | Lát cắt bảng giá tĩnh + snapshot + khóa giá (TASK-104) | spec-v2-mapping §2 |
| Áp dụng voucher | 2 | MOD-07 PRC (4); cấu hình MOD-02 (1) | Lát cắt voucher cơ bản, bộ đếm ở `pricing_usage_counters` (TASK-105) | D18, D19 |
| Tặng/chuyển vé | 2 | MOD-10 RSL (4) sở hữu `TransferPolicyService` | MOD-09 cài interface tối giản (TASK-114); RSL thay bằng bản đầy đủ (TASK-126) | D5, D6 |
| Hoàn vé | 2 | MOD-12 RCV (4) cho phương án đổi ghế | Hoàn vé đơn lẻ theo chính sách (TASK-064) | spec-v2-mapping §2 |
| Đếm ghế lẻ cho chấm điểm | 3 | MOD-17 FRG (3) | Làm hàm đếm trước SSA/GSO (TASK-121) | spec-v2-mapping §2 |
| Dry-run phương án phục hồi | 4 | MOD-19 TWN (5) | Dry-run nội bộ/MOD-15 (TASK-071); MOD-19 tùy chọn ở Phase 5 (TASK-135) | D4 |
| Weighted Lottery, Hybrid Queue | 4 | MOD-19 TWN (5) | Dời 2 chiến lược này sang Phase 5 (TASK-135) | D4 |
| Liên kết timeline giao dịch từ Customer Support | 2 | MOD-20 TTM (5) | Ẩn liên kết đến Phase 5 | Báo cáo MOD-09 |
| Báo cáo định kỳ dùng chung | 2 (tài chính, sự kiện) | MOD-11 AIM (5) khung báo cáo | Module giữ báo cáo nghiệp vụ riêng (ví dụ FEAT-PAY-025, FEAT-EVT-016); khung chung ở TASK-130 | spec-v2-mapping §4 |
| Phê duyệt mọi loại đối tượng | 1 → 5 | MOD-01 ACC (1) | Engine phê duyệt làm ở Phase 1 với registry đủ 21 subject type (TASK-090) | D9, D10 |
| Thông báo cho mọi luồng | 1 → 5 | MOD-14 OPS (1 cơ bản → 5) | Notification giai đoạn 1 ở Phase 1, mở rộng Phase 2 và Phase 5 | spec-v2-mapping §4 |

## 5. Phụ thuộc quyết định (ADR ← bằng chứng)

| ADR | Trạng thái hiện tại | Chờ bằng chứng từ | Chặn |
|---|---|---|---|
| ADR-001 Modular Monolith | Accepted (D-001) | — | — |
| ADR-002 PostgreSQL là nguồn sự thật trạng thái ghế | Accepted (D-002) | PoC-01 xác nhận hiệu năng | Thiết kế schema Phase 0 |
| ADR-006 Canvas 2D | Accepted (D-006) | PoC-03 xác nhận ở 50.000 ghế | Phase 1 (Studio, viewer) |
| ADR-007 Transactional Outbox + event log | Proposed | Gate A (duyệt thiết kế trước Sprint 2), gate B (đo outbox lag ở PoC-01; PoC-02 đã gộp vào TASK-088a, không còn là bằng chứng của ADR-007) — §5.1 | TASK-033a, 033b (Sprint 2–3) |
| ADR-008 Redis usage | Proposed | PoC-01 | Docker Compose (TASK-030), Phase 2 |
| ADR-009 Allocation pure library | Proposed | Số đo TASK-013a, duyệt trước Sprint 20 (lát cắt); PoC-04, PoC-05 (Phase 3) | TASK-053a (Sprint 20); trước đó tạm là module thuần trong Backend |
| ADR-010 Simulation data isolation | Proposed | PoC-07 (Phase 5) | Phase 5 (TASK-069) |
| ADR-011 JWT refresh rotation | Proposed | Duyệt trước Sprint 3 (D-VS-01) | TASK-035a (Sprint 3) |
| ADR-012 Seat hold concurrency control | Proposed | Evidence PoC-01 (TASK-010a, 018a), duyệt trước Sprint 11 | TASK-046a (Sprint 11) |
| ADR-013 Simulated payment provider | Proposed | TASK-088a (PoC-02 gộp vào idempotency), duyệt trước Sprint 14 | TASK-059a (Sprint 14) |
| ADR-014 Spec v2 alignment | Accepted | — | Toàn bộ lộ trình Phase 0–5 |
| ADR-015 Express + `pg` | Accepted 21/12/2026 | Code Identity đang dùng | Mọi module backend |
| ADR-016 Clean Architecture theo module | Accepted 21/12/2026 | Code Identity đang dùng | Mọi module backend |
| ADR-017 Hold qua các lần thử thanh toán | Proposed | Duyệt thiết kế Phase 3 | TASK-107a, 060a..d (Sprint 12–16) |
| ADR-018 Job trong process API | Proposed | Gate A (duyệt thiết kế trước Sprint 2); gate B (p95 API khi sweeper chạy, đo ở PoC-01) — §5.1 | TASK-089d, 033b (Sprint 2–3) |
| ADR-019 WebSocket native, snapshot + delta | Proposed | WS-10, WS-11 | TASK-049a, 118a (Sprint 13, 17) |
| ADR-020 Deny-by-default, transaction an toàn | Phần transaction (`withTransaction`) Accepted 21/12/2026; phần còn lại (deny-by-default, scope, request id) Proposed | Gate A: duyệt phần còn lại trước Sprint 2 | TASK-089c (Sprint 1, đã được duyệt), 036a/b (Sprint 2–3) |
| ADR-021 QR token mờ, online | Proposed | QR-OD-1, D-VS-11 | TASK-062a, 063a (Sprint 16) |
| ADR-022 Một máy, migration chạy một lần | Accepted 21/12/2026 | Duyệt thiết kế Phase 3 | TASK-031a, 089a (Sprint 1) |

### 5.1. Gate quyết định outbox, job và guard quyền

Một bảng duy nhất cho ADR-007, ADR-018 và phần còn lại của ADR-020 (D-VS-01). Gate A là duyệt **thiết kế**, gate B là xác nhận **tải** bằng số đo; hai gate không thay nhau.

| Gate | Người duyệt | Khi nào | Điều kiện dừng |
|---|---|---|---|
| A. Thiết kế: ADR-007 (outbox + event log), ADR-018 (job và relay trong process API), phần còn lại của ADR-020 | PO (chủ dự án), mentor review | Trước khi bắt đầu Sprint 2 | Chưa duyệt → không kéo TASK-033a, 089d, 036a vào Sprint 2; dev không tự chốt thiết kế relay. Sprint 1 không bị chặn (chỉ dùng phần transaction của ADR-020 đã duyệt) |
| B. Lag: Evidence PoC-01 (TASK-010a, báo cáo TASK-018a) về outbox lag p50/p95 và p95 API khi sweeper chạy | PO chốt ngưỡng chấp nhận (ADR-007 §Validation; mức cảnh báo đề xuất ở TC-OPS-035), sau đó chuyển ADR-007 và ADR-018 sang Accepted hoặc Rejected | Sprint 5, sau báo cáo PoC-01, trước Sprint 11 | Lag hoặc p95 API vượt ngưỡng → ADR giữ Proposed; không kéo TASK-046a, 049a vào sprint cho đến khi đổi phương án (ADR-018 O2) hoặc PO chấp nhận ngưỡng mới. Hai gate chỉ ghi nhận **Accepted** khi có Evidence kèm cấu hình máy, không ghi theo ước đoán |

**Trạng thái gate A: đã duyệt 21/12/2026 (PO).** Duyệt thiết kế ADR-007, ADR-018 và phần còn lại của ADR-020 như tài liệu; các ADR vẫn Proposed chờ gate B. Quyết định kèm: DB-OPEN-01 = bảng nền tảng ở schema `public` ([database-overview](../09-database/database-overview.md)); CORR-ID-01 = `X-Request-Id` không phải UUID thì sinh UUID mới làm `correlation_id`. Sprint 2 được kéo TASK-033a, 034, 089d, 036a.

PoC-02 đã gộp vào TASK-088a (idempotency, Sprint 4); outbox lag **không** đo ở PoC-02.

Tài liệu ADR: [18-decisions/](../18-decisions/README.md).

## 6. Phụ thuộc bên ngoài

| Phụ thuộc | Dùng cho | Rủi ro liên quan |
|---|---|---|
| Docker + Docker Compose trên máy dev | PoC, test tích hợp cục bộ, môi trường `local`/`demo` | RISK-007 |
| Python + OR-Tools | Đối chiếu ILP (PoC-05, TASK-057) | RISK-019 |
| GitHub Actions (runner miễn phí) | CI môi trường `test` | RISK-007 (không dùng CI runner để benchmark) |
| Một máy benchmark có cấu hình ghi lại (môi trường `perf-lab`) | Mọi số đo hiệu năng | RISK-007 |
| SMTP sandbox / kênh mô phỏng | Notification Center (email, SMS mô phỏng) | — |
| Mentor/PO review | Chốt ADR, quyết định mở D17, nghiệm thu milestone | RISK-016 |

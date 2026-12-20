# Sitemap — V-TICKET 2.0

> Bản đồ trang theo **6 portal** của đặc tả v2 (mục VIII; [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)), một frontend React duy nhất, routing và phân quyền riêng cho từng portal. Mọi màn hình: **⬜ Not Started (Planned)**.
> Cây route ở §3 **sinh bằng script** từ cột Route của `06-modules/*/ui-ux.md` (cùng nguồn với [screen-inventory.md](screen-inventory.md)). Ký hiệu trong cây: `SCR-…` = màn hình có route đó; `(alias)` = route phụ cùng component; `†` = màn hình Deprecated (ADR-014), không dựng router; tham số giữ nguyên tên module ghi (khác biệt tên tham số là quyết định mở, [screen-inventory §6.2](screen-inventory.md#62-không-nhất-quán-gần-va-chạm-kiểm-lại-sau-đồng-bộ-v2)).

## 1. Tổng quan portal

```mermaid
flowchart TB
    U["Tài khoản V-TICKET (một phiên đăng nhập)"]
    U --> CUS["Customer Portal /<br/>Guest, Customer"]
    U --> ORG["Organizer Portal /organizer<br/>Organizer, Venue Manager"]
    U --> STF["Staff Portal /staff<br/>Staff"]
    U --> FIN["Finance Portal /finance<br/>Accountant"]
    U --> OPS["Operations Center /ops<br/>Operator, Analyst"]
    U --> ADM["Admin Portal /admin<br/>Admin, Super Admin"]
    ORG --> STU["Seat Map Studio /organizer/studio"]
    ORG --> TWO["Digital Twin /organizer/twin"]
    OPS --> SIM["Mô phỏng /ops/simulation"]
    OPS --> LAB["Performance Lab /ops/lab"]
    OPS --> ANA["Phân tích /ops/analytics"]
    STF -.->|"báo cáo sự cố hiện trường"| OPS
    ORG -.->|"duyệt phương án phục hồi"| OPS
    OPS -.->|"phần tài chính của phục hồi, bù trừ"| FIN
    FIN -.->|"thanh quyết toán cấp 2"| ADM
```

## 2. Portal ↔ tài liệu ↔ số route

Số màn hình theo cách đếm của [screen-inventory §1.1](screen-inventory.md#11-số-màn-hình-theo-portal) (portal chính / có mặt ở portal kể cả route phụ, alias); số path = số path khác nhau trong cây §3 (gồm alias và route Deprecated). Bảng sinh bằng script.

<!-- GEN:sitemap-portals:start -->
| Portal | Prefix | Người dùng theo đặc tả | Khu vực con | Màn hình (portal chính / có mặt) | Số path trong cây §3 | Tài liệu |
|---|---|---|---|---|---|---|
| Customer Portal | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`, `/lotteries/...`, trang xác thực) | Guest, Customer (mọi tài khoản khi tự mua vé) | — | 76 / 76 | 65 | [customer-portal.md](customer-portal.md) |
| Organizer Portal | `/organizer` | Organizer, Venue Manager (Accountant/Analyst cấp tổ chức đọc báo cáo) | Seat Map Studio `/organizer/studio`, Digital Twin `/organizer/twin` | 86 / 103 | 104 | [organizer-portal.md](organizer-portal.md), [seat-map-studio.md](seat-map-studio.md) |
| Staff Portal | `/staff` | Staff | — | 5 / 7 | 7 | [staff-portal.md](staff-portal.md) |
| Finance Portal | `/finance` | Accountant | — | 25 / 31 | 30 | [finance-portal.md](finance-portal.md) |
| Operations Center | `/ops` | Operator, Analyst | Phân tích `/ops/analytics`, Mô phỏng `/ops/simulation`, Lab `/ops/lab`, Sự cố `/ops/incidents`, Tối ưu `/ops/optimization`, Time Machine `/ops/timeline`, Hệ thống `/ops/system` | 85 / 112 | 115 | [operations-center.md](operations-center.md), [simulation-studio.md](simulation-studio.md) |
| Admin Portal | `/admin` | Admin, Super Admin | — | 36 / 46 | 50 | [administration-portal.md](administration-portal.md) |
<!-- GEN:sitemap-portals:end -->

## 3. Cây route theo portal

### 3.1. Customer Portal — `/`

<!-- GEN:tree-Customer:start -->
```text
/  SCR-EVT-016
  /account
    /reactivate  SCR-ACC-021
  /auth
    /callback
      /google  SCR-ACC-022
  /checkout
    /:holdId  SCR-BKG-002, SCR-PRC-007
    /:orderId
      /payment  SCR-PAY-002
        /:paymentId  SCR-PAY-017
    /resale
      /:transactionId  SCR-RSL-005
  /events  SCR-EVT-001, SCR-AIM-011
    /:eventId
      /fair-access-rules  SCR-FAE-018
      /lotteries
        /:drawId  SCR-FAE-003
      /performances
        /:performanceId
          /best-available  SCR-GSO-001
          /prices  SCR-PRC-008
          /queue  SCR-WRM-001
            /admitted  SCR-WRM-002
          /resale  SCR-RSL-001
          /seats  SCR-MAP-017, SCR-SSA-001, SCR-REC-001
            /compare  SCR-SSA-003
            /recommendations
              /compare  SCR-REC-003
    /:eventSlug  SCR-AIM-020
      /performances
        /:performanceId
          /seats  SCR-BKG-001, SCR-AIM-021
    /:slug  SCR-EVT-002
  /forgot-password  SCR-ACC-004
  /invitations
    /:token  SCR-ACC-013
  /login  SCR-ACC-002
  /lotteries
    /:drawId
      /verify  SCR-FAE-005
  /maintenance  SCR-OPS-013
  /me
    /access-status  SCR-FAE-016
    /account
      /close  SCR-ACC-020
    /activity  SCR-ACC-009
    /allocations
      /:itemId  SCR-GSO-002
    /appeals  SCR-FAE-015
    /events  SCR-EVT-017
    /listings  SCR-RSL-004
    /lotteries  SCR-FAE-004
    /notification-settings  SCR-ACC-019
    /notifications  SCR-OPS-012
    /orders  SCR-BKG-004
      /:orderId  SCR-BKG-003, SCR-PRC-018
        /refund  SCR-PAY-004
    /preferences  SCR-ACC-018
      /seating  SCR-REC-004
    /profile  SCR-ACC-006
    /receipts
      /:receiptNo  SCR-PAY-018
    /recovery-offers
      /:offerId  SCR-RCV-008
    /refunds
      /:refundId  SCR-PAY-019
    /security  SCR-ACC-007
    /sessions  SCR-ACC-008
    /support  SCR-TKT-019
      /:caseId  SCR-TKT-021
      /new  SCR-TKT-020
    /tickets  SCR-TKT-001
      /:ticketId  SCR-TKT-002
        /entry-guide  SCR-TKT-014
        /resell  SCR-RSL-003
        /transfer  SCR-TKT-003
      /transfers  SCR-TKT-013
    /transactions  SCR-PAY-003
    /vouchers  SCR-PRC-009†
    /wallet  SCR-PAY-001
  /register  SCR-ACC-001
  /resale  SCR-RSL-016
    /listings
      /:listingId  SCR-RSL-002
    /transactions
      /:transactionId  SCR-RSL-006
  /reset-password  SCR-ACC-005
  /verify-email  SCR-ACC-003
```
<!-- GEN:tree-Customer:end -->

Ghi chú: ba nhánh `/events/:eventId`, `/events/:eventSlug`, `/events/:slug` là **cùng một segment** với tên tham số khác nhau (RI-1, UI-OD-01) — router thật chỉ có một nhánh. `SCR-BKG-005` (thanh countdown), `SCR-MAP-009` (sơ đồ nhúng), `SCR-SSA-002/008`, `SCR-REC-002/008` là thành phần nhúng không có path riêng.

### 3.2. Organizer Portal — `/organizer`

<!-- GEN:tree-Organizer:start -->
```text
/
  /organizer
    /approvals  SCR-ACC-029
    /events  SCR-EVT-003
      /:eventId
        /allocation-batches  SCR-GSO-003
          /:batchId  SCR-GSO-005
            /settings  SCR-GSO-004
        /allocation-insights  SCR-SSA-005
        /allocation-policy  SCR-SSA-004
        /cancellation-fee  SCR-PAY-026
        /fragmentation
          /alerts  SCR-FRG-008
        /optimization  SCR-GSO-011
          /profiles  SCR-GSO-010
        /performances
          /:performanceId
            /fragmentation  SCR-FRG-001
              /comparisons  SCR-FRG-009
              /forecast  SCR-FRG-003
              /heatmap  SCR-FRG-002
              /recommendations  SCR-FRG-004
              /snapshots  SCR-FRG-007
              /what-if  SCR-FRG-005
            /inventory  SCR-BKG-006
            /invitations  SCR-BKG-011
            /pricing  SCR-PRC-001
              /history  SCR-PRC-003
              /rules  SCR-PRC-002
            /queue  SCR-WRM-003
              /dashboard  SCR-WRM-007
            /seat-blocks  SCR-BKG-007
            /settings  SCR-REC-007
        /promotions  SCR-PRC-004†
          /:promotionId  SCR-PRC-005†
        /purchase-limits  SCR-FAE-010
        /recommendations
          /explanation-logs  SCR-REC-009
          /insights  SCR-REC-006
        /recovery-policy  SCR-RCV-010
        /resale  SCR-RSL-007
        /sales-phases
          /:phaseId
            /access-policy  SCR-FAE-001
            /entitlements  SCR-FAE-011
        /settings
          /fragmentation  SCR-FRG-006
      /:id  SCR-EVT-004
        /content  SCR-EVT-018
        /invitations  SCR-EVT-023
        /lifecycle  SCR-EVT-012
        /performances  SCR-EVT-005
          /:performanceId
            /impact  SCR-EVT-022
        /policies  SCR-EVT-007
        /promotions  SCR-EVT-024
          /:promotionId  SCR-EVT-025
        /report  SCR-EVT-013
        /sales-phases  SCR-EVT-008
        /tiers  SCR-EVT-006
    /finance  SCR-PAY-013
    /incidents  SCR-RCV-012
      /:incidentId  SCR-RCV-012
      /new  SCR-RCV-002
    /members  SCR-ACC-012
    /organization  SCR-ACC-011
      /new  SCR-ACC-010
    /ownership-transfers
      /:id  SCR-ACC-023
    /performances
      /:performanceId
        /checkin  SCR-TKT-006
        /checkin-exceptions  SCR-TKT-017
        /gates  SCR-TKT-008
          /live  SCR-TKT-018
        /heatmap  SCR-MAP-008
        /staff  SCR-TKT-009
        /tickets  SCR-TKT-010
    /pricing
      /analytics  SCR-PRC-015
      /performances
        /:performanceId
          /seat-prices  SCR-PRC-014
      /policies  SCR-PRC-012
        /:policyId  SCR-PRC-013
    /recovery
      /history  SCR-TTM-008
      /plans
        /:planId  SCR-RCV-005
    /refunds  SCR-PAY-005(alias)
      /dashboard  SCR-PAY-020(alias)
    /reports  SCR-AIM-013
      /events
        /:eventId  SCR-AIM-014
          /forecasts  SCR-AIM-007
          /pricing  SCR-AIM-019
      /library  SCR-AIM-017
      /segments  SCR-AIM-009
    /settings
      /recommendation-presets  SCR-REC-005
    /studio
      /seat-maps
        /:seatMapId
          /change-requests
            /:changeRequestId  SCR-MAP-016
          /import  SCR-MAP-006
          /versions  SCR-MAP-005
            /:versionId
              /edit  SCR-MAP-002
              /history  SCR-MAP-015
              /impact  SCR-MAP-010
              /preview  SCR-MAP-007
      /venues
        /:venueId
          /seat-maps  SCR-MAP-001
            /new  SCR-MAP-012
    /twin  SCR-TWN-001
      /compare  SCR-TWN-006
      /decisions
        /:analysisId  SCR-TWN-010
        /new  SCR-TWN-010
      /history  SCR-TWN-011
      /promotions
        /:promotionId  SCR-TWN-012
      /replications
        /:groupId  SCR-TWN-009
      /runs
        /:runId  SCR-TWN-004
          /results  SCR-TWN-005
      /scenarios
        /:scenarioId  SCR-TWN-003
          /edit  SCR-TWN-002
        /new  SCR-TWN-002
      /what-if  SCR-TWN-007
    /venues  SCR-EVT-009
      /:id  SCR-EVT-020
        /schedule  SCR-EVT-021
```
<!-- GEN:tree-Organizer:end -->

Ghi chú: `SCR-MAP-003/004/013/014` là modal/drawer trong SCR-MAP-002; `SCR-TWN-008` là modal trên các trang run/kết quả. Hai dạng route suất diễn (`/organizer/performances/...` và `/organizer/events/:eventId/performances/...`) chờ UI-OD-02.

### 3.3. Staff Portal — `/staff`

<!-- GEN:tree-Staff:start -->
```text
/
  /staff  SCR-TKT-004
    /exceptions  SCR-TKT-016
    /incidents
      /new  SCR-RCV-002
    /performances
      /:performanceId
        /seat-map  SCR-MAP-007
    /scan  SCR-TKT-005
      /manual  SCR-TKT-015
    /support  SCR-TKT-022
```
<!-- GEN:tree-Staff:end -->

### 3.4. Finance Portal — `/finance`

<!-- GEN:tree-Finance:start -->
```text
/
  /finance
    /approvals  SCR-ACC-028
      /pricing
        /:approvalRequestId  SCR-PRC-006
    /compensations  SCR-TTM-007
    /dashboards
      /refunds  SCR-PAY-020
    /escrows  SCR-PAY-012
    /events
      /:eventId
        /performances
          /:performanceId
            /fragmentation-revenue  SCR-FRG-003
    /exports  SCR-PAY-025
    /ledger  SCR-PAY-009
      /rebuild  SCR-PAY-021
    /pricing  SCR-PRC-017
    /promotions
      /:promotionId
        /review  SCR-EVT-026
    /reconciliation  SCR-PAY-010
      /:runId  SCR-PAY-011
      /trace
        /:checkId  SCR-TTM-013
    /recovery-approvals  SCR-RCV-006
    /refund-batches  SCR-PAY-007
      /:batchId  SCR-PAY-008
    /refunds  SCR-PAY-005
      /:refundId  SCR-PAY-006
    /reports  SCR-AIM-015
      /library  SCR-AIM-017
    /resale  SCR-RSL-011
    /revenue  SCR-PAY-022
    /settlements  SCR-PAY-023
      /:settlementId  SCR-PAY-024
    /simulation  SCR-TWN-001
      /decisions
        /:analysisId  SCR-TWN-010
      /runs
        /:runId  SCR-TWN-005
    /support  SCR-TKT-024
    /wallets  SCR-PAY-016
```
<!-- GEN:tree-Finance:end -->

### 3.5. Operations Center — `/ops`

<!-- GEN:tree-Ops:start -->
```text
/
  /ops
    /analytics  SCR-AIM-016
      /allocation  SCR-SSA-005
      /fairness
        /:policyId  SCR-FAE-007
        /compare  SCR-FAE-019
      /ml
        /datasets  SCR-AIM-001
          /:datasetId  SCR-AIM-002
        /feature-specs  SCR-AIM-003
        /models
          /:modelId  SCR-AIM-004
            /versions
              /:versionId  SCR-AIM-005
        /monitoring  SCR-AIM-018
      /pricing  SCR-PRC-016
      /recommendations
        /explanation-logs  SCR-REC-009
        /insights  SCR-REC-006
        /presets  SCR-REC-005
      /reports  SCR-AIM-017
      /revenue  SCR-PAY-022(alias)
      /segments  SCR-AIM-009
    /anomalies  SCR-AIM-008
    /approvals  SCR-ACC-030
    /booking  SCR-BKG-008
    /checkin  SCR-TKT-007
    /fairness
      /appeals  SCR-FAE-014
      /draws
        /:drawId
          /exclusions  SCR-FAE-009
      /policies  SCR-FAE-006
      /risk  SCR-FAE-012
        /:assessmentId  SCR-FAE-013
    /incidents  SCR-RCV-001
      /:incidentId  SCR-RCV-003
        /discrepancies  SCR-RCV-014
        /execution  SCR-RCV-007
        /plans
          /:planId  SCR-RCV-004
        /refunds  SCR-RCV-013
        /report  SCR-RCV-009
      /dashboard  SCR-RCV-011
      /new  SCR-RCV-002
    /lab  SCR-LAB-001
      /benchmarks  SCR-LAB-008
      /compare  SCR-LAB-007
      /correctness  SCR-LAB-012
      /datasets  SCR-LAB-003
      /runs
        /:runId  SCR-LAB-005
          /report  SCR-LAB-006
          /scalability  SCR-LAB-011
        /new  SCR-LAB-004
      /scenarios  SCR-LAB-002
        /:scenarioId  SCR-LAB-002
    /optimization
      /analysis
        /:performanceId  SCR-GSO-009
      /batches  SCR-GSO-006
        /:batchId
          /evaluation  SCR-GSO-012
      /compare  SCR-GSO-007
      /fragmentation
        /:performanceId  SCR-FRG-001
          /comparisons  SCR-FRG-009
          /forecast  SCR-FRG-003
          /heatmap  SCR-FRG-002
          /recommendations  SCR-FRG-004
          /snapshots  SCR-FRG-007
          /what-if  SCR-FRG-005
        /alerts  SCR-FRG-008
    /orders  SCR-BKG-009
      /anomalies  SCR-BKG-010
    /payments  SCR-PAY-015
    /performances  SCR-EVT-014
      /:performanceId
        /allocation  SCR-SSA-006
        /heatmap  SCR-MAP-008
        /recommendation  SCR-REC-007
    /pricing  SCR-PRC-010
    /queue-rooms
      /:roomId  SCR-AIM-010
    /queues
      /:roomId  SCR-WRM-004
        /entries  SCR-WRM-005
    /reconciliation  SCR-PAY-010(alias)
    /refund-batches  SCR-PAY-007(alias)
      /:batchId  SCR-PAY-008(alias)
    /refunds
      /dashboard  SCR-PAY-020(alias)
    /resale
      /sagas  SCR-RSL-012
    /seat-maps  SCR-MAP-001
      /:seatMapId
        /change-requests
          /:changeRequestId  SCR-MAP-016
        /versions  SCR-MAP-005
          /:versionId
            /history  SCR-MAP-015
            /impact  SCR-MAP-010
            /preview  SCR-MAP-007
    /simulation  SCR-TWN-001
      /access-policies  SCR-FAE-002
      /compare  SCR-TWN-006
      /decisions
        /…  SCR-TWN-010
      /history  SCR-TWN-011
      /promotions
        /:promotionId  SCR-TWN-012
      /replications
        /:groupId  SCR-TWN-009
      /runs
        /:runId  SCR-TWN-004
          /results  SCR-TWN-005
      /scenarios
        /:scenarioId  SCR-TWN-003
          /edit  SCR-TWN-002
        /new  SCR-TWN-002
      /what-if  SCR-TWN-007
    /support  SCR-TKT-023
    /system
      /dashboard  SCR-OPS-004
      /health  SCR-OPS-001
      /jobs  SCR-OPS-002
        /:jobId  SCR-OPS-003
      /notifications  SCR-OPS-005
      /recovery  SCR-OPS-006
    /tickets
      /:ticketId  SCR-TKT-011
    /timeline  SCR-TTM-001
      /aggregates
        /:aggregateType
          /:aggregateId  SCR-TTM-002
      /compare  SCR-TTM-003
      /compensations
        /:compensationId  SCR-TTM-006
        /new  SCR-TTM-006
      /consistency
        /:checkId  SCR-TTM-013
      /context  SCR-TTM-012
      /history-catalog  SCR-TTM-014
      /investigations  SCR-TTM-010
        /:investigationId  SCR-TTM-011
      /recovery-history  SCR-TTM-008
      /replays
        /:sessionId  SCR-TTM-004
      /traces
        /:traceId  SCR-TTM-005
    /wallets  SCR-PAY-016(alias)
```
<!-- GEN:tree-Ops:end -->

Ghi chú: `/ops/queue-rooms/:roomId` (SCR-AIM-010) và `/ops/queues/:roomId` (SCR-WRM-004) là cùng một trang (RI-2, UI-OD-22); `/ops/simulation/decisions/…` chờ UI-OD-27.

### 3.6. Admin Portal — `/admin`

<!-- GEN:tree-Admin:start -->
```text
/
  /admin
    /approval-policies  SCR-ACC-031
    /approvals  SCR-ACC-027
    /audit  SCR-TTM-009
      /:auditLogId  SCR-TTM-009
    /catalog  SCR-EVT-019
    /compensations  SCR-TTM-007
    /events
      /:id
        /review  SCR-EVT-011
      /cancellations  SCR-EVT-015
      /review  SCR-EVT-010†
    /fairness
      /appeals
        /escalated  SCR-FAE-020
      /audit  SCR-FAE-008
      /risk-rules  SCR-FAE-017
    /fee-policies  SCR-PAY-014
    /lab
      /settings  SCR-LAB-009
    /ml
      /approvals  SCR-AIM-006†
      /policy  SCR-AIM-012
    /notifications  SCR-OPS-010
      /:templateCode  SCR-OPS-011
    /organizations  SCR-ACC-016
    /permission-history  SCR-ACC-025
    /promotions  SCR-PRC-011†
    /refunds  SCR-PAY-005(alias)
    /resale  SCR-RSL-015
      /disputes  SCR-RSL-009
        /:disputeId  SCR-RSL-010
      /policy  SCR-RSL-008
      /risk-cases  SCR-RSL-013
        /:caseId  SCR-RSL-014
    /roles  SCR-ACC-017
      /catalog  SCR-ACC-024
    /settings
      /allocation-policy  SCR-SSA-007
      /allocation-solver  SCR-GSO-008
      /fragmentation  SCR-FRG-006
      /queue  SCR-WRM-006
      /recommendation-presets  SCR-REC-005
      /recovery-policy  SCR-RCV-010
      /seat-maps  SCR-MAP-011
    /simulation  SCR-TWN-001
      /history  SCR-TWN-011
      /runs
        /:runId  SCR-TWN-005
      /scenarios
        /:scenarioId  SCR-TWN-003
    /system
      /feature-flags  SCR-OPS-007
      /limits  SCR-OPS-009
      /maintenance  SCR-OPS-008
    /ticket-signing-keys  SCR-TKT-012
    /user-activity  SCR-ACC-032
    /users  SCR-ACC-014
      /:id  SCR-ACC-015
    /violations  SCR-ACC-026
    /wallets  SCR-PAY-016(alias)
```
<!-- GEN:tree-Admin:end -->

## 4. Prefix đã bỏ và route mới được chấp nhận (D14)

Các prefix dưới đây thuộc bản trước đặc tả v2 và **không được dùng** khi dựng router. Kiểm tra bằng script: **0** route của màn hình đang hiệu lực còn dùng prefix đã bỏ ([screen-inventory §4](screen-inventory.md#4-kiểm-tra-route--portal-quyết-định-d14)); module chỉ còn nhắc chúng trong ngoặc "route cũ".

<!-- GEN:sitemap-retired:start -->
| Prefix đã bỏ | Prefix thay thế | Màn hình đang dùng prefix thay thế |
|---|---|---|
| `/studio/...` | `/organizer/studio/...` | SCR-MAP-001, SCR-MAP-002, SCR-MAP-005, SCR-MAP-006, SCR-MAP-007, SCR-MAP-010, SCR-MAP-012, SCR-MAP-015, SCR-MAP-016 |
| `/analytics/...` | `/ops/analytics/...` | SCR-SSA-005, SCR-PRC-016, SCR-PAY-022, SCR-AIM-001, SCR-AIM-002, SCR-AIM-003, SCR-AIM-004, SCR-AIM-005, SCR-AIM-009, SCR-AIM-016, SCR-AIM-017, SCR-AIM-018, SCR-FAE-007, SCR-FAE-019, SCR-REC-005, SCR-REC-006, SCR-REC-009 |
| `/simulation/...` | `/ops/simulation/...` | SCR-FAE-002, SCR-TWN-001, SCR-TWN-002, SCR-TWN-003, SCR-TWN-004, SCR-TWN-005, SCR-TWN-006, SCR-TWN-007, SCR-TWN-009, SCR-TWN-010, SCR-TWN-011, SCR-TWN-012 |
| `/lab/...` | `/ops/lab/...` | SCR-LAB-001, SCR-LAB-002, SCR-LAB-003, SCR-LAB-004, SCR-LAB-005, SCR-LAB-006, SCR-LAB-007, SCR-LAB-008, SCR-LAB-011, SCR-LAB-012 |
| `/ops/time-machine/...` | `/ops/timeline/...` | SCR-TTM-001, SCR-TTM-002, SCR-TTM-003, SCR-TTM-004, SCR-TTM-005, SCR-TTM-006, SCR-TTM-008, SCR-TTM-010, SCR-TTM-011, SCR-TTM-012, SCR-TTM-013, SCR-TTM-014 |
| `/admin/audit-trail` | `/admin/audit` | SCR-TTM-009 |
| `/ops/system-health` | `/ops/system/health` | SCR-OPS-001 |
| `/ops/jobs/...` | `/ops/system/jobs/...` | SCR-OPS-002, SCR-OPS-003 |
<!-- GEN:sitemap-retired:end -->

SCR-LAB-010 (hàng chờ phê duyệt `/lab/approvals` cũ) đã Deprecated, thay bằng hộp phê duyệt chung MOD-01. Nhánh Organizer của mô phỏng nằm dưới `/organizer/twin/...`, nhánh Organizer của phân tích dưới `/organizer/reports/...`.

Route mới D14 chấp nhận: `/admin/simulation`, `/finance/simulation`, `/finance/timeline` (chưa có SCR — GAP-6), `/ops/timeline`, `/admin/audit`, `/ops/system/...`, `/ops/optimization/...`, `/ops/fairness`, `/admin/fairness`. Đường dẫn API (ví dụ `/api/v1/analytics/ml/...`) độc lập với route UI và **không** đổi theo bảng này.

Các route hộp phê duyệt riêng của module (`/admin/events/review` SCR-EVT-010, `/admin/ml/approvals` SCR-AIM-006, `/lab/approvals` SCR-LAB-010) đã Deprecated; mọi phê duyệt đi qua bốn hộp của engine MOD-01: `/admin/approvals`, `/finance/approvals`, `/organizer/approvals`, `/ops/approvals` (SCR-ACC-027..030, quyết định D9/D10).

## 5. Route không có màn hình (xử lý trước khi dựng router)

| Route | Tình trạng | Xử lý đề xuất |
|---|---|---|
| `/organizer`, `/finance`, `/ops`, `/admin` | Không có SCR trang tổng quan | Redirect tới màn hình mặc định theo role — [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc) |
| `/ops/performances/:performanceId/seat-map` | SCR-FRG-002 ghi "lớp nhúng tại" route này nhưng không SCR nào định nghĩa | RI-3 → UI-OD-23 |
| `/ops/queue-rooms/:roomId` | SCR-AIM-010 dùng, khác SCR-WRM-004 | RI-2 → UI-OD-22 |
| `/finance/timeline` | D14 chấp nhận, chưa có SCR | GAP-6 → UI-OD-28 |
| `/ops/support/:caseId` | SCR-TKT-023 ghi trong đặc tả chi tiết (không ở bảng danh mục) | Coi là trang chi tiết của SCR-TKT-023 |

## 6. Tài liệu liên quan

[screen-inventory.md](screen-inventory.md) · [navigation.md](navigation.md) · [design-system.md](design-system.md) · [design-principles.md](design-principles.md)

# Operations Center — V-TICKET 2.0

> Trung tâm vận hành của nền tảng (đặc tả v2 mục VIII: "Giám sát, tối ưu, mô phỏng, xử lý sự cố") cho Operator và Analyst: giám sát mở bán, hàng đợi, giữ ghế/đơn, thanh toán, check-in; tối ưu phân bổ và phân mảnh; mua công bằng và rủi ro; xử lý sự cố và **phục hồi** (trụ cột Recovery); hỗ trợ khách cấp vận hành; truy vết giao dịch (Time Machine); phân tích, mô phỏng, Performance Lab; sức khỏe hệ thống và thông báo.
> Màn hình chỉ **tham chiếu** bằng mã SCR. Tất cả: **⬜ Not Started (Planned)**. Prefix `/ops`; khu vực con `/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/fairness`, `/ops/timeline`, `/ops/system`. Cây route: [sitemap §3.5](sitemap.md#35-operations-center--ops). Mô phỏng và Lab: [simulation-studio.md](simulation-studio.md).
> Staff check-in nay là [Staff Portal](staff-portal.md) riêng; các prefix `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/ops/system-health`, `/ops/jobs` đã bỏ (D14).

## 1. Mục đích

- Phát hiện sớm bất thường khi mở bán (mục tiêu nghiên cứu 50.000 người dùng đồng thời, 10.000 người cùng chọn một ghế — **mục tiêu, chưa đo**) và hành động có kiểm soát: tạm dừng bán, điều chỉnh admission, tắt gợi ý, khóa ghế sự cố.
- Điều phối phục hồi theo SoD (SOD-02): Operator **tạo** và **thực thi**; Organizer duyệt nghiệp vụ; Accountant duyệt tài chính khi vượt ngưỡng — qua engine phê duyệt chung MOD-01.
- Truy vết giao dịch dở dang bằng event log append-only (INV-013) và đề xuất bù trừ (SOD-06).
- Cho Analyst một không gian phân tích/mô phỏng **tách bạch dữ liệu thật** (DP-10).
- Desktop ≥ 1280 px, mật độ thông tin cao nhưng mọi trạng thái có biểu tượng + chữ.

## 2. Người dùng

| Role | Phạm vi | Giới hạn |
|---|---|---|
| ROLE-07 OPERATOR | Toàn bộ Ops (nền tảng) | Không duyệt hoàn tiền; không tự duyệt phương án phục hồi/bù trừ; override chỉ với business rule cấu hình được, không vượt invariant; PII dạng che |
| ROLE-08 ANALYST | `/ops/analytics`, `/ops/simulation`, `/ops/lab` (Lab chỉ cấp nền tảng — LAB-C1..C5), so sánh tối ưu/phân mảnh, thống kê hỗ trợ (SCR-TKT-023 tab "Mức hài lòng") | Chỉ dữ liệu tổng hợp/bút danh; không hành động vận hành |
| ROLE-09 ADMIN | Chỉ đọc phần lớn màn hình giám sát; xử lý case hỗ trợ cấp 3 (SCR-TKT-023) | Nút hành động ẩn |
| ROLE-10 SUPER_ADMIN | Đọc; thao tác hệ thống (SCR-OPS-002/003/005); hành động trên SCR-BKG-008/010 chỉ trong phiên break-glass | Break-glass ≤ 60 phút, audit |
| ROLE-06 ACCOUNTANT | Time Machine phần tài chính (SCR-TTM-001..004, 006, 010..013), đọc SCR-RCV-003/009/013/014 | Duyệt ở [Finance Portal](finance-portal.md) |
| ROLE-03 ORGANIZER, ROLE-04 VENUE_MANAGER | Đọc theo link ngữ cảnh hoặc route Ops của màn hình đa portal | [navigation.md §2.1](navigation.md#21-truy-cập-chéo-portal) |

## 3. Cây điều hướng

Header Ops luôn có: bộ chọn suất diễn "đang theo dõi" (giữ qua các màn hình mở bán), `ApprovalBadge`, `NotificationBell`, ô tìm theo mã (đơn, vé, sự cố, case, `traceId`).

- **Mở bán trực tiếp** — suất đang bán `/ops/performances` SCR-EVT-014 (mặc định Operator) · hàng đợi `/ops/queues/:roomId` SCR-WRM-004/005 (+ tab dự báo bỏ hàng SCR-AIM-010) · Booking Monitor `/ops/booking` SCR-BKG-008 · điều khiển gợi ý SCR-SSA-006, SCR-REC-007 · giá `/ops/pricing` SCR-PRC-010 · heatmap SCR-MAP-008
- **Đơn & giao dịch** — tìm đơn `/ops/orders` SCR-BKG-009, đơn bất thường SCR-BKG-010 · phục hồi giao dịch `/ops/payments` SCR-PAY-015 · alias hoàn tiền/đối soát/ví (`/ops/refund-batches`, `/ops/reconciliation`, `/ops/refunds/dashboard`, `/ops/wallets`) · vé `/ops/tickets/:ticketId` SCR-TKT-011 · check-in `/ops/checkin` SCR-TKT-007 · saga bán lại `/ops/resale/sagas` SCR-RSL-012
- **Sơ đồ** `/ops/seat-maps` — SCR-MAP-001, 005, 007, 010, 015, 016 (đọc, đánh giá tác động)
- **Tối ưu** `/ops/optimization` — batch SCR-GSO-006, so sánh SCR-GSO-007, phân tích SCR-GSO-009, đánh giá SCR-GSO-012, phân mảnh SCR-FRG-001..009 (Phase 3)
- **Mua công bằng** `/ops/fairness` — chính sách SCR-FAE-006, loại trừ lottery SCR-FAE-009, rủi ro SCR-FAE-012/013, khiếu nại SCR-FAE-014 (Phase 4) · bất thường `/ops/anomalies` SCR-AIM-008 (Phase 5)
- **Sự cố & phục hồi** `/ops/incidents` — SCR-RCV-001, 002, 003, 004, 007, 009, 011, 013, 014 (Phase 4)
- **Hỗ trợ** `/ops/support` — SCR-TKT-023
- **Phê duyệt** `/ops/approvals` — SCR-ACC-030
- **Time Machine** `/ops/timeline` — SCR-TTM-001..006, 008, 010..014 (Phase 5)
- **Phân tích** `/ops/analytics` — SCR-AIM-016 (mặc định Analyst), ML SCR-AIM-001..005, 018, phân khúc SCR-AIM-009, báo cáo SCR-AIM-017, giá SCR-PRC-016, công bằng SCR-FAE-007/019, gợi ý SCR-REC-005/006/009, phân bổ SCR-SSA-005, doanh thu (alias) SCR-PAY-022
- **Mô phỏng** `/ops/simulation` — SCR-TWN-001..012, so sánh chính sách SCR-FAE-002 (Phase 5) — [simulation-studio.md](simulation-studio.md)
- **Performance Lab** `/ops/lab` — SCR-LAB-001..008, 011, 012 (Phase 5)
- **Hệ thống** `/ops/system` — sức khỏe SCR-OPS-001 (Phase 1), jobs SCR-OPS-002/003, dashboard SCR-OPS-004, giao thông báo SCR-OPS-005, recovery runs SCR-OPS-006

## 4. Màn hình (theo ID)

<!-- GEN:screens-Ops:start -->
**112 màn hình đang hiệu lực** (+0 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-ACC-030 | Hộp phê duyệt vận hành | `/ops/approvals` | OP | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-014 | Giám sát suất đang bán, tạm dừng khẩn cấp | `/ops/performances` | OP, AD | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-001 | Danh sách sơ đồ của địa điểm | `/ops/seat-maps` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-005 | Lịch sử phiên bản & so sánh | `/ops/seat-maps/:seatMapId/versions` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-007 | Preview | `/ops/seat-maps/:seatMapId/versions/:versionId/preview` | OR, VM, ST, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-008 | Heatmap & dashboard sơ đồ ghế | `/ops/performances/:performanceId/heatmap` | OR, OP, AN, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-MAP-010 | Đánh giá tác động đổi bố cục | `/ops/seat-maps/:seatMapId/versions/:versionId/impact` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-MAP-015 | Lịch sử chỉnh sửa | `/ops/seat-maps/:seatMapId/versions/:versionId/history` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-016 | Yêu cầu thay đổi sơ đồ đã mở bán | `/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-008 | Booking Monitor (vận hành) | `/ops/booking` | OP, AD, SA | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-009 | Tìm kiếm đơn hàng | `/ops/orders` | OP, AD | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-010 | Đơn hàng bất thường | `/ops/orders/anomalies` | AC, OP, AD, SA | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-004 | Dashboard hàng đợi (vận hành) | `/ops/queues/:roomId` | OP, AN, AD, SA | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-005 | Entry và tín hiệu bất thường | `/ops/queues/:roomId/entries` | OP, AD, SA | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-SSA-005 | Nhật ký & chỉ số gợi ý | `/ops/analytics/allocation` | OR, OP, AN | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-SSA-006 | Điều khiển gợi ý (kill switch) | `/ops/performances/:performanceId/allocation` | OR, OP | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-PRC-010 | Giám sát giá (Operations) | `/ops/pricing` | OP | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-016 | Phân tích giá (Operations Center) | `/ops/analytics/pricing` | OP, AN | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PAY-007 | Batch hoàn tiền | `/ops/refund-batches` (alias) | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-008 | Batch hoàn tiền | `/ops/refund-batches/:batchId` (alias) | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-010 | Đối soát | `/ops/reconciliation` (alias) | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-015 | Phục hồi giao dịch (Ops) | `/ops/payments` | OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-016 | Tra cứu và khóa ví | `/ops/wallets` (alias) | AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-020 | Dashboard hoàn tiền | `/ops/refunds/dashboard` (alias) | OR, AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-022 | Doanh thu theo sự kiện | `/ops/analytics/revenue` (alias) | AC, AN | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-007 | Dashboard check-in | `/ops/checkin` | OP, AD | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-011 | Hỗ trợ vé (Ops) | `/ops/tickets/:ticketId` | OP, AD | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-023 | Trung tâm hỗ trợ (Operations Center) | `/ops/support` | OP, AN, AD | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RSL-012 | Giám sát saga bán lại | `/ops/resale/sagas` | OP | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-AIM-001 | Danh mục dataset | `/ops/analytics/ml/datasets` | AN, AD, SA | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-002 | Chi tiết dataset | `/ops/analytics/ml/datasets/:datasetId` | AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-003 | Feature specs | `/ops/analytics/ml/feature-specs` | AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-004 | Mô hình & phiên bản | `/ops/analytics/ml/models/:modelId` | OP, AN, AD | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-005 | Báo cáo đánh giá (model card) | `/ops/analytics/ml/models/:modelId/versions/:versionId` | AN, AD | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-008 | Cảnh báo bất thường & rủi ro | `/ops/anomalies` | OP, AN, AD | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-009 | Phân nhóm khách | `/ops/analytics/segments` | OR, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-010 | Panel bỏ hàng đợi | `/ops/queue-rooms/:roomId` (nhúng) | OR, OP | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-016 | Dashboard phân tích tổng quan | `/ops/analytics` | OP, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-017 | Thư viện báo cáo & lịch gửi | `/ops/analytics/reports` | OR, AC, OP, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-018 | Giám sát mô hình & chế độ dự phòng | `/ops/analytics/ml/monitoring` | OP, AN, SA | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-RCV-001 | Danh sách sự cố | `/ops/incidents` | OP, AD, SA | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-002 | Báo cáo sự cố | `/ops/incidents/new` | OR, VM, ST, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-003 | Chi tiết sự cố & phạm vi ảnh hưởng | `/ops/incidents/:incidentId` | OR, AC, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-004 | Lập & so sánh phương án | `/ops/incidents/:incidentId/plans/:planId` | OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-007 | Theo dõi thực thi & phản hồi | `/ops/incidents/:incidentId/execution` | OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-009 | Báo cáo sau sự cố | `/ops/incidents/:incidentId/report` | OR, AC, OP, AN, AD, SA | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-011 | Dashboard sự cố (Operations Center) | `/ops/incidents/dashboard` | OP, AN, AD, SA | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-013 | Tiến độ hoàn tiền của sự cố | `/ops/incidents/:incidentId/refunds` | AC, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-014 | Sai lệch dữ liệu & thanh toán chưa có vé | `/ops/incidents/:incidentId/discrepancies` | AC, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-LAB-001 | Lab Dashboard | `/ops/lab` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-002 | Scenario Registry & Editor | `/ops/lab/scenarios`<br>`/ops/lab/scenarios/:scenarioId` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-003 | Dataset Manager | `/ops/lab/datasets` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-004 | Launch Run | `/ops/lab/runs/new` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-005 | Run Monitor (Test Dashboard theo run) | `/ops/lab/runs/:runId` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-006 | Run Report | `/ops/lab/runs/:runId/report` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-007 | Result Comparison | `/ops/lab/compare` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-008 | Algorithm Benchmark Board | `/ops/lab/benchmarks` | OP, AN, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-011 | Scalability Report | `/ops/lab/runs/:runId/scalability` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-LAB-012 | Correctness Board | `/ops/lab/correctness` | OP, AN, AD, SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-OPS-001 | System Health | `/ops/system/health` | OP, AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-OPS-002 | Background Jobs | `/ops/system/jobs` | OP, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-003 | Job Detail | `/ops/system/jobs/:jobId` | OP, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-004 | Operations Dashboard | `/ops/system/dashboard` | OP, AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-005 | Notification Deliveries | `/ops/system/notifications` | OP, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-006 | Recovery Runs | `/ops/system/recovery` | OP, AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-GSO-006 | Giám sát phân bổ | `/ops/optimization/batches` | OP, AN | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-007 | So sánh chiến lược và chạy thử | `/ops/optimization/compare` | OP, AN | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-009 | Phân tích kho ghế và nhu cầu | `/ops/optimization/analysis/:performanceId` | OP, AN | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-012 | Đánh giá kết quả batch | `/ops/optimization/batches/:batchId/evaluation` | OP, AN | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FAE-002 | So sánh mô phỏng chính sách | `/ops/simulation/access-policies` | OR, AN | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-006 | Giám sát phân phối (Operations) | `/ops/fairness/policies` | OP, AD, SA | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-007 | Báo cáo công bằng | `/ops/analytics/fairness/:policyId` | OR, OP, AN, AD | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-009 | Xét duyệt loại entry | `/ops/fairness/draws/:drawId/exclusions` | OP | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-012 | Hàng xét duyệt rủi ro | `/ops/fairness/risk` | OP, AD, SA | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-013 | Chi tiết hồ sơ rủi ro | `/ops/fairness/risk/:assessmentId` | OP | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-014 | Hàng khiếu nại (Operator) | `/ops/fairness/appeals` | OP | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-019 | So sánh hiệu quả chính sách | `/ops/analytics/fairness/compare` | OR, OP, AN, AD | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FRG-001 | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | `/ops/optimization/fragmentation/:performanceId` | OR, VM, OP, AN, AD, SA | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-002 | Fragmentation Heatmap | `/ops/optimization/fragmentation/:performanceId/heatmap` (nhúng) | OR, VM, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-003 | Group Size, Group Demand & Forecast | `/ops/optimization/fragmentation/:performanceId/forecast` | OR, AC, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-004 | Recommendations | `/ops/optimization/fragmentation/:performanceId/recommendations` | OR, OP | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-005 | Impact What-if, Option Comparison & Alternatives | `/ops/optimization/fragmentation/:performanceId/what-if` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-007 | Snapshot History | `/ops/optimization/fragmentation/:performanceId/snapshots` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-008 | Fragmentation Alerts | `/ops/optimization/fragmentation/alerts` | OR, VM, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-009 | Before/After Comparison | `/ops/optimization/fragmentation/:performanceId/comparisons` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-005 | Preset trọng số | `/ops/analytics/recommendations/presets` | OR, AN, SA | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-006 | Hiệu quả gợi ý | `/ops/analytics/recommendations/insights` | OR, OP, AN | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-007 | Điều khiển gợi ý | `/ops/performances/:performanceId/recommendation` | OR, OP, SA | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-009 | Nhật ký giải thích | `/ops/analytics/recommendations/explanation-logs` | OR, AN | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/ops/simulation` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-002 | Digital Twin Builder (wizard) | `/ops/simulation/scenarios/new`<br>`/ops/simulation/scenarios/:scenarioId/edit` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-003 | Scenario Detail | `/ops/simulation/scenarios/:scenarioId` | OR, VM, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-004 | Run Monitor (live) | `/ops/simulation/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/ops/simulation/runs/:runId/results` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-006 | Scenario Comparison | `/ops/simulation/compare` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-007 | What-if Analysis | `/ops/simulation/what-if` | OR, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-009 | Risk Forecast (chạy lặp) | `/ops/simulation/replications/:groupId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-010 | Decision Support | `/ops/simulation/decisions/…` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-011 | Simulation History | `/ops/simulation/history` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-012 | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | `/ops/simulation/promotions/:promotionId` (nhúng) | OR, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-001 | Tra cứu giao dịch | `/ops/timeline` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-002 | Timeline & trạng thái theo thời gian | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-003 | So sánh trạng thái | `/ops/timeline/compare` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-004 | Phiên replay, RCA, what-if | `/ops/timeline/replays/:sessionId` | AC, OP, AN, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-005 | Trace | `/ops/timeline/traces/:traceId` | OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-006 | Giao dịch bù trừ (tạo / chi tiết / thực thi) | `/ops/timeline/compensations/:compensationId`<br>`/ops/timeline/compensations/new` | AC, OP | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-008 | Lịch sử phục hồi | `/ops/timeline/recovery-history` | OR, AC, OP, AN, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-010 | Danh sách hồ sơ điều tra | `/ops/timeline/investigations` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-011 | Không gian điều tra | `/ops/timeline/investigations/:investigationId` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-012 | Ngữ cảnh tại thời điểm | `/ops/timeline/context` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-013 | Truy vết đối chiếu (reconciliation trace) | `/ops/timeline/consistency/:checkId` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-014 | Danh mục & độ phủ lịch sử | `/ops/timeline/history-catalog` | OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-Ops:end -->

Điểm thiết kế cần giữ:

| Màn hình | Điểm thiết kế |
|---|---|
| SCR-EVT-014 | `ReasonDialog` khi tạm dừng khẩn cấp; hiện số hold đang mở sẽ bị ảnh hưởng |
| SCR-BKG-008 | Chỉ số hold active, tỉ lệ 409, độ trễ sweeper, outbox lag; reconcile mặc định dry-run; force-release cần lý do + mã sự cố |
| SCR-RCV-004 | So sánh 5 chiến lược của mindmap (Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced); badge "Greedy fallback"; nút trình duyệt chỉ bật khi đã dry-run (trước Phase 5: dry-run nội bộ MOD-12 / MOD-15; MOD-19 tùy chọn từ Phase 5 — D4) và tồn kho chưa đổi |
| SCR-RCV-007 | Chỉ thực thi khi `APPROVED`; tiến độ offered/accepted/declined/expired |
| SCR-TTM-002 | Timeline trạng thái; điều hướng phím ↑/↓; mỗi event có loại, thời gian, actor, `correlation_id` |
| SCR-OPS-001 | Trạng thái tổng + cảnh báo; WS `ops.health_changed` |

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Giám sát phòng chờ khi mở bán | [WF-GEN-007](../07-workflows/wf07-waiting-room.md) | SCR-EVT-014 → SCR-WRM-004 (điều chỉnh tốc độ admission có lý do) → SCR-WRM-005 | 2 |
| Giữ ghế kẹt, đơn bất thường | [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md), [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) | SCR-BKG-008 → SCR-BKG-010 → SCR-PAY-015 | 2 |
| Tối ưu phân bổ toàn cục | [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) | SCR-GSO-006 → SCR-GSO-012 → SCR-GSO-007; xác nhận `MANUAL_APPROVAL` là bước vận hành trong batch, **không** phải phê duyệt quản trị (D10) | 3 |
| Đổi sơ đồ sau mở bán (cấp 2) | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) | SCR-ACC-030 → SCR-MAP-016 → SCR-MAP-010 | 2 |
| Sự cố khu ghế, tái phân bổ hàng loạt | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | SCR-RCV-002 → 003 → 004 → (duyệt Organizer/Accountant) → 007 → 013/014 → 009 | 4 |
| Hoãn/hủy sự kiện | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | SCR-EVT-014 (tạm dừng) → theo dõi SCR-RCV-011 / alias hoàn tiền | 1–2 |
| Phát hiện hành vi bất thường | [WF-GEN-026](../07-workflows/wf26-anomaly-detection.md) | SCR-AIM-008 → SCR-FAE-012/013 → hạn chế mua; khiếu nại SCR-FAE-014 | 4–5 |
| Mô phỏng chiến lược bán | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | SCR-TWN-002 → 004 → 005 → 006 | 5 |
| Kiểm thử tải, phục hồi sự cố hệ thống | [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md) | SCR-LAB-004 → SCR-LAB-005 → SCR-LAB-006/011; SCR-OPS-001 → SCR-OPS-006 | 5 |
| Truy vết giao dịch, xử lý khiếu nại | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | SCR-TKT-023 → SCR-TTM-002 → SCR-TTM-005 → SCR-TTM-010/011 → bù trừ SCR-TTM-006 (người khác duyệt — SOD-06) | 2 / 5 |
| Tổng kết sau sự kiện | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | SCR-AIM-016 → SCR-AIM-017; SCR-RCV-009 | 5 |

```mermaid
sequenceDiagram
    participant ST as Staff hoặc Venue Manager
    participant OP as Operator (Ops)
    participant OR as Organizer
    participant AC as Accountant
    participant CU as Khách
    ST->>OP: SCR-RCV-002 Báo cáo sự cố (khu C không dùng được)
    OP->>OP: SCR-RCV-003 Xác nhận, đánh giá phạm vi ảnh hưởng
    OP->>OP: SCR-RCV-004 Sinh, so sánh phương án, dry-run
    OP->>OR: Gửi RECOVERY_PLAN vào engine phê duyệt
    OR->>OR: SCR-ACC-029 / SCR-RCV-005 Duyệt nghiệp vụ
    OR-->>AC: Nếu chi phí bồi hoàn vượt ngưỡng
    AC->>AC: SCR-ACC-028 / SCR-RCV-006 Duyệt tài chính
    OP->>OP: SCR-RCV-007 Thực thi phương án đã duyệt
    OP->>CU: Gửi offer (thông báo MOD-14)
    CU->>CU: SCR-RCV-008 Chấp nhận hoặc từ chối và nhận hoàn tiền
    OP->>OP: SCR-RCV-009 Báo cáo sau sự cố
```

## 6. Hộp phê duyệt

SCR-ACC-030 `/ops/approvals` ("Hộp phê duyệt vận hành"; component `ApprovalInbox`):

| Loại | Vai trò của Operator | Trang đối tượng |
|---|---|---|
| `SEAT_MAP_CHANGE` | Cấp 2 — đánh giá tác động phục hồi (BR-ACC-054) | SCR-MAP-016, SCR-MAP-010 |
| `CHECKIN_EXCEPTION` | Người duyệt (Organizer của sự kiện hoặc Operator, khác người yêu cầu) | Ngoại lệ từ SCR-TKT-016 |
| Yêu cầu do Operator **tạo** (`RECOVERY_PLAN`, `TTM_COMPENSATION`, `TWIN_CONFIG_PROMOTION` với `QUEUE_POLICY`, `LAB_RUN` cho run phá hủy) | Chỉ theo dõi ở tab "Yêu cầu của tôi" — không tự duyệt | SCR-RCV-004, SCR-TTM-006, SCR-TWN-012, SCR-LAB-004 |

`LAB_RUN` do Super Admin khác người đề xuất quyết định tại SCR-ACC-027 (LAB-C4; thay hàng chờ SCR-LAB-010 đã Deprecated). Analyst không có hộp phê duyệt riêng; preset gợi ý (`RECOMMENDATION_PRESET`) do Analyst tạo ở SCR-REC-005 được duyệt ở portal Organizer/Admin.

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông thông báo | SCR-OPS-012 | Cảnh báo vận hành (sự cố mới, saga kẹt, bất thường, cổng quá tải) đồng thời hiện trong widget của màn hình liên quan |
| Giao thông báo | SCR-OPS-005 | Theo dõi gửi lỗi (`notification.delivery.failed`), gửi lại |
| Trung tâm hỗ trợ | SCR-TKT-023 (`/ops/support`, chi tiết `/ops/support/:caseId`) | Hàng đợi theo queue/category/priority/SLA; gán, chuyển cấp, giải quyết; `CaseContextPanel` + "Mở timeline MOD-20"; Admin xử lý cấp 3; Analyst chỉ tab "Mức hài lòng" |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Empty | Câu khẳng định trạng thái tốt: "Không có giao dịch kẹt", "Không có sự cố đang mở" |
| Error | `code` + `traceId` có nút sao chép; link mở SCR-TTM-005 (trace) khi có quyền |
| Loading | Skeleton widget; tác vụ dài (reconcile, solver phục hồi) có tiến độ + nút hủy chờ |
| Dữ liệu live | Mỗi widget có `AsOfLabel`; mất WebSocket → "Dữ liệu cũ" và nút hành động phụ thuộc số liệu live cảnh báo trước khi thực hiện |
| Chỉ đọc | Admin, Organizer, Accountant: ẩn hành động, `ReadOnlyBanner` |
| Break-glass | Dải đỏ đếm ngược thời gian phiên |
| Permission | Analyst cấp tổ chức mở `/ops/lab` → `ForbiddenState` (mục menu đã ẩn); khu vực mô phỏng/Lab có `SimulationBanner` |
| Trạng thái ghế | Đủ 8 trạng thái ([design-system §2.2.1](design-system.md#221-chế-độ-nội-bộ--đủ-8-trạng-thái)) |

Hành động rủi ro cao (DP-09):

| Hành động | Màn hình | Ma sát bắt buộc | Người duyệt |
|---|---|---|---|
| Tạm dừng bán khẩn cấp | SCR-EVT-014 | Lý do + số hold bị ảnh hưởng | — (audit) |
| Force-release hold | SCR-BKG-008 | Lý do 10..500 ký tự + mã sự cố | — (audit) |
| Khóa ghế `INCIDENT` / giữ `RECOVERY_HOLD` | SCR-BKG-008, SCR-RCV-004 | Phạm vi ghế + sự cố liên quan | — / theo phương án |
| Thực thi phương án phục hồi | SCR-RCV-007 | Chỉ khi `APPROVED` | Organizer (+ Accountant khi vượt ngưỡng) — SOD-02 |
| Giao dịch bù trừ | SCR-TTM-006 | Lý do, phạm vi tiền | Người khác người đề xuất — SOD-06 |
| Loại entry khỏi lottery | SCR-FAE-009 | Lý do, bằng chứng | Theo MOD-16 |
| Retry job `FAILED`/`DEAD` | SCR-OPS-003 | Lý do | — |

## 9. Chuyển đổi giữa các portal

- Operator thường chỉ cần Operations Center; alias tài chính (`/ops/refund-batches`, `/ops/reconciliation`, `/ops/wallets`) giữ Operator trong shell Ops.
- Analyst cấp tổ chức: Organizer Portal (`/organizer/reports`) là nơi chính; Ops chỉ hiện các mục mà assignment tổ chức được phép (ẩn Lab).
- Admin/Super Admin vào Ops từ Admin Portal qua link ngữ cảnh (ví dụ từ SCR-FAE-008 sang SCR-FAE-012); nút "← Quay lại Admin Portal".
- Người có cả OPERATOR và CUSTOMER: hold cá nhân hiển thị countdown khi đang ở Ops; Ops không có quyền thao tác hold của chính mình bằng quyền vận hành.

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-16 | Ops có màn hình "wall display" (chế độ TV, không tương tác) cho phòng vận hành không |
| UI-OD-17 | Ngưỡng cảnh báo mặc định (tỉ lệ 409, outbox lag) hiển thị ở Ops lấy từ cấu hình MOD-14 hay MOD-04 |
| UI-OD-22 | Path giám sát hàng đợi `/ops/queues/:roomId` vs `/ops/queue-rooms/:roomId` ([screen-inventory §6.3](screen-inventory.md#63-quyết-định-ui-còn-mở-từ-va-chạm)) |
| UI-OD-23 | Lớp heatmap rủi ro SCR-FRG-002 nhúng vào trang Ops nào |

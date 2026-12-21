# API Overview — V-TICKET 2.0

> Bức tranh toàn bộ bề mặt API dự kiến của 20 module theo đặc tả v2 (đánh số module mới, [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)). [OpenAPI Identity](openapi.json) mô tả 15 route đang có ở commit `a73d047`. Các API khác là đặc tả, gồm cả mã đã ngừng dùng.
> Số liệu được **đếm bằng script** từ bảng danh mục `API-<CODE>-NNN` trong `06-modules/*/api-specification.md` (đợt đồng bộ wave-3, 20/12/2026), không ước lượng. Đặc tả chi tiết (params, body, lỗi, transaction) nằm ở file module được liên kết.

## 1. Kiến trúc bề mặt API

| Kênh | Mô tả | Quy ước |
|---|---|---|
| REST công khai | `https://<host>/api/v1/...`, JSON `camelCase` | [api-conventions.md](api-conventions.md) |
| WebSocket | Namespace `/ws`, event `<context>.<topic>` | [websocket-events.md](websocket-events.md) |
| Webhook vào | Callback/webhook sandbox của provider thanh toán mô phỏng (API-PAY-006, HMAC, lưu `provider_webhook_events` trước khi xử lý) | [integration-events.md](integration-events.md) |
| Service interface nội bộ | Lời gọi in-process giữa module trong Modular Monolith ([ADR-001](../18-decisions/ADR-001-modular-monolith.md)), không public qua HTTP, không qua RBAC người dùng | Loại "Internal" trong bảng §2 |
| Domain event | Giao tiếp bất đồng bộ qua outbox | [domain-events.md](domain-events.md) |

Xác thực: [authentication.md](authentication.md). Phân quyền và engine phê duyệt: [authorization.md](authorization.md). Mã lỗi: [error-codes.md](error-codes.md). Quy tắc chung mọi endpoint: đối tượng ngoài scope → 404, trong scope nhưng thiếu quyền hành động → 403 ([authorization §2.1](authorization.md#21-quy-tắc-404--403-mt-11)); version lệch → 409 `<CODE>_VERSION_CONFLICT`; idempotency dùng mã chung `GEN_IDEMPOTENCY_*` ([api-conventions §6–7](api-conventions.md#6-idempotency)); mọi quyết định duyệt đi qua engine phê duyệt MOD-01 (API-ACC-077), endpoint duyệt riêng của module đã **Deprecated (ADR-014)**.

## 2. Số lượng API dự kiến theo module

Tổng: **774 mã API** — 752 REST endpoint + 22 service interface nội bộ; trong đó **28 Deprecated (ADR-014)** giữ mã để truy vết, không triển khai → **746 API hiệu lực**. Cột "Tiền tố chính" là 4 tiền tố đường dẫn xuất hiện nhiều nhất trong API hiệu lực (tương đối với `/api/v1`). Cột "Phase" theo lộ trình 5 phase ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)).

| Module | Tên | Tổng | REST | Internal | Deprecated | Hiệu lực | GET | POST | PUT | PATCH | DELETE | Tiền tố chính | Khoảng ID | Phase |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| [MOD-01 ACC](../06-modules/01-account-identity/api-specification.md) | Account & Identity | **80** | 80 | 0 | 3 | 77 | 22 | 41 | 6 | 4 | 7 | `/auth`, `/organizations`, `/admin/users`, `/approvals` | API-ACC-001 … API-ACC-080 | 1 |
| [MOD-02 EVT](../06-modules/02-event-management/api-specification.md) | Event Management | **91** | 91 | 0 | 3 | 88 | 23 | 38 | 14 | 8 | 8 | `/events`, `/performances`, `/venues`, `/promotions` | API-EVT-001 … API-EVT-091 | 1 |
| [MOD-03 MAP](../06-modules/03-seat-map-engine/api-specification.md) | Seat Map Engine | **27** | 26 | 1 | 0 | 27 | 12 | 12 | 0 | 1 | 1 | `/seat-map-versions`, `/seat-maps`, `/performances`, `/venues` | API-MAP-001 … API-MAP-027 | 1 |
| [MOD-04 BKG](../06-modules/04-booking-engine/api-specification.md) | Booking Engine | **32** | 29 | 3 | 0 | 32 | 11 | 13 | 2 | 0 | 3 | `/holds`, `/orders`, `/performances`, `/ops/booking` | API-BKG-001 … API-BKG-032 | 2 |
| [MOD-05 WRM](../06-modules/05-virtual-waiting-room/api-specification.md) | Virtual Waiting Room | **17** | 16 | 1 | 0 | 17 | 5 | 7 | 2 | 1 | 1 | `/queue-rooms`, `/queue`, `/performances`, `/admin/queue-policies` | API-WRM-001 … API-WRM-017 | 2 |
| [MOD-06 SSA](../06-modules/06-smart-seat-allocation/api-specification.md) | Smart Seat Allocation | **13** | 13 | 0 | 0 | 13 | 6 | 5 | 1 | 1 | 0 | `/performances`, `/seat-suggestions`, `/events`, `/allocation` | API-SSA-001 … API-SSA-013 | 3 |
| [MOD-07 PRC](../06-modules/07-dynamic-pricing/api-specification.md) | Dynamic Pricing | **37** | 33 | 4 | 11 | 26 | 11 | 17 | 0 | 4 | 1 | `/performances`, `/price-tables`, `/pricing-policies`, `/price-rules` | API-PRC-001 … API-PRC-037 | 4 (lát cắt tối thiểu ở Phase 2) |
| [MOD-08 PAY](../06-modules/08-wallet-payment/api-specification.md) | Wallet & Payment | **63** | 61 | 2 | 3 | 60 | 29 | 30 | 2 | 0 | 0 | `/wallets`, `/ledger`, `/payments`, `/refund-batches` | API-PAY-001 … API-PAY-063 | 2 |
| [MOD-09 TKT](../06-modules/09-ticket-checkin/api-specification.md) | Ticket & Check-in | **56** | 56 | 0 | 2 | 54 | 25 | 27 | 1 | 2 | 1 | `/me/tickets`, `/performances`, `/support-cases`, `/tickets` | API-TKT-001 … API-TKT-056 | 2 |
| [MOD-10 RSL](../06-modules/10-resale-marketplace/api-specification.md) | Resale Marketplace | **31** | 31 | 0 | 1 | 30 | 15 | 13 | 2 | 1 | 0 | `/resale`, `/admin/resale`, `/organizer/events`, `/me/resale` | API-RSL-001 … API-RSL-031 | 4 |
| [MOD-11 AIM](../06-modules/11-ai-machine-learning/api-specification.md) | AI & Machine Learning | **46** | 44 | 2 | 1 | 45 | 25 | 17 | 1 | 1 | 0 | `/analytics/ml`, `/reports`, `/ops/anomalies`, `/internal/ml` | API-AIM-001 … API-AIM-046 | 5 |
| [MOD-12 RCV](../06-modules/12-adaptive-recovery/api-specification.md) | Adaptive Recovery | **36** | 36 | 0 | 1 | 35 | 13 | 20 | 2 | 1 | 0 | `/recovery`, `/me/recovery-offers` | API-RCV-001 … API-RCV-036 | 4 |
| [MOD-13 LAB](../06-modules/13-performance-laboratory/api-specification.md) | Performance Laboratory | **27** | 27 | 0 | 1 | 26 | 14 | 11 | 1 | 1 | 0 | `/lab` | API-LAB-001 … API-LAB-027 | 5 |
| [MOD-14 OPS](../06-modules/14-infrastructure-devops/api-specification.md) | Infrastructure & DevOps | **29** | 29 | 0 | 0 | 29 | 17 | 10 | 0 | 2 | 0 | `/admin/maintenance-windows`, `/admin/notification-templates`, `/ops/jobs`, `/me/notifications` | API-OPS-001 … API-OPS-029 | 1 (cơ bản) → 5 |
| [MOD-15 GSO](../06-modules/15-global-seat-optimization/api-specification.md) | Global Seat Optimization | **27** | 27 | 0 | 0 | 27 | 11 | 12 | 2 | 1 | 1 | `/allocation-batches`, `/me/allocation-requests`, `/performances`, `/allocation-dry-runs` | API-GSO-001 … API-GSO-027 | 3 |
| [MOD-16 FAE](../06-modules/16-fair-access-engine/api-specification.md) | Fair Access Engine | **48** | 41 | 7 | 0 | 48 | 17 | 21 | 1 | 1 | 1 | `/access-policies`, `/lottery-draws`, `/sales-phases`, `/events` | API-FAE-001 … API-FAE-048 | 4 |
| [MOD-17 FRG](../06-modules/17-predictive-seat-fragmentation/api-specification.md) | Predictive Seat Fragmentation | **22** | 22 | 0 | 0 | 22 | 15 | 6 | 1 | 0 | 0 | `/fragmentation`, `/performances` | API-FRG-001 … API-FRG-022 | 3 |
| [MOD-18 REC](../06-modules/18-explainable-recommendation/api-specification.md) | Explainable Recommendation | **21** | 21 | 0 | 0 | 21 | 9 | 8 | 3 | 0 | 1 | `/recommendations`, `/recommendation-presets`, `/analytics/recommendations`, `/me/recommendation-profile` | API-REC-001 … API-REC-021 | 3 |
| [MOD-19 TWN](../06-modules/19-event-digital-twin/api-specification.md) | Event Digital Twin | **34** | 32 | 2 | 0 | 34 | 14 | 14 | 2 | 2 | 0 | `/simulation` | API-TWN-001 … API-TWN-034 | 5 |
| [MOD-20 TTM](../06-modules/20-transaction-time-machine/api-specification.md) | Transaction Time Machine | **37** | 37 | 0 | 2 | 35 | 15 | 20 | 2 | 0 | 0 | `/ttm` | API-TTM-001 … API-TTM-037 | 5 |
| **Tổng** | | **774** | **752** | **22** | **28** | **746** | 309 | 342 | 45 | 31 | 25 | | | |

Ghi chú đếm:
- Một mã API có thể gom hai method trên cùng đường dẫn (ví dụ `GET/PUT` cấu hình) — đếm **một** API theo method đầu tiên.
- Một số module ghi endpoint kèm tiền tố `/api/v1` (MOD-06, 13, 14, 19), module khác ghi đường dẫn tương đối — script đã chuẩn hóa trước khi lấy tiền tố; khi viết OpenAPI dùng đường dẫn tương đối với `servers: /api/v1`.
- MOD-11 có nhóm REST `/internal/ml/*` chỉ dành cho worker Python offline (token dịch vụ, không phải người dùng) — được đếm là REST ([integration-events §4](integration-events.md#4-pipeline-ml-và-công-cụ-offline)).
- API-REC-013 (`/recommendation-presets/{presetId}/transitions`) còn hiệu lực cho submit/retire; phần duyệt/từ chối chuyển sang engine MOD-01. API-SSA-010 đổi đường dẫn sang `/allocation/selection-modes` (đường dẫn cũ Deprecated), API-PRC-006 bỏ ba loại rule `TIME`/`INVENTORY`/`DEMAND` — không tính là API Deprecated.

### 2.1. API Deprecated (ADR-014)

| Module | Mã API |
|---|---|
| MOD-01 ACC | API-ACC-025, API-ACC-034, API-ACC-035 |
| MOD-02 EVT | API-EVT-006, API-EVT-007, API-EVT-012 |
| MOD-07 PRC | API-PRC-005, API-PRC-013, API-PRC-014, API-PRC-015, API-PRC-016, API-PRC-017, API-PRC-018, API-PRC-019, API-PRC-020, API-PRC-021, API-PRC-022 |
| MOD-08 PAY | API-PAY-010, API-PAY-011, API-PAY-015 |
| MOD-09 TKT | API-TKT-014, API-TKT-015 |
| MOD-10 RSL | API-RSL-020 |
| MOD-11 AIM | API-AIM-013 |
| MOD-12 RCV | API-RCV-013 |
| MOD-13 LAB | API-LAB-013 |
| MOD-20 TTM | API-TTM-010, API-TTM-015 |

Lý do chung: quyết định duyệt chuyển về engine phê duyệt MOD-01 (ACC-025/034/035, EVT-006/007/012, PRC-005, PAY-010/011/015, RSL-020, AIM-013, RCV-013, LAB-013, TTM-015); cấu hình khuyến mãi chuyển từ MOD-07 sang MOD-02 (PRC-013…022); API thay thế ghi trong từng module (ví dụ TKT-014/015 → TKT-037/038, TTM-010 → TTM-033).

### 2.2. Service interface nội bộ (22)

API-MAP-019 `SeatMapQueryPort`, API-BKG-020 `SeatHoldService.createSystemHold / convertRecoveryHold / handoverAllocationHold / releaseSystemHold`, API-BKG-021 `InventoryService.prepareInventory`, API-BKG-022 `BookingPaymentPort.beginPayment`, API-WRM-014 `AdmissionTokenVerifier.verify`, API-PRC-023 `lockPrices`, API-PRC-024 `applyOffers`, API-PRC-025 `commitOffers`, API-PRC-037 `onApprovalDecided`, API-PAY-021 `TransferFeeService.charge / refund`, API-PAY-052 `CompensationService.post`, API-AIM-028 `SeatPreferenceProvider.getSignal`, API-AIM-046 `ReportDataProvider.fetch`, API-FAE-020 `getOrderingKey`, API-FAE-021 `checkEligibility`, API-FAE-022 `planAdmissionBatch`, API-FAE-023 `reserveQuota`, API-FAE-027 `reservePurchaseAllowance`, API-FAE-028 `checkSessionAdmission`, API-FAE-032 `reportRiskSignal`, API-TWN-022 `SimulationFacade.requestRecoveryDryRun`, API-TWN-034 `SimulationFacade.reportPromotionResult`.

## 3. Sáu portal và nhóm API

Một frontend, routing và phân quyền riêng cho từng portal ([spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)). **Đường dẫn API độc lập với route UI** (quyết định D14): API đặt theo tài nguyên (`/holds`, `/orders`, `/recovery/...`), một số nhóm vận hành/quản trị dùng tiền tố `/organizer`, `/ops`, `/finance`, `/staff`, `/admin`, `/me` để áp rate limit, CORS và audit theo nhóm. Quyền luôn kiểm tra theo permission + scope ở backend; portal chỉ là cách tổ chức giao diện.

| Portal | Route UI | Role chính | Module/API tiêu biểu |
|---|---|---|---|
| Customer Portal | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | Guest (đọc), Customer | Snapshot 50.000 ghế (mục tiêu nghiên cứu) `GET /performances/{performanceId}/seats` (API-BKG-001), `POST /holds` (API-BKG-003, bắt buộc `Idempotency-Key`), `POST /orders/{orderId}/checkout` (API-BKG-029), `/me/tickets` (MOD-09), `/resale/listings` (MOD-10), `/me/notifications` (MOD-14) |
| Organizer Portal | `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`) | Organizer, Venue Manager | `/events`, `/performances`, `/promotions` (MOD-02), `/seat-maps`, `/seat-map-versions` (MOD-03), `/organizer/performances/{performanceId}/orders` (API-BKG-013), `/simulation/...` (MOD-19) |
| Staff Portal | `/staff/...` | Staff (Assigned) | Quét QR, ngoại lệ check-in, điều phối cổng, hỗ trợ khách (MOD-09) |
| Finance Portal | `/finance/...` (thêm `/finance/simulation`, `/finance/timeline` — D14) | Accountant | `/wallets`, `/ledger`, `/payments`, `/refund-batches`, đối soát, quyết toán (MOD-08); hộp phê duyệt `/approvals` (MOD-01) |
| Operations Center | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/timeline`, `/ops/system/...`, `/ops/fairness`) | Operator, Analyst | `/recovery/...` (MOD-12), `/allocation-batches` (MOD-15), `/lab/...` (MOD-13), `/ttm/...` (MOD-20), `/analytics/ml/...`, `/reports` (MOD-11), `/ops/jobs`, `/ops/health` (MOD-14), `/ops/booking/...` (MOD-04) |
| Admin Portal | `/admin/...` (thêm `/admin/audit`, `/admin/simulation`, `/admin/fairness` — D14) | Admin, Super Admin | `/admin/users`, `/approvals`, `/admin/approval-policies` (MOD-01), `/admin/notification-templates`, `/admin/maintenance-windows` (MOD-14), `/admin/resale` (MOD-10) |

Route UI đã bỏ: `/studio`, `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/admin/audit-trail`, `/ops/system-health`, `/ops/jobs` (UI) — xem [screen-inventory](../12-ui-ux/screen-inventory.md).

## 4. API thuộc đường găng mở bán

Các API dưới đây chịu tải đột biến khi mở bán (200.000 người truy cập, 50.000 người dùng đồng thời, 10.000 người cùng một ghế — **mục tiêu nghiên cứu, chưa đo**) và được ưu tiên benchmark ở MOD-13:

| API | Endpoint | Lý do nóng | Bảo vệ |
|---|---|---|---|
| API-WRM-001/002 | Vào hàng đợi, xem vị trí | Mọi khách vào trước giờ mở bán | Rate limit theo IP/user, WS thay polling, xếp thứ tự công bằng qua FAE (API-FAE-020) |
| API-BKG-001 / 002 | Snapshot + delta ghế | Mỗi khách tải sơ đồ | Nén, `no-store`, delta theo `epoch` + `seq` |
| API-BKG-003 | `POST /holds` | Tranh chấp ghế | Admission token, giới hạn mua (API-FAE-027), cập nhật có điều kiện ([ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md)), idempotency |
| API-BKG-009 / 029 | `POST /orders`, `POST /orders/{orderId}/checkout` | Ngay sau hold | Idempotency, khóa giá (API-PRC-023) |
| API-PAY-004 | Thanh toán ví/provider mô phỏng | Sát hạn giữ ghế 5 phút | Idempotency hai lớp, xử lý thanh toán trễ (WF-GEN-014) |

## 5. Lộ trình triển khai API theo phase

| Phase | Module có API | Ghi chú |
|---|---|---|
| Phase 1 — Nền tảng quản lý | MOD-01, MOD-02, MOD-03, MOD-14 (cơ bản: health, job, notification) | Kèm hạ tầng dùng chung: outbox, `audit_logs`, `idempotency_records` |
| Phase 2 — Bán vé | MOD-04, MOD-05, MOD-08, MOD-09 | Lát cắt tối thiểu MOD-07 (bảng giá tĩnh, khóa giá, voucher cơ bản); chuyển nhượng tối thiểu qua `TransferPolicyService` (D5) |
| Phase 3 — Tối ưu chỗ ngồi | MOD-06, MOD-15, MOD-17, MOD-18 | |
| Phase 4 — Nghiệp vụ nâng cao | MOD-07 (đầy đủ), MOD-10, MOD-12, MOD-16 | MOD-12 dry-run nội bộ/MOD-15 trước Phase 5 (D4) |
| Phase 5 — Nghiên cứu chuyên sâu | MOD-11, MOD-13, MOD-19, MOD-20, hoàn thiện MOD-14 | Weighted Lottery/Hybrid của MOD-16 bật ở Phase 5 (D4) |

Trạng thái từng API chỉ đổi khỏi ⬜ khi có code, test và bằng chứng.

## 6. Liên kết

[api-conventions](api-conventions.md) · [authentication](authentication.md) · [authorization](authorization.md) · [error-codes](error-codes.md) · [websocket-events](websocket-events.md) · [domain-events](domain-events.md) · [integration-events](integration-events.md) · [module-overview](../06-modules/module-overview.md)

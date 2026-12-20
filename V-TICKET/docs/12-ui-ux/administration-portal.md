# Admin Portal — V-TICKET 2.0

> Quản trị nền tảng (đặc tả v2 mục VIII: "Quản trị người dùng, phân quyền, cấu hình hệ thống"): người dùng, tổ chức, role và permission, hộp phê duyệt quản trị, chính sách phê duyệt, cấu hình nền tảng cho thuật toán/chính sách, hệ thống (feature flag, bảo trì, giới hạn, mẫu thông báo), danh mục sự kiện, tranh chấp và rủi ro, kiểm toán.
> Màn hình chỉ **tham chiếu** bằng mã SCR. Tất cả: **⬜ Not Started (Planned)**. Prefix `/admin`; cây route: [sitemap §3.6](sitemap.md). Module chính: [MOD-01 Account & Identity](../06-modules/01-account-identity/ui-ux.md) (Phase 1).
> Tên file giữ `administration-portal.md` để không gãy link. "Finance workspace" trước đây mô tả ở file này nay là [Finance Portal](finance-portal.md) riêng; `/admin/audit-trail` đã đổi thành `/admin/audit` (D14).

## 1. Mục đích

- Kiểm soát ai được làm gì trên nền tảng (scoped RBAC, [role-overview](../05-roles-permissions/role-overview.md)) và **ngăn tự nâng quyền** (SOD-04).
- Một hộp phê duyệt quản trị duy nhất (SCR-ACC-027) cho mọi loại yêu cầu mà policy giao Admin/Super Admin — thay các hàng chờ riêng cũ (SCR-EVT-010, SCR-AIM-006 đã Deprecated — D10).
- Đặt giới hạn nền tảng cho thuật toán và chính sách (hàng đợi, phân bổ, solver, phí, resale, ML, phục hồi, sơ đồ, phân mảnh, gợi ý, Lab).
- Vận hành tham số hệ thống có kiểm soát: feature flag, cửa sổ bảo trì, giới hạn hệ thống, mẫu thông báo.
- Cung cấp bằng chứng kiểm toán — chỉ đọc; không màn hình nào sửa/xóa audit log hay domain event (INV-013).

## 2. Người dùng

| Role | Phạm vi | Không được |
|---|---|---|
| ROLE-09 ADMIN | Người dùng, tổ chức, hộp phê duyệt quản trị, chính sách phê duyệt (chỉ xem), danh mục sự kiện, tranh chấp resale, hồ sơ rủi ro, khiếu nại công bằng cấp xem xét lại, feature flag/bảo trì/giới hạn/mẫu thông báo, chính sách phí (đọc), audit; xử lý case hỗ trợ cấp 3 ở `/ops/support` | Gán ADMIN/SUPER_ADMIN; duyệt sự kiện của tổ chức mình là thành viên (SOD-03); đổi kết quả lottery/hàng đợi đã công bố; điều khiển run mô phỏng |
| ROLE-10 SUPER_ADMIN | Như Admin + role nền tảng (SCR-ACC-017), cấu hình `/admin/settings/*`, khóa ký QR, chính sách phí/resale/ML, Lab Settings, duyệt `LAB_RUN`, break-glass | Tự gán quyền cho mình; gán/thu hồi ADMIN/SUPER_ADMIN không có Super Admin thứ hai (SOD-04) |
| ROLE-07 OPERATOR | Tra cứu người dùng có mã sự cố (SCR-ACC-014), tài khoản vi phạm (SCR-ACC-026), audit công bằng và bộ luật rủi ro (SCR-FAE-008/017), audit trail lọc theo phạm vi (SCR-TTM-009), alias hoàn tiền/ví | Mọi thao tác quản trị khác |
| ROLE-06 ACCOUNTANT | Bù trừ `/admin/compensations` (SCR-TTM-007), audit trail tài chính (SCR-TTM-009), alias ví/hoàn tiền | Nơi làm việc chính là [Finance Portal](finance-portal.md) |
| ROLE-03 ORGANIZER, ROLE-08 ANALYST | Chỉ các màn hình đa portal có route `/admin/settings/*` (SCR-FRG-006, SCR-REC-005, SCR-RCV-010) — Organizer/Analyst mở chúng từ portal của mình | Không thấy mục `/admin` trong `PortalSwitcher` |

Quyền chi tiết: `roles-permissions.md` của từng module và [permission-matrix](../05-roles-permissions/permission-matrix.md). Kiểm tra role màn hình ↔ quyền Deny của module: [screen-inventory §5](screen-inventory.md#5-kiểm-tra-role--quyền-module-deny).

## 3. Cây điều hướng

Header Admin luôn có `ApprovalBadge` (số yêu cầu chờ tôi duyệt), `NotificationBell`, `PortalSwitcher`; phiên break-glass hiện dải đỏ đếm ngược ở mọi trang.

- **Phê duyệt** — hộp phê duyệt `/admin/approvals` SCR-ACC-027 (trang mặc định), chính sách phê duyệt `/admin/approval-policies` SCR-ACC-031, chi tiết đối tượng: sự kiện SCR-EVT-011, yêu cầu hủy SCR-EVT-015, bù trừ `/admin/compensations` SCR-TTM-007
- **Người dùng & tổ chức** — người dùng `/admin/users` SCR-ACC-014/015, tổ chức SCR-ACC-016, tài khoản vi phạm SCR-ACC-026, nhật ký hoạt động SCR-ACC-032
- **Role & quyền** — role nền tảng `/admin/roles` SCR-ACC-017 (ẩn với Admin), danh mục role–permission SCR-ACC-024, lịch sử thay đổi quyền SCR-ACC-025
- **Sự kiện** — danh mục và sự kiện nổi bật `/admin/catalog` SCR-EVT-019
- **Tranh chấp & rủi ro** — resale `/admin/resale` SCR-RSL-015, tranh chấp SCR-RSL-009/010, hồ sơ rủi ro đầu cơ SCR-RSL-013/014 · công bằng `/admin/fairness` — audit SCR-FAE-008, bộ luật rủi ro SCR-FAE-017, khiếu nại xem xét lại SCR-FAE-020
- **Tài chính (đọc)** — chính sách phí SCR-PAY-014, alias hoàn tiền SCR-PAY-005, alias ví SCR-PAY-016
- **Cấu hình nền tảng** `/admin/settings/*` và chính sách — SCR-MAP-011, SCR-WRM-006, SCR-SSA-007, SCR-GSO-008, SCR-FRG-006, SCR-REC-005, SCR-RCV-010, SCR-RSL-008, SCR-AIM-012, SCR-TKT-012, SCR-LAB-009
- **Hệ thống** `/admin/system` — feature flag SCR-OPS-007, bảo trì SCR-OPS-008, giới hạn SCR-OPS-009; mẫu thông báo `/admin/notifications` SCR-OPS-010/011
- **Mô phỏng (chỉ đọc)** `/admin/simulation` — SCR-TWN-001, 003, 005, 011 ([simulation-studio.md](simulation-studio.md))
- **Kiểm toán** `/admin/audit` — SCR-TTM-009

Mục theo phase: menu chỉ hiện mục của phase đã triển khai; deep link tới mục chưa tới phase → `FeatureUnavailableState`.

## 4. Màn hình (theo ID)

<!-- GEN:screens-Admin:start -->
**46 màn hình đang hiệu lực** (+3 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-ACC-014 | Danh sách, tìm kiếm & lọc người dùng (PII che) | `/admin/users` | OP, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-015 | Chi tiết, khóa/mở khóa, buộc reset, lịch sử hoạt động, lịch sử… | `/admin/users/:id` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-016 | Danh sách tổ chức, đình chỉ/mở lại | `/admin/organizations` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-017 | Role nền tảng, tạo yêu cầu SOD-04 | `/admin/roles` | SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-024 | Danh mục role & permission, yêu cầu thay đổi ánh xạ, giới hạn… | `/admin/roles/catalog` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-025 | Lịch sử thay đổi quyền toàn nền tảng | `/admin/permission-history` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-026 | Hàng chờ và xử lý tài khoản vi phạm | `/admin/violations` | OP, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-027 | Hộp phê duyệt | `/admin/approvals` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-031 | Cấu hình chính sách phê duyệt theo loại | `/admin/approval-policies` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-032 | Nhật ký hoạt động người dùng (bộ lọc trên `audit_logs`) | `/admin/user-activity` | AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-010 | — | `/admin/events/review` | — | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⚠️ Deprecated (ADR-014) |
| SCR-EVT-011 | Xem chi tiết sự kiện chờ duyệt (subject detail) | `/admin/events/:id/review` | AD, SA | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-015 | Chi tiết yêu cầu hủy (subject detail) | `/admin/events/cancellations` | AD, SA | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-019 | Danh mục sự kiện và sự kiện nổi bật trang chủ | `/admin/catalog` | AD, SA | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-011 | Cấu hình chính sách sơ đồ | `/admin/settings/seat-maps` | SA | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-WRM-006 | Chính sách hàng đợi nền tảng | `/admin/settings/queue` | SA | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-SSA-007 | Mặc định nền tảng | `/admin/settings/allocation-policy` | SA | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-PRC-011 | Giám sát khuyến mãi (Admin) | `/admin/promotions` | — | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⚠️ Deprecated (ADR-014) |
| SCR-PAY-005 | Hàng đợi hoàn tiền | `/admin/refunds` (alias) | OR, AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-014 | Chính sách phí | `/admin/fee-policies` | AD, SA | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-016 | Tra cứu và khóa ví | `/admin/wallets` (alias) | AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-012 | Khóa ký QR (Super Admin) | `/admin/ticket-signing-keys` | SA | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RSL-008 | Chính sách resale & chuyển nhượng nền tảng | `/admin/resale/policy` | SA | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-009 | Hàng đợi tranh chấp | `/admin/resale/disputes` | AD | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-010 | Xử lý tranh chấp | `/admin/resale/disputes/:disputeId` | AD | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-013 | Hàng đợi hồ sơ rủi ro đầu cơ | `/admin/resale/risk-cases` | AD, SA | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-014 | Chi tiết hồ sơ rủi ro & tạm ngừng | `/admin/resale/risk-cases/:caseId` | AD, SA | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-015 | Dashboard chuyển nhượng nền tảng | `/admin/resale` | AD, SA | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-AIM-006 | Duyệt promotion | `/admin/ml/approvals` | — | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⚠️ Deprecated (ADR-014) |
| SCR-AIM-012 | Chính sách ML & kill switch | `/admin/ml/policy` | SA | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-RCV-010 | Chính sách phục hồi | `/admin/settings/recovery-policy` | OR, SA | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-LAB-009 | Lab Settings | `/admin/lab/settings` | SA | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-OPS-007 | Feature Flags | `/admin/system/feature-flags` | AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-008 | Maintenance Windows | `/admin/system/maintenance` | AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-009 | System Limits | `/admin/system/limits` | AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-OPS-010 | Notification Templates | `/admin/notifications` | AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-OPS-011 | Template Editor | `/admin/notifications/:templateCode` | AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-GSO-008 | Giới hạn solver | `/admin/settings/allocation-solver` | SA | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FAE-008 | Audit trail | `/admin/fairness/audit` | OP, AD, SA | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-017 | Bộ luật rủi ro | `/admin/fairness/risk-rules` | OP, AD, SA | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-020 | Xem xét lại khiếu nại (Admin) | `/admin/fairness/appeals/escalated` | AD | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FRG-006 | Fragmentation Policy | `/admin/settings/fragmentation` | OR, SA | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-005 | Preset trọng số | `/admin/settings/recommendation-presets` | OR, AN, SA | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/admin/simulation` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-003 | Scenario Detail | `/admin/simulation/scenarios/:scenarioId` | OR, VM, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/admin/simulation/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-011 | Simulation History | `/admin/simulation/history` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-007 | Hàng đợi duyệt bù trừ | `/admin/compensations` | AC, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-009 | Audit trail | `/admin/audit`<br>`/admin/audit/:auditLogId` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-Admin:end -->

Điểm thiết kế cần giữ:

| Màn hình | Điểm thiết kế |
|---|---|
| SCR-ACC-027 | `ApprovalInbox` với tabs "Chờ tôi duyệt" / "Yêu cầu của tôi" / "Lịch sử"; `ApprovalCard`, `StepTimeline`, `DecisionDialog` (lý do bắt buộc khi từ chối, OTP khi policy yêu cầu); nút Duyệt tắt trên yêu cầu do mình tạo kèm tooltip lý do |
| SCR-ACC-031 | Mỗi thay đổi tạo **phiên bản** policy mới (OTP); không hạ loại `high_risk` (REFUND_BATCH, SETTLEMENT, SEAT_MAP_CHANGE) xuống 1 cấp (BR-ACC-054); Admin chỉ xem |
| SCR-EVT-011 | Chi tiết đối tượng `EVENT_REVIEW`; ẩn quyết định nếu Admin là thành viên tổ chức của sự kiện (SOD-03); sơ đồ xem qua SCR-MAP-009 chỉ đọc |
| SCR-ACC-015 | PII che mặc định; hành động qua `ReasonDialog`; không có nút xem mật khẩu/token |
| SCR-ACC-017 | Yêu cầu gán role nền tảng hiển thị "Chờ Super Admin thứ hai"; quyết định ở SCR-ACC-027; break-glass: lý do + thời hạn ≤ 60 phút + cảnh báo tới Super Admin khác |
| SCR-ACC-032 | Bảng khóa tới khi nhập mã hồ sơ hỗ trợ/sự cố (`supportCaseId`/`incidentId`); xuất chuyển sang chức năng xuất của MOD-20 |
| SCR-GSO-008, SCR-SSA-007, SCR-WRM-006 | Mỗi tham số hiển thị giá trị mặc định, đơn vị, phạm vi hợp lệ và **ảnh hưởng** ("timeout solver ngắn hơn → fallback greedy nhiều hơn") |
| SCR-OPS-007, SCR-OPS-008 | Bật/tắt có `ReasonDialog`; bảo trì đặt lịch hiện `MaintenanceBanner` trên mọi portal trước giờ bắt đầu |
| SCR-TTM-009 | Chỉ đọc, lọc theo actor/hành động/thời gian, xuất có audit |

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Xác minh tổ chức | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md) | SCR-ACC-027 (`ORGANIZATION_VERIFICATION`) → SCR-ACC-016 | 1 |
| Duyệt sự kiện | [WF-GEN-003](../07-workflows/wf03-event-creation-review.md) | SCR-ACC-027 (`EVENT_REVIEW`) → SCR-EVT-011 → Duyệt hoặc Từ chối có lý do; sự kiện bị từ chối Organizer sửa lại về `DRAFT` | 1 |
| Hủy/hoãn sự kiện | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | SCR-ACC-027 (`EVENT_CANCELLATION`) → SCR-EVT-015 → hoàn tiền hàng loạt chuyển sang Organizer/Accountant | 1–2 |
| Đối soát, thanh quyết toán cấp 2 | [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) | SCR-ACC-027 (`SETTLEMENT` cấp 2) → mở SCR-PAY-024 ở Finance Portal (đọc) | 2 |
| Phát hiện bất thường, rủi ro, khiếu nại | [WF-GEN-026](../07-workflows/wf26-anomaly-detection.md) | SCR-FAE-017 (bộ luật) → SCR-ACC-026 / SCR-RSL-013 → 014 → SCR-FAE-020 (xem xét lại khiếu nại) | 4 |
| Kiểm thử tải, bảo trì, kill switch | [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md) | SCR-OPS-008 (cửa sổ bảo trì), SCR-OPS-007 (feature flag), SCR-AIM-012 (kill switch ML), SCR-LAB-009; duyệt `LAB_RUN` ở SCR-ACC-027 | 2 / 5 |
| Khiếu nại cấp 3, truy vết, bù trừ | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | SCR-TKT-023 (`/ops/support`, cấp 3) → SCR-TTM-009 → SCR-TTM-007 (bù trừ phi tài chính; người duyệt ≠ người đề xuất — SOD-06) | 2 / 5 |
| Gán role nền tảng (two-person rule) | — (SOD-04) | Super Admin A: SCR-ACC-017 tạo yêu cầu `ROLE_ASSIGNMENT` có lý do → Super Admin B: SCR-ACC-027 duyệt/từ chối → role có hiệu lực; A không thể tự duyệt | 1 |
| Thay đổi cấu hình nền tảng | — | Màn hình nhóm "Cấu hình nền tảng" → sửa → xem trước ảnh hưởng (diff cũ/mới) → lưu với lý do → audit; áp dụng cho đợt mở bán **mới**, đợt đang diễn ra không đổi chính sách phân phối (SOD-07) | 1–5 |

```mermaid
sequenceDiagram
    participant SA1 as Super Admin A
    participant ACC as Engine phê duyệt (MOD-01)
    participant SA2 as Super Admin B
    SA1->>ACC: SCR-ACC-017 Tạo yêu cầu ROLE_ASSIGNMENT (lý do)
    ACC-->>SA2: WS approval.inbox_updated và thông báo
    SA2->>ACC: SCR-ACC-027 Duyệt (step-up OTP)
    ACC-->>SA1: Role có hiệu lực, audit_logs
    Note over SA1,ACC: A không thấy nút Duyệt trên yêu cầu của mình
```

## 6. Hộp phê duyệt

SCR-ACC-027 `/admin/approvals` (component `ApprovalInbox`; policy mặc định theo BR-ACC-054, đề xuất — module sở hữu chốt):

| Loại (registry D9) | Vai trò Admin/Super Admin | Trang đối tượng |
|---|---|---|
| `ORGANIZATION_VERIFICATION` | Cấp 1 (Admin/Super Admin) | SCR-ACC-016 |
| `EVENT_REVIEW` | Cấp 1 (Admin) | SCR-EVT-011 |
| `EVENT_CANCELLATION` | Cấp 1 (Admin/Super Admin không thuộc tổ chức của sự kiện) | SCR-EVT-015 |
| `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE` | Cấp 1 — Super Admin khác người tạo, step-up | SCR-ACC-017, SCR-ACC-024 |
| `SETTLEMENT` | Cấp 2 (sau Accountant) — loại `high_risk` | SCR-PAY-024 |
| `PRICING_POLICY` | Cấp 2 khi trần điều chỉnh > 2000 bp | SCR-PRC-013 |
| `ML_MODEL_VERSION` | Admin có `ml_model_version.approve`; người duyệt ≠ người đề xuất ≠ người huấn luyện (BR-AIM-011); thay SCR-AIM-006 đã Deprecated | Trang version mô hình MOD-11 |
| `LAB_RUN` | Super Admin khác người đề xuất (LAB-C4); thay SCR-LAB-010 đã Deprecated | SCR-LAB-005 |
| `RECOMMENDATION_PRESET` (phạm vi nền tảng) | Super Admin khác người tạo (BR-REC-016) | SCR-REC-005 |
| `TTM_COMPENSATION` (phi tài chính) | Admin/Super Admin khác người đề xuất (SOD-06); hàng đợi lọc sẵn ở SCR-TTM-007 `/admin/compensations` | SCR-TTM-007 |
| `RESALE_DISPUTE_REFUND` | Admin là **người tạo** từ SCR-RSL-010; người duyệt là Accountant có PERM-RSL-017 ở [Finance Portal](finance-portal.md) — Admin chỉ theo dõi ở "Yêu cầu của tôi" | SCR-RSL-010 |

Mọi loại áp dụng người yêu cầu ≠ người duyệt (BR-ACC-053); server là nơi kiểm tra, giao diện chỉ ẩn/tắt nút. WS `approval.inbox_updated` cập nhật badge.

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông thông báo | SCR-OPS-012 (`/me/notifications`, WS `notification.created`) | Yêu cầu chờ duyệt, yêu cầu break-glass của người khác, cảnh báo bảo trì, kết quả xuất báo cáo |
| Tùy chọn thông báo | SCR-ACC-019 (`PreferenceMatrix`) | Một số loại bảo mật không tắt được |
| Mẫu thông báo | SCR-OPS-010/011 | Soạn mẫu theo `templateCode`, xem trước theo ngôn ngữ/kênh |
| Hỗ trợ | SCR-TKT-023 tại `/ops/support` (cấp 3) | Admin Portal không có màn hình hỗ trợ riêng; mục menu "Hỗ trợ cấp 3" mở Operations Center ([screen-inventory §7](screen-inventory.md#7-khoảng-trống-phát-hiện-khi-tổng-hợp), GAP-7) |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Empty | "Không có yêu cầu chờ bạn duyệt" — kèm thời điểm kiểm tra |
| Error | `code` + `traceId`; lỗi SoD hiển thị quy tắc vi phạm bằng lời ("Bạn không thể duyệt yêu cầu do chính mình tạo — SOD-04"); 409 người khác vừa quyết định → tải lại; 410 yêu cầu hết hạn |
| Loading | Skeleton bảng |
| Chỉ đọc | Admin ở màn hình chỉ Super Admin được sửa (SCR-PAY-014, SCR-ACC-031): form disabled + nhãn "Chỉ Super Admin được thay đổi"; `/admin/simulation`: `ReadOnlyBanner` + `SimulationBanner` |
| Permission | Role không có quyền mở `/admin/...` → `ForbiddenState`; Organizer/Analyst mở màn hình `/admin/settings/*` đa portal được chuyển về route trong portal của mình nếu có |
| Break-glass | Dải đỏ đếm ngược ≤ 60 phút ở mọi trang; hết giờ → quay về quyền thường |
| Bảo trì | `MaintenanceBanner` khi có cửa sổ bảo trì sắp tới/đang diễn ra |

## 9. Chuyển đổi giữa các portal

- Admin/Super Admin có Admin Portal là portal mặc định ([navigation §2](navigation.md#2-portal-hiển-thị-theo-role)); `PortalSwitcher` hiện thêm Operations Center (đọc giám sát, hỗ trợ cấp 3) và Customer Portal.
- Link ngữ cảnh sang portal khác giữ nút "← Quay lại Admin Portal" (ví dụ SCR-FAE-008 → SCR-FAE-012 ở Ops; `SETTLEMENT` → SCR-PAY-024 ở Finance chỉ đọc).
- Super Admin trong phiên break-glass: dải đếm ngược đi theo người dùng khi đổi portal.
- Người có cả ADMIN và thành viên tổ chức: khi đổi ngữ cảnh sang tổ chức, các yêu cầu của tổ chức đó vẫn hiện ở SCR-ACC-027 nhưng nút quyết định tắt (SOD-03). Chi tiết: [navigation §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh).

## 10. Quyết định mở

| ID | Nội dung | Trạng thái |
|---|---|---|
| UI-OD-20 | Gom mọi hàng chờ duyệt vào một hộp duyệt chung | **Đã đóng** — engine phê duyệt MOD-01 với 4 hộp theo portal SCR-ACC-027..030 (D9, D10); các hàng chờ riêng SCR-EVT-010, SCR-AIM-006, SCR-LAB-010 Deprecated |
| UI-OD-21 | Màn hình cấu hình nền tảng nằm rải rác ở 11 SCR thuộc 11 module (`/admin/settings/*` và chính sách) — có cần trang tổng hợp "Cài đặt nền tảng" (chưa có SCR) không | Mở |

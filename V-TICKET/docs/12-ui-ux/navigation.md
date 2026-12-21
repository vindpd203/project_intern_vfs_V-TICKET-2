# Navigation — V-TICKET 2.0

> Điều hướng toàn cục cho **6 portal** của đặc tả v2 (mục VIII): portal nào hiện với role nào, trang mặc định, route guard/redirect, breadcrumb, deep link, điểm vào thông báo/phê duyệt dùng chung, và cách người dùng **nhiều role** chuyển giữa các portal.
> Trạng thái: **Đề xuất (Proposed)** — chưa có router. Màn hình chỉ tham chiếu bằng mã SCR (định nghĩa tại module); route đầy đủ: [sitemap.md](sitemap.md), [screen-inventory.md](screen-inventory.md).
> Quyền thật sự luôn do server kiểm tra theo [role-overview §2.4](../05-roles-permissions/role-overview.md#24-thứ-tự-kiểm-tra-truy-cập) (authentication → permission → scope → state guard → invariant → audit). Guard phía client chỉ để **ẩn/chuyển hướng cho dễ dùng**, không phải lớp bảo mật ([spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii): "portal chỉ là cách tổ chức giao diện").

## 1. Khung điều hướng (PortalShell)

Một SPA React duy nhất, code-splitting theo prefix portal, một phiên đăng nhập dùng chung (JWT access + refresh cookie httpOnly — ADR-011). Tổ chức mã `src/portals/<portal>` + `src/features/<context>`, phân loại state và API client: [frontend-architecture.md](frontend-architecture.md).

| Vùng | Customer Portal, Staff Portal (mobile-first ≥ 360 px) | Organizer, Finance, Operations Center, Admin (desktop ≥ 1280 px) |
|---|---|---|
| Header | Logo, tìm sự kiện (Customer), `HoldCountdownBar` (SCR-BKG-005, khi có hold), `NotificationBell` (SCR-OPS-012), menu tài khoản | Tên portal, `PortalSwitcher` + `ContextSwitcher` (tổ chức/scope), tìm theo mã (đơn, vé, sự cố, case hỗ trợ), `ApprovalBadge` (số yêu cầu chờ tôi duyệt), `NotificationBell`, menu tài khoản |
| Điều hướng chính | Customer: thanh tab đáy (Sự kiện · Vé của tôi · Đơn · Tài khoản), menu ngang trên desktop. Staff: 4 tab lớn (Ca · Quét · Ngoại lệ · Hỗ trợ) | Sidebar trái thu gọn được, nhóm theo nghiệp vụ — cây menu từng portal ở file portal tương ứng |
| Breadcrumb | Chỉ ở trang sâu | Mọi trang dưới cấp 1 (§6) |
| Dải môi trường | — | `SimulationBanner` cố định ở `/ops/simulation`, `/ops/lab`, `/organizer/twin`, `/admin/simulation`, `/finance/simulation` (DP-10); dải đỏ break-glass khi có phiên break-glass |
| Bảo trì | `MaintenanceBanner` / trang `/maintenance` (SCR-OPS-013) hiển thị trên cả 6 portal | như bên trái |

Tách Staff Portal thành PWA cài riêng hay không: quyết định mở **UI-OD-10**.

## 2. Portal hiển thị theo role

Portal "nhà" theo đặc tả v2 mục VIII; ô của bảng số = số màn hình đang hiệu lực có mặt ở portal mà cột Roles của module nhắc tới role đó (kể cả chỉ đọc, kể cả màn hình công khai) — **sinh bằng script** cùng nguồn [screen-inventory.md](screen-inventory.md).

| Role | Portal nhà (đặc tả) | Portal phụ thường gặp |
|---|---|---|
| ROLE-01 GUEST | Customer | — |
| ROLE-02 CUSTOMER | Customer | Organizer (chỉ SCR-ACC-010 "Đăng ký tổ chức") |
| ROLE-03 ORGANIZER | Organizer | Ops (đọc sự cố, phân mảnh, mô phỏng — chủ yếu qua route Organizer tương đương), Staff (báo sự cố SCR-RCV-002); dữ liệu tài chính của tổ chức xem trong Organizer Portal (SCR-PAY-013, alias `/organizer/refunds`), không vào Finance Portal |
| ROLE-04 VENUE_MANAGER | Organizer | Staff (báo sự cố), Ops (đọc qua link ngữ cảnh) |
| ROLE-05 STAFF | Staff | Customer (tự mua vé) |
| ROLE-06 ACCOUNTANT | Finance | Organizer (báo cáo tổ chức, khi scope `ORGANIZATION`), Ops (Time Machine, đọc sự cố) |
| ROLE-07 OPERATOR | Ops | Organizer/Finance (alias hoàn tiền, đối soát, link ngữ cảnh), Admin (chỉ SCR-ACC-014/026, SCR-FAE-008, SCR-TTM-009 có điều kiện) |
| ROLE-08 ANALYST | Ops (`/ops/analytics`, `/ops/simulation`, `/ops/lab` khi scope nền tảng) | Organizer (`/organizer/reports` khi scope tổ chức) |
| ROLE-09 ADMIN | Admin | Ops (chủ yếu chỉ đọc) |
| ROLE-10 SUPER_ADMIN | Admin | Ops (chỉ đọc; thao tác ghi chỉ trong phiên break-glass) |

<!-- GEN:nav-matrix:start -->
| Role | Customer | Organizer | Staff | Finance | Ops | Admin |
|---|---|---|---|---|---|---|
| ROLE-01 GUEST | 30 | — | — | — | — | — |
| ROLE-02 CUSTOMER | 69 | 1 | — | — | — | — |
| ROLE-03 ORGANIZER | 19 | 102 | 2 | 11 | 43 | 8 |
| ROLE-04 VENUE_MANAGER | 18 | 46 | 2 | 3 | 19 | 4 |
| ROLE-05 STAFF | 19 | 3 | 7 | — | 2 | — |
| ROLE-06 ACCOUNTANT | 19 | 28 | — | 31 | 29 | 7 |
| ROLE-07 OPERATOR | 18 | 39 | 2 | 14 | 103 | 11 |
| ROLE-08 ANALYST | 18 | 44 | — | 7 | 58 | 5 |
| ROLE-09 ADMIN | 18 | 19 | — | 9 | 54 | 34 |
| ROLE-10 SUPER_ADMIN | 18 | 15 | — | 5 | 49 | 41 |
<!-- GEN:nav-matrix:end -->

Quy tắc hiển thị portal trong `PortalSwitcher`:

1. Portal nhà của mọi role mà người dùng đang có assignment hiệu lực luôn hiện. Customer Portal luôn hiện (mọi tài khoản đã xác thực email là `CUSTOMER` ngầm — [role-overview §2.1](../05-roles-permissions/role-overview.md#21-scoped-rbac)).
2. Bảng số đếm theo **màn hình**, không theo route: màn hình đa portal được tính ở mọi portal của nó (ví dụ ORGANIZER × Finance = 11 đến từ SCR-AIM-007, SCR-FRG-003, SCR-TWN-001/005/010… mà Organizer dùng qua route `/organizer/...`). Vì vậy portal phụ chỉ hiện khi role có **≥ 3 màn hình mà route dành cho role nằm ở portal đó** (ngưỡng đề xuất, UI-OD-29); dưới ngưỡng thì truy cập bằng **link ngữ cảnh** (§2.1). Theo cột "Portal phụ thường gặp" ở trên: Organizer thấy Ops, Staff không thấy Ops, không role ngoài ACCOUNTANT thấy Finance Portal trong switcher.
3. Mục menu bị ẩn khi phase của module chưa triển khai (feature flag MOD-14, SCR-OPS-007) — không hiển thị mục "sắp ra mắt" dẫn tới trang trống.
4. ACCOUNTANT/ANALYST: mục menu phụ thuộc scope assignment — Analyst scope `ORGANIZATION` không thấy `/ops/lab` (LAB-C1..C5 chỉ cấp nền tảng); Accountant scope `PLATFORM` không thấy `/finance/simulation` (TWN-C2 chỉ cấp tổ chức). Chi tiết: [screen-inventory §5](screen-inventory.md#5-kiểm-tra-role--quyền-module-deny).

### 2.1. Truy cập chéo portal

Nhiều màn hình phục vụ role của portal khác ở chế độ đọc (Organizer đọc SCR-RCV-003 ở `/ops/incidents/:incidentId`; Accountant mở SCR-TTM-001..004 ở `/ops/timeline`; Admin/Super Admin đọc phần lớn Operations Center). Quy tắc:

1. Màn hình mở qua link ngữ cảnh hiển thị trong shell của portal đích với **sidebar tối giản** (chỉ các mục role được phép) và nút "← Quay lại <portal nhà>".
2. Hành động ghi bị **ẩn** (không chỉ disable) khi role chỉ có quyền đọc; nhãn "Chế độ chỉ đọc" ở đầu trang.
3. Alias route (MOD-08: `/ops/refunds`, `/admin/refunds`, `/organizer/refunds`, `/ops/reconciliation`, `/admin/wallets`, `/ops/wallets`…) render **cùng component** trong shell của portal hiện tại; không chuyển người dùng sang Finance Portal ([screen-inventory §4.1](screen-inventory.md#41-route-alias-cùng-component-portal-khác)).

## 3. Trang mặc định và redirect gốc

| Điều kiện | Đích |
|---|---|
| Vào `/` | SCR-EVT-016 (trang chủ) cho mọi role |
| Vào `/organizer` | ORGANIZER → `/organizer/events` (SCR-EVT-003); VENUE_MANAGER → `/organizer/venues` (SCR-EVT-009); ANALYST/ACCOUNTANT scope tổ chức → `/organizer/reports` (SCR-AIM-013, Phase 5) hoặc `/organizer/events` trước Phase 5 |
| Vào `/organizer/studio` | `/organizer/venues` (SCR-EVT-009) để chọn địa điểm → SCR-MAP-001 (route Studio cần `venueId`) |
| Vào `/organizer/twin` | SCR-TWN-001 (route gốc có SCR, Phase 5) |
| Vào `/staff` | SCR-TKT-004 (chọn ca, route gốc có SCR) |
| Vào `/finance` | `/finance/refunds` (SCR-PAY-005, Phase 2); badge hộp phê duyệt SCR-ACC-028 trên menu |
| Vào `/ops` | OPERATOR → `/ops/performances` (SCR-EVT-014 — giám sát suất đang bán); trước Phase 2: `/ops/system/health` (SCR-OPS-001). ANALYST → `/ops/analytics` (SCR-AIM-016, Phase 5); trước Phase 5: `/ops/analytics/recommendations/insights` (SCR-REC-006, Phase 3) |
| Vào `/ops/simulation`, `/ops/lab` | SCR-TWN-001, SCR-LAB-001 (route gốc có SCR) |
| Vào `/admin` | ADMIN và SUPER_ADMIN → `/admin/approvals` (SCR-ACC-027, badge số chờ duyệt) |
| Sau đăng nhập không có `returnUrl` | Portal dùng lần cuối (localStorage); nếu chưa có: theo thứ tự SUPER_ADMIN → ADMIN → OPERATOR → ACCOUNTANT → ORGANIZER → VENUE_MANAGER → ANALYST → STAFF → CUSTOMER |
| Staff đăng nhập trong ca được phân công | Luôn vào `/staff` (SCR-TKT-004), bỏ qua portal dùng lần cuối |
| Hệ thống đang bảo trì (MOD-14) | `/maintenance` (SCR-OPS-013), trừ role được miễn theo cấu hình bảo trì |

## 4. Route guard và redirect

Guard chạy theo thứ tự, dừng ở guard đầu tiên thất bại.

| # | Guard | Áp dụng | Thất bại → |
|---|---|---|---|
| G0 | **Feature/phase** — module của màn hình đã bật (feature flag, SCR-OPS-007) | Mọi route | `FeatureUnavailableState` "Tính năng chưa mở trong giai đoạn này" (không 404) |
| G1 | **Auth** — access token hợp lệ (tự refresh một lần) | Mọi route trừ công khai (`/`, `/events/**` chỉ xem, `/lotteries/:drawId/verify`, `/events/:eventSlug/fair-access-rules`, `/resale`, `/resale/listings/:listingId`, trang phòng chờ, trang xác thực, `/maintenance`) | `/login?returnUrl=<url hiện tại>` (SCR-ACC-002 — trang đăng nhập dùng chung cho cả 6 portal) |
| G2 | **Account state** — `mustResetPassword`, thiếu 2FA bắt buộc với role nội bộ, email chưa xác thực | Mọi route sau G1 | `/me/security` (SCR-ACC-007) hoặc `/verify-email` (SCR-ACC-003); giữ `returnUrl` |
| G3 | **Portal role** — có ít nhất một role được phép vào màn hình | Theo cột Roles của SCR | `ForbiddenState` dùng chung ([design-system §5](design-system.md#5-trạng-thái-chung-dùng-cho-mọi-màn-hình)) — không redirect im lặng |
| G4 | **Scope** — tài nguyên trong URL thuộc tổ chức/venue/performance của assignment | `/organizer/**`, `/staff/**`, `/finance/**` (Accountant cấp tổ chức), `/ops/**` với Analyst cấp tổ chức | 404 (không tiết lộ tài nguyên tồn tại ở tổ chức khác) |
| G5 | **Business state** — trạng thái tài nguyên cho phép mở trang | §4.1 | Redirect có thông điệp |
| G6 | **Break-glass** — hành động ghi của Super Admin ở Operations Center | Nút hành động trong SCR-BKG-008, SCR-BKG-010 và màn hình tương tự | Hộp thoại nhập lý do, phiên tối đa 60 phút ([role-overview §5](../05-roles-permissions/role-overview.md#5-admin-và-super-admin-không-được)) |

### 4.1. Guard trạng thái nghiệp vụ (G5)

| Route / màn hình | Điều kiện | Không thỏa → |
|---|---|---|
| Trang chọn ghế SCR-BKG-001 khi suất diễn bật phòng chờ | Có admission token hợp lệ (MOD-05) | `/events/:eventSlug/performances/:performanceId/queue` (SCR-WRM-001) |
| SCR-WRM-002 | Entry `ADMITTED` | SCR-WRM-001 |
| `/checkout/:holdId` (SCR-BKG-002) | Hold của chính người dùng, `ACTIVE` hoặc `PAYMENT_PENDING` | Hết hạn → modal SCR-BKG-005 rồi về trang chọn ghế giữ selection; hold của người khác → 404 |
| `/checkout/:orderId/payment` (SCR-PAY-002) | Đơn `PENDING_PAYMENT` của chính người dùng | `PAID` → SCR-BKG-003; `EXPIRED`/`CANCELLED` → SCR-BKG-003 kèm thông điệp. Đơn tổng 0 đồng không qua trang này (D7) |
| `/me/tickets/:ticketId/transfer` (SCR-TKT-003), `/me/tickets/:ticketId/resell` (SCR-RSL-003) | Vé `ISSUED`, trong hạn chuyển nhượng/bán lại | SCR-TKT-002 + lý do ("Đã qua hạn chuyển nhượng") |
| `/me/recovery-offers/:offerId` (SCR-RCV-008) | Offer thuộc người dùng | Offer hết hạn: vẫn mở, hiển thị kết quả hành động mặc định |
| `/staff/scan` (SCR-TKT-005) | Có ca đang hiệu lực | SCR-TKT-004 ("Ca của bạn đã kết thúc") |
| `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` (SCR-MAP-002) | Version `DRAFT` | `PUBLISHED`/`ARCHIVED` → SCR-MAP-007 (preview, INV-008); sơ đồ đang bán cần đổi → tạo change request SCR-MAP-016 (WF-GEN-021) |
| `/organizer/events/:id` (SCR-EVT-004) | — | `PENDING_REVIEW`: form chỉ đọc + banner "Đang chờ duyệt"; `APPROVED` chưa công bố: nút "Rút về để sửa" (`APPROVED → DRAFT`, cần duyệt lại — D20) |
| `/ops/incidents/:incidentId/execution` (SCR-RCV-007) | Phương án `APPROVED` qua engine phê duyệt | SCR-RCV-004 với banner "Chưa đủ phê duyệt" (SOD-02) |
| Hộp phê duyệt SCR-ACC-027..030 | Yêu cầu không do chính người xem tạo | Nút Duyệt/Từ chối tắt kèm tooltip (SoD — BR-ACC-053) |

### 4.2. Chuẩn hóa route trước khi dựng router

Chi tiết va chạm: [screen-inventory §6](screen-inventory.md#6-va-chạm-route).

| ID | Quyết định | Đề xuất tạm |
|---|---|---|
| UI-OD-01 | Chuẩn thiết kế đường dẫn sự kiện công khai | /events/:eventSlug, giữ performanceId. ID của API nội bộ không đổi |
| UI-OD-02 | Route suất diễn phía Organizer lồng dưới sự kiện hay không | Lồng `/organizer/events/:eventId/performances/:performanceId/...`; route ngắn `/organizer/performances/:performanceId/...` redirect sang dạng lồng sau khi tra `eventId` |
| UI-OD-25 | `/checkout/:x` mang `holdId` rồi `orderId` | Hai bước: `/checkout/:holdId` (giỏ, thông tin) → `/checkout/:orderId/payment` sau khi tạo đơn; `/checkout/resale/:transactionId` cho bán lại |

Quy ước chung: path `kebab-case`, tham số `camelCase`, danh từ số nhiều cho danh sách, trạng thái giao diện (tab, bộ lọc, phương án đang xem) đặt ở query string để deep link được. Prefix đã bỏ (D14) không được tạo lại: [sitemap §4](sitemap.md#4-prefix-đã-bỏ-và-route-mới-được-chấp-nhận-d14).

## 5. Người dùng nhiều role — chuyển portal và ngữ cảnh

Một tài khoản có thể giữ nhiều `role_assignments` với scope khác nhau (ví dụ ORGANIZER ở tổ chức A, ANALYST ở tổ chức B, luôn là CUSTOMER). Đặc tả v2: "một người dùng nhiều role thấy nhiều portal".

```mermaid
flowchart LR
    A["Đăng nhập (SCR-ACC-002)"] --> B["Tải role_assignments của tôi"]
    B --> C{"Có role nội bộ?"}
    C -->|"Không"| D["Customer Portal"]
    C -->|"Có"| E["Portal dùng lần cuối hoặc theo thứ tự ưu tiên"]
    E --> F["PortalSwitcher: chọn portal"]
    F --> G{"Portal theo scope tổ chức?"}
    G -->|"Có, nhiều tổ chức"| H["ContextSwitcher: chọn tổ chức hoạt động"]
    G -->|"Không"| I["Trang mặc định của portal (mục 3)"]
    H --> I
```

| Quy tắc | Chi tiết |
|---|---|
| Hai cấp chọn | (1) Portal (`PortalSwitcher`); (2) Tổ chức hoạt động (`ContextSwitcher`) — chỉ với Organizer Portal, Finance Portal (Accountant cấp tổ chức) và nhánh `/ops` mà Analyst cấp tổ chức được dùng |
| Hiển thị | Tên tổ chức + role trong tổ chức ("Công ty ABC · Ban tổ chức") luôn thấy ở header; đổi tổ chức thì xóa cache TanStack Query của scope cũ |
| URL | Tổ chức hoạt động **không** nằm trong URL (route module không có `orgId`); server suy ra tổ chức từ resource id và kiểm scope. Có đưa `:orgSlug` vào URL hay không: **UI-OD-09** |
| Deep link sang tổ chức khác | Có quyền → tự chuyển tổ chức hoạt động + toast "Đã chuyển sang <tổ chức>"; không có quyền → 404 (G4) |
| Hộp phê duyệt và thông báo khi đổi portal | `NotificationBell` hiển thị **mọi** thông báo của tài khoản ở mọi portal (một hộp — SCR-OPS-012); `ApprovalBadge` chỉ đếm yêu cầu của hộp phê duyệt thuộc portal hiện tại (SCR-ACC-027..030) và có chấm phụ khi portal khác có yêu cầu chờ |
| Hold đang mở | Chuyển portal **không** hủy hold; `HoldCountdownBar` hiện ở mọi portal khi có hold (DP-01) |
| Mua vé khi là nhân sự | Organizer/Staff/Operator mua vé như CUSTOMER — dữ liệu Own, không dùng quyền tổ chức (không vượt 6 vé/đơn, không thấy chi tiết trạng thái nội bộ của ghế — chỉ 4 nhóm trạng thái khách, D15) |
| Xung đột lợi ích | ADMIN là thành viên tổ chức X: hộp SCR-ACC-027 tắt nút "Duyệt" với yêu cầu của X (SOD-03); người tạo yêu cầu không duyệt được yêu cầu của mình ở bất kỳ portal nào |
| Staff ngoài ca | Assignment hết hạn sau suất diễn + 24 giờ: Staff Portal biến khỏi switcher |
| Break-glass | Phiên break-glass hiển thị dải đỏ "BREAK-GLASS — còn mm:ss" ở mọi portal tới khi hết hạn |

## 6. Breadcrumb

| Portal | Mẫu | Ví dụ |
|---|---|---|
| Customer | Sự kiện › <Tên sự kiện> › <Suất diễn> › <Trang> | Sự kiện › Đêm nhạc Trịnh › 19:30 T7 20/12 › Chọn ghế |
| Customer `/me` | Tài khoản › <Nhóm> › <Mục> | Tài khoản › Vé của tôi › Vé B-12-07 › Chuyển nhượng |
| Organizer | <Tổ chức> › Sự kiện › <Sự kiện> › <Suất diễn> › <Tab> | ABC › Sự kiện › Đêm nhạc Trịnh › 19:30 20/12 › Giá |
| Organizer — Seat Map Studio | <Tổ chức> › Địa điểm › <Địa điểm> › Sơ đồ › <Sơ đồ> › v<số> (DRAFT/PUBLISHED) › <Chế độ> | ABC › Địa điểm › Nhà hát Hòa Bình › Sơ đồ › Cấu hình chuẩn › v3 (DRAFT) › Chỉnh sửa |
| Organizer — Digital Twin | <Tổ chức> › Mô phỏng › Kịch bản › <Tên> › Run #<n> (seed <seed>) | ABC › Mô phỏng › Mở bán 50k › Run #7 (seed 42) |
| Staff | <Suất diễn> › <Cổng> › <Trang> | 19:30 20/12 › Cổng B › Quét vé |
| Finance | Tài chính › <Khu vực> › <Mã> | Tài chính › Hoàn tiền hàng loạt › RB-… |
| Operations Center | Vận hành › <Khu vực> › <Đối tượng theo mã> | Vận hành › Sự cố › INC-2026-0042 › Phương án P2 |
| Admin | Quản trị › <Khu vực> › <Đối tượng> | Quản trị › Phê duyệt › Xác minh tổ chức ABC |

Breadcrumb dựng từ dữ liệu (tên sự kiện, mã sự cố), không từ path thô; UUID không hiển thị. Hai nhánh địa điểm `/organizer/venues/...` (MOD-02) và `/organizer/studio/venues/...` (MOD-03) dùng chung đoạn "Địa điểm › <Địa điểm>" (RI-8).

## 7. Deep link

| Nguồn | Link | Màn hình | Chưa đăng nhập | Hết hạn / không hợp lệ |
|---|---|---|---|---|
| Email xác thực | `/verify-email?token=` | SCR-ACC-003 | Không cần đăng nhập | Thông điệp + "Gửi lại" |
| Email đặt lại mật khẩu | `/reset-password?token=` | SCR-ACC-005 | Không cần | "Link đã hết hạn" + link SCR-ACC-004 |
| Email lời mời tổ chức | `/invitations/:token` | SCR-ACC-013 | → đăng nhập/đăng ký, quay lại | Thông điệp, liên hệ người mời |
| Chia sẻ sự kiện | `/events/:eventSlug` | SCR-EVT-002 | Công khai | Sự kiện chưa `PUBLISHED` → 404 |
| Khôi phục phòng chờ | `/events/:eventSlug/performances/:performanceId/queue` | SCR-WRM-001 | Xem được; nhận lượt cần đăng nhập | Entry hết hạn → "Xếp hàng lại" |
| Thông báo "Đơn của bạn" | `/me/orders/:orderId` | SCR-BKG-003 | → đăng nhập | Đơn không thuộc tài khoản → 404 |
| Thông báo vé | `/me/tickets/:ticketId` | SCR-TKT-002 | → đăng nhập | Vé đã chuyển nhượng → "Vé đã được chuyển cho người khác" |
| Thông báo offer phục hồi | `/me/recovery-offers/:offerId` | SCR-RCV-008 | → đăng nhập, quay lại đúng offer | Hiển thị kết quả hành động mặc định |
| Thông báo trả lời hỗ trợ | `/me/support/:caseId` | SCR-TKT-021 | → đăng nhập | Case `CLOSED` → chỉ đọc |
| Kết quả lottery | `/me/lotteries` | SCR-FAE-004 | → đăng nhập | — |
| Kiểm chứng lottery | `/lotteries/:drawId/verify` | SCR-FAE-005 | Công khai | — |
| Cảnh báo vận hành | `/ops/incidents/:incidentId` | SCR-RCV-003 | → đăng nhập | Không có quyền → 403 |
| Yêu cầu phê duyệt | `/admin/approvals`, `/finance/approvals`, `/organizer/approvals`, `/ops/approvals` kèm `?requestId=` | SCR-ACC-027..030 (link "Mở đối tượng" → màn hình subject detail của module, ví dụ SCR-RCV-005, SCR-EVT-011, SCR-PAY-006) | → đăng nhập | Đã quyết định → trạng thái + người quyết định; hết hạn → 410 |
| Kết quả run | `/ops/simulation/runs/:runId`, `/organizer/twin/runs/:runId`, `/ops/lab/runs/:runId/report` | SCR-TWN-004, SCR-LAB-006 | → đăng nhập | — |
| Truy vết khiếu nại | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | SCR-TTM-002 | → đăng nhập | Không có quyền → 403 |

Mọi deep link trong thông báo được sinh bởi Notification Service (MOD-14) từ template của module sở hữu; `returnUrl` chỉ chấp nhận path nội bộ bắt đầu bằng `/` (chống open redirect) và bị bỏ khi trỏ tới route mà role mới đăng nhập không có quyền.

## 8. Điểm vào dùng chung của 6 portal

Các nhóm chức năng dùng chung của đặc tả v2 mục V ([spec-v2-mapping §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)) có điểm vào cố định trên header hoặc menu của mọi portal:

| Nhóm | Điểm vào | Màn hình theo portal |
|---|---|---|
| Notification Center (MOD-14) | `NotificationBell` trên header, trang đầy đủ `/me/notifications` | SCR-OPS-012 (mọi portal); cài đặt kênh/loại: SCR-ACC-019 |
| Approval Workflow (MOD-01) | Mục "Phê duyệt" + `ApprovalBadge` | Admin SCR-ACC-027 · Finance SCR-ACC-028 · Organizer SCR-ACC-029 · Ops SCR-ACC-030; Customer và Staff không có hộp phê duyệt |
| Customer Support (MOD-09) | Mục "Hỗ trợ" | Customer SCR-TKT-019..021 · Staff SCR-TKT-022 · Ops SCR-TKT-023 (Admin cấp 3 dùng cùng màn hình) · Finance SCR-TKT-024; Organizer: chưa có màn hình (xem [organizer-portal.md](organizer-portal.md#7-hộp-thông-báo-và-hỗ-trợ)) |
| Dashboard & Reporting (MOD-11) | Mục "Báo cáo" | Organizer SCR-AIM-013/014/017 · Finance SCR-AIM-015/017 · Ops SCR-AIM-016/017 |
| Audit & Activity Log (kernel + MOD-20) | Mục "Nhật ký" | Customer SCR-ACC-009 (của tôi) · Admin SCR-ACC-032, SCR-TTM-009 · Ops SCR-TTM-001..014 |

## 9. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-01 | Đã thống nhất tham số ở §4.2. Kiểm tra URL cũ trước khi bật redirect |
| UI-OD-02 | Chuẩn hóa route suất diễn phía Organizer |
| UI-OD-09 | Đưa tổ chức hoạt động vào URL (`/organizer/:orgSlug/...`) hay giữ trong client state |
| UI-OD-10 | Một SPA cho cả 6 portal hay tách Staff Portal thành PWA riêng |
| UI-OD-25 | Hai bước `/checkout/:holdId` → `/checkout/:orderId/payment` (định nghĩa tại [screen-inventory §6.3](screen-inventory.md#63-quyết-định-ui-còn-mở-từ-va-chạm)) |
| UI-OD-29 | Ngưỡng hiển thị portal phụ trong `PortalSwitcher` (đề xuất ≥ 3 màn hình) — cần thử với người dùng nhiều role |

### Kiểm thử đường dẫn công khai và trạng thái quay lại

Vào /events/:eventSlug/performances/:performanceId/seats từ tìm kiếm, link chia sẻ hoặc sau đăng nhập. Phân giải slug theo catalog, kiểm tra suất thuộc sự kiện và tình trạng công khai trước khi gọi BKG theo ID. Nếu không khớp, hiển thị trang không tìm thấy và link về danh sách, không tải tồn kho khác. Nếu hỗ trợ URL cũ, chỉ redirect sau khi tìm thấy mapping duy nhất, giữ query hợp lệ và loại token. Không suy quyền từ URL. Route quản trị vẫn dùng ID.

Khi quay lại từ hàng chờ hoặc refresh, đọc lại quyền vào, chủ hold và thời hạn server. Trả focus về tiêu đề trang hoặc ghế vừa chọn. Không tự tạo hold để phục hồi giao diện. Kiểm bằng bàn phím, Back và reload trên cả màn hình hẹp và rộng.

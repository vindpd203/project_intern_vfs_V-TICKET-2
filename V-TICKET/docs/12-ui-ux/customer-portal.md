# Customer Portal — V-TICKET 2.0

> Portal công khai cho người mua vé (đặc tả v2 mục VIII: "Tìm kiếm, đặt vé, quản lý vé"): khám phá sự kiện, xếp hàng, chọn/giữ ghế, thanh toán (mô phỏng), quản lý vé, chuyển nhượng/tặng/bán lại, hỗ trợ, phản hồi phương án phục hồi.
> Màn hình chỉ **tham chiếu** bằng mã SCR — đặc tả gốc tại `ui-ux.md` của module. Tất cả: **⬜ Not Started (Planned)**.
> Prefix: `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`, `/lotteries/...`, trang xác thực). Cây route: [sitemap §3.1](sitemap.md#31-customer-portal--); số liệu: [screen-inventory.md](screen-inventory.md).

## 1. Mục đích

- Giúp khách **mua được vé đúng ghế mong muốn trong hold 5 phút** ngay cả khi mở bán đông (mục tiêu nghiên cứu 200.000 người truy cập khi mở bán, 50.000 người đồng thời — **mục tiêu, chưa đo**).
- Biến các thuật toán Optimization (gợi ý ghế liền nhau, "Chỗ tốt nhất", lời giải thích) thành lựa chọn **có giải thích** cho khách.
- Cho khách tự xử lý sau mua: vé QR, chuyển nhượng, tặng, hoàn tiền, bán lại, hỗ trợ, phản hồi offer phục hồi.
- Mobile-first (≥ 360 px), tiếng Việt trước, WCAG 2.1 AA ([design-principles.md](design-principles.md)).

## 2. Người dùng

| Role | Dùng gì | Giới hạn |
|---|---|---|
| ROLE-01 GUEST | Trang chủ, danh mục/chi tiết sự kiện, giá công khai, sơ đồ ghế (4 nhóm trạng thái — D15), phòng chờ (xem), marketplace bán lại (xem), quy tắc mua công bằng, kiểm chứng lottery, đăng ký/đăng nhập | Giữ ghế, nhận lượt, mua, đăng ký lottery cần đăng nhập (giữ nguyên lựa chọn sau đăng nhập) |
| ROLE-02 CUSTOMER | Toàn bộ portal với dữ liệu **Own** | Tối đa 6 vé/đơn (configurable policy), một đơn chỉ chứa ghế của một suất diễn (INV-014) |
| Role nội bộ (ROLE-03..10) | Như CUSTOMER khi tự mua vé; trang tài khoản `/me/profile`, `/me/security`, `/me/sessions`, `/me/activity`, `/me/preferences`, `/me/notification-settings`, `/me/notifications`, `/me/account/close` (SCR-ACC-006..009, 018..020, SCR-OPS-012) | Không dùng quyền tổ chức trong portal này ([navigation.md §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh)) |

## 3. Cây điều hướng

Thanh tab đáy (mobile) / menu ngang (desktop): **Sự kiện · Vé của tôi · Đơn hàng · Tài khoản**; header có `HoldCountdownBar` (khi có hold) và `NotificationBell`.

- **Trang chủ** `/` — SCR-EVT-016 (khối "Gợi ý cho bạn" SCR-AIM-011, Phase 5)
- **Sự kiện** `/events` — SCR-EVT-001
  - Chi tiết `/events/:eventSlug` — SCR-EVT-002 (khối dự báo/nhu cầu SCR-AIM-020)
    - Bảng giá công khai `…/performances/:performanceId/prices` — SCR-PRC-008 (Phase 4)
    - Quy tắc mua công bằng `/events/:eventSlug/fair-access-rules` — SCR-FAE-018 (Phase 4)
    - Lottery `/events/:eventSlug/lotteries/:drawId` — SCR-FAE-003 (Phase 4)
    - Phòng chờ `…/queue` — SCR-WRM-001 → `…/queue/admitted` SCR-WRM-002
    - **Chọn ghế** `…/seats` — SCR-BKG-001 + sơ đồ SCR-MAP-009, tìm ghế SCR-MAP-017, panel gợi ý SCR-SSA-001/002/008 (Phase 3), SCR-REC-001/002/008 (Phase 3), khối AIM SCR-AIM-021
      - So sánh phương án `…/seats/compare` — SCR-SSA-003; `…/seats/recommendations/compare` — SCR-REC-003
    - "Chỗ tốt nhất" `…/best-available` — SCR-GSO-001 (Phase 3)
    - Vé bán lại của suất `…/resale` — SCR-RSL-001 (Phase 4)
- **Checkout** `/checkout/:holdId` — SCR-BKG-002 + panel "Giá và ưu đãi" SCR-PRC-007 → `/checkout/:orderId/payment` SCR-PAY-002 → `/checkout/:orderId/payment/:paymentId` SCR-PAY-017; bán lại `/checkout/resale/:transactionId` SCR-RSL-005
- **Chợ bán lại** `/resale` — SCR-RSL-016 → `/resale/listings/:listingId` SCR-RSL-002, `/resale/transactions/:transactionId` SCR-RSL-006 (Phase 4)
- **Tài khoản** `/me`
  - Đơn hàng `/me/orders` SCR-BKG-004 → `/me/orders/:orderId` SCR-BKG-003 (+ "Giá đã chốt" SCR-PRC-018) → hoàn tiền `/refund` SCR-PAY-004; theo dõi hoàn `/me/refunds/:refundId` SCR-PAY-019; biên nhận `/me/receipts/:receiptNo` SCR-PAY-018
  - Vé của tôi `/me/tickets` SCR-TKT-001 → `/me/tickets/:ticketId` SCR-TKT-002 → chuyển nhượng/tặng `/transfer` SCR-TKT-003, hướng dẫn vào cổng `/entry-guide` SCR-TKT-014, bán lại `/resell` SCR-RSL-003; chuyển nhượng đến/đi `/me/tickets/transfers` SCR-TKT-013; tin đăng của tôi `/me/listings` SCR-RSL-004
  - Ví & giao dịch `/me/wallet` SCR-PAY-001, `/me/transactions` SCR-PAY-003
  - Phân bổ "Chỗ tốt nhất" `/me/allocations/:itemId` SCR-GSO-002; lottery `/me/lotteries` SCR-FAE-004; trạng thái mua `/me/access-status` SCR-FAE-016; khiếu nại hạn chế `/me/appeals` SCR-FAE-015
  - Offer phục hồi `/me/recovery-offers/:offerId` SCR-RCV-008 (Phase 4)
  - **Hỗ trợ** `/me/support` SCR-TKT-019 → `/new` SCR-TKT-020 → `/:caseId` SCR-TKT-021
  - **Thông báo** `/me/notifications` SCR-OPS-012; cài đặt `/me/notification-settings` SCR-ACC-019
  - Hồ sơ, bảo mật, phiên, hoạt động, sở thích (ghế: `/me/preferences/seating` SCR-REC-004), sự kiện theo dõi `/me/events` SCR-EVT-017, đóng tài khoản — SCR-ACC-006..009, 018, 020
- **Xác thực** `/register`, `/login` (dùng chung cho cả 6 portal), `/verify-email`, `/forgot-password`, `/reset-password`, `/account/reactivate`, `/auth/callback/google`, `/invitations/:token` — SCR-ACC-001..005, 013, 021, 022
- **Bảo trì** `/maintenance` — SCR-OPS-013

## 4. Màn hình (theo ID)

<!-- GEN:screens-Customer:start -->
**76 màn hình đang hiệu lực** (+1 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-ACC-001 | Đăng ký | `/register` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-002 | Đăng nhập email/SĐT + mật khẩu, SĐT + OTP, Google | `/login` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-003 | Kết quả xác thực, gửi lại | `/verify-email` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-004 | Yêu cầu link đặt lại | `/forgot-password` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-005 | Đặt mật khẩu mới | `/reset-password` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-006 | Hồ sơ, ảnh đại diện, thông tin liên hệ | `/me/profile` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-007 | Đổi mật khẩu, 2FA, recovery codes | `/me/security` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-008 | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | `/me/sessions` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-009 | Lịch sử hoạt động | `/me/activity` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-013 | Chấp nhận/từ chối lời mời | `/invitations/:token` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-018 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | `/me/preferences` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-019 | Tùy chọn thông báo (loại × kênh) | `/me/notification-settings` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-020 | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | `/me/account/close` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-021 | Mở lại tài khoản đã tự khóa | `/account/reactivate` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-022 | Xử lý callback Google, liên kết tài khoản | `/auth/callback/google` | GU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-001 | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | `/events` | Công khai (mọi role) | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-002 | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán,… | `/events/:eventSlug` | Công khai (mọi role) | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-016 | Trang chủ | `/` | Công khai (mọi role) | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-017 | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | `/me/events` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-009 | Seat Map Viewer / Customer Seat Viewer | nhúng | Công khai (mọi role) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-017 | Thanh lọc, tìm ghế và thẻ thông tin ghế | `/events/:eventSlug/performances/:performanceId/seats` (nhúng) | GU, CU, ST | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-001 | Chọn ghế (ghế có số + khu đứng) | `/events/:eventSlug/performances/:performanceId/seats` | GU, CU | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-002 | Giỏ hàng & checkout (giỏ → người tham dự → xác nhận) | `/checkout/:holdId` | CU | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-003 | Chi tiết đơn | `/me/orders/:orderId` | CU | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-004 | Lịch sử mua vé | `/me/orders` | CU | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-005 | Thanh đếm ngược + modal trạng thái hold | nhúng | CU | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-001 | Phòng chờ | `/events/:eventSlug/performances/:performanceId/queue` | GU, CU | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-002 | Đến lượt bạn | `/events/:eventSlug/performances/:performanceId/queue/admitted` | GU, CU | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-SSA-001 | Panel "Gợi ý chỗ ngồi" | `/events/:eventSlug/performances/:performanceId/seats` (nhúng) | CU | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-SSA-002 | Phương án trên sơ đồ | nhúng | CU | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-SSA-003 | So sánh phương án | `/events/:eventSlug/performances/:performanceId/seats/compare` | CU | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-SSA-008 | Dialog "Ghế vừa thay đổi" | nhúng | CU | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-PRC-007 | Panel giá và ưu đãi ở checkout | `/checkout/:holdId` (nhúng) | CU | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-008 | Bảng giá công khai | `/events/:eventSlug/performances/:performanceId/prices` | Công khai (mọi role) | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-009 | Voucher của tôi | `/me/vouchers` | — | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-018 | Panel "Giá đã chốt" trong chi tiết đơn | `/me/orders/:orderId` (nhúng) | CU | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PAY-001 | Ví của tôi | `/me/wallet` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-002 | Bước thanh toán (checkout) | `/checkout/:orderId/payment` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-003 | Lịch sử giao dịch | `/me/transactions` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-004 | Yêu cầu hoàn tiền | `/me/orders/:orderId/refund` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-017 | Kết quả / trạng thái thanh toán | `/checkout/:orderId/payment/:paymentId` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-018 | Biên nhận | `/me/receipts/:receiptNo` | CU, OR, AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-019 | Theo dõi hoàn tiền | `/me/refunds/:refundId` | CU | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-001 | Vé của tôi | `/me/tickets` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-002 | Chi tiết vé + QR (tĩnh ký số Phase 2, động Phase 4) | `/me/tickets/:ticketId` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-003 | Chuyển nhượng | `/me/tickets/:ticketId/transfer` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-013 | Chuyển nhượng đến/đi (Customer) | `/me/tickets/transfers` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-014 | Hướng dẫn vào cửa & vị trí ghế (Customer) | `/me/tickets/:ticketId/entry-guide` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-019 | Yêu cầu hỗ trợ của tôi (Customer) | `/me/support` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-020 | Tạo yêu cầu / khiếu nại (Customer) | `/me/support/new` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-021 | Chi tiết yêu cầu (Customer) | `/me/support/:caseId` | CU | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RSL-001 | Marketplace vé bán lại của suất diễn | `/events/:eventSlug/performances/:performanceId/resale` | GU, CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-002 | Chi tiết listing | `/resale/listings/:listingId` | GU, CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-003 | Đăng bán vé | `/me/tickets/:ticketId/resell` | CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-004 | Listing & bán lại của tôi | `/me/listings` | CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-005 | Thanh toán mua lại | `/checkout/resale/:transactionId` | CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-006 | Chi tiết giao dịch & tranh chấp | `/resale/transactions/:transactionId` | CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RSL-016 | Sàn vé bán lại (toàn sàn) | `/resale` | GU, CU | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-AIM-011 | Khối "Gợi ý cho bạn" | `/events` (nhúng) | GU, CU | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-020 | Khối "Sự kiện tương tự" | `/events/:eventSlug` (nhúng) | GU, CU | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-021 | Gợi ý khu vực khi chọn ghế | `/events/:eventSlug/performances/:performanceId/seats` (nhúng) | GU, CU | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-RCV-008 | Đề xuất cho khách | `/me/recovery-offers/:offerId` | CU | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-OPS-012 | Notification Inbox | `/me/notifications` | CU, OR, VM, ST, AC, OP, AN, AD, SA | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-OPS-013 | Maintenance Page | `/maintenance` | Công khai (mọi role) | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-GSO-001 | Yêu cầu "Chỗ tốt nhất" | `/events/:eventSlug/performances/:performanceId/best-available` | CU | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-002 | Kết quả phân bổ của tôi | `/me/allocations/:itemId` | CU | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FAE-003 | Đăng ký lottery (khách) | `/events/:eventSlug/lotteries/:drawId` | GU, CU | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-004 | Lottery của tôi | `/me/lotteries` | CU | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-005 | Kiểm chứng công khai | `/lotteries/:drawId/verify` | Công khai (mọi role) | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-015 | Khiếu nại của tôi | `/me/appeals` | CU | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-016 | Trạng thái truy cập của tôi | `/me/access-status` | CU | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-018 | Quy tắc mua vé công bằng (công khai) | `/events/:eventSlug/fair-access-rules` | Công khai (mọi role) | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-REC-001 | Panel "Ghế gợi ý cho bạn" | `/events/:eventSlug/performances/:performanceId/seats` (nhúng) | GU, CU | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-002 | Drawer "Vì sao gợi ý?" | nhúng | GU, CU | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-003 | So sánh phương án | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare` | GU, CU | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-004 | Sở thích chỗ ngồi | `/me/preferences/seating` (nhúng) | CU | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-008 | Thử tình huống (What-if) | nhúng | GU, CU | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
<!-- GEN:screens-Customer:end -->

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình (theo thứ tự) | Phase |
|---|---|---|---|
| Đăng ký, xác thực | [WF-GEN-001](../07-workflows/wf01-account-registration.md) | SCR-ACC-001 → SCR-ACC-003 → SCR-ACC-002 | 1 |
| Khám phá sự kiện | [WF-GEN-006](../07-workflows/wf06-event-discovery.md) | SCR-EVT-016 → SCR-EVT-001 → SCR-EVT-002 | 1 |
| Phòng chờ khi mở bán | [WF-GEN-007](../07-workflows/wf07-waiting-room.md) | SCR-EVT-002 → SCR-WRM-001 → SCR-WRM-002 → SCR-BKG-001 | 2 |
| Chọn ghế thủ công | [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md) | SCR-BKG-001 (+ SCR-MAP-009/017) | 2 |
| Gợi ý ghế tự động | [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md) | SCR-BKG-001 → SCR-SSA-001/002 hoặc SCR-REC-001/002 → SCR-SSA-003 / SCR-REC-003 | 3 |
| "Chỗ tốt nhất" (tối ưu toàn cục) | [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) | SCR-GSO-001 → SCR-GSO-002 | 3 |
| Giữ ghế và giải phóng | [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md) | SCR-BKG-001 → SCR-BKG-005 | 2 |
| Tạo đơn, áp voucher | [WF-GEN-012](../07-workflows/wf12-order-voucher.md) | SCR-BKG-002 (+ SCR-PRC-007) | 2 |
| Thanh toán, phát hành vé | [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md) | SCR-PAY-002 → SCR-PAY-017 → SCR-BKG-003 → SCR-TKT-002 | 2 |
| Thanh toán đến sau khi hết hold | [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) | SCR-PAY-017 → SCR-BKG-003 ("hoàn tiền tự động đang xử lý") → SCR-PAY-019 | 2 |
| Đã trả tiền nhưng chưa có vé | [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) | SCR-BKG-003 ("Đang phát hành vé…") → SCR-TKT-020 nếu quá hạn | 2 |
| Hủy đơn, hoàn vé | [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md) | SCR-BKG-003 → SCR-PAY-004 → SCR-PAY-019 | 2 |
| Chuyển nhượng / tặng vé | [WF-GEN-017](../07-workflows/wf17-ticket-transfer.md), [WF-GEN-018](../07-workflows/wf18-ticket-gift.md) | SCR-TKT-002 → SCR-TKT-003 → SCR-TKT-013 (phí giữ trong ví khi gửi, trừ khi người nhận chấp nhận — D6; tặng miễn phí phí 0) | 2 |
| Vào cổng | [WF-GEN-019](../07-workflows/wf19-checkin.md) | SCR-TKT-014 → SCR-TKT-002 (QR) | 2 |
| Nhận offer phục hồi | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md), [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | Thông báo → SCR-RCV-008 → chấp nhận (vé mới) / từ chối (hoàn tiền) | 4 |
| Bán lại | Luồng module MOD-10 | SCR-TKT-002 → SCR-RSL-003 → SCR-RSL-004; người mua SCR-RSL-016 → SCR-RSL-002 → SCR-RSL-005 → SCR-RSL-006 | 4 |
| Khiếu nại, truy vết | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | SCR-TKT-020 → SCR-TKT-021 (khách không thấy timeline nội bộ) | 2 (truy vết nội bộ Phase 5) |

Luồng mua vé khi mở bán (Phase 2):

```mermaid
sequenceDiagram
    participant K as Khách
    participant E as SCR-EVT-002
    participant W as SCR-WRM-001/002
    participant S as SCR-BKG-001
    participant C as SCR-BKG-002
    participant P as SCR-PAY-002
    K->>E: Mở sự kiện, bấm "Mua vé"
    E->>W: Phòng chờ bật → xếp hàng
    W-->>K: queue.position_updated (vị trí, ETA dạng khoảng)
    W->>S: queue.admitted → nhận lượt → chọn ghế
    K->>S: Chọn tối đa 6 ghế, bấm "Giữ ghế"
    S-->>K: Đã giữ, countdown 05:00 (SCR-BKG-005)
    S->>C: Tiếp tục → giỏ, người tham dự, voucher
    C->>P: Xác nhận → thanh toán mô phỏng (đơn 0 đồng bỏ qua bước này — D7)
    P-->>K: Thành công → SCR-BKG-003 "Đang phát hành vé…" → SCR-TKT-002
```

Nhánh lỗi bắt buộc thiết kế: ghế bị người khác giữ (409, giữ phần còn lại); hold hết hạn (giữ selection); admission token hết hạn (xếp hàng lại); thanh toán thất bại khi còn TTL (hold về `ACTIVE`, cho thử lại); thanh toán đến sau khi hết hold (WF-GEN-014).

## 6. Hộp phê duyệt

Customer Portal **không có** hộp phê duyệt: khách không duyệt yêu cầu nào. Các yêu cầu khách tạo mà cần người khác duyệt (hoàn tiền ngoài chính sách, khiếu nại hạn chế mua) hiển thị **trạng thái** ngay trên màn hình của khách (SCR-PAY-019, SCR-FAE-015) kèm thông báo khi có quyết định; khách không thấy tên người duyệt hay ghi chú nội bộ.

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông + dropdown 5 mục mới nhất | SCR-OPS-012 (`NotificationBell`) | Có trên mọi trang khi đã đăng nhập; WS `notification.created` |
| Trang thông báo | SCR-OPS-012 `/me/notifications` | Lọc theo loại (Mở bán, Hàng chờ, Giữ ghế, Thanh toán, Vé, Thay đổi sự kiện, Hoàn tiền, Chuyển nhượng, Tài khoản, Hệ thống); click → deep link ([navigation.md §7](navigation.md#7-deep-link)) |
| Cài đặt kênh | SCR-ACC-019 | In-app của loại bắt buộc luôn bật |
| Hỗ trợ / khiếu nại | SCR-TKT-019..021 | Hội thoại `SupportThread` không có ghi chú nội bộ; đánh giá 1–5 sao khi `RESOLVED`; mở lại trong 7 ngày |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước Customer Portal |
|---|---|
| Loading | Skeleton đúng hình; sơ đồ ghế: skeleton + "Đang tải trạng thái ghế…"; thanh toán: spinner + "Đang xử lý thanh toán, vui lòng không đóng trang" |
| Empty | Kèm CTA cụ thể: "Bạn chưa có vé nào cho sự kiện sắp tới" → Khám phá sự kiện; "Suất diễn đã bán hết" → gợi ý suất khác / chợ bán lại (Phase 4); "Bạn chưa có yêu cầu hỗ trợ nào" |
| Error | Tiếng Việt, nêu việc tiếp theo; **không** hiển thị mã `code` kỹ thuật; 429/503 tự thử lại có đếm ngược (`RetryCountdown`) |
| Hết vé tạm thời | "Tạm hết vé. Vé có thể được trả lại" — cho chọn chờ tiếp hay rời |
| Permission | Guest bấm hành động cần đăng nhập → SCR-ACC-002 với `returnUrl`, giữ lựa chọn (sessionStorage); tài nguyên của người khác → 404 (không lộ tồn tại) |
| Trạng thái ghế | Chỉ 4 nhóm (Còn trống / Đang được giữ / Đã bán / Không mở bán — [design-system §2.2.2](design-system.md#222-chế-độ-khách--4-nhóm-quyết-định-d15)); không nêu lý do khóa |
| Tính năng chưa mở theo phase | Ẩn điểm vào (ví dụ nút "Bán lại" trước Phase 4); deep link cũ → `FeatureUnavailableState` |

## 9. Chuyển đổi giữa các portal

Mọi tài khoản đã xác thực email là `CUSTOMER`, nên Customer Portal luôn có trong `PortalSwitcher`. Nhân sự (Organizer, Staff, Operator…) mua vé ở đây với dữ liệu Own như khách thường; hold đang mở vẫn hiển thị countdown khi chuyển sang portal nội bộ và ngược lại. Trang đăng nhập `/login` dùng chung: sau đăng nhập chuyển về `returnUrl` của portal gốc hoặc theo [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc).

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-01 | Đã chuẩn hóa eventSlug tại [navigation](navigation.md) |
| UI-OD-03 | Gia hạn hold cho khách có nhu cầu tiếp cận ([design-principles.md](design-principles.md#5-quyết-định-mở)) |
| UI-OD-11 | Một panel, SSA cung cấp thứ tự, REC bổ sung lý do theo candidateId khi khả dụng. Nếu REC lỗi, giữ kết quả SSA và cho phép chọn thủ công |
| UI-OD-12 | Có làm ứng dụng di động gốc hay chỉ web responsive/PWA (mindmap chỉ nêu React web) |
| FE-OD-01 | Snapshot ghế (MOD-04) chưa ghép được với tọa độ layout (MOD-03) — chặn trang chọn ghế SCR-BKG-001 tới khi chốt ([websocket-events WS-10](../10-api/websocket-events.md#5-điểm-chưa-thống-nhất), [frontend-architecture §10](frontend-architecture.md#10-quyết-định-mở)) |
| UI-OD-30 | Nhóm hiển thị của `RECOVERY_HOLD` cho khách: "Không mở bán" — **đã xử lý (vòng 2)** ([design-system §7](design-system.md#7-quyết-định-mở)) |

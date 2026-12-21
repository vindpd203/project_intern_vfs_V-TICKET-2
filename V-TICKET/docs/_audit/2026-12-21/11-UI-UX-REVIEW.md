# 11. Giao diện và hành trình sử dụng

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](12-SECURITY-QUALITY-OPERATIONS.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

Có [sitemap](../../12-ui-ux/sitemap.md), [nguyên tắc](../../12-ui-ux/design-principles.md), [design system](../../12-ui-ux/design-system.md) và [prototype](../../12-ui-ux/prototype.html). Catalog L12–15 có 321 mã, 314 hiệu lực, 7 Deprecated, gồm cả thành phần nhúng. Các vai trò là ý định UI, cần backend kiểm scope độc lập. [Frontend hiện tại](../../../Frontend/src/App.tsx) là khung. Mẫu HTML dùng chung một đơn và cho đổi góc nhìn để review, không phải bằng chứng phân quyền.

## Thử trên giấy

| Điểm chạm | Quan sát và phép thử cần làm |
|---|---|
| Vào từ danh sách | Deep link bằng slug, reload, quay lại khi sự kiện bị hoãn. Không để route khác nhau tạo hai trang cùng sự kiện. |
| Sơ đồ | Mẫu 4 × 6 có khóa và chọn. Đích MAP/BKG có pan, zoom, điều hướng phím và chọn không cần Canvas. Đo pinch 360px, focus sau thay đổi, phân biệt bán/giữ/khóa bằng chữ và biểu tượng, đọc giá từng hạng. |
| Tư vấn | Phân biệt khối liền và chia nhóm, hiển thị đánh đổi vị trí/giá. Thử hai panel tranh vị trí và thông báo ghế vừa mất trước hold. |
| Checkout | SCR-BKG-002 chứa đồng hồ. Thử reload lấy expiresAt từ server, phí/voucher, lệch giờ, lỗi validate, đóng xác nhận, nút disabled khi gửi, hết hạn và mất ghế. Không dựa vào bộ đếm cục bộ của mẫu. |
| Sau thanh toán | Khi chưa rõ trạng thái, vào SCR-BKG-003, không gửi lệnh thanh toán mới. Phân biệt đã trả/chờ vé với thất bại. Kiểm tra thông báo, tiền hoàn từng phần, trạng thái hỗ trợ và vào lại từ lịch sử. |
| Tại cổng | SCR-TKT-005 cần kết quả theo từng vé, trạng thái timeout không tự cho qua. Thử quét hai vé của cùng đơn, trùng vé và retry khi rớt mạng. Biến used của mẫu đại diện cả đơn nên không chứng minh đúng INV-006 từng vé. |
| Trợ năng | Test bàn phím, tên truy cập, focus sau cập nhật, thông báo đếm ngược không đọc mỗi giây. Đo AA thủ công và bằng công cụ, hiện chưa có biên bản. |

Các kiểm tra này là đề xuất kiểm chứng trước nghiệm thu, không suy ra trang bị thiếu vì prototype rút gọn. Ba màn hình hiệu lực chưa có FEAT trực tiếp trong RTM là SCR-ACC-032, SCR-FRG-006, SCR-MAP-011. Kiểm đường vào từ menu, quyền từ chối, màn hình rỗng và thoát về trang trước ở ba vị trí này trước khi chốt router.

<a id="vt-audit-111"></a>

### VT-AUDIT-111 — Định danh sự kiện không ổn định trên cùng đường dẫn

- Severity: P1
- Category: Điều hướng
- Status: OPEN
- Affected Modules: EVT, MAP, BKG, WRM, SSA, REC
- Source Files: [screen-inventory.md L501](../../12-ui-ux/screen-inventory.md#L501) · [ui-ux.md L10](../../06-modules/04-booking-engine/ui-ux.md#L10) · [screen-inventory.md L495](../../12-ui-ux/screen-inventory.md#L495)
- Evidence: Cùng segment xuất hiện :slug, :eventSlug và :eventId. UI-OD-01 còn mở. Hai panel gợi ý cùng vị trí thuộc UI-OD-11.
- Current Behavior: Router nhận slug hoặc ID tùy trang
- Expected Behavior: Một quy tắc giải định danh trước khi gọi API, một panel chính ở từng phase
- Root Cause: Nhiều module ghi route độc lập.
- Business Impact: Người mua có thể mất hành trình khi tải lại.
- Technical Impact: Không xác định cache key và deep link chuẩn.
- Failure Scenario: Dùng URL chứa slug để gọi adapter cần UUID sau khi chờ.
- Recommended Solution: Thống nhất route công khai, resolve sang ID ổn định, giữ performanceId và kiểm thuộc sự kiện.
- Alternative Solution: Dùng UUID xuyên suốt nếu PO chọn.
- Trade-offs: Slug dễ đọc nhưng cần resolve, UUID đơn giản nhưng kém thân thiện.
- Estimated Effort: M
- Dependencies: EVT, chủ portal
- Acceptance Criteria: Cùng URL hoạt động khi đi từ tìm kiếm, phòng chờ, reload. Sai cặp event và performance bị từ chối.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Router nhận slug hoặc ID tùy trang” → Sau “Một quy tắc giải định danh trước khi gọi API, một panel chính ở từng phase” (đề xuất).

## Màn hình, tính năng và vai trò

[Chú giải mã vai trò](../../12-ui-ux/screen-inventory.md#L78). Liên kết đảo từ RTM §4. UNKNOWN không kết luận thiếu quyền.

| Mã | Màn hình | Route | Portal | Vai trò | Feature | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| [SCR-ACC-001](../../12-ui-ux/screen-inventory.md#L87) | Đăng ký | `/register` | Customer | GU | FEAT-ACC-001 | ⬜ Planned |
| [SCR-ACC-002](../../12-ui-ux/screen-inventory.md#L88) | Đăng nhập email/SĐT + mật khẩu, SĐT + OTP, Google | `/login` | Customer | GU | FEAT-ACC-002, FEAT-ACC-007, FEAT-ACC-008, FEAT-ACC-017, FEAT-ACC-018, FEAT-ACC-023 | ⬜ Planned |
| [SCR-ACC-003](../../12-ui-ux/screen-inventory.md#L89) | Kết quả xác thực, gửi lại | `/verify-email` | Customer | GU | FEAT-ACC-004 | ⬜ Planned |
| [SCR-ACC-004](../../12-ui-ux/screen-inventory.md#L90) | Yêu cầu link đặt lại | `/forgot-password` | Customer | GU | FEAT-ACC-005 | ⬜ Planned |
| [SCR-ACC-005](../../12-ui-ux/screen-inventory.md#L91) | Đặt mật khẩu mới | `/reset-password` | Customer | GU | FEAT-ACC-006 | ⬜ Planned |
| [SCR-ACC-006](../../12-ui-ux/screen-inventory.md#L92) | Hồ sơ, ảnh đại diện, thông tin liên hệ | `/me/profile` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-011, FEAT-ACC-018 | ⬜ Planned |
| [SCR-ACC-007](../../12-ui-ux/screen-inventory.md#L93) | Đổi mật khẩu, 2FA, recovery codes | `/me/security` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-006, FEAT-ACC-008 | ⬜ Planned |
| [SCR-ACC-008](../../12-ui-ux/screen-inventory.md#L94) | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | `/me/sessions` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-003, FEAT-ACC-009, FEAT-ACC-010, FEAT-ACC-022, FEAT-ACC-023 | ⬜ Planned |
| [SCR-ACC-009](../../12-ui-ux/screen-inventory.md#L95) | Lịch sử hoạt động | `/me/activity` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-016 | ⬜ Planned |
| [SCR-ACC-010](../../12-ui-ux/screen-inventory.md#L96) | Đăng ký tổ chức | `/organizer/organization/new` | Organizer | CU | FEAT-ACC-012 | ⬜ Planned |
| [SCR-ACC-011](../../12-ui-ux/screen-inventory.md#L97) | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | `/organizer/organization` | Organizer | OR, VM, AC, AN | FEAT-ACC-012, FEAT-ACC-024 | ⬜ Planned |
| [SCR-ACC-012](../../12-ui-ux/screen-inventory.md#L98) | Thành viên & trạng thái hoạt động, lời mời, role & scope | `/organizer/members` | Organizer | OR, VM, AC, AN | FEAT-ACC-013, FEAT-ACC-014, FEAT-ACC-026 | ⬜ Planned |
| [SCR-ACC-013](../../12-ui-ux/screen-inventory.md#L99) | Chấp nhận/từ chối lời mời | `/invitations/:token` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-013 | ⬜ Planned |
| [SCR-ACC-014](../../12-ui-ux/screen-inventory.md#L100) | Danh sách, tìm kiếm & lọc người dùng (PII che) | `/admin/users` | Admin | OP, AD, SA | FEAT-ACC-015 | ⬜ Planned |
| [SCR-ACC-015](../../12-ui-ux/screen-inventory.md#L101) | Chi tiết, khóa/mở khóa, buộc reset, lịch sử hoạt động, lịch sử… | `/admin/users/:id` | Admin | AD, SA | FEAT-ACC-015, FEAT-ACC-016, FEAT-ACC-022, FEAT-ACC-027 | ⬜ Planned |
| [SCR-ACC-016](../../12-ui-ux/screen-inventory.md#L102) | Danh sách tổ chức, đình chỉ/mở lại | `/admin/organizations` | Admin | AD, SA | FEAT-ACC-012 | ⬜ Planned |
| [SCR-ACC-017](../../12-ui-ux/screen-inventory.md#L103) | Role nền tảng, tạo yêu cầu SOD-04 | `/admin/roles` | Admin | SA | FEAT-ACC-014, FEAT-ACC-025 | ⬜ Planned |
| [SCR-ACC-018](../../12-ui-ux/screen-inventory.md#L104) | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | `/me/preferences` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-019 | ⬜ Planned |
| [SCR-ACC-019](../../12-ui-ux/screen-inventory.md#L105) | Tùy chọn thông báo (loại × kênh) | `/me/notification-settings` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-020 | ⬜ Planned |
| [SCR-ACC-020](../../12-ui-ux/screen-inventory.md#L106) | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | `/me/account/close` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-ACC-018, FEAT-ACC-021 | ⬜ Planned |
| [SCR-ACC-021](../../12-ui-ux/screen-inventory.md#L107) | Mở lại tài khoản đã tự khóa | `/account/reactivate` | Customer | GU | FEAT-ACC-021 | ⬜ Planned |
| [SCR-ACC-022](../../12-ui-ux/screen-inventory.md#L108) | Xử lý callback Google, liên kết tài khoản | `/auth/callback/google` | Customer | GU | FEAT-ACC-017 | ⬜ Planned |
| [SCR-ACC-023](../../12-ui-ux/screen-inventory.md#L109) | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | `/organizer/ownership-transfers/:id` | Organizer | OR | FEAT-ACC-024 | ⬜ Planned |
| [SCR-ACC-024](../../12-ui-ux/screen-inventory.md#L110) | Danh mục role & permission, yêu cầu thay đổi ánh xạ, giới hạn… | `/admin/roles/catalog` | Admin | AD, SA | FEAT-ACC-025 | ⬜ Planned |
| [SCR-ACC-025](../../12-ui-ux/screen-inventory.md#L111) | Lịch sử thay đổi quyền toàn nền tảng | `/admin/permission-history` | Admin | AD, SA | FEAT-ACC-026 | ⬜ Planned |
| [SCR-ACC-026](../../12-ui-ux/screen-inventory.md#L112) | Hàng chờ và xử lý tài khoản vi phạm | `/admin/violations` | Admin | OP, AD, SA | FEAT-ACC-027 | ⬜ Planned |
| [SCR-ACC-027](../../12-ui-ux/screen-inventory.md#L113) | Hộp phê duyệt | `/admin/approvals` | Admin | AD, SA | FEAT-ACC-029 | ⬜ Planned |
| [SCR-ACC-028](../../12-ui-ux/screen-inventory.md#L114) | Hộp phê duyệt tài chính | `/finance/approvals` | Finance | AC | FEAT-ACC-029 | ⬜ Planned |
| [SCR-ACC-029](../../12-ui-ux/screen-inventory.md#L115) | Hộp phê duyệt của tổ chức | `/organizer/approvals` | Organizer | OR, VM | FEAT-ACC-029 | ⬜ Planned |
| [SCR-ACC-030](../../12-ui-ux/screen-inventory.md#L116) | Hộp phê duyệt vận hành | `/ops/approvals` | Ops | OP | FEAT-ACC-029 | ⬜ Planned |
| [SCR-ACC-031](../../12-ui-ux/screen-inventory.md#L117) | Cấu hình chính sách phê duyệt theo loại | `/admin/approval-policies` | Admin | AD, SA | FEAT-ACC-028 | ⬜ Planned |
| [SCR-ACC-032](../../12-ui-ux/screen-inventory.md#L118) | Nhật ký hoạt động người dùng (bộ lọc trên `audit_logs`) | `/admin/user-activity` | Admin | AD, SA | UNKNOWN | ⬜ Planned |
| [SCR-EVT-001](../../12-ui-ux/screen-inventory.md#L119) | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | `/events` | Customer | Công khai (mọi role) | FEAT-EVT-012, FEAT-EVT-018 | ⬜ Planned |
| [SCR-EVT-002](../../12-ui-ux/screen-inventory.md#L120) | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán,… | `/events/:slug` | Customer | Công khai (mọi role) | FEAT-EVT-009, FEAT-EVT-012, FEAT-EVT-019, FEAT-EVT-020, FEAT-EVT-023, FEAT-EVT-024, FEAT-EVT-028, FEAT-EVT-030 | ⬜ Planned |
| [SCR-EVT-003](../../12-ui-ux/screen-inventory.md#L121) | Danh sách sự kiện của tổ chức | `/organizer/events` | Organizer | OR, VM, AC, AN | FEAT-EVT-001, FEAT-EVT-003 | ⬜ Planned |
| [SCR-EVT-004](../../12-ui-ux/screen-inventory.md#L122) | Trình tạo/sửa sự kiện | `/organizer/events/:id` | Organizer | OR, VM, AC, AN | FEAT-EVT-001, FEAT-EVT-002, FEAT-EVT-011, FEAT-EVT-012, FEAT-EVT-022 | ⬜ Planned |
| [SCR-EVT-005](../../12-ui-ux/screen-inventory.md#L123) | Quản lý suất diễn, lịch venue | `/organizer/events/:id/performances` | Organizer | OR | FEAT-EVT-005, FEAT-EVT-026 | ⬜ Planned |
| [SCR-EVT-006](../../12-ui-ux/screen-inventory.md#L124) | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | `/organizer/events/:id/tiers` | Organizer | OR, VM | FEAT-EVT-006, FEAT-EVT-007, FEAT-EVT-028, FEAT-EVT-030 | ⬜ Planned |
| [SCR-EVT-007](../../12-ui-ux/screen-inventory.md#L125) | Chính sách bán & hoàn tiền, lịch sử phiên bản | `/organizer/events/:id/policies` | Organizer | OR, VM, AC, AN | FEAT-EVT-008, FEAT-EVT-009, FEAT-EVT-024 | ⬜ Planned |
| [SCR-EVT-008](../../12-ui-ux/screen-inventory.md#L126) | Đợt mở bán, điều khiển mở/tạm dừng/đóng | `/organizer/events/:id/sales-phases` | Organizer | OR | FEAT-EVT-010, FEAT-EVT-031 | ⬜ Planned |
| [SCR-EVT-009](../../12-ui-ux/screen-inventory.md#L127) | Danh sách & form địa điểm | `/organizer/venues` | Organizer | OR, VM | FEAT-EVT-004 | ⬜ Planned |
| [SCR-EVT-010](../../12-ui-ux/screen-inventory.md#L128) | — | `/admin/events/review` | Admin | — | FEAT-EVT-011 | ⚠️ Deprecated (ADR-014) |
| [SCR-EVT-011](../../12-ui-ux/screen-inventory.md#L129) | Xem chi tiết sự kiện chờ duyệt (subject detail) | `/admin/events/:id/review` | Admin | AD, SA | FEAT-EVT-011 | ⬜ Planned |
| [SCR-EVT-012](../../12-ui-ux/screen-inventory.md#L130) | Hoãn, dời lịch, hủy, kết thúc thủ công | `/organizer/events/:id/lifecycle` | Organizer | OR | FEAT-EVT-013, FEAT-EVT-014, FEAT-EVT-015, FEAT-EVT-027 | ⬜ Planned |
| [SCR-EVT-013](../../12-ui-ux/screen-inventory.md#L131) | Báo cáo sự kiện | `/organizer/events/:id/report` | Organizer | OR, VM, AC, AN | FEAT-EVT-016 | ⬜ Planned |
| [SCR-EVT-014](../../12-ui-ux/screen-inventory.md#L132) | Giám sát suất đang bán, tạm dừng khẩn cấp | `/ops/performances` | Ops | OP, AD | FEAT-EVT-010, FEAT-EVT-016 | ⬜ Planned |
| [SCR-EVT-015](../../12-ui-ux/screen-inventory.md#L133) | Chi tiết yêu cầu hủy (subject detail) | `/admin/events/cancellations` | Admin | AD, SA | FEAT-EVT-014 | ⬜ Planned |
| [SCR-EVT-016](../../12-ui-ux/screen-inventory.md#L134) | Trang chủ | `/` | Customer | Công khai (mọi role) | FEAT-EVT-017 | ⬜ Planned |
| [SCR-EVT-017](../../12-ui-ux/screen-inventory.md#L135) | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | `/me/events` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-EVT-019, FEAT-EVT-020 | ⬜ Planned |
| [SCR-EVT-018](../../12-ui-ux/screen-inventory.md#L136) | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | `/organizer/events/:id/content` | Organizer | OR, VM, AC, AN | FEAT-EVT-021, FEAT-EVT-023 | ⬜ Planned |
| [SCR-EVT-019](../../12-ui-ux/screen-inventory.md#L137) | Danh mục sự kiện và sự kiện nổi bật trang chủ | `/admin/catalog` | Admin | AD, SA | FEAT-EVT-017, FEAT-EVT-022 | ⬜ Planned |
| [SCR-EVT-020](../../12-ui-ux/screen-inventory.md#L138) | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | `/organizer/venues/:id` | Organizer | OR, VM | FEAT-EVT-025 | ⬜ Planned |
| [SCR-EVT-021](../../12-ui-ux/screen-inventory.md#L139) | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | `/organizer/venues/:id/schedule` | Organizer | OR, VM | FEAT-EVT-026 | ⬜ Planned |
| [SCR-EVT-022](../../12-ui-ux/screen-inventory.md#L140) | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | `/organizer/events/:id/performances/:performanceId/impact` | Organizer | OR, AC, AN | FEAT-EVT-027 | ⬜ Planned |
| [SCR-EVT-023](../../12-ui-ux/screen-inventory.md#L141) | Kho vé mời theo suất, phát hành, thu hồi | `/organizer/events/:id/invitations` | Organizer | OR | FEAT-EVT-029 | ⬜ Planned |
| [SCR-EVT-024](../../12-ui-ux/screen-inventory.md#L142) | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | `/organizer/events/:id/promotions` | Organizer | OR, AC, AN | FEAT-EVT-032, FEAT-EVT-033, FEAT-EVT-034, FEAT-EVT-035 | ⬜ Planned |
| [SCR-EVT-025](../../12-ui-ux/screen-inventory.md#L143) | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher,… | `/organizer/events/:id/promotions/:promotionId` | Organizer | OR, AC, AN | FEAT-EVT-032, FEAT-EVT-035 | ⬜ Planned |
| [SCR-EVT-026](../../12-ui-ux/screen-inventory.md#L144) | Chi tiết khuyến mãi chờ phê duyệt ngân sách (subject detail) | `/finance/promotions/:promotionId/review` | Finance | AC | FEAT-EVT-032 | ⬜ Planned |
| [SCR-MAP-001](../../12-ui-ux/screen-inventory.md#L145) | Danh sách sơ đồ của địa điểm | `/organizer/studio/venues/:venueId/seat-maps`<br>`/ops/seat-maps` | Organizer · Ops | OR, VM, OP, AD | FEAT-MAP-026 | ⬜ Planned |
| [SCR-MAP-002](../../12-ui-ux/screen-inventory.md#L146) | Seat Map Editor | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Organizer | OR, VM, ST, OP, AN, AD, SA | FEAT-MAP-001, FEAT-MAP-002, FEAT-MAP-003, FEAT-MAP-004, FEAT-MAP-005, FEAT-MAP-006, FEAT-MAP-007, FEAT-MAP-008, FEAT-MAP-009, FEAT-MAP-010, FEAT-MAP-011, FEAT-MAP-012, FEAT-MAP-013, FEAT-MAP-014, FEAT-MAP-015, FEAT-MAP-016, FEAT-MAP-017, FEAT-MAP-026, FEAT-MAP-027, FEAT-MAP-028, FEAT-MAP-029, FEAT-MAP-030, FEAT-MAP-032 | ⬜ Planned |
| [SCR-MAP-003](../../12-ui-ux/screen-inventory.md#L147) | Hộp thoại sinh hàng ghế | nhúng | Organizer (nhúng) | OR, VM | FEAT-MAP-003, FEAT-MAP-004, FEAT-MAP-005, FEAT-MAP-006 | ⬜ Planned |
| [SCR-MAP-004](../../12-ui-ux/screen-inventory.md#L148) | Panel kiểm tra & publish | nhúng | Organizer (nhúng) | OR, VM | FEAT-MAP-010, FEAT-MAP-018, FEAT-MAP-023, FEAT-MAP-033 | ⬜ Planned |
| [SCR-MAP-005](../../12-ui-ux/screen-inventory.md#L149) | Lịch sử phiên bản & so sánh | `/organizer/studio/seat-maps/:seatMapId/versions`<br>`/ops/seat-maps/:seatMapId/versions` | Organizer · Ops | OR, VM, OP, AD | FEAT-MAP-019, FEAT-MAP-034 | ⬜ Planned |
| [SCR-MAP-006](../../12-ui-ux/screen-inventory.md#L150) | Import/Export | `/organizer/studio/seat-maps/:seatMapId/import` | Organizer | OR, VM | FEAT-MAP-020 | ⬜ Planned |
| [SCR-MAP-007](../../12-ui-ux/screen-inventory.md#L151) | Preview | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/staff/performances/:performanceId/seat-map` | Organizer · Ops · Staff | OR, VM, ST, OP | FEAT-MAP-013, FEAT-MAP-021 | ⬜ Planned |
| [SCR-MAP-008](../../12-ui-ux/screen-inventory.md#L152) | Heatmap & dashboard sơ đồ ghế | `/organizer/performances/:performanceId/heatmap`<br>`/ops/performances/:performanceId/heatmap` | Organizer · Ops | OR, OP, AN, AD | FEAT-MAP-013, FEAT-MAP-022 | ⬜ Planned |
| [SCR-MAP-009](../../12-ui-ux/screen-inventory.md#L153) | Seat Map Viewer / Customer Seat Viewer | nhúng | Customer (nhúng) | Công khai (mọi role) | FEAT-MAP-011, FEAT-MAP-013, FEAT-MAP-021, FEAT-MAP-024, FEAT-MAP-036, FEAT-MAP-037, FEAT-MAP-038, FEAT-MAP-039 | ⬜ Planned |
| [SCR-MAP-010](../../12-ui-ux/screen-inventory.md#L154) | Đánh giá tác động đổi bố cục | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Organizer · Ops | OR, VM, OP | FEAT-MAP-025 | ⬜ Planned |
| [SCR-MAP-011](../../12-ui-ux/screen-inventory.md#L155) | Cấu hình chính sách sơ đồ | `/admin/settings/seat-maps` | Admin | SA | UNKNOWN | ⬜ Planned |
| [SCR-MAP-012](../../12-ui-ux/screen-inventory.md#L156) | Tạo sơ đồ (trống / từ mẫu / nhân bản) | `/organizer/studio/venues/:venueId/seat-maps/new` | Organizer | OR, VM | FEAT-MAP-026 | ⬜ Planned |
| [SCR-MAP-013](../../12-ui-ux/screen-inventory.md#L157) | Panel layer & đối tượng | nhúng | Organizer (nhúng) | OR, VM | FEAT-MAP-029, FEAT-MAP-030 | ⬜ Planned |
| [SCR-MAP-014](../../12-ui-ux/screen-inventory.md#L158) | Panel cấu hình ghế | nhúng | Organizer (nhúng) | OR, VM | FEAT-MAP-031, FEAT-MAP-032 | ⬜ Planned |
| [SCR-MAP-015](../../12-ui-ux/screen-inventory.md#L159) | Lịch sử chỉnh sửa | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/history` | Organizer · Ops | OR, VM, OP, AD | FEAT-MAP-035 | ⬜ Planned |
| [SCR-MAP-016](../../12-ui-ux/screen-inventory.md#L160) | Yêu cầu thay đổi sơ đồ đã mở bán | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`<br>`/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Organizer · Ops | OR, VM, OP | FEAT-MAP-025 | ⬜ Planned |
| [SCR-MAP-017](../../12-ui-ux/screen-inventory.md#L161) | Thanh lọc, tìm ghế và thẻ thông tin ghế | `/events/:eventId/performances/:performanceId/seats` | Customer (nhúng) | GU, CU, ST | FEAT-MAP-036, FEAT-MAP-037, FEAT-MAP-038 | ⬜ Planned |
| [SCR-BKG-001](../../12-ui-ux/screen-inventory.md#L162) | Chọn ghế (ghế có số + khu đứng) | `/events/:eventSlug/performances/:performanceId/seats` | Customer | GU, CU | FEAT-BKG-001, FEAT-BKG-002, FEAT-BKG-003, FEAT-BKG-006, FEAT-BKG-010, FEAT-BKG-011, FEAT-BKG-013, FEAT-BKG-019, FEAT-BKG-021, FEAT-BKG-022, FEAT-BKG-023 | ⬜ Planned |
| [SCR-BKG-002](../../12-ui-ux/screen-inventory.md#L163) | Giỏ hàng & checkout (giỏ → người tham dự → xác nhận) | `/checkout/:holdId` | Customer | CU | FEAT-BKG-003, FEAT-BKG-004, FEAT-BKG-007, FEAT-BKG-008, FEAT-BKG-010, FEAT-BKG-014, FEAT-BKG-022, FEAT-BKG-023, FEAT-BKG-024, FEAT-BKG-025, FEAT-BKG-026 | ⬜ Planned |
| [SCR-BKG-003](../../12-ui-ux/screen-inventory.md#L164) | Chi tiết đơn | `/me/orders/:orderId` | Customer | CU | FEAT-BKG-008, FEAT-BKG-009, FEAT-BKG-014 | ⬜ Planned |
| [SCR-BKG-004](../../12-ui-ux/screen-inventory.md#L165) | Lịch sử mua vé | `/me/orders` | Customer | CU | FEAT-BKG-009, FEAT-BKG-027 | ⬜ Planned |
| [SCR-BKG-005](../../12-ui-ux/screen-inventory.md#L166) | Thanh đếm ngược + modal trạng thái hold | nhúng | Customer (nhúng) | CU | FEAT-BKG-004, FEAT-BKG-005, FEAT-BKG-010, FEAT-BKG-013 | ⬜ Planned |
| [SCR-BKG-006](../../12-ui-ux/screen-inventory.md#L167) | Tồn kho & đơn suất diễn | `/organizer/events/:eventId/performances/:performanceId/inventory` | Organizer | OR, VM, AC | FEAT-BKG-009, FEAT-BKG-018, FEAT-BKG-019, FEAT-BKG-020, FEAT-BKG-027 | ⬜ Planned |
| [SCR-BKG-007](../../12-ui-ux/screen-inventory.md#L168) | Khóa / bảo trì / để dành ghế | `/organizer/events/:eventId/performances/:performanceId/seat-blocks` | Organizer | OR, VM | FEAT-BKG-016, FEAT-BKG-021 | ⬜ Planned |
| [SCR-BKG-008](../../12-ui-ux/screen-inventory.md#L169) | Booking Monitor (vận hành) | `/ops/booking` | Ops | OP, AD, SA | FEAT-BKG-015, FEAT-BKG-016, FEAT-BKG-020, FEAT-BKG-028 | ⬜ Planned |
| [SCR-BKG-009](../../12-ui-ux/screen-inventory.md#L170) | Tìm kiếm đơn hàng | `/ops/orders` | Ops | OP, AD | FEAT-BKG-027 | ⬜ Planned |
| [SCR-BKG-010](../../12-ui-ux/screen-inventory.md#L171) | Đơn hàng bất thường | `/ops/orders/anomalies` | Ops | AC, OP, AD, SA | FEAT-BKG-028 | ⬜ Planned |
| [SCR-BKG-011](../../12-ui-ux/screen-inventory.md#L172) | Phát hành vé mời | `/organizer/events/:eventId/performances/:performanceId/invitations` | Organizer | OR | FEAT-BKG-029 | ⬜ Planned |
| [SCR-WRM-001](../../12-ui-ux/screen-inventory.md#L173) | Phòng chờ | `/events/:eventId/performances/:performanceId/queue` | Customer | GU, CU | FEAT-WRM-001, FEAT-WRM-002, FEAT-WRM-003, FEAT-WRM-004, FEAT-WRM-006, FEAT-WRM-007, FEAT-WRM-008, FEAT-WRM-012, FEAT-WRM-013, FEAT-WRM-014, FEAT-WRM-015, FEAT-WRM-016, FEAT-WRM-017, FEAT-WRM-018 | ⬜ Planned |
| [SCR-WRM-002](../../12-ui-ux/screen-inventory.md#L174) | Đến lượt bạn | `/events/:eventId/performances/:performanceId/queue/admitted` | Customer | GU, CU | FEAT-WRM-005, FEAT-WRM-013 | ⬜ Planned |
| [SCR-WRM-003](../../12-ui-ux/screen-inventory.md#L175) | Cấu hình phòng chờ | `/organizer/events/:eventId/performances/:performanceId/queue` | Organizer | OR, OP | FEAT-WRM-009, FEAT-WRM-011, FEAT-WRM-016, FEAT-WRM-017, FEAT-WRM-018 | ⬜ Planned |
| [SCR-WRM-004](../../12-ui-ux/screen-inventory.md#L176) | Dashboard hàng đợi (vận hành) | `/ops/queues/:roomId` | Ops | OP, AN, AD, SA | FEAT-WRM-004, FEAT-WRM-006, FEAT-WRM-009, FEAT-WRM-010, FEAT-WRM-011, FEAT-WRM-015, FEAT-WRM-018 | ⬜ Planned |
| [SCR-WRM-005](../../12-ui-ux/screen-inventory.md#L177) | Entry và tín hiệu bất thường | `/ops/queues/:roomId/entries` | Ops | OP, AD, SA | FEAT-WRM-002, FEAT-WRM-008, FEAT-WRM-010 | ⬜ Planned |
| [SCR-WRM-006](../../12-ui-ux/screen-inventory.md#L178) | Chính sách hàng đợi nền tảng | `/admin/settings/queue` | Admin | SA | FEAT-WRM-009 | ⬜ Planned |
| [SCR-WRM-007](../../12-ui-ux/screen-inventory.md#L179) | Dashboard hàng đợi của suất diễn (chỉ đọc) | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` | Organizer | OR | FEAT-WRM-010, FEAT-WRM-015 | ⬜ Planned |
| [SCR-SSA-001](../../12-ui-ux/screen-inventory.md#L180) | Panel "Gợi ý chỗ ngồi" | `/events/:eventId/performances/:performanceId/seats` | Customer (nhúng) | CU | FEAT-SSA-001, FEAT-SSA-002, FEAT-SSA-003, FEAT-SSA-009, FEAT-SSA-014, FEAT-SSA-015 | ⬜ Planned |
| [SCR-SSA-002](../../12-ui-ux/screen-inventory.md#L181) | Phương án trên sơ đồ | nhúng | Customer (nhúng) | CU | FEAT-SSA-004, FEAT-SSA-005, FEAT-SSA-006, FEAT-SSA-007, FEAT-SSA-008, FEAT-SSA-009, FEAT-SSA-016, FEAT-SSA-017, FEAT-SSA-018 | ⬜ Planned |
| [SCR-SSA-003](../../12-ui-ux/screen-inventory.md#L182) | So sánh phương án | `/events/:eventId/performances/:performanceId/seats/compare` | Customer | CU | FEAT-SSA-005, FEAT-SSA-006, FEAT-SSA-007, FEAT-SSA-010, FEAT-SSA-018 | ⬜ Planned |
| [SCR-SSA-004](../../12-ui-ux/screen-inventory.md#L183) | Chính sách phân bổ sự kiện | `/organizer/events/:eventId/allocation-policy` | Organizer | OR, VM, OP, AN | FEAT-SSA-008, FEAT-SSA-011, FEAT-SSA-015 | ⬜ Planned |
| [SCR-SSA-005](../../12-ui-ux/screen-inventory.md#L184) | Nhật ký & chỉ số gợi ý | `/organizer/events/:eventId/allocation-insights`<br>`/ops/analytics/allocation` | Organizer · Ops | OR, OP, AN | FEAT-SSA-013 | ⬜ Planned |
| [SCR-SSA-006](../../12-ui-ux/screen-inventory.md#L185) | Điều khiển gợi ý (kill switch) | `/ops/performances/:performanceId/allocation` | Ops | OR, OP | FEAT-SSA-012 | ⬜ Planned |
| [SCR-SSA-007](../../12-ui-ux/screen-inventory.md#L186) | Mặc định nền tảng | `/admin/settings/allocation-policy` | Admin | SA | FEAT-SSA-011 | ⬜ Planned |
| [SCR-SSA-008](../../12-ui-ux/screen-inventory.md#L187) | Dialog "Ghế vừa thay đổi" | nhúng | Customer (nhúng) | CU | FEAT-SSA-017, FEAT-SSA-018 | ⬜ Planned |
| [SCR-PRC-001](../../12-ui-ux/screen-inventory.md#L188) | Bảng giá | `/organizer/events/:eventId/performances/:performanceId/pricing` | Organizer | OR, AC, AN, AD | FEAT-PRC-001, FEAT-PRC-005, FEAT-PRC-009, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-015, FEAT-PRC-016 | ⬜ Planned |
| [SCR-PRC-002](../../12-ui-ux/screen-inventory.md#L189) | Quy tắc giá động | `/organizer/events/:eventId/performances/:performanceId/pricing/rules` | Organizer | OR | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004 | ⬜ Planned |
| [SCR-PRC-003](../../12-ui-ux/screen-inventory.md#L190) | Lịch sử giá (nội bộ) | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | Organizer | OR, AC | FEAT-PRC-002, FEAT-PRC-007 | ⬜ Planned |
| [SCR-PRC-004](../../12-ui-ux/screen-inventory.md#L191) | Danh sách khuyến mãi | `/organizer/events/:eventId/promotions` | Organizer | — | UNKNOWN | ⚠️ Deprecated (ADR-014) |
| [SCR-PRC-005](../../12-ui-ux/screen-inventory.md#L192) | Trình soạn khuyến mãi | `/organizer/events/:eventId/promotions/:promotionId` | Organizer | — | FEAT-PRC-010 | ⚠️ Deprecated (ADR-014) |
| [SCR-PRC-006](../../12-ui-ux/screen-inventory.md#L193) | Chi tiết phê duyệt giá (panel trong hộp duyệt MOD-01) | `/finance/approvals/pricing/:approvalRequestId` | Finance (nhúng) | AC, AD | FEAT-PRC-005, FEAT-PRC-026 | ⬜ Planned |
| [SCR-PRC-007](../../12-ui-ux/screen-inventory.md#L194) | Panel giá và ưu đãi ở checkout | `/checkout/:holdId` | Customer (nhúng) | CU | FEAT-PRC-006, FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-013, FEAT-PRC-014, FEAT-PRC-021 | ⬜ Planned |
| [SCR-PRC-008](../../12-ui-ux/screen-inventory.md#L195) | Bảng giá công khai | `/events/:eventId/performances/:performanceId/prices` | Customer | Công khai (mọi role) | FEAT-PRC-001, FEAT-PRC-003, FEAT-PRC-007, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-015, FEAT-PRC-016 | ⬜ Planned |
| [SCR-PRC-009](../../12-ui-ux/screen-inventory.md#L196) | Voucher của tôi | `/me/vouchers` | Customer | — | UNKNOWN | ⚠️ Deprecated (ADR-014) |
| [SCR-PRC-010](../../12-ui-ux/screen-inventory.md#L197) | Giám sát giá (Operations) | `/ops/pricing` | Ops | OP | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004, FEAT-PRC-017 | ⬜ Planned |
| [SCR-PRC-011](../../12-ui-ux/screen-inventory.md#L198) | Giám sát khuyến mãi (Admin) | `/admin/promotions` | Admin | — | UNKNOWN | ⚠️ Deprecated (ADR-014) |
| [SCR-PRC-012](../../12-ui-ux/screen-inventory.md#L199) | Danh sách chính sách định giá | `/organizer/pricing/policies` | Organizer | OR, AC | FEAT-PRC-017, FEAT-PRC-026 | ⬜ Planned |
| [SCR-PRC-013](../../12-ui-ux/screen-inventory.md#L200) | Trình soạn chính sách định giá | `/organizer/pricing/policies/:policyId` | Organizer | OR | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004, FEAT-PRC-017, FEAT-PRC-018, FEAT-PRC-019, FEAT-PRC-024, FEAT-PRC-026 | ⬜ Planned |
| [SCR-PRC-014](../../12-ui-ux/screen-inventory.md#L201) | Trình tô giá trên sơ đồ ghế | `/organizer/pricing/performances/:performanceId/seat-prices` | Organizer | OR | FEAT-PRC-015, FEAT-PRC-018, FEAT-PRC-019 | ⬜ Planned |
| [SCR-PRC-015](../../12-ui-ux/screen-inventory.md#L202) | Phân tích giá (Organizer) | `/organizer/pricing/analytics` | Organizer | OR, AC | FEAT-PRC-007, FEAT-PRC-022, FEAT-PRC-023, FEAT-PRC-024, FEAT-PRC-025 | ⬜ Planned |
| [SCR-PRC-016](../../12-ui-ux/screen-inventory.md#L203) | Phân tích giá (Operations Center) | `/ops/analytics/pricing` | Ops | OP, AN | FEAT-PRC-007, FEAT-PRC-022, FEAT-PRC-023, FEAT-PRC-024, FEAT-PRC-025 | ⬜ Planned |
| [SCR-PRC-017](../../12-ui-ux/screen-inventory.md#L204) | Giá và doanh thu (Finance) | `/finance/pricing` | Finance | AC | FEAT-PRC-020, FEAT-PRC-023 | ⬜ Planned |
| [SCR-PRC-018](../../12-ui-ux/screen-inventory.md#L205) | Panel "Giá đã chốt" trong chi tiết đơn | `/me/orders/:orderId` | Customer (nhúng) | CU | FEAT-PRC-020 | ⬜ Planned |
| [SCR-PAY-001](../../12-ui-ux/screen-inventory.md#L206) | Ví của tôi | `/me/wallet` | Customer | CU | FEAT-PAY-001, FEAT-PAY-014, FEAT-PAY-015 | ⬜ Planned |
| [SCR-PAY-002](../../12-ui-ux/screen-inventory.md#L207) | Bước thanh toán (checkout) | `/checkout/:orderId/payment` | Customer | CU | FEAT-BKG-026, FEAT-PAY-002, FEAT-PAY-008, FEAT-PAY-016, FEAT-PAY-017 | ⬜ Planned |
| [SCR-PAY-003](../../12-ui-ux/screen-inventory.md#L208) | Lịch sử giao dịch | `/me/transactions` | Customer | CU | FEAT-PAY-009, FEAT-PAY-012, FEAT-PAY-019 | ⬜ Planned |
| [SCR-PAY-004](../../12-ui-ux/screen-inventory.md#L209) | Yêu cầu hoàn tiền | `/me/orders/:orderId/refund` | Customer | CU | FEAT-PAY-005, FEAT-PAY-006, FEAT-PAY-020, FEAT-TKT-017 | ⬜ Planned |
| [SCR-PAY-005](../../12-ui-ux/screen-inventory.md#L210) | Hàng đợi hoàn tiền | `/finance/refunds`<br>alias: `/admin/refunds`, `/organizer/refunds` | Finance · Admin · Organizer | OR, AC, OP, AD | FEAT-PAY-005, FEAT-PAY-006, FEAT-PAY-012 | ⬜ Planned |
| [SCR-PAY-006](../../12-ui-ux/screen-inventory.md#L211) | Chi tiết & duyệt hoàn tiền | `/finance/refunds/:refundId` | Finance | OR, AC, OP, AD | FEAT-PAY-005, FEAT-PAY-006 | ⬜ Planned |
| [SCR-PAY-007](../../12-ui-ux/screen-inventory.md#L212) | Batch hoàn tiền | `/finance/refund-batches`<br>alias: `/ops/refund-batches` | Finance · Ops | AC, OP | FEAT-PAY-007 | ⬜ Planned |
| [SCR-PAY-008](../../12-ui-ux/screen-inventory.md#L213) | Batch hoàn tiền | `/finance/refund-batches/:batchId`<br>alias: `/ops/refund-batches/:batchId` | Finance · Ops | AC, OP | FEAT-PAY-007 | ⬜ Planned |
| [SCR-PAY-009](../../12-ui-ux/screen-inventory.md#L214) | Sổ cái | `/finance/ledger` | Finance | AC | FEAT-PAY-010, FEAT-PAY-022, FEAT-PAY-025 | ⬜ Planned |
| [SCR-PAY-010](../../12-ui-ux/screen-inventory.md#L215) | Đối soát | `/finance/reconciliation`<br>alias: `/ops/reconciliation` | Finance · Ops | AC, OP | FEAT-PAY-011 | ⬜ Planned |
| [SCR-PAY-011](../../12-ui-ux/screen-inventory.md#L216) | Đối soát | `/finance/reconciliation/:runId` | Finance | AC, OP | FEAT-PAY-011, FEAT-PAY-025 | ⬜ Planned |
| [SCR-PAY-012](../../12-ui-ux/screen-inventory.md#L217) | Escrow | `/finance/escrows` | Finance | AC | FEAT-PAY-003, FEAT-PAY-004 | ⬜ Planned |
| [SCR-PAY-013](../../12-ui-ux/screen-inventory.md#L218) | Escrow | `/organizer/finance` | Organizer | OR | FEAT-PAY-003, FEAT-PAY-004, FEAT-PAY-012, FEAT-PAY-023, FEAT-PAY-024 | ⬜ Planned |
| [SCR-PAY-014](../../12-ui-ux/screen-inventory.md#L219) | Chính sách phí | `/admin/fee-policies` | Admin | AD, SA | FEAT-PAY-008 | ⬜ Planned |
| [SCR-PAY-015](../../12-ui-ux/screen-inventory.md#L220) | Phục hồi giao dịch (Ops) | `/ops/payments` | Ops | OP | FEAT-PAY-013, FEAT-PAY-018 | ⬜ Planned |
| [SCR-PAY-016](../../12-ui-ux/screen-inventory.md#L221) | Tra cứu và khóa ví | `/finance/wallets`<br>alias: `/admin/wallets`, `/ops/wallets` | Finance · Admin · Ops | AC, OP, AD | FEAT-PAY-015 | ⬜ Planned |
| [SCR-PAY-017](../../12-ui-ux/screen-inventory.md#L222) | Kết quả / trạng thái thanh toán | `/checkout/:orderId/payment/:paymentId` | Customer | CU | FEAT-PAY-017, FEAT-PAY-018 | ⬜ Planned |
| [SCR-PAY-018](../../12-ui-ux/screen-inventory.md#L223) | Biên nhận | `/me/receipts/:receiptNo` | Customer | CU, OR, AC | FEAT-PAY-019 | ⬜ Planned |
| [SCR-PAY-019](../../12-ui-ux/screen-inventory.md#L224) | Theo dõi hoàn tiền | `/me/refunds/:refundId` | Customer | CU | FEAT-PAY-006, FEAT-PAY-021 | ⬜ Planned |
| [SCR-PAY-020](../../12-ui-ux/screen-inventory.md#L225) | Dashboard hoàn tiền | `/finance/dashboards/refunds`<br>alias: `/ops/refunds/dashboard`, `/organizer/refunds/dashboard` | Finance · Ops · Organizer | OR, AC, OP | FEAT-PAY-021 | ⬜ Planned |
| [SCR-PAY-021](../../12-ui-ux/screen-inventory.md#L226) | Tái dựng số dư | `/finance/ledger/rebuild` | Finance | AC | FEAT-PAY-022 | ⬜ Planned |
| [SCR-PAY-022](../../12-ui-ux/screen-inventory.md#L227) | Doanh thu theo sự kiện | `/finance/revenue`<br>alias: `/ops/analytics/revenue` | Finance · Ops | AC, AN | FEAT-PAY-023, FEAT-PAY-025 | ⬜ Planned |
| [SCR-PAY-023](../../12-ui-ux/screen-inventory.md#L228) | Thanh quyết toán | `/finance/settlements` | Finance | AC | FEAT-PAY-024 | ⬜ Planned |
| [SCR-PAY-024](../../12-ui-ux/screen-inventory.md#L229) | Thanh quyết toán | `/finance/settlements/:settlementId` | Finance | OR, AC | FEAT-PAY-024, FEAT-PAY-025 | ⬜ Planned |
| [SCR-PAY-025](../../12-ui-ux/screen-inventory.md#L230) | Xuất báo cáo | `/finance/exports` | Finance | OR, AC | FEAT-PAY-025 | ⬜ Planned |
| [SCR-PAY-026](../../12-ui-ux/screen-inventory.md#L231) | Chính sách phí hủy của sự kiện | `/organizer/events/:eventId/cancellation-fee` | Organizer | OR | FEAT-PAY-020 | ⬜ Planned |
| [SCR-TKT-001](../../12-ui-ux/screen-inventory.md#L232) | Vé của tôi | `/me/tickets` | Customer | CU | FEAT-TKT-001, FEAT-TKT-004, FEAT-TKT-014, FEAT-TKT-015 | ⬜ Planned |
| [SCR-TKT-002](../../12-ui-ux/screen-inventory.md#L233) | Chi tiết vé + QR (tĩnh ký số Phase 2, động Phase 4) | `/me/tickets/:ticketId` | Customer | CU | FEAT-TKT-001, FEAT-TKT-002, FEAT-TKT-003, FEAT-TKT-009, FEAT-TKT-013, FEAT-TKT-014, FEAT-TKT-016, FEAT-TKT-017 | ⬜ Planned |
| [SCR-TKT-003](../../12-ui-ux/screen-inventory.md#L234) | Chuyển nhượng | `/me/tickets/:ticketId/transfer` | Customer | CU | FEAT-TKT-010 | ⬜ Planned |
| [SCR-TKT-004](../../12-ui-ux/screen-inventory.md#L235) | Chọn ca (Staff) | `/staff` | Staff | ST | FEAT-TKT-006, FEAT-TKT-012 | ⬜ Planned |
| [SCR-TKT-005](../../12-ui-ux/screen-inventory.md#L236) | Quét vé (Staff) | `/staff/scan` | Staff | ST | FEAT-TKT-005, FEAT-TKT-006, FEAT-TKT-007, FEAT-TKT-019, FEAT-TKT-020 | ⬜ Planned |
| [SCR-TKT-006](../../12-ui-ux/screen-inventory.md#L237) | Dashboard check-in | `/organizer/performances/:performanceId/checkin` | Organizer | OR, VM, AN | FEAT-TKT-011 | ⬜ Planned |
| [SCR-TKT-007](../../12-ui-ux/screen-inventory.md#L238) | Dashboard check-in | `/ops/checkin` | Ops | OP, AD | FEAT-TKT-007, FEAT-TKT-011, FEAT-TKT-019, FEAT-TKT-020, FEAT-TKT-021 | ⬜ Planned |
| [SCR-TKT-008](../../12-ui-ux/screen-inventory.md#L239) | Cổng và phân công | `/organizer/performances/:performanceId/gates` | Organizer | OR, VM | FEAT-TKT-012 | ⬜ Planned |
| [SCR-TKT-009](../../12-ui-ux/screen-inventory.md#L240) | Cổng và phân công | `/organizer/performances/:performanceId/staff` | Organizer | OR | FEAT-TKT-012 | ⬜ Planned |
| [SCR-TKT-010](../../12-ui-ux/screen-inventory.md#L241) | Danh sách vé suất diễn (Organizer) | `/organizer/performances/:performanceId/tickets` | Organizer | OR | FEAT-TKT-004, FEAT-TKT-008, FEAT-TKT-021 | ⬜ Planned |
| [SCR-TKT-011](../../12-ui-ux/screen-inventory.md#L242) | Hỗ trợ vé (Ops) | `/ops/tickets/:ticketId` | Ops | OP, AD | FEAT-TKT-004, FEAT-TKT-008, FEAT-TKT-009, FEAT-TKT-021 | ⬜ Planned |
| [SCR-TKT-012](../../12-ui-ux/screen-inventory.md#L243) | Khóa ký QR (Super Admin) | `/admin/ticket-signing-keys` | Admin | SA | FEAT-TKT-002 | ⬜ Planned |
| [SCR-TKT-013](../../12-ui-ux/screen-inventory.md#L244) | Chuyển nhượng đến/đi (Customer) | `/me/tickets/transfers` | Customer | CU | FEAT-TKT-010, FEAT-TKT-015 | ⬜ Planned |
| [SCR-TKT-014](../../12-ui-ux/screen-inventory.md#L245) | Hướng dẫn vào cửa & vị trí ghế (Customer) | `/me/tickets/:ticketId/entry-guide` | Customer | CU | FEAT-TKT-016, FEAT-TKT-020 | ⬜ Planned |
| [SCR-TKT-015](../../12-ui-ux/screen-inventory.md#L246) | Nhập mã vé thủ công (Staff) | `/staff/scan/manual` | Staff | ST | FEAT-TKT-018 | ⬜ Planned |
| [SCR-TKT-016](../../12-ui-ux/screen-inventory.md#L247) | Ngoại lệ check-in (Staff) | `/staff/exceptions` | Staff | ST | FEAT-TKT-019 | ⬜ Planned |
| [SCR-TKT-017](../../12-ui-ux/screen-inventory.md#L248) | Duyệt ngoại lệ check-in (Organizer) | `/organizer/performances/:performanceId/checkin-exceptions` | Organizer | OR | FEAT-TKT-019 | ⬜ Planned |
| [SCR-TKT-018](../../12-ui-ux/screen-inventory.md#L249) | Tải cổng & điều phối (Organizer) | `/organizer/performances/:performanceId/gates/live` | Organizer | OR, VM | FEAT-TKT-011, FEAT-TKT-020, FEAT-TKT-021 | ⬜ Planned |
| [SCR-TKT-019](../../12-ui-ux/screen-inventory.md#L250) | Yêu cầu hỗ trợ của tôi (Customer) | `/me/support` | Customer | CU | FEAT-TKT-022, FEAT-TKT-026 | ⬜ Planned |
| [SCR-TKT-020](../../12-ui-ux/screen-inventory.md#L251) | Tạo yêu cầu / khiếu nại (Customer) | `/me/support/new` | Customer | CU | FEAT-TKT-022, FEAT-TKT-025 | ⬜ Planned |
| [SCR-TKT-021](../../12-ui-ux/screen-inventory.md#L252) | Chi tiết yêu cầu (Customer) | `/me/support/:caseId` | Customer | CU | FEAT-TKT-024, FEAT-TKT-026, FEAT-TKT-027 | ⬜ Planned |
| [SCR-TKT-022](../../12-ui-ux/screen-inventory.md#L253) | Hỗ trợ tại sự kiện (Staff) | `/staff/support` | Staff | ST | FEAT-TKT-022, FEAT-TKT-023, FEAT-TKT-024, FEAT-TKT-026 | ⬜ Planned |
| [SCR-TKT-023](../../12-ui-ux/screen-inventory.md#L254) | Trung tâm hỗ trợ (Operations Center) | `/ops/support` | Ops | OP, AN, AD | FEAT-TKT-023, FEAT-TKT-024, FEAT-TKT-025, FEAT-TKT-026, FEAT-TKT-027 | ⬜ Planned |
| [SCR-TKT-024](../../12-ui-ux/screen-inventory.md#L255) | Khiếu nại thanh toán (Finance) | `/finance/support` | Finance | AC | FEAT-TKT-023, FEAT-TKT-024, FEAT-TKT-025, FEAT-TKT-026 | ⬜ Planned |
| [SCR-RSL-001](../../12-ui-ux/screen-inventory.md#L256) | Marketplace vé bán lại của suất diễn | `/events/:eventId/performances/:performanceId/resale` | Customer | GU, CU | FEAT-RSL-002 | ⬜ Planned |
| [SCR-RSL-002](../../12-ui-ux/screen-inventory.md#L257) | Chi tiết listing | `/resale/listings/:listingId` | Customer | GU, CU | FEAT-RSL-002, FEAT-RSL-006 | ⬜ Planned |
| [SCR-RSL-003](../../12-ui-ux/screen-inventory.md#L258) | Đăng bán vé | `/me/tickets/:ticketId/resell` | Customer | CU | FEAT-RSL-001, FEAT-RSL-004, FEAT-RSL-013 | ⬜ Planned |
| [SCR-RSL-004](../../12-ui-ux/screen-inventory.md#L259) | Listing & bán lại của tôi | `/me/listings` | Customer | CU | FEAT-RSL-001, FEAT-RSL-004, FEAT-RSL-010, FEAT-RSL-014, FEAT-RSL-017 | ⬜ Planned |
| [SCR-RSL-005](../../12-ui-ux/screen-inventory.md#L260) | Thanh toán mua lại | `/checkout/resale/:transactionId` | Customer | CU | FEAT-RSL-006, FEAT-RSL-010 | ⬜ Planned |
| [SCR-RSL-006](../../12-ui-ux/screen-inventory.md#L261) | Chi tiết giao dịch & tranh chấp | `/resale/transactions/:transactionId` | Customer | CU | FEAT-RSL-007, FEAT-RSL-008, FEAT-RSL-009, FEAT-RSL-011, FEAT-RSL-014 | ⬜ Planned |
| [SCR-RSL-007](../../12-ui-ux/screen-inventory.md#L262) | Cấu hình resale & chuyển nhượng sự kiện | `/organizer/events/:eventId/resale` | Organizer | OR | FEAT-RSL-003, FEAT-RSL-015, FEAT-RSL-018 | ⬜ Planned |
| [SCR-RSL-008](../../12-ui-ux/screen-inventory.md#L263) | Chính sách resale & chuyển nhượng nền tảng | `/admin/resale/policy` | Admin | SA | FEAT-RSL-003, FEAT-RSL-015 | ⬜ Planned |
| [SCR-RSL-009](../../12-ui-ux/screen-inventory.md#L264) | Hàng đợi tranh chấp | `/admin/resale/disputes` | Admin | AD | FEAT-RSL-011 | ⬜ Planned |
| [SCR-RSL-010](../../12-ui-ux/screen-inventory.md#L265) | Xử lý tranh chấp | `/admin/resale/disputes/:disputeId` | Admin | AD | FEAT-RSL-011 | ⬜ Planned |
| [SCR-RSL-011](../../12-ui-ux/screen-inventory.md#L266) | Escrow & tranh chấp chờ duyệt | `/finance/resale` | Finance | AC | FEAT-RSL-005, FEAT-RSL-011, FEAT-RSL-018 | ⬜ Planned |
| [SCR-RSL-012](../../12-ui-ux/screen-inventory.md#L267) | Giám sát saga bán lại | `/ops/resale/sagas` | Ops | OP | FEAT-RSL-012 | ⬜ Planned |
| [SCR-RSL-013](../../12-ui-ux/screen-inventory.md#L268) | Hàng đợi hồ sơ rủi ro đầu cơ | `/admin/resale/risk-cases` | Admin | AD, SA | FEAT-RSL-016 | ⬜ Planned |
| [SCR-RSL-014](../../12-ui-ux/screen-inventory.md#L269) | Chi tiết hồ sơ rủi ro & tạm ngừng | `/admin/resale/risk-cases/:caseId` | Admin | AD, SA | FEAT-RSL-016, FEAT-RSL-017 | ⬜ Planned |
| [SCR-RSL-015](../../12-ui-ux/screen-inventory.md#L270) | Dashboard chuyển nhượng nền tảng | `/admin/resale` | Admin | AD, SA | FEAT-RSL-018 | ⬜ Planned |
| [SCR-RSL-016](../../12-ui-ux/screen-inventory.md#L271) | Sàn vé bán lại (toàn sàn) | `/resale` | Customer | GU, CU | FEAT-RSL-002 | ⬜ Planned |
| [SCR-AIM-001](../../12-ui-ux/screen-inventory.md#L272) | Danh mục dataset | `/ops/analytics/ml/datasets` | Ops | AN, AD, SA | FEAT-AIM-001 | ⬜ Planned |
| [SCR-AIM-002](../../12-ui-ux/screen-inventory.md#L273) | Chi tiết dataset | `/ops/analytics/ml/datasets/:datasetId` | Ops | AN | FEAT-AIM-001, FEAT-AIM-002 | ⬜ Planned |
| [SCR-AIM-003](../../12-ui-ux/screen-inventory.md#L274) | Feature specs | `/ops/analytics/ml/feature-specs` | Ops | AN | FEAT-AIM-003 | ⬜ Planned |
| [SCR-AIM-004](../../12-ui-ux/screen-inventory.md#L275) | Mô hình & phiên bản | `/ops/analytics/ml/models/:modelId` | Ops | OP, AN, AD | FEAT-AIM-004, FEAT-AIM-013 | ⬜ Planned |
| [SCR-AIM-005](../../12-ui-ux/screen-inventory.md#L276) | Báo cáo đánh giá (model card) | `/ops/analytics/ml/models/:modelId/versions/:versionId` | Ops | AN, AD | FEAT-AIM-012, FEAT-AIM-022 | ⬜ Planned |
| [SCR-AIM-006](../../12-ui-ux/screen-inventory.md#L277) | Duyệt promotion | `/admin/ml/approvals` | Admin | — | FEAT-AIM-013 | ⚠️ Deprecated (ADR-014) |
| [SCR-AIM-007](../../12-ui-ux/screen-inventory.md#L278) | Dashboard dự báo sự kiện | `/organizer/reports/events/:eventId/forecasts` | Organizer · Finance | OR, AC, AN | FEAT-AIM-005, FEAT-AIM-006, FEAT-AIM-007, FEAT-AIM-014, FEAT-AIM-019, FEAT-AIM-023 | ⬜ Planned |
| [SCR-AIM-008](../../12-ui-ux/screen-inventory.md#L279) | Cảnh báo bất thường & rủi ro | `/ops/anomalies` | Ops | OP, AN, AD | FEAT-AIM-008, FEAT-AIM-020, FEAT-AIM-021 | ⬜ Planned |
| [SCR-AIM-009](../../12-ui-ux/screen-inventory.md#L280) | Phân nhóm khách | `/ops/analytics/segments`<br>`/organizer/reports/segments` | Ops · Organizer | OR, AN | FEAT-AIM-010 | ⬜ Planned |
| [SCR-AIM-010](../../12-ui-ux/screen-inventory.md#L281) | Panel bỏ hàng đợi | `/ops/queue-rooms/:roomId` | Ops (nhúng) | OR, OP | FEAT-AIM-011 | ⬜ Planned |
| [SCR-AIM-011](../../12-ui-ux/screen-inventory.md#L282) | Khối "Gợi ý cho bạn" | `/events` | Customer (nhúng) | GU, CU | FEAT-AIM-009, FEAT-AIM-023 | ⬜ Planned |
| [SCR-AIM-012](../../12-ui-ux/screen-inventory.md#L283) | Chính sách ML & kill switch | `/admin/ml/policy` | Admin | SA | FEAT-AIM-013, FEAT-AIM-020, FEAT-AIM-023 | ⬜ Planned |
| [SCR-AIM-013](../../12-ui-ux/screen-inventory.md#L284) | Trung tâm báo cáo nhà tổ chức | `/organizer/reports` | Organizer | OR, AN | FEAT-AIM-025, FEAT-AIM-026 | ⬜ Planned |
| [SCR-AIM-014](../../12-ui-ux/screen-inventory.md#L285) | Báo cáo sự kiện & sau sự kiện | `/organizer/reports/events/:eventId` | Organizer | OR, VM, AN | FEAT-AIM-025, FEAT-AIM-026 | ⬜ Planned |
| [SCR-AIM-015](../../12-ui-ux/screen-inventory.md#L286) | Báo cáo tài chính | `/finance/reports` | Finance | AC | FEAT-AIM-006, FEAT-AIM-025, FEAT-AIM-026 | ⬜ Planned |
| [SCR-AIM-016](../../12-ui-ux/screen-inventory.md#L287) | Dashboard phân tích tổng quan | `/ops/analytics` | Ops | OP, AN | FEAT-AIM-014, FEAT-AIM-025, FEAT-AIM-026 | ⬜ Planned |
| [SCR-AIM-017](../../12-ui-ux/screen-inventory.md#L288) | Thư viện báo cáo & lịch gửi | `/ops/analytics/reports`<br>`/organizer/reports/library`<br>`/finance/reports/library` | Ops · Organizer · Finance | OR, AC, OP, AN | FEAT-AIM-024, FEAT-AIM-025 | ⬜ Planned |
| [SCR-AIM-018](../../12-ui-ux/screen-inventory.md#L289) | Giám sát mô hình & chế độ dự phòng | `/ops/analytics/ml/monitoring` | Ops | OP, AN, SA | FEAT-AIM-022, FEAT-AIM-023 | ⬜ Planned |
| [SCR-AIM-019](../../12-ui-ux/screen-inventory.md#L290) | Phân tích giá & khuyến mãi | `/organizer/reports/events/:eventId/pricing` | Organizer | OR, AC, AN | FEAT-AIM-017, FEAT-AIM-018, FEAT-AIM-023 | ⬜ Planned |
| [SCR-AIM-020](../../12-ui-ux/screen-inventory.md#L291) | Khối "Sự kiện tương tự" | `/events/:eventSlug` | Customer (nhúng) | GU, CU | FEAT-AIM-009 | ⬜ Planned |
| [SCR-AIM-021](../../12-ui-ux/screen-inventory.md#L292) | Gợi ý khu vực khi chọn ghế | `/events/:eventSlug/performances/:performanceId/seats` | Customer (nhúng) | GU, CU | FEAT-AIM-015, FEAT-AIM-016, FEAT-AIM-023 | ⬜ Planned |
| [SCR-RCV-001](../../12-ui-ux/screen-inventory.md#L293) | Danh sách sự cố | `/ops/incidents` | Ops | OP, AD, SA | FEAT-RCV-001, FEAT-RCV-019, FEAT-RCV-020 | ⬜ Planned |
| [SCR-RCV-002](../../12-ui-ux/screen-inventory.md#L294) | Báo cáo sự cố | `/ops/incidents/new`<br>`/staff/incidents/new`<br>`/organizer/incidents/new` | Ops · Staff · Organizer | OR, VM, ST, OP | FEAT-RCV-001, FEAT-RCV-019, FEAT-RCV-022, FEAT-RCV-023, FEAT-RCV-025 | ⬜ Planned |
| [SCR-RCV-003](../../12-ui-ux/screen-inventory.md#L295) | Chi tiết sự cố & phạm vi ảnh hưởng | `/ops/incidents/:incidentId` | Ops | OR, AC, OP | FEAT-RCV-001, FEAT-RCV-002, FEAT-RCV-003, FEAT-RCV-019, FEAT-RCV-020, FEAT-RCV-021, FEAT-RCV-022, FEAT-RCV-023, FEAT-RCV-024, FEAT-RCV-027 | ⬜ Planned |
| [SCR-RCV-004](../../12-ui-ux/screen-inventory.md#L296) | Lập & so sánh phương án | `/ops/incidents/:incidentId/plans/:planId` | Ops | OP | FEAT-RCV-004, FEAT-RCV-005, FEAT-RCV-006, FEAT-RCV-007, FEAT-RCV-008, FEAT-RCV-009, FEAT-RCV-010, FEAT-RCV-011, FEAT-RCV-015, FEAT-RCV-023, FEAT-RCV-025 | ⬜ Planned |
| [SCR-RCV-005](../../12-ui-ux/screen-inventory.md#L297) | Phê duyệt nghiệp vụ (Organizer) | `/organizer/recovery/plans/:planId` | Organizer | OR | FEAT-RCV-012 | ⬜ Planned |
| [SCR-RCV-006](../../12-ui-ux/screen-inventory.md#L298) | Duyệt tài chính (Accountant) | `/finance/recovery-approvals` | Finance | AC | FEAT-RCV-009, FEAT-RCV-012, FEAT-RCV-026 | ⬜ Planned |
| [SCR-RCV-007](../../12-ui-ux/screen-inventory.md#L299) | Theo dõi thực thi & phản hồi | `/ops/incidents/:incidentId/execution` | Ops | OP | FEAT-RCV-013, FEAT-RCV-015, FEAT-RCV-016, FEAT-RCV-017 | ⬜ Planned |
| [SCR-RCV-008](../../12-ui-ux/screen-inventory.md#L300) | Đề xuất cho khách | `/me/recovery-offers/:offerId` | Customer | CU | FEAT-RCV-006, FEAT-RCV-007, FEAT-RCV-008, FEAT-RCV-014, FEAT-RCV-016, FEAT-RCV-017, FEAT-RCV-025, FEAT-RCV-026, FEAT-RCV-027 | ⬜ Planned |
| [SCR-RCV-009](../../12-ui-ux/screen-inventory.md#L301) | Báo cáo sau sự cố | `/ops/incidents/:incidentId/report` | Ops | OR, AC, OP, AN, AD, SA | FEAT-RCV-018 | ⬜ Planned |
| [SCR-RCV-010](../../12-ui-ux/screen-inventory.md#L302) | Chính sách phục hồi | `/organizer/events/:eventId/recovery-policy`<br>`/admin/settings/recovery-policy` | Organizer · Admin | OR, SA | FEAT-RCV-009 | ⬜ Planned |
| [SCR-RCV-011](../../12-ui-ux/screen-inventory.md#L303) | Dashboard sự cố (Operations Center) | `/ops/incidents/dashboard` | Ops | OP, AN, AD, SA | FEAT-RCV-020 | ⬜ Planned |
| [SCR-RCV-012](../../12-ui-ux/screen-inventory.md#L304) | Sự cố của sự kiện (Organizer Portal) | `/organizer/incidents`<br>`/organizer/incidents/:incidentId` | Organizer | OR, VM | FEAT-RCV-020, FEAT-RCV-024 | ⬜ Planned |
| [SCR-RCV-013](../../12-ui-ux/screen-inventory.md#L305) | Tiến độ hoàn tiền của sự cố | `/ops/incidents/:incidentId/refunds` | Ops | AC, OP | FEAT-RCV-026 | ⬜ Planned |
| [SCR-RCV-014](../../12-ui-ux/screen-inventory.md#L306) | Sai lệch dữ liệu & thanh toán chưa có vé | `/ops/incidents/:incidentId/discrepancies` | Ops | AC, OP | FEAT-RCV-027, FEAT-RCV-028 | ⬜ Planned |
| [SCR-LAB-001](../../12-ui-ux/screen-inventory.md#L307) | Lab Dashboard | `/ops/lab` | Ops | OP, AN, AD, SA | FEAT-LAB-010, FEAT-LAB-011, FEAT-LAB-016 | ⬜ Planned |
| [SCR-LAB-002](../../12-ui-ux/screen-inventory.md#L308) | Scenario Registry & Editor | `/ops/lab/scenarios`<br>`/ops/lab/scenarios/:scenarioId` | Ops | OP, AN, AD, SA | FEAT-LAB-001, FEAT-LAB-013, FEAT-LAB-014 | ⬜ Planned |
| [SCR-LAB-003](../../12-ui-ux/screen-inventory.md#L309) | Dataset Manager | `/ops/lab/datasets` | Ops | OP, AN, SA | FEAT-LAB-002 | ⬜ Planned |
| [SCR-LAB-004](../../12-ui-ux/screen-inventory.md#L310) | Launch Run | `/ops/lab/runs/new` | Ops | OP, AN, SA | FEAT-LAB-003, FEAT-LAB-004, FEAT-LAB-005, FEAT-LAB-006, FEAT-LAB-007, FEAT-LAB-008, FEAT-LAB-009, FEAT-LAB-013, FEAT-LAB-014, FEAT-LAB-015 | ⬜ Planned |
| [SCR-LAB-005](../../12-ui-ux/screen-inventory.md#L311) | Run Monitor (Test Dashboard theo run) | `/ops/lab/runs/:runId` | Ops | OP, AN, AD, SA | FEAT-LAB-003, FEAT-LAB-004, FEAT-LAB-005, FEAT-LAB-006, FEAT-LAB-007, FEAT-LAB-008, FEAT-LAB-009, FEAT-LAB-010, FEAT-LAB-013, FEAT-LAB-014, FEAT-LAB-015, FEAT-LAB-016 | ⬜ Planned |
| [SCR-LAB-006](../../12-ui-ux/screen-inventory.md#L312) | Run Report | `/ops/lab/runs/:runId/report` | Ops | OP, AN, AD, SA | FEAT-LAB-012, FEAT-LAB-015 | ⬜ Planned |
| [SCR-LAB-007](../../12-ui-ux/screen-inventory.md#L313) | Result Comparison | `/ops/lab/compare` | Ops | OP, AN, SA | FEAT-LAB-011 | ⬜ Planned |
| [SCR-LAB-008](../../12-ui-ux/screen-inventory.md#L314) | Algorithm Benchmark Board | `/ops/lab/benchmarks` | Ops | OP, AN, SA | FEAT-LAB-009 | ⬜ Planned |
| [SCR-LAB-009](../../12-ui-ux/screen-inventory.md#L315) | Lab Settings | `/admin/lab/settings` | Admin | SA | FEAT-LAB-001 | ⬜ Planned |
| [SCR-LAB-010](../../12-ui-ux/screen-inventory.md#L316) | Approval Queue | — | (theo màn hình gốc) | — | FEAT-LAB-004, FEAT-LAB-006, FEAT-LAB-008 | ⚠️ Deprecated (ADR-014) |
| [SCR-LAB-011](../../12-ui-ux/screen-inventory.md#L317) | Scalability Report | `/ops/lab/runs/:runId/scalability` | Ops | OP, AN, AD, SA | FEAT-LAB-014 | ⬜ Planned |
| [SCR-LAB-012](../../12-ui-ux/screen-inventory.md#L318) | Correctness Board | `/ops/lab/correctness` | Ops | OP, AN, AD, SA | FEAT-LAB-016 | ⬜ Planned |
| [SCR-OPS-001](../../12-ui-ux/screen-inventory.md#L319) | System Health | `/ops/system/health` | Ops | OP, AD, SA | FEAT-OPS-006, FEAT-OPS-009, FEAT-OPS-011, FEAT-OPS-012 | ⬜ Planned |
| [SCR-OPS-002](../../12-ui-ux/screen-inventory.md#L320) | Background Jobs | `/ops/system/jobs` | Ops | OP, SA | FEAT-OPS-007 | ⬜ Planned |
| [SCR-OPS-003](../../12-ui-ux/screen-inventory.md#L321) | Job Detail | `/ops/system/jobs/:jobId` | Ops | OP, SA | FEAT-OPS-007 | ⬜ Planned |
| [SCR-OPS-004](../../12-ui-ux/screen-inventory.md#L322) | Operations Dashboard | `/ops/system/dashboard` | Ops | OP, AD, SA | FEAT-OPS-016, FEAT-OPS-018, FEAT-OPS-019 | ⬜ Planned |
| [SCR-OPS-005](../../12-ui-ux/screen-inventory.md#L323) | Notification Deliveries | `/ops/system/notifications` | Ops | OP, SA | FEAT-OPS-026, FEAT-OPS-027 | ⬜ Planned |
| [SCR-OPS-006](../../12-ui-ux/screen-inventory.md#L324) | Recovery Runs | `/ops/system/recovery` | Ops | OP, AD, SA | FEAT-OPS-025 | ⬜ Planned |
| [SCR-OPS-007](../../12-ui-ux/screen-inventory.md#L325) | Feature Flags | `/admin/system/feature-flags` | Admin | AD, SA | FEAT-OPS-022 | ⬜ Planned |
| [SCR-OPS-008](../../12-ui-ux/screen-inventory.md#L326) | Maintenance Windows | `/admin/system/maintenance` | Admin | AD, SA | FEAT-OPS-023 | ⬜ Planned |
| [SCR-OPS-009](../../12-ui-ux/screen-inventory.md#L327) | System Limits | `/admin/system/limits` | Admin | AD, SA | FEAT-OPS-019, FEAT-OPS-024 | ⬜ Planned |
| [SCR-OPS-010](../../12-ui-ux/screen-inventory.md#L328) | Notification Templates | `/admin/notifications` | Admin | AD, SA | FEAT-OPS-028 | ⬜ Planned |
| [SCR-OPS-011](../../12-ui-ux/screen-inventory.md#L329) | Template Editor | `/admin/notifications/:templateCode` | Admin | AD, SA | FEAT-OPS-028 | ⬜ Planned |
| [SCR-OPS-012](../../12-ui-ux/screen-inventory.md#L330) | Notification Inbox | `/me/notifications` | Customer | CU, OR, VM, ST, AC, OP, AN, AD, SA | FEAT-OPS-026, FEAT-OPS-027, FEAT-OPS-029 | ⬜ Planned |
| [SCR-OPS-013](../../12-ui-ux/screen-inventory.md#L331) | Maintenance Page | `/maintenance` | Customer | Công khai (mọi role) | FEAT-OPS-023 | ⬜ Planned |
| [SCR-GSO-001](../../12-ui-ux/screen-inventory.md#L332) | Yêu cầu "Chỗ tốt nhất" | `/events/:eventId/performances/:performanceId/best-available` | Customer | CU | FEAT-GSO-001, FEAT-GSO-006, FEAT-GSO-008 | ⬜ Planned |
| [SCR-GSO-002](../../12-ui-ux/screen-inventory.md#L333) | Kết quả phân bổ của tôi | `/me/allocations/:itemId` | Customer | CU | FEAT-GSO-008, FEAT-GSO-013 | ⬜ Planned |
| [SCR-GSO-003](../../12-ui-ux/screen-inventory.md#L334) | Danh sách batch phân bổ | `/organizer/events/:eventId/allocation-batches` | Organizer | OR | FEAT-GSO-001 | ⬜ Planned |
| [SCR-GSO-004](../../12-ui-ux/screen-inventory.md#L335) | Cấu hình batch | `/organizer/events/:eventId/allocation-batches/:batchId/settings` | Organizer | OR | FEAT-GSO-001, FEAT-GSO-004, FEAT-GSO-005, FEAT-GSO-006, FEAT-GSO-007, FEAT-GSO-009, FEAT-GSO-016 | ⬜ Planned |
| [SCR-GSO-005](../../12-ui-ux/screen-inventory.md#L336) | Kết quả và duyệt batch | `/organizer/events/:eventId/allocation-batches/:batchId` | Organizer | OR | FEAT-GSO-002, FEAT-GSO-003, FEAT-GSO-004, FEAT-GSO-005, FEAT-GSO-007, FEAT-GSO-009, FEAT-GSO-012, FEAT-GSO-016, FEAT-GSO-019 | ⬜ Planned |
| [SCR-GSO-006](../../12-ui-ux/screen-inventory.md#L337) | Giám sát phân bổ | `/ops/optimization/batches` | Ops | OP, AN | FEAT-GSO-003, FEAT-GSO-011, FEAT-GSO-012 | ⬜ Planned |
| [SCR-GSO-007](../../12-ui-ux/screen-inventory.md#L338) | So sánh chiến lược và chạy thử | `/ops/optimization/compare` | Ops | OP, AN | FEAT-GSO-010, FEAT-GSO-018 | ⬜ Planned |
| [SCR-GSO-008](../../12-ui-ux/screen-inventory.md#L339) | Giới hạn solver | `/admin/settings/allocation-solver` | Admin | SA | FEAT-GSO-011 | ⬜ Planned |
| [SCR-GSO-009](../../12-ui-ux/screen-inventory.md#L340) | Phân tích kho ghế và nhu cầu | `/ops/optimization/analysis/:performanceId` | Ops | OP, AN | FEAT-GSO-014, FEAT-GSO-015 | ⬜ Planned |
| [SCR-GSO-010](../../12-ui-ux/screen-inventory.md#L341) | Hồ sơ trọng số mục tiêu | `/organizer/events/:eventId/optimization/profiles` | Organizer | OR | FEAT-GSO-016, FEAT-GSO-017 | ⬜ Planned |
| [SCR-GSO-011](../../12-ui-ux/screen-inventory.md#L342) | Không gian tối ưu của sự kiện | `/organizer/events/:eventId/optimization` | Organizer | OR | FEAT-GSO-010, FEAT-GSO-014, FEAT-GSO-015, FEAT-GSO-018, FEAT-GSO-019 | ⬜ Planned |
| [SCR-GSO-012](../../12-ui-ux/screen-inventory.md#L343) | Đánh giá kết quả batch | `/ops/optimization/batches/:batchId/evaluation` | Ops | OP, AN | FEAT-GSO-019 | ⬜ Planned |
| [SCR-FAE-001](../../12-ui-ux/screen-inventory.md#L344) | Trình cấu hình chính sách | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | Organizer | OR, OP, AD | FEAT-FAE-001, FEAT-FAE-002, FEAT-FAE-003, FEAT-FAE-004, FEAT-FAE-005, FEAT-FAE-006, FEAT-FAE-007, FEAT-FAE-008 | ⬜ Planned |
| [SCR-FAE-002](../../12-ui-ux/screen-inventory.md#L345) | So sánh mô phỏng chính sách | `/ops/simulation/access-policies` | Ops | OR, AN | FEAT-FAE-003, FEAT-FAE-007, FEAT-FAE-009, FEAT-FAE-010, FEAT-FAE-020 | ⬜ Planned |
| [SCR-FAE-003](../../12-ui-ux/screen-inventory.md#L346) | Đăng ký lottery (khách) | `/events/:eventId/lotteries/:drawId` | Customer | GU, CU | FEAT-FAE-002, FEAT-FAE-003 | ⬜ Planned |
| [SCR-FAE-004](../../12-ui-ux/screen-inventory.md#L347) | Lottery của tôi | `/me/lotteries` | Customer | CU | FEAT-FAE-002 | ⬜ Planned |
| [SCR-FAE-005](../../12-ui-ux/screen-inventory.md#L348) | Kiểm chứng công khai | `/lotteries/:drawId/verify` | Customer | Công khai (mọi role) | FEAT-FAE-002, FEAT-FAE-004, FEAT-FAE-011 | ⬜ Planned |
| [SCR-FAE-006](../../12-ui-ux/screen-inventory.md#L349) | Giám sát phân phối (Operations) | `/ops/fairness/policies` | Ops | OP, AD, SA | FEAT-FAE-001, FEAT-FAE-004, FEAT-FAE-005, FEAT-FAE-006, FEAT-FAE-008, FEAT-FAE-019 | ⬜ Planned |
| [SCR-FAE-007](../../12-ui-ux/screen-inventory.md#L350) | Báo cáo công bằng | `/ops/analytics/fairness/:policyId` | Ops | OR, OP, AN, AD | FEAT-FAE-010 | ⬜ Planned |
| [SCR-FAE-008](../../12-ui-ux/screen-inventory.md#L351) | Audit trail | `/admin/fairness/audit` | Admin | OP, AD, SA | FEAT-FAE-011 | ⬜ Planned |
| [SCR-FAE-009](../../12-ui-ux/screen-inventory.md#L352) | Xét duyệt loại entry | `/ops/fairness/draws/:drawId/exclusions` | Ops | OP | FEAT-FAE-002, FEAT-FAE-011 | ⬜ Planned |
| [SCR-FAE-010](../../12-ui-ux/screen-inventory.md#L353) | Giới hạn mua của sự kiện | `/organizer/events/:eventId/purchase-limits` | Organizer | OR, OP, AD | FEAT-FAE-012, FEAT-FAE-013 | ⬜ Planned |
| [SCR-FAE-011](../../12-ui-ux/screen-inventory.md#L354) | Quyền mua thành viên và nhóm khách | `/organizer/events/:eventId/sales-phases/:phaseId/entitlements` | Organizer | OR | FEAT-FAE-006, FEAT-FAE-014 | ⬜ Planned |
| [SCR-FAE-012](../../12-ui-ux/screen-inventory.md#L355) | Hàng xét duyệt rủi ro | `/ops/fairness/risk` | Ops | OP, AD, SA | FEAT-FAE-015, FEAT-FAE-016, FEAT-FAE-019 | ⬜ Planned |
| [SCR-FAE-013](../../12-ui-ux/screen-inventory.md#L356) | Chi tiết hồ sơ rủi ro | `/ops/fairness/risk/:assessmentId` | Ops | OP | FEAT-FAE-015, FEAT-FAE-016, FEAT-FAE-017 | ⬜ Planned |
| [SCR-FAE-014](../../12-ui-ux/screen-inventory.md#L357) | Hàng khiếu nại (Operator) | `/ops/fairness/appeals` | Ops | OP | FEAT-FAE-018 | ⬜ Planned |
| [SCR-FAE-015](../../12-ui-ux/screen-inventory.md#L358) | Khiếu nại của tôi | `/me/appeals` | Customer | CU | FEAT-FAE-018 | ⬜ Planned |
| [SCR-FAE-016](../../12-ui-ux/screen-inventory.md#L359) | Trạng thái truy cập của tôi | `/me/access-status` | Customer | CU | FEAT-FAE-012, FEAT-FAE-013, FEAT-FAE-014, FEAT-FAE-017 | ⬜ Planned |
| [SCR-FAE-017](../../12-ui-ux/screen-inventory.md#L360) | Bộ luật rủi ro | `/admin/fairness/risk-rules` | Admin | OP, AD, SA | FEAT-FAE-010, FEAT-FAE-015, FEAT-FAE-016 | ⬜ Planned |
| [SCR-FAE-018](../../12-ui-ux/screen-inventory.md#L361) | Quy tắc mua vé công bằng (công khai) | `/events/:eventId/fair-access-rules` | Customer | Công khai (mọi role) | FEAT-FAE-004, FEAT-FAE-008, FEAT-FAE-012, FEAT-FAE-014 | ⬜ Planned |
| [SCR-FAE-019](../../12-ui-ux/screen-inventory.md#L362) | So sánh hiệu quả chính sách | `/ops/analytics/fairness/compare` | Ops | OR, OP, AN, AD | FEAT-FAE-010, FEAT-FAE-020 | ⬜ Planned |
| [SCR-FAE-020](../../12-ui-ux/screen-inventory.md#L363) | Xem xét lại khiếu nại (Admin) | `/admin/fairness/appeals/escalated` | Admin | AD | FEAT-FAE-018 | ⬜ Planned |
| [SCR-FRG-001](../../12-ui-ux/screen-inventory.md#L364) | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | `/ops/optimization/fragmentation/:performanceId`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation` | Ops · Organizer | OR, VM, OP, AN, AD, SA | FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-009, FEAT-FRG-010 | ⬜ Planned |
| [SCR-FRG-002](../../12-ui-ux/screen-inventory.md#L365) | Fragmentation Heatmap | `/ops/optimization/fragmentation/:performanceId/heatmap`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Ops · Organizer (nhúng) | OR, VM, OP, AN | FEAT-FRG-007, FEAT-FRG-010 | ⬜ Planned |
| [SCR-FRG-003](../../12-ui-ux/screen-inventory.md#L366) | Group Size, Group Demand & Forecast | `/ops/optimization/fragmentation/:performanceId/forecast`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast`<br>`/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Ops · Organizer · Finance | OR, AC, OP, AN | FEAT-FRG-003, FEAT-FRG-004, FEAT-FRG-005 | ⬜ Planned |
| [SCR-FRG-004](../../12-ui-ux/screen-inventory.md#L367) | Recommendations | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations`<br>`/ops/optimization/fragmentation/:performanceId/recommendations` | Organizer · Ops | OR, OP | FEAT-FRG-008 | ⬜ Planned |
| [SCR-FRG-005](../../12-ui-ux/screen-inventory.md#L368) | Impact What-if, Option Comparison & Alternatives | `/ops/optimization/fragmentation/:performanceId/what-if`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Ops · Organizer | OR, OP, AN | FEAT-FRG-006, FEAT-FRG-011 | ⬜ Planned |
| [SCR-FRG-006](../../12-ui-ux/screen-inventory.md#L369) | Fragmentation Policy | `/organizer/events/:eventId/settings/fragmentation`<br>`/admin/settings/fragmentation` | Organizer · Admin | OR, SA | UNKNOWN | ⬜ Planned |
| [SCR-FRG-007](../../12-ui-ux/screen-inventory.md#L370) | Snapshot History | `/ops/optimization/fragmentation/:performanceId/snapshots`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Ops · Organizer | OR, OP, AN | FEAT-FRG-001 | ⬜ Planned |
| [SCR-FRG-008](../../12-ui-ux/screen-inventory.md#L371) | Fragmentation Alerts | `/ops/optimization/fragmentation/alerts`<br>`/organizer/events/:eventId/fragmentation/alerts` | Ops · Organizer | OR, VM, OP, AN | FEAT-FRG-010 | ⬜ Planned |
| [SCR-FRG-009](../../12-ui-ux/screen-inventory.md#L372) | Before/After Comparison | `/ops/optimization/fragmentation/:performanceId/comparisons`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Ops · Organizer | OR, OP, AN | FEAT-FRG-009, FEAT-FRG-012 | ⬜ Planned |
| [SCR-REC-001](../../12-ui-ux/screen-inventory.md#L373) | Panel "Ghế gợi ý cho bạn" | `/events/:eventId/performances/:performanceId/seats` | Customer (nhúng) | GU, CU | FEAT-REC-003, FEAT-REC-004, FEAT-REC-006, FEAT-REC-008, FEAT-REC-009, FEAT-REC-010 | ⬜ Planned |
| [SCR-REC-002](../../12-ui-ux/screen-inventory.md#L374) | Drawer "Vì sao gợi ý?" | nhúng | Customer (nhúng) | GU, CU | FEAT-REC-005, FEAT-REC-006 | ⬜ Planned |
| [SCR-REC-003](../../12-ui-ux/screen-inventory.md#L375) | So sánh phương án | `/events/:eventId/performances/:performanceId/seats/recommendations/compare` | Customer | GU, CU | FEAT-REC-007, FEAT-REC-010 | ⬜ Planned |
| [SCR-REC-004](../../12-ui-ux/screen-inventory.md#L376) | Sở thích chỗ ngồi | `/me/preferences/seating` | Customer (nhúng) | CU | FEAT-REC-001, FEAT-REC-002, FEAT-REC-006 | ⬜ Planned |
| [SCR-REC-005](../../12-ui-ux/screen-inventory.md#L377) | Preset trọng số | `/ops/analytics/recommendations/presets`<br>`/organizer/settings/recommendation-presets`<br>`/admin/settings/recommendation-presets` | Ops · Organizer · Admin | OR, AN, SA | FEAT-REC-002 | ⬜ Planned |
| [SCR-REC-006](../../12-ui-ux/screen-inventory.md#L378) | Hiệu quả gợi ý | `/ops/analytics/recommendations/insights`<br>`/organizer/events/:eventId/recommendations/insights` | Ops · Organizer | OR, OP, AN | FEAT-REC-005 | ⬜ Planned |
| [SCR-REC-007](../../12-ui-ux/screen-inventory.md#L379) | Điều khiển gợi ý | `/ops/performances/:performanceId/recommendation`<br>`/organizer/events/:eventId/performances/:performanceId/settings` | Ops · Organizer | OR, OP, SA | FEAT-REC-004 | ⬜ Planned |
| [SCR-REC-008](../../12-ui-ux/screen-inventory.md#L380) | Thử tình huống (What-if) | nhúng | Customer (nhúng) | GU, CU | FEAT-REC-011 | ⬜ Planned |
| [SCR-REC-009](../../12-ui-ux/screen-inventory.md#L381) | Nhật ký giải thích | `/ops/analytics/recommendations/explanation-logs`<br>`/organizer/events/:eventId/recommendations/explanation-logs` | Ops · Organizer | OR, AN | FEAT-REC-005 | ⬜ Planned |
| [SCR-TWN-001](../../12-ui-ux/screen-inventory.md#L382) | Simulation Dashboard | `/organizer/twin`<br>`/ops/simulation`<br>`/admin/simulation`<br>`/finance/simulation` | Organizer · Ops · Admin · Finance | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-001, FEAT-TWN-003, FEAT-TWN-012 | ⬜ Planned |
| [SCR-TWN-002](../../12-ui-ux/screen-inventory.md#L383) | Digital Twin Builder (wizard) | `/organizer/twin/scenarios/new`<br>`/organizer/twin/scenarios/:scenarioId/edit`<br>`/ops/simulation/scenarios/new`<br>`/ops/simulation/scenarios/:scenarioId/edit` | Organizer · Ops | OR, VM, OP, AN | FEAT-TWN-001, FEAT-TWN-002, FEAT-TWN-004, FEAT-TWN-006, FEAT-TWN-007, FEAT-TWN-008, FEAT-TWN-015, FEAT-TWN-016, FEAT-TWN-017 | ⬜ Planned |
| [SCR-TWN-003](../../12-ui-ux/screen-inventory.md#L384) | Scenario Detail | `/organizer/twin/scenarios/:scenarioId`<br>`/ops/simulation/scenarios/:scenarioId`<br>`/admin/simulation/scenarios/:scenarioId` | Organizer · Ops · Admin | OR, VM, OP, AN, AD, SA | FEAT-TWN-001, FEAT-TWN-003, FEAT-TWN-011, FEAT-TWN-019 | ⬜ Planned |
| [SCR-TWN-004](../../12-ui-ux/screen-inventory.md#L385) | Run Monitor (live) | `/organizer/twin/runs/:runId`<br>`/ops/simulation/runs/:runId` | Organizer · Ops | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-003, FEAT-TWN-004, FEAT-TWN-007, FEAT-TWN-009, FEAT-TWN-010, FEAT-TWN-011 | ⬜ Planned |
| [SCR-TWN-005](../../12-ui-ux/screen-inventory.md#L386) | Run Results & Event Log | `/organizer/twin/runs/:runId/results`<br>`/ops/simulation/runs/:runId/results`<br>`/admin/simulation/runs/:runId`<br>`/finance/simulation/runs/:runId` | Organizer · Ops · Admin · Finance | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-003, FEAT-TWN-005, FEAT-TWN-007, FEAT-TWN-011, FEAT-TWN-016, FEAT-TWN-017, FEAT-TWN-022 | ⬜ Planned |
| [SCR-TWN-006](../../12-ui-ux/screen-inventory.md#L387) | Scenario Comparison | `/organizer/twin/compare`<br>`/ops/simulation/compare` | Organizer · Ops | OR, VM, OP, AN | FEAT-TWN-012, FEAT-TWN-017 | ⬜ Planned |
| [SCR-TWN-007](../../12-ui-ux/screen-inventory.md#L388) | What-if Analysis | `/organizer/twin/what-if`<br>`/ops/simulation/what-if` | Organizer · Ops | OR, OP, AN | FEAT-TWN-013 | ⬜ Planned |
| [SCR-TWN-008](../../12-ui-ux/screen-inventory.md#L389) | Export Report Dialog | nhúng | (theo màn hình gốc) (nhúng) | OR, VM, AC, OP, AN | FEAT-TWN-014 | ⬜ Planned |
| [SCR-TWN-009](../../12-ui-ux/screen-inventory.md#L390) | Risk Forecast (chạy lặp) | `/organizer/twin/replications/:groupId`<br>`/ops/simulation/replications/:groupId` | Organizer · Ops | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-019 | ⬜ Planned |
| [SCR-TWN-010](../../12-ui-ux/screen-inventory.md#L391) | Decision Support | `/organizer/twin/decisions/new`<br>`/organizer/twin/decisions/:analysisId`<br>`/ops/simulation/decisions/…`<br>`/finance/simulation/decisions/:analysisId` | Organizer · Ops · Finance | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-018, FEAT-TWN-019, FEAT-TWN-020 | ⬜ Planned |
| [SCR-TWN-011](../../12-ui-ux/screen-inventory.md#L392) | Simulation History | `/organizer/twin/history`<br>`/ops/simulation/history`<br>`/admin/simulation/history` | Organizer · Ops · Admin | OR, VM, AC, OP, AN, AD, SA | FEAT-TWN-021 | ⬜ Planned |
| [SCR-TWN-012](../../12-ui-ux/screen-inventory.md#L393) | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | `/organizer/twin/promotions/:promotionId`<br>`/ops/simulation/promotions/:promotionId` | Organizer · Ops (nhúng) | OR, OP, AN, AD, SA | FEAT-TWN-022 | ⬜ Planned |
| [SCR-TTM-001](../../12-ui-ux/screen-inventory.md#L394) | Tra cứu giao dịch | `/ops/timeline` | Ops | AC, OP, AD, SA | FEAT-TTM-002 | ⬜ Planned |
| [SCR-TTM-002](../../12-ui-ux/screen-inventory.md#L395) | Timeline & trạng thái theo thời gian | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | Ops | AC, OP, AD, SA | FEAT-TTM-001, FEAT-TTM-003, FEAT-TTM-004, FEAT-TTM-013 | ⬜ Planned |
| [SCR-TTM-003](../../12-ui-ux/screen-inventory.md#L396) | So sánh trạng thái | `/ops/timeline/compare` | Ops | AC, OP, AD, SA | FEAT-TTM-005 | ⬜ Planned |
| [SCR-TTM-004](../../12-ui-ux/screen-inventory.md#L397) | Phiên replay, RCA, what-if | `/ops/timeline/replays/:sessionId` | Ops | AC, OP, AN, AD, SA | FEAT-TTM-006, FEAT-TTM-007, FEAT-TTM-009, FEAT-TTM-016 | ⬜ Planned |
| [SCR-TTM-005](../../12-ui-ux/screen-inventory.md#L398) | Trace | `/ops/timeline/traces/:traceId` | Ops | OP, AD, SA | FEAT-TTM-008 | ⬜ Planned |
| [SCR-TTM-006](../../12-ui-ux/screen-inventory.md#L399) | Giao dịch bù trừ (tạo / chi tiết / thực thi) | `/ops/timeline/compensations/:compensationId`<br>`/ops/timeline/compensations/new` | Ops | AC, OP | FEAT-TTM-010 | ⬜ Planned |
| [SCR-TTM-007](../../12-ui-ux/screen-inventory.md#L400) | Hàng đợi duyệt bù trừ | `/finance/compensations`<br>`/admin/compensations` | Finance · Admin | AC, AD, SA | FEAT-TTM-010 | ⬜ Planned |
| [SCR-TTM-008](../../12-ui-ux/screen-inventory.md#L401) | Lịch sử phục hồi | `/ops/timeline/recovery-history`<br>`/organizer/recovery/history` | Ops · Organizer | OR, AC, OP, AN, AD, SA | FEAT-TTM-011 | ⬜ Planned |
| [SCR-TTM-009](../../12-ui-ux/screen-inventory.md#L402) | Audit trail | `/admin/audit`<br>`/admin/audit/:auditLogId` | Admin | AC, OP, AD, SA | FEAT-TTM-012 | ⬜ Planned |
| [SCR-TTM-010](../../12-ui-ux/screen-inventory.md#L403) | Danh sách hồ sơ điều tra | `/ops/timeline/investigations` | Ops | AC, OP, AD, SA | FEAT-TTM-019 | ⬜ Planned |
| [SCR-TTM-011](../../12-ui-ux/screen-inventory.md#L404) | Không gian điều tra | `/ops/timeline/investigations/:investigationId` | Ops | AC, OP, AD, SA | FEAT-TTM-007, FEAT-TTM-014, FEAT-TTM-016, FEAT-TTM-017, FEAT-TTM-018, FEAT-TTM-019 | ⬜ Planned |
| [SCR-TTM-012](../../12-ui-ux/screen-inventory.md#L405) | Ngữ cảnh tại thời điểm | `/ops/timeline/context` | Ops | AC, OP, AD, SA | FEAT-TTM-014 | ⬜ Planned |
| [SCR-TTM-013](../../12-ui-ux/screen-inventory.md#L406) | Truy vết đối chiếu (reconciliation trace) | `/finance/reconciliation/trace/:checkId`<br>`/ops/timeline/consistency/:checkId` | Finance · Ops | AC, OP, AD, SA | FEAT-TTM-015 | ⬜ Planned |
| [SCR-TTM-014](../../12-ui-ux/screen-inventory.md#L407) | Danh mục & độ phủ lịch sử | `/ops/timeline/history-catalog` | Ops | OP, AD, SA | FEAT-TTM-013 | ⬜ Planned |

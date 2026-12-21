# ROLE-01 GUEST — Khách vãng lai

> Đặc tả role **GUEST**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-01 |
| Mã role | `GUEST` |
| Tên tiếng Việt | Khách vãng lai |
| Alias đặc tả v2 | R01 Guest — Khách chưa đăng nhập ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Customer Portal — `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) |
| Loại | Ẩn danh — không có tài khoản hoặc chưa đăng nhập |
| Scope gán | Không có role assignment; chỉ route `@Public()` và token ẩn danh (`entryAccessToken` của phòng chờ, cookie phiên gợi ý) |
| Phạm vi phát hành | Phase 1 (khám phá sự kiện, đăng ký — MOD-01/MOD-02); phòng chờ và gợi ý không cá nhân hóa từ Phase 2–3 |
| Thống kê | 10 module · 43 feature · 30 màn hình · 27 use case · 24 permission không-Deny còn hiệu lực · 6 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R01):** quyền hạn chính — Xem và tìm kiếm sự kiện. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Cho người chưa có tài khoản khám phá sự kiện, xem sơ đồ ghế và giá công khai, xếp hàng phòng chờ (khi sự kiện cho phép) để quyết định đăng ký và mua vé. Guest là "cửa vào" của phễu bán vé lúc mở bán — mục tiêu nghiên cứu 200.000 người truy cập khi mở bán (chưa đo) phần lớn ở trạng thái này.

## 3. Trách nhiệm

- Không có trách nhiệm nghiệp vụ; hành vi phải tuân rate limit (BR-ACC-029, BR-WRM-012) và điều khoản khi đăng ký.
- Đăng nhập trước khi giữ ghế — mọi hành động tạo hold, đơn, thanh toán yêu cầu tài khoản đã xác thực email.
- **Bổ sung theo đặc tả v2:** Đăng nhập bằng SĐT + OTP hoặc Google (PERM-ACC-033, PERM-ACC-034); xem gợi ý khu vực không cá nhân hóa (PERM-AIM-018), thử what-if gợi ý ghế khi được phép (PERM-REC-013); gọi lại lượt trong phòng chờ khi lỡ lượt (PERM-WRM-013).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Sự kiện, suất diễn, hạng vé, chính sách tóm tắt đã `PUBLISHED` | Đọc (PERM-EVT-001) |
| Sơ đồ ghế version `PUBLISHED`, trạng thái ghế không gắn người | Đọc (PERM-MAP-009, PERM-BKG-001) |
| Giá hiện hành và lịch sử giá công khai | Đọc (PERM-PRC-001, PERM-PRC-009) |
| Entry hàng đợi của chính mình (nếu phòng chờ cho Guest) | Own qua `entryAccessToken` (PERM-WRM-002/003) |
| Kết quả lottery dạng pseudonym để kiểm chứng | Đọc (PERM-FAE-011) |
| Listing bán lại (không PII người bán) | Đọc (PERM-RSL-004) |
| Mọi dữ liệu cá nhân, đơn, vé, dữ liệu nội bộ tổ chức | Không |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **10/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 6 | 1 | Allow | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 1 | 0 | Public | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 1 | 0 | Public | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 1 | 0 | Public | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 4 | 4 | Own | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 2 | 0 | Public | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 1 | 0 | Public | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 2 | 0 | Public | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 2 | 0 | Public | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 4 | 4 | Cond | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |

## 6. Chức năng

Tổng: **43 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-001 | Đăng ký | Phase 1 | Actor, Permission |
| FEAT-ACC-002 | Đăng nhập | Phase 1 | Actor |
| FEAT-ACC-004 | Xác thực email | Phase 1 | Actor |
| FEAT-ACC-005 | Quên mật khẩu | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-017 | Đăng nhập Google (OIDC, sandbox) | Phase 1 | Actor |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-EVT-012 | Công khai sự kiện (kèm chi tiết, chia sẻ) | Phase 1 | Actor |
| FEAT-EVT-017 | Trang chủ và bộ sưu tập khám phá | Phase 1 | Actor |
| FEAT-EVT-018 | Tìm kiếm, lọc và sắp xếp sự kiện | Phase 1 | Actor |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Actor |
| FEAT-MAP-024 | Cung cấp dữ liệu sơ đồ cho suất diễn | Phase 1 | Actor |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-MAP-037 | Giá từng ghế và lọc theo ngân sách/hạng | Phase 2 (bảng giá tĩnh) · Phase 4 (giá động MOD-07) | Actor |
| FEAT-MAP-038 | Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) | Actor |
| FEAT-MAP-039 | Hiển thị ghế được đề xuất | Phase 3 (cần MOD-06/MOD-18) | Actor |
| FEAT-BKG-001 | Chọn ghế | Phase 2 | Actor |
| FEAT-BKG-006 | Đồng bộ thời gian thực | Phase 2 | Actor |
| FEAT-WRM-001 | Tham gia hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-003 | Hiển thị vị trí | Phase 2 | Actor, Permission |
| FEAT-WRM-004 | Ước tính thời gian chờ | Phase 2 | Permission |
| FEAT-WRM-007 | Xử lý mất kết nối và tải lại trang | Phase 2 | Actor, Permission |
| FEAT-WRM-013 | Thông báo đến lượt | Phase 2 | Actor, Permission |
| FEAT-WRM-014 | Xử lý bỏ lượt | Phase 2 | Actor, Permission |
| FEAT-WRM-016 | Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16 sẵn sàng (Phase 4) | Actor |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi MOD-16 sẵn sàng (Phase 4) | Permission |
| FEAT-WRM-018 | Thời gian chờ tối đa | Phase 2 | Actor |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor |
| FEAT-RSL-002 | Tìm kiếm vé bán lại | Phase 4 — lõi | Actor |
| FEAT-AIM-009 | Gợi ý sự kiện và sự kiện tương tự | Phase 5 — mở rộng | Actor |
| FEAT-AIM-015 | Gợi ý khu vực ngồi | Phase 5 — mở rộng | Actor |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | Actor |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 | Permission |
| FEAT-REC-003 | Xếp hạng ghế | Phase 3 | Actor, Permission |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 | Actor, Permission |
| FEAT-REC-005 | Phân tích điểm số | Phase 3 (đánh giá offline: Phase 5) | Permission |
| FEAT-REC-006 | Giải thích kết quả | Phase 3 | Actor, Permission |
| FEAT-REC-007 | So sánh phương án | Phase 3 | Actor, Permission |
| FEAT-REC-008 | Tính toán lại theo thời gian thực | Phase 3 | Permission |
| FEAT-REC-009 | Giải thích khi không tìm được ghế phù hợp | Phase 3 | Actor, Permission |
| FEAT-REC-010 | Điều chỉnh ưu tiên và tính lại kết quả | Phase 3 | Actor, Permission |
| FEAT-REC-011 | Phân tích What-if | Phase 3 | Actor, Permission |

## 7. Màn hình theo portal

Tổng: **30 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Customer Portal** (`/` (`/events`, `/checkout`, `/me/...`, `/resale/...`)); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Customer Portal (30)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-001 | `/register` | Đăng ký | Customer Portal | Guest |
| SCR-ACC-002 | `/login` | Đăng nhập email/SĐT + mật khẩu, SĐT + OTP, Google; bước 2FA; thử thách OTP khi rủi ro cao | Customer Portal (trang đăng nhập dùng chung cho cả 6 portal, sau đăng nhập chuyển về `returnUrl` của portal) | Guest |
| SCR-ACC-003 | `/verify-email` | Kết quả xác thực, gửi lại | Customer Portal | Guest, user chưa xác thực |
| SCR-ACC-004 | `/forgot-password` | Yêu cầu link đặt lại | Customer Portal | Guest |
| SCR-ACC-005 | `/reset-password` | Đặt mật khẩu mới | Customer Portal | Guest (token) |
| SCR-ACC-021 | `/account/reactivate` | Mở lại tài khoản đã tự khóa | Customer Portal | Guest (token) |
| SCR-ACC-022 | `/auth/callback/google` | Xử lý callback Google, liên kết tài khoản | Customer Portal | Guest |
| SCR-EVT-001 | `/events` | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | Customer Portal | Mọi role |
| SCR-EVT-002 | `/events/:eventSlug` | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán, media, nghệ sĩ, nhà tài trợ, điều khoản, cơ sở vật chất, chia sẻ | Customer Portal | Mọi role |
| SCR-EVT-016 | `/` | Trang chủ: nổi bật, đang mở bán, sắp mở bán, sắp diễn ra, theo địa điểm | Customer Portal | Mọi role |
| SCR-MAP-009 | Không có route riêng | Seat Map Viewer / Customer Seat Viewer (component dùng chung) | Customer Portal (nhúng trong SCR-BKG-001 `/events/:eventSlug/performances/:performanceId/seats`); nhúng ở SCR-MAP-007, SCR-MAP-008, SCR-MAP-010 | Mọi role |
| SCR-MAP-017 | Không có route riêng (`/events/:eventSlug/performances/:performanceId/seats`, query `?seat=B-12&budgetMax=&tiers=`) | Thanh lọc, tìm ghế và thẻ thông tin ghế | Customer Portal (nhúng trong SCR-BKG-001 cùng SCR-MAP-009) | Guest, Customer; Staff (tìm ghế ở SCR-MAP-007) |
| SCR-BKG-001 | `/events/{eventSlug}/performances/{performanceId}/seats` | Chọn ghế (ghế có số + khu đứng) | Customer Portal | Guest (xem), Customer |
| SCR-WRM-001 | `/events/:eventSlug/performances/:performanceId/queue` | Phòng chờ | Customer Portal | Guest, Customer |
| SCR-WRM-002 | `/events/:eventSlug/performances/:performanceId/queue/admitted` | Đến lượt bạn | Customer Portal | Customer (Guest → đăng nhập) |
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | — | Customer Portal (công khai) | Tất cả |
| SCR-RSL-001 | `/events/{eventSlug}/performances/{performanceId}/resale` | Marketplace vé bán lại của suất diễn | Customer Portal | Guest, Customer |
| SCR-RSL-002 | `/resale/listings/{listingId}` | Chi tiết listing | Customer Portal | Guest, Customer |
| SCR-RSL-016 | `/resale` | Sàn vé bán lại (toàn sàn) | Customer Portal | Guest, Customer |
| SCR-AIM-011 | `/events` (component) | Khối "Gợi ý cho bạn" | Customer Portal | Customer, Guest |
| SCR-AIM-020 | `/events/{eventSlug}` (component trong SCR-EVT-002) | Khối "Sự kiện tương tự" | Customer Portal | Guest, Customer |
| SCR-AIM-021 | `/events/{eventSlug}/performances/{performanceId}/seats` (component trong SCR-BKG-001) | Gợi ý khu vực khi chọn ghế | Customer Portal | Guest, Customer |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-FAE-003 | `/events/:eventSlug/lotteries/:drawId` | — | Customer Portal | G (xem), CU |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |
| SCR-REC-001 | `/events/:eventSlug/performances/:performanceId/seats` (panel trong trang chọn ghế) | Panel "Ghế gợi ý cho bạn" | Customer Portal | Customer, Guest |
| SCR-REC-002 | Cùng route, `?option=:optionId` | Drawer "Vì sao gợi ý?" | Customer Portal | Customer, Guest |
| SCR-REC-003 | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare?options=a,b,c` | So sánh phương án | Customer Portal | Customer, Guest |
| SCR-REC-008 | Cùng route trang chọn ghế, `?whatif=:scenario` (drawer) | Thử tình huống (What-if) | Customer Portal | Customer, Guest |

## 8. Use Cases

Tổng: **27 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-001 | Đăng ký và xác thực email | Guest; Email adapter (hệ thống phụ) |
| UC-ACC-002 | Đăng nhập (kèm 2FA nếu có) | Guest (có tài khoản) |
| UC-ACC-004 | Khôi phục mật khẩu | Guest |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-016 | Đăng nhập/liên kết Google | Guest; IdP Google (Phase 1: IdP giả lập sandbox) |
| UC-EVT-012 | Khám phá sự kiện công khai | Guest, Customer |
| UC-EVT-013 | Khám phá, tìm kiếm, lưu và theo dõi sự kiện | Guest, Customer, Admin (đặt nổi bật), MOD-14 (gửi thông báo) |
| UC-MAP-010 | Tải sơ đồ cho suất diễn | Guest, Customer; System (MOD-02 gắn version, MOD-04 sinh tồn kho) |
| UC-MAP-019 | Khách xem sơ đồ realtime và chọn ghế | Guest, Customer |
| UC-BKG-007 | Theo dõi sơ đồ ghế thời gian thực | Customer, Guest |
| UC-WRM-001 | Tham gia phòng chờ và nhận số thứ tự | Guest, Customer; System |
| UC-WRM-002 | Theo dõi vị trí và thời gian chờ | Guest, Customer |
| UC-WRM-003 | Được tiếp nhận và nhận admission token | Customer (Guest phải đăng nhập); System |
| UC-WRM-004 | Kết nối lại sau khi mất kết nối | Guest, Customer; System |
| UC-WRM-006 | Rời hàng đợi | Guest, Customer |
| UC-WRM-012 | Bỏ lượt và quay lại hàng | Guest, Customer; System |
| UC-WRM-016 | Nhận thông báo đến lượt | Customer, Guest; System (WRM, MOD-14 Notification Center) |
| UC-PRC-005 | Xem lịch sử giá | Customer, Guest, Organizer, Accountant, Analyst |
| UC-RSL-002 | Tìm và xem vé bán lại | Guest, Customer |
| UC-AIM-009 | Nhận gợi ý sự kiện | Customer; Guest |
| UC-AIM-014 | Nhận gợi ý sự kiện tương tự và khu vực ngồi | Customer; Guest; MOD-18 REC (consumer tín hiệu) |
| UC-FAE-005 | Công bố và kiểm chứng kết quả | Organizer (công bố), Customer, Guest (kiểm chứng) |
| UC-FAE-023 | Xem quy tắc công khai và tham gia pre-queue | Guest, Customer |
| UC-REC-004 | Nhận Top-K gợi ý | Customer; Guest (preset mặc định) |
| UC-REC-011 | Xem lý do không có phương án | Customer, Guest |
| UC-REC-012 | Điều chỉnh ưu tiên và tính lại | Customer; Guest (chỉ đổi preset) |
| UC-REC-013 | Thử kịch bản What-if | Customer, Guest |

## 9. Permissions

Tổng: **24 permission không-Deny** / 473 (còn hiệu lực: 24; Deprecated: 0; đặc thù còn hiệu lực: 9). Phân bố sau chuẩn hóa: Allow 16, Own 3, Conditional 5; Deny: 449. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

**MOD-01 ACC — Account & Identity Management** ([nguồn](../06-modules/01-account-identity/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-ACC-001 | `account.register` | Đăng ký tài khoản | Allow | Có |
| PERM-ACC-002 | `auth.login` | Đăng nhập | Allow | Có |
| PERM-ACC-004 | `email.verify.own` | Xác thực email | Allow | Có |
| PERM-ACC-005 | `password.reset` | Quên/đặt lại mật khẩu bằng token | Allow | Có |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Allow | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Allow | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-001 | `queue.join` | Tham gia hàng đợi | Conditional | Không |
| PERM-WRM-002 | `queue_entry.read.own` | Xem entry của mình (vị trí, ETA) | Own | Không |
| PERM-WRM-003 | `queue_entry.leave.own` | Rời hàng đợi | Own | Không |
| PERM-WRM-013 | `queue_entry.recall.own` | Quay lại hàng sau khi bỏ lượt (recall) | Own | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-004 | `recommendation.request` | Yêu cầu gợi ý (xếp hạng, Top-K, chọn) | Conditional² | Không |
| PERM-REC-005 | `recommendation.explain.own` | Xem phân rã điểm, giải thích | Conditional² | Không |
| PERM-REC-006 | `recommendation.compare.own` | So sánh phương án | Conditional² | Không |
| PERM-REC-013 | `recommendation.what_if.own` | Thử kịch bản What-if trong phiên | Conditional² | Không |

## 10. Hành động không được phép

Role có **449 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Giữ ghế, tạo đơn, thanh toán, áp voucher — PERM-BKG-002, PERM-BKG-004, PERM-PAY-003, PERM-PRC-016 đều Deny; UI chuyển tới đăng nhập kèm `returnUrl`.
- Nhận admission token (PERM-WRM-004 Deny) — Guest có số thứ tự phải đăng nhập khi đến lượt (EC-WRM-004 xử lý gộp entry).
- Đăng ký lottery (PERM-FAE-007 Deny), mua vé bán lại (PERM-RSL-009 Deny).
- Lưu hồ sơ sở thích, trọng số gợi ý tùy chỉnh (PERM-REC-001..003 Deny; PERM-REC-004 chỉ preset mặc định — chú thích ² MOD-18).
- Truy cập bất kỳ route `/organizer` (gồm `/organizer/studio`, `/organizer/twin`), `/staff`, `/finance`, `/ops` (gồm `/ops/analytics`, `/ops/simulation`, `/ops/lab`), `/admin` — các prefix cũ `/studio`, `/analytics`, `/simulation`, `/lab` đã bỏ (spec-v2-mapping §7).

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Guest không khởi tạo hành động nào cần phê duyệt. Tạo tài khoản (PERM-ACC-001) có hiệu lực ngay ở trạng thái chờ xác thực email.

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (0). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

Không có permission nào của role này cần phê duyệt.

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-02 CUSTOMER | Guest đăng ký và xác thực email → trở thành Customer (role gán ngầm, không cần ai duyệt) |
| ROLE-07 OPERATOR | Điều tiết phòng chờ mà Guest đang đứng (tốc độ tiếp nhận, tạm dừng) |
| ROLE-03 ORGANIZER | Quyết định Guest có được vào phòng chờ hay không (`queue.require_login_to_join`) |

```mermaid
flowchart LR
    G["ROLE-01 Guest"] -->|"đăng ký + xác thực email"| CU["ROLE-02 Customer"]
    ORG["ROLE-03 Organizer"] -->|"cấu hình phòng chờ, yêu cầu đăng nhập"| G
    OP["ROLE-07 Operator"] -->|"điều tiết tốc độ tiếp nhận"| G
```

## 13. User Journey

```mermaid
journey
    title Guest từ khám phá tới đăng ký khi mở bán
    section Khám phá
      Xem danh mục sự kiện: 5: Guest
      Xem chi tiết và chính sách hoàn tiền: 4: Guest
      Xem sơ đồ ghế và giá công khai: 4: Guest
    section Mở bán
      Vào phòng chờ nếu sự kiện cho phép: 3: Guest
      Theo dõi vị trí và thời gian chờ: 3: Guest
      Đến lượt thì được yêu cầu đăng nhập: 2: Guest
    section Chuyển đổi
      Đăng ký tài khoản: 3: Guest
      Xác thực email để thành Customer: 4: Guest
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Bấm "Giữ ghế" khi chưa đăng nhập | Chuyển SCR-ACC-002 với `returnUrl`; ghế không bị giữ hộ | FEAT-BKG-001 |
| Guest đã có số thứ tự 500 đăng nhập vào tài khoản đã có entry số 900 | Gộp theo quy tắc MOD-05, không tạo hai entry | EC-WRM-004 |
| Bot tạo hàng nghìn `visitor_id` để chiếm chỗ trong phòng chờ | Rate limit theo IP/fingerprint; entry vi phạm bị Operator loại (PERM-WRM-011) | EC-WRM-013 |
| Link xác thực email hết hạn hoặc đã dùng | 410 khi hết hạn, 400 khi đã dùng. Cho đăng nhập hoặc gửi lại | EC-ACC-002 |
| Hai request đăng ký cùng email gần như đồng thời | Unique email, một request thắng, phản hồi chung không lộ email đã tồn tại | EC-ACC-001 |

## 15. Yêu cầu Audit Log

Guest không có hành động bắt buộc audit theo ma trận, nhưng **ghi audit/log bảo mật** cho: đăng ký, đăng nhập thất bại và khóa tạm (`auth.login_failed`, `auth.locked_out` — audit-logging §3), yêu cầu đặt lại mật khẩu. Log không chứa mật khẩu/token.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **6**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-001 `account.register`, PERM-ACC-002 `auth.login`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Least Privilege: 19 ô không-Deny, trong đó chỉ 7 ô đặc thù (Conditional/Own cho phòng chờ và gợi ý); mọi thao tác ghi dữ liệu giao dịch đều Deny.
- Không có SoD áp dụng — Guest không khởi tạo hay duyệt nghiệp vụ.
- Quyết định mở của MOD-05: cho Guest tham gia phòng chờ hay bắt buộc đăng nhập (`queue.require_login_to_join`) — ảnh hưởng tải đăng nhập lúc mở bán.

- Phạm vi phát hành: Phase 1 (khám phá sự kiện, đăng ký — MOD-01/MOD-02); phòng chờ và gợi ý không cá nhân hóa từ Phase 2–3. Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

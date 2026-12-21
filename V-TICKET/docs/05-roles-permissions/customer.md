# ROLE-02 CUSTOMER — Khách hàng

> Đặc tả role **CUSTOMER**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-02 |
| Mã role | `CUSTOMER` |
| Tên tiếng Việt | Khách hàng |
| Alias đặc tả v2 | R02 Customer — Khách hàng ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Customer Portal — `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) |
| Loại | Mặc định của mọi tài khoản đã xác thực email |
| Scope gán | Own — gán ngầm, không lưu dòng `role_assignments` |
| Phạm vi phát hành | Phase 1 (tài khoản, khám phá sự kiện) → Phase 2 (giữ ghế, thanh toán, vé, check-in) → Phase 3 (gợi ý ghế) → Phase 4 (bán lại, offer phục hồi, giá động) |
| Thống kê | 16 module · 152 feature · 70 màn hình · 104 use case · 101 permission không-Deny còn hiệu lực · 43 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R02):** quyền hạn chính — Đặt vé, thanh toán, chuyển nhượng, hoàn vé. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Người mua vé: chọn/giữ ghế (giữ 5 phút), thanh toán (ví mô phỏng), nhận và dùng vé, yêu cầu hoàn tiền, chuyển nhượng/bán lại vé, và phản hồi đề xuất phục hồi khi suất diễn gặp sự cố. Mọi người dùng nội bộ (Organizer, Staff, Admin…) khi tự mua vé cũng hành động bằng role này.

## 3. Trách nhiệm

- Cung cấp thông tin chính xác, xác thực email trước khi mua.
- Hoàn tất thanh toán trong thời gian giữ ghế (TTL 300 giây; grace 120 giây đề xuất cho thanh toán sát hạn).
- Không chia sẻ QR vé động; tự chịu trách nhiệm khi chuyển nhượng.
- Phản hồi recovery offer trong `recovery.offer_response_hours` (mặc định 24 giờ) — quá hạn áp dụng hành động mặc định đã duyệt (mặc định hoàn tiền).
- **Bổ sung theo đặc tả v2:** Hoàn tất checkout, cập nhật thông tin người tham dự, gửi lại email vé (PERM-BKG-021, PERM-TKT-019, PERM-TKT-020); nhận/từ chối chuyển nhượng và tặng vé (PERM-TKT-021, kiểm tra điều kiện PERM-RSL-021).
- **Bổ sung theo đặc tả v2:** Tạo và theo dõi yêu cầu hỗ trợ/khiếu nại (PERM-TKT-027 — Customer Support §V.2 đặc tả); xem trạng thái hạn chế truy cập, trả lời thử thách xác minh, gửi khiếu nại hạn chế (PERM-FAE-024..027); quản lý hộp thông báo và tùy chọn nhận thông báo (PERM-OPS-010/011, PERM-ACC-037); tự đóng tài khoản (PERM-ACC-038).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Hồ sơ, phiên, thiết bị, lịch sử hoạt động của mình | Own (PERM-ACC-007..012) |
| Hold, đơn, thanh toán, hoàn tiền, ví mô phỏng của mình | Own (PERM-BKG-006, PERM-PAY-001, PERM-PAY-004, PERM-PAY-011) |
| Vé, QR, PDF, lịch sử sở hữu vé của mình | Own (PERM-TKT-001, 004, 005, 010) |
| Entry hàng đợi, admission token, lottery entry của mình | Own (PERM-WRM-002, 004, PERM-FAE-008) |
| Hồ sơ sở thích ghế, lịch sử gợi ý | Own (PERM-REC-001, PERM-REC-007) |
| Đề xuất phục hồi, booking bị ảnh hưởng của mình | Own (PERM-RCV-016, PERM-RCV-005) |
| Dữ liệu công khai (sự kiện, sơ đồ, giá, listing resale) | Đọc như Guest |
| Đơn, vé, PII của khách khác | Không — truy cập trả 404 |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **16/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 20 | 1 | Allow | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 4 | 0 | Public | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 1 | 0 | Public | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 7 | 6 | Own | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 5 | 5 | Allow | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 3 | 3 | Own | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 5 | 3 | Own | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 6 | 6 | Own | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 10 | 10 | Own | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 11 | 10 | Own | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 3 | 1 | Own | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 3 | 3 | Own | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 4 | 4 | Own | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 9 | 7 | Own | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 8 | 8 | Allow | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |

## 6. Chức năng

Tổng: **152 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-003 | Đăng xuất | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-007 | Refresh Token | Phase 1 | Actor |
| FEAT-ACC-008 | Xác thực hai lớp | Phase 1 | Actor |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 | Actor |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 | Actor |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 | Actor |
| FEAT-ACC-012 | Quản lý tổ chức | Phase 1 | Actor, Permission |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor |
| FEAT-EVT-012 | Công khai sự kiện (kèm chi tiết, chia sẻ) | Phase 1 | Actor |
| FEAT-EVT-013 | Hoãn sự kiện | Phase 1 | Actor |
| FEAT-EVT-017 | Trang chủ và bộ sưu tập khám phá | Phase 1 | Actor |
| FEAT-EVT-018 | Tìm kiếm, lọc và sắp xếp sự kiện | Phase 1 | Actor |
| FEAT-EVT-019 | Yêu thích sự kiện và theo dõi ban tổ chức | Phase 1 | Actor |
| FEAT-EVT-020 | Đăng ký nhận thông báo mở bán | Phase 1 | Actor |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Actor |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | Actor |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Actor |
| FEAT-MAP-024 | Cung cấp dữ liệu sơ đồ cho suất diễn | Phase 1 | Actor |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-MAP-037 | Giá từng ghế và lọc theo ngân sách/hạng | Phase 2 (bảng giá tĩnh) · Phase 4 (giá động MOD-07) | Actor |
| FEAT-MAP-038 | Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) | Actor |
| FEAT-MAP-039 | Hiển thị ghế được đề xuất | Phase 3 (cần MOD-06/MOD-18) | Actor |
| FEAT-BKG-001 | Chọn ghế | Phase 2 | Actor |
| FEAT-BKG-002 | Giữ ghế | Phase 2 | Actor, Permission |
| FEAT-BKG-003 | Giải phóng ghế | Phase 2 | Actor, Permission |
| FEAT-BKG-004 | Đếm ngược | Phase 2 | Actor, Permission |
| FEAT-BKG-006 | Đồng bộ thời gian thực | Phase 2 | Actor |
| FEAT-BKG-007 | Tạo đơn hàng | Phase 2 | Actor, Permission |
| FEAT-BKG-008 | Hủy đơn hàng | Phase 2 | Actor, Permission |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Actor, Permission |
| FEAT-BKG-010 | Xử lý nhiều tab | Phase 2 | Actor, Permission |
| FEAT-BKG-012 | Chống tạo đơn trùng | Phase 2 | Permission |
| FEAT-BKG-013 | Xử lý mất kết nối | Phase 2 | Actor, Permission |
| FEAT-BKG-014 | Xử lý thanh toán sát thời hạn | Phase 2 | Actor |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Phase 2 | Actor, Permission |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Phase 2 | Actor, Permission |
| FEAT-BKG-022 | Giữ nguyên nhóm ghế theo yêu cầu | Phase 2 | Actor, Permission |
| FEAT-BKG-023 | Thay đổi lựa chọn ghế (đổi ghế nguyên tử) | Phase 2 | Actor, Permission |
| FEAT-BKG-024 | Thông tin người tham dự | Phase 2 | Actor, Permission |
| FEAT-BKG-025 | Áp dụng voucher vào đơn | Phase 2 | Actor, Permission |
| FEAT-BKG-026 | Xác nhận thông tin và chuyển sang thanh toán | Phase 2 | Actor, Permission |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | Actor, Permission |
| FEAT-WRM-001 | Tham gia hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-003 | Hiển thị vị trí | Phase 2 | Actor, Permission |
| FEAT-WRM-004 | Ước tính thời gian chờ | Phase 2 | Permission |
| FEAT-WRM-005 | Cấp và thu hồi quyền truy cập | Phase 2 | Actor, Permission |
| FEAT-WRM-007 | Xử lý mất kết nối và tải lại trang | Phase 2 | Actor, Permission |
| FEAT-WRM-013 | Thông báo đến lượt | Phase 2 | Actor, Permission |
| FEAT-WRM-014 | Xử lý bỏ lượt | Phase 2 | Actor, Permission |
| FEAT-WRM-016 | Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16 sẵn sàng (Phase 4) | Actor |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi MOD-16 sẵn sàng (Phase 4) | Actor, Permission |
| FEAT-WRM-018 | Thời gian chờ tối đa | Phase 2 | Actor |
| FEAT-SSA-001 | Nhập ngân sách | Phase 3 | Actor, Permission |
| FEAT-SSA-002 | Nhập số lượng vé | Phase 3 | Actor, Permission |
| FEAT-SSA-003 | Chọn sở thích (hạng vé, nhu cầu tiếp cận; hồ sơ sở thích cũ → FEAT-SSA-015) | Phase 3 | Actor, Permission |
| FEAT-SSA-004 | Tìm ghế liền nhau | Phase 3 | Actor, Permission |
| FEAT-SSA-007 | Tính điểm ghế | Phase 3 | Actor, Permission |
| FEAT-SSA-009 | Gợi ý nhóm ghế | Phase 3 | Actor, Permission |
| FEAT-SSA-010 | So sánh phương án | Phase 3 | Actor, Permission |
| FEAT-SSA-014 | Khai báo nhu cầu chi tiết | Phase 3 | Actor, Permission |
| FEAT-SSA-015 | Chế độ lựa chọn ghế (8 chế độ) | Phase 3 | Actor, Permission |
| FEAT-SSA-016 | Tìm ghế gần nhau khi không có khối liền | Phase 3 | Actor, Permission |
| FEAT-SSA-017 | Tìm phương án thay thế | Phase 3 | Actor, Permission |
| FEAT-SSA-018 | Kiểm tra lại tình trạng ghế trước khi giữ | Phase 3 | Actor, Permission |
| FEAT-PRC-006 | Khóa giá | Phase 4 (lát cắt Phase 2) | Actor, Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor |
| FEAT-PRC-008 | Áp dụng voucher và khuyến mãi (phần cấu hình: Deprecated → MOD-02) — **Deprecated** | Phase 4 (lát cắt Phase 2: voucher cơ bản) | Actor, Permission |
| FEAT-PRC-009 | Giá nhóm | Phase 4 | Actor |
| FEAT-PRC-010 | Flash Sale — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management — **Deprecated** | Phase 4 | Actor |
| FEAT-PRC-011 | Giá Early Bird | Phase 4 | Actor |
| FEAT-PRC-012 | Giá thành viên | Phase 4 | Actor |
| FEAT-PRC-013 | Thực thi luật kết hợp ưu đãi | Phase 4 | Permission |
| FEAT-PRC-014 | Tìm tổ hợp ưu đãi phù hợp | Phase 4 | Actor, Permission |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Actor, Permission |
| FEAT-PRC-021 | Chi tiết giá và phí trước thanh toán | Phase 4 (lát cắt Phase 2: tạm tính, phí, tổng) | Actor, Permission |
| FEAT-PAY-001 | Nạp tiền giả lập | Phase 2 | Actor, Permission |
| FEAT-PAY-002 | Thanh toán | Phase 2 | Actor, Permission |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Phase 2 | Actor, Permission |
| FEAT-PAY-008 | Phí nền tảng | Phase 2 | Actor |
| FEAT-PAY-009 | Phí chuyển nhượng | Phase 2 | Actor, Permission |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-014 | Quản lý ví và số dư (tạo, xem, khả dụng, đang giữ) | Phase 2 | Actor, Permission |
| FEAT-PAY-016 | Thanh toán kết hợp voucher | Phase 2 | Actor, Permission |
| FEAT-PAY-017 | Yêu cầu thanh toán: tạo, xác nhận, trạng thái, hết hạn | Phase 2 | Actor, Permission |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-020 | Điều kiện hoàn vé và phí hủy | Phase 2 | Actor, Permission |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Phase 2 | Actor, Permission |
| FEAT-TKT-001 | Phát hành vé | Phase 2 | Actor, Permission |
| FEAT-TKT-002 | QR Code | Phase 2 (QR tĩnh ký số) / Phase 4 (QR động) | Actor, Permission |
| FEAT-TKT-003 | Vé PDF | Phase 2 | Actor, Permission |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Phase 2 | Actor, Permission |
| FEAT-TKT-009 | Cấp lại vé | Phase 2 (Operator, khách) / Phase 4 (đổi ghế MOD-12) | Actor, Permission |
| FEAT-TKT-010 | Tặng vé / chuyển quyền sở hữu (có chấp nhận) | Phase 2 (mở rộng) | Actor, Permission |
| FEAT-TKT-013 | Thông tin người tham dự | Phase 2 | Actor, Permission |
| FEAT-TKT-014 | Gửi vé qua email | Phase 2 | Actor, Permission |
| FEAT-TKT-015 | Vé của tôi theo nhóm | Phase 2 | Actor, Permission |
| FEAT-TKT-016 | Chi tiết vé, vị trí ghế, hướng dẫn vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-017 | Yêu cầu hoàn vé từ "Vé của tôi" | Phase 2 | Actor, Permission |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Phase 2 | Actor, Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Actor, Permission |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 | Actor, Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RSL-001 | Đăng bán vé | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-002 | Tìm kiếm vé bán lại | Phase 4 — lõi | Actor |
| FEAT-RSL-004 | Khóa vé khi niêm yết | Phase 4 — lõi | Permission |
| FEAT-RSL-006 | Thanh toán mua lại | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-010 | Hủy listing / giao dịch | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-011 | Xử lý tranh chấp | Phase 4 — mở rộng | Actor, Permission |
| FEAT-RSL-013 | Kiểm tra điều kiện chuyển nhượng | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-014 | Theo dõi trạng thái và lịch sử giao dịch | Phase 4 — lõi | Actor, Permission |
| FEAT-AIM-009 | Gợi ý sự kiện và sự kiện tương tự | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-015 | Gợi ý khu vực ngồi | Phase 5 — mở rộng | Actor |
| FEAT-AIM-016 | Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế | Phase 5 — mở rộng | Actor |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-014 | Tiếp nhận phản hồi | Phase 4 | Permission |
| FEAT-RCV-016 | Phát hành lại vé | Phase 4 | Permission |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-001 | Gom yêu cầu phân bổ | Phase 3 (nguồn LOTTERY: Phase 4) | Actor, Permission |
| FEAT-GSO-006 | Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | Phase 3 | Actor, Permission |
| FEAT-GSO-008 | Đảm bảo ngân sách | Phase 3 | Actor, Permission |
| FEAT-GSO-013 | Khách xem/xác nhận kết quả phân bổ | Phase 3 | Actor, Permission |
| FEAT-FAE-001 | FIFO | Phase 4 | Actor |
| FEAT-FAE-002 | Lottery | Phase 4 | Actor, Permission |
| FEAT-FAE-004 | Time Window (+ pre-queue trước giờ mở bán) | Phase 4 | Actor |
| FEAT-FAE-005 | Priority Queue | Phase 4 | Actor |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | Actor |
| FEAT-FAE-012 | Giới hạn mua theo tài khoản, sự kiện và nhiều đơn | Phase 4 | Actor, Permission |
| FEAT-FAE-014 | Quyền mua thành viên và nhóm khách | Phase 4 | Actor |
| FEAT-FAE-017 | Xác minh bổ sung và tạm hạn chế | Phase 4 | Actor, Permission |
| FEAT-FAE-018 | Khiếu nại và xem xét lại | Phase 4 | Actor, Permission |
| FEAT-REC-001 | Thiết lập sở thích | Phase 3 | Actor, Permission |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 | Actor, Permission |
| FEAT-REC-003 | Xếp hạng ghế | Phase 3 | Actor, Permission |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 | Actor, Permission |
| FEAT-REC-005 | Phân tích điểm số | Phase 3 (đánh giá offline: Phase 5) | Actor, Permission |
| FEAT-REC-006 | Giải thích kết quả | Phase 3 | Actor, Permission |
| FEAT-REC-007 | So sánh phương án | Phase 3 | Actor, Permission |
| FEAT-REC-008 | Tính toán lại theo thời gian thực | Phase 3 | Actor, Permission |
| FEAT-REC-009 | Giải thích khi không tìm được ghế phù hợp | Phase 3 | Actor, Permission |
| FEAT-REC-010 | Điều chỉnh ưu tiên và tính lại kết quả | Phase 3 | Actor, Permission |
| FEAT-REC-011 | Phân tích What-if | Phase 3 | Actor, Permission |

## 7. Màn hình theo portal

Tổng: **70 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Customer Portal** (`/` (`/events`, `/checkout`, `/me/...`, `/resale/...`)); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Customer Portal (69)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-006 | `/me/profile` | Hồ sơ, ảnh đại diện, thông tin liên hệ (xác minh SĐT bằng OTP), đổi email | Customer Portal | ROLE-02..10 |
| SCR-ACC-007 | `/me/security` | Đổi mật khẩu, 2FA, recovery codes | Customer Portal | ROLE-02..10 |
| SCR-ACC-008 | `/me/sessions` | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | Customer Portal | ROLE-02..10 |
| SCR-ACC-009 | `/me/activity` | Lịch sử hoạt động | Customer Portal | ROLE-02..10 |
| SCR-ACC-013 | `/invitations/:token` | Chấp nhận/từ chối lời mời | Customer Portal | User đã đăng nhập |
| SCR-ACC-018 | `/me/preferences` | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Customer Portal | ROLE-02..10 |
| SCR-ACC-019 | `/me/notification-settings` | Tùy chọn thông báo (loại × kênh) | Customer Portal | ROLE-02..10 |
| SCR-ACC-020 | `/me/account/close` | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | Customer Portal | ROLE-02..10 |
| SCR-EVT-001 | `/events` | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | Customer Portal | Mọi role |
| SCR-EVT-002 | `/events/:eventSlug` | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán, media, nghệ sĩ, nhà tài trợ, điều khoản, cơ sở vật chất, chia sẻ | Customer Portal | Mọi role |
| SCR-EVT-016 | `/` | Trang chủ: nổi bật, đang mở bán, sắp mở bán, sắp diễn ra, theo địa điểm | Customer Portal | Mọi role |
| SCR-EVT-017 | `/me/events` | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | Customer Portal | Mọi role đã đăng nhập |
| SCR-MAP-009 | Không có route riêng | Seat Map Viewer / Customer Seat Viewer (component dùng chung) | Customer Portal (nhúng trong SCR-BKG-001 `/events/:eventSlug/performances/:performanceId/seats`); nhúng ở SCR-MAP-007, SCR-MAP-008, SCR-MAP-010 | Mọi role |
| SCR-MAP-017 | Không có route riêng (`/events/:eventSlug/performances/:performanceId/seats`, query `?seat=B-12&budgetMax=&tiers=`) | Thanh lọc, tìm ghế và thẻ thông tin ghế | Customer Portal (nhúng trong SCR-BKG-001 cùng SCR-MAP-009) | Guest, Customer; Staff (tìm ghế ở SCR-MAP-007) |
| SCR-BKG-001 | `/events/{eventSlug}/performances/{performanceId}/seats` | Chọn ghế (ghế có số + khu đứng) | Customer Portal | Guest (xem), Customer |
| SCR-BKG-002 | `/checkout/{holdId}` | Giỏ hàng & checkout (giỏ → người tham dự → xác nhận) | Customer Portal | Customer |
| SCR-BKG-003 | `/me/orders/{orderId}` | Chi tiết đơn | Customer Portal | Customer |
| SCR-BKG-004 | `/me/orders` | Lịch sử mua vé | Customer Portal | Customer |
| SCR-BKG-005 | — | Thanh đếm ngược + modal trạng thái hold | Customer Portal (thành phần toàn cục) | Customer |
| SCR-WRM-001 | `/events/:eventSlug/performances/:performanceId/queue` | Phòng chờ | Customer Portal | Guest, Customer |
| SCR-WRM-002 | `/events/:eventSlug/performances/:performanceId/queue/admitted` | Đến lượt bạn | Customer Portal | Customer (Guest → đăng nhập) |
| SCR-SSA-001 | `/events/{eventSlug}/performances/{performanceId}/seats?panel=suggest` | Panel "Gợi ý chỗ ngồi" | Customer Portal | Customer |
| SCR-SSA-002 | cùng route, `&requestId={id}` | Phương án trên sơ đồ | Customer Portal | Customer |
| SCR-SSA-003 | `/events/{eventSlug}/performances/{performanceId}/seats/compare?requestId=&options=` | So sánh phương án | Customer Portal | Customer |
| SCR-SSA-008 | Dialog trên route của SCR-SSA-002/003 (`&dialog=recheck`) | Dialog "Ghế vừa thay đổi" (kiểm tra lại & phương án thay thế) | Customer Portal | Customer |
| SCR-PRC-007 | `/checkout/:holdId` (panel "Giá và ưu đãi") | — | Customer Portal | CU |
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | — | Customer Portal (công khai) | Tất cả |
| SCR-PRC-018 | `/me/orders/:orderId` (panel "Giá đã chốt") | — | Customer Portal | CU |
| SCR-PAY-001 | `/me/wallet` | — | Customer Portal | Customer |
| SCR-PAY-002 | `/checkout/:orderId/payment` | — | Customer Portal | Customer |
| SCR-PAY-003 | `/me/transactions` | — | Customer Portal | Customer |
| SCR-PAY-004 | `/me/orders/:orderId/refund` | — | Customer Portal | Customer |
| SCR-PAY-017 | `/checkout/:orderId/payment/:paymentId` | — | Customer Portal | Customer |
| SCR-PAY-018 | `/me/receipts/:receiptNo` | — | Customer Portal | Customer (Accountant/Organizer xem cùng component trong portal của mình) |
| SCR-PAY-019 | `/me/refunds/:refundId` | — | Customer Portal | Customer |
| SCR-TKT-001 | `/me/tickets` | — | Customer Portal | Customer |
| SCR-TKT-002 | `/me/tickets/:ticketId` | — | Customer Portal | Customer |
| SCR-TKT-003 | `/me/tickets/:ticketId/transfer` | — | Customer Portal | Customer |
| SCR-TKT-013 | `/me/tickets/transfers` | — | Customer Portal | Customer |
| SCR-TKT-014 | `/me/tickets/:ticketId/entry-guide` | — | Customer Portal | Customer |
| SCR-TKT-019 | `/me/support` | — | Customer Portal | Customer |
| SCR-TKT-020 | `/me/support/new` | — | Customer Portal | Customer |
| SCR-TKT-021 | `/me/support/:caseId` | — | Customer Portal | Customer |
| SCR-RSL-001 | `/events/{eventSlug}/performances/{performanceId}/resale` | Marketplace vé bán lại của suất diễn | Customer Portal | Guest, Customer |
| SCR-RSL-002 | `/resale/listings/{listingId}` | Chi tiết listing | Customer Portal | Guest, Customer |
| SCR-RSL-003 | `/me/tickets/{ticketId}/resell` | Đăng bán vé | Customer Portal | Customer |
| SCR-RSL-004 | `/me/listings` (trước: `/me/resale`) | Listing & bán lại của tôi | Customer Portal | Customer |
| SCR-RSL-005 | `/checkout/resale/{transactionId}` | Thanh toán mua lại | Customer Portal | Customer |
| SCR-RSL-006 | `/resale/transactions/{transactionId}` (trước: `/me/resale/transactions/{transactionId}`) | Chi tiết giao dịch & tranh chấp | Customer Portal | Customer |
| SCR-RSL-016 | `/resale` | Sàn vé bán lại (toàn sàn) | Customer Portal | Guest, Customer |
| SCR-AIM-011 | `/events` (component) | Khối "Gợi ý cho bạn" | Customer Portal | Customer, Guest |
| SCR-AIM-020 | `/events/{eventSlug}` (component trong SCR-EVT-002) | Khối "Sự kiện tương tự" | Customer Portal | Guest, Customer |
| SCR-AIM-021 | `/events/{eventSlug}/performances/{performanceId}/seats` (component trong SCR-BKG-001) | Gợi ý khu vực khi chọn ghế | Customer Portal | Guest, Customer |
| SCR-RCV-008 | `/me/recovery-offers/:offerId` | — | Customer Portal | Customer (owner) |
| SCR-OPS-012 | `/me/notifications` | Notification Inbox | Customer Portal | Mọi người dùng đã đăng nhập |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-GSO-001 | `/events/{eventSlug}/performances/{performanceId}/best-available` | Yêu cầu "Chỗ tốt nhất" | Customer Portal | CUSTOMER |
| SCR-GSO-002 | `/me/allocations/{itemId}` | Kết quả phân bổ của tôi | Customer Portal | CUSTOMER |
| SCR-FAE-003 | `/events/:eventSlug/lotteries/:drawId` | — | Customer Portal | G (xem), CU |
| SCR-FAE-004 | `/me/lotteries` | — | Customer Portal | CU |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-015 | `/me/appeals` | — | Customer Portal | CU |
| SCR-FAE-016 | `/me/access-status` | — | Customer Portal | CU |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |
| SCR-REC-001 | `/events/:eventSlug/performances/:performanceId/seats` (panel trong trang chọn ghế) | Panel "Ghế gợi ý cho bạn" | Customer Portal | Customer, Guest |
| SCR-REC-002 | Cùng route, `?option=:optionId` | Drawer "Vì sao gợi ý?" | Customer Portal | Customer, Guest |
| SCR-REC-003 | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare?options=a,b,c` | So sánh phương án | Customer Portal | Customer, Guest |
| SCR-REC-004 | `/me/preferences/seating` (tab "Lịch sử gợi ý") | Sở thích chỗ ngồi | Customer Portal | Customer |
| SCR-REC-008 | Cùng route trang chọn ghế, `?whatif=:scenario` (drawer) | Thử tình huống (What-if) | Customer Portal | Customer, Guest |

### Organizer Portal (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-010 | `/organizer/organization/new` | Đăng ký tổ chức | Organizer Portal | Customer |

## 8. Use Cases

Tổng: **104 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-003 | Đăng xuất | User đã đăng nhập |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập |
| UC-ACC-009 | Đăng ký tổ chức và Admin duyệt | Customer (người đăng ký → Organizer), Admin |
| UC-ACC-014 | Xem lịch sử hoạt động | User đã đăng nhập; Admin (hỗ trợ) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| UC-ACC-018 | Tự khóa hoặc xóa tài khoản | Customer |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| UC-EVT-008 | Hoãn và dời lịch | Organizer; Customer; MOD-04/05/10/11 |
| UC-EVT-012 | Khám phá sự kiện công khai | Guest, Customer |
| UC-EVT-013 | Khám phá, tìm kiếm, lưu và theo dõi sự kiện | Guest, Customer, Admin (đặt nổi bật), MOD-14 (gửi thông báo) |
| UC-EVT-018 | Xử lý khách hàng bị ảnh hưởng khi đổi/hủy suất | Organizer, Customer (chủ vé hiện tại), MOD-12 RCV, MOD-08 PAY, MOD-14 |
| UC-MAP-010 | Tải sơ đồ cho suất diễn | Guest, Customer; System (MOD-02 gắn version, MOD-04 sinh tồn kho) |
| UC-MAP-019 | Khách xem sơ đồ realtime và chọn ghế | Guest, Customer |
| UC-BKG-001 | Chọn và giữ ghế | Customer (chính); MOD-05 (verify token) |
| UC-BKG-002 | Giải phóng ghế | Customer |
| UC-BKG-003 | Tạo đơn hàng | Customer |
| UC-BKG-004 | Hủy đơn chờ thanh toán | Customer |
| UC-BKG-005 | Hết hạn hold | System (sweeper), Customer (nhận thông báo) |
| UC-BKG-006 | Thanh toán sát hạn và thanh toán muộn | Customer, MOD-08, System |
| UC-BKG-007 | Theo dõi sơ đồ ghế thời gian thực | Customer, Guest |
| UC-BKG-008 | Dùng hold trên nhiều tab / thiết bị | Customer |
| UC-BKG-009 | Tra cứu trạng thái hold / đơn / tồn kho | Customer, Organizer, Operator, Accountant |
| UC-BKG-014 | Giữ vé khu đứng | Customer |
| UC-BKG-015 | Giữ nhóm ghế nguyên vẹn | Customer |
| UC-BKG-016 | Đổi ghế trong giỏ | Customer |
| UC-BKG-017 | Checkout: người tham dự, voucher, xác nhận | Customer; MOD-07 (áp voucher/giá); MOD-08 (fee policy, thanh toán) |
| UC-BKG-018 | Lịch sử và tìm kiếm đơn | Customer, Organizer, Operator |
| UC-BKG-021 | Khôi phục sau tải lại trang / sự cố máy chủ | Customer, System |
| UC-WRM-001 | Tham gia phòng chờ và nhận số thứ tự | Guest, Customer; System |
| UC-WRM-002 | Theo dõi vị trí và thời gian chờ | Guest, Customer |
| UC-WRM-003 | Được tiếp nhận và nhận admission token | Customer (Guest phải đăng nhập); System |
| UC-WRM-004 | Kết nối lại sau khi mất kết nối | Guest, Customer; System |
| UC-WRM-006 | Rời hàng đợi | Guest, Customer |
| UC-WRM-012 | Bỏ lượt và quay lại hàng | Guest, Customer; System |
| UC-WRM-015 | Tham gia hàng đợi có điều kiện tư cách | Customer |
| UC-WRM-016 | Nhận thông báo đến lượt | Customer, Guest; System (WRM, MOD-14 Notification Center) |
| UC-SSA-001 | Nhận gợi ý ghế cho nhóm | Customer (chính); MOD-04, MOD-05, MOD-03 (phụ) |
| UC-SSA-002 | So sánh phương án và giữ ghế | Customer; MOD-04 |
| UC-SSA-003 | Chấm điểm lựa chọn thủ công | Customer |
| UC-SSA-009 | Xem phương án thay thế | Customer |
| UC-SSA-010 | Kiểm tra lại và giữ phương án | Customer; MOD-04 (phụ) |
| UC-PRC-004 | Báo giá và khóa giá khi giữ ghế | Customer; System (BKG) |
| UC-PRC-005 | Xem lịch sử giá | Customer, Guest, Organizer, Accountant, Analyst |
| UC-PRC-008 | Áp ưu đãi khi tạo đơn | Customer; System (BKG gọi PRC) |
| UC-PRC-016 | Xem chi tiết giá và phí trước thanh toán | Customer |
| UC-PRC-017 | Chụp ảnh giá khi tạo đơn và bảo vệ giá đơn | System (BKG gọi PRC); Customer, Accountant (xem) |
| UC-PAY-001 | Nạp tiền vào ví giả lập | Customer; `SimulatedProvider` |
| UC-PAY-002 | Thanh toán đơn hàng | Customer; MOD-04; `SimulatedProvider` |
| UC-PAY-003 | Xử lý thanh toán thành công muộn | Hệ thống (PAY, MOD-04), Customer (nhận thông báo) |
| UC-PAY-004 | Khách yêu cầu hoàn tiền | Customer; Accountant (nếu cần duyệt) |
| UC-PAY-009 | Thu / hoàn phí chuyển nhượng | MOD-09 (gọi), Customer (người chuyển) |
| UC-PAY-012 | Xem lịch sử giao dịch | Customer, Organizer, Accountant, Operator, Admin |
| UC-PAY-015 | Xem ví, số dư khả dụng và đang giữ | Customer |
| UC-PAY-017 | Thanh toán đơn có voucher | Customer; MOD-07 (voucher), MOD-04 (đơn) |
| UC-PAY-018 | Tạo, xác nhận và theo dõi yêu cầu thanh toán | Customer; MOD-04; `SimulatedProvider`; job hết hạn |
| UC-PAY-020 | Xem và tải biên nhận | Customer; Accountant, Organizer (scope) |
| UC-PAY-021 | Kiểm tra điều kiện hoàn và phí hủy | Customer; Organizer (cấu hình bậc phí) |
| UC-PAY-022 | Theo dõi tiến độ hoàn tiền | Customer; Accountant, Operator, Organizer |
| UC-TKT-001 | Phát hành vé tự động | Hệ thống (consumer), Customer (nhận) |
| UC-TKT-002 | Xem vé và mã QR | Customer |
| UC-TKT-003 | Tải vé PDF | Customer |
| UC-TKT-005 | Chuyển nhượng vé | Customer (người chuyển), Customer (người nhận), MOD-08 |
| UC-TKT-006 | Cấp lại vé | Customer (Phase 2 mở rộng), Operator, Admin (tranh chấp), MOD-12 |
| UC-TKT-008 | Xem lịch sử sở hữu | Customer, Organizer, Operator, Admin |
| UC-TKT-012 | Nhận hoặc từ chối chuyển nhượng | Customer (người nhận), Customer (người chuyển — nhận thông báo), MOD-08 |
| UC-TKT-013 | Cập nhật người tham dự | Customer (chủ vé) |
| UC-TKT-014 | Yêu cầu hoàn vé từ "Vé của tôi" | Customer, MOD-08 |
| UC-TKT-018 | Tạo yêu cầu hỗ trợ / khiếu nại | Customer; Staff (tạo hộ tại quầy) |
| UC-TKT-019 | Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator, Admin (cấp 3), Customer |
| UC-RSL-001 | Đăng bán vé | Customer (seller); System; TKT |
| UC-RSL-002 | Tìm và xem vé bán lại | Guest, Customer |
| UC-RSL-004 | Mua vé bán lại | Customer (buyer); System; PAY; TKT |
| UC-RSL-005 | Hủy listing / hủy giao dịch | Customer (seller hoặc buyer) |
| UC-RSL-007 | Giải quyết tranh chấp | Customer (bên mở); Admin (xử lý); Accountant (duyệt) |
| UC-RSL-011 | Kiểm tra điều kiện và áp chính sách chuyển nhượng | Customer (chủ vé); Organizer (cấu hình); System — MOD-09 TKT khi chuyển nhượng/tặng (WF17, WF18) |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer; Staff/Operator xử lý yêu cầu hỗ trợ (MOD-09); Admin; Accountant (engine phê duyệt MOD-01) |
| UC-AIM-009 | Nhận gợi ý sự kiện | Customer; Guest |
| UC-AIM-014 | Nhận gợi ý sự kiện tương tự và khu vực ngồi | Customer; Guest; MOD-18 REC (consumer tín hiệu) |
| UC-RCV-007 | Khách phản hồi đề xuất | Customer (chủ vé hiện tại) |
| UC-RCV-019 | Đổi địa điểm suất diễn | Primary: Organizer, Operator; Secondary: Customer, MOD-02, MOD-04, MOD-09 |
| UC-RCV-020 | Điều phối hoãn/hủy sự kiện và suất diễn | Primary: System; Secondary: Customer, Operator, Accountant, MOD-02, MOD-08 |
| UC-RCV-021 | Xử lý thanh toán thành công nhưng chưa có vé | Primary: System; Secondary: Customer, Operator, MOD-08, MOD-04, MOD-09 |
| UC-RCV-022 | Khắc phục sai lệch dữ liệu đặt vé | Primary: Operator; Secondary: Accountant (duyệt hành động tiền), Customer, MOD-20 TTM |
| UC-RCV-023 | Khách yêu cầu phương án khác và tính lại tăng dần | Primary: Customer; Secondary: System (solver), Organizer/Accountant (khi vượt phạm vi đã duyệt) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-GSO-001 | Gửi yêu cầu "chỗ tốt nhất" | Customer (chính); MOD-05 (xác minh admission) |
| UC-GSO-007 | Xem và phản hồi kết quả | Customer; MOD-04, MOD-08 |
| UC-FAE-003 | Đăng ký tham gia lottery | Customer |
| UC-FAE-005 | Công bố và kiểm chứng kết quả | Organizer (công bố), Customer, Guest (kiểm chứng) |
| UC-FAE-018 | Hoàn tất xác minh bổ sung | Customer |
| UC-FAE-019 | Gửi và theo dõi khiếu nại | Customer |
| UC-FAE-023 | Xem quy tắc công khai và tham gia pre-queue | Guest, Customer |
| UC-REC-001 | Thiết lập hồ sơ sở thích | Customer |
| UC-REC-002 | Điều chỉnh trọng số cá nhân | Customer |
| UC-REC-004 | Nhận Top-K gợi ý | Customer; Guest (preset mặc định) |
| UC-REC-005 | Xem phân rã điểm và giải thích | Customer |
| UC-REC-006 | So sánh phương án | Customer |
| UC-REC-007 | Chọn phương án và giữ ghế | Customer; BKG |
| UC-REC-011 | Xem lý do không có phương án | Customer, Guest |
| UC-REC-012 | Điều chỉnh ưu tiên và tính lại | Customer; Guest (chỉ đổi preset) |
| UC-REC-013 | Thử kịch bản What-if | Customer, Guest |

## 9. Permissions

Tổng: **102 permission không-Deny** / 473 (còn hiệu lực: 101; Deprecated: 1; đặc thù còn hiệu lực: 67). Phân bố sau chuẩn hóa: Allow 12, Own 89, Conditional 1; Deny: 371. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

**MOD-01 ACC — Account & Identity Management** ([nguồn](../06-modules/01-account-identity/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-ACC-002 | `auth.login` | Đăng nhập | Own | Có |
| PERM-ACC-003 | `auth.logout.own` | Đăng xuất | Own | Có |
| PERM-ACC-004 | `email.verify.own` | Xác thực email | Own | Có |
| PERM-ACC-005 | `password.reset` | Quên/đặt lại mật khẩu bằng token | Own | Có |
| PERM-ACC-006 | `password.change.own` | Đổi mật khẩu | Own | Có |
| PERM-ACC-007 | `profile.read.own` | Xem hồ sơ | Own | Không |
| PERM-ACC-008 | `profile.update.own` | Sửa hồ sơ | Own | Có |
| PERM-ACC-009 | `mfa.manage.own` | Quản lý 2FA | Own | Có |
| PERM-ACC-010 | `session.manage.own` | Quản lý phiên | Own | Có |
| PERM-ACC-011 | `device.manage.own` | Quản lý thiết bị | Own | Có |
| PERM-ACC-012 | `activity.read.own` | Xem lịch sử hoạt động của mình | Own | Không |
| PERM-ACC-013 | `organization.create` | Đăng ký tổ chức | Allow | Có |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Own | Không |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Own | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-002 | `seat.hold` | Giữ ghế (hold CUSTOMER) | Own | Không |
| PERM-BKG-003 | `seat.release.own` | Giải phóng hold/ghế của mình | Own | Không |
| PERM-BKG-004 | `booking.create` | Tạo đơn từ hold | Own | Không |
| PERM-BKG-005 | `booking.cancel.own` | Hủy đơn chờ thanh toán | Own | Không |
| PERM-BKG-006 | `booking.read.own` | Xem hold/đơn của mình | Own | Không |
| PERM-BKG-021 | `booking.checkout.own` | Hoàn tất checkout của mình (người tham dự, voucher, xác nhận) | Own | Không |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-001 | `queue.join` | Tham gia hàng đợi | Allow | Không |
| PERM-WRM-002 | `queue_entry.read.own` | Xem entry của mình (vị trí, ETA) | Own | Không |
| PERM-WRM-003 | `queue_entry.leave.own` | Rời hàng đợi | Own | Không |
| PERM-WRM-004 | `admission_token.claim.own` | Claim admission token | Own | Không |
| PERM-WRM-013 | `queue_entry.recall.own` | Quay lại hàng sau khi bỏ lượt (recall) | Own | Không |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-001 | `allocation.suggest` | Yêu cầu gợi ý ghế | Own | Không |
| PERM-SSA-002 | `allocation.evaluate` | Chấm điểm lựa chọn thủ công | Own | Không |
| PERM-SSA-003 | `allocation_request.read.own` | Xem/so sánh request của mình | Own | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-010 | `price_quote.create.own` | Báo giá giỏ hàng | Own | Không |
| PERM-PRC-016 | `voucher.apply.own` | Áp dụng voucher cho đơn của mình | Own | Có |
| PERM-PRC-017 | `voucher.read.own` | ~~Xem voucher được gán cho mình~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Own | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Own | Có |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-001 | `wallet.read.own` | wallet · read | Own | Không |
| PERM-PAY-002 | `wallet.topup.own` | wallet · topup | Own | Có |
| PERM-PAY-003 | `payment.create.own` | payment · create | Own | Có |
| PERM-PAY-004 | `payment.read.own` | payment · read | Own | Không |
| PERM-PAY-008 | `refund.request.own` | refund · request | Own | Có |
| PERM-PAY-011 | `refund.read.own` | refund · read | Own | Không |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-001 | `ticket.read.own` | ticket · read | Own | Không |
| PERM-TKT-004 | `ticket.qr.own` | ticket · qr | Own | Không |
| PERM-TKT-005 | `ticket.download_pdf.own` | ticket · download_pdf | Own | Có |
| PERM-TKT-006 | `ticket.transfer.own` | ticket · transfer | Own | Có |
| PERM-TKT-007 | `ticket.reissue.own` | ticket · reissue | Own | Có |
| PERM-TKT-010 | `ticket_ownership.read` | ticket_ownership · read | Own | Có |
| PERM-TKT-019 | `ticket.attendee.update.own` | ticket · update_attendee | Own | Có |
| PERM-TKT-020 | `ticket.email.resend.own` | ticket · resend_email | Own | Có |
| PERM-TKT-021 | `ticket.transfer.respond.own` | ticket_transfer · accept/decline | Own | Có |
| PERM-TKT-027 | `support_case.manage.own` | support_case · create/reply/attach/withdraw/reopen/rate | Own | Có |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-001 | `resale_listing.create.own` | Tạo listing | Own | Có |
| PERM-RSL-002 | `resale_listing.cancel.own` | Hủy listing | Own | Có |
| PERM-RSL-003 | `resale_listing.update.own` | Sửa giá listing | Own | Có |
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-005 | `resale_listing.read.own` | Xem listing của mình | Own | Không |
| PERM-RSL-009 | `resale_listing.purchase` | Mua listing | Conditional | Có |
| PERM-RSL-010 | `resale_transaction.read.own` | Xem giao dịch của mình | Own | Không |
| PERM-RSL-011 | `resale_transaction.cancel.own` | Hủy giao dịch chưa thanh toán | Own | Có |
| PERM-RSL-014 | `dispute.create.own` | Mở tranh chấp | Own | Có |
| PERM-RSL-015 | `dispute.read` | Xem tranh chấp | Own | Có |
| PERM-RSL-021 | `transfer_eligibility.read.own` | Kiểm tra điều kiện chuyển nhượng | Own | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-012 | `event_recommendation.read.own` | Gợi ý cá nhân hóa | Own | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Own | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Own | Có |
| PERM-RCV-016 | `recovery_offer.read.own` | Xem đề xuất của mình | Own | Không |
| PERM-RCV-017 | `recovery_offer.respond.own` | Phản hồi đề xuất | Own | Có |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-001 | `allocation_batch_item.submit.own` | Gửi yêu cầu vào batch | Own | Không |
| PERM-GSO-002 | `allocation_batch_item.withdraw.own` | Rút yêu cầu | Own | Không |
| PERM-GSO-003 | `allocation_batch_item.read.own` | Xem kết quả của mình | Own | Không |
| PERM-GSO-004 | `allocation_batch_item.respond.own` | Chấp nhận / từ chối kết quả | Own | Có |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-007 | `draw_entry.register.own` | Đăng ký / rút đăng ký lottery | Own | Có |
| PERM-FAE-008 | `draw_entry.read.own` | Xem entry và kết quả của mình | Own | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |
| PERM-FAE-019 | `purchase_allowance.read.own` | Xem hạn mức mua còn lại của mình | Own | Không |
| PERM-FAE-024 | `access_status.read.own` | Xem trạng thái truy cập (hạn chế, xác minh) của mình | Own | Không |
| PERM-FAE-025 | `verification_challenge.respond.own` | Hoàn tất thử thách xác minh bổ sung | Own | Có |
| PERM-FAE-026 | `access_appeal.create.own` | Gửi khiếu nại, yêu cầu xem xét lại | Own | Có |
| PERM-FAE-027 | `access_appeal.read.own` | Xem khiếu nại của mình | Own | Không |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-001 | `recommendation_profile.read.own` | Xem hồ sơ sở thích của mình | Own | Không |
| PERM-REC-002 | `recommendation_profile.update.own` | Cập nhật hồ sơ/trọng số của mình | Own | Có |
| PERM-REC-003 | `recommendation_profile.delete.own` | Xóa hồ sơ của mình | Own | Có |
| PERM-REC-004 | `recommendation.request` | Yêu cầu gợi ý (xếp hạng, Top-K, chọn) | Allow | Không |
| PERM-REC-005 | `recommendation.explain.own` | Xem phân rã điểm, giải thích | Own | Không |
| PERM-REC-006 | `recommendation.compare.own` | So sánh phương án | Own | Không |
| PERM-REC-007 | `recommendation_log.read.own` | Xem lịch sử gợi ý của mình | Own | Không |
| PERM-REC-013 | `recommendation.what_if.own` | Thử kịch bản What-if trong phiên | Own | Không |

## 10. Hành động không được phép

Role có **371 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Giữ quá `hold.max_active_per_user_per_performance` = 1 hold/suất hoặc mua quá `order.max_tickets` = 6 vé/đơn — chỉ Organizer xin override (PERM-BKG-014, P1).
- Tự duyệt hoàn tiền: Customer chỉ **yêu cầu** (PERM-PAY-008); duyệt thuộc ACCOUNTANT (PERM-PAY-010 Deny với Customer).
- Bị đổi ghế của vé đã xác nhận khi chưa chấp nhận (INV-011) — ngược lại Customer cũng không tự chọn ghế thay thế ngoài các phương án đã duyệt.
- Đặt giá resale vượt trần `resale.max_price_ratio` (1,10 × giá gốc) hoặc trần nền tảng 1,20.
- Xem trạng thái nội bộ ghế (`holdId`, chủ hold) — PERM-BKG-001 trả trạng thái không gắn người.
- Mọi route nội bộ của tổ chức/nền tảng.

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Customer không có ô Approval Required, nhưng một số yêu cầu **đi vào hàng chờ duyệt của role khác**: yêu cầu hoàn tiền (PERM-PAY-008) chờ ACCOUNTANT (PERM-PAY-010) khi vượt ngưỡng `refund.approval_threshold_vnd`; tranh chấp resale (PERM-RSL-014) chờ ADMIN xử lý (PERM-RSL-016) và ACCOUNTANT duyệt phần hoàn tiền (PERM-RSL-017). Mua listing resale là `Conditional` (PERM-RSL-009).

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (2). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Allow | Admin duyệt (PERM-ACC-016) |
| PERM-PAY-008 | `refund.request.own` | Own | Theo ngưỡng BR-PAY-015 |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-01 GUEST | Nguồn gốc: Guest đăng ký → Customer |
| ROLE-06 ACCOUNTANT | Duyệt yêu cầu hoàn tiền của Customer |
| ROLE-07 OPERATOR | Lập phương án phục hồi, gửi recovery offer tới Customer |
| ROLE-03 ORGANIZER | Duyệt phương án phục hồi ảnh hưởng tới vé của Customer; cấu hình chính sách bán/hoàn tiền |
| ROLE-05 STAFF | Quét vé của Customer tại cổng, thấy tên che một phần |
| ROLE-09 ADMIN | Xử lý tranh chấp resale, khóa tài khoản gian lận |

```mermaid
flowchart LR
    CU["ROLE-02 Customer"] -->|"yêu cầu hoàn tiền"| AC["ROLE-06 Accountant"]
    OP["ROLE-07 Operator"] -->|"gửi recovery offer"| CU
    ORG["ROLE-03 Organizer"] -->|"duyệt phương án phục hồi"| OP
    ST["ROLE-05 Staff"] -->|"check-in vé"| CU
    CU -->|"mở tranh chấp resale"| AD["ROLE-09 Admin"]
```

## 13. User Journey

```mermaid
journey
    title Customer mua vé lúc mở bán và dự sự kiện
    section Vào bán
      Vào phòng chờ và nhận admission token: 3: Customer
      Nhận gợi ý ghế cho nhóm 4 người: 4: Customer
      Giữ ghế trong 5 phút: 3: Customer
    section Thanh toán
      Xem lại đơn và áp voucher: 4: Customer
      Thanh toán bằng ví mô phỏng: 4: Customer
      Nhận vé và QR động: 5: Customer
    section Trước suất diễn
      Nhận recovery offer khi khu ghế gặp sự cố: 2: Customer
      Chấp nhận ghế thay thế: 4: Customer
    section Ngày diễn
      Quét QR tại cổng: 5: Customer, Staff
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Hai tab cùng bấm "Giữ ghế" | Một hold thắng; tab kia nhận hold hiện có hoặc lỗi giới hạn 1 hold/suất | EC-BKG-006 |
| Thanh toán thành công sau khi hold hết hạn và ghế đã bán cho người khác | Không cấp vé trùng (INV-001); tự động hoàn tiền | EC-BKG-004, EC-PAY-003 |
| Bấm "Thanh toán" nhiều lần | Idempotency-Key, chỉ một payment `SUCCEEDED` (INV-004) | EC-PAY-001 |
| Bấm chấp nhận recovery offer đúng lúc hết hạn | Quyết định theo thời điểm server ghi nhận; không xử lý hai lần | EC-RCV-006 |
| Chuyển nhượng vé đồng thời với check-in | Một thao tác thắng theo version vé | EC-TKT-008 |
| Tài khoản bị khóa khi đang giữ ghế/đang thanh toán | Không tạo hold/đơn mới; vé đã có vẫn thuộc chủ (INV-007) | EC-ACC-005, EC-BKG-017 |

## 15. Yêu cầu Audit Log

Phần lớn hành động của Customer **không** ghi `audit_logs` (khối lượng lớn — domain event đủ truy vết): giữ ghế, tạo đơn, thanh toán. Ghi audit khi: chuyển nhượng/phát hành lại vé, yêu cầu hoàn tiền, mở tranh chấp, phản hồi recovery offer, thay đổi bảo mật tài khoản. Customer **không đọc** bảng audit; xem lịch sử hoạt động của mình qua PERM-ACC-012.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **43**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own` |
| MOD-07 PRC | PERM-PRC-016 `voucher.apply.own`, PERM-PRC-030 `price_snapshot.read` |
| MOD-08 PAY | PERM-PAY-002 `wallet.topup.own`, PERM-PAY-003 `payment.create.own`, PERM-PAY-008 `refund.request.own` |
| MOD-09 TKT | PERM-TKT-005 `ticket.download_pdf.own`, PERM-TKT-006 `ticket.transfer.own`, PERM-TKT-007 `ticket.reissue.own`, PERM-TKT-010 `ticket_ownership.read`, PERM-TKT-019 `ticket.attendee.update.own`, PERM-TKT-020 `ticket.email.resend.own`, PERM-TKT-021 `ticket.transfer.respond.own`, PERM-TKT-027 `support_case.manage.own` |
| MOD-10 RSL | PERM-RSL-001 `resale_listing.create.own`, PERM-RSL-002 `resale_listing.cancel.own`, PERM-RSL-003 `resale_listing.update.own`, PERM-RSL-009 `resale_listing.purchase`, PERM-RSL-011 `resale_transaction.cancel.own`, PERM-RSL-014 `dispute.create.own`, PERM-RSL-015 `dispute.read` |
| MOD-12 RCV | PERM-RCV-005 `affected_booking.read`, PERM-RCV-017 `recovery_offer.respond.own` |
| MOD-15 GSO | PERM-GSO-004 `allocation_batch_item.respond.own` |
| MOD-16 FAE | PERM-FAE-007 `draw_entry.register.own`, PERM-FAE-025 `verification_challenge.respond.own`, PERM-FAE-026 `access_appeal.create.own` |
| MOD-18 REC | PERM-REC-002 `recommendation_profile.update.own`, PERM-REC-003 `recommendation_profile.delete.own` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Mọi quyền ghi của Customer có scope Own; truy cập tài nguyên người khác trả 404.
- Không có ưu tiên nhờ role khác mình giữ: chú thích `Deny¹` (BKG, WRM, SSA, GSO, REC) bảo đảm Organizer/Admin mua vé như mọi khách.
- SoD gián tiếp: Customer yêu cầu — Accountant duyệt hoàn tiền (SOD-01); Customer chấp nhận — Operator chỉ thực thi phương án đã được Organizer duyệt (SOD-02, INV-011).
- Quyền mua/sở hữu của role 03–10 được ghi thống nhất là `Deny¹` ở mọi module (đã xử lý MT-02): role đó không tự cấp quyền, người dùng mua qua CUSTOMER ngầm định.

- Phạm vi phát hành: Phase 1 (tài khoản, khám phá sự kiện) → Phase 2 (giữ ghế, thanh toán, vé, check-in) → Phase 3 (gợi ý ghế) → Phase 4 (bán lại, offer phục hồi, giá động). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

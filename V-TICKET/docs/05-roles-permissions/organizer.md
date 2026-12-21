# ROLE-03 ORGANIZER — Ban tổ chức

> Đặc tả role **ORGANIZER**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-03 |
| Mã role | `ORGANIZER` |
| Tên tiếng Việt | Ban tổ chức |
| Alias đặc tả v2 | R03 Organizer — Ban tổ chức ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Organizer Portal — `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`); dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Thành viên tổ chức |
| Scope gán | ORGANIZATION |
| Phạm vi phát hành | Phase 1 — kết quả mong đợi của Phase 1 là Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế và cấu hình mở bán ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) |
| Thống kê | 19 module · 255 feature · 132 màn hình · 149 use case · 225 permission không-Deny còn hiệu lực · 138 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R03):** quyền hạn chính — Tạo, cấu hình và quản lý sự kiện. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Đại diện tổ chức bán vé: tạo và cấu hình sự kiện, suất diễn, hạng vé, chính sách bán/hoàn tiền, phòng chờ, chính sách phân phối công bằng, bảng giá; quản lý thành viên và phân công Staff; duyệt nghiệp vụ phương án phục hồi cho sự kiện của mình.

## 3. Trách nhiệm

- Giữ thông tin sự kiện chính xác trước khi nộp duyệt (PERM-EVT-005); không công khai khi chưa được ADMIN duyệt.
- Thiết kế/publish sơ đồ ghế từ Phase 1 (PERM-MAP-001..005, Seat Map Studio `/organizer/studio/...`), gắn version `PUBLISHED` vào suất diễn.
- Cấu hình phòng chờ, sales phase, access policy **trước** khi mở bán (SOD-07).
- Mời thành viên, cấp role trong tổ chức, phân công Staff theo suất/cổng (PERM-ACC-019/021, PERM-TKT-015).
- Duyệt nghiệp vụ phương án phục hồi kịp thời (PERM-RCV-010).
- Bảo đảm tổ chức luôn còn ≥ 1 Organizer `ACTIVE` (BR-ACC-020).
- **Bổ sung theo đặc tả v2:** Quản lý nội dung sự kiện, vé mời, khuyến mãi/voucher (PERM-EVT-031, 034, 035 — Promotion Management chuyển về MOD-02), giữ ghế `RESERVED` và phát hành vé mời (PERM-BKG-018, PERM-BKG-019).
- **Bổ sung theo đặc tả v2:** Gửi yêu cầu đổi sơ đồ đã mở bán (PERM-MAP-015, loại `SEAT_MAP_CHANGE`), chính sách định giá (PERM-PRC-021/022), đề xuất đưa cấu hình mô phỏng vào sự kiện thật (PERM-TWN-014) — tất cả qua engine phê duyệt MOD-01; duyệt yêu cầu của người khác qua PERM-ACC-052 khi policy giao cho Organizer.

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Sự kiện, suất, hạng vé, sales phase, chính sách, venue của tổ chức | Organization — đọc/ghi |
| Seat map và version của venue thuộc tổ chức | Organization — đọc/ghi (Phase 1) |
| Đơn, thanh toán, hoàn tiền, vé của sự kiện tổ chức | Organization — đọc; họ tên người mua đầy đủ, email/SĐT che (data-protection §3) |
| Báo cáo doanh thu, dự báo, phân mảnh, mô phỏng của tổ chức | Organization — đọc |
| Thành viên và role assignment của tổ chức | Organization — đọc/ghi |
| Dữ liệu tổ chức khác, sổ cái, audit trail nền tảng | Không |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **19/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 36 | 17 | Allow | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 29 | 25 | Org | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 15 | 14 | Org | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 8 | 7 | Org | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 5 | 5 | Org | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 6 | 6 | Org | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 17 | 15 | Org | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 9 | 9 | Org | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 12 | 12 | Org | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 4 | 3 | Org | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 10 | 8 | Org | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 14 | 14 | Org | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 13 | 13 | Org | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 15 | 13 | Org | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 11 | 11 | Org | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 4 | 4 | Org | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 14 | 14 | Org | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 TTM | Transaction Time Machine | Phase 5 | 1 | 1 | Org | [roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md) |

## 6. Chức năng

Tổng: **255 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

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
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor, Permission |
| FEAT-ACC-014 | Phân quyền | Phase 1 | Actor, Permission |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor |
| FEAT-ACC-024 | Chuyển quyền quản lý tổ chức | Phase 1 | Actor, Permission |
| FEAT-ACC-025 | Quản lý role & permission | Phase 1 | Actor, Permission |
| FEAT-ACC-026 | Lịch sử thay đổi quyền | Phase 1 | Actor, Permission |
| FEAT-ACC-027 | Quản lý tài khoản vi phạm | Phase 1 (nguồn tự động từ MOD-16/MOD-11 khi có ở Phase 4/5) | Actor, Permission |
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 | Actor, Permission |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | Actor, Permission |
| FEAT-EVT-001 | Tạo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-002 | Chỉnh sửa sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-003 | Sao chép sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Actor, Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Actor, Permission |
| FEAT-EVT-006 | Quản lý hạng vé (kèm giá theo suất) | Phase 1 | Actor, Permission |
| FEAT-EVT-007 | Quản lý số lượng vé | Phase 1 | Actor, Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Actor, Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Actor, Permission |
| FEAT-EVT-010 | Quản lý các đợt mở bán (kèm tạm dừng cấp sự kiện) | Phase 1 | Actor, Permission |
| FEAT-EVT-011 | Duyệt sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-012 | Công khai sự kiện (kèm chi tiết, chia sẻ) | Phase 1 | Actor, Permission |
| FEAT-EVT-013 | Hoãn sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-014 | Hủy sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-015 | Kết thúc và lưu trữ sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-021 | Media và nội dung mô tả sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-022 | Quản lý danh mục sự kiện | Phase 1 | Actor |
| FEAT-EVT-023 | Nghệ sĩ, diễn giả và nhà tài trợ | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Actor, Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Actor, Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Actor, Permission |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | Actor, Permission |
| FEAT-EVT-028 | Loại vé: miễn phí, nhóm, thành viên, Early Bird | Phase 1 | Actor, Permission |
| FEAT-EVT-029 | Vé mời | Phase 1 (phát hành cần MOD-04/MOD-09 Phase 2) | Actor, Permission |
| FEAT-EVT-030 | Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng | Phase 1 | Actor, Permission |
| FEAT-EVT-031 | Loại đợt mở bán, quota theo đợt và chuyển vé còn lại | Phase 1 | Actor, Permission |
| FEAT-EVT-032 | Chương trình khuyến mãi và mã giảm giá | Phase 1 (áp dụng: lát cắt MOD-07 ở Phase 2) | Actor, Permission |
| FEAT-EVT-033 | Loại ưu đãi và đối tượng áp dụng | Phase 1 | Actor, Permission |
| FEAT-EVT-034 | Giới hạn lượt, ngân sách và điều kiện kết hợp mã | Phase 1 | Actor, Permission |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | Actor, Permission |
| FEAT-MAP-001 | Thiết kế sân khấu | Phase 1 | Actor, Permission |
| FEAT-MAP-002 | Thiết kế khán đài | Phase 1 | Actor, Permission |
| FEAT-MAP-003 | Tạo hàng ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-004 | Tự động sinh ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-005 | Đánh số ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-006 | Sinh ghế vòng cung | Phase 1 | Actor, Permission |
| FEAT-MAP-007 | Khu vực VIP | Phase 1 | Actor, Permission |
| FEAT-MAP-008 | Khu vực đứng | Phase 1 | Actor, Permission |
| FEAT-MAP-009 | Lối đi | Phase 1 | Actor, Permission |
| FEAT-MAP-010 | Vật cản | Phase 1 | Actor, Permission |
| FEAT-MAP-011 | Khu vực hỗ trợ tiếp cận | Phase 1 | Actor, Permission |
| FEAT-MAP-012 | Drag and Drop | Phase 1 | Actor, Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Actor, Permission |
| FEAT-MAP-014 | Rotate và Resize | Phase 1 | Actor, Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Actor, Permission |
| FEAT-MAP-016 | Copy/Paste | Phase 1 | Actor, Permission |
| FEAT-MAP-017 | Undo/Redo | Phase 1 | Actor, Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Actor, Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Actor, Permission |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Actor, Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Actor, Permission |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Actor, Permission |
| FEAT-MAP-023 | Publish phiên bản sơ đồ | Phase 1 | Actor, Permission |
| FEAT-MAP-025 | Thay đổi bố cục khi đang bán | Phase 2 (đánh giá) · Phase 4 (luồng MOD-12) | Actor, Permission |
| FEAT-MAP-026 | Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | Phase 1 | Actor, Permission |
| FEAT-MAP-027 | Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | Phase 1 | Actor, Permission |
| FEAT-MAP-028 | Cổng ra vào | Phase 1 | Actor, Permission |
| FEAT-MAP-029 | Group/Ungroup và căn chỉnh đối tượng | Phase 1 | Actor, Permission |
| FEAT-MAP-030 | Khóa đối tượng và quản lý layer | Phase 1 | Actor, Permission |
| FEAT-MAP-031 | Vùng giá (price zone) | Phase 1 | Actor, Permission |
| FEAT-MAP-032 | Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | Phase 1 | Actor, Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Actor, Permission |
| FEAT-MAP-034 | Khôi phục phiên bản an toàn | Phase 1 | Actor, Permission |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 | Actor, Permission |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Actor, Permission |
| FEAT-BKG-016 | Khóa / mở khóa ghế suất diễn | Phase 2 | Actor, Permission |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Phase 2 | Actor, Permission |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Phase 2 | Actor, Permission |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | Actor, Permission |
| FEAT-BKG-029 | Phát hành vé mời từ ghế RESERVED | Phase 2 | Actor, Permission |
| FEAT-WRM-009 | Điều chỉnh tốc độ và tham số vận hành | Phase 2 | Actor, Permission |
| FEAT-WRM-010 | Dashboard hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-011 | Cấu hình và vòng đời phòng chờ | Phase 2 | Actor, Permission |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | Phase 2 | Permission |
| FEAT-WRM-016 | Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16 sẵn sàng (Phase 4) | Actor, Permission |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi MOD-16 sẵn sàng (Phase 4) | Actor, Permission |
| FEAT-WRM-018 | Thời gian chờ tối đa | Phase 2 | Actor, Permission |
| FEAT-SSA-008 | Hạn chế ghế lẻ | Phase 3 | Actor, Permission |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Phase 3 | Actor, Permission |
| FEAT-SSA-012 | Tạm dừng/mở lại gợi ý | Phase 3 | Actor, Permission |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Phase 3 | Actor, Permission |
| FEAT-SSA-015 | Chế độ lựa chọn ghế (8 chế độ) | Phase 3 | Actor, Permission |
| FEAT-PRC-001 | Quản lý bảng giá (giá gốc, theo suất diễn) | Phase 4 (lát cắt Phase 2) | Actor, Permission |
| FEAT-PRC-002 | Định giá theo tốc độ bán (nhu cầu) | Phase 4 | Actor, Permission |
| FEAT-PRC-003 | Định giá theo thời gian tới sự kiện | Phase 4 | Actor, Permission |
| FEAT-PRC-004 | Định giá theo tỷ lệ lấp đầy và số ghế còn lại | Phase 4 | Actor, Permission |
| FEAT-PRC-005 | Giá trần và giá sàn | Phase 4 | Actor, Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor, Permission |
| FEAT-PRC-008 | Áp dụng voucher và khuyến mãi (phần cấu hình: Deprecated → MOD-02) — **Deprecated** | Phase 4 (lát cắt Phase 2: voucher cơ bản) | Permission |
| FEAT-PRC-009 | Giá nhóm | Phase 4 | Actor, Permission |
| FEAT-PRC-010 | Flash Sale — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management — **Deprecated** | Phase 4 | Actor, Permission |
| FEAT-PRC-011 | Giá Early Bird | Phase 4 | Actor, Permission |
| FEAT-PRC-012 | Giá thành viên | Phase 4 | Actor, Permission |
| FEAT-PRC-015 | Giá theo khu vực, hàng ghế và từng ghế | Phase 4 (lát cắt Phase 2: giá theo khu) | Actor, Permission |
| FEAT-PRC-016 | Giá theo đợt mở bán | Phase 4 | Actor, Permission |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 | Actor, Permission |
| FEAT-PRC-018 | Điều chỉnh giá theo nhu cầu từng khu vực | Phase 4 | Actor, Permission |
| FEAT-PRC-019 | Giảm giá khu vực bán chậm | Phase 4 | Actor, Permission |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Permission |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 | Actor, Permission |
| FEAT-PRC-023 | Dự báo doanh thu | Phase 4 (cần MOD-11, Phase 5 — xem FEAT) | Actor, Permission |
| FEAT-PRC-024 | Mô phỏng thay đổi giá | Phase 4 | Actor, Permission |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 | Actor, Permission |
| FEAT-PRC-026 | Phê duyệt chính sách giá trước khi áp dụng | Phase 4 | Actor, Permission |
| FEAT-PAY-003 | Giữ tiền (escrow) | Phase 2 | Actor, Permission |
| FEAT-PAY-004 | Giải phóng tiền (settlement) | Phase 2 | Permission |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Phase 2 | Actor, Permission |
| FEAT-PAY-006 | Hoàn tiền một phần | Phase 2 | Actor, Permission |
| FEAT-PAY-008 | Phí nền tảng | Phase 2 | Permission |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-020 | Điều kiện hoàn vé và phí hủy | Phase 2 | Actor, Permission |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Phase 2 | Actor, Permission |
| FEAT-PAY-023 | Tổng hợp doanh thu theo sự kiện | Phase 2 | Actor, Permission |
| FEAT-PAY-024 | Thanh quyết toán với ban tổ chức | Phase 2 | Actor, Permission |
| FEAT-PAY-025 | Xuất báo cáo tài chính CSV/Excel | Phase 2 | Actor, Permission |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Phase 2 | Actor, Permission |
| FEAT-TKT-008 | Thu hồi vé | Phase 2 | Actor, Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-012 | Cổng theo suất diễn & phân công Staff | Phase 2 | Actor, Permission |
| FEAT-TKT-019 | Ngoại lệ check-in có phê duyệt | Phase 2 | Actor, Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Actor, Permission |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Phase 2 | Actor, Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RSL-003 | Thiết lập giới hạn giá | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-015 | Chính sách chuyển nhượng | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-016 | Phát hiện hành vi đầu cơ | Phase 4 — mở rộng | Actor |
| FEAT-RSL-018 | Dashboard chuyển nhượng | Phase 4 — mở rộng | Actor, Permission |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-010 | Phân nhóm khách hàng (ngoài đặc tả v2) | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-017 | Dự báo tác động khuyến mãi | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | Phase 5 — lõi | Permission |
| FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu (rule-based fallback) | Phase 5 — lõi | Permission |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Phase 5 — lõi | Actor, Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | Actor, Permission |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 | Permission |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 | Permission |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 | Actor, Permission |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 | Permission |
| FEAT-RCV-012 | Phê duyệt | Phase 4 | Actor, Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-021 | Tạm dừng / mở lại bán vé do sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | Actor, Permission |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | Actor, Permission |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | Actor, Permission |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 | Actor, Permission |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | Actor, Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-001 | Gom yêu cầu phân bổ | Phase 3 (nguồn LOTTERY: Phase 4) | Actor, Permission |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 | Permission |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 | Permission |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | Actor, Permission |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 | Actor, Permission |
| FEAT-GSO-006 | Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | Phase 3 | Permission |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 | Actor, Permission |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 | Actor, Permission |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Phase 3 (PoC-05) | Actor, Permission |
| FEAT-GSO-011 | Timeout và Fallback | Phase 3 | Permission |
| FEAT-GSO-012 | Commit kết quả (hold ALLOCATION) | Phase 3 | Actor, Permission |
| FEAT-GSO-014 | Phân tích kho ghế trống và cấu trúc dãy | Phase 3 | Actor, Permission |
| FEAT-GSO-015 | Phân tích nhu cầu theo nhóm | Phase 3 | Actor, Permission |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 | Actor, Permission |
| FEAT-GSO-017 | Hồ sơ trọng số mục tiêu | Phase 3 | Actor, Permission |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Phase 3 | Actor, Permission |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 | Actor, Permission |
| FEAT-FAE-002 | Lottery | Phase 4 | Actor, Permission |
| FEAT-FAE-003 | Weighted Lottery | Phase 4 | Actor, Permission |
| FEAT-FAE-004 | Time Window (+ pre-queue trước giờ mở bán) | Phase 4 | Permission |
| FEAT-FAE-005 | Priority Queue | Phase 4 | Permission |
| FEAT-FAE-006 | Quota Allocation (theo nhóm khách) | Phase 4 | Actor, Permission |
| FEAT-FAE-007 | Hybrid Queue | Phase 4 | Actor, Permission |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Phase 4 | Actor, Permission |
| FEAT-FAE-009 | Mô phỏng chính sách | Phase 4 | Actor, Permission |
| FEAT-FAE-010 | Đánh giá tính công bằng (+ phân bố, tập trung, từ chối, cảnh báo nhầm) | Phase 4 | Actor, Permission |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | Actor, Permission |
| FEAT-FAE-012 | Giới hạn mua theo tài khoản, sự kiện và nhiều đơn | Phase 4 | Actor, Permission |
| FEAT-FAE-013 | Giới hạn lượt giữ ghế và phiên mua đồng thời | Phase 4 | Actor, Permission |
| FEAT-FAE-014 | Quyền mua thành viên và nhóm khách | Phase 4 | Actor, Permission |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Phase 4 | Actor, Permission |
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Phase 3 | Actor, Permission |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Phase 3 | Actor, Permission |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Phase 3 (mô hình MOD-11: Phase 5) | Actor, Permission |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Phase 3 | Actor, Permission |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Phase 3 | Actor, Permission |
| FEAT-FRG-006 | Đánh giá ảnh hưởng và dự báo phân mảnh sau mỗi lựa chọn | Phase 3 | Permission |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Phase 3 | Actor, Permission |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | Phase 3 | Actor, Permission |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Phase 3 | Actor, Permission |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | Actor, Permission |
| FEAT-FRG-011 | Đề xuất vị trí thay thế | Phase 3 | Actor, Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Actor, Permission |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 | Actor, Permission |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 | Permission |
| FEAT-REC-005 | Phân tích điểm số | Phase 3 (đánh giá offline: Phase 5) | Actor, Permission |
| FEAT-TWN-001 | Tạo kịch bản mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-002 | Cấu hình hành vi người dùng | Phase 5 | Actor, Permission |
| FEAT-TWN-003 | Mô phỏng bán vé | Phase 5 | Actor, Permission |
| FEAT-TWN-004 | Mô phỏng hàng đợi | Phase 5 | Actor, Permission |
| FEAT-TWN-005 | Mô phỏng doanh thu | Phase 5 | Actor, Permission |
| FEAT-TWN-006 | Mô phỏng thay đổi giá | Phase 5 | Actor, Permission |
| FEAT-TWN-007 | Mô phỏng sự cố | Phase 5 | Actor, Permission |
| FEAT-TWN-008 | Mô phỏng thay đổi sơ đồ | Phase 5 | Actor, Permission |
| FEAT-TWN-009 | Điều chỉnh tốc độ mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-010 | Pause/Resume | Phase 5 | Actor, Permission |
| FEAT-TWN-011 | Random Seed | Phase 5 | Actor, Permission |
| FEAT-TWN-012 | So sánh kịch bản | Phase 5 | Actor, Permission |
| FEAT-TWN-013 | What-if Analysis | Phase 5 | Actor, Permission |
| FEAT-TWN-014 | Xuất báo cáo | Phase 5 | Actor, Permission |
| FEAT-TWN-015 | Tập khách hàng giả lập | Phase 5 | Actor, Permission |
| FEAT-TWN-016 | Mô phỏng thay đổi sức chứa (tăng/giảm) | Phase 5 | Actor, Permission |
| FEAT-TWN-017 | Mô phỏng chiến lược tối ưu ghế | Phase 5 | Actor, Permission |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | Actor, Permission |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | Actor, Permission |
| FEAT-TWN-020 | Đề xuất cấu hình phù hợp | Phase 5 | Actor, Permission |
| FEAT-TWN-021 | Lịch sử mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | Phase 5 | Actor, Permission |
| FEAT-TTM-011 | Recovery History | Phase 5 | Actor, Permission |

## 7. Màn hình theo portal

Tổng: **132 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Organizer Portal** (`/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`)); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Organizer Portal (100)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-011 | `/organizer/organization` | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | Organizer Portal | Organizer, VM, Accountant, Analyst (xem) |
| SCR-ACC-012 | `/organizer/members` | Thành viên & trạng thái hoạt động, lời mời, role & scope (kèm ràng buộc tài nguyên), lịch sử phân quyền | Organizer Portal | Organizer (sửa); VM/Accountant/Analyst (xem) |
| SCR-ACC-023 | `/organizer/ownership-transfers/:id` | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | Organizer Portal | Organizer (người nhận) |
| SCR-ACC-029 | `/organizer/approvals` | Hộp phê duyệt của tổ chức: chính sách giá, đổi sơ đồ sau mở bán, phương án phục hồi, nâng hạng miễn phí, hoàn tiền hàng loạt (cấp 1); "Yêu cầu của tôi" | Organizer Portal | Organizer (duyệt); Venue Manager (theo dõi yêu cầu của mình) |
| SCR-EVT-003 | `/organizer/events` | Danh sách sự kiện của tổ chức | Organizer Portal | OR, VM, AC, AN |
| SCR-EVT-004 | `/organizer/events/:id` | Trình tạo/sửa sự kiện (tab Thông tin) + checklist + nộp duyệt/công khai | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-005 | `/organizer/events/:id/performances` | Quản lý suất diễn, lịch venue | Organizer Portal | OR |
| SCR-EVT-006 | `/organizer/events/:id/tiers` | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | Organizer Portal | OR; VM (holdback PRODUCTION) |
| SCR-EVT-007 | `/organizer/events/:id/policies` | Chính sách bán & hoàn tiền, lịch sử phiên bản | Organizer Portal | OR (sửa); AC/AN/VM (xem) |
| SCR-EVT-008 | `/organizer/events/:id/sales-phases` | Đợt mở bán, điều khiển mở/tạm dừng/đóng | Organizer Portal | OR |
| SCR-EVT-009 | `/organizer/venues` | Danh sách & form địa điểm | Organizer Portal | OR, VM |
| SCR-EVT-012 | `/organizer/events/:id/lifecycle` | Hoãn, dời lịch, hủy, kết thúc thủ công | Organizer Portal | OR |
| SCR-EVT-013 | `/organizer/events/:id/report` | Báo cáo sự kiện | Organizer Portal | OR, AC, AN, VM (giới hạn) |
| SCR-EVT-018 | `/organizer/events/:id/content` | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-020 | `/organizer/venues/:id` | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | Organizer Portal | OR, VM |
| SCR-EVT-021 | `/organizer/venues/:id/schedule` | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | Organizer Portal | OR, VM |
| SCR-EVT-022 | `/organizer/events/:id/performances/:performanceId/impact` | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | Organizer Portal | OR; AC/AN (xem) |
| SCR-EVT-023 | `/organizer/events/:id/invitations` | Kho vé mời theo suất, phát hành, thu hồi | Organizer Portal | OR |
| SCR-EVT-024 | `/organizer/events/:id/promotions` | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | Organizer Portal | OR; AC/AN (xem) |
| SCR-EVT-025 | `/organizer/events/:id/promotions/:promotionId` | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher, thống kê | Organizer Portal | OR; AC/AN (xem) |
| SCR-MAP-001 | `/organizer/studio/venues/:venueId/seat-maps`; `/ops/seat-maps?venueId=` | Danh sách sơ đồ của địa điểm | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |
| SCR-MAP-003 | Modal trong SCR-MAP-002 | Hộp thoại sinh hàng ghế | Organizer Portal (modal trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-004 | Drawer trong SCR-MAP-002 | Panel kiểm tra & publish | Organizer Portal (drawer trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-005 | `/organizer/studio/seat-maps/:seatMapId/versions`; `/ops/seat-maps/:seatMapId/versions` | Lịch sử phiên bản & so sánh | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-006 | `/organizer/studio/seat-maps/:seatMapId/import` | Import/Export | Organizer Portal | Organizer, Venue Manager |
| SCR-MAP-007 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`; `/ops/seat-maps/:seatMapId/versions/:versionId/preview`; `/staff/performances/:performanceId/seat-map` (Staff, version của suất được phân công) | Preview | Organizer Portal; Operations Center; Staff Portal | Organizer, Venue Manager, Operator, Staff (assigned) |
| SCR-MAP-008 | `/organizer/performances/:performanceId/heatmap` (chờ chuẩn hóa UI-OD-02 sang dạng lồng `/organizer/events/:eventId/performances/:performanceId/heatmap`), `/ops/performances/:performanceId/heatmap` | Heatmap & dashboard sơ đồ ghế | Organizer Portal; Operations Center | Organizer, Operator, Analyst, Admin |
| SCR-MAP-010 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`; `/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Đánh giá tác động đổi bố cục | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-MAP-012 | `/organizer/studio/venues/:venueId/seat-maps/new` | Tạo sơ đồ (trống / từ mẫu / nhân bản) | Organizer Portal | Organizer, Venue Manager |
| SCR-MAP-013 | Drawer trong SCR-MAP-002 (`?panel=layers`) | Panel layer & đối tượng | Organizer Portal (drawer trái trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-014 | Drawer trong SCR-MAP-002 (`?panel=seat-config`) | Panel cấu hình ghế | Organizer Portal (drawer phải trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-015 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`; `/ops/seat-maps/:seatMapId/versions/:versionId/history` | Lịch sử chỉnh sửa | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-016 | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`; `/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Yêu cầu thay đổi sơ đồ đã mở bán | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-BKG-006 | `/organizer/events/{eventId}/performances/{performanceId}/inventory` | Tồn kho & đơn suất diễn | Organizer Portal | Organizer, Venue Manager (chỉ tồn kho), Accountant |
| SCR-BKG-007 | `/organizer/events/{eventId}/performances/{performanceId}/seat-blocks` | Khóa / bảo trì / để dành ghế | Organizer Portal | Organizer, Venue Manager |
| SCR-BKG-011 | `/organizer/events/{eventId}/performances/{performanceId}/invitations` | Phát hành vé mời | Organizer Portal | Organizer |
| SCR-WRM-003 | `/organizer/events/:eventId/performances/:performanceId/queue` | Cấu hình phòng chờ | Organizer Portal | Organizer, Operator |
| SCR-WRM-007 | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` | Dashboard hàng đợi của suất diễn (chỉ đọc) | Organizer Portal | Organizer |
| SCR-SSA-004 | `/organizer/events/{eventId}/allocation-policy` | Chính sách phân bổ sự kiện | Organizer Portal | Organizer (sửa); Venue Manager, Analyst, Operator (xem) |
| SCR-SSA-005 | `/organizer/events/{eventId}/allocation-insights`; Analyst/Operator: `/ops/analytics/allocation?performanceId=` | Nhật ký & chỉ số gợi ý | Organizer Portal; Operations Center | Organizer, Analyst, Operator |
| SCR-PRC-001 | `/organizer/events/:eventId/performances/:performanceId/pricing` | — | Organizer Portal | ORG (xem: AC, AN, AD) |
| SCR-PRC-002 | `/organizer/events/:eventId/performances/:performanceId/pricing/rules` | — | Organizer Portal | ORG |
| SCR-PRC-003 | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | — | Organizer Portal | ORG, AC (xem) |
| SCR-PRC-012 | `/organizer/pricing/policies` | — | Organizer Portal | ORG; AC (xem) |
| SCR-PRC-013 | `/organizer/pricing/policies/:policyId` | — | Organizer Portal | ORG |
| SCR-PRC-014 | `/organizer/pricing/performances/:performanceId/seat-prices` | — | Organizer Portal | ORG |
| SCR-PRC-015 | `/organizer/pricing/analytics` | — | Organizer Portal | ORG, AC (xem) |
| SCR-PAY-013 | `/organizer/finance` | — | Organizer Portal | Organizer |
| SCR-PAY-026 | `/organizer/events/:eventId/cancellation-fee` | — | Organizer Portal | Organizer |
| SCR-TKT-006 | `/organizer/performances/:performanceId/checkin` | — | Organizer Portal | Organizer, Venue Manager, Analyst |
| SCR-TKT-008 | `/organizer/performances/:performanceId/gates` (đổi từ `/organizer/venues/:venueId/gates` — cổng theo suất, ADR-014) | — | Organizer Portal | Organizer, Venue Manager |
| SCR-TKT-009 | `/organizer/performances/:performanceId/staff` | — | Organizer Portal | Organizer |
| SCR-TKT-010 | `/organizer/performances/:performanceId/tickets` | — | Organizer Portal | Organizer |
| SCR-TKT-017 | `/organizer/performances/:performanceId/checkin-exceptions` | — | Organizer Portal | Organizer |
| SCR-TKT-018 | `/organizer/performances/:performanceId/gates/live` | — | Organizer Portal | Organizer, Venue Manager |
| SCR-RSL-007 | `/organizer/events/{eventId}/resale` | Cấu hình resale & chuyển nhượng sự kiện | Organizer Portal | Organizer |
| SCR-AIM-007 | `/organizer/reports/events/{eventId}/forecasts` (route cũ `/organizer/events/{eventId}/forecasts` chuyển hướng) | Dashboard dự báo sự kiện | Organizer Portal; Finance Portal (thẻ doanh thu qua SCR-AIM-015) | Organizer, Analyst (scope tổ chức), Accountant (doanh thu) |
| SCR-AIM-009 | `/ops/analytics/segments`; Organizer xem trong `/organizer/reports/segments` | Phân nhóm khách | Operations Center; Organizer Portal | Analyst, Organizer |
| SCR-AIM-013 | `/organizer/reports` | Trung tâm báo cáo nhà tổ chức | Organizer Portal | Organizer, Analyst (scope tổ chức) |
| SCR-AIM-014 | `/organizer/reports/events/{eventId}` | Báo cáo sự kiện & sau sự kiện | Organizer Portal | Organizer, Analyst, Venue Manager (chỉ khối lấp đầy) |
| SCR-AIM-017 | `/ops/analytics/reports`, `/organizer/reports/library`, `/finance/reports/library` | Thư viện báo cáo & lịch gửi | Operations Center; Organizer Portal; Finance Portal | Analyst, Operator, Organizer, Accountant (theo scope) |
| SCR-AIM-019 | `/organizer/reports/events/{eventId}/pricing` | Phân tích giá & khuyến mãi | Organizer Portal | Organizer, Analyst; Accountant (xem) |
| SCR-RCV-002 | `/ops/incidents/new`, `/staff/incidents/new`, `/organizer/incidents/new` | — | Operations Center, Staff Portal, Organizer Portal | Operator, Staff, Venue Manager, Organizer |
| SCR-RCV-005 | `/organizer/recovery/plans/:planId` | — | Organizer Portal | Organizer |
| SCR-RCV-010 | `/organizer/events/:eventId/recovery-policy`, `/admin/settings/recovery-policy` | — | Organizer Portal, Admin Portal | Organizer, Super Admin |
| SCR-RCV-012 | `/organizer/incidents`, `/organizer/incidents/:incidentId` | — | Organizer Portal | Organizer, Venue Manager (đọc, scope tổ chức/venue) |
| SCR-GSO-003 | `/organizer/events/{eventId}/allocation-batches` | Danh sách batch phân bổ | Organizer Portal | ORGANIZER |
| SCR-GSO-004 | `/organizer/events/{eventId}/allocation-batches/{batchId}/settings` | Cấu hình batch | Organizer Portal | ORGANIZER |
| SCR-GSO-005 | `/organizer/events/{eventId}/allocation-batches/{batchId}` | Kết quả và duyệt batch | Organizer Portal | ORGANIZER |
| SCR-GSO-010 | `/organizer/events/{eventId}/optimization/profiles` | Hồ sơ trọng số mục tiêu | Organizer Portal | ORGANIZER |
| SCR-GSO-011 | `/organizer/events/{eventId}/optimization` | Không gian tối ưu của sự kiện | Organizer Portal | ORGANIZER |
| SCR-FAE-001 | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | — | Organizer Portal | ORG (xem: OP, AD) |
| SCR-FAE-010 | `/organizer/events/:eventId/purchase-limits` | — | Organizer Portal | ORG (xem: OP, AD) |
| SCR-FAE-011 | `/organizer/events/:eventId/sales-phases/:phaseId/entitlements` | — | Organizer Portal | ORG |
| SCR-FRG-001 | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) |
| SCR-FRG-002 | `/ops/optimization/fragmentation/:performanceId/heatmap` (lớp nhúng tại `/ops/performances/:performanceId/seat-map`) · `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Fragmentation Heatmap | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ |
| SCR-FRG-003 | `/ops/optimization/fragmentation/:performanceId/forecast` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` · `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Group Size, Group Demand & Forecast | Operations Center · Organizer Portal · Finance Portal | Analyst, Operator · Organizer · Accountant (view rút gọn) |
| SCR-FRG-004 | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations` · `/ops/optimization/fragmentation/:performanceId/recommendations` | Recommendations | Organizer Portal · Operations Center | Organizer · Operator (ALLOCATION_*) |
| SCR-FRG-005 | `/ops/optimization/fragmentation/:performanceId/what-if` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Impact What-if, Option Comparison & Alternatives | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-006 | `/organizer/events/:eventId/settings/fragmentation` · `/admin/settings/fragmentation` | Fragmentation Policy | Organizer Portal · Admin Portal | Organizer · Super Admin |
| SCR-FRG-007 | `/ops/optimization/fragmentation/:performanceId/snapshots` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Snapshot History | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-008 | `/ops/optimization/fragmentation/alerts` · `/organizer/events/:eventId/fragmentation/alerts` | Fragmentation Alerts | Operations Center · Organizer Portal | Operator, Analyst (chỉ xem) · Organizer, Venue Manager¹ (chỉ xem) |
| SCR-FRG-009 | `/ops/optimization/fragmentation/:performanceId/comparisons?base=&target=` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Before/After Comparison | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-REC-005 | `/ops/analytics/recommendations/presets` (thay `/analytics/recommendation/presets` đã bỏ); duyệt: `/organizer/settings/recommendation-presets`, `/admin/settings/recommendation-presets` (quyết định duyệt ghi vào engine phê duyệt MOD-01) | Preset trọng số | Operations Center (Analyst); Organizer Portal; Admin Portal | Analyst; Organizer; Super Admin |
| SCR-REC-006 | `/ops/analytics/recommendations/insights` (thay `/analytics/recommendation/insights` đã bỏ); Organizer: `/organizer/events/:eventId/recommendations/insights` | Hiệu quả gợi ý | Operations Center; Organizer Portal | Analyst, Operator; Organizer |
| SCR-REC-007 | `/ops/performances/:performanceId/recommendation`; Organizer (trước mở bán): `/organizer/events/:eventId/performances/:performanceId/settings` | Điều khiển gợi ý | Operations Center; Organizer Portal | Operator, Super Admin; Organizer |
| SCR-REC-009 | `/ops/analytics/recommendations/explanation-logs`; Organizer: `/organizer/events/:eventId/recommendations/explanation-logs` | Nhật ký giải thích | Operations Center; Organizer Portal | Analyst; Organizer |
| SCR-TWN-001 | `/organizer/twin` · `/ops/simulation` · `/admin/simulation` · `/finance/simulation` | Simulation Dashboard | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ doanh thu) | Organizer, Venue Manager (TWN-C1), Operator, Analyst, Admin/Super Admin (chỉ đọc), Accountant (TWN-C2) |
| SCR-TWN-002 | `/organizer/twin/scenarios/new`, `/organizer/twin/scenarios/:scenarioId/edit` · `/ops/simulation/scenarios/new`, `/ops/simulation/scenarios/:scenarioId/edit` | Digital Twin Builder (wizard) | Organizer Portal · Operations Center | Organizer, Venue Manager (TWN-C1), Operator, Analyst |
| SCR-TWN-003 | `/organizer/twin/scenarios/:scenarioId` · `/ops/simulation/scenarios/:scenarioId` · `/admin/simulation/scenarios/:scenarioId` | Scenario Detail | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-002 |
| SCR-TWN-004 | `/organizer/twin/runs/:runId` · `/ops/simulation/runs/:runId` | Run Monitor (live) | Organizer Portal · Operations Center | Như PERM-TWN-007 (điều khiển cần PERM-TWN-006) |
| SCR-TWN-005 | `/organizer/twin/runs/:runId/results` · `/ops/simulation/runs/:runId/results` · `/admin/simulation/runs/:runId` · `/finance/simulation/runs/:runId` | Run Results & Event Log | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) | Như PERM-TWN-007 |
| SCR-TWN-006 | `/organizer/twin/compare?runIds=…&baseline=…` · `/ops/simulation/compare?…` | Scenario Comparison | Organizer Portal · Operations Center | Như PERM-TWN-008 |
| SCR-TWN-007 | `/organizer/twin/what-if?baselineRunId=…` · `/ops/simulation/what-if?…` | What-if Analysis | Organizer Portal · Operations Center | Analyst, Organizer, Operator |
| SCR-TWN-009 | `/organizer/twin/replications/:groupId` · `/ops/simulation/replications/:groupId` | Risk Forecast (chạy lặp) | Organizer Portal · Operations Center | Như PERM-TWN-007 |
| SCR-TWN-010 | `/organizer/twin/decisions/new`, `/organizer/twin/decisions/:analysisId` · `/ops/simulation/decisions/…` · `/finance/simulation/decisions/:analysisId` | Decision Support (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Organizer Portal · Operations Center · Finance Portal (chỉ chi phí – lợi ích) | Tạo: PERM-TWN-012; xem: PERM-TWN-013 |
| SCR-TWN-011 | `/organizer/twin/history?eventId=…` · `/ops/simulation/history?…` · `/admin/simulation/history?…` | Simulation History | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-013 |
| SCR-TWN-012 | Dialog trên SCR-TWN-005/010 + `/organizer/twin/promotions/:promotionId` · `/ops/simulation/promotions/:promotionId` | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | Organizer Portal · Operations Center (chỉ `QUEUE_POLICY`) | Tạo/rút: PERM-TWN-014; xem: PERM-TWN-015 |
| SCR-TTM-008 | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | — | Operations Center, Organizer Portal | Operator, Accountant, Admin, Super Admin, Organizer, Analyst |

### Customer Portal (19)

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
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | — | Customer Portal (công khai) | Tất cả |
| SCR-PAY-018 | `/me/receipts/:receiptNo` | — | Customer Portal | Customer (Accountant/Organizer xem cùng component trong portal của mình) |
| SCR-OPS-012 | `/me/notifications` | Notification Inbox | Customer Portal | Mọi người dùng đã đăng nhập |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |

### Finance Portal (5)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-PAY-005 | `/finance/refunds` | — | Finance Portal | Accountant; Operator/Admin/Organizer dùng cùng màn hình nhúng tại `/ops/refunds`, `/admin/refunds`, `/organizer/refunds` (alias route trong portal của mình) |
| SCR-PAY-006 | `/finance/refunds/:refundId` | — | Finance Portal | Accountant (xem + liên kết hộp duyệt MOD-01); Operator/Admin/Organizer xem qua alias route |
| SCR-PAY-020 | `/finance/dashboards/refunds` | — | Finance Portal | Accountant; Operator qua `/ops/refunds/dashboard`; Organizer (tổ chức mình) qua `/organizer/refunds/dashboard` |
| SCR-PAY-024 | `/finance/settlements/:settlementId` | — | Finance Portal | Accountant (Organizer xem qua tab Quyết toán của SCR-PAY-013) |
| SCR-PAY-025 | `/finance/exports` | — | Finance Portal | Accountant (Organizer xuất doanh thu/quyết toán qua nút "Xuất" ở SCR-PAY-013) |

### Operations Center (7)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-SSA-006 | `/ops/performances/{performanceId}/allocation` | Điều khiển gợi ý (kill switch) | Operations Center | Operator; Organizer (qua SCR-SSA-004 tab "Vận hành") |
| SCR-AIM-010 | `/ops/queue-rooms/{roomId}` (tab "Dự báo bỏ hàng đợi") | Panel bỏ hàng đợi | Operations Center | Operator, Organizer (xem qua Organizer Portal màn hình hàng đợi của MOD-07) |
| SCR-RCV-003 | `/ops/incidents/:incidentId` | — | Operations Center | Operator; Organizer, Accountant (đọc, scope tổ chức) |
| SCR-RCV-009 | `/ops/incidents/:incidentId/report` | — | Operations Center | Operator; Organizer, Accountant, Admin, Super Admin, Analyst (đọc) |
| SCR-FAE-002 | `/ops/simulation/access-policies` | — | Operations Center | AN (ORG: tab "Mô phỏng" trong SCR-FAE-001, cùng component) |
| SCR-FAE-007 | `/ops/analytics/fairness/:policyId` | — | Operations Center | AN, OP, AD (ORG: tab "Báo cáo công bằng" trong SCR-FAE-001) |
| SCR-FAE-019 | `/ops/analytics/fairness/compare` | — | Operations Center | AN, OP, AD (ORG: tab so sánh trong Organizer Portal, chỉ policy của tổ chức) |

### Thành phần dùng chung / nhúng (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TWN-008 | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | (modal, theo portal của màn hình gốc) | Như PERM-TWN-009 |

## 8. Use Cases

Tổng: **149 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-003 | Đăng xuất | User đã đăng nhập |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập |
| UC-ACC-009 | Đăng ký tổ chức và Admin duyệt | Customer (người đăng ký → Organizer), Admin |
| UC-ACC-010 | Mời và quản lý thành viên | Organizer; người được mời |
| UC-ACC-011 | Gán/thu hồi role trong tổ chức | Organizer |
| UC-ACC-014 | Xem lịch sử hoạt động | User đã đăng nhập; Admin (hỗ trợ) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| UC-ACC-020 | Chuyển quyền sở hữu tổ chức | Organizer là chủ sở hữu; Organizer nhận |
| UC-ACC-021 | Quản lý danh mục role-permission và xem lịch sử quyền | Super Admin (đề xuất), Super Admin khác (duyệt); Organizer/Auditor (xem lịch sử) |
| UC-EVT-001 | Tạo và cấu hình sự kiện | Organizer; MOD-03 MAP (cung cấp seat map), MOD-04 BKG (holdback) |
| UC-EVT-002 | Nộp duyệt và duyệt sự kiện | Organizer, Admin |
| UC-EVT-003 | Công khai và mở bán | Organizer, Scheduler (MOD-14), MOD-04 BKG, MOD-05 WRM |
| UC-EVT-004 | Chỉnh sửa sự kiện đã công khai | Organizer, MOD-04 BKG (số ghế đã giữ/bán) |
| UC-EVT-005 | Sao chép sự kiện | Organizer |
| UC-EVT-006 | Quản lý địa điểm | Venue Manager, Organizer |
| UC-EVT-007 | Tạm dừng bán khẩn cấp | Operator; Organizer (nhận thông báo) |
| UC-EVT-008 | Hoãn và dời lịch | Organizer; Customer; MOD-04/05/10/11 |
| UC-EVT-009 | Hủy sự kiện hoặc suất diễn | Organizer (khởi tạo), Admin (phê duyệt), MOD-04 BKG, MOD-08 PAY, MOD-09 TKT, MOD-05 WRM |
| UC-EVT-010 | Kết thúc sự kiện | Scheduler, Organizer |
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Venue Manager, Operator, Admin |
| UC-EVT-014 | Quản lý nội dung sự kiện | Organizer |
| UC-EVT-016 | Quản lý cơ sở vật chất và lịch địa điểm | Venue Manager, Organizer |
| UC-EVT-017 | Tạo nhiều suất diễn | Organizer |
| UC-EVT-018 | Xử lý khách hàng bị ảnh hưởng khi đổi/hủy suất | Organizer, Customer (chủ vé hiện tại), MOD-12 RCV, MOD-08 PAY, MOD-14 |
| UC-EVT-019 | Cấu hình loại vé, quyền vé, giới hạn mua và giá theo suất | Organizer |
| UC-EVT-020 | Phát hành vé mời | Organizer, MOD-04 BKG, MOD-09 TKT, MOD-14 |
| UC-EVT-021 | Cấu hình đợt mở bán theo loại và quota | Organizer, Scheduler, MOD-04 BKG |
| UC-EVT-022 | Tạm dừng bán toàn sự kiện | Organizer, Operator |
| UC-EVT-023 | Tạo và kích hoạt chương trình khuyến mãi | Organizer, Accountant (phê duyệt), MOD-01 (engine phê duyệt), MOD-07 PRC |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst, Operator, Admin |
| UC-MAP-001 | Tạo sơ đồ, sân khấu và khán đài | Venue Manager, Organizer |
| UC-MAP-002 | Sinh hàng ghế và đánh số | Venue Manager, Organizer |
| UC-MAP-003 | Khai báo lối đi, vật cản, chỗ tiếp cận | Venue Manager, Organizer |
| UC-MAP-004 | Chỉnh sửa bố cục trên canvas | Venue Manager, Organizer |
| UC-MAP-005 | Kiểm tra va chạm và hợp lệ | Venue Manager, Organizer; System (khi publish) |
| UC-MAP-006 | Publish phiên bản | Venue Manager, Organizer |
| UC-MAP-007 | Quản lý lịch sử phiên bản | Venue Manager, Organizer (ghi); Operator, Admin (đọc) |
| UC-MAP-008 | Import/Export JSON | Venue Manager, Organizer |
| UC-MAP-009 | Xem trước sơ đồ | Venue Manager, Organizer, Operator |
| UC-MAP-011 | Xem heatmap và dashboard sơ đồ ghế | Organizer, Operator, Analyst |
| UC-MAP-012 | Đổi bố cục khi đang bán | Venue Manager, Organizer, Operator |
| UC-MAP-013 | Khởi tạo sơ đồ từ mẫu hoặc nhân bản | Venue Manager, Organizer |
| UC-MAP-014 | Nhóm, căn chỉnh, khóa đối tượng và quản lý layer | Venue Manager, Organizer |
| UC-MAP-015 | Cấu hình thuộc tính ghế | Venue Manager, Organizer |
| UC-MAP-016 | Kiểm tra sức chứa và sẵn sàng bán | Venue Manager, Organizer; System (MOD-02 trước khi mở bán) |
| UC-MAP-017 | Khôi phục phiên bản và xem lịch sử chỉnh sửa | Venue Manager, Organizer; Operator (chỉ xem lịch sử) |
| UC-MAP-018 | Yêu cầu thay đổi sơ đồ đã mở bán | Venue Manager, Organizer, Operator (conditional) — người tạo; người duyệt theo approval policy của MOD-01; System (MOD-02, MOD-04, MOD-12, MOD-14) |
| UC-BKG-009 | Tra cứu trạng thái hold / đơn / tồn kho | Customer, Organizer, Operator, Accountant |
| UC-BKG-010 | Khóa / mở khóa ghế | Organizer, Venue Manager, Operator |
| UC-BKG-018 | Lịch sử và tìm kiếm đơn | Customer, Organizer, Operator |
| UC-BKG-020 | Phát hành vé mời | Organizer; MOD-01 (phê duyệt khi vượt ngưỡng); MOD-09 (phát vé) |
| UC-WRM-007 | Cấu hình và vận hành vòng đời phòng chờ | Organizer, Operator; System |
| UC-WRM-008 | Điều chỉnh tốc độ tiếp nhận | Operator, Organizer; System (adaptive) |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator; Organizer, Analyst (chỉ số liệu); Admin, Super Admin (chỉ đọc) |
| UC-WRM-014 | Cấu hình chế độ hàng đợi (ưu tiên, ngẫu nhiên, theo đợt, chờ tối đa) | Organizer; System (MOD-16 FAE, MOD-02 EVT) |
| UC-SSA-004 | Cấu hình và xem trước chính sách phân bổ | Organizer |
| UC-SSA-005 | Tạm dừng / mở lại gợi ý | Operator (mọi performance), Organizer (tổ chức) |
| UC-SSA-006 | Xem log và chỉ số phân bổ | Organizer, Analyst, Operator |
| UC-PRC-001 | Tạo và công bố bảng giá | Organizer |
| UC-PRC-002 | Cấu hình quy tắc giá động (thay bởi UC-PRC-014 cho strategy động; giữ cho rule tĩnh) | Organizer |
| UC-PRC-005 | Xem lịch sử giá | Customer, Guest, Organizer, Accountant, Analyst |
| UC-PRC-010 | Đóng băng giá động khẩn cấp | Operator, Organizer |
| UC-PRC-013 | Cấu hình giá chi tiết (khu/hàng/ghế, đợt mở bán, biến thể, sao chép giữa suất) | Organizer |
| UC-PRC-014 | Soạn và gửi duyệt chính sách định giá động | Organizer |
| UC-PRC-018 | Phân tích chính sách giá và chuyển đổi theo giá | Analyst, Organizer, Accountant |
| UC-PRC-019 | Dự báo doanh thu và mô phỏng thay đổi giá | Organizer, Analyst, Accountant (chỉ dự báo) |
| UC-PAY-005 | Tạo hoàn tiền thủ công (toàn phần / một phần) | Operator, Admin (tranh chấp), Organizer (sự kiện tổ chức mình), Accountant; MOD-12 (hệ thống) |
| UC-PAY-008 | Giữ và giải phóng tiền escrow | Hệ thống, Accountant, Operator, Organizer (xem) |
| UC-PAY-012 | Xem lịch sử giao dịch | Customer, Organizer, Accountant, Operator, Admin |
| UC-PAY-020 | Xem và tải biên nhận | Customer; Accountant, Organizer (scope) |
| UC-PAY-021 | Kiểm tra điều kiện hoàn và phí hủy | Customer; Organizer (cấu hình bậc phí) |
| UC-PAY-022 | Theo dõi tiến độ hoàn tiền | Customer; Accountant, Operator, Organizer |
| UC-PAY-024 | Lập và duyệt thanh quyết toán với BTC | Accountant A (lập, ghi chi trả), Accountant B (duyệt trong engine MOD-01), Organizer (xem) |
| UC-PAY-025 | Xem doanh thu theo sự kiện và xuất báo cáo | Accountant, Organizer, Analyst (tổng hợp) |
| UC-TKT-007 | Thu hồi vé | Hệ thống (refund), Operator, Organizer, Admin |
| UC-TKT-008 | Xem lịch sử sở hữu | Customer, Organizer, Operator, Admin |
| UC-TKT-009 | Thiết lập cổng và phân công Staff | Organizer, Venue Manager |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| UC-TKT-016 | Ngoại lệ check-in có phê duyệt | Staff (yêu cầu), Organizer của sự kiện / Operator (duyệt), MOD-01 engine phê duyệt |
| UC-TKT-017 | Giám sát cổng, điều phối khách và quét bất thường | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) |
| UC-RSL-003 | Cấu hình resale & trần giá | Organizer; Super Admin |
| UC-RSL-011 | Kiểm tra điều kiện và áp chính sách chuyển nhượng | Customer (chủ vé); Organizer (cấu hình); System — MOD-09 TKT khi chuyển nhượng/tặng (WF17, WF18) |
| UC-AIM-007 | Xem dự báo nhu cầu, doanh thu, bán hết | Organizer; Accountant (doanh thu); Operator (bán hết) |
| UC-AIM-010 | Phân tích phân nhóm khách | Analyst; Organizer |
| UC-AIM-011 | Theo dõi dự báo bỏ hàng đợi | Operator; Organizer |
| UC-AIM-013 | Xem dự báo lưu lượng truy cập và tỷ lệ lấp đầy | Operator; Organizer |
| UC-AIM-015 | Phân tích khuyến mãi và hiệu quả giá | Organizer; Analyst |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer; Accountant; Operator; Analyst; Admin; System (scheduler) |
| UC-AIM-018 | Xuất báo cáo | Organizer; Accountant; Operator; Analyst; Admin |
| UC-AIM-019 | Xem dashboard phân tích | Organizer; Accountant; Operator; Analyst; Admin |
| UC-RCV-001 | Báo cáo & xác nhận sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (báo cáo) |
| UC-RCV-005 | Phê duyệt phương án | Organizer; Accountant (khi vượt ngưỡng) |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| UC-RCV-015 | Tạm dừng và mở lại bán vé do sự cố | Primary: Operator; Secondary: Organizer, MOD-02 EVT |
| UC-RCV-017 | Xử lý thay đổi sân khấu và giảm sức chứa | Primary: Organizer (báo cáo), Operator; Secondary: MOD-03 MAP |
| UC-RCV-018 | Đánh giá thay đổi sơ đồ sau mở bán | Primary: System; Secondary: Organizer/Venue Manager (người yêu cầu), người duyệt thay đổi sơ đồ, Operator, MOD-03 MAP, MOD-01 |
| UC-RCV-019 | Đổi địa điểm suất diễn | Primary: Organizer, Operator; Secondary: Customer, MOD-02, MOD-04, MOD-09 |
| UC-RCV-023 | Khách yêu cầu phương án khác và tính lại tăng dần | Primary: Customer; Secondary: System (solver), Organizer/Accountant (khi vượt phạm vi đã duyệt) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-GSO-002 | Tạo và cấu hình batch | Organizer |
| UC-GSO-003 | Mở và đóng batch | Organizer, Operator (đóng sớm), System (timer) |
| UC-GSO-006 | Duyệt và commit kết quả | Organizer (MANUAL_APPROVAL), System (AUTO), MOD-04 |
| UC-GSO-008 | Dry-run so sánh thuật toán | Analyst (chính), Organizer, Operator; Python/OR-Tools runner |
| UC-GSO-009 | Giám sát và hủy batch | Operator; Organizer (hủy batch của tổ chức) |
| UC-GSO-012 | Phân tích kho ghế và nhu cầu | Organizer, Operator, Analyst; MOD-04 (trạng thái ghế, histogram đơn), MOD-17 (segment, ghế lẻ) |
| UC-GSO-013 | Quản lý hồ sơ trọng số | Organizer; Operator, Analyst (đọc) |
| UC-GSO-014 | Chạy thử và áp dụng | Organizer (chính), Operator, Analyst; MOD-04 (snapshot) |
| UC-GSO-015 | Đánh giá kết quả batch | Operator, Organizer, Analyst; Accountant (doanh thu) |
| UC-FAE-001 | Cấu hình chính sách phân phối | Organizer (chính) |
| UC-FAE-002 | Kích hoạt / hủy kích hoạt chính sách | Organizer |
| UC-FAE-004 | Đóng đăng ký và thực thi bốc thăm | Organizer, System (scheduler), Operator (chỉ retry) |
| UC-FAE-005 | Công bố và kiểm chứng kết quả | Organizer (công bố), Customer, Guest (kiểm chứng) |
| UC-FAE-009 | Mô phỏng chính sách | Analyst, Organizer |
| UC-FAE-010 | Đánh giá tính công bằng | Analyst, Organizer |
| UC-FAE-011 | Kiểm toán audit trail | Admin, Operator, Organizer (tổ chức mình) |
| UC-FAE-014 | Cấu hình giới hạn mua và giữ ghế | Organizer |
| UC-FAE-015 | Quản lý quyền mua thành viên/nhóm khách | Organizer |
| UC-FAE-022 | So sánh hiệu quả chính sách | Analyst, Organizer (tổ chức mình), Operator |
| UC-FRG-001 | Chạy phân tích phân mảnh (tạo snapshot) | Organizer, Operator (on-demand); Scheduler (định kỳ); TWN (mô phỏng). Analyst **không** tạo snapshot (snapshot thuộc schema vận hành, là đầu vào của đề xuất — MT-08); Analyst đọc snapshot qua PERM-FRG-001 và dùng what-if PERM-FRG-004 |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| UC-FRG-003 | Phân tích quy mô nhóm khách hàng | Analyst, Organizer |
| UC-FRG-004 | Xem dự báo khả năng bán và doanh thu bị mất | Organizer, Analyst, Accountant (chỉ tổng tiền) |
| UC-FRG-005 | Đánh giá tác động phân mảnh của một lượt đặt | MOD-06 SSA, MOD-15 GSO (system, in-process); Analyst/Organizer/Operator (what-if qua API) |
| UC-FRG-006 | Xem heatmap rủi ro trên sơ đồ ghế | Operator, Organizer, Venue Manager, Analyst |
| UC-FRG-007 | Xử lý đề xuất tối ưu | Organizer; Operator (chỉ loại ALLOCATION_*) |
| UC-FRG-008 | Cấu hình chính sách phân mảnh | Organizer (cấp event), Super Admin (cấp platform) |
| UC-FRG-009 | So sánh phương án đặt ghế và đề xuất vị trí thay thế | MOD-06 SSA, MOD-18 REC, MOD-15 GSO (system, in-process); Analyst, Organizer, Operator (what-if qua API) |
| UC-FRG-010 | Xử lý cảnh báo khu vực phân mảnh cao | Operator, Organizer (xác nhận); Analyst, Venue Manager (xem); System (sinh, tự đóng) |
| UC-FRG-011 | So sánh hiệu quả trước và sau tối ưu | Analyst, Organizer, Operator; System: MOD-15 GSO, MOD-12 RCV (yêu cầu snapshot ngữ cảnh), MOD-19 TWN (thư viện) |
| UC-FRG-012 | Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm | Organizer, Operator, Analyst; Venue Manager (theo venue, chỉ phần không có dự báo tiền) |
| UC-REC-003 | Quản lý và kích hoạt preset trọng số | Analyst (tạo), Organizer / Super Admin (duyệt) |
| UC-REC-009 | Phân tích hiệu quả và đánh giá offline | Analyst; Organizer (xem tổng hợp); Operator (chẩn đoán) |
| UC-REC-010 | Tắt/bật REC khẩn cấp | Operator, Super Admin; Organizer (trước khi mở bán) |
| UC-REC-014 | Tra cứu nhật ký giải thích | Analyst; Organizer (sự kiện của tổ chức) |
| UC-TWN-001 | Tạo và cấu hình kịch bản (Digital Twin Builder) | Organizer, Analyst, Operator; Venue Manager (chỉ đánh giá sơ đồ) |
| UC-TWN-002 | Chạy mô phỏng bán vé | Organizer, Analyst, Operator; Job worker (hệ thống) |
| UC-TWN-003 | Điều khiển run | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |
| UC-TWN-004 | Mô phỏng sự cố và hoàn tiền | Operator, Analyst; Organizer (chỉ `SECTION_CLOSURE`) |
| UC-TWN-006 | So sánh kịch bản | Organizer, Analyst, Operator |
| UC-TWN-007 | What-if Analysis | Analyst, Organizer |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Organizer, Analyst, Operator; Accountant (chỉ doanh thu) |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem phần chi phí – lợi ích) |
| UC-TWN-010 | Chuyển cấu hình sang sự kiện thật | Organizer (tạo, rút); Operator (chỉ `QUEUE_POLICY`); người duyệt theo approval policy của MOD-01; module đích (MOD-02/07/05/16/15/06 — hệ thống) |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |

## 9. Permissions

Tổng: **231 permission không-Deny** / 473 (còn hiệu lực: 225; Deprecated: 6; đặc thù còn hiệu lực: 191). Phân bố sau chuẩn hóa: Allow 12, Own 25, Organization 158, Conditional 32, Approval Required 4; Deny: 242. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Organization | Không |
| PERM-ACC-015 | `organization.update.organization` | Sửa hồ sơ tổ chức | Organization | Có |
| PERM-ACC-018 | `member.read.organization` | Xem thành viên tổ chức | Organization | Không |
| PERM-ACC-019 | `member.invite.organization` | Mời thành viên | Organization | Có |
| PERM-ACC-020 | `member.remove.organization` | Gỡ thành viên / tự rời | Organization | Có |
| PERM-ACC-021 | `role_assignment.manage.organization` | Gán/thu hồi role scope tổ chức | Organization | Có |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Organization | Không |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Conditional | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-042 | `organization.transfer_ownership.organization` | Khởi tạo/hủy chuyển quyền sở hữu tổ chức | Conditional | Có |
| PERM-ACC-043 | `organization.ownership.accept.own` | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | Own | Có |
| PERM-ACC-044 | `member.suspend.organization` | Tạm ngưng/kích hoạt lại thành viên tổ chức | Organization | Có |
| PERM-ACC-045 | `role.read` | Xem danh mục role & permission | Allow | Không |
| PERM-ACC-046 | `permission_history.read.organization` | Xem lịch sử thay đổi quyền của tổ chức | Organization | Không |
| PERM-ACC-049 | `violation.report` | Báo cáo tài khoản vi phạm | Conditional | Có |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Organization | Không |
| PERM-ACC-052 | `approval.decide` | Quyết định một bước phê duyệt | Conditional | Có |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Conditional | Có |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Own | Có |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-002 | `event.create.organization` | Tạo sự kiện | Organization | Có |
| PERM-EVT-003 | `event.update.organization` | Sửa sự kiện | Organization | Có |
| PERM-EVT-004 | `event.copy.organization` | Sao chép sự kiện | Organization | Có |
| PERM-EVT-005 | `event.submit.organization` | Nộp duyệt | Organization | Có |
| PERM-EVT-007 | `event.publish.organization` | Công khai sự kiện | Conditional | Có |
| PERM-EVT-008 | `event.postpone.organization` | Hoãn / dời lịch | Organization | Có |
| PERM-EVT-009 | `event.cancel.request` | Khởi tạo hủy sự kiện/suất | Approval Required | Có |
| PERM-EVT-011 | `event.complete.organization` | Kết thúc sự kiện thủ công | Organization | Có |
| PERM-EVT-012 | `event.read.organization` | Xem sự kiện nội bộ (mọi trạng thái) | Organization | Không |
| PERM-EVT-014 | `venue.manage.organization` | Quản lý địa điểm | Organization | Có |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Organization | Không |
| PERM-EVT-016 | `performance.manage.organization` | Quản lý suất diễn | Organization | Có |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Organization | Không |
| PERM-EVT-018 | `sales.control.organization` | Mở/tạm dừng/tiếp tục/đóng bán | Organization | Có |
| PERM-EVT-020 | `ticket_tier.manage.organization` | Quản lý hạng vé & phân bổ | Organization | Có |
| PERM-EVT-021 | `inventory_quota.manage.organization` | Quản lý số lượng & holdback | Organization | Có |
| PERM-EVT-022 | `event_policy.manage.organization` | Sửa chính sách bán/hoàn tiền | Organization | Có |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Organization | Không |
| PERM-EVT-024 | `sales_phase.manage.organization` | Quản lý đợt mở bán | Organization | Có |
| PERM-EVT-025 | `event_report.read.organization` | Xem báo cáo sự kiện của tổ chức | Organization | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |
| PERM-EVT-031 | `event_content.manage.organization` | Quản lý nội dung, media, nghệ sĩ, nhà tài trợ, điều khoản | Organization | Có |
| PERM-EVT-033 | `venue_schedule.manage.venue` | Quản lý lịch địa điểm (thiết lập, bảo trì, giữ chỗ) | Organization | Có |
| PERM-EVT-034 | `invitation.manage.organization` | Quản lý kho vé mời và phát hành vé mời | Organization | Có |
| PERM-EVT-035 | `promotion.manage.organization` | Cấu hình chương trình khuyến mãi và voucher | Organization | Có |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Organization | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-001 | `seat_map.create` | Tạo sơ đồ | Organization | Có |
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Organization | Không |
| PERM-MAP-003 | `seat_map.update` | Sửa draft (mọi thao tác thiết kế) | Organization | Không |
| PERM-MAP-004 | `seat_map.delete` | Xóa draft / sơ đồ chưa từng publish | Organization | Có |
| PERM-MAP-005 | `seat_map.publish` | Publish version | Organization | Có |
| PERM-MAP-006 | `seat_map.archive` | Archive version | Organization | Có |
| PERM-MAP-007 | `seat_map.import` | Import JSON | Organization | Có |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Organization | Có |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Organization | Không |
| PERM-MAP-011 | `seat_map.layout_change.request` | Đánh giá tác động đổi bố cục khi đang bán | Organization | Có |
| PERM-MAP-013 | `seat_map.manage` | Sửa thông tin sơ đồ, đánh dấu/bỏ đánh dấu mẫu | Organization | Có |
| PERM-MAP-014 | `seat_map.revision.read` | Xem lịch sử chỉnh sửa (revision) | Organization | Không |
| PERM-MAP-015 | `seat_map.change_request.create` | Tạo yêu cầu thay đổi sơ đồ đã mở bán | Organization | Có |
| PERM-MAP-016 | `seat_map.change_request.cancel.own` | Hủy yêu cầu thay đổi đang chờ | Own | Có |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-007 | `booking.read.organization` | Xem đơn của suất diễn thuộc tổ chức | Organization | Có |
| PERM-BKG-009 | `seat.block` | Khóa ghế AVAILABLE → BLOCKED | Conditional | Có |
| PERM-BKG-010 | `seat.unblock` | Mở khóa ghế BLOCKED/MAINTENANCE/RESERVED → AVAILABLE | Conditional | Có |
| PERM-BKG-014 | `booking.override` | Override policy cấu hình (đơn đoàn) | Approval Required | Có |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Organization | Không |
| PERM-BKG-018 | `seat.reserve` | Đặt / gỡ trạng thái RESERVED (để dành) | Organization | Có |
| PERM-BKG-019 | `booking.invitation.issue` | Phát hành vé mời / vé nội bộ từ ghế RESERVED | Conditional | Có |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-005 | `queue_room.read` | Xem cấu hình phòng chờ | Organization | Không |
| PERM-WRM-006 | `queue_room.configure` | Cấu hình phòng chờ | Conditional | Có |
| PERM-WRM-007 | `queue_room.transition` | Chuyển trạng thái phòng (schedule/open/pause/resume/close) | Conditional | Có |
| PERM-WRM-008 | `queue_rate.update` | Đổi tốc độ tiếp nhận | Conditional | Có |
| PERM-WRM-009 | `queue_metrics.read` | Xem số liệu hàng đợi | Organization | Không |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Organization | Không |
| PERM-SSA-005 | `allocation_policy.update` | Sửa chính sách phân bổ sự kiện | Organization | Có |
| PERM-SSA-006 | `allocation_policy.preview` | Xem trước chính sách (preview) | Organization | Không |
| PERM-SSA-008 | `allocation.suspend` | Tạm dừng/mở lại gợi ý | Organization | Có |
| PERM-SSA-009 | `allocation_request.read` | Xem log phân bổ | Organization | Không |
| PERM-SSA-010 | `allocation_metrics.read` | Xem chỉ số phân bổ | Organization | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-002 | `price_table.create` | Tạo bảng giá (DRAFT) | Organization | Có |
| PERM-PRC-003 | `price_table.update` | Sửa bảng giá DRAFT | Conditional | Có |
| PERM-PRC-004 | `price_table.publish` | Công bố bảng giá | Approval Required | Có |
| PERM-PRC-006 | `price_rule.manage` | Quản lý rule giá tĩnh (khu/hàng/ghế, đợt mở bán, biến thể) | Conditional | Có |
| PERM-PRC-007 | `pricing.freeze` | Đóng băng / gỡ đóng băng giá động | Organization | Có |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Organization | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-011 | `promotion.create` | ~~Tạo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Có |
| PERM-PRC-012 | `promotion.update` | ~~Sửa / gửi khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Conditional | Có |
| PERM-PRC-014 | `promotion.suspend` | ~~Đình chỉ / tiếp tục khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Có |
| PERM-PRC-015 | `voucher.issue` | ~~Phát mã voucher~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Có |
| PERM-PRC-018 | `promotion_report.read` | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-021 | `pricing_policy.manage` | Tạo / sửa chính sách định giá (DRAFT) | Organization | Có |
| PERM-PRC-022 | `pricing_policy.submit` | Gửi duyệt / rút chính sách định giá | Organization | Có |
| PERM-PRC-024 | `pricing_policy.retire` | Ngừng (retire) chính sách định giá | Organization | Có |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Organization | Không |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Organization | Không |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Organization | Không |
| PERM-PRC-028 | `revenue_forecast.run` | Chạy dự báo doanh thu | Organization | Không |
| PERM-PRC-029 | `price_simulation.run` | Chạy mô phỏng thay đổi giá | Organization | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Organization | Có |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-005 | `payment.read.organization` | payment · read | Organization | Không |
| PERM-PAY-009 | `refund.create` | refund · create | Approval Required | Có |
| PERM-PAY-012 | `refund.read` | refund · read | Organization | Không |
| PERM-PAY-016 | `escrow.read` | escrow · read | Organization | Không |
| PERM-PAY-018 | `fee_policy.read` | fee_policy · read | Organization | Không |
| PERM-PAY-027 | `cancellation_fee_policy.update` | cancellation_fee_policy · update | Organization | Có |
| PERM-PAY-029 | `revenue.read` | revenue · read | Organization | Không |
| PERM-PAY-031 | `settlement.read` | settlement · read | Organization | Không |
| PERM-PAY-034 | `finance_export.create` | finance_export · create | Conditional | Có |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-002 | `ticket.read.organization` | ticket · read | Organization | Không |
| PERM-TKT-009 | `ticket.revoke` | ticket · revoke | Conditional | Có |
| PERM-TKT-010 | `ticket_ownership.read` | ticket_ownership · read | Organization | Có |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Organization | Không |
| PERM-TKT-014 | `gate.manage` | gate · sync/update | Organization | Có |
| PERM-TKT-015 | `staff_assignment.manage` | staff_assignment · create/revoke | Organization | Có |
| PERM-TKT-018 | `checkin.read` | checkin · read | Organization | Có |
| PERM-TKT-024 | `checkin_exception.approve` | checkin_exception · approve/reject | Organization | Có |
| PERM-TKT-025 | `gate_dispatch.manage` | gate_dispatch · create/cancel | Organization | Có |
| PERM-TKT-026 | `scan_anomaly.read` | scan_anomaly · read/acknowledge | Organization | Có |
| PERM-TKT-028 | `support_case.read` | support_case · read | Organization | Có |
| PERM-TKT-032 | `support_satisfaction.read` | support_satisfaction · read | Organization | Không |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-006 | `resale_listing.read.organization` | Xem listing theo sự kiện | Organization | Có |
| PERM-RSL-007 | `resale_policy.update.organization` | Cấu hình resale sự kiện | Organization | Có |
| PERM-RSL-020 | `resale_report.read.organization` | Báo cáo resale tổng hợp | Organization | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Organization | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-014 | `customer_segment.read` | Xem phân nhóm khách | Conditional | Không |
| PERM-AIM-016 | `ml_model.read` | Xem registry mô hình | Conditional | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |
| PERM-AIM-019 | `promotion_impact.simulate` | Chạy what-if khuyến mãi | Organization | Không |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Organization | Không |
| PERM-AIM-023 | `report.run` | Tạo/lập lịch/chạy báo cáo | Organization | Có |
| PERM-AIM-024 | `report.export` | Xuất & tải file báo cáo | Organization | Có |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Organization | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-001 | `incident.report` | Báo cáo sự cố | Organization | Có |
| PERM-RCV-002 | `incident.read` | Xem sự cố | Organization | Không |
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Organization | Có |
| PERM-RCV-009 | `recovery_plan.read` | Xem phương án | Organization | Không |
| PERM-RCV-010 | `recovery_plan.approve` | Duyệt nghiệp vụ | Conditional | Có |
| PERM-RCV-012 | `recovery_plan.reject` | Từ chối phương án | Organization | Có |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Organization | Không |
| PERM-RCV-021 | `recovery_policy.update` | Cập nhật chính sách phục hồi | Conditional | Có |
| PERM-RCV-024 | `incident.assign` | Phân công người xử lý | Conditional | Có |
| PERM-RCV-025 | `incident.activity.create` | Ghi tiến độ sự cố | Organization | Có |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Organization | Không |
| PERM-RCV-027 | `incident.sales_pause` | Yêu cầu tạm dừng / mở lại bán do sự cố | Organization | Có |
| PERM-RCV-029 | `seat_map_change_impact.read` | Xem tác động thay đổi sơ đồ | Organization | Không |
| PERM-RCV-031 | `recovery_refund.read` | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Organization | Không |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-005 | `allocation_batch.create` | Tạo batch | Organization | Có |
| PERM-GSO-006 | `allocation_batch.configure` | Cấu hình batch | Conditional | Có |
| PERM-GSO-007 | `allocation_batch.open` | Mở batch | Organization | Có |
| PERM-GSO-008 | `allocation_batch.close` | Đóng batch sớm | Organization | Có |
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Organization | Có |
| PERM-GSO-010 | `allocation_batch.approve` | Duyệt commit (MANUAL_APPROVAL) | Conditional | Có |
| PERM-GSO-011 | `allocation_batch.cancel` | Hủy batch | Conditional | Có |
| PERM-GSO-013 | `allocation_dry_run.create` | Tạo dry-run so sánh | Organization | Có |
| PERM-GSO-014 | `allocation_comparison.read` | Xem báo cáo so sánh | Organization | Không |
| PERM-GSO-016 | `allocation_analysis.read` | Xem phân tích kho ghế và nhu cầu | Organization | Không |
| PERM-GSO-017 | `allocation_objective_profile.manage` | Quản lý hồ sơ trọng số | Organization | Có |
| PERM-GSO-018 | `allocation_objective_profile.read` | Xem hồ sơ trọng số | Organization | Không |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Organization | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-002 | `access_policy.create` | Tạo policy | Organization | Có |
| PERM-FAE-003 | `access_policy.update` | Sửa policy | Conditional | Có |
| PERM-FAE-004 | `access_policy.activate` | Kích hoạt / hủy kích hoạt policy | Conditional | Có |
| PERM-FAE-006 | `access_policy.read` | Xem chi tiết policy (nội bộ) | Organization | Không |
| PERM-FAE-009 | `lottery_draw.execute` | Đóng đăng ký / thực thi bốc thăm | Organization | Có |
| PERM-FAE-010 | `lottery_draw.publish` | Công bố kết quả | Organization | Có |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |
| PERM-FAE-012 | `policy_simulation.run` | Chạy mô phỏng policy | Organization | Có |
| PERM-FAE-013 | `fairness_report.read` | Xem báo cáo công bằng | Organization | Không |
| PERM-FAE-014 | `fair_access_audit.read` | Xem audit trail FAE | Organization | Có |
| PERM-FAE-016 | `quota_bucket.manage` | Quản lý quota bucket | Conditional | Có |
| PERM-FAE-018 | `purchase_limit.manage` | Cấu hình giới hạn mua, giữ ghế, phiên đồng thời của sự kiện | Conditional | Có |
| PERM-FAE-020 | `purchase_entitlement.manage` | Quản lý quyền mua thành viên/nhóm khách | Conditional | Có |
| PERM-FAE-030 | `fairness_analytics.compare` | So sánh hiệu quả chính sách công bằng | Organization | Không |

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Organization | Không |
| PERM-FRG-002 | `fragmentation_snapshot.create` | Yêu cầu chạy snapshot | Organization | Có |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Organization | Không |
| PERM-FRG-004 | `fragmentation_impact.evaluate` | What-if đánh giá tác động lượt đặt | Organization | Không |
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Organization | Không |
| PERM-FRG-006 | `fragmentation_recommendation.read` | Xem đề xuất | Organization | Không |
| PERM-FRG-007 | `fragmentation_recommendation.decide` | Chấp nhận / bỏ qua đề xuất | Organization | Có |
| PERM-FRG-008 | `fragmentation_policy.update` | Cập nhật chính sách phân mảnh | Organization⁵ | Có |
| PERM-FRG-009 | `fragmentation_report.export` | Xuất báo cáo CSV | Organization | Có |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Organization | Không |
| PERM-FRG-011 | `fragmentation_alert.acknowledge` | Xác nhận cảnh báo khu vực | Organization | Có |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-009 | `recommendation_preset.activate` | Kích hoạt / gỡ preset | Organization⁴ | Có |
| PERM-REC-010 | `recommendation_log.read.aggregate` | Xem tổng hợp log gợi ý (ẩn danh) | Organization | Có |
| PERM-REC-012 | `recommendation_setting.update` | Bật/tắt REC cho performance | Conditional⁷ | Có |
| PERM-REC-014 | `recommendation_log.read.pseudonymized` | Xem nhật ký giải thích bút danh hóa | Organization | Có |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | Tạo scenario | Organization | Có |
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | Organization | Không |
| PERM-TWN-003 | `simulation_scenario.update` | Sửa scenario `DRAFT` | Organization | Có |
| PERM-TWN-004 | `simulation_scenario.archive` | Lưu trữ (archive) scenario | Organization | Có |
| PERM-TWN-005 | `simulation_run.start` | Khởi chạy run | Organization | Có |
| PERM-TWN-006 | `simulation_run.control` | Điều khiển run (tốc độ, pause, resume, cancel) | Organization | Có |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | Organization | Không |
| PERM-TWN-008 | `simulation_run.compare` | So sánh run, what-if | Organization | Không |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | Organization | Có |
| PERM-TWN-010 | `simulation_incident.configure` | Cấu hình sự cố mô phỏng | TWN-C3 | Có |
| PERM-TWN-012 | `simulation_decision.create` | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | Organization | Có |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | Organization | Không |
| PERM-TWN-014 | `simulation_config.promote` | Yêu cầu / rút yêu cầu chuyển cấu hình sang sự kiện thật | Organization + Approval Required | Có |
| PERM-TWN-015 | `simulation_config_promotion.read` | Xem yêu cầu chuyển cấu hình | Organization | Không |

**MOD-20 TTM — Transaction Time Machine** ([nguồn](../06-modules/20-transaction-time-machine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Organization | Không |

## 10. Hành động không được phép

Role có **242 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Tự công khai sự kiện chưa được ADMIN duyệt; PERM-EVT-007 là Conditional (sự kiện `APPROVED`).
- Hủy sự kiện đã có đơn `PAID` mà không qua phê duyệt (PERM-EVT-009 Approval Required → PERM-EVT-010).
- Tự duyệt hoàn tiền (PERM-PAY-010 Deny) — Organizer chỉ tạo yêu cầu (PERM-PAY-009, Approval Required).
- Sửa access policy khi sales phase đang mở (SOD-07; PERM-FAE-003 chỉ policy `DRAFT`).
- Sửa version sơ đồ đã `PUBLISHED` (INV-008).
- Tạo/thực thi phương án phục hồi (PERM-RCV-006/013 Deny) và duyệt phần tài chính (PERM-RCV-011 Deny).
- Đọc sổ cái (PERM-PAY-020 Deny), audit trail (PERM-TTM-017 Deny), PII không che.
- Cấp role ngoài tổ chức hoặc cho chính mình (BR-ACC-022/023).

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Organizer là **người khởi tạo** ở 4 ô Approval Required (bảng dưới) và là **người duyệt** ở PERM-RCV-010 (phương án phục hồi), PERM-GSO-010 (commit batch `MANUAL_APPROVAL`), PERM-REC-009 (kích hoạt preset do Analyst đề xuất). SoD kiểm theo user id: nếu cùng người giữ OPERATOR và đã trình phương án thì vẫn bị chặn khi duyệt.

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (23). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Allow | Admin duyệt (PERM-ACC-016) |
| PERM-ACC-042 | `organization.transfer_ownership.organization` | Conditional | Người nhận chấp nhận (PERM-ACC-043) |
| PERM-ACC-052 | `approval.decide` | Conditional | — (chính là bước phê duyệt) |
| PERM-ACC-053 | `approval.request` | Conditional | Đối tượng chỉ có hiệu lực sau phê duyệt |
| PERM-EVT-005 | `event.submit.organization` | Organization | Kích hoạt duyệt PERM-EVT-006 |
| PERM-EVT-007 | `event.publish.organization` | Conditional | Đã duyệt trước (PERM-EVT-006) |
| PERM-EVT-009 | `event.cancel.request` | Approval Required | **Approval Required** (PERM-EVT-010) theo BR-EVT-018 |
| PERM-EVT-035 | `promotion.manage.organization` | Organization | Ngân sách lớn → PERM-EVT-036 (BR-EVT-059) |
| PERM-MAP-011 | `seat_map.layout_change.request` | Organization | Áp version cho suất đang bán cần yêu cầu thay đổi `APPROVED` (PERM-MAP-015, BR-MAP-038); `RECOVERY_REQUIRED` thêm phê duyệt phương án MOD-12 (SOD-02) |
| PERM-MAP-015 | `seat_map.change_request.create` | Organization | Có — approval request MOD-01 |
| PERM-BKG-014 | `booking.override` | Approval Required | ADMIN duyệt qua engine phê duyệt MOD-01 |
| PERM-BKG-019 | `booking.invitation.issue` | Conditional | Vượt ngưỡng → phê duyệt qua engine MOD-01 |
| PERM-PRC-004 | `price_table.publish` | Approval Required | **Có** khi bật DYNAMIC hoặc đổi trần/sàn (BR-PRC-013) |
| PERM-PRC-006 | `price_rule.manage` | Conditional | Qua PERM-PRC-005 khi publish |
| PERM-PRC-021 | `pricing_policy.manage` | Organization | Qua PERM-PRC-023 trước khi áp dụng |
| PERM-PRC-022 | `pricing_policy.submit` | Organization | Tạo approval request ở MOD-01 |
| PERM-PAY-009 | `refund.create` | Approval Required | Luôn cần Accountant duyệt (thủ công) |
| PERM-TKT-009 | `ticket.revoke` | Conditional | — (thông báo Accountant để xử lý tiền theo MOD-08) |
| PERM-TKT-024 | `checkin_exception.approve` | Organization | Đây là bước phê duyệt |
| PERM-RCV-010 | `recovery_plan.approve` | Conditional | Là bước duyệt |
| PERM-GSO-010 | `allocation_batch.approve` | Conditional | — (chính là bước duyệt) |
| PERM-REC-009 | `recommendation_preset.activate` | Organization⁴ | Có (two-person) |
| PERM-TWN-014 | `simulation_config.promote` | Organization + Approval Required | **Có** — engine phê duyệt MOD-01 |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-09 ADMIN | Duyệt tổ chức, sự kiện của Organizer (không là thành viên — SOD-03), duyệt yêu cầu hủy |
| ROLE-04 VENUE_MANAGER, ROLE-05 STAFF, ROLE-06 ACCOUNTANT, ROLE-08 ANALYST | Organizer mời và cấp role trong tổ chức |
| ROLE-06 ACCOUNTANT | Duyệt bảng giá/khuyến mãi (PERM-PRC-005/013) và hoàn tiền do Organizer tạo |
| ROLE-07 OPERATOR | Operator trình phương án phục hồi → Organizer duyệt → Operator thực thi (SOD-02); Operator tạm dừng bán khẩn cấp |
| ROLE-02 CUSTOMER | Người mua vé sự kiện của Organizer |

```mermaid
flowchart LR
    AD["ROLE-09 Admin"] -->|"duyệt tổ chức, sự kiện"| ORG["ROLE-03 Organizer"]
    ORG -->|"mời, cấp role"| VM["ROLE-04 Venue Manager"]
    ORG -->|"phân công suất, cổng"| ST["ROLE-05 Staff"]
    ORG -->|"mời"| AN["ROLE-08 Analyst"]
    ORG -->|"gửi bảng giá, khuyến mãi"| AC["ROLE-06 Accountant"]
    OP["ROLE-07 Operator"] -->|"trình phương án phục hồi"| ORG
    ORG -->|"duyệt nghiệp vụ"| OP
```

## 13. User Journey

```mermaid
flowchart TD
    A["Đăng ký tổ chức, chờ Admin xác minh"] --> B["Tạo sự kiện, suất diễn, hạng vé"]
    B --> C["Thiết kế và publish sơ đồ ghế (Phase 1)"]
    C --> D["Cấu hình chính sách, bảng giá, phòng chờ"]
    D --> E["Nộp duyệt sự kiện"]
    E --> F{"Admin duyệt?"}
    F -- "Từ chối" --> B
    F -- "Duyệt" --> G["Công khai và mở bán"]
    G --> H["Theo dõi tồn kho, đơn, doanh thu"]
    H --> I{"Có sự cố khu ghế?"}
    I -- "Có" --> J["Duyệt phương án phục hồi do Operator trình"]
    I -- "Không" --> K["Phân công Staff, theo dõi check-in"]
    J --> K
    K --> L["Kết thúc sự kiện, xem báo cáo"]
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Hai Organizer sửa cùng một sự kiện | Optimistic lock theo `version`, người sau nhận 409 | EC-EVT-001 |
| Giảm số lượng/holdback khi khách đang giữ ghế | Không thu hồi ghế đang HELD | EC-EVT-002 |
| Thắt chặt chính sách hoàn tiền sau khi đã bán | Đơn cũ giữ phiên bản chính sách lúc mua | EC-EVT-013 |
| Gỡ Organizer cuối cùng của tổ chức | 409 `ACC_LAST_ORGANIZER` | EC-ACC-009 |
| Không duyệt kịp phương án phục hồi khi sự cố sát giờ diễn | Theo quy trình hết hạn/hành động mặc định của MOD-12 | EC-RCV-010 |
| Dùng venue của tổ chức khác khi tạo sự kiện | Từ chối theo scope suy ra từ dữ liệu | EC-EVT-012 |

## 15. Yêu cầu Audit Log

Ghi `audit_logs` với: nộp/công khai/hoãn/hủy sự kiện, sửa chính sách bán/hoàn tiền, publish/archive sơ đồ, khóa/mở khóa ghế (`reason` bắt buộc), thực thi/công bố lottery, tạo yêu cầu hoàn tiền, cấp/thu hồi role trong tổ chức, phân công Staff, duyệt/từ chối phương án phục hồi. Organizer **không** đọc trực tiếp `audit_logs` (PERM-TTM-017 Deny); lịch sử thay đổi trong tổ chức xem qua PERM-FAE-014, PERM-EVT-023, PERM-PRC-008, PERM-TTM-016 ([audit-logging §5](../15-security/audit-logging.md#5-lưu-giữ-và-truy-cập), MT-04).

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **138**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-015 `organization.update.organization`, PERM-ACC-019 `member.invite.organization`, PERM-ACC-020 `member.remove.organization`, PERM-ACC-021 `role_assignment.manage.organization`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own`, PERM-ACC-042 `organization.transfer_ownership.organization`, PERM-ACC-043 `organization.ownership.accept.own`, PERM-ACC-044 `member.suspend.organization`, PERM-ACC-049 `violation.report`, PERM-ACC-052 `approval.decide`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own` |
| MOD-02 EVT | PERM-EVT-002 `event.create.organization`, PERM-EVT-003 `event.update.organization`, PERM-EVT-004 `event.copy.organization`, PERM-EVT-005 `event.submit.organization`, PERM-EVT-007 `event.publish.organization`, PERM-EVT-008 `event.postpone.organization`, PERM-EVT-009 `event.cancel.request`, PERM-EVT-011 `event.complete.organization`, PERM-EVT-014 `venue.manage.organization`, PERM-EVT-016 `performance.manage.organization`, PERM-EVT-018 `sales.control.organization`, PERM-EVT-020 `ticket_tier.manage.organization`, PERM-EVT-021 `inventory_quota.manage.organization`, PERM-EVT-022 `event_policy.manage.organization`, PERM-EVT-024 `sales_phase.manage.organization`, PERM-EVT-025 `event_report.read.organization`, PERM-EVT-031 `event_content.manage.organization`, PERM-EVT-033 `venue_schedule.manage.venue`, PERM-EVT-034 `invitation.manage.organization`, PERM-EVT-035 `promotion.manage.organization`, PERM-EVT-037 `promotion_stats.read.organization` |
| MOD-03 MAP | PERM-MAP-001 `seat_map.create`, PERM-MAP-004 `seat_map.delete`, PERM-MAP-005 `seat_map.publish`, PERM-MAP-006 `seat_map.archive`, PERM-MAP-007 `seat_map.import`, PERM-MAP-008 `seat_map.export`, PERM-MAP-011 `seat_map.layout_change.request`, PERM-MAP-013 `seat_map.manage`, PERM-MAP-015 `seat_map.change_request.create`, PERM-MAP-016 `seat_map.change_request.cancel.own` |
| MOD-04 BKG | PERM-BKG-007 `booking.read.organization`, PERM-BKG-009 `seat.block`, PERM-BKG-010 `seat.unblock`, PERM-BKG-014 `booking.override`, PERM-BKG-018 `seat.reserve`, PERM-BKG-019 `booking.invitation.issue` |
| MOD-05 WRM | PERM-WRM-006 `queue_room.configure`, PERM-WRM-007 `queue_room.transition`, PERM-WRM-008 `queue_rate.update` |
| MOD-06 SSA | PERM-SSA-005 `allocation_policy.update`, PERM-SSA-008 `allocation.suspend` |
| MOD-07 PRC | PERM-PRC-002 `price_table.create`, PERM-PRC-003 `price_table.update`, PERM-PRC-004 `price_table.publish`, PERM-PRC-006 `price_rule.manage`, PERM-PRC-007 `pricing.freeze`, PERM-PRC-021 `pricing_policy.manage`, PERM-PRC-022 `pricing_policy.submit`, PERM-PRC-024 `pricing_policy.retire`, PERM-PRC-030 `price_snapshot.read` |
| MOD-08 PAY | PERM-PAY-009 `refund.create`, PERM-PAY-027 `cancellation_fee_policy.update`, PERM-PAY-034 `finance_export.create` |
| MOD-09 TKT | PERM-TKT-009 `ticket.revoke`, PERM-TKT-010 `ticket_ownership.read`, PERM-TKT-014 `gate.manage`, PERM-TKT-015 `staff_assignment.manage`, PERM-TKT-018 `checkin.read`, PERM-TKT-024 `checkin_exception.approve`, PERM-TKT-025 `gate_dispatch.manage`, PERM-TKT-026 `scan_anomaly.read`, PERM-TKT-028 `support_case.read` |
| MOD-10 RSL | PERM-RSL-006 `resale_listing.read.organization`, PERM-RSL-007 `resale_policy.update.organization` |
| MOD-11 AIM | PERM-AIM-023 `report.run`, PERM-AIM-024 `report.export` |
| MOD-12 RCV | PERM-RCV-001 `incident.report`, PERM-RCV-005 `affected_booking.read`, PERM-RCV-010 `recovery_plan.approve`, PERM-RCV-012 `recovery_plan.reject`, PERM-RCV-021 `recovery_policy.update`, PERM-RCV-024 `incident.assign`, PERM-RCV-025 `incident.activity.create`, PERM-RCV-027 `incident.sales_pause` |
| MOD-15 GSO | PERM-GSO-005 `allocation_batch.create`, PERM-GSO-006 `allocation_batch.configure`, PERM-GSO-007 `allocation_batch.open`, PERM-GSO-008 `allocation_batch.close`, PERM-GSO-009 `allocation_batch.read`, PERM-GSO-010 `allocation_batch.approve`, PERM-GSO-011 `allocation_batch.cancel`, PERM-GSO-013 `allocation_dry_run.create`, PERM-GSO-017 `allocation_objective_profile.manage` |
| MOD-16 FAE | PERM-FAE-002 `access_policy.create`, PERM-FAE-003 `access_policy.update`, PERM-FAE-004 `access_policy.activate`, PERM-FAE-009 `lottery_draw.execute`, PERM-FAE-010 `lottery_draw.publish`, PERM-FAE-012 `policy_simulation.run`, PERM-FAE-014 `fair_access_audit.read`, PERM-FAE-016 `quota_bucket.manage`, PERM-FAE-018 `purchase_limit.manage`, PERM-FAE-020 `purchase_entitlement.manage` |
| MOD-17 FRG | PERM-FRG-002 `fragmentation_snapshot.create`, PERM-FRG-007 `fragmentation_recommendation.decide`, PERM-FRG-008 `fragmentation_policy.update`, PERM-FRG-009 `fragmentation_report.export`, PERM-FRG-011 `fragmentation_alert.acknowledge` |
| MOD-18 REC | PERM-REC-009 `recommendation_preset.activate`, PERM-REC-010 `recommendation_log.read.aggregate`, PERM-REC-012 `recommendation_setting.update`, PERM-REC-014 `recommendation_log.read.pseudonymized` |
| MOD-19 TWN | PERM-TWN-001 `simulation_scenario.create`, PERM-TWN-003 `simulation_scenario.update`, PERM-TWN-004 `simulation_scenario.archive`, PERM-TWN-005 `simulation_run.start`, PERM-TWN-006 `simulation_run.control`, PERM-TWN-009 `simulation_report.export`, PERM-TWN-010 `simulation_incident.configure`, PERM-TWN-012 `simulation_decision.create`, PERM-TWN-014 `simulation_config.promote` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Mọi quyền ghi ở scope Organization; quyền nền tảng (tạm dừng bán khẩn cấp PERM-EVT-019, reconcile PERM-BKG-012) thuộc Operator.
- SoD: Organizer khởi tạo hoàn tiền/bảng giá/chính sách giá/khuyến mãi ngân sách lớn → Accountant hoặc Organizer khác duyệt qua engine MOD-01 (PERM-PRC-005, PERM-PRC-023, PERM-EVT-036); Operator trình phương án phục hồi → Organizer duyệt (SOD-01, SOD-02).
- SOD-07: không đổi access policy khi sales phase đang mở.
- Organizer và Venue Manager cùng thiết kế sơ đồ (MOD-03 §1); nếu tổ chức chưa có Venue Manager thì Organizer đảm nhận — DM-OPEN-03.

- Phạm vi phát hành: Phase 1 — kết quả mong đợi của Phase 1 là Ban tổ chức tạo sự kiện, thiết kế sơ đồ ghế và cấu hình mở bán ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

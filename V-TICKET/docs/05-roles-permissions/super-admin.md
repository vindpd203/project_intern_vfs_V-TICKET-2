# ROLE-10 SUPER_ADMIN — Quản trị cấp cao

> Đặc tả role **SUPER_ADMIN**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-10 |
| Mã role | `SUPER_ADMIN` |
| Tên tiếng Việt | Quản trị cấp cao |
| Alias đặc tả v2 | R10 Super Admin — Quản trị cấp cao ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Admin Portal — `/admin/...`; dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Nhân sự nền tảng |
| Scope gán | PLATFORM |
| Phạm vi phát hành | Phase 1 — seed 2 Super Admin để thực thi SOD-04 và BR-ACC-025 (DM-OPEN-03, chưa chốt) |
| Thống kê | 20 module · 193 feature · 103 màn hình · 49 use case · 209 permission không-Deny còn hiệu lực · 127 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R10):** quyền hạn chính — Quản lý cấu hình và quyền toàn hệ thống. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Quản trị cấu hình hệ thống và phân quyền nền tảng: gán role nền tảng, phê duyệt role đặc quyền theo two-person rule, cấu hình giới hạn nền tảng (phí, trần resale, solver, phòng chờ, access policy template, Lab), xoay khóa ký QR, truy cập khẩn cấp (break-glass) có thời hạn.

## 3. Trách nhiệm

- Gán OPERATOR, ACCOUNTANT/ANALYST cấp nền tảng (PERM-ACC-022); yêu cầu và phê duyệt ADMIN/SUPER_ADMIN cùng một Super Admin khác (PERM-ACC-023/024, SOD-04).
- Duy trì tối thiểu 2 Super Admin `ACTIVE` (BR-ACC-025).
- Cấu hình tham số nền tảng: PERM-PAY-019, PERM-RSL-008, PERM-GSO-015, PERM-WRM-012, PERM-FAE-017, PERM-PRC-020, PERM-MAP-012, PERM-LAB-014, PERM-AIM-015.
- Xoay khóa ký QR (PERM-TKT-017) và phê duyệt run tải phá hủy (PERM-LAB-008).
- Dùng break-glass (PERM-ACC-031) chỉ khi khẩn cấp, ≤ 60 phút, có lý do; mọi Super Admin khác nhận cảnh báo.
- **Bổ sung theo đặc tả v2:** Cấu hình chính sách phê duyệt (PERM-ACC-056 — số cấp, người duyệt; loại `high_risk` không hạ xuống 1 cấp), chính sách phiên (PERM-ACC-041), giới hạn hệ thống (PERM-OPS-007), bộ luật rủi ro truy cập (PERM-FAE-029); duyệt `ROLE_ASSIGNMENT`/`ROLE_PERMISSION_CHANGE` của Super Admin khác (SOD-04).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Cấu hình nền tảng, role, assignment | Allow |
| Người dùng, tổ chức | Allow, PII che (như Admin); không che khi break-glass |
| Audit trail | Allow — đọc/xuất; việc đọc cũng bị audit |
| Timeline, snapshot, replay, trace | Allow (PERM-TTM-001..011) |
| Mật khẩu, TOTP secret, token người dùng, khóa ký | Không ai đọc được — chỉ buộc đặt lại/xoay khóa |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **20/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 46 | 27 | Allow | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 15 | 11 | Allow | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 6 | 5 | Allow | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 6 | 5 | Allow | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 4 | 4 | Allow | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 7 | 7 | Allow | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 9 | 7 | Allow | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 3 | 3 | Allow | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 3 | 3 | Allow | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 12 | 11 | Allow | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 13 | 11 | Allow | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 8 | 8 | Allow | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-13 LAB | Simulation & Performance Laboratory | Phase 5 | 14 | 14 | Allow | [roles-permissions](../06-modules/13-performance-laboratory/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 14 | 12 | Allow | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 4 | 4 | Allow | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 10 | 8 | Allow | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 7 | 7 | Allow | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 2 | 2 | Allow | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 4 | 4 | Allow | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 TTM | Transaction Time Machine | Phase 5 | 22 | 22 | Allow | [roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md) |

## 6. Chức năng

Tổng: **193 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-003 | Đăng xuất | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-007 | Refresh Token | Phase 1 | Actor |
| FEAT-ACC-008 | Xác thực hai lớp | Phase 1 | Actor |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 | Actor |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 | Actor |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 | Actor |
| FEAT-ACC-012 | Quản lý tổ chức | Phase 1 | Actor |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor, Permission |
| FEAT-ACC-014 | Phân quyền | Phase 1 | Actor, Permission |
| FEAT-ACC-015 | Khóa và mở khóa tài khoản | Phase 1 | Actor, Permission |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor, Permission |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor, Permission |
| FEAT-ACC-025 | Quản lý role & permission | Phase 1 | Actor, Permission |
| FEAT-ACC-026 | Lịch sử thay đổi quyền | Phase 1 | Actor, Permission |
| FEAT-ACC-027 | Quản lý tài khoản vi phạm | Phase 1 (nguồn tự động từ MOD-16/MOD-11 khi có ở Phase 4/5) | Actor, Permission |
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 | Actor, Permission |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | Actor, Permission |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Permission |
| FEAT-EVT-011 | Duyệt sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-014 | Hủy sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Permission |
| FEAT-EVT-017 | Trang chủ và bộ sưu tập khám phá | Phase 1 | Actor, Permission |
| FEAT-EVT-022 | Quản lý danh mục sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Permission |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | Actor, Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Permission |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Permission |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Permission |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 | Actor, Permission |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Permission |
| FEAT-BKG-015 | Phục hồi giao dịch | Phase 2 | Permission |
| FEAT-BKG-020 | Đồng bộ và đối soát kho vé | Phase 2 | Permission |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | Permission |
| FEAT-BKG-028 | Xử lý đơn hàng bất thường | Phase 2 | Permission |
| FEAT-WRM-008 | Phát hiện phiên trùng | Phase 2 | Permission |
| FEAT-WRM-009 | Điều chỉnh tốc độ và tham số vận hành | Phase 2 | Permission |
| FEAT-WRM-010 | Dashboard hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-011 | Cấu hình và vòng đời phòng chờ | Phase 2 | Permission |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | Phase 2 | Permission |
| FEAT-SSA-008 | Hạn chế ghế lẻ | Phase 3 | Permission |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Phase 3 | Actor, Permission |
| FEAT-SSA-012 | Tạm dừng/mở lại gợi ý | Phase 3 | Permission |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Phase 3 | Permission |
| FEAT-SSA-015 | Chế độ lựa chọn ghế (8 chế độ) | Phase 3 | Permission |
| FEAT-PRC-002 | Định giá theo tốc độ bán (nhu cầu) | Phase 4 | Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Permission |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 | Permission |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Permission |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 | Permission |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 | Permission |
| FEAT-PAY-008 | Phí nền tảng | Phase 2 | Actor, Permission |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Permission |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Permission |
| FEAT-PAY-020 | Điều kiện hoàn vé và phí hủy | Phase 2 | Actor |
| FEAT-TKT-002 | QR Code | Phase 2 (QR tĩnh ký số) / Phase 4 (QR động) | Actor, Permission |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Phase 2 | Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Permission |
| FEAT-RSL-003 | Thiết lập giới hạn giá | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-005 | Escrow mô phỏng | Phase 4 — lõi | Permission |
| FEAT-RSL-012 | Phục hồi giao dịch | Phase 4 — lõi | Permission |
| FEAT-RSL-015 | Chính sách chuyển nhượng | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-016 | Phát hiện hành vi đầu cơ | Phase 4 — mở rộng | Permission |
| FEAT-RSL-017 | Tạm ngừng giao dịch bất thường | Phase 4 — mở rộng | Actor, Permission |
| FEAT-RSL-018 | Dashboard chuyển nhượng | Phase 4 — mở rộng | Actor, Permission |
| FEAT-AIM-001 | Thu thập dữ liệu | Phase 5 — lõi | Permission |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Phase 5 — lõi | Permission |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Phase 5 — lõi | Permission |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Phase 5 — lõi | Permission |
| FEAT-AIM-008 | Phát hiện hành vi mua vé bất thường | Phase 5 — lõi | Permission |
| FEAT-AIM-010 | Phân nhóm khách hàng (ngoài đặc tả v2) | Phase 5 — mở rộng | Permission |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Phase 5 — mở rộng | Permission |
| FEAT-AIM-013 | Quản lý phiên bản mô hình — **Deprecated** | Phase 5 — lõi | Actor |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | Permission |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | Permission |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | Permission |
| FEAT-AIM-020 | Bộ phát hiện bất thường nghiệp vụ (giữ ghế liên tục, giao dịch, chuyển nhượng) | Phase 5 — lõi | Permission |
| FEAT-AIM-021 | Cảnh báo rủi ro cho bộ phận vận hành | Phase 5 — lõi | Permission |
| FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | Phase 5 — lõi | Permission |
| FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu (rule-based fallback) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | Permission |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Phase 5 — lõi | Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 | Permission |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 | Permission |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 | Actor, Permission |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 | Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | Permission |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-LAB-001 | Quản lý kịch bản kiểm thử | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-002 | Quản lý dữ liệu giả lập | Phase 5 (bước 1; mở rộng v2: bước 2) | Permission |
| FEAT-LAB-003 | Load Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-004 | Stress Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-005 | Spike Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-006 | Soak Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-007 | Concurrency Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-008 | Failure Simulation | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog) | Actor, Permission |
| FEAT-LAB-009 | Algorithm Benchmark | Phase 5 (bước 1) | Permission |
| FEAT-LAB-010 | Performance Monitoring | Phase 5 (bước 1) | Permission |
| FEAT-LAB-011 | So sánh kết quả | Phase 5 (bước 1) | Permission |
| FEAT-LAB-012 | Xuất báo cáo | Phase 5 (bước 1) | Permission |
| FEAT-LAB-013 | Mô phỏng hành vi người dùng ảo (persona mix) | Phase 5 (bước 2) | Permission |
| FEAT-LAB-014 | Scalability Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-015 | Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-016 | Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | Phase 5 (bước 1) | Permission |
| FEAT-OPS-011 | Health Check | Phase 1 | Actor |
| FEAT-OPS-018 | Operations Dashboard (theo dõi API, DB, Redis, hàng đợi) | Phase 2 → Phase 5 | Actor |
| FEAT-OPS-019 | Rate Limiting | Phase 2 → Phase 5 (bucket tập trung) | Actor |
| FEAT-OPS-020 | Administrative Access Control | Phase 1 (guard + audit) → Phase 5 (MFA bắt buộc, allowlist IP) | Actor |
| FEAT-OPS-022 | Feature Flags | Phase 2 | Actor |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-024 | System Limits | Phase 2 | Actor |
| FEAT-OPS-025 | Disaster Recovery Plan & Recovery Time Tracking | Phase 5 | Actor |
| FEAT-OPS-026 | Notification Channels & Delivery | Phase 1 (in-app, email) → Phase 2 (retry, gửi lại) → Phase 5 (SMS mô phỏng, push) | Actor |
| FEAT-OPS-028 | Notification Template Management | Phase 1 (seed, chỉ đọc) → Phase 2 (chỉnh sửa, kích hoạt) | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 | Permission |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 | Permission |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | Permission |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 | Permission |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 | Permission |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 | Permission |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Phase 3 (PoC-05) | Permission |
| FEAT-GSO-011 | Timeout và Fallback | Phase 3 | Actor, Permission |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 | Permission |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Phase 3 | Permission |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 | Permission |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Phase 4 | Permission |
| FEAT-FAE-010 | Đánh giá tính công bằng (+ phân bố, tập trung, từ chối, cảnh báo nhầm) | Phase 4 | Permission |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | Permission |
| FEAT-FAE-015 | Phát hiện hành vi lạm dụng | Phase 4 | Permission |
| FEAT-FAE-016 | Chấm điểm rủi ro | Phase 4 | Permission |
| FEAT-FAE-019 | Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | Phase 4 | Permission |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Phase 4 | Permission |
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Phase 3 | Permission |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Phase 3 | Permission |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Phase 3 (mô hình MOD-11: Phase 5) | Permission |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Phase 3 | Permission |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Phase 3 | Permission |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Phase 3 | Permission |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | Phase 3 | Permission |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Phase 3 | Permission |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Permission |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 | Actor, Permission |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 | Permission |
| FEAT-TWN-003 | Mô phỏng bán vé | Phase 5 | Permission |
| FEAT-TWN-005 | Mô phỏng doanh thu | Phase 5 | Permission |
| FEAT-TWN-015 | Tập khách hàng giả lập | Phase 5 | Permission |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | Permission |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | Permission |
| FEAT-TWN-021 | Lịch sử mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | Phase 5 | Permission |
| FEAT-TTM-001 | Event Timeline | Phase 5 | Actor, Permission |
| FEAT-TTM-002 | Transaction Search | Phase 5 | Actor, Permission |
| FEAT-TTM-003 | State Snapshot | Phase 5 | Actor, Permission |
| FEAT-TTM-004 | State Reconstruction | Phase 5 | Actor, Permission |
| FEAT-TTM-005 | State Comparison | Phase 5 | Actor, Permission |
| FEAT-TTM-006 | Event Replay | Phase 5 | Actor, Permission |
| FEAT-TTM-007 | Root Cause Analysis | Phase 5 | Actor, Permission |
| FEAT-TTM-008 | Distributed Tracing | Phase 5 | Actor, Permission |
| FEAT-TTM-009 | Mô phỏng phương án thay thế | Phase 5 | Actor, Permission |
| FEAT-TTM-010 | Compensating Transaction | Phase 5 | Actor, Permission |
| FEAT-TTM-011 | Recovery History | Phase 5 | Actor, Permission |
| FEAT-TTM-012 | Audit Trail | Phase 5 | Actor, Permission |
| FEAT-TTM-013 | Danh mục lịch sử giao dịch (Event History Catalog) | Phase 5 | Actor, Permission |
| FEAT-TTM-014 | Ngữ cảnh tại thời điểm (Point-in-time Context) | Phase 5 | Actor, Permission |
| FEAT-TTM-015 | Đối chiếu dữ liệu xuyên module | Phase 5 | Actor, Permission |
| FEAT-TTM-016 | Mô phỏng lại giao dịch cô lập | Phase 5 | Actor, Permission |
| FEAT-TTM-017 | Phát hiện bước lỗi | Phase 5 | Actor, Permission |
| FEAT-TTM-018 | Xác định phạm vi ảnh hưởng | Phase 5 | Actor, Permission |
| FEAT-TTM-019 | Hồ sơ điều tra & báo cáo điều tra | Phase 5 | Actor, Permission |

## 7. Màn hình theo portal

Tổng: **103 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Admin Portal** (`/admin/...`); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Admin Portal (41)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-014 | `/admin/users` | Danh sách, tìm kiếm & lọc người dùng (PII che) | Admin Portal | Admin, Super Admin; Operator (có mã sự cố) |
| SCR-ACC-015 | `/admin/users/:id` | Chi tiết, khóa/mở khóa, buộc reset, lịch sử hoạt động, lịch sử đăng nhập, vi phạm | Admin Portal | Admin, Super Admin |
| SCR-ACC-016 | `/admin/organizations` | Danh sách tổ chức, đình chỉ/mở lại (quyết định xác minh chuyển sang SCR-ACC-027) | Admin Portal | Admin, Super Admin |
| SCR-ACC-017 | `/admin/roles` | Role nền tảng, tạo yêu cầu SOD-04 (quyết định ở SCR-ACC-027), break-glass | Admin Portal | Super Admin |
| SCR-ACC-024 | `/admin/roles/catalog` | Danh mục role & permission, yêu cầu thay đổi ánh xạ, giới hạn phiên theo role | Admin Portal | Super Admin (sửa); Admin (xem) |
| SCR-ACC-025 | `/admin/permission-history` | Lịch sử thay đổi quyền toàn nền tảng | Admin Portal | Admin, Super Admin |
| SCR-ACC-026 | `/admin/violations` | Hàng chờ và xử lý tài khoản vi phạm | Admin Portal | Admin, Super Admin; Operator (xem có điều kiện) |
| SCR-ACC-027 | `/admin/approvals` | Hộp phê duyệt: xác minh tổ chức, duyệt sự kiện, role đặc quyền, role-permission, bước cấp 2 do policy giao Admin | Admin Portal | Admin, Super Admin |
| SCR-ACC-031 | `/admin/approval-policies` | Cấu hình chính sách phê duyệt theo loại | Admin Portal | Super Admin (sửa); Admin (xem) |
| SCR-ACC-032 | `/admin/user-activity` | Nhật ký hoạt động người dùng (bộ lọc trên `audit_logs`) | Admin Portal | Admin, Super Admin |
| SCR-EVT-011 | `/admin/events/:id/review` | Xem chi tiết sự kiện chờ duyệt (subject detail); quyết định gửi qua engine phê duyệt MOD-01 | Admin Portal | AD, SA |
| SCR-EVT-015 | `/admin/events/cancellations` | Chi tiết yêu cầu hủy (subject detail); quyết định qua engine phê duyệt MOD-01 | Admin Portal | AD, SA |
| SCR-EVT-019 | `/admin/catalog` | Danh mục sự kiện và sự kiện nổi bật trang chủ | Admin Portal | AD, SA |
| SCR-MAP-011 | `/admin/settings/seat-maps` | Cấu hình chính sách sơ đồ | Admin Portal | Super Admin |
| SCR-WRM-006 | `/admin/settings/queue` | Chính sách hàng đợi nền tảng | Admin Portal | Super Admin |
| SCR-SSA-007 | `/admin/settings/allocation-policy` | Mặc định nền tảng | Admin Portal | Super Admin |
| SCR-PAY-014 | `/admin/fee-policies` | — | Admin Portal | Super Admin (sửa), Admin (xem) |
| SCR-TKT-012 | `/admin/ticket-signing-keys` | — | Admin Portal | Super Admin |
| SCR-RSL-008 | `/admin/resale/policy` | Chính sách resale & chuyển nhượng nền tảng | Admin Portal | Super Admin |
| SCR-RSL-013 | `/admin/resale/risk-cases` | Hàng đợi hồ sơ rủi ro đầu cơ | Admin Portal | Admin, Super Admin |
| SCR-RSL-014 | `/admin/resale/risk-cases/{caseId}` | Chi tiết hồ sơ rủi ro & tạm ngừng | Admin Portal | Admin, Super Admin |
| SCR-RSL-015 | `/admin/resale` | Dashboard chuyển nhượng nền tảng | Admin Portal | Admin, Super Admin |
| SCR-AIM-012 | `/admin/ml/policy` | Chính sách ML & kill switch | Admin Portal | Super Admin |
| SCR-RCV-010 | `/organizer/events/:eventId/recovery-policy`, `/admin/settings/recovery-policy` | — | Organizer Portal, Admin Portal | Organizer, Super Admin |
| SCR-LAB-009 | `/admin/lab/settings` | Lab Settings | Admin Portal | Super Admin |
| SCR-OPS-007 | `/admin/system/feature-flags` | Feature Flags | Admin Portal | Admin, Super Admin |
| SCR-OPS-008 | `/admin/system/maintenance` | Maintenance Windows | Admin Portal | Admin, Super Admin |
| SCR-OPS-009 | `/admin/system/limits` | System Limits | Admin Portal | Admin (xem), Super Admin |
| SCR-OPS-010 | `/admin/notifications` | Notification Templates | Admin Portal | Admin, Super Admin |
| SCR-OPS-011 | `/admin/notifications/:templateCode` | Template Editor | Admin Portal | Admin, Super Admin |
| SCR-GSO-008 | `/admin/settings/allocation-solver` | Giới hạn solver | Admin Portal | SUPER_ADMIN |
| SCR-FAE-008 | `/admin/fairness/audit` | — | Admin Portal | AD, SA, OP |
| SCR-FAE-017 | `/admin/fairness/risk-rules` | — | Admin Portal | AD, SA (xem: OP) |
| SCR-FRG-006 | `/organizer/events/:eventId/settings/fragmentation` · `/admin/settings/fragmentation` | Fragmentation Policy | Organizer Portal · Admin Portal | Organizer · Super Admin |
| SCR-REC-005 | `/ops/analytics/recommendations/presets` (thay `/analytics/recommendation/presets` đã bỏ); duyệt: `/organizer/settings/recommendation-presets`, `/admin/settings/recommendation-presets` (quyết định duyệt ghi vào engine phê duyệt MOD-01) | Preset trọng số | Operations Center (Analyst); Organizer Portal; Admin Portal | Analyst; Organizer; Super Admin |
| SCR-TWN-001 | `/organizer/twin` · `/ops/simulation` · `/admin/simulation` · `/finance/simulation` | Simulation Dashboard | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ doanh thu) | Organizer, Venue Manager (TWN-C1), Operator, Analyst, Admin/Super Admin (chỉ đọc), Accountant (TWN-C2) |
| SCR-TWN-003 | `/organizer/twin/scenarios/:scenarioId` · `/ops/simulation/scenarios/:scenarioId` · `/admin/simulation/scenarios/:scenarioId` | Scenario Detail | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-002 |
| SCR-TWN-005 | `/organizer/twin/runs/:runId/results` · `/ops/simulation/runs/:runId/results` · `/admin/simulation/runs/:runId` · `/finance/simulation/runs/:runId` | Run Results & Event Log | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) | Như PERM-TWN-007 |
| SCR-TWN-011 | `/organizer/twin/history?eventId=…` · `/ops/simulation/history?…` · `/admin/simulation/history?…` | Simulation History | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-013 |
| SCR-TTM-007 | `/finance/compensations`, `/admin/compensations` | — | Finance Portal, Admin Portal | Accountant, Admin, Super Admin |
| SCR-TTM-009 | `/admin/audit` (chi tiết: `/admin/audit/:auditLogId`) | — | Admin Portal | Admin, Super Admin; Operator/Accountant (lọc theo phạm vi) |

### Customer Portal (18)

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
| SCR-OPS-012 | `/me/notifications` | Notification Inbox | Customer Portal | Mọi người dùng đã đăng nhập |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |

### Organizer Portal (8)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |
| SCR-FRG-001 | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) |
| SCR-REC-007 | `/ops/performances/:performanceId/recommendation`; Organizer (trước mở bán): `/organizer/events/:eventId/performances/:performanceId/settings` | Điều khiển gợi ý | Operations Center; Organizer Portal | Operator, Super Admin; Organizer |
| SCR-TWN-004 | `/organizer/twin/runs/:runId` · `/ops/simulation/runs/:runId` | Run Monitor (live) | Organizer Portal · Operations Center | Như PERM-TWN-007 (điều khiển cần PERM-TWN-006) |
| SCR-TWN-009 | `/organizer/twin/replications/:groupId` · `/ops/simulation/replications/:groupId` | Risk Forecast (chạy lặp) | Organizer Portal · Operations Center | Như PERM-TWN-007 |
| SCR-TWN-010 | `/organizer/twin/decisions/new`, `/organizer/twin/decisions/:analysisId` · `/ops/simulation/decisions/…` · `/finance/simulation/decisions/:analysisId` | Decision Support (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Organizer Portal · Operations Center · Finance Portal (chỉ chi phí – lợi ích) | Tạo: PERM-TWN-012; xem: PERM-TWN-013 |
| SCR-TWN-012 | Dialog trên SCR-TWN-005/010 + `/organizer/twin/promotions/:promotionId` · `/ops/simulation/promotions/:promotionId` | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | Organizer Portal · Operations Center (chỉ `QUEUE_POLICY`) | Tạo/rút: PERM-TWN-014; xem: PERM-TWN-015 |
| SCR-TTM-008 | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | — | Operations Center, Organizer Portal | Operator, Accountant, Admin, Super Admin, Organizer, Analyst |

### Finance Portal (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TTM-013 | `/finance/reconciliation/trace/:checkId`, `/ops/timeline/consistency/:checkId` | — | Finance Portal, Operations Center | Accountant, Operator, Super Admin; Admin (đọc) |

### Operations Center (35)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-BKG-008 | `/ops/booking` | Booking Monitor (vận hành) | Operations Center | Operator, Super Admin (break-glass), Admin (chỉ đọc) |
| SCR-BKG-010 | `/ops/orders/anomalies` | Đơn hàng bất thường | Operations Center | Operator, Super Admin (break-glass), Accountant/Admin (chỉ đọc) |
| SCR-WRM-004 | `/ops/queues/:roomId` | Dashboard hàng đợi (vận hành) | Operations Center | Operator; Analyst, Admin, Super Admin (chỉ đọc) |
| SCR-WRM-005 | `/ops/queues/:roomId/entries` | Entry và tín hiệu bất thường | Operations Center | Operator; Admin, Super Admin (chỉ đọc) |
| SCR-AIM-018 | `/ops/analytics/ml/monitoring` | Giám sát mô hình & chế độ dự phòng | Operations Center | Analyst, Operator; Super Admin (đổi chế độ qua SCR-AIM-012) |
| SCR-RCV-001 | `/ops/incidents` | — | Operations Center | Operator, Admin, Super Admin (đọc) |
| SCR-RCV-009 | `/ops/incidents/:incidentId/report` | — | Operations Center | Operator; Organizer, Accountant, Admin, Super Admin, Analyst (đọc) |
| SCR-RCV-011 | `/ops/incidents/dashboard` | — | Operations Center | Operator, Admin, Super Admin; Analyst (chỉ số tổng hợp) |
| SCR-LAB-001 | `/ops/lab` | Lab Dashboard | Operations Center | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin |
| SCR-LAB-002 | `/ops/lab/scenarios`, `/ops/lab/scenarios/:scenarioId` | Scenario Registry & Editor | Operations Center | Operator, Analyst (LAB-C1/LAB-C2), Super Admin; Admin đọc |
| SCR-LAB-003 | `/ops/lab/datasets` | Dataset Manager | Operations Center | Operator, Analyst (LAB-C3), Super Admin |
| SCR-LAB-004 | `/ops/lab/runs/new` | Launch Run | Operations Center | Operator, Analyst (BENCHMARK), Super Admin |
| SCR-LAB-005 | `/ops/lab/runs/:runId` | Run Monitor (Test Dashboard theo run) | Operations Center | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin |
| SCR-LAB-006 | `/ops/lab/runs/:runId/report` | Run Report | Operations Center | Operator, Analyst (LAB-C2), Admin, Super Admin |
| SCR-LAB-007 | `/ops/lab/compare?runIds=…` | Result Comparison | Operations Center | Operator, Analyst (LAB-C2), Super Admin |
| SCR-LAB-008 | `/ops/lab/benchmarks` | Algorithm Benchmark Board | Operations Center | Analyst, Operator, Super Admin |
| SCR-LAB-011 | `/ops/lab/runs/:runId/scalability` | Scalability Report | Operations Center | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin |
| SCR-LAB-012 | `/ops/lab/correctness` | Correctness Board | Operations Center | Operator, Analyst (LAB-C2), Admin (đọc), Super Admin |
| SCR-OPS-001 | `/ops/system/health` | System Health | Operations Center | Operator, Admin, Super Admin |
| SCR-OPS-002 | `/ops/system/jobs` | Background Jobs | Operations Center | Operator, Super Admin |
| SCR-OPS-003 | `/ops/system/jobs/:jobId` | Job Detail | Operations Center | Operator, Super Admin |
| SCR-OPS-004 | `/ops/system/dashboard` | Operations Dashboard | Operations Center | Operator, Admin, Super Admin |
| SCR-OPS-005 | `/ops/system/notifications` | Notification Deliveries | Operations Center | Operator, Super Admin |
| SCR-OPS-006 | `/ops/system/recovery` | Recovery Runs | Operations Center | Operator, Admin, Super Admin |
| SCR-FAE-006 | `/ops/fairness/policies` | — | Operations Center | OP (xem: AD, SA) |
| SCR-FAE-012 | `/ops/fairness/risk` | — | Operations Center | OP (xem: AD, SA qua Admin Portal liên kết) |
| SCR-TTM-001 | `/ops/timeline` | — | Operations Center | Operator, Accountant (tài chính), Admin, Super Admin |
| SCR-TTM-002 | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | — | Operations Center | như trên |
| SCR-TTM-003 | `/ops/timeline/compare` | — | Operations Center | như trên |
| SCR-TTM-004 | `/ops/timeline/replays/:sessionId` | — | Operations Center | Operator, Super Admin, Accountant (phiên của mình), Admin (đọc), Analyst (phiên ẩn danh, what-if) |
| SCR-TTM-005 | `/ops/timeline/traces/:traceId` | — | Operations Center | Operator, Admin, Super Admin |
| SCR-TTM-010 | `/ops/timeline/investigations` | — | Operations Center | Operator, Super Admin; Accountant (hồ sơ tài chính); Admin (đọc) |
| SCR-TTM-011 | `/ops/timeline/investigations/:investigationId` | — | Operations Center | như SCR-TTM-010 |
| SCR-TTM-012 | `/ops/timeline/context` | — | Operations Center | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| SCR-TTM-014 | `/ops/timeline/history-catalog` | — | Operations Center | Operator, Admin, Super Admin |

## 8. Use Cases

Tổng: **49 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-003 | Đăng xuất | User đã đăng nhập |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập |
| UC-ACC-012 | Gán role đặc quyền (two-person) | Super Admin A (người yêu cầu), Super Admin B (người duyệt) |
| UC-ACC-013 | Khóa/mở khóa tài khoản | Admin, Super Admin |
| UC-ACC-014 | Xem lịch sử hoạt động | User đã đăng nhập; Admin (hỗ trợ) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| UC-ACC-021 | Quản lý danh mục role-permission và xem lịch sử quyền | Super Admin (đề xuất), Super Admin khác (duyệt); Organizer/Auditor (xem lịch sử) |
| UC-EVT-015 | Quản lý danh mục và sự kiện nổi bật | Admin, Super Admin |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator; Organizer, Analyst (chỉ số liệu); Admin, Super Admin (chỉ đọc) |
| UC-SSA-008 | Cấu hình mặc định nền tảng | Super Admin |
| UC-PAY-014 | Cấu hình phí nền tảng | Super Admin |
| UC-RSL-003 | Cấu hình resale & trần giá | Organizer; Super Admin |
| UC-AIM-006 | Rollback / kill switch | Admin, Operator (rollback khẩn cấp), Super Admin (kill switch) |
| UC-AIM-016 | Giám sát sai số mô hình và chuyển chế độ fallback | Analyst; Admin (rollback); Super Admin (chế độ phục vụ) |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| UC-LAB-003 | Chạy kiểm thử tải (load, spike, stress, soak, scalability) | Operator; Runner; Super Admin (duyệt cho stress/soak trên môi trường chung) |
| UC-LAB-005 | Chạy failure simulation | Operator; Runner; Super Admin (duyệt trên môi trường chung) |
| UC-LAB-010 | Phê duyệt run phá hủy | Super Admin (không phải người tạo run); engine phê duyệt MOD-01 |
| UC-OPS-005 | Theo dõi sức khỏe hệ thống trong Ops Center | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| UC-OPS-011 | Bật/tắt feature flag | ROLE-09 Admin, ROLE-10 Super Admin |
| UC-OPS-012 | Lên lịch và thực hiện bảo trì | ROLE-10 Super Admin (mọi loại, kể cả khẩn cấp), ROLE-09 Admin (cửa sổ báo trước ≥ 24 giờ) |
| UC-OPS-013 | Điều chỉnh giới hạn hệ thống (gồm rate limit) | ROLE-10 Super Admin |
| UC-OPS-014 | Quản lý mẫu thông báo | ROLE-09 Admin (ROLE-10 Super Admin tương tự) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-OPS-017 | Theo dõi dashboard vận hành trong cửa sổ mở bán | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| UC-OPS-018 | Kích hoạt kế hoạch phục hồi và ghi nhận thời gian phục hồi | `infra-admin` (thực hiện), ROLE-10 Super Admin (xác nhận chuyển traffic) |
| UC-GSO-011 | Cấu hình giới hạn solver nền tảng | Super Admin |
| UC-FAE-008 | Tạm dừng khẩn cấp và tiếp tục | Operator (Super Admin qua break-glass) |
| UC-FAE-024 | Quản lý bộ luật rủi ro | Admin, Super Admin |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| UC-FRG-008 | Cấu hình chính sách phân mảnh | Organizer (cấp event), Super Admin (cấp platform) |
| UC-REC-003 | Quản lý và kích hoạt preset trọng số | Analyst (tạo), Organizer / Super Admin (duyệt) |
| UC-REC-010 | Tắt/bật REC khẩn cấp | Operator, Super Admin; Organizer (trước khi mở bán) |
| UC-TTM-001 | Tra cứu giao dịch & xem timeline | Operator (primary), Accountant, Admin, Super Admin |
| UC-TTM-002 | Tạo snapshot & tái dựng trạng thái | Operator, Accountant (tài chính), Admin, Super Admin; System (job snapshot) |
| UC-TTM-003 | So sánh trạng thái | Operator, Accountant, Admin, Super Admin |
| UC-TTM-004 | Replay sự kiện trong sandbox | Operator, Super Admin, Accountant (tài chính) |
| UC-TTM-005 | Phân tích nguyên nhân gốc với trace | Operator, Super Admin |
| UC-TTM-006 | Mô phỏng phương án thay thế | Operator, Super Admin, Analyst (phiên ẩn danh) |
| UC-TTM-008 | Phê duyệt giao dịch bù trừ | Accountant (tài chính), Admin (phi tài chính), Super Admin (duyệt thứ hai) |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |
| UC-TTM-011 | Điều tra khiếu nại giao dịch & xuất báo cáo (WF29, WF15) | Operator (primary), Accountant (khiếu nại tài chính), Super Admin; Secondary: MOD-09 Support, MOD-12 RCV, MOD-08 PAY |
| UC-TTM-012 | Xem ngữ cảnh tại thời điểm sự cố | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| UC-TTM-013 | Đối chiếu dữ liệu xuyên module (WF25) | Accountant (primary, Finance Portal), Operator, Super Admin; Admin (đọc) |
| UC-TTM-014 | Mô phỏng lại giao dịch trong môi trường cô lập | Operator, Super Admin; Accountant (giao dịch tài chính) |

## 9. Permissions

Tổng: **211 permission không-Deny** / 473 (còn hiệu lực: 209; Deprecated: 2; đặc thù còn hiệu lực: 175). Phân bố sau chuẩn hóa: Allow 140, Own 22, Conditional 46, Approval Required 3; Deny: 262. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-009 | `mfa.manage.own` | Quản lý 2FA | Conditional | Có |
| PERM-ACC-010 | `session.manage.own` | Quản lý phiên | Own | Có |
| PERM-ACC-011 | `device.manage.own` | Quản lý thiết bị | Own | Có |
| PERM-ACC-012 | `activity.read.own` | Xem lịch sử hoạt động của mình | Own | Không |
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Allow | Không |
| PERM-ACC-016 | `organization.verify` | Duyệt/từ chối tổ chức | Conditional | Có |
| PERM-ACC-017 | `organization.suspend` | Đình chỉ/mở lại tổ chức | Conditional | Có |
| PERM-ACC-018 | `member.read.organization` | Xem thành viên tổ chức | Allow | Không |
| PERM-ACC-022 | `role_assignment.manage.platform` | Gán/thu hồi role nền tảng không đặc quyền | Allow | Có |
| PERM-ACC-023 | `role_assignment.request.privileged` | Yêu cầu gán/thu hồi ADMIN, SUPER_ADMIN | Approval Required | Có |
| PERM-ACC-024 | `role_assignment.approve.privileged` | Phê duyệt yêu cầu role đặc quyền | Conditional | Có |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Allow | Không |
| PERM-ACC-026 | `user.list.platform` | Tra cứu người dùng (PII che) | Allow | Có |
| PERM-ACC-027 | `user.lock` | Khóa tài khoản | Conditional | Có |
| PERM-ACC-028 | `user.unlock` | Mở khóa tài khoản | Conditional | Có |
| PERM-ACC-029 | `user.force_credential_reset` | Buộc đặt lại mật khẩu/2FA | Conditional | Có |
| PERM-ACC-030 | `activity.read.platform` | Xem lịch sử hoạt động của user khác | Conditional | Có |
| PERM-ACC-031 | `break_glass.activate` | Kích hoạt break-glass | Conditional | Có |
| PERM-ACC-032 | `role.configure` | Cấu hình ánh xạ role → permission | Approval Required | Có |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Conditional | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-040 | `login_history.read.platform` | Xem lịch sử đăng nhập của user khác | Conditional | Có |
| PERM-ACC-041 | `session_policy.configure` | Cấu hình giới hạn phiên theo role | Allow | Có |
| PERM-ACC-045 | `role.read` | Xem danh mục role & permission | Allow | Không |
| PERM-ACC-047 | `permission_history.read.platform` | Xem lịch sử thay đổi quyền toàn nền tảng | Allow | Có |
| PERM-ACC-048 | `violation.read.platform` | Xem hồ sơ vi phạm | Allow | Có |
| PERM-ACC-049 | `violation.report` | Báo cáo tài khoản vi phạm | Allow | Có |
| PERM-ACC-050 | `violation.resolve.platform` | Xử lý vi phạm (bỏ qua/cảnh báo/khóa) | Conditional | Có |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Conditional | Không |
| PERM-ACC-052 | `approval.decide` | Quyết định một bước phê duyệt | Conditional | Có |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Conditional | Có |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Own | Có |
| PERM-ACC-055 | `approval_policy.read` | Xem chính sách phê duyệt | Allow | Không |
| PERM-ACC-056 | `approval_policy.configure` | Cấu hình chính sách phê duyệt | Conditional | Có |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-006 | `event.review.platform` | Duyệt/từ chối sự kiện | Conditional | Có |
| PERM-EVT-009 | `event.cancel.request` | Khởi tạo hủy sự kiện/suất | Approval Required | Có |
| PERM-EVT-010 | `event.cancel.approve` | Phê duyệt yêu cầu hủy | Conditional | Có |
| PERM-EVT-013 | `event.read.platform` | Xem sự kiện toàn nền tảng | Allow | Không |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Allow | Không |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Allow | Không |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Allow | Không |
| PERM-EVT-026 | `event_report.read.platform` | Xem báo cáo sự kiện toàn nền tảng | Allow | Có |
| PERM-EVT-027 | `event.feature.platform` | Đặt/gỡ sự kiện nổi bật trang chủ | Allow | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |
| PERM-EVT-032 | `event_category.manage.platform` | Quản lý danh mục sự kiện | Allow | Có |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Allow | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Allow | Không |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Allow | Có |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Allow | Không |
| PERM-MAP-012 | `seat_map.policy.configure` | Cấu hình chính sách sơ đồ nền tảng | Allow | Có |
| PERM-MAP-014 | `seat_map.revision.read` | Xem lịch sử chỉnh sửa (revision) | Allow | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-008 | `booking.read.platform` | Xem hold/đơn/anomaly toàn nền tảng (PII che) | Allow | Có |
| PERM-BKG-011 | `seat.release.platform` | Giải phóng cưỡng bức hold kẹt | Conditional | Có |
| PERM-BKG-012 | `booking.reconcile` | Chạy reconcile giao dịch | Conditional | Có |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Allow | Không |
| PERM-BKG-020 | `booking.anomaly.manage` | Xử lý đơn hàng bất thường (hành động) | Conditional | Có |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-005 | `queue_room.read` | Xem cấu hình phòng chờ | Allow | Không |
| PERM-WRM-009 | `queue_metrics.read` | Xem số liệu hàng đợi | Allow | Không |
| PERM-WRM-010 | `queue_entry.list.platform` | Xem danh sách entry (đã che PII) | Conditional | Có |
| PERM-WRM-012 | `queue_policy.update.platform` | Cập nhật mặc định nền tảng | Allow | Có |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Allow | Không |
| PERM-SSA-005 | `allocation_policy.update` | Sửa chính sách phân bổ sự kiện | Conditional | Có |
| PERM-SSA-006 | `allocation_policy.preview` | Xem trước chính sách (preview) | Allow | Không |
| PERM-SSA-007 | `allocation_policy.update.platform` | Sửa mặc định nền tảng | Allow | Có |
| PERM-SSA-008 | `allocation.suspend` | Tạm dừng/mở lại gợi ý | Allow | Có |
| PERM-SSA-009 | `allocation_request.read` | Xem log phân bổ | Conditional | Không |
| PERM-SSA-010 | `allocation_metrics.read` | Xem chỉ số phân bổ | Allow | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-007 | `pricing.freeze` | Đóng băng / gỡ đóng băng giá động | Conditional | Có |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-018 | `promotion_report.read` | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Allow | Không |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Allow | Không |
| PERM-PRC-020 | `pricing_policy.platform.manage` | Quản lý giới hạn giá nền tảng | Allow | Có |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Allow | Không |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Allow | Không |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Allow | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Allow | Có |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-006 | `payment.read.platform` | payment · read | Conditional | Có |
| PERM-PAY-018 | `fee_policy.read` | fee_policy · read | Allow | Không |
| PERM-PAY-019 | `fee_policy.update` | fee_policy · update | Allow | Có |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-003 | `ticket.read.platform` | ticket · read | Conditional | Có |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Allow | Không |
| PERM-TKT-017 | `ticket_signing_key.rotate` | ticket_signing_key · rotate | Allow | Có |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-006 | `resale_listing.read.organization` | Xem listing theo sự kiện | Allow | Có |
| PERM-RSL-008 | `resale_policy.update.platform` | Cấu hình trần nền tảng | Allow | Có |
| PERM-RSL-012 | `resale_transaction.read` | Xem giao dịch toàn phạm vi | Conditional | Có |
| PERM-RSL-013 | `resale_escrow.read` | Xem escrow | Allow | Có |
| PERM-RSL-015 | `dispute.read` | Xem tranh chấp | Allow | Có |
| PERM-RSL-016 | `dispute.resolve` | Xử lý tranh chấp | Conditional | Có |
| PERM-RSL-018 | `resale_saga.read` | Xem saga | Allow | Không |
| PERM-RSL-019 | `resale_saga.recover` | Phục hồi saga | Conditional | Có |
| PERM-RSL-020 | `resale_report.read.organization` | Báo cáo resale tổng hợp | Allow | Không |
| PERM-RSL-022 | `resale_risk_case.read` | Xem hồ sơ rủi ro đầu cơ | Allow | Có |
| PERM-RSL-023 | `resale_risk_case.manage` | Xử lý hồ sơ rủi ro / tạm ngừng giao dịch | Conditional | Có |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-002 | `ml_dataset.read` | Xem dataset | Conditional | Có |
| PERM-AIM-007 | `ml_model_version.approve` | Duyệt promotion | Conditional | Có |
| PERM-AIM-008 | `ml_model.rollback` | Rollback mô hình | Allow | Có |
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Allow | Không |
| PERM-AIM-010 | `prediction.read.platform` | Xem dự báo toàn nền tảng | Allow | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-014 | `customer_segment.read` | Xem phân nhóm khách | Conditional | Không |
| PERM-AIM-015 | `ml_policy.update` | Kill switch / retention | Allow | Có |
| PERM-AIM-016 | `ml_model.read` | Xem registry mô hình | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |
| PERM-AIM-020 | `anomaly_alert.read` | Xem cảnh báo rủi ro | Allow | Có |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Allow | Không |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Allow | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-002 | `incident.read` | Xem sự cố | Allow | Không |
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Conditional | Có |
| PERM-RCV-009 | `recovery_plan.read` | Xem phương án | Allow | Không |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Allow | Không |
| PERM-RCV-021 | `recovery_policy.update` | Cập nhật chính sách phục hồi | Allow | Có |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Allow | Không |
| PERM-RCV-029 | `seat_map_change_impact.read` | Xem tác động thay đổi sơ đồ | Conditional | Không |
| PERM-RCV-031 | `recovery_refund.read` | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Allow | Không |

**MOD-13 LAB — Simulation & Performance Laboratory** ([nguồn](../06-modules/13-performance-laboratory/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-LAB-001 | `lab_scenario.create` | Tạo kịch bản | Allow | Có |
| PERM-LAB-002 | `lab_scenario.read` | Xem kịch bản | Allow | Không |
| PERM-LAB-003 | `lab_scenario.update` | Sửa kịch bản `DRAFT` | Allow | Có |
| PERM-LAB-004 | `lab_scenario.archive` | Lưu trữ kịch bản | Allow | Có |
| PERM-LAB-005 | `lab_dataset.generate` | Sinh dataset | Allow | Có |
| PERM-LAB-006 | `lab_dataset.purge` | Purge dataset | Allow | Có |
| PERM-LAB-007 | `lab_run.execute` | Thực thi run | Allow (destructive: Approval Required) | Có |
| PERM-LAB-008 | `lab_run.approve` | Phê duyệt/từ chối run phá hủy | LAB-C4 | Có |
| PERM-LAB-009 | `lab_run.abort` | Hủy (abort) run | Allow | Có |
| PERM-LAB-010 | `lab_run.read` | Xem run, metric | Allow | Không |
| PERM-LAB-011 | `lab_result.compare` | So sánh kết quả | Allow | Không |
| PERM-LAB-012 | `lab_report.export` | Xuất báo cáo | Allow | Có |
| PERM-LAB-013 | `lab_baseline.promote` | Đặt baseline | Allow | Có |
| PERM-LAB-014 | `lab_settings.manage` | Cấu hình LAB (`lab.*` policy) | Allow | Có |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-001 | `system_health.read` | Xem sức khỏe chi tiết và dashboard vận hành (API-OPS-003, API-OPS-009, SCR-OPS-001, SCR-OPS-004) | Allow | Không |
| PERM-OPS-002 | `job.read` | Xem danh sách/chi tiết job, queue (API-OPS-005/006/008, SCR-OPS-002/003) | Allow | Có |
| PERM-OPS-003 | `job.retry` | Retry job FAILED/DEAD (API-OPS-007) | Conditional | Có |
| PERM-OPS-004 | `platform_config.read` | Xem cấu hình vận hành: feature flag, cửa sổ bảo trì, giới hạn hệ thống (API-OPS-010, API-OPS-013, API-OPS-018; SCR-OPS-007/008/009) | Allow | Không |
| PERM-OPS-005 | `feature_flag.update` | Bật/tắt feature flag (API-OPS-011) | Conditional | Có |
| PERM-OPS-006 | `maintenance_window.manage` | Tạo/hủy/kết thúc cửa sổ bảo trì (API-OPS-014..016) | Conditional | Có |
| PERM-OPS-007 | `system_limit.update` | Đổi giới hạn hệ thống, gồm giá trị rate limit (API-OPS-019) | Conditional | Có |
| PERM-OPS-008 | `notification_template.read` | Xem và xem trước mẫu thông báo (API-OPS-020, API-OPS-023; SCR-OPS-010/011) | Allow | Không |
| PERM-OPS-009 | `notification_template.manage` | Tạo phiên bản và kích hoạt mẫu thông báo (API-OPS-021, API-OPS-022) | Conditional | Có |
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |
| PERM-OPS-012 | `notification_delivery.read` | Xem nhật ký giao thông báo (API-OPS-027; SCR-OPS-005) | Allow | Có |
| PERM-OPS-013 | `notification_delivery.resend` | Gửi lại delivery thất bại (API-OPS-028) | Conditional | Có |
| PERM-OPS-014 | `recovery_run.read` | Xem lịch sử phục hồi và RTO/RPO đo được (API-OPS-029; SCR-OPS-006) | Allow | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Allow | Có |
| PERM-GSO-014 | `allocation_comparison.read` | Xem báo cáo so sánh | Allow | Không |
| PERM-GSO-015 | `allocation_solver_limit.update` | Cập nhật giới hạn solver nền tảng | Allow | Có |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Allow | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-005 | `access_policy.pause_emergency` | Tạm dừng khẩn cấp / tiếp tục | Conditional | Có |
| PERM-FAE-006 | `access_policy.read` | Xem chi tiết policy (nội bộ) | Allow | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |
| PERM-FAE-013 | `fairness_report.read` | Xem báo cáo công bằng | Allow | Không |
| PERM-FAE-014 | `fair_access_audit.read` | Xem audit trail FAE | Allow | Có |
| PERM-FAE-017 | `access_policy_template.manage` | Quản lý giới hạn nền tảng (template) | Allow | Có |
| PERM-FAE-021 | `risk_assessment.read` | Xem tín hiệu và hồ sơ rủi ro | Allow | Có |
| PERM-FAE-029 | `risk_rule_set.manage` | Quản lý bộ luật rủi ro (ngưỡng, trọng số, bộ phát hiện) | Allow | Có |
| PERM-FAE-030 | `fairness_analytics.compare` | So sánh hiệu quả chính sách công bằng | Allow | Không |

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Allow | Không |
| PERM-FRG-002 | `fragmentation_snapshot.create` | Yêu cầu chạy snapshot | Allow | Có |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Allow | Không |
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Allow | Không |
| PERM-FRG-006 | `fragmentation_recommendation.read` | Xem đề xuất | Allow | Không |
| PERM-FRG-008 | `fragmentation_policy.update` | Cập nhật chính sách phân mảnh | Allow⁵ | Có |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Allow | Không |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-009 | `recommendation_preset.activate` | Kích hoạt / gỡ preset | Allow⁴ | Có |
| PERM-REC-012 | `recommendation_setting.update` | Bật/tắt REC cho performance | Allow | Có |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | Allow (chỉ đọc) | Không |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | Allow (chỉ đọc) | Không |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | Allow (chỉ đọc) | Không |
| PERM-TWN-015 | `simulation_config_promotion.read` | Xem yêu cầu chuyển cấu hình | Allow (chỉ đọc) | Không |

**MOD-20 TTM — Transaction Time Machine** ([nguồn](../06-modules/20-transaction-time-machine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TTM-001 | `event_timeline.read` | Xem event timeline | Allow | Có |
| PERM-TTM-002 | `transaction.search` | Tìm giao dịch | Allow | Có |
| PERM-TTM-003 | `state_snapshot.create` | Tạo snapshot | Allow | Có |
| PERM-TTM-004 | `state_snapshot.read` | Xem snapshot | Allow | Có |
| PERM-TTM-005 | `state.reconstruct` | Tái dựng trạng thái | Allow | Có |
| PERM-TTM-006 | `state.compare` | So sánh trạng thái | Allow | Có |
| PERM-TTM-007 | `replay_session.create` | Tạo phiên replay | Allow | Có |
| PERM-TTM-008 | `replay_session.read` | Xem phiên replay | Allow | Có |
| PERM-TTM-009 | `root_cause_analysis.write` | Ghi RCA | Allow | Có |
| PERM-TTM-010 | `trace.read` | Xem trace | Allow | Có |
| PERM-TTM-011 | `what_if.run` | Chạy what-if | Allow | Có |
| PERM-TTM-013 | `compensation.approve` | Duyệt giao dịch bù trừ | Conditional | Có |
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Allow | Không |
| PERM-TTM-017 | `audit_trail.read` | Xem audit trail | Allow | Có |
| PERM-TTM-018 | `audit_trail.export` | Xuất audit trail | Allow | Có |
| PERM-TTM-019 | `pii.reveal` | Mở PII có lý do | Conditional | Có |
| PERM-TTM-020 | `history_catalog.read` | Xem danh mục & độ phủ lịch sử | Allow | Không |
| PERM-TTM-021 | `consistency_check.run` | Chạy đối chiếu xuyên module | Allow | Có |
| PERM-TTM-022 | `consistency_check.read` | Xem kết quả đối chiếu | Allow | Có |
| PERM-TTM-023 | `investigation.manage` | Quản lý hồ sơ điều tra (tạo, phân tích, kết luận, đóng) | Allow | Có |
| PERM-TTM-024 | `investigation.read` | Xem hồ sơ điều tra | Allow | Có |
| PERM-TTM-025 | `investigation_report.export` | Xuất báo cáo điều tra | Allow | Có |

## 10. Hành động không được phép

Role có **262 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Tự gán quyền cho chính mình hoặc tự duyệt yêu cầu role đặc quyền mình tạo/mình nhận (BR-ACC-022, PERM-ACC-024).
- Khóa/thu hồi Super Admin khi chỉ còn 2 (409 `ACC_MIN_SUPER_ADMIN`, BR-ACC-025).
- Bán trùng ghế, tạo vé không có đơn, sửa/xóa sổ cái, audit log, domain event; đổi kết quả lottery/hàng đợi đã công bố (role-overview §5) — break-glass **không** mở các hành động này.
- Duyệt run phá hủy do chính mình tạo (`LAB-C4`).
- Nghiệp vụ hỗ trợ hằng ngày của Admin: PERM-PAY-009, PERM-PAY-012, PERM-PAY-025/026, PERM-TKT-008/009/010/018/026/028..030/032, PERM-AIM-011/021/023/024, PERM-FAE-023/028, PERM-PRC-023 — Deny với Super Admin (SoD có chủ đích, mục 16; PERM-PRC-014 đã Deprecated).
- Quyền hạ tầng (shell, DB, CI) — mặt phẳng riêng.

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Super Admin khởi tạo 3 ô Approval Required: PERM-ACC-023 (gán/thu hồi ADMIN, SUPER_ADMIN → Super Admin khác duyệt), PERM-ACC-032 (cấu hình ánh xạ role → permission, P1 → Super Admin khác duyệt), PERM-EVT-009 (khởi tạo hủy sự kiện → Admin/Super Admin khác duyệt). Break-glass (PERM-ACC-031) không cần duyệt trước nhưng được **hậu kiểm** bởi Super Admin khác. Super Admin là người duyệt ở PERM-ACC-024, PERM-LAB-008, PERM-REC-009 (preset nền tảng), PERM-TTM-013 (duyệt thứ hai).

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (12). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-023 | `role_assignment.request.privileged` | Approval Required | **Approval Required** bởi Super Admin khác (SOD-04) |
| PERM-ACC-031 | `break_glass.activate` | Conditional | Hậu kiểm bởi SA khác |
| PERM-ACC-032 | `role.configure` | Approval Required | **Approval Required** bởi SA khác |
| PERM-ACC-052 | `approval.decide` | Conditional | — (chính là bước phê duyệt) |
| PERM-ACC-053 | `approval.request` | Conditional | Đối tượng chỉ có hiệu lực sau phê duyệt |
| PERM-EVT-006 | `event.review.platform` | Conditional | Quyết định qua engine MOD-01 (approval request `EVENT_REVIEW`) |
| PERM-EVT-009 | `event.cancel.request` | Approval Required | **Approval Required** (PERM-EVT-010) theo BR-EVT-018 |
| PERM-RSL-016 | `dispute.resolve` | Conditional | Accountant khi ≥ ngưỡng |
| PERM-AIM-007 | `ml_model_version.approve` | Conditional | Engine phê duyệt MOD-01 |
| PERM-LAB-007 | `lab_run.execute` | Allow (destructive: Approval Required) | Có (destructive) |
| PERM-REC-009 | `recommendation_preset.activate` | Allow⁴ | Có (two-person) |
| PERM-TTM-013 | `compensation.approve` | Conditional | Là bước duyệt |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-10 SUPER_ADMIN (người thứ hai) | Two-person rule cho role đặc quyền, cấu hình role, hậu kiểm break-glass, duyệt run Lab |
| ROLE-09 ADMIN | Được Super Admin gán qua two-person; Super Admin không làm thay nghiệp vụ hỗ trợ của Admin |
| ROLE-07 OPERATOR | Được Super Admin gán; run phá hủy của Operator cần Super Admin duyệt |
| ROLE-06 ACCOUNTANT, ROLE-08 ANALYST (cấp nền tảng) | Được Super Admin gán |

```mermaid
flowchart LR
    SA1["ROLE-10 Super Admin A"] -->|"yêu cầu gán Admin"| SA2["ROLE-10 Super Admin B"]
    SA2 -->|"phê duyệt"| AD["ROLE-09 Admin"]
    SA1 -->|"gán role nền tảng"| OP["ROLE-07 Operator"]
    SA1 -->|"gán cấp nền tảng"| AC["ROLE-06 Accountant"]
    OP -->|"run tải phá hủy"| SA2
    SA1 -->|"break-glass, cảnh báo"| SA2
```

## 13. User Journey

```mermaid
flowchart TD
    A["Đăng nhập kèm 2FA"] --> B["Tạo yêu cầu gán Admin cho nhân sự mới"]
    B --> C["Super Admin khác phê duyệt trong 72 giờ"]
    C --> D["Cập nhật giới hạn nền tảng: phí, trần resale, solver"]
    D --> E{"Sự cố cần truy cập khẩn cấp?"}
    E -- "Có" --> F["Kích hoạt break-glass có lý do, tối đa 60 phút"]
    F --> G["Super Admin khác hậu kiểm"]
    E -- "Không" --> H["Xoay khóa ký QR theo lịch"]
    G --> H
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Super Admin tự yêu cầu/tự duyệt role đặc quyền | 403 | EC-ACC-011 |
| Người duyệt chính là người được cấp/thu hồi quyền | 403 | EC-ACC-012 |
| Hai Super Admin đồng thời thu hồi/khóa lẫn nhau khi chỉ còn 2 | Cả hai bị từ chối 409 (khóa dòng) | EC-ACC-013, TC-ACC-049 |
| Khóa ký QR bị lộ | Xoay khóa khẩn cấp theo quy trình MOD-09 | EC-TKT-013 |
| Break-glass vượt 60 phút | Bị từ chối, không gia hạn tự động | TC-ACC-059 |
| Duyệt run Lab hết hạn trước khi môi trường rảnh | Run phải xin duyệt lại | EC-LAB-012 |

## 15. Yêu cầu Audit Log

Mọi hành động của Super Admin ghi `audit_logs`, kể cả **đọc** audit (`audit.read` với bộ lọc). Bắt buộc: yêu cầu/duyệt role đặc quyền, cấu hình nền tảng, xoay khóa, bắt đầu/kết thúc break-glass (mọi request trong phiên mang `break_glass_session_id`), duyệt run Lab.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **127**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-016 `organization.verify`, PERM-ACC-017 `organization.suspend`, PERM-ACC-022 `role_assignment.manage.platform`, PERM-ACC-023 `role_assignment.request.privileged`, PERM-ACC-024 `role_assignment.approve.privileged`, PERM-ACC-026 `user.list.platform`, PERM-ACC-027 `user.lock`, PERM-ACC-028 `user.unlock`, PERM-ACC-029 `user.force_credential_reset`, PERM-ACC-030 `activity.read.platform`, PERM-ACC-031 `break_glass.activate`, PERM-ACC-032 `role.configure`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own`, PERM-ACC-040 `login_history.read.platform`, PERM-ACC-041 `session_policy.configure`, PERM-ACC-047 `permission_history.read.platform`, PERM-ACC-048 `violation.read.platform`, PERM-ACC-049 `violation.report`, PERM-ACC-050 `violation.resolve.platform`, PERM-ACC-052 `approval.decide`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own`, PERM-ACC-056 `approval_policy.configure` |
| MOD-02 EVT | PERM-EVT-006 `event.review.platform`, PERM-EVT-009 `event.cancel.request`, PERM-EVT-010 `event.cancel.approve`, PERM-EVT-026 `event_report.read.platform`, PERM-EVT-027 `event.feature.platform`, PERM-EVT-032 `event_category.manage.platform`, PERM-EVT-037 `promotion_stats.read.organization` |
| MOD-03 MAP | PERM-MAP-008 `seat_map.export`, PERM-MAP-012 `seat_map.policy.configure` |
| MOD-04 BKG | PERM-BKG-008 `booking.read.platform`, PERM-BKG-011 `seat.release.platform`, PERM-BKG-012 `booking.reconcile`, PERM-BKG-020 `booking.anomaly.manage` |
| MOD-05 WRM | PERM-WRM-010 `queue_entry.list.platform`, PERM-WRM-012 `queue_policy.update.platform` |
| MOD-06 SSA | PERM-SSA-005 `allocation_policy.update`, PERM-SSA-007 `allocation_policy.update.platform`, PERM-SSA-008 `allocation.suspend` |
| MOD-07 PRC | PERM-PRC-007 `pricing.freeze`, PERM-PRC-020 `pricing_policy.platform.manage`, PERM-PRC-030 `price_snapshot.read` |
| MOD-08 PAY | PERM-PAY-006 `payment.read.platform`, PERM-PAY-019 `fee_policy.update` |
| MOD-09 TKT | PERM-TKT-003 `ticket.read.platform`, PERM-TKT-017 `ticket_signing_key.rotate` |
| MOD-10 RSL | PERM-RSL-006 `resale_listing.read.organization`, PERM-RSL-008 `resale_policy.update.platform`, PERM-RSL-012 `resale_transaction.read`, PERM-RSL-013 `resale_escrow.read`, PERM-RSL-015 `dispute.read`, PERM-RSL-016 `dispute.resolve`, PERM-RSL-019 `resale_saga.recover`, PERM-RSL-022 `resale_risk_case.read`, PERM-RSL-023 `resale_risk_case.manage` |
| MOD-11 AIM | PERM-AIM-002 `ml_dataset.read`, PERM-AIM-007 `ml_model_version.approve`, PERM-AIM-008 `ml_model.rollback`, PERM-AIM-015 `ml_policy.update`, PERM-AIM-020 `anomaly_alert.read` |
| MOD-12 RCV | PERM-RCV-005 `affected_booking.read`, PERM-RCV-021 `recovery_policy.update` |
| MOD-13 LAB | PERM-LAB-001 `lab_scenario.create`, PERM-LAB-003 `lab_scenario.update`, PERM-LAB-004 `lab_scenario.archive`, PERM-LAB-005 `lab_dataset.generate`, PERM-LAB-006 `lab_dataset.purge`, PERM-LAB-007 `lab_run.execute`, PERM-LAB-008 `lab_run.approve`, PERM-LAB-009 `lab_run.abort`, PERM-LAB-012 `lab_report.export`, PERM-LAB-013 `lab_baseline.promote`, PERM-LAB-014 `lab_settings.manage` |
| MOD-14 OPS | PERM-OPS-002 `job.read`, PERM-OPS-003 `job.retry`, PERM-OPS-005 `feature_flag.update`, PERM-OPS-006 `maintenance_window.manage`, PERM-OPS-007 `system_limit.update`, PERM-OPS-009 `notification_template.manage`, PERM-OPS-012 `notification_delivery.read`, PERM-OPS-013 `notification_delivery.resend` |
| MOD-15 GSO | PERM-GSO-009 `allocation_batch.read`, PERM-GSO-015 `allocation_solver_limit.update` |
| MOD-16 FAE | PERM-FAE-005 `access_policy.pause_emergency`, PERM-FAE-014 `fair_access_audit.read`, PERM-FAE-017 `access_policy_template.manage`, PERM-FAE-021 `risk_assessment.read`, PERM-FAE-029 `risk_rule_set.manage` |
| MOD-17 FRG | PERM-FRG-002 `fragmentation_snapshot.create`, PERM-FRG-008 `fragmentation_policy.update` |
| MOD-18 REC | PERM-REC-009 `recommendation_preset.activate`, PERM-REC-012 `recommendation_setting.update` |
| MOD-20 TTM | PERM-TTM-001 `event_timeline.read`, PERM-TTM-002 `transaction.search`, PERM-TTM-003 `state_snapshot.create`, PERM-TTM-004 `state_snapshot.read`, PERM-TTM-005 `state.reconstruct`, PERM-TTM-006 `state.compare`, PERM-TTM-007 `replay_session.create`, PERM-TTM-008 `replay_session.read`, PERM-TTM-009 `root_cause_analysis.write`, PERM-TTM-010 `trace.read`, PERM-TTM-011 `what_if.run`, PERM-TTM-013 `compensation.approve`, PERM-TTM-017 `audit_trail.read`, PERM-TTM-018 `audit_trail.export`, PERM-TTM-019 `pii.reveal`, PERM-TTM-021 `consistency_check.run`, PERM-TTM-022 `consistency_check.read`, PERM-TTM-023 `investigation.manage`, PERM-TTM-024 `investigation.read`, PERM-TTM-025 `investigation_report.export` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Super Admin **không** là tập cha của mọi quyền — xem mục con dưới đây.

### Super Admin không phải superset của Admin

Super Admin cấu hình hệ thống và quản lý role/permission; Admin làm nghiệp vụ hỗ trợ hằng ngày. Kết quả xét từng PERM ADMIN có mà SUPER_ADMIN không có (MT-09, chi tiết [permission-matrix §5](permission-matrix.md#5-super-admin-không-phải-superset-của-admin)):

Danh sách đầy đủ (21 PERM, lọc bằng script sau đặc tả v2: hỗ trợ khách hàng, ví, vé, support case, cảnh báo bất thường, báo cáo vận hành, hạn chế truy cập, duyệt chính sách giá bước 2) và lý do từng dòng: [permission-matrix §5](permission-matrix.md#5-super-admin-không-phải-superset-của-admin). PERM-TKT-013 `checkin_stats.read` là thiếu sót đã cấp `Allow` cho Super Admin (MT-09).

Hệ quả: các quyền chỉ Admin có giúp giảm bề mặt tấn công của tài khoản mạnh nhất; khi cần, Super Admin dùng break-glass có thời hạn và hậu kiểm.

- SOD-04 two-person rule + BR-ACC-025 tối thiểu 2 Super Admin; không ai tự nâng quyền.
- Break-glass có thời hạn, lý do, cảnh báo, hậu kiểm; không mở hành động bị cấm.
- DM-OPEN-03: cần seed 2 Super Admin ngay từ Phase 1, nếu không SOD-04 không thực thi được.

- Phạm vi phát hành: Phase 1 — seed 2 Super Admin để thực thi SOD-04 và BR-ACC-025 (DM-OPEN-03, chưa chốt). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

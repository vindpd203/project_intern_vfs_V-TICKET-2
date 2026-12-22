# ROLE-07 OPERATOR — Vận hành viên

> Đặc tả role **OPERATOR**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-07 |
| Mã role | `OPERATOR` |
| Tên tiếng Việt | Vận hành viên |
| Alias đặc tả v2 | R07 Operator — Nhân viên vận hành ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Operations Center — `/ops/...`; dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Nhân sự nền tảng |
| Scope gán | PLATFORM |
| Phạm vi phát hành | Phase 1 (hỗ trợ, cấu hình nền tảng cơ bản) → Phase 2 (điều phối mở bán, hàng đợi, thanh toán treo) → Phase 4 (xử lý sự cố MOD-12) → Phase 5 (LAB, truy vết TTM) |
| Thống kê | 20 module · 243 feature · 135 màn hình · 139 use case · 246 permission không-Deny còn hiệu lực · 162 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R07):** quyền hạn chính — Điều phối mở bán, hàng đợi và xử lý sự cố. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Giám sát và vận hành nền tảng trong thời gian thực, đặc biệt lúc mở bán (mục tiêu nghiên cứu 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế — chưa đo): điều tiết phòng chờ, xử lý hold kẹt, phát hiện sự cố, lập và thực thi phương án phục hồi đã được duyệt, truy vết giao dịch, chạy kịch bản tải ở Performance Lab.

## 3. Trách nhiệm

- Xác nhận/hủy bỏ sự cố (PERM-RCV-003/004), lập phương án phục hồi, dry-run, trình duyệt (PERM-RCV-006/007/008).
- Chỉ thực thi phương án đã đủ phê duyệt (PERM-RCV-013) — tái phân bổ 500–5.000 ghế là mục tiêu nghiên cứu.
- Điều tiết phòng chờ, loại entry vi phạm, tạm dừng bán/access policy khẩn cấp có lý do (PERM-WRM-008/011, PERM-EVT-019, PERM-FAE-005).
- Giải phóng hold kẹt, chạy reconcile (PERM-BKG-011/012), phục hồi thanh toán treo (PERM-PAY-007), retry job lỗi (PERM-OPS-003).
- Truy vết bằng Time Machine, ghi RCA, đề xuất bù trừ (PERM-TTM-001..012).
- Bật 2FA bắt buộc (BR-ACC-013).
- **Bổ sung theo đặc tả v2:** Xử lý thanh toán treo, bất thường đơn hàng, ngoại lệ check-in, phân công/chuyển cấp support case (PERM-PAY-035, PERM-BKG-020, PERM-TKT-024, PERM-TKT-029..031); phân loại và phân công sự cố, tạm dừng bán theo sự cố (PERM-RCV-023, 024, 027); quyết định đánh giá rủi ro truy cập (PERM-FAE-022); điều tra và kiểm tra nhất quán TTM (PERM-TTM-021, 023); gửi lại thông báo thất bại (PERM-OPS-013).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Trạng thái hệ thống, job, queue | Allow (PERM-OPS-001/002) |
| Hold/đơn/anomaly toàn nền tảng | Allow, PII che (PERM-BKG-008) |
| Sự kiện, suất, sơ đồ, chính sách toàn nền tảng | Allow — đọc (PERM-EVT-013, PERM-MAP-002) |
| Thanh toán, vé, lịch sử sở hữu | Conditional, PII che (PERM-PAY-006, PERM-TKT-003/010) |
| Sự cố, phương án, khách bị ảnh hưởng | Allow (PERM-RCV-002, 005, 009) |
| Event timeline, snapshot, trace | Allow (PERM-TTM-001..010) |
| PII không che | Chỉ qua PERM-TTM-019 với `reason` + `caseRef`, có audit |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **20/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 30 | 11 | Allow | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 12 | 8 | Allow | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 9 | 8 | Allow | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 10 | 9 | Allow | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 7 | 7 | Allow | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 5 | 5 | Allow | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 8 | 6 | Allow | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 11 | 11 | Allow | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 15 | 15 | Allow | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 6 | 5 | Allow | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 13 | 11 | Allow | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 26 | 26 | Allow | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-13 LAB | Simulation & Performance Laboratory | Phase 5 | 12 | 12 | Allow | [roles-permissions](../06-modules/13-performance-laboratory/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 10 | 8 | Allow | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 9 | 9 | Allow | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 13 | 11 | Allow | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 10 | 10 | Allow | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 2 | 2 | Allow | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 15 | 15 | Allow | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 TTM | Transaction Time Machine | Phase 5 | 23 | 23 | Allow | [roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md) |

## 6. Chức năng

Tổng: **243 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-003 | Đăng xuất | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-007 | Refresh Token | Phase 1 | Actor |
| FEAT-ACC-008 | Xác thực hai lớp | Phase 1 | Actor |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 | Actor |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 | Actor |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 | Actor |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor |
| FEAT-ACC-015 | Khóa và mở khóa tài khoản | Phase 1 | Permission |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor, Permission |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor, Permission |
| FEAT-ACC-025 | Quản lý role & permission | Phase 1 | Actor, Permission |
| FEAT-ACC-027 | Quản lý tài khoản vi phạm | Phase 1 (nguồn tự động từ MOD-16/MOD-11 khi có ở Phase 4/5) | Actor, Permission |
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 | Actor, Permission |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | Actor, Permission |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Permission |
| FEAT-EVT-010 | Quản lý các đợt mở bán (kèm tạm dừng cấp sự kiện) | Phase 1 | Actor, Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Permission |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | Actor, Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Actor, Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Actor, Permission |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Actor, Permission |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Actor, Permission |
| FEAT-MAP-025 | Thay đổi bố cục khi đang bán | Phase 2 (đánh giá) · Phase 4 (luồng MOD-12) | Actor, Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Permission |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 | Actor, Permission |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Actor, Permission |
| FEAT-BKG-015 | Phục hồi giao dịch | Phase 2 | Actor, Permission |
| FEAT-BKG-016 | Khóa / mở khóa ghế suất diễn | Phase 2 | Actor, Permission |
| FEAT-BKG-017 | Hold hệ thống (RECOVERY / ALLOCATION) | Phase 2 | Actor, Permission |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Phase 2 | Permission |
| FEAT-BKG-020 | Đồng bộ và đối soát kho vé | Phase 2 | Actor, Permission |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Phase 2 | Permission |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | Actor, Permission |
| FEAT-BKG-028 | Xử lý đơn hàng bất thường | Phase 2 | Actor, Permission |
| FEAT-WRM-008 | Phát hiện phiên trùng | Phase 2 | Actor, Permission |
| FEAT-WRM-009 | Điều chỉnh tốc độ và tham số vận hành | Phase 2 | Actor, Permission |
| FEAT-WRM-010 | Dashboard hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-011 | Cấu hình và vòng đời phòng chờ | Phase 2 | Actor, Permission |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | Phase 2 | Actor, Permission |
| FEAT-WRM-016 | Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16 sẵn sàng (Phase 4) | Permission |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi MOD-16 sẵn sàng (Phase 4) | Permission |
| FEAT-WRM-018 | Thời gian chờ tối đa | Phase 2 | Actor, Permission |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Phase 3 | Actor, Permission |
| FEAT-SSA-012 | Tạm dừng/mở lại gợi ý | Phase 3 | Actor, Permission |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Phase 3 | Actor, Permission |
| FEAT-PRC-002 | Định giá theo tốc độ bán (nhu cầu) | Phase 4 | Actor, Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor, Permission |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 | Permission |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Permission |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 | Permission |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 | Permission |
| FEAT-PAY-003 | Giữ tiền (escrow) | Phase 2 | Actor, Permission |
| FEAT-PAY-004 | Giải phóng tiền (settlement) | Phase 2 | Permission |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Phase 2 | Actor, Permission |
| FEAT-PAY-006 | Hoàn tiền một phần | Phase 2 | Actor, Permission |
| FEAT-PAY-007 | Hoàn tiền hàng loạt | Phase 2 | Actor, Permission |
| FEAT-PAY-011 | Đối soát | Phase 2 | Actor, Permission |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-013 | Phục hồi giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-015 | Khóa / mở khóa ví | Phase 2 | Actor, Permission |
| FEAT-PAY-018 | Thanh toán thành công nhưng chưa có vé | Phase 2 | Actor, Permission |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Permission |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Phase 2 | Actor, Permission |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Phase 2 | Actor, Permission |
| FEAT-TKT-007 | Chống sử dụng vé nhiều lần | Phase 2 (online) / Phase 2 mở rộng (offline) | Actor, Permission |
| FEAT-TKT-008 | Thu hồi vé | Phase 2 | Actor, Permission |
| FEAT-TKT-009 | Cấp lại vé | Phase 2 (Operator, khách) / Phase 4 (đổi ghế MOD-12) | Actor, Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-019 | Ngoại lệ check-in có phê duyệt | Phase 2 | Actor, Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Actor, Permission |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Phase 2 | Actor, Permission |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Phase 2 | Permission |
| FEAT-TKT-023 | Phân công người xử lý hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Phase 2 | Actor, Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Actor, Permission |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 | Actor, Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RSL-012 | Phục hồi giao dịch | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-016 | Phát hiện hành vi đầu cơ | Phase 4 — mở rộng | Permission |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Phase 5 — lõi | Permission |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Phase 5 — lõi | Permission |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-008 | Phát hiện hành vi mua vé bất thường | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-013 | Quản lý phiên bản mô hình — **Deprecated** | Phase 5 — lõi | Actor |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | Permission |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-020 | Bộ phát hiện bất thường nghiệp vụ (giữ ghế liên tục, giao dịch, chuyển nhượng) | Phase 5 — lõi | Actor |
| FEAT-AIM-021 | Cảnh báo rủi ro cho bộ phận vận hành | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu (rule-based fallback) | Phase 5 — lõi | Permission |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Phase 5 — lõi | Actor, Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 | Permission |
| FEAT-RCV-005 | Tái phân bổ ghế | Phase 4 | Permission |
| FEAT-RCV-006 | Giữ nhóm khách hàng | Phase 4 | Permission |
| FEAT-RCV-007 | Đề xuất nâng hạng | Phase 4 | Permission |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 | Permission |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 | Permission |
| FEAT-RCV-010 | Tạo nhiều phương án | Phase 4 | Permission |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 | Permission |
| FEAT-RCV-013 | Gửi thông báo | Phase 4 | Permission |
| FEAT-RCV-015 | Tính toán lại | Phase 4 | Permission |
| FEAT-RCV-017 | Hoàn tiền | Phase 4 | Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Permission |
| FEAT-RCV-019 | Phân loại sự cố và mức độ nghiêm trọng | Phase 4 | Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Permission |
| FEAT-RCV-021 | Tạm dừng / mở lại bán vé do sự cố | Phase 4 | Permission |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | Permission |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | Permission |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | Permission |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 | Permission |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-RCV-028 | Sai lệch dữ liệu đặt vé | Phase 4 | Permission |
| FEAT-LAB-001 | Quản lý kịch bản kiểm thử | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-002 | Quản lý dữ liệu giả lập | Phase 5 (bước 1; mở rộng v2: bước 2) | Actor, Permission |
| FEAT-LAB-003 | Load Testing | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-004 | Stress Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-005 | Spike Testing | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-006 | Soak Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-007 | Concurrency Testing | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-008 | Failure Simulation | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog) | Actor, Permission |
| FEAT-LAB-009 | Algorithm Benchmark | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-010 | Performance Monitoring | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-011 | So sánh kết quả | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-012 | Xuất báo cáo | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-013 | Mô phỏng hành vi người dùng ảo (persona mix) | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-014 | Scalability Testing | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-015 | Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | Phase 5 (bước 2) | Actor, Permission |
| FEAT-LAB-016 | Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | Phase 5 (bước 1) | Actor, Permission |
| FEAT-OPS-007 | Background Jobs | Phase 1 | Actor |
| FEAT-OPS-009 | Metrics | Phase 2 | Actor |
| FEAT-OPS-011 | Health Check | Phase 1 | Actor |
| FEAT-OPS-018 | Operations Dashboard (theo dõi API, DB, Redis, hàng đợi) | Phase 2 → Phase 5 | Actor |
| FEAT-OPS-022 | Feature Flags | Phase 2 | Actor |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-024 | System Limits | Phase 2 | Actor |
| FEAT-OPS-025 | Disaster Recovery Plan & Recovery Time Tracking | Phase 5 | Actor |
| FEAT-OPS-026 | Notification Channels & Delivery | Phase 1 (in-app, email) → Phase 2 (retry, gửi lại) → Phase 5 (SMS mô phỏng, push) | Actor |
| FEAT-OPS-028 | Notification Template Management | Phase 1 (seed, chỉ đọc) → Phase 2 (chỉnh sửa, kích hoạt) | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-001 | Gom yêu cầu phân bổ | Phase 3 (nguồn LOTTERY: Phase 4) | Actor |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 | Permission |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 | Actor, Permission |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | Permission |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 | Permission |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 | Permission |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 | Permission |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Phase 3 (PoC-05) | Actor, Permission |
| FEAT-GSO-011 | Timeout và Fallback | Phase 3 | Actor, Permission |
| FEAT-GSO-012 | Commit kết quả (hold ALLOCATION) | Phase 3 | Actor, Permission |
| FEAT-GSO-014 | Phân tích kho ghế trống và cấu trúc dãy | Phase 3 | Actor, Permission |
| FEAT-GSO-015 | Phân tích nhu cầu theo nhóm | Phase 3 | Actor, Permission |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 | Permission |
| FEAT-GSO-017 | Hồ sơ trọng số mục tiêu | Phase 3 | Actor, Permission |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Phase 3 | Actor, Permission |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 | Actor, Permission |
| FEAT-FAE-002 | Lottery | Phase 4 | Permission |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Phase 4 | Actor, Permission |
| FEAT-FAE-010 | Đánh giá tính công bằng (+ phân bố, tập trung, từ chối, cảnh báo nhầm) | Phase 4 | Permission |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | Actor, Permission |
| FEAT-FAE-015 | Phát hiện hành vi lạm dụng | Phase 4 | Actor, Permission |
| FEAT-FAE-016 | Chấm điểm rủi ro | Phase 4 | Actor, Permission |
| FEAT-FAE-017 | Xác minh bổ sung và tạm hạn chế | Phase 4 | Actor, Permission |
| FEAT-FAE-018 | Khiếu nại và xem xét lại | Phase 4 | Actor, Permission |
| FEAT-FAE-019 | Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | Phase 4 | Actor, Permission |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Phase 4 | Actor, Permission |
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Phase 3 | Actor, Permission |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Phase 3 | Actor, Permission |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Phase 3 (mô hình MOD-11: Phase 5) | Permission |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Phase 3 | Permission |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Phase 3 | Permission |
| FEAT-FRG-006 | Đánh giá ảnh hưởng và dự báo phân mảnh sau mỗi lựa chọn | Phase 3 | Permission |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Phase 3 | Actor, Permission |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | Phase 3 | Actor, Permission |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Phase 3 | Actor, Permission |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | Actor, Permission |
| FEAT-FRG-011 | Đề xuất vị trí thay thế | Phase 3 | Actor, Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Actor, Permission |
| FEAT-REC-004 | Top-K Recommendation | Phase 3 | Actor, Permission |
| FEAT-REC-005 | Phân tích điểm số | Phase 3 (đánh giá offline: Phase 5) | Actor, Permission |
| FEAT-TWN-001 | Tạo kịch bản mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-002 | Cấu hình hành vi người dùng | Phase 5 | Actor, Permission |
| FEAT-TWN-003 | Mô phỏng bán vé | Phase 5 | Actor, Permission |
| FEAT-TWN-004 | Mô phỏng hàng đợi | Phase 5 | Actor, Permission |
| FEAT-TWN-005 | Mô phỏng doanh thu | Phase 5 | Permission |
| FEAT-TWN-006 | Mô phỏng thay đổi giá | Phase 5 | Permission |
| FEAT-TWN-007 | Mô phỏng sự cố | Phase 5 | Actor, Permission |
| FEAT-TWN-008 | Mô phỏng thay đổi sơ đồ | Phase 5 | Permission |
| FEAT-TWN-009 | Điều chỉnh tốc độ mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-010 | Pause/Resume | Phase 5 | Actor, Permission |
| FEAT-TWN-011 | Random Seed | Phase 5 | Actor, Permission |
| FEAT-TWN-012 | So sánh kịch bản | Phase 5 | Actor, Permission |
| FEAT-TWN-013 | What-if Analysis | Phase 5 | Permission |
| FEAT-TWN-014 | Xuất báo cáo | Phase 5 | Actor, Permission |
| FEAT-TWN-015 | Tập khách hàng giả lập | Phase 5 | Actor, Permission |
| FEAT-TWN-016 | Mô phỏng thay đổi sức chứa (tăng/giảm) | Phase 5 | Permission |
| FEAT-TWN-017 | Mô phỏng chiến lược tối ưu ghế | Phase 5 | Actor, Permission |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | Actor, Permission |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | Actor, Permission |
| FEAT-TWN-020 | Đề xuất cấu hình phù hợp | Phase 5 | Actor, Permission |
| FEAT-TWN-021 | Lịch sử mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | Phase 5 | Actor, Permission |
| FEAT-TTM-001 | Event Timeline | Phase 5 | Permission |
| FEAT-TTM-002 | Transaction Search | Phase 5 | Permission |
| FEAT-TTM-003 | State Snapshot | Phase 5 | Permission |
| FEAT-TTM-004 | State Reconstruction | Phase 5 | Permission |
| FEAT-TTM-005 | State Comparison | Phase 5 | Permission |
| FEAT-TTM-006 | Event Replay | Phase 5 | Permission |
| FEAT-TTM-007 | Root Cause Analysis | Phase 5 | Permission |
| FEAT-TTM-008 | Distributed Tracing | Phase 5 | Permission |
| FEAT-TTM-009 | Mô phỏng phương án thay thế | Phase 5 | Permission |
| FEAT-TTM-010 | Compensating Transaction | Phase 5 | Permission |
| FEAT-TTM-011 | Recovery History | Phase 5 | Permission |
| FEAT-TTM-012 | Audit Trail | Phase 5 | Permission |
| FEAT-TTM-013 | Danh mục lịch sử giao dịch (Event History Catalog) | Phase 5 | Permission |
| FEAT-TTM-014 | Ngữ cảnh tại thời điểm (Point-in-time Context) | Phase 5 | Permission |
| FEAT-TTM-015 | Đối chiếu dữ liệu xuyên module | Phase 5 | Permission |
| FEAT-TTM-016 | Mô phỏng lại giao dịch cô lập | Phase 5 | Permission |
| FEAT-TTM-017 | Phát hiện bước lỗi | Phase 5 | Permission |
| FEAT-TTM-018 | Xác định phạm vi ảnh hưởng | Phase 5 | Permission |
| FEAT-TTM-019 | Hồ sơ điều tra & báo cáo điều tra | Phase 5 | Permission |

## 7. Màn hình theo portal

Tổng: **135 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Operations Center** (`/ops/...`); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Operations Center (98)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-030 | `/ops/approvals` | Hộp phê duyệt vận hành: bước đánh giá tác động do policy giao Operator (ví dụ đổi sơ đồ sau mở bán), yêu cầu do Operator tạo | Operations Center | Operator |
| SCR-EVT-014 | `/ops/performances` | Giám sát suất đang bán, tạm dừng khẩn cấp | Operations Center | OP; AD (xem) |
| SCR-MAP-001 | `/organizer/studio/venues/:venueId/seat-maps`; `/ops/seat-maps?venueId=` | Danh sách sơ đồ của địa điểm | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-005 | `/organizer/studio/seat-maps/:seatMapId/versions`; `/ops/seat-maps/:seatMapId/versions` | Lịch sử phiên bản & so sánh | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-007 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`; `/ops/seat-maps/:seatMapId/versions/:versionId/preview`; `/staff/performances/:performanceId/seat-map` (Staff, version của suất được phân công) | Preview | Organizer Portal; Operations Center; Staff Portal | Organizer, Venue Manager, Operator, Staff (assigned) |
| SCR-MAP-008 | `/organizer/performances/:performanceId/heatmap` (chờ chuẩn hóa UI-OD-02 sang dạng lồng `/organizer/events/:eventId/performances/:performanceId/heatmap`), `/ops/performances/:performanceId/heatmap` | Heatmap & dashboard sơ đồ ghế | Organizer Portal; Operations Center | Organizer, Operator, Analyst, Admin |
| SCR-MAP-010 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`; `/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Đánh giá tác động đổi bố cục | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-MAP-015 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`; `/ops/seat-maps/:seatMapId/versions/:versionId/history` | Lịch sử chỉnh sửa | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-016 | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`; `/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Yêu cầu thay đổi sơ đồ đã mở bán | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-BKG-008 | `/ops/booking` | Booking Monitor (vận hành) | Operations Center | Operator, Super Admin (break-glass), Admin (chỉ đọc) |
| SCR-BKG-009 | `/ops/orders` | Tìm kiếm đơn hàng | Operations Center | Operator, Admin (có `supportCaseId`, chỉ đọc) |
| SCR-BKG-010 | `/ops/orders/anomalies` | Đơn hàng bất thường | Operations Center | Operator, Super Admin (break-glass), Accountant/Admin (chỉ đọc) |
| SCR-WRM-004 | `/ops/queues/:roomId` | Dashboard hàng đợi (vận hành) | Operations Center | Operator; Analyst, Admin, Super Admin (chỉ đọc) |
| SCR-WRM-005 | `/ops/queues/:roomId/entries` | Entry và tín hiệu bất thường | Operations Center | Operator; Admin, Super Admin (chỉ đọc) |
| SCR-SSA-005 | `/organizer/events/{eventId}/allocation-insights`; Analyst/Operator: `/ops/analytics/allocation?performanceId=` | Nhật ký & chỉ số gợi ý | Organizer Portal; Operations Center | Organizer, Analyst, Operator |
| SCR-SSA-006 | `/ops/performances/{performanceId}/allocation` | Điều khiển gợi ý (kill switch) | Operations Center | Operator; Organizer (qua SCR-SSA-004 tab "Vận hành") |
| SCR-PRC-010 | `/ops/pricing` | — | Operations Center | OP |
| SCR-PRC-016 | `/ops/analytics/pricing` | — | Operations Center | AN, OP |
| SCR-PAY-015 | `/ops/payments` | — | Operations Center | Operator |
| SCR-TKT-007 | `/ops/checkin` | — | Operations Center | Operator, Admin |
| SCR-TKT-011 | `/ops/tickets/:ticketId` | — | Operations Center | Operator, Admin |
| SCR-TKT-023 | `/ops/support` | — | Operations Center | Operator, Admin (cấp 3), Analyst (chỉ thống kê) |
| SCR-RSL-012 | `/ops/resale/sagas` | Giám sát saga bán lại | Operations Center | Operator |
| SCR-AIM-004 | `/ops/analytics/ml/models/{modelId}` | Mô hình & phiên bản | Operations Center | Analyst, Operator; Admin (chỉ đọc + rollback) |
| SCR-AIM-008 | `/ops/anomalies` | Cảnh báo bất thường & rủi ro | Operations Center | Operator; Admin (xem); Analyst (bút danh, chỉ đọc) |
| SCR-AIM-010 | `/ops/queue-rooms/{roomId}` (tab "Dự báo bỏ hàng đợi") | Panel bỏ hàng đợi | Operations Center | Operator, Organizer (xem qua Organizer Portal màn hình hàng đợi của MOD-07) |
| SCR-AIM-016 | `/ops/analytics` | Dashboard phân tích tổng quan | Operations Center | Analyst, Operator |
| SCR-AIM-017 | `/ops/analytics/reports`, `/organizer/reports/library`, `/finance/reports/library` | Thư viện báo cáo & lịch gửi | Operations Center; Organizer Portal; Finance Portal | Analyst, Operator, Organizer, Accountant (theo scope) |
| SCR-AIM-018 | `/ops/analytics/ml/monitoring` | Giám sát mô hình & chế độ dự phòng | Operations Center | Analyst, Operator; Super Admin (đổi chế độ qua SCR-AIM-012) |
| SCR-RCV-001 | `/ops/incidents` | — | Operations Center | Operator, Admin, Super Admin (đọc) |
| SCR-RCV-002 | `/ops/incidents/new`, `/staff/incidents/new`, `/organizer/incidents/new` | — | Operations Center, Staff Portal, Organizer Portal | Operator, Staff, Venue Manager, Organizer |
| SCR-RCV-003 | `/ops/incidents/:incidentId` | — | Operations Center | Operator; Organizer, Accountant (đọc, scope tổ chức) |
| SCR-RCV-004 | `/ops/incidents/:incidentId/plans/:planId` | — | Operations Center | Operator |
| SCR-RCV-007 | `/ops/incidents/:incidentId/execution` | — | Operations Center | Operator |
| SCR-RCV-009 | `/ops/incidents/:incidentId/report` | — | Operations Center | Operator; Organizer, Accountant, Admin, Super Admin, Analyst (đọc) |
| SCR-RCV-011 | `/ops/incidents/dashboard` | — | Operations Center | Operator, Admin, Super Admin; Analyst (chỉ số tổng hợp) |
| SCR-RCV-013 | `/ops/incidents/:incidentId/refunds` | — | Operations Center | Operator; Accountant (đọc) |
| SCR-RCV-014 | `/ops/incidents/:incidentId/discrepancies` | — | Operations Center | Operator; Accountant (đọc, hành động tiền qua phê duyệt) |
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
| SCR-GSO-006 | `/ops/optimization/batches` | Giám sát phân bổ | Operations Center | OPERATOR (ANALYST chỉ đọc) |
| SCR-GSO-007 | `/ops/optimization/compare` | So sánh chiến lược và chạy thử | Operations Center | OPERATOR, ANALYST |
| SCR-GSO-009 | `/ops/optimization/analysis/{performanceId}` | Phân tích kho ghế và nhu cầu | Operations Center | OPERATOR, ANALYST |
| SCR-GSO-012 | `/ops/optimization/batches/{batchId}/evaluation` | Đánh giá kết quả batch | Operations Center | OPERATOR, ANALYST |
| SCR-FAE-006 | `/ops/fairness/policies` | — | Operations Center | OP (xem: AD, SA) |
| SCR-FAE-007 | `/ops/analytics/fairness/:policyId` | — | Operations Center | AN, OP, AD (ORG: tab "Báo cáo công bằng" trong SCR-FAE-001) |
| SCR-FAE-009 | `/ops/fairness/draws/:drawId/exclusions` | — | Operations Center | OP |
| SCR-FAE-012 | `/ops/fairness/risk` | — | Operations Center | OP (xem: AD, SA qua Admin Portal liên kết) |
| SCR-FAE-013 | `/ops/fairness/risk/:assessmentId` | — | Operations Center | OP |
| SCR-FAE-014 | `/ops/fairness/appeals` | — | Operations Center | OP |
| SCR-FAE-019 | `/ops/analytics/fairness/compare` | — | Operations Center | AN, OP, AD (ORG: tab so sánh trong Organizer Portal, chỉ policy của tổ chức) |
| SCR-FRG-001 | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) |
| SCR-FRG-002 | `/ops/optimization/fragmentation/:performanceId/heatmap` (lớp nhúng tại `/ops/performances/:performanceId/seat-map`) · `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Fragmentation Heatmap | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ |
| SCR-FRG-003 | `/ops/optimization/fragmentation/:performanceId/forecast` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` · `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Group Size, Group Demand & Forecast | Operations Center · Organizer Portal · Finance Portal | Analyst, Operator · Organizer · Accountant (view rút gọn) |
| SCR-FRG-004 | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations` · `/ops/optimization/fragmentation/:performanceId/recommendations` | Recommendations | Organizer Portal · Operations Center | Organizer · Operator (ALLOCATION_*) |
| SCR-FRG-005 | `/ops/optimization/fragmentation/:performanceId/what-if` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Impact What-if, Option Comparison & Alternatives | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-007 | `/ops/optimization/fragmentation/:performanceId/snapshots` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Snapshot History | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-008 | `/ops/optimization/fragmentation/alerts` · `/organizer/events/:eventId/fragmentation/alerts` | Fragmentation Alerts | Operations Center · Organizer Portal | Operator, Analyst (chỉ xem) · Organizer, Venue Manager¹ (chỉ xem) |
| SCR-FRG-009 | `/ops/optimization/fragmentation/:performanceId/comparisons?base=&target=` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Before/After Comparison | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-REC-006 | `/ops/analytics/recommendations/insights` (thay `/analytics/recommendation/insights` đã bỏ); Organizer: `/organizer/events/:eventId/recommendations/insights` | Hiệu quả gợi ý | Operations Center; Organizer Portal | Analyst, Operator; Organizer |
| SCR-REC-007 | `/ops/performances/:performanceId/recommendation`; Organizer (trước mở bán): `/organizer/events/:eventId/performances/:performanceId/settings` | Điều khiển gợi ý | Operations Center; Organizer Portal | Operator, Super Admin; Organizer |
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
| SCR-TTM-001 | `/ops/timeline` | — | Operations Center | Operator, Accountant (tài chính), Admin, Super Admin |
| SCR-TTM-002 | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | — | Operations Center | như trên |
| SCR-TTM-003 | `/ops/timeline/compare` | — | Operations Center | như trên |
| SCR-TTM-004 | `/ops/timeline/replays/:sessionId` | — | Operations Center | Operator, Super Admin, Accountant (phiên của mình), Admin (đọc), Analyst (phiên ẩn danh, what-if) |
| SCR-TTM-005 | `/ops/timeline/traces/:traceId` | — | Operations Center | Operator, Admin, Super Admin |
| SCR-TTM-006 | `/ops/timeline/compensations/:compensationId` (và `/new`) | — | Operations Center | Operator, Accountant |
| SCR-TTM-008 | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | — | Operations Center, Organizer Portal | Operator, Accountant, Admin, Super Admin, Organizer, Analyst |
| SCR-TTM-010 | `/ops/timeline/investigations` | — | Operations Center | Operator, Super Admin; Accountant (hồ sơ tài chính); Admin (đọc) |
| SCR-TTM-011 | `/ops/timeline/investigations/:investigationId` | — | Operations Center | như SCR-TTM-010 |
| SCR-TTM-012 | `/ops/timeline/context` | — | Operations Center | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| SCR-TTM-013 | `/finance/reconciliation/trace/:checkId`, `/ops/timeline/consistency/:checkId` | — | Finance Portal, Operations Center | Accountant, Operator, Super Admin; Admin (đọc) |
| SCR-TTM-014 | `/ops/timeline/history-catalog` | — | Operations Center | Operator, Admin, Super Admin |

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

### Organizer Portal (5)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |
| SCR-WRM-003 | `/organizer/events/:eventId/performances/:performanceId/queue` | Cấu hình phòng chờ | Organizer Portal | Organizer, Operator |
| SCR-SSA-004 | `/organizer/events/{eventId}/allocation-policy` | Chính sách phân bổ sự kiện | Organizer Portal | Organizer (sửa); Venue Manager, Analyst, Operator (xem) |
| SCR-FAE-001 | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | — | Organizer Portal | ORG (xem: OP, AD) |
| SCR-FAE-010 | `/organizer/events/:eventId/purchase-limits` | — | Organizer Portal | ORG (xem: OP, AD) |

### Finance Portal (8)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-PAY-005 | `/finance/refunds` | — | Finance Portal | Accountant; Operator/Admin/Organizer dùng cùng màn hình nhúng tại `/ops/refunds`, `/admin/refunds`, `/organizer/refunds` (alias route trong portal của mình) |
| SCR-PAY-006 | `/finance/refunds/:refundId` | — | Finance Portal | Accountant (xem + liên kết hộp duyệt MOD-01); Operator/Admin/Organizer xem qua alias route |
| SCR-PAY-007 | `/finance/refund-batches` | — | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches` |
| SCR-PAY-008 | `/finance/refund-batches/:batchId` | — | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches/:batchId` |
| SCR-PAY-010 | `/finance/reconciliation` | — | Finance Portal | Accountant; Operator qua alias `/ops/reconciliation` |
| SCR-PAY-011 | `/finance/reconciliation/:runId` | — | Finance Portal | Accountant; Operator (xem) qua alias |
| SCR-PAY-016 | `/finance/wallets` | — | Finance Portal | Accountant; Admin qua alias `/admin/wallets`; Operator (tra cứu có support case) qua `/ops/wallets` |
| SCR-PAY-020 | `/finance/dashboards/refunds` | — | Finance Portal | Accountant; Operator qua `/ops/refunds/dashboard`; Organizer (tổ chức mình) qua `/organizer/refunds/dashboard` |

### Admin Portal (5)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-014 | `/admin/users` | Danh sách, tìm kiếm & lọc người dùng (PII che) | Admin Portal | Admin, Super Admin; Operator (có mã sự cố) |
| SCR-ACC-026 | `/admin/violations` | Hàng chờ và xử lý tài khoản vi phạm | Admin Portal | Admin, Super Admin; Operator (xem có điều kiện) |
| SCR-FAE-008 | `/admin/fairness/audit` | — | Admin Portal | AD, SA, OP |
| SCR-FAE-017 | `/admin/fairness/risk-rules` | — | Admin Portal | AD, SA (xem: OP) |
| SCR-TTM-009 | `/admin/audit` (chi tiết: `/admin/audit/:auditLogId`) | — | Admin Portal | Admin, Super Admin; Operator/Accountant (lọc theo phạm vi) |

### Thành phần dùng chung / nhúng (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TWN-008 | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | (modal, theo portal của màn hình gốc) | Như PERM-TWN-009 |

## 8. Use Cases

Tổng: **139 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-003 | Đăng xuất | User đã đăng nhập |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập |
| UC-ACC-014 | Xem lịch sử hoạt động | User đã đăng nhập; Admin (hỗ trợ) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| UC-EVT-007 | Tạm dừng bán khẩn cấp | Operator; Organizer (nhận thông báo) |
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Venue Manager, Operator, Admin |
| UC-EVT-022 | Tạm dừng bán toàn sự kiện | Organizer, Operator |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst, Operator, Admin |
| UC-MAP-007 | Quản lý lịch sử phiên bản | Venue Manager, Organizer (ghi); Operator, Admin (đọc) |
| UC-MAP-009 | Xem trước sơ đồ | Venue Manager, Organizer, Operator |
| UC-MAP-011 | Xem heatmap và dashboard sơ đồ ghế | Organizer, Operator, Analyst |
| UC-MAP-012 | Đổi bố cục khi đang bán | Venue Manager, Organizer, Operator |
| UC-MAP-017 | Khôi phục phiên bản và xem lịch sử chỉnh sửa | Venue Manager, Organizer; Operator (chỉ xem lịch sử) |
| UC-MAP-018 | Yêu cầu thay đổi sơ đồ đã mở bán | Venue Manager, Organizer, Operator (conditional) — người tạo; người duyệt theo approval policy của MOD-01; System (MOD-02, MOD-04, MOD-12, MOD-14) |
| UC-BKG-009 | Tra cứu trạng thái hold / đơn / tồn kho | Customer, Organizer, Operator, Accountant |
| UC-BKG-010 | Khóa / mở khóa ghế | Organizer, Venue Manager, Operator |
| UC-BKG-011 | Phục hồi giao dịch | System (reconciler), Operator |
| UC-BKG-012 | Hold hệ thống | MOD-12 (Operator thực thi plan đã duyệt), MOD-15 |
| UC-BKG-018 | Lịch sử và tìm kiếm đơn | Customer, Organizer, Operator |
| UC-BKG-019 | Xử lý đơn bất thường | System (reconciler phát hiện), Operator |
| UC-BKG-022 | Đồng bộ kho vé | System (job định kỳ), Operator |
| UC-WRM-007 | Cấu hình và vận hành vòng đời phòng chờ | Organizer, Operator; System |
| UC-WRM-008 | Điều chỉnh tốc độ tiếp nhận | Operator, Organizer; System (adaptive) |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator; Organizer, Analyst (chỉ số liệu); Admin, Super Admin (chỉ đọc) |
| UC-WRM-013 | Tự động giảm lưu lượng khi quá tải | System (guard); Operator |
| UC-SSA-005 | Tạm dừng / mở lại gợi ý | Operator (mọi performance), Organizer (tổ chức) |
| UC-SSA-006 | Xem log và chỉ số phân bổ | Organizer, Analyst, Operator |
| UC-PRC-010 | Đóng băng giá động khẩn cấp | Operator, Organizer |
| UC-PAY-005 | Tạo hoàn tiền thủ công (toàn phần / một phần) | Operator, Admin (tranh chấp), Organizer (sự kiện tổ chức mình), Accountant; MOD-12 (hệ thống) |
| UC-PAY-007 | Hoàn tiền hàng loạt khi hủy suất diễn | Hệ thống, Accountant, Operator |
| UC-PAY-008 | Giữ và giải phóng tiền escrow | Hệ thống, Accountant, Operator, Organizer (xem) |
| UC-PAY-010 | Chạy đối soát | Accountant, Operator, hệ thống (02:00 hằng ngày) |
| UC-PAY-012 | Xem lịch sử giao dịch | Customer, Organizer, Accountant, Operator, Admin |
| UC-PAY-013 | Phục hồi payment / refund treo | Hệ thống (job 60 s), Operator |
| UC-PAY-019 | Xử lý thanh toán thành công nhưng chưa có vé | Hệ thống (orphan detector); MOD-09, MOD-12, MOD-20; Operator/Accountant |
| UC-PAY-022 | Theo dõi tiến độ hoàn tiền | Customer; Accountant, Operator, Organizer |
| UC-TKT-006 | Cấp lại vé | Customer (Phase 2 mở rộng), Operator, Admin (tranh chấp), MOD-12 |
| UC-TKT-007 | Thu hồi vé | Hệ thống (refund), Operator, Organizer, Admin |
| UC-TKT-008 | Xem lịch sử sở hữu | Customer, Organizer, Operator, Admin |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| UC-TKT-011 | Check-in offline và đồng bộ (Phase 2 mở rộng) | Staff, Operator |
| UC-TKT-016 | Ngoại lệ check-in có phê duyệt | Staff (yêu cầu), Organizer của sự kiện / Operator (duyệt), MOD-01 engine phê duyệt |
| UC-TKT-017 | Giám sát cổng, điều phối khách và quét bất thường | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) |
| UC-TKT-019 | Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator, Admin (cấp 3), Customer |
| UC-RSL-008 | Phục hồi saga bị kẹt | System; Operator |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer; Staff/Operator xử lý yêu cầu hỗ trợ (MOD-09); Admin; Accountant (engine phê duyệt MOD-01) |
| UC-AIM-006 | Rollback / kill switch | Admin, Operator (rollback khẩn cấp), Super Admin (kill switch) |
| UC-AIM-007 | Xem dự báo nhu cầu, doanh thu, bán hết | Organizer; Accountant (doanh thu); Operator (bán hết) |
| UC-AIM-008 | Xử lý cảnh báo bất thường / rủi ro | Operator; Admin |
| UC-AIM-011 | Theo dõi dự báo bỏ hàng đợi | Operator; Organizer |
| UC-AIM-013 | Xem dự báo lưu lượng truy cập và tỷ lệ lấp đầy | Operator; Organizer |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer; Accountant; Operator; Analyst; Admin; System (scheduler) |
| UC-AIM-018 | Xuất báo cáo | Organizer; Accountant; Operator; Analyst; Admin |
| UC-AIM-019 | Xem dashboard phân tích | Organizer; Accountant; Operator; Analyst; Admin |
| UC-RCV-001 | Báo cáo & xác nhận sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (báo cáo) |
| UC-RCV-002 | Đánh giá phạm vi ảnh hưởng | System, Operator |
| UC-RCV-003 | Lập phương án phục hồi | Operator |
| UC-RCV-004 | Dry-run, so sánh & trình duyệt | Operator; Secondary: MOD-04 BKG, MOD-19 TWN (từ Phase 5; Phase 4 dry-run nội bộ — BR-RCV-011) |
| UC-RCV-006 | Thực thi phương án & gửi đề xuất | Operator, System |
| UC-RCV-009 | Tính toán lại cho khách từ chối (plan con) | Operator |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| UC-RCV-013 | Hủy bỏ sự cố (báo nhầm) | Operator |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| UC-RCV-015 | Tạm dừng và mở lại bán vé do sự cố | Primary: Operator; Secondary: Organizer, MOD-02 EVT |
| UC-RCV-016 | Xử lý ghế hỏng và bàn giao bảo trì | Primary: Venue Manager (báo cáo, bàn giao), Operator; Secondary: MOD-04 BKG |
| UC-RCV-017 | Xử lý thay đổi sân khấu và giảm sức chứa | Primary: Organizer (báo cáo), Operator; Secondary: MOD-03 MAP |
| UC-RCV-018 | Đánh giá thay đổi sơ đồ sau mở bán | Primary: System; Secondary: Organizer/Venue Manager (người yêu cầu), người duyệt thay đổi sơ đồ, Operator, MOD-03 MAP, MOD-01 |
| UC-RCV-019 | Đổi địa điểm suất diễn | Primary: Organizer, Operator; Secondary: Customer, MOD-02, MOD-04, MOD-09 |
| UC-RCV-020 | Điều phối hoãn/hủy sự kiện và suất diễn | Primary: System; Secondary: Customer, Operator, Accountant, MOD-02, MOD-08 |
| UC-RCV-021 | Xử lý thanh toán thành công nhưng chưa có vé | Primary: System; Secondary: Customer, Operator, MOD-08, MOD-04, MOD-09 |
| UC-RCV-022 | Khắc phục sai lệch dữ liệu đặt vé | Primary: Operator; Secondary: Accountant (duyệt hành động tiền), Customer, MOD-20 TTM |
| UC-LAB-001 | Định nghĩa kịch bản kiểm thử | Operator; Analyst nền tảng (chỉ `BENCHMARK`) |
| UC-LAB-002 | Sinh và quản lý dataset | Operator; Analyst (dataset benchmark) |
| UC-LAB-003 | Chạy kiểm thử tải (load, spike, stress, soak, scalability) | Operator; Runner; Super Admin (duyệt cho stress/soak trên môi trường chung) |
| UC-LAB-004 | Chạy kiểm thử đồng thời | Operator; Runner |
| UC-LAB-005 | Chạy failure simulation | Operator; Runner; Super Admin (duyệt trên môi trường chung) |
| UC-LAB-006 | Chạy algorithm benchmark | Analyst, Operator; GitHub Actions (CI) |
| UC-LAB-007 | Giám sát run | Operator, Analyst; Runner (gửi dữ liệu) |
| UC-LAB-008 | So sánh và đặt baseline | Operator, Analyst |
| UC-LAB-009 | Xuất báo cáo | Operator, Analyst, Admin (đọc) |
| UC-LAB-011 | Cấu hình hỗn hợp hành vi người dùng ảo | Operator |
| UC-LAB-012 | Theo dõi tính đúng và điều tra vi phạm | Operator, Analyst (đọc); runner |
| UC-OPS-005 | Theo dõi sức khỏe hệ thống trong Ops Center | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| UC-OPS-006 | Xử lý job DEAD | ROLE-07 Operator |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-OPS-016 | Gửi lại thông báo thất bại | ROLE-07 Operator |
| UC-OPS-017 | Theo dõi dashboard vận hành trong cửa sổ mở bán | ROLE-07 Operator (Admin, Super Admin chỉ đọc) |
| UC-GSO-003 | Mở và đóng batch | Organizer, Operator (đóng sớm), System (timer) |
| UC-GSO-005 | Timeout và fallback | System worker, Operator |
| UC-GSO-008 | Dry-run so sánh thuật toán | Analyst (chính), Organizer, Operator; Python/OR-Tools runner |
| UC-GSO-009 | Giám sát và hủy batch | Operator; Organizer (hủy batch của tổ chức) |
| UC-GSO-012 | Phân tích kho ghế và nhu cầu | Organizer, Operator, Analyst; MOD-04 (trạng thái ghế, histogram đơn), MOD-17 (segment, ghế lẻ) |
| UC-GSO-013 | Quản lý hồ sơ trọng số | Organizer; Operator, Analyst (đọc) |
| UC-GSO-014 | Chạy thử và áp dụng | Organizer (chính), Operator, Analyst; MOD-04 (snapshot) |
| UC-GSO-015 | Đánh giá kết quả batch | Operator, Organizer, Analyst; Accountant (doanh thu) |
| UC-FAE-004 | Đóng đăng ký và thực thi bốc thăm | Organizer, System (scheduler), Operator (chỉ retry) |
| UC-FAE-008 | Tạm dừng khẩn cấp và tiếp tục | Operator (Super Admin qua break-glass) |
| UC-FAE-011 | Kiểm toán audit trail | Admin, Operator, Organizer (tổ chức mình) |
| UC-FAE-012 | Loại entry bot/trùng | Operator; System (khi `identity.user.locked`) |
| UC-FAE-017 | Xử lý hồ sơ rủi ro | Operator |
| UC-FAE-020 | Xét khiếu nại và xem xét lại | Operator (lần 1), Admin (xem xét lại) |
| UC-FAE-022 | So sánh hiệu quả chính sách | Analyst, Organizer (tổ chức mình), Operator |
| UC-FRG-001 | Chạy phân tích phân mảnh (tạo snapshot) | Organizer, Operator (on-demand); Scheduler (định kỳ); TWN (mô phỏng). Analyst **không** tạo snapshot (snapshot thuộc schema vận hành, là đầu vào của đề xuất — MT-08); Analyst đọc snapshot qua PERM-FRG-001 và dùng what-if PERM-FRG-004 |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| UC-FRG-005 | Đánh giá tác động phân mảnh của một lượt đặt | MOD-06 SSA, MOD-15 GSO (system, in-process); Analyst/Organizer/Operator (what-if qua API) |
| UC-FRG-006 | Xem heatmap rủi ro trên sơ đồ ghế | Operator, Organizer, Venue Manager, Analyst |
| UC-FRG-007 | Xử lý đề xuất tối ưu | Organizer; Operator (chỉ loại ALLOCATION_*) |
| UC-FRG-009 | So sánh phương án đặt ghế và đề xuất vị trí thay thế | MOD-06 SSA, MOD-18 REC, MOD-15 GSO (system, in-process); Analyst, Organizer, Operator (what-if qua API) |
| UC-FRG-010 | Xử lý cảnh báo khu vực phân mảnh cao | Operator, Organizer (xác nhận); Analyst, Venue Manager (xem); System (sinh, tự đóng) |
| UC-FRG-011 | So sánh hiệu quả trước và sau tối ưu | Analyst, Organizer, Operator; System: MOD-15 GSO, MOD-12 RCV (yêu cầu snapshot ngữ cảnh), MOD-19 TWN (thư viện) |
| UC-FRG-012 | Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm | Organizer, Operator, Analyst; Venue Manager (theo venue, chỉ phần không có dự báo tiền) |
| UC-REC-009 | Phân tích hiệu quả và đánh giá offline | Analyst; Organizer (xem tổng hợp); Operator (chẩn đoán) |
| UC-REC-010 | Tắt/bật REC khẩn cấp | Operator, Super Admin; Organizer (trước khi mở bán) |
| UC-TWN-001 | Tạo và cấu hình kịch bản (Digital Twin Builder) | Organizer, Analyst, Operator; Venue Manager (chỉ đánh giá sơ đồ) |
| UC-TWN-002 | Chạy mô phỏng bán vé | Organizer, Analyst, Operator; Job worker (hệ thống) |
| UC-TWN-003 | Điều khiển run | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |
| UC-TWN-004 | Mô phỏng sự cố và hoàn tiền | Operator, Analyst; Organizer (chỉ `SECTION_CLOSURE`) |
| UC-TWN-005 | Dry-run phương án phục hồi | Operator (người tạo plan); MOD-12 RCV (gọi nội bộ) |
| UC-TWN-006 | So sánh kịch bản | Organizer, Analyst, Operator |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Organizer, Analyst, Operator; Accountant (chỉ doanh thu) |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem phần chi phí – lợi ích) |
| UC-TWN-010 | Chuyển cấu hình sang sự kiện thật | Organizer (tạo, rút); Operator (chỉ `QUEUE_POLICY`); người duyệt theo approval policy của MOD-01; module đích (MOD-02/07/05/16/15/06 — hệ thống) |
| UC-TTM-001 | Tra cứu giao dịch & xem timeline | Operator (primary), Accountant, Admin, Super Admin |
| UC-TTM-002 | Tạo snapshot & tái dựng trạng thái | Operator, Accountant (tài chính), Admin, Super Admin; System (job snapshot) |
| UC-TTM-003 | So sánh trạng thái | Operator, Accountant, Admin, Super Admin |
| UC-TTM-004 | Replay sự kiện trong sandbox | Operator, Super Admin, Accountant (tài chính) |
| UC-TTM-005 | Phân tích nguyên nhân gốc với trace | Operator, Super Admin |
| UC-TTM-006 | Mô phỏng phương án thay thế | Operator, Super Admin, Analyst (phiên ẩn danh) |
| UC-TTM-007 | Đề xuất giao dịch bù trừ | Operator; Accountant (loại tài chính) |
| UC-TTM-009 | Thực thi giao dịch bù trừ | Operator; Secondary: PAY, TKT, BKG |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |
| UC-TTM-011 | Điều tra khiếu nại giao dịch & xuất báo cáo (WF29, WF15) | Operator (primary), Accountant (khiếu nại tài chính), Super Admin; Secondary: MOD-09 Support, MOD-12 RCV, MOD-08 PAY |
| UC-TTM-012 | Xem ngữ cảnh tại thời điểm sự cố | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| UC-TTM-013 | Đối chiếu dữ liệu xuyên module (WF25) | Accountant (primary, Finance Portal), Operator, Super Admin; Admin (đọc) |
| UC-TTM-014 | Mô phỏng lại giao dịch trong môi trường cô lập | Operator, Super Admin; Accountant (giao dịch tài chính) |

## 9. Permissions

Tổng: **248 permission không-Deny** / 473 (còn hiệu lực: 246; Deprecated: 2; đặc thù còn hiệu lực: 212). Phân bố sau chuẩn hóa: Allow 158, Own 24, Conditional 63, Approval Required 3; Deny: 225. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Own | Không |
| PERM-ACC-026 | `user.list.platform` | Tra cứu người dùng (PII che) | Conditional | Có |
| PERM-ACC-030 | `activity.read.platform` | Xem lịch sử hoạt động của user khác | Conditional | Có |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Conditional | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-040 | `login_history.read.platform` | Xem lịch sử đăng nhập của user khác | Conditional | Có |
| PERM-ACC-045 | `role.read` | Xem danh mục role & permission | Allow | Không |
| PERM-ACC-048 | `violation.read.platform` | Xem hồ sơ vi phạm | Conditional | Có |
| PERM-ACC-049 | `violation.report` | Báo cáo tài khoản vi phạm | Allow | Có |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Conditional | Không |
| PERM-ACC-052 | `approval.decide` | Quyết định một bước phê duyệt | Conditional | Có |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Conditional | Có |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Own | Có |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-013 | `event.read.platform` | Xem sự kiện toàn nền tảng | Allow | Không |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Allow | Không |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Allow | Không |
| PERM-EVT-018 | `sales.control.organization` | Mở/tạm dừng/tiếp tục/đóng bán | Conditional | Có |
| PERM-EVT-019 | `sales.pause.platform` | Tạm dừng bán khẩn cấp | Conditional | Có |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Allow | Không |
| PERM-EVT-026 | `event_report.read.platform` | Xem báo cáo sự kiện toàn nền tảng | Allow | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Allow | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Allow | Không |
| PERM-MAP-006 | `seat_map.archive` | Archive version | Conditional | Có |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Allow | Có |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Allow | Không |
| PERM-MAP-011 | `seat_map.layout_change.request` | Đánh giá tác động đổi bố cục khi đang bán | Allow | Có |
| PERM-MAP-014 | `seat_map.revision.read` | Xem lịch sử chỉnh sửa (revision) | Allow | Không |
| PERM-MAP-015 | `seat_map.change_request.create` | Tạo yêu cầu thay đổi sơ đồ đã mở bán | Conditional | Có |
| PERM-MAP-016 | `seat_map.change_request.cancel.own` | Hủy yêu cầu thay đổi đang chờ | Own | Có |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-008 | `booking.read.platform` | Xem hold/đơn/anomaly toàn nền tảng (PII che) | Allow | Có |
| PERM-BKG-009 | `seat.block` | Khóa ghế AVAILABLE → BLOCKED | Conditional | Có |
| PERM-BKG-010 | `seat.unblock` | Mở khóa ghế BLOCKED/MAINTENANCE/RESERVED → AVAILABLE | Conditional | Có |
| PERM-BKG-011 | `seat.release.platform` | Giải phóng cưỡng bức hold kẹt | Conditional | Có |
| PERM-BKG-012 | `booking.reconcile` | Chạy reconcile giao dịch | Allow | Có |
| PERM-BKG-013 | `seat.hold.system` | Hold hệ thống RECOVERY/ALLOCATION | Conditional | Có |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Allow | Không |
| PERM-BKG-017 | `seat.maintenance` | Đặt / gỡ trạng thái MAINTENANCE | Conditional | Có |
| PERM-BKG-020 | `booking.anomaly.manage` | Xử lý đơn hàng bất thường (hành động) | Allow | Có |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-005 | `queue_room.read` | Xem cấu hình phòng chờ | Allow | Không |
| PERM-WRM-006 | `queue_room.configure` | Cấu hình phòng chờ | Conditional | Có |
| PERM-WRM-007 | `queue_room.transition` | Chuyển trạng thái phòng (schedule/open/pause/resume/close) | Allow | Có |
| PERM-WRM-008 | `queue_rate.update` | Đổi tốc độ tiếp nhận | Conditional | Có |
| PERM-WRM-009 | `queue_metrics.read` | Xem số liệu hàng đợi | Allow | Không |
| PERM-WRM-010 | `queue_entry.list.platform` | Xem danh sách entry (đã che PII) | Conditional | Có |
| PERM-WRM-011 | `queue_entry.reject` | Loại entry vi phạm (`REJECTED`) | Conditional | Có |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Allow | Không |
| PERM-SSA-006 | `allocation_policy.preview` | Xem trước chính sách (preview) | Allow | Không |
| PERM-SSA-008 | `allocation.suspend` | Tạm dừng/mở lại gợi ý | Allow | Có |
| PERM-SSA-009 | `allocation_request.read` | Xem log phân bổ | Allow | Không |
| PERM-SSA-010 | `allocation_metrics.read` | Xem chỉ số phân bổ | Allow | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-007 | `pricing.freeze` | Đóng băng / gỡ đóng băng giá động | Allow | Có |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-014 | `promotion.suspend` | ~~Đình chỉ / tiếp tục khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Conditional | Có |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Allow | Không |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Allow | Không |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Allow | Không |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Allow | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Allow | Có |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-006 | `payment.read.platform` | payment · read | Conditional | Có |
| PERM-PAY-007 | `payment.recover` | payment · recover | Allow | Có |
| PERM-PAY-009 | `refund.create` | refund · create | Approval Required | Có |
| PERM-PAY-012 | `refund.read` | refund · read | Allow | Không |
| PERM-PAY-013 | `refund_batch.create` | refund_batch · create | Allow | Có |
| PERM-PAY-015 | `refund_batch.control` | refund_batch · pause/resume/retry | Allow | Có |
| PERM-PAY-017 | `escrow.freeze` | escrow · freeze/unfreeze | Conditional | Có |
| PERM-PAY-021 | `reconciliation.run` | reconciliation · run | Allow | Có |
| PERM-PAY-022 | `reconciliation.read` | reconciliation · read | Allow | Không |
| PERM-PAY-025 | `wallet.read` | wallet · read | Conditional | Có |
| PERM-PAY-035 | `payment.orphan.resolve` | payment · resolve orphan | Allow | Có |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-003 | `ticket.read.platform` | ticket · read | Conditional | Có |
| PERM-TKT-008 | `ticket.reissue` | ticket · reissue | Conditional | Có |
| PERM-TKT-009 | `ticket.revoke` | ticket · revoke | Conditional | Có |
| PERM-TKT-010 | `ticket_ownership.read` | ticket_ownership · read | Conditional | Có |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Allow | Không |
| PERM-TKT-016 | `checkin_offline.manage` | gate · enable_offline | Allow | Có |
| PERM-TKT-018 | `checkin.read` | checkin · read | Allow | Có |
| PERM-TKT-024 | `checkin_exception.approve` | checkin_exception · approve/reject | Allow | Có |
| PERM-TKT-025 | `gate_dispatch.manage` | gate_dispatch · create/cancel | Allow | Có |
| PERM-TKT-026 | `scan_anomaly.read` | scan_anomaly · read/acknowledge | Allow | Có |
| PERM-TKT-028 | `support_case.read` | support_case · read | Allow | Có |
| PERM-TKT-029 | `support_case.handle` | support_case · self_assign/reply/attach/transition/resolve | Allow | Có |
| PERM-TKT-030 | `support_case.assign` | support_case · assign/reassign | Allow | Có |
| PERM-TKT-031 | `support_case.escalate` | support_case · escalate | Allow | Có |
| PERM-TKT-032 | `support_satisfaction.read` | support_satisfaction · read | Allow | Không |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-006 | `resale_listing.read.organization` | Xem listing theo sự kiện | Conditional | Có |
| PERM-RSL-012 | `resale_transaction.read` | Xem giao dịch toàn phạm vi | Conditional | Có |
| PERM-RSL-018 | `resale_saga.read` | Xem saga | Allow | Không |
| PERM-RSL-019 | `resale_saga.recover` | Phục hồi saga | Conditional | Có |
| PERM-RSL-022 | `resale_risk_case.read` | Xem hồ sơ rủi ro đầu cơ | Conditional | Có |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-008 | `ml_model.rollback` | Rollback mô hình | Conditional | Có |
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Conditional | Không |
| PERM-AIM-010 | `prediction.read.platform` | Xem dự báo toàn nền tảng | Conditional | Không |
| PERM-AIM-011 | `anomaly_alert.acknowledge` | Xử lý cảnh báo bất thường | Allow | Có |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-016 | `ml_model.read` | Xem registry mô hình | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |
| PERM-AIM-020 | `anomaly_alert.read` | Xem cảnh báo rủi ro | Allow | Có |
| PERM-AIM-021 | `anomaly_alert.resolve` | Phân công / xử lý cảnh báo | Allow | Có |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Conditional | Không |
| PERM-AIM-023 | `report.run` | Tạo/lập lịch/chạy báo cáo | Conditional | Có |
| PERM-AIM-024 | `report.export` | Xuất & tải file báo cáo | Conditional | Có |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Conditional | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-001 | `incident.report` | Báo cáo sự cố | Allow | Có |
| PERM-RCV-002 | `incident.read` | Xem sự cố | Allow | Không |
| PERM-RCV-003 | `incident.confirm` | Xác nhận sự cố (phong tỏa) | Allow | Có |
| PERM-RCV-004 | `incident.dismiss` | Hủy bỏ sự cố | Allow | Có |
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Allow | Có |
| PERM-RCV-006 | `recovery_plan.create` | Tạo phương án / chạy tối ưu | Allow | Có |
| PERM-RCV-007 | `recovery_plan.simulate` | Dry-run phương án | Allow | Có |
| PERM-RCV-008 | `recovery_plan.submit` | Trình duyệt phương án | Approval Required | Có |
| PERM-RCV-009 | `recovery_plan.read` | Xem phương án | Allow | Không |
| PERM-RCV-013 | `recovery_plan.execute` | Thực thi phương án | Conditional | Có |
| PERM-RCV-014 | `recovery_plan.supersede` | Thay thế (supersede) phương án | Allow | Có |
| PERM-RCV-015 | `recovery_plan.recompute` | Tính toán lại | Conditional | Có |
| PERM-RCV-018 | `recovery_offer.resend` | Gửi lại thông báo | Allow | Có |
| PERM-RCV-019 | `recovery_report.generate` | Sinh báo cáo sau sự cố | Allow | Có |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Allow | Không |
| PERM-RCV-022 | `incident.close` | Đóng sự cố | Conditional | Có |
| PERM-RCV-023 | `incident.classify` | Phân loại / đổi mức độ sự cố | Allow | Có |
| PERM-RCV-024 | `incident.assign` | Phân công người xử lý | Allow | Có |
| PERM-RCV-025 | `incident.activity.create` | Ghi tiến độ sự cố | Allow | Có |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Allow | Không |
| PERM-RCV-027 | `incident.sales_pause` | Yêu cầu tạm dừng / mở lại bán do sự cố | Allow | Có |
| PERM-RCV-028 | `incident.maintenance_handover` | Bàn giao ghế hỏng sang bảo trì | Allow | Có |
| PERM-RCV-029 | `seat_map_change_impact.read` | Xem tác động thay đổi sơ đồ | Allow | Không |
| PERM-RCV-030 | `recovery_refund_batch.request` | Yêu cầu lô hoàn tiền phục hồi | Conditional | Có |
| PERM-RCV-031 | `recovery_refund.read` | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Allow | Không |
| PERM-RCV-032 | `corrective_action.execute` | Thực thi hành động khắc phục sai lệch dữ liệu | Conditional | Có |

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
| PERM-LAB-009 | `lab_run.abort` | Hủy (abort) run | Allow | Có |
| PERM-LAB-010 | `lab_run.read` | Xem run, metric | Allow | Không |
| PERM-LAB-011 | `lab_result.compare` | So sánh kết quả | Allow | Không |
| PERM-LAB-012 | `lab_report.export` | Xuất báo cáo | Allow | Có |
| PERM-LAB-013 | `lab_baseline.promote` | Đặt baseline | Allow | Có |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-001 | `system_health.read` | Xem sức khỏe chi tiết và dashboard vận hành (API-OPS-003, API-OPS-009, SCR-OPS-001, SCR-OPS-004) | Allow | Không |
| PERM-OPS-002 | `job.read` | Xem danh sách/chi tiết job, queue (API-OPS-005/006/008, SCR-OPS-002/003) | Allow | Có |
| PERM-OPS-003 | `job.retry` | Retry job FAILED/DEAD (API-OPS-007) | Conditional | Có |
| PERM-OPS-004 | `platform_config.read` | Xem cấu hình vận hành: feature flag, cửa sổ bảo trì, giới hạn hệ thống (API-OPS-010, API-OPS-013, API-OPS-018; SCR-OPS-007/008/009) | Allow | Không |
| PERM-OPS-008 | `notification_template.read` | Xem và xem trước mẫu thông báo (API-OPS-020, API-OPS-023; SCR-OPS-010/011) | Allow | Không |
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |
| PERM-OPS-012 | `notification_delivery.read` | Xem nhật ký giao thông báo (API-OPS-027; SCR-OPS-005) | Allow | Có |
| PERM-OPS-013 | `notification_delivery.resend` | Gửi lại delivery thất bại (API-OPS-028) | Conditional | Có |
| PERM-OPS-014 | `recovery_run.read` | Xem lịch sử phục hồi và RTO/RPO đo được (API-OPS-029; SCR-OPS-006) | Allow | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-008 | `allocation_batch.close` | Đóng batch sớm | Conditional | Có |
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Allow | Có |
| PERM-GSO-011 | `allocation_batch.cancel` | Hủy batch | Conditional | Có |
| PERM-GSO-012 | `allocation_batch.force_fallback` | Ép fallback | Conditional | Có |
| PERM-GSO-013 | `allocation_dry_run.create` | Tạo dry-run so sánh | Allow | Có |
| PERM-GSO-014 | `allocation_comparison.read` | Xem báo cáo so sánh | Allow | Không |
| PERM-GSO-016 | `allocation_analysis.read` | Xem phân tích kho ghế và nhu cầu | Allow | Không |
| PERM-GSO-018 | `allocation_objective_profile.read` | Xem hồ sơ trọng số | Allow | Không |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Allow | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-005 | `access_policy.pause_emergency` | Tạm dừng khẩn cấp / tiếp tục | Conditional | Có |
| PERM-FAE-006 | `access_policy.read` | Xem chi tiết policy (nội bộ) | Allow | Không |
| PERM-FAE-009 | `lottery_draw.execute` | Đóng đăng ký / thực thi bốc thăm | Conditional | Có |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |
| PERM-FAE-013 | `fairness_report.read` | Xem báo cáo công bằng | Allow | Không |
| PERM-FAE-014 | `fair_access_audit.read` | Xem audit trail FAE | Allow | Có |
| PERM-FAE-015 | `draw_entry.exclude` | Loại entry bot/trùng | Conditional | Có |
| PERM-FAE-021 | `risk_assessment.read` | Xem tín hiệu và hồ sơ rủi ro | Allow | Có |
| PERM-FAE-022 | `risk_assessment.decide` | Ra quyết định trên hồ sơ rủi ro (xác minh, hạn chế, bỏ qua) | Conditional | Có |
| PERM-FAE-023 | `access_restriction.lift` | Gỡ hạn chế sớm | Conditional | Có |
| PERM-FAE-028 | `access_appeal.review` | Xét khiếu nại | Conditional | Có |
| PERM-FAE-030 | `fairness_analytics.compare` | So sánh hiệu quả chính sách công bằng | Allow | Không |

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Allow | Không |
| PERM-FRG-002 | `fragmentation_snapshot.create` | Yêu cầu chạy snapshot | Allow | Có |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Allow | Không |
| PERM-FRG-004 | `fragmentation_impact.evaluate` | What-if đánh giá tác động lượt đặt | Allow | Không |
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Allow | Không |
| PERM-FRG-006 | `fragmentation_recommendation.read` | Xem đề xuất | Allow | Không |
| PERM-FRG-007 | `fragmentation_recommendation.decide` | Chấp nhận / bỏ qua đề xuất | Conditional⁴ | Có |
| PERM-FRG-009 | `fragmentation_report.export` | Xuất báo cáo CSV | Allow | Có |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Allow | Không |
| PERM-FRG-011 | `fragmentation_alert.acknowledge` | Xác nhận cảnh báo khu vực | Allow | Có |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-010 | `recommendation_log.read.aggregate` | Xem tổng hợp log gợi ý (ẩn danh) | Allow⁶ | Có |
| PERM-REC-012 | `recommendation_setting.update` | Bật/tắt REC cho performance | Allow | Có |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | Tạo scenario | Allow | Có |
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | Allow | Không |
| PERM-TWN-003 | `simulation_scenario.update` | Sửa scenario `DRAFT` | Allow | Có |
| PERM-TWN-004 | `simulation_scenario.archive` | Lưu trữ (archive) scenario | Allow | Có |
| PERM-TWN-005 | `simulation_run.start` | Khởi chạy run | Allow | Có |
| PERM-TWN-006 | `simulation_run.control` | Điều khiển run (tốc độ, pause, resume, cancel) | Allow | Có |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | Allow | Không |
| PERM-TWN-008 | `simulation_run.compare` | So sánh run, what-if | Allow | Không |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | Allow | Có |
| PERM-TWN-010 | `simulation_incident.configure` | Cấu hình sự cố mô phỏng | Allow | Có |
| PERM-TWN-011 | `simulation_recovery.dry_run` | Yêu cầu dry-run phương án phục hồi | Allow | Có |
| PERM-TWN-012 | `simulation_decision.create` | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | Allow | Có |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | Allow | Không |
| PERM-TWN-014 | `simulation_config.promote` | Yêu cầu / rút yêu cầu chuyển cấu hình sang sự kiện thật | TWN-C6 + Approval Required | Có |
| PERM-TWN-015 | `simulation_config_promotion.read` | Xem yêu cầu chuyển cấu hình | Allow | Không |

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
| PERM-TTM-012 | `compensation.create` | Tạo giao dịch bù trừ | Approval Required | Có |
| PERM-TTM-014 | `compensation.execute` | Thực thi giao dịch bù trừ | Conditional | Có |
| PERM-TTM-015 | `compensation.cancel` | Hủy giao dịch bù trừ | Conditional | Có |
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Allow | Không |
| PERM-TTM-017 | `audit_trail.read` | Xem audit trail | Conditional | Có |
| PERM-TTM-019 | `pii.reveal` | Mở PII có lý do | Conditional | Có |
| PERM-TTM-020 | `history_catalog.read` | Xem danh mục & độ phủ lịch sử | Allow | Không |
| PERM-TTM-021 | `consistency_check.run` | Chạy đối chiếu xuyên module | Allow | Có |
| PERM-TTM-022 | `consistency_check.read` | Xem kết quả đối chiếu | Allow | Có |
| PERM-TTM-023 | `investigation.manage` | Quản lý hồ sơ điều tra (tạo, phân tích, kết luận, đóng) | Allow | Có |
| PERM-TTM-024 | `investigation.read` | Xem hồ sơ điều tra | Allow | Có |
| PERM-TTM-025 | `investigation_report.export` | Xuất báo cáo điều tra | Allow | Có |

## 10. Hành động không được phép

Role có **225 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Duyệt phương án phục hồi (PERM-RCV-010/011 Deny) — chỉ đề xuất và thực thi (SOD-02).
- Duyệt hoàn tiền (PERM-PAY-010 Deny); tạo hoàn tiền thủ công chỉ ở dạng Approval Required (PERM-PAY-009).
- Duyệt giao dịch bù trừ (PERM-TTM-013 Deny; SOD-06).
- Override business rule bán vé (PERM-BKG-014 Deny; ghi chú cũ ở module-role-matrix đã bỏ — MT-05).
- Sửa thứ tự hàng đợi, cấp admission token thủ công (không tồn tại permission — MOD-05).
- Sửa access policy khi sales phase đang mở; chỉ tạm dừng khẩn cấp (SOD-07).
- Thao tác hạ tầng (shell, DB) — thuộc mặt phẳng ngoài RBAC.

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Operator khởi tạo 3 ô Approval Required: PERM-RCV-008 (trình phương án phục hồi → Organizer/Accountant duyệt), PERM-TTM-012 (đề xuất bù trừ → Accountant/Admin/Super Admin duyệt), PERM-PAY-009 (tạo hoàn tiền thủ công → Accountant duyệt). Run tải phá hủy ở Lab (PERM-LAB-007 "Allow (destructive: Approval Required)") cần Super Admin duyệt (PERM-LAB-008).

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (18). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-052 | `approval.decide` | Conditional | — (chính là bước phê duyệt) |
| PERM-ACC-053 | `approval.request` | Conditional | Đối tượng chỉ có hiệu lực sau phê duyệt |
| PERM-MAP-011 | `seat_map.layout_change.request` | Allow | Áp version cho suất đang bán cần yêu cầu thay đổi `APPROVED` (PERM-MAP-015, BR-MAP-038); `RECOVERY_REQUIRED` thêm phê duyệt phương án MOD-12 (SOD-02) |
| PERM-MAP-015 | `seat_map.change_request.create` | Conditional | Có — approval request MOD-01 |
| PERM-BKG-013 | `seat.hold.system` | Conditional | Recovery plan đã duyệt |
| PERM-PAY-009 | `refund.create` | Approval Required | Luôn cần Accountant duyệt (thủ công) |
| PERM-PAY-013 | `refund_batch.create` | Allow | Cần PERM-PAY-014 |
| PERM-TKT-009 | `ticket.revoke` | Conditional | — (thông báo Accountant để xử lý tiền theo MOD-08) |
| PERM-TKT-024 | `checkin_exception.approve` | Allow | Đây là bước phê duyệt |
| PERM-RCV-008 | `recovery_plan.submit` | Approval Required | Có (PERM-RCV-010, PERM-RCV-011) |
| PERM-RCV-013 | `recovery_plan.execute` | Conditional | Đã duyệt trước |
| PERM-RCV-015 | `recovery_plan.recompute` | Conditional | Plan con cần duyệt lại |
| PERM-RCV-030 | `recovery_refund_batch.request` | Conditional | Có (ở MOD-08) |
| PERM-RCV-032 | `corrective_action.execute` | Conditional | Có (hành động tiền) |
| PERM-LAB-007 | `lab_run.execute` | Allow (destructive: Approval Required) | Có (destructive) |
| PERM-TWN-014 | `simulation_config.promote` | TWN-C6 + Approval Required | **Có** — engine phê duyệt MOD-01 |
| PERM-TTM-012 | `compensation.create` | Approval Required | Có (PERM-TTM-013) |
| PERM-TTM-014 | `compensation.execute` | Conditional | Đã duyệt |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-03 ORGANIZER | Duyệt nghiệp vụ phương án phục hồi Operator trình |
| ROLE-06 ACCOUNTANT | Duyệt tài chính phương án có bồi hoàn vượt ngưỡng, lô hoàn tiền, bù trừ tài chính |
| ROLE-05 STAFF, ROLE-04 VENUE_MANAGER | Báo cáo sự cố cho Operator xác nhận |
| ROLE-10 SUPER_ADMIN | Gán role Operator (PERM-ACC-022); duyệt run phá hủy ở Lab |
| ROLE-02 CUSTOMER | Nhận recovery offer do Operator gửi/gửi lại |

```mermaid
flowchart LR
    SA["ROLE-10 Super Admin"] -->|"gán role"| OP["ROLE-07 Operator"]
    ST["ROLE-05 Staff"] -->|"báo cáo sự cố"| OP
    OP -->|"trình phương án"| ORG["ROLE-03 Organizer"]
    OP -->|"phần bồi hoàn vượt ngưỡng"| AC["ROLE-06 Accountant"]
    ORG -->|"duyệt"| OP
    AC -->|"duyệt tài chính"| OP
    OP -->|"thực thi, gửi offer"| CU["ROLE-02 Customer"]
```

## 13. User Journey

```mermaid
flowchart TD
    A["Mở bán: giám sát Ops Center"] --> B["Điều tiết tốc độ phòng chờ"]
    B --> C{"Có báo cáo sự cố khu ghế?"}
    C -- "Không" --> D["Xử lý hold kẹt, retry job lỗi"]
    C -- "Có" --> E["Xác nhận sự cố, khóa ghế INCIDENT"]
    E --> F["Phân tích ảnh hưởng, lập phương án"]
    F --> G["Dry-run trên Digital Twin"]
    G --> H["Trình duyệt"]
    H --> I{"Đủ phê duyệt?"}
    I -- "Từ chối" --> F
    I -- "Đủ" --> J["Thực thi, gửi recovery offer"]
    J --> K["Theo dõi phản hồi, đóng sự cố, ghi RCA"]
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Ghế thay thế bị khách khác mua giữa dry-run và submit | Phương án lỗi thời, tính lại (PERM-RCV-015) | EC-RCV-001 |
| Không đủ ghế cho mọi khách bị ảnh hưởng | Kết hợp ghế thay thế + hoàn tiền theo thứ tự ưu tiên đã duyệt | EC-RCV-008 |
| Hai incident chồng lấn cùng suất | Gộp hoặc supersede phương án cũ (PERM-RCV-014) | EC-RCV-013 |
| Hai Operator bấm Thực thi bù trừ cùng lúc | Một thực thi thắng theo version | EC-TTM-008 |
| Outbox relay dừng trong lúc mở bán | Cảnh báo, retry; không mất event | EC-OPS-005 |
| Operator đặt tốc độ tiếp nhận = 0 | Xử lý như tạm dừng có audit theo MOD-05 | EC-WRM-015 |
| k6 vô tình nhắm vào môi trường demo | Allowlist môi trường của Lab chặn | EC-OPS-013, EC-LAB-007 |

## 15. Yêu cầu Audit Log

Operator có nhiều hành động audit nhất: xác nhận/hủy bỏ/đóng sự cố, trình/thực thi/supersede phương án, khóa ghế `INCIDENT`, giải phóng hold cưỡng bức, reconcile, tạm dừng bán/phòng chờ/access policy (bắt buộc `reason`), loại entry, retry job, tạo snapshot/replay, mở PII (`pii.unmask` với `caseRef`). Ghi cả lần bị chặn khi cố thực thi phương án chưa đủ phê duyệt.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **162**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-026 `user.list.platform`, PERM-ACC-030 `activity.read.platform`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own`, PERM-ACC-040 `login_history.read.platform`, PERM-ACC-048 `violation.read.platform`, PERM-ACC-049 `violation.report`, PERM-ACC-052 `approval.decide`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own` |
| MOD-02 EVT | PERM-EVT-018 `sales.control.organization`, PERM-EVT-019 `sales.pause.platform`, PERM-EVT-026 `event_report.read.platform`, PERM-EVT-037 `promotion_stats.read.organization` |
| MOD-03 MAP | PERM-MAP-006 `seat_map.archive`, PERM-MAP-008 `seat_map.export`, PERM-MAP-011 `seat_map.layout_change.request`, PERM-MAP-015 `seat_map.change_request.create`, PERM-MAP-016 `seat_map.change_request.cancel.own` |
| MOD-04 BKG | PERM-BKG-008 `booking.read.platform`, PERM-BKG-009 `seat.block`, PERM-BKG-010 `seat.unblock`, PERM-BKG-011 `seat.release.platform`, PERM-BKG-012 `booking.reconcile`, PERM-BKG-013 `seat.hold.system`, PERM-BKG-017 `seat.maintenance`, PERM-BKG-020 `booking.anomaly.manage` |
| MOD-05 WRM | PERM-WRM-006 `queue_room.configure`, PERM-WRM-007 `queue_room.transition`, PERM-WRM-008 `queue_rate.update`, PERM-WRM-010 `queue_entry.list.platform`, PERM-WRM-011 `queue_entry.reject` |
| MOD-06 SSA | PERM-SSA-008 `allocation.suspend` |
| MOD-07 PRC | PERM-PRC-007 `pricing.freeze`, PERM-PRC-030 `price_snapshot.read` |
| MOD-08 PAY | PERM-PAY-006 `payment.read.platform`, PERM-PAY-007 `payment.recover`, PERM-PAY-009 `refund.create`, PERM-PAY-013 `refund_batch.create`, PERM-PAY-015 `refund_batch.control`, PERM-PAY-017 `escrow.freeze`, PERM-PAY-021 `reconciliation.run`, PERM-PAY-025 `wallet.read`, PERM-PAY-035 `payment.orphan.resolve` |
| MOD-09 TKT | PERM-TKT-003 `ticket.read.platform`, PERM-TKT-008 `ticket.reissue`, PERM-TKT-009 `ticket.revoke`, PERM-TKT-010 `ticket_ownership.read`, PERM-TKT-016 `checkin_offline.manage`, PERM-TKT-018 `checkin.read`, PERM-TKT-024 `checkin_exception.approve`, PERM-TKT-025 `gate_dispatch.manage`, PERM-TKT-026 `scan_anomaly.read`, PERM-TKT-028 `support_case.read`, PERM-TKT-029 `support_case.handle`, PERM-TKT-030 `support_case.assign`, PERM-TKT-031 `support_case.escalate` |
| MOD-10 RSL | PERM-RSL-006 `resale_listing.read.organization`, PERM-RSL-012 `resale_transaction.read`, PERM-RSL-019 `resale_saga.recover`, PERM-RSL-022 `resale_risk_case.read` |
| MOD-11 AIM | PERM-AIM-008 `ml_model.rollback`, PERM-AIM-011 `anomaly_alert.acknowledge`, PERM-AIM-020 `anomaly_alert.read`, PERM-AIM-021 `anomaly_alert.resolve`, PERM-AIM-023 `report.run`, PERM-AIM-024 `report.export` |
| MOD-12 RCV | PERM-RCV-001 `incident.report`, PERM-RCV-003 `incident.confirm`, PERM-RCV-004 `incident.dismiss`, PERM-RCV-005 `affected_booking.read`, PERM-RCV-006 `recovery_plan.create`, PERM-RCV-007 `recovery_plan.simulate`, PERM-RCV-008 `recovery_plan.submit`, PERM-RCV-013 `recovery_plan.execute`, PERM-RCV-014 `recovery_plan.supersede`, PERM-RCV-015 `recovery_plan.recompute`, PERM-RCV-018 `recovery_offer.resend`, PERM-RCV-019 `recovery_report.generate`, PERM-RCV-022 `incident.close`, PERM-RCV-023 `incident.classify`, PERM-RCV-024 `incident.assign`, PERM-RCV-025 `incident.activity.create`, PERM-RCV-027 `incident.sales_pause`, PERM-RCV-028 `incident.maintenance_handover`, PERM-RCV-030 `recovery_refund_batch.request`, PERM-RCV-032 `corrective_action.execute` |
| MOD-13 LAB | PERM-LAB-001 `lab_scenario.create`, PERM-LAB-003 `lab_scenario.update`, PERM-LAB-004 `lab_scenario.archive`, PERM-LAB-005 `lab_dataset.generate`, PERM-LAB-006 `lab_dataset.purge`, PERM-LAB-007 `lab_run.execute`, PERM-LAB-009 `lab_run.abort`, PERM-LAB-012 `lab_report.export`, PERM-LAB-013 `lab_baseline.promote` |
| MOD-14 OPS | PERM-OPS-002 `job.read`, PERM-OPS-003 `job.retry`, PERM-OPS-012 `notification_delivery.read`, PERM-OPS-013 `notification_delivery.resend` |
| MOD-15 GSO | PERM-GSO-008 `allocation_batch.close`, PERM-GSO-009 `allocation_batch.read`, PERM-GSO-011 `allocation_batch.cancel`, PERM-GSO-012 `allocation_batch.force_fallback`, PERM-GSO-013 `allocation_dry_run.create` |
| MOD-16 FAE | PERM-FAE-005 `access_policy.pause_emergency`, PERM-FAE-009 `lottery_draw.execute`, PERM-FAE-014 `fair_access_audit.read`, PERM-FAE-015 `draw_entry.exclude`, PERM-FAE-021 `risk_assessment.read`, PERM-FAE-022 `risk_assessment.decide`, PERM-FAE-023 `access_restriction.lift`, PERM-FAE-028 `access_appeal.review` |
| MOD-17 FRG | PERM-FRG-002 `fragmentation_snapshot.create`, PERM-FRG-007 `fragmentation_recommendation.decide`, PERM-FRG-009 `fragmentation_report.export`, PERM-FRG-011 `fragmentation_alert.acknowledge` |
| MOD-18 REC | PERM-REC-010 `recommendation_log.read.aggregate`, PERM-REC-012 `recommendation_setting.update` |
| MOD-19 TWN | PERM-TWN-001 `simulation_scenario.create`, PERM-TWN-003 `simulation_scenario.update`, PERM-TWN-004 `simulation_scenario.archive`, PERM-TWN-005 `simulation_run.start`, PERM-TWN-006 `simulation_run.control`, PERM-TWN-009 `simulation_report.export`, PERM-TWN-010 `simulation_incident.configure`, PERM-TWN-011 `simulation_recovery.dry_run`, PERM-TWN-012 `simulation_decision.create`, PERM-TWN-014 `simulation_config.promote` |
| MOD-20 TTM | PERM-TTM-001 `event_timeline.read`, PERM-TTM-002 `transaction.search`, PERM-TTM-003 `state_snapshot.create`, PERM-TTM-004 `state_snapshot.read`, PERM-TTM-005 `state.reconstruct`, PERM-TTM-006 `state.compare`, PERM-TTM-007 `replay_session.create`, PERM-TTM-008 `replay_session.read`, PERM-TTM-009 `root_cause_analysis.write`, PERM-TTM-010 `trace.read`, PERM-TTM-011 `what_if.run`, PERM-TTM-012 `compensation.create`, PERM-TTM-014 `compensation.execute`, PERM-TTM-015 `compensation.cancel`, PERM-TTM-017 `audit_trail.read`, PERM-TTM-019 `pii.reveal`, PERM-TTM-021 `consistency_check.run`, PERM-TTM-022 `consistency_check.read`, PERM-TTM-023 `investigation.manage`, PERM-TTM-024 `investigation.read`, PERM-TTM-025 `investigation_report.export` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Operator có nhiều ô Allow nhất (109) nhưng **không có quyền duyệt** nào ở các quy trình SoD — "người đề xuất và thực thi, không phải người duyệt".
- PII che mặc định; mở chỉ theo case/incident (role-overview §3, PERM-TTM-019).
- Quyền khẩn cấp (tạm dừng bán, tạm dừng access policy) luôn bắt buộc lý do + audit + thông báo Organizer.
- Không có quyền hạ tầng: on-call/infra-admin là mặt phẳng riêng ([access-control §1](access-control.md#1-hai-mặt-phẳng-quyền)).

- Phạm vi phát hành: Phase 1 (hỗ trợ, cấu hình nền tảng cơ bản) → Phase 2 (điều phối mở bán, hàng đợi, thanh toán treo) → Phase 4 (xử lý sự cố MOD-12) → Phase 5 (LAB, truy vết TTM). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

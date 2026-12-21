# ROLE-08 ANALYST — Chuyên viên phân tích

> Đặc tả role **ANALYST**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-08 |
| Mã role | `ANALYST` |
| Tên tiếng Việt | Chuyên viên phân tích |
| Alias đặc tả v2 | R08 Analyst — Chuyên viên phân tích ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Operations Center — `/ops/...`; dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Thành viên tổ chức hoặc nhân sự nền tảng |
| Scope gán | ORGANIZATION hoặc PLATFORM |
| Phạm vi phát hành | Đọc báo cáo tổ chức từ Phase 1–2; vai trò chính ở Phase 3 (đánh giá tối ưu ghế) và Phase 5 (MOD-11 AI, MOD-13 LAB, MOD-19 Digital Twin) |
| Thống kê | 20 module · 148 feature · 94 màn hình · 70 use case · 131 permission không-Deny còn hiệu lực · 56 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R08):** quyền hạn chính — Phân tích dữ liệu, dự báo, mô phỏng. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Phân tích dữ liệu đã ẩn danh/tổng hợp: mô phỏng mở bán trên Digital Twin, so sánh thuật toán phân bổ ghế, đánh giá chính sách phân phối công bằng, phân tích phân mảnh ghế, huấn luyện/đánh giá mô hình ML, đề xuất preset trọng số gợi ý ghế, chạy benchmark thuật toán ở Lab.

## 3. Trách nhiệm

- Chỉ làm việc trên dữ liệu ẩn danh, tổng hợp hoặc schema `sim`/`lab` (INV-012).
- Đề xuất (không tự áp dụng) promotion mô hình (PERM-AIM-006) và kích hoạt preset (PERM-REC-009).
- Bảo đảm báo cáo tổng hợp tuân ngưỡng k-anonymity (EC-AIM-006).
- Không dùng kết quả mô phỏng/benchmark như số liệu đã đạt được — mọi mục tiêu hiệu năng là mục tiêu nghiên cứu.
- **Bổ sung theo đặc tả v2:** Chỉ dùng dữ liệu ẩn danh/bút danh (đặc tả §III.2): log gợi ý bút danh (PERM-REC-014), phân tích định giá và mô phỏng giá (PERM-PRC-027, PERM-PRC-029), so sánh công bằng (PERM-FAE-030), quyết định mô phỏng trong schema `sim` (PERM-TWN-012); báo cáo qua khung báo cáo MOD-11 (PERM-AIM-022..025) theo assignment.

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Scenario, run mô phỏng của tổ chức (hoặc mọi tổ chức nếu PLATFORM) | Organization / Allow (`TWN-C5`) |
| Báo cáo công bằng, mô phỏng policy | Organization (PERM-FAE-012/013) |
| Phân mảnh, heatmap, dự báo | Organization / Allow² — chỉ đọc và what-if (PERM-FRG-001, 003..006); không chạy snapshot (PERM-FRG-002 Deny, MT-08) |
| Dataset ML, model registry, dự báo | Conditional / Allow (PERM-AIM-001..010, PERM-AIM-016) |
| Kịch bản/kết quả Lab | Chỉ Analyst cấp nền tảng (`LAB-C1`/`LAB-C2`) |
| PII, đơn chi tiết, thanh toán, audit log | Không — ID ẩn danh (data-protection §3) |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **20/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung; ACCOUNTANT/ANALYST ghi hai giá trị `tổ chức / nền tảng`).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 23 | 4 | Org / Own | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 11 | 7 | Org / Cond | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 4 | 3 | Org / Cond | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 2 | 1 | Cond / Cond | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 WRM | Virtual Waiting Room | Phase 2 | 1 | 1 | Cond / Cond | [roles-permissions](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 4 | 4 | Org / Allow | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 8 | 6 | Org / Allow | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 1 | 1 | Cond / Cond | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 3 | 3 | Org / Allow | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 2 | 1 | Cond / Cond | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 18 | 16 | Allow / Allow | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 2 | 2 | Cond / Cond | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-13 LAB | Simulation & Performance Laboratory | Phase 5 | 11 | 11 | Deny / Cond | [roles-permissions](../06-modules/13-performance-laboratory/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public / Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 6 | 6 | Cond / Cond | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 6 | 4 | Org / Allow | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 7 | 7 | Org / Allow | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-18 REC | Explainable Seat Recommendation | Phase 3 | 5 | 5 | Org / Allow | [roles-permissions](../06-modules/18-explainable-recommendation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 13 | 13 | Org / Allow | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 TTM | Transaction Time Machine | Phase 5 | 2 | 2 | Cond / Cond | [roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md) |

## 6. Chức năng

Tổng: **148 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-003 | Đăng xuất | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-007 | Refresh Token | Phase 1 | Actor |
| FEAT-ACC-008 | Xác thực hai lớp | Phase 1 | Actor |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 | Actor |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 | Actor |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 | Actor |
| FEAT-ACC-012 | Quản lý tổ chức | Phase 1 | Permission |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor, Permission |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Permission |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | Permission |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | Actor, Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Permission |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Permission |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Actor, Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Permission |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Actor, Permission |
| FEAT-WRM-010 | Dashboard hàng đợi | Phase 2 | Actor, Permission |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | Phase 2 | Permission |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Phase 3 | Actor, Permission |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Phase 3 | Actor, Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor, Permission |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 | Permission |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 | Actor, Permission |
| FEAT-PRC-023 | Dự báo doanh thu | Phase 4 (cần MOD-11, Phase 5 — xem FEAT) | Actor, Permission |
| FEAT-PRC-024 | Mô phỏng thay đổi giá | Phase 4 | Actor, Permission |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 | Actor, Permission |
| FEAT-PAY-023 | Tổng hợp doanh thu theo sự kiện | Phase 2 | Actor, Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Permission |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Phase 2 | Actor, Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RSL-003 | Thiết lập giới hạn giá | Phase 4 — lõi | Permission |
| FEAT-RSL-018 | Dashboard chuyển nhượng | Phase 4 — mở rộng | Actor, Permission |
| FEAT-AIM-001 | Thu thập dữ liệu | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-002 | Làm sạch dữ liệu | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-003 | Feature Engineering | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-004 | Huấn luyện mô hình | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Phase 5 — lõi | Permission |
| FEAT-AIM-008 | Phát hiện hành vi mua vé bất thường | Phase 5 — lõi | Permission |
| FEAT-AIM-010 | Phân nhóm khách hàng (ngoài đặc tả v2) | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Phase 5 — mở rộng | Permission |
| FEAT-AIM-012 | Đánh giá mô hình | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-013 | Quản lý phiên bản mô hình — **Deprecated** | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-017 | Dự báo tác động khuyến mãi | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | Actor, Permission |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | Permission |
| FEAT-AIM-021 | Cảnh báo rủi ro cho bộ phận vận hành | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-022 | Theo dõi sai số & drift mô hình đang phục vụ | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-023 | Thuật toán theo quy tắc khi chưa đủ dữ liệu (rule-based fallback) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Phase 5 — lõi | Actor, Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Actor, Permission |
| FEAT-LAB-001 | Quản lý kịch bản kiểm thử | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-002 | Quản lý dữ liệu giả lập | Phase 5 (bước 1; mở rộng v2: bước 2) | Actor, Permission |
| FEAT-LAB-003 | Load Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-004 | Stress Testing | Phase 5 (bước 2) | Permission |
| FEAT-LAB-005 | Spike Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-006 | Soak Testing | Phase 5 (bước 2) | Permission |
| FEAT-LAB-007 | Concurrency Testing | Phase 5 (bước 1) | Permission |
| FEAT-LAB-008 | Failure Simulation | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ catalog) | Permission |
| FEAT-LAB-009 | Algorithm Benchmark | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-010 | Performance Monitoring | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-011 | So sánh kết quả | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-012 | Xuất báo cáo | Phase 5 (bước 1) | Actor, Permission |
| FEAT-LAB-013 | Mô phỏng hành vi người dùng ảo (persona mix) | Phase 5 (bước 2) | Permission |
| FEAT-LAB-014 | Scalability Testing | Phase 5 (bước 2) | Permission |
| FEAT-LAB-015 | Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | Phase 5 (bước 2) | Permission |
| FEAT-LAB-016 | Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | Phase 5 (bước 1) | Actor, Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 | Permission |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 | Permission |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | Permission |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 | Permission |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 | Permission |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 | Permission |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Phase 3 (PoC-05) | Actor, Permission |
| FEAT-GSO-014 | Phân tích kho ghế trống và cấu trúc dãy | Phase 3 | Actor, Permission |
| FEAT-GSO-015 | Phân tích nhu cầu theo nhóm | Phase 3 | Actor, Permission |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 | Permission |
| FEAT-GSO-017 | Hồ sơ trọng số mục tiêu | Phase 3 | Actor, Permission |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Phase 3 | Actor, Permission |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 | Actor, Permission |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Phase 4 | Permission |
| FEAT-FAE-009 | Mô phỏng chính sách | Phase 4 | Actor, Permission |
| FEAT-FAE-010 | Đánh giá tính công bằng (+ phân bố, tập trung, từ chối, cảnh báo nhầm) | Phase 4 | Actor, Permission |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Phase 4 | Actor, Permission |
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Phase 3 | Actor, Permission |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Phase 3 | Actor, Permission |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Phase 3 (mô hình MOD-11: Phase 5) | Actor, Permission |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Phase 3 | Actor, Permission |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Phase 3 | Actor, Permission |
| FEAT-FRG-006 | Đánh giá ảnh hưởng và dự báo phân mảnh sau mỗi lựa chọn | Phase 3 | Actor, Permission |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Phase 3 | Permission |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | Phase 3 | Permission |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Phase 3 | Actor, Permission |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | Actor, Permission |
| FEAT-FRG-011 | Đề xuất vị trí thay thế | Phase 3 | Actor, Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Actor, Permission |
| FEAT-REC-002 | Thiết lập trọng số | Phase 3 | Actor, Permission |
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
| FEAT-TWN-022 | Chuyển cấu hình được phê duyệt sang sự kiện thật | Phase 5 | Permission |
| FEAT-TTM-009 | Mô phỏng phương án thay thế | Phase 5 | Actor, Permission |
| FEAT-TTM-011 | Recovery History | Phase 5 | Actor, Permission |

## 7. Màn hình theo portal

Tổng: **94 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Operations Center** (`/ops/...`); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Operations Center (56)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-MAP-008 | `/organizer/performances/:performanceId/heatmap` (chờ chuẩn hóa UI-OD-02 sang dạng lồng `/organizer/events/:eventId/performances/:performanceId/heatmap`), `/ops/performances/:performanceId/heatmap` | Heatmap & dashboard sơ đồ ghế | Organizer Portal; Operations Center | Organizer, Operator, Analyst, Admin |
| SCR-WRM-004 | `/ops/queues/:roomId` | Dashboard hàng đợi (vận hành) | Operations Center | Operator; Analyst, Admin, Super Admin (chỉ đọc) |
| SCR-SSA-005 | `/organizer/events/{eventId}/allocation-insights`; Analyst/Operator: `/ops/analytics/allocation?performanceId=` | Nhật ký & chỉ số gợi ý | Organizer Portal; Operations Center | Organizer, Analyst, Operator |
| SCR-PRC-016 | `/ops/analytics/pricing` | — | Operations Center | AN, OP |
| SCR-TKT-023 | `/ops/support` | — | Operations Center | Operator, Admin (cấp 3), Analyst (chỉ thống kê) |
| SCR-AIM-002 | `/ops/analytics/ml/datasets/{datasetId}` | Chi tiết dataset | Operations Center | Analyst |
| SCR-AIM-003 | `/ops/analytics/ml/feature-specs` | Feature specs | Operations Center | Analyst |
| SCR-AIM-004 | `/ops/analytics/ml/models/{modelId}` | Mô hình & phiên bản | Operations Center | Analyst, Operator; Admin (chỉ đọc + rollback) |
| SCR-AIM-005 | `/ops/analytics/ml/models/{modelId}/versions/{versionId}` | Báo cáo đánh giá (model card) | Operations Center | Analyst, Admin |
| SCR-AIM-008 | `/ops/anomalies` | Cảnh báo bất thường & rủi ro | Operations Center | Operator; Admin (xem); Analyst (bút danh, chỉ đọc) |
| SCR-AIM-009 | `/ops/analytics/segments`; Organizer xem trong `/organizer/reports/segments` | Phân nhóm khách | Operations Center; Organizer Portal | Analyst, Organizer |
| SCR-AIM-016 | `/ops/analytics` | Dashboard phân tích tổng quan | Operations Center | Analyst, Operator |
| SCR-AIM-017 | `/ops/analytics/reports`, `/organizer/reports/library`, `/finance/reports/library` | Thư viện báo cáo & lịch gửi | Operations Center; Organizer Portal; Finance Portal | Analyst, Operator, Organizer, Accountant (theo scope) |
| SCR-AIM-018 | `/ops/analytics/ml/monitoring` | Giám sát mô hình & chế độ dự phòng | Operations Center | Analyst, Operator; Super Admin (đổi chế độ qua SCR-AIM-012) |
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
| SCR-GSO-006 | `/ops/optimization/batches` | Giám sát phân bổ | Operations Center | OPERATOR (ANALYST chỉ đọc) |
| SCR-GSO-007 | `/ops/optimization/compare` | So sánh chiến lược và chạy thử | Operations Center | OPERATOR, ANALYST |
| SCR-GSO-009 | `/ops/optimization/analysis/{performanceId}` | Phân tích kho ghế và nhu cầu | Operations Center | OPERATOR, ANALYST |
| SCR-GSO-012 | `/ops/optimization/batches/{batchId}/evaluation` | Đánh giá kết quả batch | Operations Center | OPERATOR, ANALYST |
| SCR-FAE-002 | `/ops/simulation/access-policies` | — | Operations Center | AN (ORG: tab "Mô phỏng" trong SCR-FAE-001, cùng component) |
| SCR-FAE-007 | `/ops/analytics/fairness/:policyId` | — | Operations Center | AN, OP, AD (ORG: tab "Báo cáo công bằng" trong SCR-FAE-001) |
| SCR-FAE-019 | `/ops/analytics/fairness/compare` | — | Operations Center | AN, OP, AD (ORG: tab so sánh trong Organizer Portal, chỉ policy của tổ chức) |
| SCR-FRG-001 | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) |
| SCR-FRG-002 | `/ops/optimization/fragmentation/:performanceId/heatmap` (lớp nhúng tại `/ops/performances/:performanceId/seat-map`) · `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Fragmentation Heatmap | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ |
| SCR-FRG-003 | `/ops/optimization/fragmentation/:performanceId/forecast` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` · `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Group Size, Group Demand & Forecast | Operations Center · Organizer Portal · Finance Portal | Analyst, Operator · Organizer · Accountant (view rút gọn) |
| SCR-FRG-005 | `/ops/optimization/fragmentation/:performanceId/what-if` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Impact What-if, Option Comparison & Alternatives | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-007 | `/ops/optimization/fragmentation/:performanceId/snapshots` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Snapshot History | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-FRG-008 | `/ops/optimization/fragmentation/alerts` · `/organizer/events/:eventId/fragmentation/alerts` | Fragmentation Alerts | Operations Center · Organizer Portal | Operator, Analyst (chỉ xem) · Organizer, Venue Manager¹ (chỉ xem) |
| SCR-FRG-009 | `/ops/optimization/fragmentation/:performanceId/comparisons?base=&target=` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Before/After Comparison | Operations Center · Organizer Portal | Analyst, Operator · Organizer |
| SCR-REC-005 | `/ops/analytics/recommendations/presets` (thay `/analytics/recommendation/presets` đã bỏ); duyệt: `/organizer/settings/recommendation-presets`, `/admin/settings/recommendation-presets` (quyết định duyệt ghi vào engine phê duyệt MOD-01) | Preset trọng số | Operations Center (Analyst); Organizer Portal; Admin Portal | Analyst; Organizer; Super Admin |
| SCR-REC-006 | `/ops/analytics/recommendations/insights` (thay `/analytics/recommendation/insights` đã bỏ); Organizer: `/organizer/events/:eventId/recommendations/insights` | Hiệu quả gợi ý | Operations Center; Organizer Portal | Analyst, Operator; Organizer |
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
| SCR-TTM-004 | `/ops/timeline/replays/:sessionId` | — | Operations Center | Operator, Super Admin, Accountant (phiên của mình), Admin (đọc), Analyst (phiên ẩn danh, what-if) |
| SCR-TTM-008 | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | — | Operations Center, Organizer Portal | Operator, Accountant, Admin, Super Admin, Organizer, Analyst |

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

### Organizer Portal (18)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-011 | `/organizer/organization` | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | Organizer Portal | Organizer, VM, Accountant, Analyst (xem) |
| SCR-ACC-012 | `/organizer/members` | Thành viên & trạng thái hoạt động, lời mời, role & scope (kèm ràng buộc tài nguyên), lịch sử phân quyền | Organizer Portal | Organizer (sửa); VM/Accountant/Analyst (xem) |
| SCR-EVT-003 | `/organizer/events` | Danh sách sự kiện của tổ chức | Organizer Portal | OR, VM, AC, AN |
| SCR-EVT-004 | `/organizer/events/:id` | Trình tạo/sửa sự kiện (tab Thông tin) + checklist + nộp duyệt/công khai | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-007 | `/organizer/events/:id/policies` | Chính sách bán & hoàn tiền, lịch sử phiên bản | Organizer Portal | OR (sửa); AC/AN/VM (xem) |
| SCR-EVT-013 | `/organizer/events/:id/report` | Báo cáo sự kiện | Organizer Portal | OR, AC, AN, VM (giới hạn) |
| SCR-EVT-018 | `/organizer/events/:id/content` | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-022 | `/organizer/events/:id/performances/:performanceId/impact` | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | Organizer Portal | OR; AC/AN (xem) |
| SCR-EVT-024 | `/organizer/events/:id/promotions` | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | Organizer Portal | OR; AC/AN (xem) |
| SCR-EVT-025 | `/organizer/events/:id/promotions/:promotionId` | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher, thống kê | Organizer Portal | OR; AC/AN (xem) |
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |
| SCR-SSA-004 | `/organizer/events/{eventId}/allocation-policy` | Chính sách phân bổ sự kiện | Organizer Portal | Organizer (sửa); Venue Manager, Analyst, Operator (xem) |
| SCR-PRC-001 | `/organizer/events/:eventId/performances/:performanceId/pricing` | — | Organizer Portal | ORG (xem: AC, AN, AD) |
| SCR-TKT-006 | `/organizer/performances/:performanceId/checkin` | — | Organizer Portal | Organizer, Venue Manager, Analyst |
| SCR-AIM-007 | `/organizer/reports/events/{eventId}/forecasts` (route cũ `/organizer/events/{eventId}/forecasts` chuyển hướng) | Dashboard dự báo sự kiện | Organizer Portal; Finance Portal (thẻ doanh thu qua SCR-AIM-015) | Organizer, Analyst (scope tổ chức), Accountant (doanh thu) |
| SCR-AIM-013 | `/organizer/reports` | Trung tâm báo cáo nhà tổ chức | Organizer Portal | Organizer, Analyst (scope tổ chức) |
| SCR-AIM-014 | `/organizer/reports/events/{eventId}` | Báo cáo sự kiện & sau sự kiện | Organizer Portal | Organizer, Analyst, Venue Manager (chỉ khối lấp đầy) |
| SCR-AIM-019 | `/organizer/reports/events/{eventId}/pricing` | Phân tích giá & khuyến mãi | Organizer Portal | Organizer, Analyst; Accountant (xem) |

### Finance Portal (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-PAY-022 | `/finance/revenue` | — | Finance Portal | Accountant; Analyst (tổng hợp) qua `/ops/analytics/revenue` |

### Thành phần dùng chung / nhúng (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TWN-008 | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | (modal, theo portal của màn hình gốc) | Như PERM-TWN-009 |

## 8. Use Cases

Tổng: **70 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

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
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Venue Manager, Operator, Admin |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst, Operator, Admin |
| UC-MAP-011 | Xem heatmap và dashboard sơ đồ ghế | Organizer, Operator, Analyst |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator; Organizer, Analyst (chỉ số liệu); Admin, Super Admin (chỉ đọc) |
| UC-SSA-006 | Xem log và chỉ số phân bổ | Organizer, Analyst, Operator |
| UC-PRC-005 | Xem lịch sử giá | Customer, Guest, Organizer, Accountant, Analyst |
| UC-PRC-018 | Phân tích chính sách giá và chuyển đổi theo giá | Analyst, Organizer, Accountant |
| UC-PRC-019 | Dự báo doanh thu và mô phỏng thay đổi giá | Organizer, Analyst, Accountant (chỉ dự báo) |
| UC-PAY-025 | Xem doanh thu theo sự kiện và xuất báo cáo | Accountant, Organizer, Analyst (tổng hợp) |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| UC-AIM-001 | Xây dựng dataset (thu thập + làm sạch) | Analyst; System (job hằng ngày); Pipeline |
| UC-AIM-002 | Tạo feature dataset | Analyst; Pipeline |
| UC-AIM-003 | Huấn luyện mô hình | Analyst; Pipeline |
| UC-AIM-004 | Đánh giá mô hình | Analyst; Pipeline |
| UC-AIM-005 | Đề xuất và phê duyệt promotion | Analyst (đề xuất); Admin (duyệt) |
| UC-AIM-010 | Phân tích phân nhóm khách | Analyst; Organizer |
| UC-AIM-015 | Phân tích khuyến mãi và hiệu quả giá | Organizer; Analyst |
| UC-AIM-016 | Giám sát sai số mô hình và chuyển chế độ fallback | Analyst; Admin (rollback); Super Admin (chế độ phục vụ) |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer; Accountant; Operator; Analyst; Admin; System (scheduler) |
| UC-AIM-018 | Xuất báo cáo | Organizer; Accountant; Operator; Analyst; Admin |
| UC-AIM-019 | Xem dashboard phân tích | Organizer; Accountant; Operator; Analyst; Admin |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| UC-LAB-001 | Định nghĩa kịch bản kiểm thử | Operator; Analyst nền tảng (chỉ `BENCHMARK`) |
| UC-LAB-002 | Sinh và quản lý dataset | Operator; Analyst (dataset benchmark) |
| UC-LAB-006 | Chạy algorithm benchmark | Analyst, Operator; GitHub Actions (CI) |
| UC-LAB-007 | Giám sát run | Operator, Analyst; Runner (gửi dữ liệu) |
| UC-LAB-008 | So sánh và đặt baseline | Operator, Analyst |
| UC-LAB-009 | Xuất báo cáo | Operator, Analyst, Admin (đọc) |
| UC-LAB-012 | Theo dõi tính đúng và điều tra vi phạm | Operator, Analyst (đọc); runner |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-GSO-008 | Dry-run so sánh thuật toán | Analyst (chính), Organizer, Operator; Python/OR-Tools runner |
| UC-GSO-012 | Phân tích kho ghế và nhu cầu | Organizer, Operator, Analyst; MOD-04 (trạng thái ghế, histogram đơn), MOD-17 (segment, ghế lẻ) |
| UC-GSO-013 | Quản lý hồ sơ trọng số | Organizer; Operator, Analyst (đọc) |
| UC-GSO-014 | Chạy thử và áp dụng | Organizer (chính), Operator, Analyst; MOD-04 (snapshot) |
| UC-GSO-015 | Đánh giá kết quả batch | Operator, Organizer, Analyst; Accountant (doanh thu) |
| UC-FAE-009 | Mô phỏng chính sách | Analyst, Organizer |
| UC-FAE-010 | Đánh giá tính công bằng | Analyst, Organizer |
| UC-FAE-022 | So sánh hiệu quả chính sách | Analyst, Organizer (tổ chức mình), Operator |
| UC-FRG-001 | Chạy phân tích phân mảnh (tạo snapshot) | Organizer, Operator (on-demand); Scheduler (định kỳ); TWN (mô phỏng). Analyst **không** tạo snapshot (snapshot thuộc schema vận hành, là đầu vào của đề xuất — MT-08); Analyst đọc snapshot qua PERM-FRG-001 và dùng what-if PERM-FRG-004 |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| UC-FRG-003 | Phân tích quy mô nhóm khách hàng | Analyst, Organizer |
| UC-FRG-004 | Xem dự báo khả năng bán và doanh thu bị mất | Organizer, Analyst, Accountant (chỉ tổng tiền) |
| UC-FRG-005 | Đánh giá tác động phân mảnh của một lượt đặt | MOD-06 SSA, MOD-15 GSO (system, in-process); Analyst/Organizer/Operator (what-if qua API) |
| UC-FRG-006 | Xem heatmap rủi ro trên sơ đồ ghế | Operator, Organizer, Venue Manager, Analyst |
| UC-FRG-009 | So sánh phương án đặt ghế và đề xuất vị trí thay thế | MOD-06 SSA, MOD-18 REC, MOD-15 GSO (system, in-process); Analyst, Organizer, Operator (what-if qua API) |
| UC-FRG-010 | Xử lý cảnh báo khu vực phân mảnh cao | Operator, Organizer (xác nhận); Analyst, Venue Manager (xem); System (sinh, tự đóng) |
| UC-FRG-011 | So sánh hiệu quả trước và sau tối ưu | Analyst, Organizer, Operator; System: MOD-15 GSO, MOD-12 RCV (yêu cầu snapshot ngữ cảnh), MOD-19 TWN (thư viện) |
| UC-FRG-012 | Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm | Organizer, Operator, Analyst; Venue Manager (theo venue, chỉ phần không có dự báo tiền) |
| UC-REC-003 | Quản lý và kích hoạt preset trọng số | Analyst (tạo), Organizer / Super Admin (duyệt) |
| UC-REC-009 | Phân tích hiệu quả và đánh giá offline | Analyst; Organizer (xem tổng hợp); Operator (chẩn đoán) |
| UC-REC-014 | Tra cứu nhật ký giải thích | Analyst; Organizer (sự kiện của tổ chức) |
| UC-TWN-001 | Tạo và cấu hình kịch bản (Digital Twin Builder) | Organizer, Analyst, Operator; Venue Manager (chỉ đánh giá sơ đồ) |
| UC-TWN-002 | Chạy mô phỏng bán vé | Organizer, Analyst, Operator; Job worker (hệ thống) |
| UC-TWN-003 | Điều khiển run | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |
| UC-TWN-004 | Mô phỏng sự cố và hoàn tiền | Operator, Analyst; Organizer (chỉ `SECTION_CLOSURE`) |
| UC-TWN-006 | So sánh kịch bản | Organizer, Analyst, Operator |
| UC-TWN-007 | What-if Analysis | Analyst, Organizer |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Organizer, Analyst, Operator; Accountant (chỉ doanh thu) |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem phần chi phí – lợi ích) |
| UC-TTM-006 | Mô phỏng phương án thay thế | Operator, Super Admin, Analyst (phiên ẩn danh) |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |

## 9. Permissions

Tổng: **133 permission không-Deny** / 473 (còn hiệu lực: 131; Deprecated: 2; đặc thù còn hiệu lực: 97). Phân bố sau chuẩn hóa: Allow 12, Own 25, Organization 52, Conditional 43, Approval Required 1; Deny: 340. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-013 | `organization.create` | Đăng ký tổ chức | Conditional | Có |
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Organization | Không |
| PERM-ACC-018 | `member.read.organization` | Xem thành viên tổ chức | Organization | Không |
| PERM-ACC-020 | `member.remove.organization` | Gỡ thành viên / tự rời | Own | Có |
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
| PERM-EVT-012 | `event.read.organization` | Xem sự kiện nội bộ (mọi trạng thái) | Organization | Không |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Organization | Không |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Organization | Không |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Organization | Không |
| PERM-EVT-025 | `event_report.read.organization` | Xem báo cáo sự kiện của tổ chức | Organization | Có |
| PERM-EVT-026 | `event_report.read.platform` | Xem báo cáo sự kiện toàn nền tảng | Conditional | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Organization | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Organization | Không |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Organization | Có |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Conditional | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Conditional | Không |

**MOD-05 WRM — Virtual Waiting Room** ([nguồn](../06-modules/05-virtual-waiting-room/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-WRM-009 | `queue_metrics.read` | Xem số liệu hàng đợi | Conditional | Không |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Organization | Không |
| PERM-SSA-006 | `allocation_policy.preview` | Xem trước chính sách (preview) | Organization | Không |
| PERM-SSA-009 | `allocation_request.read` | Xem log phân bổ | Organization | Không |
| PERM-SSA-010 | `allocation_metrics.read` | Xem chỉ số phân bổ | Organization | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Organization | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-018 | `promotion_report.read` | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Organization | Không |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Organization | Không |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Organization | Không |
| PERM-PRC-028 | `revenue_forecast.run` | Chạy dự báo doanh thu | Organization | Không |
| PERM-PRC-029 | `price_simulation.run` | Chạy mô phỏng thay đổi giá | Organization | Không |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-029 | `revenue.read` | revenue · read | Conditional | Không |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Organization | Không |
| PERM-TKT-026 | `scan_anomaly.read` | scan_anomaly · read/acknowledge | Conditional | Có |
| PERM-TKT-032 | `support_satisfaction.read` | support_satisfaction · read | Organization | Không |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-020 | `resale_report.read.organization` | Báo cáo resale tổng hợp | Conditional | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-001 | `ml_dataset.create` | Tạo dataset RAW/CLEANED | Conditional | Có |
| PERM-AIM-002 | `ml_dataset.read` | Xem dataset | Conditional | Có |
| PERM-AIM-003 | `ml_feature_dataset.create` | Tạo feature dataset | Conditional | Có |
| PERM-AIM-004 | `ml_training.run` | Yêu cầu huấn luyện | Conditional | Có |
| PERM-AIM-005 | `ml_model_version.evaluate` | Đánh giá mô hình | Allow | Có |
| PERM-AIM-006 | `ml_model_version.request_promotion` | Đề xuất promotion | Conditional | Có |
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Organization | Không |
| PERM-AIM-010 | `prediction.read.platform` | Xem dự báo toàn nền tảng | Conditional | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-014 | `customer_segment.read` | Xem phân nhóm khách | Conditional | Không |
| PERM-AIM-016 | `ml_model.read` | Xem registry mô hình | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |
| PERM-AIM-019 | `promotion_impact.simulate` | Chạy what-if khuyến mãi | Conditional | Không |
| PERM-AIM-020 | `anomaly_alert.read` | Xem cảnh báo rủi ro | Conditional | Có |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Conditional | Không |
| PERM-AIM-023 | `report.run` | Tạo/lập lịch/chạy báo cáo | Conditional | Có |
| PERM-AIM-024 | `report.export` | Xuất & tải file báo cáo | Conditional | Có |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Conditional | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Conditional | Không |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Conditional | Không |

**MOD-13 LAB — Simulation & Performance Laboratory** ([nguồn](../06-modules/13-performance-laboratory/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-LAB-001 | `lab_scenario.create` | Tạo kịch bản | LAB-C1 | Có |
| PERM-LAB-002 | `lab_scenario.read` | Xem kịch bản | LAB-C2 | Không |
| PERM-LAB-003 | `lab_scenario.update` | Sửa kịch bản `DRAFT` | LAB-C1 | Có |
| PERM-LAB-004 | `lab_scenario.archive` | Lưu trữ kịch bản | LAB-C1 | Có |
| PERM-LAB-005 | `lab_dataset.generate` | Sinh dataset | LAB-C3 | Có |
| PERM-LAB-007 | `lab_run.execute` | Thực thi run | LAB-C1 | Có |
| PERM-LAB-009 | `lab_run.abort` | Hủy (abort) run | LAB-C5 | Có |
| PERM-LAB-010 | `lab_run.read` | Xem run, metric | LAB-C2 | Không |
| PERM-LAB-011 | `lab_result.compare` | So sánh kết quả | LAB-C2 | Không |
| PERM-LAB-012 | `lab_report.export` | Xuất báo cáo | LAB-C2 | Có |
| PERM-LAB-013 | `lab_baseline.promote` | Đặt baseline | LAB-C1 | Có |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Conditional | Có |
| PERM-GSO-013 | `allocation_dry_run.create` | Tạo dry-run so sánh | Conditional | Có |
| PERM-GSO-014 | `allocation_comparison.read` | Xem báo cáo so sánh | Conditional | Không |
| PERM-GSO-016 | `allocation_analysis.read` | Xem phân tích kho ghế và nhu cầu | Conditional | Không |
| PERM-GSO-018 | `allocation_objective_profile.read` | Xem hồ sơ trọng số | Conditional | Không |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Conditional | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-006 | `access_policy.read` | Xem chi tiết policy (nội bộ) | Organization | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |
| PERM-FAE-012 | `policy_simulation.run` | Chạy mô phỏng policy | Organization | Có |
| PERM-FAE-013 | `fairness_report.read` | Xem báo cáo công bằng | Organization | Không |
| PERM-FAE-030 | `fairness_analytics.compare` | So sánh hiệu quả chính sách công bằng | Organization | Không |

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Organization / Allow² | Không |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Organization / Allow² | Không |
| PERM-FRG-004 | `fragmentation_impact.evaluate` | What-if đánh giá tác động lượt đặt | Organization / Allow² | Không |
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Organization / Allow² | Không |
| PERM-FRG-006 | `fragmentation_recommendation.read` | Xem đề xuất | Organization / Allow² | Không |
| PERM-FRG-009 | `fragmentation_report.export` | Xuất báo cáo CSV | Organization / Allow² | Có |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Organization / Allow² | Không |

**MOD-18 REC — Explainable Seat Recommendation** ([nguồn](../06-modules/18-explainable-recommendation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-REC-008 | `recommendation_preset.manage` | Tạo/sửa preset trọng số (DRAFT) | Organization / Allow³ | Có |
| PERM-REC-009 | `recommendation_preset.activate` | Kích hoạt / gỡ preset | Approval Required⁵ | Có |
| PERM-REC-010 | `recommendation_log.read.aggregate` | Xem tổng hợp log gợi ý (ẩn danh) | Organization / Allow³ | Có |
| PERM-REC-011 | `recommendation.evaluate_offline` | Đánh giá offline trọng số | Organization / Allow³ | Có |
| PERM-REC-014 | `recommendation_log.read.pseudonymized` | Xem nhật ký giải thích bút danh hóa | Organization / Allow³ | Có |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | Tạo scenario | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | Organization / Allow (TWN-C5) | Không |
| PERM-TWN-003 | `simulation_scenario.update` | Sửa scenario `DRAFT` | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-004 | `simulation_scenario.archive` | Lưu trữ (archive) scenario | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-005 | `simulation_run.start` | Khởi chạy run | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-006 | `simulation_run.control` | Điều khiển run (tốc độ, pause, resume, cancel) | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | Organization / Allow (TWN-C5) | Không |
| PERM-TWN-008 | `simulation_run.compare` | So sánh run, what-if | Organization / Allow (TWN-C5) | Không |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-010 | `simulation_incident.configure` | Cấu hình sự cố mô phỏng | TWN-C4 | Có |
| PERM-TWN-012 | `simulation_decision.create` | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | Organization / Allow (TWN-C5) | Có |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | Organization / Allow (TWN-C5) | Không |
| PERM-TWN-015 | `simulation_config_promotion.read` | Xem yêu cầu chuyển cấu hình | Organization / Allow (TWN-C5) | Không |

**MOD-20 TTM — Transaction Time Machine** ([nguồn](../06-modules/20-transaction-time-machine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TTM-011 | `what_if.run` | Chạy what-if | Conditional | Có |
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Conditional | Không |

## 10. Hành động không được phép

Role có **340 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Tự promote mô hình (PERM-AIM-007 Deny) hoặc tự kích hoạt preset (PERM-REC-009 chỉ Approval Required).
- Ghi dữ liệu vận hành (role-overview §3): hold, đơn, thanh toán, vé, trạng thái ghế, snapshot phân mảnh (PERM-FRG-002 Deny) — mọi ô tương ứng Deny.
- Chạy kịch bản tạo tải lên hệ thống ở Lab (chỉ `BENCHMARK` — `LAB-C1`); Analyst cấp tổ chức: Deny toàn bộ Lab.
- Xem audit trail (PERM-TTM-017 Deny), mở PII (PERM-TTM-019 Deny).
- Cấu hình sự cố hạ tầng trong mô phỏng nếu là Analyst cấp tổ chức (`TWN-C4`: chỉ `SECTION_CLOSURE`).

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Analyst khởi tạo PERM-REC-009 (Approval Required — Organizer/Super Admin duyệt) và PERM-AIM-006 (đề xuất promotion — cần PERM-AIM-007 của Admin/Super Admin). Run Lab của Analyst chỉ loại `BENCHMARK`, không thuộc loại phá hủy.

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (4). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Conditional | Admin duyệt (PERM-ACC-016) |
| PERM-AIM-006 | `ml_model_version.request_promotion` | Conditional | Cần PERM-AIM-007 |
| PERM-LAB-007 | `lab_run.execute` | LAB-C1 | Có (destructive) |
| PERM-REC-009 | `recommendation_preset.activate` | Approval Required⁵ | Có (two-person) |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-03 ORGANIZER | Mời Analyst cấp tổ chức; duyệt preset gợi ý cấp tổ chức |
| ROLE-09 ADMIN | Duyệt promotion mô hình ML do Analyst đề xuất |
| ROLE-10 SUPER_ADMIN | Gán Analyst cấp nền tảng; duyệt preset cấp nền tảng |
| ROLE-07 OPERATOR | Chạy kịch bản tải; Analyst đọc/so sánh kết quả |
| ROLE-04 VENUE_MANAGER | Nhận heatmap phân mảnh để cải thiện bố trí |

```mermaid
flowchart LR
    ORG["ROLE-03 Organizer"] -->|"mời, cấp scope tổ chức"| AN["ROLE-08 Analyst"]
    AN -->|"đề xuất promotion mô hình"| AD["ROLE-09 Admin"]
    AN -->|"đề xuất kích hoạt preset"| ORG
    AN -->|"preset cấp nền tảng"| SA["ROLE-10 Super Admin"]
    OP["ROLE-07 Operator"] -->|"kết quả tải Lab"| AN
```

## 13. User Journey

```mermaid
flowchart TD
    A["Chọn suất diễn đã bán xong"] --> B["Chạy phân tích phân mảnh"]
    B --> C["Tạo scenario mô phỏng mở bán trong schema sim"]
    C --> D["So sánh thuật toán phân bổ: greedy và tối ưu toàn cục"]
    D --> E["Đánh giá chính sách phân phối công bằng"]
    E --> F["Huấn luyện, đánh giá mô hình trên dữ liệu ẩn danh"]
    F --> G{"Vượt baseline?"}
    G -- "Có" --> H["Đề xuất promotion, Admin duyệt"]
    G -- "Không" --> I["Lưu báo cáo, giữ mô hình cũ"]
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Tổ chức nhỏ, nhóm dữ liệu < k | Gộp hoặc ẩn số liệu | EC-AIM-006 |
| Dữ liệu tải/kiểm thử lẫn vào dataset | Loại theo nguồn `sim`/`lab` | EC-AIM-005 |
| Replay run cho hash khác run gốc | Đánh dấu không tất định, điều tra seed | EC-TWN-001 |
| Người khởi chạy bị thu hồi role khi run đang chạy | Xử lý theo quy tắc MOD-19 | EC-TWN-012 |
| Thuật toán vượt thời gian trong benchmark | Ghi timeout, không ghi kết quả giả | EC-LAB-011 |
| Quy mô đo nhỏ hơn mục tiêu | Báo cáo đúng quy mô đã đo, không ngoại suy thành "đạt mục tiêu" | EC-LAB-010 |

## 15. Yêu cầu Audit Log

Ghi audit: tạo dataset, yêu cầu huấn luyện, đề xuất promotion, tạo/kích hoạt preset, khởi chạy/hủy run mô phỏng và Lab, xuất báo cáo. Analyst không đọc audit log.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **56**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-020 `member.remove.organization`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own` |
| MOD-02 EVT | PERM-EVT-025 `event_report.read.organization`, PERM-EVT-026 `event_report.read.platform`, PERM-EVT-037 `promotion_stats.read.organization` |
| MOD-03 MAP | PERM-MAP-008 `seat_map.export` |
| MOD-09 TKT | PERM-TKT-026 `scan_anomaly.read` |
| MOD-11 AIM | PERM-AIM-001 `ml_dataset.create`, PERM-AIM-002 `ml_dataset.read`, PERM-AIM-003 `ml_feature_dataset.create`, PERM-AIM-004 `ml_training.run`, PERM-AIM-005 `ml_model_version.evaluate`, PERM-AIM-006 `ml_model_version.request_promotion`, PERM-AIM-020 `anomaly_alert.read`, PERM-AIM-023 `report.run`, PERM-AIM-024 `report.export` |
| MOD-13 LAB | PERM-LAB-001 `lab_scenario.create`, PERM-LAB-003 `lab_scenario.update`, PERM-LAB-004 `lab_scenario.archive`, PERM-LAB-005 `lab_dataset.generate`, PERM-LAB-007 `lab_run.execute`, PERM-LAB-009 `lab_run.abort`, PERM-LAB-012 `lab_report.export`, PERM-LAB-013 `lab_baseline.promote` |
| MOD-15 GSO | PERM-GSO-009 `allocation_batch.read`, PERM-GSO-013 `allocation_dry_run.create` |
| MOD-16 FAE | PERM-FAE-012 `policy_simulation.run` |
| MOD-17 FRG | PERM-FRG-009 `fragmentation_report.export` |
| MOD-18 REC | PERM-REC-008 `recommendation_preset.manage`, PERM-REC-009 `recommendation_preset.activate`, PERM-REC-010 `recommendation_log.read.aggregate`, PERM-REC-011 `recommendation.evaluate_offline`, PERM-REC-014 `recommendation_log.read.pseudonymized` |
| MOD-19 TWN | PERM-TWN-001 `simulation_scenario.create`, PERM-TWN-003 `simulation_scenario.update`, PERM-TWN-004 `simulation_scenario.archive`, PERM-TWN-005 `simulation_run.start`, PERM-TWN-006 `simulation_run.control`, PERM-TWN-009 `simulation_report.export`, PERM-TWN-010 `simulation_incident.configure`, PERM-TWN-012 `simulation_decision.create` |
| MOD-20 TTM | PERM-TTM-011 `what_if.run` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Không xem PII, không ghi dữ liệu vận hành; chỉ ghi artefact của Analyst: `sim`, `lab`, dataset/phiên bản mô hình ML, preset gợi ý `DRAFT` (định nghĩa tại role-overview §3, đã xử lý MT-08 — PERM-FRG-002 → Deny).
- SoD: Analyst đề xuất, Admin/Organizer/Super Admin duyệt (mô hình, preset).
- Phân tầng scope rõ ở TWN/LAB/FRG (`TWN-C5`, `LAB-C1`–`LAB-C3`, `Allow²`); cột tổ chức / nền tảng tách riêng ở [module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng); module không ghi rõ → Analyst nền tảng Deny (chờ chốt ROLE-OPEN-01).

- Phạm vi phát hành: Đọc báo cáo tổ chức từ Phase 1–2; vai trò chính ở Phase 3 (đánh giá tối ưu ghế) và Phase 5 (MOD-11 AI, MOD-13 LAB, MOD-19 Digital Twin). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

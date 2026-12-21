# ROLE-06 ACCOUNTANT — Kế toán

> Đặc tả role **ACCOUNTANT**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-06 |
| Mã role | `ACCOUNTANT` |
| Tên tiếng Việt | Kế toán |
| Alias đặc tả v2 | R06 Accountant — Kế toán ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Finance Portal — `/finance/...`; dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Thành viên tổ chức hoặc nhân sự nền tảng |
| Scope gán | ORGANIZATION hoặc PLATFORM |
| Phạm vi phát hành | Phase 2 — duyệt hoàn tiền (SOD-01) và đối soát MOD-08; DM-OPEN-03 đề xuất có role từ Phase 2 (chưa chốt) |
| Thống kê | 16 module · 126 feature · 85 màn hình · 63 use case · 133 permission không-Deny còn hiệu lực · 78 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R06):** quyền hạn chính — Đối soát, quản lý giao dịch, hoàn tiền. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Kiểm soát tài chính: duyệt hoàn tiền (lẻ và hàng loạt tới 10.000 giao dịch — mục tiêu nghiên cứu), đối soát thanh toán với sổ cái kép, duyệt bảng giá/khuyến mãi có trần–sàn, duyệt phần bồi hoàn của phương án phục hồi, duyệt giao dịch bù trừ tài chính, quản lý escrow bán lại.

## 3. Trách nhiệm

- Duyệt/từ chối hoàn tiền trong scope và theo hạn mức; không duyệt yêu cầu do chính mình tạo (SOD-01).
- Chạy đối soát, xử lý chênh lệch bằng bút toán đảo (không sửa posting — INV-003).
- Duyệt tài chính phương án phục hồi khi chi phí bồi hoàn vượt `recovery.compensation_approval_threshold_vnd` (PERM-RCV-011).
- Duyệt giao dịch bù trừ loại tài chính (PERM-TTM-013) khi không phải người tạo/thực thi (SOD-06).
- Bật 2FA bắt buộc (BR-ACC-013).
- **Bổ sung theo đặc tả v2:** Lập, duyệt và chi trả thanh quyết toán (PERM-PAY-030..033, `SETTLEMENT` hai cấp Accountant → Admin), xuất dữ liệu tài chính (PERM-PAY-034), xử lý thanh toán treo không có vé (PERM-PAY-035), duyệt khuyến mãi ngân sách lớn (PERM-EVT-036) và chính sách định giá (PERM-PRC-023); không sửa lịch sử giao dịch (đặc tả §III.2 — chỉ bút toán bù trừ).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Đơn, thanh toán, hoàn tiền của tổ chức | Organization (PERM-BKG-007, PERM-PAY-005, PERM-PAY-012); họ tên đầy đủ trong phạm vi đối soát, email/SĐT che |
| Sổ cái, escrow của tổ chức | Organization (PERM-PAY-020, PERM-PAY-016) |
| Đối soát, chính sách phí | Allow (PERM-PAY-021/022, PERM-PAY-018) |
| Báo cáo sự kiện, khuyến mãi, lịch sử giá, dự báo doanh thu | Organization / Conditional |
| Timeline, snapshot, replay của aggregate tài chính | Conditional (PERM-TTM-001..008) |
| Thanh toán toàn nền tảng (assignment PLATFORM) | Conditional (PERM-PAY-006); MOD-08, MOD-07, MOD-10 ghi rõ Accountant nền tảng áp dụng toàn nền tảng cho cùng permission; module khác chỉ ghi `Organization` → Deny với assignment PLATFORM ([module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng)) |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **16/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung; ACCOUNTANT/ANALYST ghi hai giá trị `tổ chức / nền tảng`).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 27 | 8 | Org / Own | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 12 | 8 | Org / Cond | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 1 | 0 | Public / Public | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 4 | 3 | Org / Cond | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 10 | 8 | Org / Allow | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 PAY | Wallet & Payment | Phase 2 | 26 | 26 | Allow / Allow | [roles-permissions](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 3 | 3 | Cond / Cond | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 7 | 6 | Org / Allow | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 7 | 5 | Cond / Cond | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 8 | 8 | Org / Cond | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public / Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 GSO | Global Seat Optimization | Phase 3 | 2 | 2 | Cond / Cond | [roles-permissions](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 2 | 0 | Public / Public | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 2 | 2 | Cond / Cond | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 3 | 3 | Cond / Deny | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 TTM | Transaction Time Machine | Phase 5 | 17 | 17 | Org / Cond | [roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md) |

## 6. Chức năng

Tổng: **126 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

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
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 | Actor, Permission |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | Actor, Permission |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Permission |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | Permission |
| FEAT-EVT-032 | Chương trình khuyến mãi và mã giảm giá | Phase 1 (áp dụng: lát cắt MOD-07 ở Phase 2) | Actor, Permission |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | Actor, Permission |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Actor, Permission |
| FEAT-BKG-015 | Phục hồi giao dịch | Phase 2 | Permission |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | Actor, Permission |
| FEAT-BKG-028 | Xử lý đơn hàng bất thường | Phase 2 | Actor, Permission |
| FEAT-PRC-005 | Giá trần và giá sàn | Phase 4 | Actor, Permission |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 | Actor, Permission |
| FEAT-PRC-010 | Flash Sale — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management — **Deprecated** | Phase 4 | Permission |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 | Permission |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Actor, Permission |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 | Actor, Permission |
| FEAT-PRC-023 | Dự báo doanh thu | Phase 4 (cần MOD-11, Phase 5 — xem FEAT) | Actor, Permission |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 | Permission |
| FEAT-PRC-026 | Phê duyệt chính sách giá trước khi áp dụng | Phase 4 | Actor, Permission |
| FEAT-PAY-003 | Giữ tiền (escrow) | Phase 2 | Actor, Permission |
| FEAT-PAY-004 | Giải phóng tiền (settlement) | Phase 2 | Actor, Permission |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Phase 2 | Actor, Permission |
| FEAT-PAY-006 | Hoàn tiền một phần | Phase 2 | Actor, Permission |
| FEAT-PAY-007 | Hoàn tiền hàng loạt | Phase 2 | Actor, Permission |
| FEAT-PAY-008 | Phí nền tảng | Phase 2 | Permission |
| FEAT-PAY-010 | Double-entry Ledger | Phase 2 | Actor, Permission |
| FEAT-PAY-011 | Đối soát | Phase 2 | Actor, Permission |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-013 | Phục hồi giao dịch | Phase 2 | Permission |
| FEAT-PAY-015 | Khóa / mở khóa ví | Phase 2 | Actor, Permission |
| FEAT-PAY-018 | Thanh toán thành công nhưng chưa có vé | Phase 2 | Actor, Permission |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Actor, Permission |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Phase 2 | Actor, Permission |
| FEAT-PAY-022 | Tái dựng số dư từ lịch sử bút toán | Phase 2 | Actor, Permission |
| FEAT-PAY-023 | Tổng hợp doanh thu theo sự kiện | Phase 2 | Actor, Permission |
| FEAT-PAY-024 | Thanh quyết toán với ban tổ chức | Phase 2 | Actor, Permission |
| FEAT-PAY-025 | Xuất báo cáo tài chính CSV/Excel | Phase 2 | Actor, Permission |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Phase 2 | Permission |
| FEAT-TKT-023 | Phân công người xử lý hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Phase 2 | Actor, Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Actor, Permission |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 | Actor, Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RSL-003 | Thiết lập giới hạn giá | Phase 4 — lõi | Permission |
| FEAT-RSL-005 | Escrow mô phỏng | Phase 4 — lõi | Actor, Permission |
| FEAT-RSL-011 | Xử lý tranh chấp | Phase 4 — mở rộng | Actor |
| FEAT-RSL-018 | Dashboard chuyển nhượng | Phase 4 — mở rộng | Actor, Permission |
| FEAT-AIM-005 | Dự báo nhu cầu (theo hạng, khu vực; vé bán dự kiến) | Phase 5 — lõi | Permission |
| FEAT-AIM-006 | Dự báo doanh thu (theo hạng, khu vực) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-007 | Dự báo thời điểm bán hết | Phase 5 — lõi | Permission |
| FEAT-AIM-011 | Dự báo bỏ hàng đợi (ngoài đặc tả v2) | Phase 5 — mở rộng | Permission |
| FEAT-AIM-014 | Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | Permission |
| FEAT-AIM-018 | Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | Permission |
| FEAT-AIM-019 | Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | Permission |
| FEAT-AIM-024 | Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-025 | Xuất báo cáo CSV, Excel, PDF | Phase 5 — lõi | Actor, Permission |
| FEAT-AIM-026 | Dashboard phân tích (ban tổ chức, doanh thu, sự kiện) & tổng kết sau sự kiện | Phase 5 — lõi | Actor, Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 | Permission |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 | Permission |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 | Permission |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 | Permission |
| FEAT-RCV-012 | Phê duyệt | Phase 4 | Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Permission |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-GSO-002 | Tạo danh sách phương án | Phase 3 | Permission |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | Phase 3 | Permission |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | Permission |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | Phase 3 | Actor, Permission |
| FEAT-GSO-007 | Hạn chế ghế lẻ | Phase 3 | Permission |
| FEAT-GSO-009 | Kiểm soát tính công bằng | Phase 3 | Permission |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | Phase 3 | Permission |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Phase 3 | Actor, Permission |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Phase 3 (mô hình MOD-11: Phase 5) | Permission |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Phase 3 | Permission |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Phase 3 | Actor, Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Permission |
| FEAT-TWN-003 | Mô phỏng bán vé | Phase 5 | Permission |
| FEAT-TWN-005 | Mô phỏng doanh thu | Phase 5 | Actor, Permission |
| FEAT-TWN-014 | Xuất báo cáo | Phase 5 | Actor, Permission |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | Actor, Permission |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | Permission |
| FEAT-TWN-021 | Lịch sử mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TTM-001 | Event Timeline | Phase 5 | Permission |
| FEAT-TTM-002 | Transaction Search | Phase 5 | Permission |
| FEAT-TTM-003 | State Snapshot | Phase 5 | Permission |
| FEAT-TTM-004 | State Reconstruction | Phase 5 | Permission |
| FEAT-TTM-005 | State Comparison | Phase 5 | Permission |
| FEAT-TTM-006 | Event Replay | Phase 5 | Permission |
| FEAT-TTM-010 | Compensating Transaction | Phase 5 | Permission |
| FEAT-TTM-011 | Recovery History | Phase 5 | Permission |
| FEAT-TTM-012 | Audit Trail | Phase 5 | Permission |
| FEAT-TTM-014 | Ngữ cảnh tại thời điểm (Point-in-time Context) | Phase 5 | Permission |
| FEAT-TTM-015 | Đối chiếu dữ liệu xuyên module | Phase 5 | Permission |
| FEAT-TTM-016 | Mô phỏng lại giao dịch cô lập | Phase 5 | Permission |
| FEAT-TTM-017 | Phát hiện bước lỗi | Phase 5 | Permission |
| FEAT-TTM-018 | Xác định phạm vi ảnh hưởng | Phase 5 | Permission |
| FEAT-TTM-019 | Hồ sơ điều tra & báo cáo điều tra | Phase 5 | Permission |

## 7. Màn hình theo portal

Tổng: **85 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Finance Portal** (`/finance/...`); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Finance Portal (31)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-028 | `/finance/approvals` | Hộp phê duyệt tài chính: hoàn tiền hàng loạt, thanh quyết toán, phần tài chính của phục hồi/nâng hạng | Finance Portal | Accountant |
| SCR-EVT-026 | `/finance/promotions/:promotionId/review` | Chi tiết khuyến mãi chờ phê duyệt ngân sách (subject detail); quyết định qua engine MOD-01 | Finance Portal | AC |
| SCR-PRC-006 | `/finance/approvals/pricing/:approvalRequestId` (panel trong hộp duyệt của MOD-01) | — | Finance Portal | AC; AD (bước 2) |
| SCR-PRC-017 | `/finance/pricing` | — | Finance Portal | AC |
| SCR-PAY-005 | `/finance/refunds` | — | Finance Portal | Accountant; Operator/Admin/Organizer dùng cùng màn hình nhúng tại `/ops/refunds`, `/admin/refunds`, `/organizer/refunds` (alias route trong portal của mình) |
| SCR-PAY-006 | `/finance/refunds/:refundId` | — | Finance Portal | Accountant (xem + liên kết hộp duyệt MOD-01); Operator/Admin/Organizer xem qua alias route |
| SCR-PAY-007 | `/finance/refund-batches` | — | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches` |
| SCR-PAY-008 | `/finance/refund-batches/:batchId` | — | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches/:batchId` |
| SCR-PAY-009 | `/finance/ledger` | — | Finance Portal | Accountant |
| SCR-PAY-010 | `/finance/reconciliation` | — | Finance Portal | Accountant; Operator qua alias `/ops/reconciliation` |
| SCR-PAY-011 | `/finance/reconciliation/:runId` | — | Finance Portal | Accountant; Operator (xem) qua alias |
| SCR-PAY-012 | `/finance/escrows` | — | Finance Portal | Accountant |
| SCR-PAY-016 | `/finance/wallets` | — | Finance Portal | Accountant; Admin qua alias `/admin/wallets`; Operator (tra cứu có support case) qua `/ops/wallets` |
| SCR-PAY-020 | `/finance/dashboards/refunds` | — | Finance Portal | Accountant; Operator qua `/ops/refunds/dashboard`; Organizer (tổ chức mình) qua `/organizer/refunds/dashboard` |
| SCR-PAY-021 | `/finance/ledger/rebuild` | — | Finance Portal | Accountant (platform) |
| SCR-PAY-022 | `/finance/revenue` | — | Finance Portal | Accountant; Analyst (tổng hợp) qua `/ops/analytics/revenue` |
| SCR-PAY-023 | `/finance/settlements` | — | Finance Portal | Accountant |
| SCR-PAY-024 | `/finance/settlements/:settlementId` | — | Finance Portal | Accountant (Organizer xem qua tab Quyết toán của SCR-PAY-013) |
| SCR-PAY-025 | `/finance/exports` | — | Finance Portal | Accountant (Organizer xuất doanh thu/quyết toán qua nút "Xuất" ở SCR-PAY-013) |
| SCR-TKT-024 | `/finance/support` | — | Finance Portal | Accountant |
| SCR-RSL-011 | `/finance/resale` | Escrow & tranh chấp chờ duyệt | Finance Portal | Accountant |
| SCR-AIM-007 | `/organizer/reports/events/{eventId}/forecasts` (route cũ `/organizer/events/{eventId}/forecasts` chuyển hướng) | Dashboard dự báo sự kiện | Organizer Portal; Finance Portal (thẻ doanh thu qua SCR-AIM-015) | Organizer, Analyst (scope tổ chức), Accountant (doanh thu) |
| SCR-AIM-015 | `/finance/reports` | Báo cáo tài chính | Finance Portal | Accountant |
| SCR-AIM-017 | `/ops/analytics/reports`, `/organizer/reports/library`, `/finance/reports/library` | Thư viện báo cáo & lịch gửi | Operations Center; Organizer Portal; Finance Portal | Analyst, Operator, Organizer, Accountant (theo scope) |
| SCR-RCV-006 | `/finance/recovery-approvals` | — | Finance Portal | Accountant |
| SCR-FRG-003 | `/ops/optimization/fragmentation/:performanceId/forecast` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` · `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Group Size, Group Demand & Forecast | Operations Center · Organizer Portal · Finance Portal | Analyst, Operator · Organizer · Accountant (view rút gọn) |
| SCR-TWN-001 | `/organizer/twin` · `/ops/simulation` · `/admin/simulation` · `/finance/simulation` | Simulation Dashboard | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ doanh thu) | Organizer, Venue Manager (TWN-C1), Operator, Analyst, Admin/Super Admin (chỉ đọc), Accountant (TWN-C2) |
| SCR-TWN-005 | `/organizer/twin/runs/:runId/results` · `/ops/simulation/runs/:runId/results` · `/admin/simulation/runs/:runId` · `/finance/simulation/runs/:runId` | Run Results & Event Log | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) | Như PERM-TWN-007 |
| SCR-TWN-010 | `/organizer/twin/decisions/new`, `/organizer/twin/decisions/:analysisId` · `/ops/simulation/decisions/…` · `/finance/simulation/decisions/:analysisId` | Decision Support (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Organizer Portal · Operations Center · Finance Portal (chỉ chi phí – lợi ích) | Tạo: PERM-TWN-012; xem: PERM-TWN-013 |
| SCR-TTM-007 | `/finance/compensations`, `/admin/compensations` | — | Finance Portal, Admin Portal | Accountant, Admin, Super Admin |
| SCR-TTM-013 | `/finance/reconciliation/trace/:checkId`, `/ops/timeline/consistency/:checkId` | — | Finance Portal, Operations Center | Accountant, Operator, Super Admin; Admin (đọc) |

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

### Organizer Portal (20)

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
| SCR-BKG-006 | `/organizer/events/{eventId}/performances/{performanceId}/inventory` | Tồn kho & đơn suất diễn | Organizer Portal | Organizer, Venue Manager (chỉ tồn kho), Accountant |
| SCR-PRC-001 | `/organizer/events/:eventId/performances/:performanceId/pricing` | — | Organizer Portal | ORG (xem: AC, AN, AD) |
| SCR-PRC-003 | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | — | Organizer Portal | ORG, AC (xem) |
| SCR-PRC-012 | `/organizer/pricing/policies` | — | Organizer Portal | ORG; AC (xem) |
| SCR-PRC-015 | `/organizer/pricing/analytics` | — | Organizer Portal | ORG, AC (xem) |
| SCR-AIM-019 | `/organizer/reports/events/{eventId}/pricing` | Phân tích giá & khuyến mãi | Organizer Portal | Organizer, Analyst; Accountant (xem) |
| SCR-TWN-004 | `/organizer/twin/runs/:runId` · `/ops/simulation/runs/:runId` | Run Monitor (live) | Organizer Portal · Operations Center | Như PERM-TWN-007 (điều khiển cần PERM-TWN-006) |
| SCR-TWN-009 | `/organizer/twin/replications/:groupId` · `/ops/simulation/replications/:groupId` | Risk Forecast (chạy lặp) | Organizer Portal · Operations Center | Như PERM-TWN-007 |
| SCR-TWN-011 | `/organizer/twin/history?eventId=…` · `/ops/simulation/history?…` · `/admin/simulation/history?…` | Simulation History | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-013 |
| SCR-TTM-008 | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | — | Operations Center, Organizer Portal | Operator, Accountant, Admin, Super Admin, Organizer, Analyst |

### Operations Center (13)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-BKG-010 | `/ops/orders/anomalies` | Đơn hàng bất thường | Operations Center | Operator, Super Admin (break-glass), Accountant/Admin (chỉ đọc) |
| SCR-RCV-003 | `/ops/incidents/:incidentId` | — | Operations Center | Operator; Organizer, Accountant (đọc, scope tổ chức) |
| SCR-RCV-009 | `/ops/incidents/:incidentId/report` | — | Operations Center | Operator; Organizer, Accountant, Admin, Super Admin, Analyst (đọc) |
| SCR-RCV-013 | `/ops/incidents/:incidentId/refunds` | — | Operations Center | Operator; Accountant (đọc) |
| SCR-RCV-014 | `/ops/incidents/:incidentId/discrepancies` | — | Operations Center | Operator; Accountant (đọc, hành động tiền qua phê duyệt) |
| SCR-TTM-001 | `/ops/timeline` | — | Operations Center | Operator, Accountant (tài chính), Admin, Super Admin |
| SCR-TTM-002 | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | — | Operations Center | như trên |
| SCR-TTM-003 | `/ops/timeline/compare` | — | Operations Center | như trên |
| SCR-TTM-004 | `/ops/timeline/replays/:sessionId` | — | Operations Center | Operator, Super Admin, Accountant (phiên của mình), Admin (đọc), Analyst (phiên ẩn danh, what-if) |
| SCR-TTM-006 | `/ops/timeline/compensations/:compensationId` (và `/new`) | — | Operations Center | Operator, Accountant |
| SCR-TTM-010 | `/ops/timeline/investigations` | — | Operations Center | Operator, Super Admin; Accountant (hồ sơ tài chính); Admin (đọc) |
| SCR-TTM-011 | `/ops/timeline/investigations/:investigationId` | — | Operations Center | như SCR-TTM-010 |
| SCR-TTM-012 | `/ops/timeline/context` | — | Operations Center | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |

### Admin Portal (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TTM-009 | `/admin/audit` (chi tiết: `/admin/audit/:auditLogId`) | — | Admin Portal | Admin, Super Admin; Operator/Accountant (lọc theo phạm vi) |

### Thành phần dùng chung / nhúng (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TWN-008 | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | (modal, theo portal của màn hình gốc) | Như PERM-TWN-009 |

## 8. Use Cases

Tổng: **63 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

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
| UC-EVT-023 | Tạo và kích hoạt chương trình khuyến mãi | Organizer, Accountant (phê duyệt), MOD-01 (engine phê duyệt), MOD-07 PRC |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst, Operator, Admin |
| UC-BKG-009 | Tra cứu trạng thái hold / đơn / tồn kho | Customer, Organizer, Operator, Accountant |
| UC-PRC-003 | Duyệt bảng giá (qua engine phê duyệt MOD-01) | Accountant |
| UC-PRC-005 | Xem lịch sử giá | Customer, Guest, Organizer, Accountant, Analyst |
| UC-PRC-015 | Xử lý kết quả phê duyệt bảng giá/chính sách | System (consumer PRC), Accountant/Admin (duyệt trên MOD-01) |
| UC-PRC-017 | Chụp ảnh giá khi tạo đơn và bảo vệ giá đơn | System (BKG gọi PRC); Customer, Accountant (xem) |
| UC-PRC-018 | Phân tích chính sách giá và chuyển đổi theo giá | Analyst, Organizer, Accountant |
| UC-PRC-019 | Dự báo doanh thu và mô phỏng thay đổi giá | Organizer, Analyst, Accountant (chỉ dự báo) |
| UC-PAY-004 | Khách yêu cầu hoàn tiền | Customer; Accountant (nếu cần duyệt) |
| UC-PAY-005 | Tạo hoàn tiền thủ công (toàn phần / một phần) | Operator, Admin (tranh chấp), Organizer (sự kiện tổ chức mình), Accountant; MOD-12 (hệ thống) |
| UC-PAY-006 | Duyệt / từ chối hoàn tiền | Accountant |
| UC-PAY-007 | Hoàn tiền hàng loạt khi hủy suất diễn | Hệ thống, Accountant, Operator |
| UC-PAY-008 | Giữ và giải phóng tiền escrow | Hệ thống, Accountant, Operator, Organizer (xem) |
| UC-PAY-010 | Chạy đối soát | Accountant, Operator, hệ thống (02:00 hằng ngày) |
| UC-PAY-011 | Xử lý chênh lệch bằng bút toán đảo | Accountant A (đề xuất), Accountant B (duyệt) |
| UC-PAY-012 | Xem lịch sử giao dịch | Customer, Organizer, Accountant, Operator, Admin |
| UC-PAY-016 | Khóa / mở khóa ví | Accountant, Admin; hệ thống (`identity.user.locked`) |
| UC-PAY-019 | Xử lý thanh toán thành công nhưng chưa có vé | Hệ thống (orphan detector); MOD-09, MOD-12, MOD-20; Operator/Accountant |
| UC-PAY-020 | Xem và tải biên nhận | Customer; Accountant, Organizer (scope) |
| UC-PAY-022 | Theo dõi tiến độ hoàn tiền | Customer; Accountant, Operator, Organizer |
| UC-PAY-023 | Tái dựng số dư | Accountant (platform) |
| UC-PAY-024 | Lập và duyệt thanh quyết toán với BTC | Accountant A (lập, ghi chi trả), Accountant B (duyệt trong engine MOD-01), Organizer (xem) |
| UC-PAY-025 | Xem doanh thu theo sự kiện và xuất báo cáo | Accountant, Organizer, Analyst (tổng hợp) |
| UC-PAY-026 | Xử lý giao dịch thiếu / ghi nhận trùng | Hệ thống (đối soát cuối ngày), Accountant A/B |
| UC-TKT-019 | Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator, Admin (cấp 3), Customer |
| UC-RSL-007 | Giải quyết tranh chấp | Customer (bên mở); Admin (xử lý); Accountant (duyệt) |
| UC-RSL-009 | Giải ngân cho người bán | System; Accountant (theo dõi) |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer; Staff/Operator xử lý yêu cầu hỗ trợ (MOD-09); Admin; Accountant (engine phê duyệt MOD-01) |
| UC-AIM-007 | Xem dự báo nhu cầu, doanh thu, bán hết | Organizer; Accountant (doanh thu); Operator (bán hết) |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer; Accountant; Operator; Analyst; Admin; System (scheduler) |
| UC-AIM-018 | Xuất báo cáo | Organizer; Accountant; Operator; Analyst; Admin |
| UC-AIM-019 | Xem dashboard phân tích | Organizer; Accountant; Operator; Analyst; Admin |
| UC-RCV-005 | Phê duyệt phương án | Organizer; Accountant (khi vượt ngưỡng) |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| UC-RCV-020 | Điều phối hoãn/hủy sự kiện và suất diễn | Primary: System; Secondary: Customer, Operator, Accountant, MOD-02, MOD-08 |
| UC-RCV-022 | Khắc phục sai lệch dữ liệu đặt vé | Primary: Operator; Secondary: Accountant (duyệt hành động tiền), Customer, MOD-20 TTM |
| UC-RCV-023 | Khách yêu cầu phương án khác và tính lại tăng dần | Primary: Customer; Secondary: System (solver), Organizer/Accountant (khi vượt phạm vi đã duyệt) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-GSO-015 | Đánh giá kết quả batch | Operator, Organizer, Analyst; Accountant (doanh thu) |
| UC-FRG-004 | Xem dự báo khả năng bán và doanh thu bị mất | Organizer, Analyst, Accountant (chỉ tổng tiền) |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Organizer, Analyst, Operator; Accountant (chỉ doanh thu) |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem phần chi phí – lợi ích) |
| UC-TTM-001 | Tra cứu giao dịch & xem timeline | Operator (primary), Accountant, Admin, Super Admin |
| UC-TTM-002 | Tạo snapshot & tái dựng trạng thái | Operator, Accountant (tài chính), Admin, Super Admin; System (job snapshot) |
| UC-TTM-003 | So sánh trạng thái | Operator, Accountant, Admin, Super Admin |
| UC-TTM-004 | Replay sự kiện trong sandbox | Operator, Super Admin, Accountant (tài chính) |
| UC-TTM-007 | Đề xuất giao dịch bù trừ | Operator; Accountant (loại tài chính) |
| UC-TTM-008 | Phê duyệt giao dịch bù trừ | Accountant (tài chính), Admin (phi tài chính), Super Admin (duyệt thứ hai) |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |
| UC-TTM-011 | Điều tra khiếu nại giao dịch & xuất báo cáo (WF29, WF15) | Operator (primary), Accountant (khiếu nại tài chính), Super Admin; Secondary: MOD-09 Support, MOD-12 RCV, MOD-08 PAY |
| UC-TTM-012 | Xem ngữ cảnh tại thời điểm sự cố | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| UC-TTM-013 | Đối chiếu dữ liệu xuyên module (WF25) | Accountant (primary, Finance Portal), Operator, Super Admin; Admin (đọc) |
| UC-TTM-014 | Mô phỏng lại giao dịch trong môi trường cô lập | Operator, Super Admin; Accountant (giao dịch tài chính) |

## 9. Permissions

Tổng: **136 permission không-Deny** / 473 (còn hiệu lực: 133; Deprecated: 3; đặc thù còn hiệu lực: 99). Phân bố sau chuẩn hóa: Allow 14, Own 24, Organization 40, Conditional 57, Approval Required 1; Deny: 337. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Conditional | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Conditional | Không |
| PERM-ACC-052 | `approval.decide` | Quyết định một bước phê duyệt | Conditional | Có |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Conditional | Có |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Own | Có |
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
| PERM-EVT-036 | `promotion.approve.organization` | Phê duyệt khuyến mãi ngân sách lớn | Conditional | Có |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Organization | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-007 | `booking.read.organization` | Xem đơn của suất diễn thuộc tổ chức | Organization | Có |
| PERM-BKG-008 | `booking.read.platform` | Xem hold/đơn/anomaly toàn nền tảng (PII che) | Conditional | Có |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Organization | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-005 | `price_table.approve` | Duyệt bảng giá (trần/sàn, DYNAMIC) qua engine phê duyệt MOD-01 | Conditional | Có |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Organization | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-013 | `promotion.approve` | ~~Duyệt khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Conditional | Có |
| PERM-PRC-018 | `promotion_report.read` | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Organization | Không |
| PERM-PRC-023 | `pricing_policy.approve` | Duyệt chính sách định giá (qua engine MOD-01) | Organization | Có |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Organization | Không |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Organization | Không |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Organization | Không |
| PERM-PRC-028 | `revenue_forecast.run` | Chạy dự báo doanh thu | Organization | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Organization | Có |

**MOD-08 PAY — Wallet & Payment** ([nguồn](../06-modules/08-wallet-payment/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PAY-005 | `payment.read.organization` | payment · read | Organization | Không |
| PERM-PAY-006 | `payment.read.platform` | payment · read | Conditional | Có |
| PERM-PAY-009 | `refund.create` | refund · create | Approval Required | Có |
| PERM-PAY-010 | `refund.approve` | refund · approve | Conditional | Có |
| PERM-PAY-012 | `refund.read` | refund · read | Organization | Không |
| PERM-PAY-013 | `refund_batch.create` | refund_batch · create | Organization | Có |
| PERM-PAY-014 | `refund_batch.approve` | refund_batch · approve | Conditional | Có |
| PERM-PAY-015 | `refund_batch.control` | refund_batch · pause/resume/retry | Conditional | Có |
| PERM-PAY-016 | `escrow.read` | escrow · read | Organization | Không |
| PERM-PAY-017 | `escrow.freeze` | escrow · freeze/unfreeze | Organization | Có |
| PERM-PAY-018 | `fee_policy.read` | fee_policy · read | Allow | Không |
| PERM-PAY-020 | `ledger.read` | ledger · read | Organization | Không |
| PERM-PAY-021 | `reconciliation.run` | reconciliation · run | Allow | Có |
| PERM-PAY-022 | `reconciliation.read` | reconciliation · read | Allow | Không |
| PERM-PAY-023 | `reconciliation_item.resolve` | reconciliation_item · propose | Allow | Có |
| PERM-PAY-024 | `reconciliation_item.approve` | reconciliation_item · approve | Conditional | Có |
| PERM-PAY-025 | `wallet.read` | wallet · read | Conditional | Có |
| PERM-PAY-026 | `wallet.lock` | wallet · lock/unlock | Conditional | Có |
| PERM-PAY-028 | `ledger.manage` | ledger · rebuild cache / close account | Conditional | Có |
| PERM-PAY-029 | `revenue.read` | revenue · read | Organization | Không |
| PERM-PAY-030 | `settlement.create` | settlement · create/submit | Organization | Có |
| PERM-PAY-031 | `settlement.read` | settlement · read | Organization | Không |
| PERM-PAY-032 | `settlement.approve` | settlement · approve | Conditional | Có |
| PERM-PAY-033 | `settlement.payout` | settlement · payout | Conditional | Có |
| PERM-PAY-034 | `finance_export.create` | finance_export · create | Organization | Có |
| PERM-PAY-035 | `payment.orphan.resolve` | payment · resolve orphan | Conditional | Có |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-028 | `support_case.read` | support_case · read | Conditional | Có |
| PERM-TKT-029 | `support_case.handle` | support_case · self_assign/reply/attach/transition/resolve | Conditional | Có |
| PERM-TKT-031 | `support_case.escalate` | support_case · escalate | Conditional | Có |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |
| PERM-RSL-006 | `resale_listing.read.organization` | Xem listing theo sự kiện | Organization | Có |
| PERM-RSL-012 | `resale_transaction.read` | Xem giao dịch toàn phạm vi | Organization | Có |
| PERM-RSL-013 | `resale_escrow.read` | Xem escrow | Organization | Có |
| PERM-RSL-015 | `dispute.read` | Xem tranh chấp | Conditional | Có |
| PERM-RSL-017 | `dispute.refund.approve` | Duyệt hoàn tiền tranh chấp | Conditional | Có |
| PERM-RSL-020 | `resale_report.read.organization` | Báo cáo resale tổng hợp | Organization | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Conditional | Không |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Conditional | Không |
| PERM-AIM-023 | `report.run` | Tạo/lập lịch/chạy báo cáo | Conditional | Có |
| PERM-AIM-024 | `report.export` | Xuất & tải file báo cáo | Conditional | Có |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Conditional | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-002 | `incident.read` | Xem sự cố | Organization | Không |
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Organization | Có |
| PERM-RCV-009 | `recovery_plan.read` | Xem phương án | Organization | Không |
| PERM-RCV-011 | `recovery_plan.approve_compensation` | Duyệt tài chính | Conditional | Có |
| PERM-RCV-012 | `recovery_plan.reject` | Từ chối phương án | Conditional | Có |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Organization | Không |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Organization | Không |
| PERM-RCV-031 | `recovery_refund.read` | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Organization | Không |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |

**MOD-15 GSO — Global Seat Optimization** ([nguồn](../06-modules/15-global-seat-optimization/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Conditional | Có |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Conditional | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Conditional³ | Không |
| PERM-FRG-009 | `fragmentation_report.export` | Xuất báo cáo CSV | Conditional³ | Có |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | TWN-C2 | Không |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | TWN-C2 | Có |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | TWN-C2 | Không |

**MOD-20 TTM — Transaction Time Machine** ([nguồn](../06-modules/20-transaction-time-machine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TTM-001 | `event_timeline.read` | Xem event timeline | Conditional | Có |
| PERM-TTM-002 | `transaction.search` | Tìm giao dịch | Conditional | Có |
| PERM-TTM-004 | `state_snapshot.read` | Xem snapshot | Conditional | Có |
| PERM-TTM-005 | `state.reconstruct` | Tái dựng trạng thái | Conditional | Có |
| PERM-TTM-006 | `state.compare` | So sánh trạng thái | Conditional | Có |
| PERM-TTM-007 | `replay_session.create` | Tạo phiên replay | Conditional | Có |
| PERM-TTM-008 | `replay_session.read` | Xem phiên replay | Conditional | Có |
| PERM-TTM-012 | `compensation.create` | Tạo giao dịch bù trừ | Conditional | Có |
| PERM-TTM-013 | `compensation.approve` | Duyệt giao dịch bù trừ | Conditional | Có |
| PERM-TTM-015 | `compensation.cancel` | Hủy giao dịch bù trừ | Conditional | Có |
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Organization | Không |
| PERM-TTM-017 | `audit_trail.read` | Xem audit trail | Conditional | Có |
| PERM-TTM-021 | `consistency_check.run` | Chạy đối chiếu xuyên module | Conditional | Có |
| PERM-TTM-022 | `consistency_check.read` | Xem kết quả đối chiếu | Conditional | Có |
| PERM-TTM-023 | `investigation.manage` | Quản lý hồ sơ điều tra (tạo, phân tích, kết luận, đóng) | Conditional | Có |
| PERM-TTM-024 | `investigation.read` | Xem hồ sơ điều tra | Conditional | Có |
| PERM-TTM-025 | `investigation_report.export` | Xuất báo cáo điều tra | Conditional | Có |

## 10. Hành động không được phép

Role có **337 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Tự duyệt hoàn tiền/lô hoàn tiền/chênh lệch đối soát do chính mình tạo (PERM-PAY-010/014/024: người duyệt ≠ người tạo).
- Sửa/xóa `ledger_postings`, `journal_entries` (INV-003) — chỉ bút toán đảo qua quy trình.
- Hoàn vượt số đã thanh toán (INV-005), chi vượt số dư ví (INV-015).
- Tạo hoặc thực thi phương án phục hồi (PERM-RCV-006/013 Deny); thực thi giao dịch bù trừ (PERM-TTM-014 Deny).
- Đổi chính sách phí nền tảng (PERM-PAY-019 Deny — Super Admin).
- Xem dữ liệu tổ chức khác; xem PII ngoài phạm vi đối soát.

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Accountant vừa là **người khởi tạo** (PERM-PAY-009 hoàn tiền thủ công, PERM-PAY-013 lô hoàn tiền, PERM-PAY-023 xử lý chênh lệch, PERM-TTM-012 đề xuất bù trừ) vừa là **người duyệt** (PERM-PAY-010, PERM-PAY-014, PERM-PAY-024, PERM-PRC-005, PERM-PRC-023, PERM-EVT-036, PERM-PAY-032, PERM-RCV-011, PERM-RSL-017, PERM-TTM-013). Trên cùng một yêu cầu, hai vai trò phải do **hai người khác nhau** — tổ chức cần ít nhất 2 Accountant, hoặc người tạo là Organizer/Operator. Ở các ô duyệt (PERM-RSL-017, PERM-PAY-010…) Accountant mang giá trị `Conditional` (người duyệt ≠ người tạo/người quyết định); `Approval Required` chỉ gán cho role khởi tạo (đã xử lý MT-03).

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (10). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Conditional | Admin duyệt (PERM-ACC-016) |
| PERM-ACC-052 | `approval.decide` | Conditional | — (chính là bước phê duyệt) |
| PERM-ACC-053 | `approval.request` | Conditional | Đối tượng chỉ có hiệu lực sau phê duyệt |
| PERM-PAY-009 | `refund.create` | Approval Required | Luôn cần Accountant duyệt (thủ công) |
| PERM-PAY-013 | `refund_batch.create` | Organization | Cần PERM-PAY-014 |
| PERM-PAY-023 | `reconciliation_item.resolve` | Allow | Cần PERM-PAY-024 |
| PERM-PAY-030 | `settlement.create` | Organization | Cần PERM-PAY-032 qua engine MOD-01 |
| PERM-RCV-011 | `recovery_plan.approve_compensation` | Conditional | Là bước duyệt |
| PERM-TTM-012 | `compensation.create` | Conditional | Có (PERM-TTM-013) |
| PERM-TTM-013 | `compensation.approve` | Conditional | Là bước duyệt |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-03 ORGANIZER | Gửi bảng giá/khuyến mãi và yêu cầu hoàn tiền để Accountant duyệt; mời Accountant cấp tổ chức |
| ROLE-07 OPERATOR | Tạo lô hoàn tiền khi hủy suất, đề xuất bù trừ; Accountant duyệt phần tài chính phương án phục hồi |
| ROLE-02 CUSTOMER | Gửi yêu cầu hoàn tiền |
| ROLE-09 ADMIN | Quyết định tranh chấp resale → Accountant duyệt hoàn tiền tranh chấp; Admin duyệt bù trừ phi tài chính |
| ROLE-10 SUPER_ADMIN | Gán Accountant cấp nền tảng (PERM-ACC-022); cấu hình chính sách phí |

```mermaid
flowchart LR
    CU["ROLE-02 Customer"] -->|"yêu cầu hoàn tiền"| AC["ROLE-06 Accountant"]
    ORG["ROLE-03 Organizer"] -->|"gửi bảng giá, khuyến mãi"| AC
    OP["ROLE-07 Operator"] -->|"lô hoàn tiền, phương án có bồi hoàn"| AC
    AD["ROLE-09 Admin"] -->|"quyết định tranh chấp"| AC
    AC -->|"duyệt tài chính"| OP
```

## 13. User Journey

```mermaid
flowchart TD
    A["Đăng nhập kèm 2FA"] --> B["Hàng chờ hoàn tiền /finance/refunds"]
    B --> C{"Người tạo là mình?"}
    C -- "Có" --> D["Bị chặn SOD-01, chuyển người khác"]
    C -- "Không" --> E["Duyệt hoặc từ chối kèm lý do"]
    E --> F["Chạy đối soát cuối ngày"]
    F --> G{"Có chênh lệch?"}
    G -- "Có" --> H["Đề xuất bút toán đảo, người khác duyệt"]
    G -- "Không" --> I["Duyệt bảng giá, khuyến mãi đang chờ"]
    H --> I
    I --> J["Duyệt tài chính phương án phục hồi khi vượt ngưỡng"]
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Accountant tự duyệt yêu cầu của mình | 403, ghi audit DENIED | EC-PAY-014 |
| Hai refund một phần song song vượt tổng đã trả | Khóa dòng đơn, request sau bị từ chối (INV-005) | EC-PAY-010 |
| Worker lô hoàn tiền crash giữa chunk | Tiếp tục từ checkpoint, không hoàn trùng | EC-PAY-011 |
| Khách yêu cầu hoàn vé đã check-in | Từ chối theo chính sách | EC-PAY-013 |
| Lô hoàn tiền thất bại một phần khi hủy sự kiện | Retry phần lỗi, báo cáo phần còn lại | EC-EVT-017 |
| Target đã đổi sau khi đề xuất bù trừ | Bù trừ bị vô hiệu, phải đề xuất lại | EC-TTM-006 |

## 15. Yêu cầu Audit Log

Mọi duyệt/từ chối (hoàn tiền, lô, chênh lệch, bảng giá, khuyến mãi, bồi hoàn, bù trừ) ghi `audit_logs` kèm lý do khi từ chối; ghi cả lần bị chặn vì SoD. Accountant đọc audit hành động tài chính trong scope qua PERM-TTM-017 (Conditional).

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **78**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-020 `member.remove.organization`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own`, PERM-ACC-052 `approval.decide`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own` |
| MOD-02 EVT | PERM-EVT-025 `event_report.read.organization`, PERM-EVT-026 `event_report.read.platform`, PERM-EVT-036 `promotion.approve.organization`, PERM-EVT-037 `promotion_stats.read.organization` |
| MOD-04 BKG | PERM-BKG-007 `booking.read.organization`, PERM-BKG-008 `booking.read.platform` |
| MOD-07 PRC | PERM-PRC-005 `price_table.approve`, PERM-PRC-023 `pricing_policy.approve`, PERM-PRC-030 `price_snapshot.read` |
| MOD-08 PAY | PERM-PAY-006 `payment.read.platform`, PERM-PAY-009 `refund.create`, PERM-PAY-010 `refund.approve`, PERM-PAY-013 `refund_batch.create`, PERM-PAY-014 `refund_batch.approve`, PERM-PAY-015 `refund_batch.control`, PERM-PAY-017 `escrow.freeze`, PERM-PAY-021 `reconciliation.run`, PERM-PAY-023 `reconciliation_item.resolve`, PERM-PAY-024 `reconciliation_item.approve`, PERM-PAY-025 `wallet.read`, PERM-PAY-026 `wallet.lock`, PERM-PAY-028 `ledger.manage`, PERM-PAY-030 `settlement.create`, PERM-PAY-032 `settlement.approve`, PERM-PAY-033 `settlement.payout`, PERM-PAY-034 `finance_export.create`, PERM-PAY-035 `payment.orphan.resolve` |
| MOD-09 TKT | PERM-TKT-028 `support_case.read`, PERM-TKT-029 `support_case.handle`, PERM-TKT-031 `support_case.escalate` |
| MOD-10 RSL | PERM-RSL-006 `resale_listing.read.organization`, PERM-RSL-012 `resale_transaction.read`, PERM-RSL-013 `resale_escrow.read`, PERM-RSL-015 `dispute.read`, PERM-RSL-017 `dispute.refund.approve` |
| MOD-11 AIM | PERM-AIM-023 `report.run`, PERM-AIM-024 `report.export` |
| MOD-12 RCV | PERM-RCV-005 `affected_booking.read`, PERM-RCV-011 `recovery_plan.approve_compensation`, PERM-RCV-012 `recovery_plan.reject` |
| MOD-15 GSO | PERM-GSO-009 `allocation_batch.read` |
| MOD-17 FRG | PERM-FRG-009 `fragmentation_report.export` |
| MOD-19 TWN | PERM-TWN-009 `simulation_report.export` |
| MOD-20 TTM | PERM-TTM-001 `event_timeline.read`, PERM-TTM-002 `transaction.search`, PERM-TTM-004 `state_snapshot.read`, PERM-TTM-005 `state.reconstruct`, PERM-TTM-006 `state.compare`, PERM-TTM-007 `replay_session.create`, PERM-TTM-008 `replay_session.read`, PERM-TTM-012 `compensation.create`, PERM-TTM-013 `compensation.approve`, PERM-TTM-015 `compensation.cancel`, PERM-TTM-017 `audit_trail.read`, PERM-TTM-021 `consistency_check.run`, PERM-TTM-022 `consistency_check.read`, PERM-TTM-023 `investigation.manage`, PERM-TTM-024 `investigation.read`, PERM-TTM-025 `investigation_report.export` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Quyền duyệt tài chính tập trung ở một role nhưng luôn kèm điều kiện "người duyệt ≠ người tạo" theo user id.
- Không có quyền thực thi (execute) phương án phục hồi hay bù trừ — tách người duyệt khỏi người thực thi (SOD-02, SOD-06).
- 2FA bắt buộc (BR-ACC-013); hành động duyệt tài chính nên đọc lại assignment không qua cache ([access-control §7](access-control.md#7-cache-quyền-và-vô-hiệu-hóa)).
- Ranh giới Organization/PLATFORM: cột tổ chức / nền tảng tách riêng ở [module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng); quy tắc mặc định (Deny trừ khi module ghi rõ) chờ chốt ROLE-OPEN-01.

- Phạm vi phát hành: Phase 2 — duyệt hoàn tiền (SOD-01) và đối soát MOD-08; DM-OPEN-03 đề xuất có role từ Phase 2 (chưa chốt). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

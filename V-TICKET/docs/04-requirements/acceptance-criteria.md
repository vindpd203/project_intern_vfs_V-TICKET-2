# Acceptance Criteria — Chỉ mục — V-TICKET 2.0

> **AC được định nghĩa trong `acceptance-criteria.md` của từng module** (Given/When/Then, liên kết Feature/US/BR/UC/TC). File này chỉ là **chỉ mục** (số lượng, dải mã, ánh xạ Feature → AC) và các **quy tắc nghiệm thu xuyên suốt** áp dụng cho mọi AC — không định nghĩa lại AC nào.
> Trạng thái: chưa có AC nào được nghiệm thu (chưa có source code). Quy trình UAT: [acceptance-testing.md](../14-testing/acceptance-testing.md).
> Sinh bằng script từ `06-modules/*/acceptance-criteria.md` và `features.md` (20/12/2026). Một AC thuộc một feature khi feature liệt kê AC đó, hoặc dòng AC tham chiếu feature (hoặc FR cùng số). AC bị thay thế theo [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) vẫn giữ mã và được liệt kê riêng ở §1.

## 1. Thống kê theo module

| Nhóm | Module | Số AC | Deprecated | Dải mã | Feature hiệu lực có AC | AC chưa gắn feature | acceptance-criteria.md |
|---|---|---|---|---|---|---|---|
| A | MOD-01 ACC — Account & Identity Management | 56 | 0 | AC-ACC-001..056 | 29/29 | — | [acceptance-criteria.md](../06-modules/01-account-identity/acceptance-criteria.md) |
| A | MOD-02 EVT — Event Management | 64 | 0 | AC-EVT-001..064 | 35/35 | — | [acceptance-criteria.md](../06-modules/02-event-management/acceptance-criteria.md) |
| A | MOD-03 MAP — Seat Map Engine | 52 | 0 | AC-MAP-001..052 | 39/39 | — | [acceptance-criteria.md](../06-modules/03-seat-map-engine/acceptance-criteria.md) |
| B | MOD-04 BKG — Real-time Booking Engine | 60 | 0 | AC-BKG-001..060 | 29/29 | — | [acceptance-criteria.md](../06-modules/04-booking-engine/acceptance-criteria.md) |
| B | MOD-05 WRM — Virtual Waiting Room | 34 | 0 | AC-WRM-001..034 | 18/18 | — | [acceptance-criteria.md](../06-modules/05-virtual-waiting-room/acceptance-criteria.md) |
| B | MOD-06 SSA — Smart Seat Allocation | 53 | 2 | AC-SSA-001..053 | 18/18 | — | [acceptance-criteria.md](../06-modules/06-smart-seat-allocation/acceptance-criteria.md) |
| C | MOD-07 PRC — Dynamic Pricing Engine | 57 | 2 | AC-PRC-001..057 | 25/25 | — | [acceptance-criteria.md](../06-modules/07-dynamic-pricing/acceptance-criteria.md) |
| C | MOD-08 PAY — Wallet & Payment | 74 | 1 | AC-PAY-001..074 | 25/25 | — | [acceptance-criteria.md](../06-modules/08-wallet-payment/acceptance-criteria.md) |
| D | MOD-09 TKT — Ticket Issuance & Check-in | 61 | 0 | AC-TKT-001..061 | 27/27 | — | [acceptance-criteria.md](../06-modules/09-ticket-checkin/acceptance-criteria.md) |
| D | MOD-10 RSL — Ticket Resale Marketplace | 49 | 0 | AC-RSL-001..049 | 18/18 | AC-RSL-028 | [acceptance-criteria.md](../06-modules/10-resale-marketplace/acceptance-criteria.md) |
| E | MOD-11 AIM — AI & Machine Learning | 52 | 0 | AC-AIM-001..052 | 26/26 | — | [acceptance-criteria.md](../06-modules/11-ai-machine-learning/acceptance-criteria.md) |
| E | MOD-12 RCV — Adaptive Recovery Engine | 56 | 0 | AC-RCV-001..056 | 28/28 | — | [acceptance-criteria.md](../06-modules/12-adaptive-recovery/acceptance-criteria.md) |
| F | MOD-13 LAB — Simulation & Performance Laboratory | 43 | 0 | AC-LAB-001..043 | 16/16 | — | [acceptance-criteria.md](../06-modules/13-performance-laboratory/acceptance-criteria.md) |
| F | MOD-14 OPS — Infrastructure & DevOps | 35 | 0 | AC-OPS-001..035 | 29/29 | — | [acceptance-criteria.md](../06-modules/14-infrastructure-devops/acceptance-criteria.md) |
| G | MOD-15 GSO — Global Seat Optimization | 48 | 0 | AC-GSO-001..048 | 19/19 | — | [acceptance-criteria.md](../06-modules/15-global-seat-optimization/acceptance-criteria.md) |
| G | MOD-16 FAE — Fair Access Engine | 48 | 0 | AC-FAE-001..048 | 20/20 | — | [acceptance-criteria.md](../06-modules/16-fair-access-engine/acceptance-criteria.md) |
| G | MOD-17 FRG — Predictive Seat Fragmentation | 37 | 0 | AC-FRG-001..037 | 12/12 | AC-FRG-020, 021 | [acceptance-criteria.md](../06-modules/17-predictive-seat-fragmentation/acceptance-criteria.md) |
| G | MOD-18 REC — Explainable Seat Recommendation | 38 | 0 | AC-REC-001..038 | 11/11 | — | [acceptance-criteria.md](../06-modules/18-explainable-recommendation/acceptance-criteria.md) |
| G | MOD-19 TWN — Event Digital Twin | 46 | 0 | AC-TWN-001..046 | 22/22 | — | [acceptance-criteria.md](../06-modules/19-event-digital-twin/acceptance-criteria.md) |
| G | MOD-20 TTM — Transaction Time Machine | 43 | 0 | AC-TTM-001..043 | 19/19 | — | [acceptance-criteria.md](../06-modules/20-transaction-time-machine/acceptance-criteria.md) |
| | **Tổng** | **1006** | **5** | | **465/465** | 3 | |

AC Deprecated (ADR-014): AC-PAY-038; AC-PRC-019, 029; AC-SSA-006, 007. 
AC chưa gắn được với feature nào qua tham chiếu (3): AC-FRG-020, 021; AC-RSL-028. Chúng vẫn hợp lệ (được định nghĩa trong module) nhưng cần bổ sung cột Feature khi rà soát.

## 2. Quy tắc nghiệm thu xuyên suốt

Áp dụng cho **mọi** AC của 20 module, bổ sung (không thay thế) Given/When/Then trong module. Quy trình, entry/exit criteria, mẫu biên bản: [acceptance-testing.md](../14-testing/acceptance-testing.md).

| # | Chủ đề | Quy tắc |
|---|---|---|
| 1 | Định dạng | Mỗi AC viết Given/When/Then kiểm chứng được, có ít nhất một TC liên kết; AC không có TC không được đưa vào đợt UAT. |
| 2 | Bằng chứng | Chỉ ghi **Đạt** khi có bằng chứng (ảnh, video, trace, kết quả truy vấn, báo cáo CI kèm commit SHA); không ghi kết quả dự đoán. Hoàn thành tài liệu ≠ hoàn thành chức năng. |
| 3 | Invariant | Sau mỗi AC có thay đổi tồn kho, thanh toán hoặc vé, QA chạy truy vấn kiểm tra INV-001, INV-002, INV-004, INV-005 (và INV-003 với PAY); bất kỳ vi phạm nào làm AC **không đạt** dù giao diện đúng. Tỷ lệ bán trùng ghế cho phép là 0% (đặc tả v2, NFR-015). |
| 4 | Trạng thái ghế | AC liên quan ghế dùng đúng 8 trạng thái chuẩn `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` ([domain-model.md §3](../08-system-design/domain-model.md)); khách hàng chỉ thấy 4 nhóm hiển thị (Còn trống / Đang được giữ / Đã bán / Không bán), role nội bộ thấy đủ 8. Ghế che khuất tầm nhìn là thuộc tính `view_restriction`, không phải trạng thái. |
| 5 | Đồng thời và hiệu năng | AC liên quan tranh chấp ghế, idempotency, hàng đợi, hiệu năng được nghiệm thu bằng báo cáo của [concurrency-testing](../14-testing/concurrency-testing.md)/[performance-testing](../14-testing/performance-testing.md) (kèm cấu hình máy, dataset, seed — BR-GEN-013), không bằng thao tác tay. Các mục tiêu 50.000 ghế, 200.000 người truy cập, 50.000 người đồng thời, 10.000 người cùng đặt một ghế, 8 hạng vé, 15 chương trình khuyến mãi là **mục tiêu nghiên cứu**, không phải điều kiện đã đạt. |
| 6 | Phân quyền | Mỗi AC có hành động cần quyền phải được thử với ít nhất một role bị từ chối: thiếu permission → 403; tài nguyên ngoài scope → 404 (SEC-009); không role nào vượt invariant (BR-GEN-015). |
| 7 | Phê duyệt | AC có bước phê duyệt (duyệt tổ chức, sự kiện, đổi sơ đồ sau mở bán, chính sách giá, hoàn tiền hàng loạt, phương án phục hồi, thanh quyết toán…) được nghiệm thu qua engine phê duyệt chung MOD-01 (`approval_requests`): người yêu cầu ≠ người duyệt, từ chối bắt buộc có lý do, lịch sử có trong audit (NFR-050). |
| 8 | Lỗi nghiệp vụ | Phản hồi lỗi theo RFC 9457 `problem+json` với `code` dạng `<CODE>_<UPPER_SNAKE>` và thông điệp tiếng Việt hiển thị cho người dùng (NFR-034); không lộ stack trace (SEC-022). |
| 9 | Idempotency | Với giữ ghế, tạo đơn, thanh toán, hoàn tiền: gửi lại cùng `Idempotency-Key` phải trả cùng kết quả và không tạo tác dụng phụ lần hai (BR-GEN-001). |
| 10 | Audit | Hành động nhạy cảm (BR-GEN-003) phải có bản ghi `audit_logs` với actor, lý do (BR-GEN-004) và thời điểm; AC thiếu bản ghi audit là không đạt. |
| 11 | Thông báo | AC có bước "thông báo cho khách/BTC" chỉ kiểm tra module nghiệp vụ phát đúng domain event và Notification Center (MOD-14) tạo notification tương ứng; việc gửi email/SMS là mô phỏng (NFR-049). |
| 12 | Thời gian | Mọi điều kiện thời gian (TTL hold 300 giây, hạn phản hồi recovery offer, hạn admission token) dùng đồng hồ server (BR-GEN-008); test dùng đồng hồ giả lập, không `sleep` thật. |
| 13 | Accessibility và portal | AC trên luồng khách hàng (xem sự kiện, chọn ghế, checkout, vé của tôi, phản hồi recovery offer) đạt WCAG 2.1 AA và dùng được ở 360 px (NFR-032, NFR-033); sơ đồ Canvas có chế độ danh sách thay thế. Màn hình được nghiệm thu trong đúng portal và route prefix của nó (NFR-048). |
| 14 | Dữ liệu mô phỏng | AC của TWN/LAB phải xác nhận không có bản ghi nào ghi vào schema vận hành (INV-012) và kết quả tái lập được với cùng seed (NFR-042). |
| 15 | Phạm vi đợt | Nghiệm thu theo lộ trình 5 phase: AC của feature thuộc phase sau không chặn nghiệm thu phase trước; lát cắt tối thiểu dùng trước phase chính thức (bảng giá tĩnh, voucher cơ bản, hoàn vé đơn lẻ — [spec-v2-mapping.md §2](spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) được nghiệm thu ở phase dùng nó. Danh sách AC mỗi đợt do Product Owner chốt theo [milestones](../17-planning/milestones.md) và [roadmap](../17-planning/roadmap.md). |

## 3. Ánh xạ Feature → AC theo module

### MOD-01 ACC — Account & Identity Management

Định nghĩa: [acceptance-criteria.md](../06-modules/01-account-identity/acceptance-criteria.md) · Feature: [features.md](../06-modules/01-account-identity/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-ACC-001 Đăng ký | AC-ACC-001, 002 | 2 |
| FEAT-ACC-002 Đăng nhập | AC-ACC-003, 004, 029 | 3 |
| FEAT-ACC-003 Đăng xuất | AC-ACC-005, 030 | 2 |
| FEAT-ACC-004 Xác thực email | AC-ACC-006, 007 | 2 |
| FEAT-ACC-005 Quên mật khẩu | AC-ACC-008 | 1 |
| FEAT-ACC-006 Đặt lại mật khẩu | AC-ACC-009, 010 | 2 |
| FEAT-ACC-007 Refresh Token | AC-ACC-011, 012 | 2 |
| FEAT-ACC-008 Xác thực hai lớp (TOTP) | AC-ACC-013, 014 | 2 |
| FEAT-ACC-009 Quản lý phiên đăng nhập | AC-ACC-015, 031 | 2 |
| FEAT-ACC-010 Quản lý thiết bị | AC-ACC-016 | 1 |
| FEAT-ACC-011 Quản lý hồ sơ | AC-ACC-017, 018, 032 | 3 |
| FEAT-ACC-012 Quản lý tổ chức | AC-ACC-019, 020, 033 | 3 |
| FEAT-ACC-013 Quản lý thành viên | AC-ACC-021, 022, 034 | 3 |
| FEAT-ACC-014 Phân quyền | AC-ACC-023..025, 035 | 4 |
| FEAT-ACC-015 Khóa và mở khóa tài khoản | AC-ACC-026, 027, 036 | 3 |
| FEAT-ACC-016 Lịch sử hoạt động | AC-ACC-028, 037 | 2 |
| FEAT-ACC-017 Đăng nhập Google | AC-ACC-038, 039 | 2 |
| FEAT-ACC-018 Xác thực OTP | AC-ACC-040, 041 | 2 |
| FEAT-ACC-019 Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | AC-ACC-042 | 1 |
| FEAT-ACC-020 Tùy chọn thông báo | AC-ACC-043 | 1 |
| FEAT-ACC-021 Yêu cầu khóa hoặc xóa tài khoản | AC-ACC-044, 045 | 2 |
| FEAT-ACC-022 Lịch sử đăng nhập | AC-ACC-046 | 1 |
| FEAT-ACC-023 Cảnh báo đăng nhập bất thường | AC-ACC-047 | 1 |
| FEAT-ACC-024 Chuyển quyền quản lý tổ chức | AC-ACC-048 | 1 |
| FEAT-ACC-025 Quản lý role & permission | AC-ACC-049 | 1 |
| FEAT-ACC-026 Lịch sử thay đổi quyền | AC-ACC-050 | 1 |
| FEAT-ACC-027 Quản lý tài khoản vi phạm | AC-ACC-051 | 1 |
| FEAT-ACC-028 Engine phê duyệt chung (Approval Workflow) | AC-ACC-052, 053, 056 | 3 |
| FEAT-ACC-029 Hộp phê duyệt theo portal & lịch sử phê duyệt | AC-ACC-054, 055 | 2 |

### MOD-02 EVT — Event Management

Định nghĩa: [acceptance-criteria.md](../06-modules/02-event-management/acceptance-criteria.md) · Feature: [features.md](../06-modules/02-event-management/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-EVT-001 Tạo sự kiện | AC-EVT-001, 002 | 2 |
| FEAT-EVT-002 Chỉnh sửa sự kiện | AC-EVT-003, 004 | 2 |
| FEAT-EVT-003 Sao chép sự kiện | AC-EVT-005 | 1 |
| FEAT-EVT-004 Quản lý địa điểm | AC-EVT-006, 007 | 2 |
| FEAT-EVT-005 Quản lý suất diễn | AC-EVT-008, 009, 043, 064 | 4 |
| FEAT-EVT-006 Quản lý hạng vé | AC-EVT-010, 063 | 2 |
| FEAT-EVT-007 Quản lý số lượng vé | AC-EVT-011, 012 | 2 |
| FEAT-EVT-008 Thiết lập chính sách bán vé | AC-EVT-013, 014, 049 | 3 |
| FEAT-EVT-009 Thiết lập chính sách hoàn tiền | AC-EVT-015 | 1 |
| FEAT-EVT-010 Quản lý các đợt mở bán | AC-EVT-016, 017, 052, 058 | 4 |
| FEAT-EVT-011 Duyệt sự kiện | AC-EVT-018, 019, 061 | 3 |
| FEAT-EVT-012 Công khai sự kiện | AC-EVT-020, 021, 062 | 3 |
| FEAT-EVT-013 Hoãn sự kiện | AC-EVT-022, 023 | 2 |
| FEAT-EVT-014 Hủy sự kiện | AC-EVT-024..026, 060 | 4 |
| FEAT-EVT-015 Kết thúc và lưu trữ sự kiện | AC-EVT-027, 028, 058, 059 | 4 |
| FEAT-EVT-016 Báo cáo sự kiện | AC-EVT-029, 030 | 2 |
| FEAT-EVT-017 Trang chủ và bộ sưu tập khám phá | AC-EVT-031, 032 | 2 |
| FEAT-EVT-018 Tìm kiếm, lọc và sắp xếp sự kiện | AC-EVT-033 | 1 |
| FEAT-EVT-019 Yêu thích sự kiện và theo dõi ban tổ chức | AC-EVT-034 | 1 |
| FEAT-EVT-020 Đăng ký nhận thông báo mở bán | AC-EVT-035 | 1 |
| FEAT-EVT-021 Media và nội dung mô tả sự kiện | AC-EVT-036 | 1 |
| FEAT-EVT-022 Quản lý danh mục sự kiện | AC-EVT-037 | 1 |
| FEAT-EVT-023 Nghệ sĩ, diễn giả và nhà tài trợ | AC-EVT-038 | 1 |
| FEAT-EVT-024 Điều khoản tham gia và giới hạn độ tuổi | AC-EVT-039 | 1 |
| FEAT-EVT-025 Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | AC-EVT-040 | 1 |
| FEAT-EVT-026 Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | AC-EVT-041, 042 | 2 |
| FEAT-EVT-027 Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | AC-EVT-044 | 1 |
| FEAT-EVT-028 Loại vé: miễn phí, nhóm, thành viên, Early Bird | AC-EVT-045, 046 | 2 |
| FEAT-EVT-029 Vé mời | AC-EVT-047 | 1 |
| FEAT-EVT-030 Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng | AC-EVT-048 | 1 |
| FEAT-EVT-031 Loại đợt mở bán, quota theo đợt và chuyển vé còn lại | AC-EVT-050, 051 | 2 |
| FEAT-EVT-032 Chương trình khuyến mãi và mã giảm giá | AC-EVT-053, 057 | 2 |
| FEAT-EVT-033 Loại ưu đãi và đối tượng áp dụng | AC-EVT-054 | 1 |
| FEAT-EVT-034 Giới hạn lượt, ngân sách và điều kiện kết hợp mã | AC-EVT-055 | 1 |
| FEAT-EVT-035 Thống kê hiệu quả khuyến mãi | AC-EVT-056 | 1 |

### MOD-03 MAP — Seat Map Engine

Định nghĩa: [acceptance-criteria.md](../06-modules/03-seat-map-engine/acceptance-criteria.md) · Feature: [features.md](../06-modules/03-seat-map-engine/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-MAP-001 Thiết kế sân khấu | AC-MAP-001 | 1 |
| FEAT-MAP-002 Thiết kế khán đài | AC-MAP-002 | 1 |
| FEAT-MAP-003 Tạo hàng ghế | AC-MAP-003, 046 | 2 |
| FEAT-MAP-004 Tự động sinh ghế | AC-MAP-004, 028, 046 | 3 |
| FEAT-MAP-005 Đánh số ghế | AC-MAP-005 | 1 |
| FEAT-MAP-006 Sinh ghế vòng cung | AC-MAP-006 | 1 |
| FEAT-MAP-007 Khu vực VIP | AC-MAP-007, 050 | 2 |
| FEAT-MAP-008 Khu vực đứng | AC-MAP-008 | 1 |
| FEAT-MAP-009 Lối đi | AC-MAP-009 | 1 |
| FEAT-MAP-010 Vật cản | AC-MAP-010, 047 | 2 |
| FEAT-MAP-011 Khu vực hỗ trợ tiếp cận | AC-MAP-011, 029, 048 | 3 |
| FEAT-MAP-012 Drag and Drop | AC-MAP-012 | 1 |
| FEAT-MAP-013 Zoom và Pan | AC-MAP-013 | 1 |
| FEAT-MAP-014 Rotate và Resize | AC-MAP-014 | 1 |
| FEAT-MAP-015 Multi-select | AC-MAP-015 | 1 |
| FEAT-MAP-016 Copy/Paste | AC-MAP-016 | 1 |
| FEAT-MAP-017 Undo/Redo | AC-MAP-017 | 1 |
| FEAT-MAP-018 Collision Detection | AC-MAP-018, 052 | 2 |
| FEAT-MAP-019 Version History | AC-MAP-019, 030 | 2 |
| FEAT-MAP-020 Import/Export JSON | AC-MAP-020, 028 | 2 |
| FEAT-MAP-021 Preview | AC-MAP-021 | 1 |
| FEAT-MAP-022 Heatmap | AC-MAP-022, 051 | 2 |
| FEAT-MAP-023 Publish phiên bản sơ đồ | AC-MAP-023, 026, 027 | 3 |
| FEAT-MAP-024 Cung cấp dữ liệu sơ đồ cho suất diễn | AC-MAP-024, 029, 044 | 3 |
| FEAT-MAP-025 Thay đổi bố cục khi đang bán | AC-MAP-025, 049 | 2 |
| FEAT-MAP-026 Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | AC-MAP-031, 032 | 2 |
| FEAT-MAP-027 Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | AC-MAP-033 | 1 |
| FEAT-MAP-028 Cổng ra vào | AC-MAP-034 | 1 |
| FEAT-MAP-029 Group/Ungroup và căn chỉnh đối tượng | AC-MAP-035 | 1 |
| FEAT-MAP-030 Khóa đối tượng và quản lý layer | AC-MAP-036 | 1 |
| FEAT-MAP-031 Vùng giá (price zone) | AC-MAP-037 | 1 |
| FEAT-MAP-032 Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | AC-MAP-038 | 1 |
| FEAT-MAP-033 Kiểm tra sức chứa và cấu hình giá | AC-MAP-039 | 1 |
| FEAT-MAP-034 Khôi phục phiên bản an toàn | AC-MAP-040 | 1 |
| FEAT-MAP-035 Lịch sử chỉnh sửa | AC-MAP-041 | 1 |
| FEAT-MAP-036 Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | AC-MAP-042 | 1 |
| FEAT-MAP-037 Giá từng ghế và lọc theo ngân sách/hạng | AC-MAP-043 | 1 |
| FEAT-MAP-038 Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | AC-MAP-044 | 1 |
| FEAT-MAP-039 Hiển thị ghế được đề xuất | AC-MAP-045 | 1 |

### MOD-04 BKG — Real-time Booking Engine

Định nghĩa: [acceptance-criteria.md](../06-modules/04-booking-engine/acceptance-criteria.md) · Feature: [features.md](../06-modules/04-booking-engine/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-BKG-001 Chọn ghế | AC-BKG-001, 002 | 2 |
| FEAT-BKG-002 Giữ ghế | AC-BKG-003..006, 031 | 5 |
| FEAT-BKG-003 Giải phóng ghế | AC-BKG-007, 008 | 2 |
| FEAT-BKG-004 Đếm ngược | AC-BKG-009 | 1 |
| FEAT-BKG-005 Hết hạn giữ ghế | AC-BKG-010, 011, 032 | 3 |
| FEAT-BKG-006 Đồng bộ thời gian thực | AC-BKG-012, 033 | 2 |
| FEAT-BKG-007 Tạo đơn hàng | AC-BKG-013, 014, 034 | 3 |
| FEAT-BKG-008 Hủy đơn hàng | AC-BKG-015 | 1 |
| FEAT-BKG-009 Kiểm tra trạng thái | AC-BKG-016, 030, 035 | 3 |
| FEAT-BKG-010 Xử lý nhiều tab | AC-BKG-017, 036 | 2 |
| FEAT-BKG-011 Chống đặt trùng | AC-BKG-004, 018, 037 | 3 |
| FEAT-BKG-012 Chống tạo đơn trùng | AC-BKG-019, 020, 038 | 3 |
| FEAT-BKG-013 Xử lý mất kết nối | AC-BKG-021, 039 | 2 |
| FEAT-BKG-014 Xử lý thanh toán sát thời hạn | AC-BKG-022, 023, 040 | 3 |
| FEAT-BKG-015 Phục hồi giao dịch | AC-BKG-024, 025, 029, 041 | 4 |
| FEAT-BKG-016 Khóa / mở khóa ghế suất diễn | AC-BKG-026, 042 | 2 |
| FEAT-BKG-017 Hold hệ thống (RECOVERY / ALLOCATION) | AC-BKG-027, 043 | 2 |
| FEAT-BKG-018 Khởi tạo tồn kho ghế suất diễn | AC-BKG-028, 044 | 2 |
| FEAT-BKG-019 Vé không phân ghế (khu đứng) | AC-BKG-045, 046 | 2 |
| FEAT-BKG-020 Đồng bộ và đối soát kho vé | AC-BKG-047 | 1 |
| FEAT-BKG-021 Phân bổ ghế theo đợt mở bán | AC-BKG-048, 049 | 2 |
| FEAT-BKG-022 Giữ nguyên nhóm ghế theo yêu cầu | AC-BKG-050 | 1 |
| FEAT-BKG-023 Thay đổi lựa chọn ghế | AC-BKG-051 | 1 |
| FEAT-BKG-024 Thông tin người tham dự | AC-BKG-052 | 1 |
| FEAT-BKG-025 Áp dụng voucher vào đơn | AC-BKG-053 | 1 |
| FEAT-BKG-026 Xác nhận thông tin và chuyển sang thanh toán | AC-BKG-054, 055 | 2 |
| FEAT-BKG-027 Lịch sử mua vé và tìm kiếm đơn hàng | AC-BKG-056, 057 | 2 |
| FEAT-BKG-028 Xử lý đơn hàng bất thường | AC-BKG-058 | 1 |
| FEAT-BKG-029 Phát hành vé mời từ ghế RESERVED | AC-BKG-059, 060 | 2 |

### MOD-05 WRM — Virtual Waiting Room

Định nghĩa: [acceptance-criteria.md](../06-modules/05-virtual-waiting-room/acceptance-criteria.md) · Feature: [features.md](../06-modules/05-virtual-waiting-room/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-WRM-001 Tham gia hàng đợi | AC-WRM-001, 002 | 2 |
| FEAT-WRM-002 Cấp số thứ tự | AC-WRM-003, 030 | 2 |
| FEAT-WRM-003 Hiển thị vị trí | AC-WRM-004 | 1 |
| FEAT-WRM-004 Ước tính thời gian chờ | AC-WRM-005 | 1 |
| FEAT-WRM-005 Cấp quyền truy cập | AC-WRM-006, 007, 031 | 3 |
| FEAT-WRM-006 Giới hạn lưu lượng | AC-WRM-008 | 1 |
| FEAT-WRM-007 Xử lý mất kết nối | AC-WRM-009, 010, 032 | 3 |
| FEAT-WRM-008 Phát hiện phiên trùng | AC-WRM-011, 012 | 2 |
| FEAT-WRM-009 Điều chỉnh tốc độ tiếp nhận | AC-WRM-013, 014, 034 | 3 |
| FEAT-WRM-010 Giám sát hàng đợi | AC-WRM-015, 020, 033 | 3 |
| FEAT-WRM-011 Cấu hình và vòng đời phòng chờ | AC-WRM-016, 017 | 2 |
| FEAT-WRM-012 Xác minh admission token | AC-WRM-018, 019 | 2 |
| FEAT-WRM-013 Thông báo đến lượt | AC-WRM-021 | 1 |
| FEAT-WRM-014 Xử lý bỏ lượt | AC-WRM-022, 023 | 2 |
| FEAT-WRM-015 Tự động giảm lưu lượng khi quá tải | AC-WRM-024 | 1 |
| FEAT-WRM-016 Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | AC-WRM-025, 026 | 2 |
| FEAT-WRM-017 Hàng đợi theo đợt mở bán và hàng đợi thành viên | AC-WRM-027, 028 | 2 |
| FEAT-WRM-018 Thời gian chờ tối đa | AC-WRM-029 | 1 |

### MOD-06 SSA — Smart Seat Allocation

Định nghĩa: [acceptance-criteria.md](../06-modules/06-smart-seat-allocation/acceptance-criteria.md) · Feature: [features.md](../06-modules/06-smart-seat-allocation/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-SSA-001 Nhập ngân sách | AC-SSA-001..003, 050 | 4 |
| FEAT-SSA-002 Nhập số lượng vé | AC-SSA-004, 005 | 2 |
| FEAT-SSA-003 Chọn sở thích | AC-SSA-006..009, 053 | 5 |
| FEAT-SSA-004 Tìm ghế liền nhau | AC-SSA-008, 010, 011 | 3 |
| FEAT-SSA-005 Tính khoảng cách | AC-SSA-012, 013 | 2 |
| FEAT-SSA-006 Tính góc nhìn | AC-SSA-013, 014, 040 | 3 |
| FEAT-SSA-007 Tính điểm ghế | AC-SSA-015..017, 044 | 4 |
| FEAT-SSA-008 Hạn chế ghế lẻ | AC-SSA-018, 019, 052 | 3 |
| FEAT-SSA-009 Gợi ý nhóm ghế | AC-SSA-003, 020..023, 051 | 6 |
| FEAT-SSA-010 So sánh phương án | AC-SSA-023..025, 034, 050 | 5 |
| FEAT-SSA-011 Cấu hình chính sách phân bổ | AC-SSA-026..029 | 4 |
| FEAT-SSA-012 Tạm dừng/mở lại gợi ý (kill switch) | AC-SSA-030, 031 | 2 |
| FEAT-SSA-013 Nhật ký & chỉ số phân bổ | AC-SSA-032..034 | 3 |
| FEAT-SSA-014 Khai báo nhu cầu chi tiết | AC-SSA-035..038 | 4 |
| FEAT-SSA-015 Chế độ lựa chọn ghế (8 chế độ) | AC-SSA-039..042 | 4 |
| FEAT-SSA-016 Tìm ghế gần nhau khi không có khối liền | AC-SSA-043, 044 | 2 |
| FEAT-SSA-017 Tìm phương án thay thế | AC-SSA-045, 046 | 2 |
| FEAT-SSA-018 Kiểm tra lại tình trạng ghế trước khi giữ | AC-SSA-047..049 | 3 |

### MOD-07 PRC — Dynamic Pricing Engine

Định nghĩa: [acceptance-criteria.md](../06-modules/07-dynamic-pricing/acceptance-criteria.md) · Feature: [features.md](../06-modules/07-dynamic-pricing/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-PRC-001 Quản lý bảng giá | AC-PRC-001, 002, 056 | 3 |
| FEAT-PRC-002 Định giá theo tốc độ bán (nhu cầu) | AC-PRC-003, 004, 028 | 3 |
| FEAT-PRC-003 Định giá theo thời gian tới sự kiện | AC-PRC-005, 006, 045 | 3 |
| FEAT-PRC-004 Định giá theo tỷ lệ lấp đầy và số ghế còn lại | AC-PRC-007, 044 | 2 |
| FEAT-PRC-005 Giá trần và giá sàn | AC-PRC-008, 009, 032 | 3 |
| FEAT-PRC-006 Khóa giá | AC-PRC-010..012, 030 | 4 |
| FEAT-PRC-007 Lịch sử giá và lý do thay đổi | AC-PRC-013, 014, 051 | 3 |
| FEAT-PRC-008 Áp dụng voucher và khuyến mãi | AC-PRC-015..018, 029, 031 | 6 |
| FEAT-PRC-009 Giá nhóm | AC-PRC-036 | 1 |
| FEAT-PRC-010 Flash Sale — **Deprecated (ADR-014)** | AC-PRC-019 | 1 |
| FEAT-PRC-011 Giá Early Bird | AC-PRC-020, 037 | 2 |
| FEAT-PRC-012 Giá thành viên | AC-PRC-021, 038 | 2 |
| FEAT-PRC-013 Thực thi luật kết hợp ưu đãi | AC-PRC-022..024 | 3 |
| FEAT-PRC-014 Tìm tổ hợp ưu đãi phù hợp | AC-PRC-025..027 | 3 |
| FEAT-PRC-015 Giá theo khu vực, hàng ghế và từng ghế | AC-PRC-033, 034 | 2 |
| FEAT-PRC-016 Giá theo đợt mở bán | AC-PRC-035 | 1 |
| FEAT-PRC-017 Chính sách định giá động | AC-PRC-042, 043 | 2 |
| FEAT-PRC-018 Điều chỉnh giá theo nhu cầu từng khu vực | AC-PRC-046 | 1 |
| FEAT-PRC-019 Giảm giá khu vực bán chậm | AC-PRC-047 | 1 |
| FEAT-PRC-020 Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | AC-PRC-048, 049, 057 | 3 |
| FEAT-PRC-021 Chi tiết giá và phí trước thanh toán | AC-PRC-050 | 1 |
| FEAT-PRC-022 So sánh hiệu quả chính sách giá | AC-PRC-052 | 1 |
| FEAT-PRC-023 Dự báo doanh thu | AC-PRC-053 | 1 |
| FEAT-PRC-024 Mô phỏng thay đổi giá | AC-PRC-054 | 1 |
| FEAT-PRC-025 Tỷ lệ chuyển đổi theo giá | AC-PRC-055, 057 | 2 |
| FEAT-PRC-026 Phê duyệt chính sách giá trước khi áp dụng | AC-PRC-039..041 | 3 |

### MOD-08 PAY — Wallet & Payment

Định nghĩa: [acceptance-criteria.md](../06-modules/08-wallet-payment/acceptance-criteria.md) · Feature: [features.md](../06-modules/08-wallet-payment/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-PAY-001 Nạp tiền giả lập | AC-PAY-001, 002 | 2 |
| FEAT-PAY-002 Thanh toán | AC-PAY-003..006, 060 | 5 |
| FEAT-PAY-003 Giữ tiền (escrow) | AC-PAY-007, 009 | 2 |
| FEAT-PAY-004 Giải phóng tiền (settlement) | AC-PAY-008, 009, 061 | 3 |
| FEAT-PAY-005 Hoàn tiền toàn phần | AC-PAY-010..012, 062, 063 | 5 |
| FEAT-PAY-006 Hoàn tiền một phần | AC-PAY-013, 014, 064 | 3 |
| FEAT-PAY-007 Hoàn tiền hàng loạt | AC-PAY-015..017, 065 | 4 |
| FEAT-PAY-008 Phí nền tảng | AC-PAY-018, 019, 066 | 3 |
| FEAT-PAY-009 Phí chuyển nhượng | AC-PAY-020, 021 | 2 |
| FEAT-PAY-010 Double-entry Ledger | AC-PAY-022, 023, 026, 067, 068 | 5 |
| FEAT-PAY-011 Đối soát | AC-PAY-024..026, 069..071 | 6 |
| FEAT-PAY-012 Lịch sử giao dịch | AC-PAY-027, 028, 072, 073 | 4 |
| FEAT-PAY-013 Phục hồi giao dịch | AC-PAY-029..031, 074 | 4 |
| FEAT-PAY-014 Quản lý ví và số dư | AC-PAY-032..034 | 3 |
| FEAT-PAY-015 Khóa / mở khóa ví | AC-PAY-035, 036 | 2 |
| FEAT-PAY-016 Thanh toán kết hợp voucher | AC-PAY-037, 038 | 2 |
| FEAT-PAY-017 Yêu cầu thanh toán: tạo, xác nhận, kiểm tra trạng thái, hết hạn | AC-PAY-039..042 | 4 |
| FEAT-PAY-018 Thanh toán thành công nhưng chưa có vé | AC-PAY-043, 044 | 2 |
| FEAT-PAY-019 Biên nhận giao dịch | AC-PAY-045, 046 | 2 |
| FEAT-PAY-020 Điều kiện hoàn vé và phí hủy | AC-PAY-047..049 | 3 |
| FEAT-PAY-021 Theo dõi tiến độ hoàn tiền | AC-PAY-050, 051 | 2 |
| FEAT-PAY-022 Tái dựng số dư từ lịch sử bút toán | AC-PAY-052, 053 | 2 |
| FEAT-PAY-023 Tổng hợp doanh thu theo sự kiện | AC-PAY-054 | 1 |
| FEAT-PAY-024 Thanh quyết toán với ban tổ chức | AC-PAY-055..057 | 3 |
| FEAT-PAY-025 Xuất báo cáo tài chính CSV/Excel | AC-PAY-058, 059 | 2 |

### MOD-09 TKT — Ticket Issuance & Check-in

Định nghĩa: [acceptance-criteria.md](../06-modules/09-ticket-checkin/acceptance-criteria.md) · Feature: [features.md](../06-modules/09-ticket-checkin/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-TKT-001 Phát hành vé | AC-TKT-001, 002 | 2 |
| FEAT-TKT-002 QR Code | AC-TKT-003, 004, 025, 060 | 4 |
| FEAT-TKT-003 Vé PDF | AC-TKT-005 | 1 |
| FEAT-TKT-004 Quản lý chủ sở hữu | AC-TKT-006, 007, 026 | 3 |
| FEAT-TKT-005 Kiểm tra vé | AC-TKT-008, 009, 045 | 3 |
| FEAT-TKT-006 Check-in | AC-TKT-010, 011 | 2 |
| FEAT-TKT-007 Chống sử dụng vé nhiều lần | AC-TKT-012, 013 | 2 |
| FEAT-TKT-008 Thu hồi vé | AC-TKT-014, 015 | 2 |
| FEAT-TKT-009 Cấp lại vé | AC-TKT-016, 017, 061 | 3 |
| FEAT-TKT-010 Chuyển quyền sở hữu | AC-TKT-018..020, 037..040 | 7 |
| FEAT-TKT-011 Thống kê check-in | AC-TKT-021, 022, 046 | 3 |
| FEAT-TKT-012 Cổng & phân công Staff (bổ trợ) | AC-TKT-023, 024, 049 | 3 |
| FEAT-TKT-013 Thông tin người tham dự | AC-TKT-027, 028 | 2 |
| FEAT-TKT-014 Gửi vé qua email | AC-TKT-029, 030 | 2 |
| FEAT-TKT-015 Vé của tôi theo nhóm | AC-TKT-031, 032 | 2 |
| FEAT-TKT-016 Chi tiết vé, vị trí ghế, hướng dẫn vào cửa | AC-TKT-033, 034 | 2 |
| FEAT-TKT-017 Yêu cầu hoàn vé từ "Vé của tôi" | AC-TKT-035, 036 | 2 |
| FEAT-TKT-018 Check-in bằng mã vé thủ công | AC-TKT-041, 042 | 2 |
| FEAT-TKT-019 Ngoại lệ check-in có phê duyệt | AC-TKT-043, 044 | 2 |
| FEAT-TKT-020 Phát hiện cổng quá tải và điều phối khách | AC-TKT-047, 048 | 2 |
| FEAT-TKT-021 Lịch sử xác thực vé và quét bất thường | AC-TKT-050, 051 | 2 |
| FEAT-TKT-022 Tạo và phân loại yêu cầu hỗ trợ | AC-TKT-052, 053 | 2 |
| FEAT-TKT-023 Phân công người xử lý hỗ trợ | AC-TKT-054, 055 | 2 |
| FEAT-TKT-024 Trao đổi và đính kèm bằng chứng | AC-TKT-056 | 1 |
| FEAT-TKT-025 Khiếu nại thanh toán, vé, chuyển nhượng | AC-TKT-057 | 1 |
| FEAT-TKT-026 Theo dõi tiến độ và chuyển cấp xử lý | AC-TKT-058 | 1 |
| FEAT-TKT-027 Đóng yêu cầu và đánh giá chất lượng hỗ trợ | AC-TKT-059 | 1 |

### MOD-10 RSL — Ticket Resale Marketplace

Định nghĩa: [acceptance-criteria.md](../06-modules/10-resale-marketplace/acceptance-criteria.md) · Feature: [features.md](../06-modules/10-resale-marketplace/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-RSL-001 Đăng bán vé | AC-RSL-001..004, 007, 031 | 6 |
| FEAT-RSL-002 Tìm kiếm vé bán lại | AC-RSL-005, 032, 040 | 3 |
| FEAT-RSL-003 Thiết lập giới hạn giá | AC-RSL-003, 006, 007, 031 | 4 |
| FEAT-RSL-004 Khóa vé khi niêm yết | AC-RSL-001, 008, 029 | 3 |
| FEAT-RSL-005 Giữ tiền trung gian (escrow) mô phỏng | AC-RSL-013, 017 | 2 |
| FEAT-RSL-006 Thanh toán mua lại | AC-RSL-009..012, 014, 030, 032 | 7 |
| FEAT-RSL-007 Chuyển quyền sở hữu | AC-RSL-015, 047 | 2 |
| FEAT-RSL-008 Vô hiệu hóa vé cũ | AC-RSL-015, 016 | 2 |
| FEAT-RSL-009 Phát hành vé mới | AC-RSL-015, 016 | 2 |
| FEAT-RSL-010 Hủy listing / hủy giao dịch | AC-RSL-018..020, 033 | 4 |
| FEAT-RSL-011 Xử lý tranh chấp | AC-RSL-021..024, 045, 046 | 6 |
| FEAT-RSL-012 Phục hồi giao dịch (saga recovery) | AC-RSL-025..027, 043 | 4 |
| FEAT-RSL-013 Kiểm tra điều kiện chuyển nhượng | AC-RSL-034 | 1 |
| FEAT-RSL-014 Theo dõi trạng thái và lịch sử giao dịch | AC-RSL-039 | 1 |
| FEAT-RSL-015 Chính sách chuyển nhượng (số lần, thời hạn, loại vé bị cấm) | AC-RSL-035..038 | 4 |
| FEAT-RSL-016 Phát hiện hành vi đầu cơ | AC-RSL-041 | 1 |
| FEAT-RSL-017 Tạm ngừng giao dịch bất thường | AC-RSL-042..044, 049 | 4 |
| FEAT-RSL-018 Dashboard chuyển nhượng | AC-RSL-048 | 1 |

### MOD-11 AIM — AI & Machine Learning

Định nghĩa: [acceptance-criteria.md](../06-modules/11-ai-machine-learning/acceptance-criteria.md) · Feature: [features.md](../06-modules/11-ai-machine-learning/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-AIM-001 Thu thập dữ liệu | AC-AIM-001, 002, 027 | 3 |
| FEAT-AIM-002 Làm sạch dữ liệu | AC-AIM-003 | 1 |
| FEAT-AIM-003 Feature Engineering | AC-AIM-004 | 1 |
| FEAT-AIM-004 Huấn luyện mô hình | AC-AIM-005, 006, 029, 030 | 4 |
| FEAT-AIM-005 Dự báo nhu cầu | AC-AIM-007, 008, 025, 026, 028..031 | 8 |
| FEAT-AIM-006 Dự báo doanh thu | AC-AIM-009, 026, 032 | 3 |
| FEAT-AIM-007 Dự báo thời điểm bán hết | AC-AIM-010, 026 | 2 |
| FEAT-AIM-008 Phát hiện bất thường | AC-AIM-011, 012, 034 | 3 |
| FEAT-AIM-009 Gợi ý sự kiện | AC-AIM-013..015, 030, 033 | 5 |
| FEAT-AIM-010 Phân nhóm khách hàng | AC-AIM-016, 017, 028 | 3 |
| FEAT-AIM-011 Dự báo bỏ hàng đợi | AC-AIM-018 | 1 |
| FEAT-AIM-012 Đánh giá mô hình | AC-AIM-019, 020 | 2 |
| FEAT-AIM-013 Quản lý phiên bản mô hình | AC-AIM-021..025, 052 | 6 |
| FEAT-AIM-014 Dự báo lưu lượng truy cập khi mở bán | AC-AIM-035 | 1 |
| FEAT-AIM-015 Gợi ý khu vực ngồi | AC-AIM-036 | 1 |
| FEAT-AIM-016 Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế | AC-AIM-037 | 1 |
| FEAT-AIM-017 Dự báo tác động khuyến mãi | AC-AIM-038 | 1 |
| FEAT-AIM-018 Đánh giá hiệu quả giá vé | AC-AIM-039 | 1 |
| FEAT-AIM-019 Dự báo tỷ lệ lấp đầy | AC-AIM-040 | 1 |
| FEAT-AIM-020 Bộ phát hiện bất thường nghiệp vụ | AC-AIM-041, 042 | 2 |
| FEAT-AIM-021 Cảnh báo rủi ro cho bộ phận vận hành | AC-AIM-043, 044 | 2 |
| FEAT-AIM-022 Theo dõi sai số & drift mô hình đang phục vụ | AC-AIM-045 | 1 |
| FEAT-AIM-023 Thuật toán theo quy tắc khi chưa đủ dữ liệu | AC-AIM-046 | 1 |
| FEAT-AIM-024 Khung báo cáo định kỳ (ngày, tuần, tháng) | AC-AIM-047, 048 | 2 |
| FEAT-AIM-025 Xuất báo cáo CSV, Excel, PDF | AC-AIM-049 | 1 |
| FEAT-AIM-026 Dashboard phân tích & tổng kết sau sự kiện | AC-AIM-048, 050, 051 | 3 |

### MOD-12 RCV — Adaptive Recovery Engine

Định nghĩa: [acceptance-criteria.md](../06-modules/12-adaptive-recovery/acceptance-criteria.md) · Feature: [features.md](../06-modules/12-adaptive-recovery/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-RCV-001 Phát hiện sự cố | AC-RCV-001..003, 051 | 4 |
| FEAT-RCV-002 Phân tích phạm vi ảnh hưởng | AC-RCV-004, 056 | 2 |
| FEAT-RCV-003 Xác định khách hàng bị ảnh hưởng | AC-RCV-005 | 1 |
| FEAT-RCV-004 Tìm ghế thay thế | AC-RCV-006, 052 | 2 |
| FEAT-RCV-005 Tái phân bổ ghế | AC-RCV-007, 008, 029, 052 | 4 |
| FEAT-RCV-006 Giữ nhóm khách hàng | AC-RCV-009 | 1 |
| FEAT-RCV-007 Đề xuất nâng hạng | AC-RCV-010, 047 | 2 |
| FEAT-RCV-008 Tính chênh lệch giá | AC-RCV-011 | 1 |
| FEAT-RCV-009 Tính chi phí bồi hoàn | AC-RCV-012, 049, 050 | 3 |
| FEAT-RCV-010 Tạo nhiều phương án | AC-RCV-013, 050 | 2 |
| FEAT-RCV-011 So sánh phương án (kèm dry-run) | AC-RCV-014, 015, 055 | 3 |
| FEAT-RCV-012 Phê duyệt | AC-RCV-016..018, 030, 047 | 5 |
| FEAT-RCV-013 Gửi thông báo | AC-RCV-019, 020, 048 | 3 |
| FEAT-RCV-014 Tiếp nhận phản hồi | AC-RCV-021..023, 045 | 4 |
| FEAT-RCV-015 Tính toán lại | AC-RCV-024, 045, 046 | 3 |
| FEAT-RCV-016 Phát hành lại vé | AC-RCV-025 | 1 |
| FEAT-RCV-017 Hoàn tiền | AC-RCV-026, 049, 053 | 3 |
| FEAT-RCV-018 Báo cáo sau sự cố | AC-RCV-027, 028, 054 | 3 |
| FEAT-RCV-019 Phân loại sự cố và mức độ nghiêm trọng | AC-RCV-031 | 1 |
| FEAT-RCV-020 Phân công, theo dõi tiến độ và dashboard sự cố | AC-RCV-032, 033 | 2 |
| FEAT-RCV-021 Tạm dừng / mở lại bán vé do sự cố | AC-RCV-034 | 1 |
| FEAT-RCV-022 Sự cố ghế hỏng và chuyển bảo trì | AC-RCV-035 | 1 |
| FEAT-RCV-023 Thay đổi vị trí sân khấu và giảm sức chứa | AC-RCV-036 | 1 |
| FEAT-RCV-024 Đánh giá và xử lý thay đổi sơ đồ sau mở bán | AC-RCV-037, 038 | 2 |
| FEAT-RCV-025 Thay đổi địa điểm | AC-RCV-039 | 1 |
| FEAT-RCV-026 Hoãn, hủy sự kiện và hủy suất diễn | AC-RCV-040, 041 | 2 |
| FEAT-RCV-027 Thanh toán thành công nhưng chưa có vé | AC-RCV-042, 043 | 2 |
| FEAT-RCV-028 Sai lệch dữ liệu đặt vé | AC-RCV-044 | 1 |

### MOD-13 LAB — Simulation & Performance Laboratory

Định nghĩa: [acceptance-criteria.md](../06-modules/13-performance-laboratory/acceptance-criteria.md) · Feature: [features.md](../06-modules/13-performance-laboratory/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-LAB-001 Quản lý kịch bản kiểm thử | AC-LAB-001, 002, 021 | 3 |
| FEAT-LAB-002 Quản lý dữ liệu giả lập | AC-LAB-003, 004, 043 | 3 |
| FEAT-LAB-003 Load Testing | AC-LAB-005, 018, 020, 023 | 4 |
| FEAT-LAB-004 Stress Testing | AC-LAB-006, 019 | 2 |
| FEAT-LAB-005 Spike Testing | AC-LAB-007, 017 | 2 |
| FEAT-LAB-006 Soak Testing | AC-LAB-008, 019 | 2 |
| FEAT-LAB-007 Concurrency Testing | AC-LAB-009, 010, 025 | 3 |
| FEAT-LAB-008 Failure Simulation | AC-LAB-011, 019, 035..038 | 6 |
| FEAT-LAB-009 Algorithm Benchmark | AC-LAB-012, 021 | 2 |
| FEAT-LAB-010 Performance Monitoring | AC-LAB-013, 022, 026, 041 | 4 |
| FEAT-LAB-011 So sánh kết quả | AC-LAB-014, 015, 042 | 3 |
| FEAT-LAB-012 Xuất báo cáo | AC-LAB-016, 017, 024 | 3 |
| FEAT-LAB-013 Mô phỏng hành vi người dùng ảo (persona mix) | AC-LAB-027..030 | 4 |
| FEAT-LAB-014 Scalability Testing | AC-LAB-031, 032 | 2 |
| FEAT-LAB-015 Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | AC-LAB-033, 034 | 2 |
| FEAT-LAB-016 Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | AC-LAB-039, 040 | 2 |

### MOD-14 OPS — Infrastructure & DevOps

Định nghĩa: [acceptance-criteria.md](../06-modules/14-infrastructure-devops/acceptance-criteria.md) · Feature: [features.md](../06-modules/14-infrastructure-devops/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-OPS-001 Environment Management (Quản lý môi trường) | AC-OPS-001, 033 | 2 |
| FEAT-OPS-002 Docker (Đóng gói container) | AC-OPS-002 | 1 |
| FEAT-OPS-003 CI/CD | AC-OPS-003 | 1 |
| FEAT-OPS-004 Database Migration Strategy (Chiến lược migration) | AC-OPS-004, 034 | 2 |
| FEAT-OPS-005 Cache Strategy (Hạ tầng cache) | AC-OPS-005 | 1 |
| FEAT-OPS-006 Message Queue (Chuyển phát thông điệp) | AC-OPS-006 | 1 |
| FEAT-OPS-007 Background Jobs (Tác vụ nền) | AC-OPS-007, 016 | 2 |
| FEAT-OPS-008 Logging (Ghi log) | AC-OPS-008 | 1 |
| FEAT-OPS-009 Metrics (Chỉ số) | AC-OPS-009, 017 | 2 |
| FEAT-OPS-010 Tracing (Truy vết phân tán) | AC-OPS-010 | 1 |
| FEAT-OPS-011 Health Check (Kiểm tra sức khỏe) | AC-OPS-011, 017 | 2 |
| FEAT-OPS-012 Alerting (Cảnh báo) | AC-OPS-012, 018 | 2 |
| FEAT-OPS-013 Backup (Sao lưu) | AC-OPS-013, 035 | 2 |
| FEAT-OPS-014 Restore (Khôi phục) | AC-OPS-014 | 1 |
| FEAT-OPS-015 Horizontal Scaling (Mở rộng ngang) | AC-OPS-015 | 1 |
| FEAT-OPS-016 Reverse Proxy, Load Balancer & API Gateway (Cửa vào hệ thống) | AC-OPS-019 | 1 |
| FEAT-OPS-017 Object Storage (Lưu trữ đối tượng) | AC-OPS-020 | 1 |
| FEAT-OPS-018 Operations Dashboard (Dashboard vận hành: theo dõi API, database, Redis, hàng đợi) | AC-OPS-021 | 1 |
| FEAT-OPS-019 Rate Limiting (Giới hạn tần suất) | AC-OPS-022 | 1 |
| FEAT-OPS-020 Administrative Access Control (Kiểm soát truy cập quản trị) | AC-OPS-023 | 1 |
| FEAT-OPS-021 Shared Kernel Platform Tables (Bảng nền tảng dùng chung: audit, event log, outbox, idempotency) | AC-OPS-024 | 1 |
| FEAT-OPS-022 Feature Flags (Cờ tính năng) | AC-OPS-025 | 1 |
| FEAT-OPS-023 Maintenance Mode (Chế độ bảo trì) | AC-OPS-026 | 1 |
| FEAT-OPS-024 System Limits (Cấu hình giới hạn hệ thống) | AC-OPS-027 | 1 |
| FEAT-OPS-025 Disaster Recovery Plan & Recovery Time Tracking (Kế hoạch phục hồi sau sự cố và theo dõi thời gian phục hồi) | AC-OPS-028 | 1 |
| FEAT-OPS-026 Notification Channels & Delivery (Kênh gửi, giao và gửi lại thông báo) | AC-OPS-029 | 1 |
| FEAT-OPS-027 Event-driven Notification Dispatch (Phát thông báo theo domain event) | AC-OPS-030 | 1 |
| FEAT-OPS-028 Notification Template Management (Quản lý mẫu thông báo) | AC-OPS-031 | 1 |
| FEAT-OPS-029 Notification Inbox (Hộp thông báo và đánh dấu đã đọc) | AC-OPS-032 | 1 |

### MOD-15 GSO — Global Seat Optimization

Định nghĩa: [acceptance-criteria.md](../06-modules/15-global-seat-optimization/acceptance-criteria.md) · Feature: [features.md](../06-modules/15-global-seat-optimization/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-GSO-001 Gom yêu cầu phân bổ | AC-GSO-001..006, 034, 035, 048 | 9 |
| FEAT-GSO-002 Tạo danh sách phương án | AC-GSO-007, 008, 039 | 3 |
| FEAT-GSO-003 Tối ưu nhiều nhóm khách hàng | AC-GSO-009, 010, 033, 036, 039 | 5 |
| FEAT-GSO-004 Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | AC-GSO-011, 012, 036, 037 | 4 |
| FEAT-GSO-005 Tối ưu doanh thu theo chính sách | AC-GSO-013, 047 | 2 |
| FEAT-GSO-006 Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | AC-GSO-014, 015, 037 | 3 |
| FEAT-GSO-007 Hạn chế ghế lẻ | AC-GSO-016, 038 | 2 |
| FEAT-GSO-008 Đảm bảo ngân sách | AC-GSO-017, 018 | 2 |
| FEAT-GSO-009 Kiểm soát tính công bằng | AC-GSO-019, 020 | 2 |
| FEAT-GSO-010 So sánh chiến lược phân bổ | AC-GSO-021..023, 036, 046 | 5 |
| FEAT-GSO-011 Timeout và Fallback | AC-GSO-024..026 | 3 |
| FEAT-GSO-012 Commit kết quả (hold ALLOCATION) | AC-GSO-027..029, 034, 039, 048 | 6 |
| FEAT-GSO-013 Khách xem/xác nhận kết quả phân bổ | AC-GSO-030..032 | 3 |
| FEAT-GSO-014 Phân tích kho ghế trống và cấu trúc dãy | AC-GSO-040 | 1 |
| FEAT-GSO-015 Phân tích nhu cầu theo nhóm | AC-GSO-041 | 1 |
| FEAT-GSO-016 Cân bằng lấp đầy giữa các khu vực | AC-GSO-042 | 1 |
| FEAT-GSO-017 Hồ sơ trọng số mục tiêu | AC-GSO-043 | 1 |
| FEAT-GSO-018 Chạy thử trước khi áp dụng | AC-GSO-044 | 1 |
| FEAT-GSO-019 Đánh giá kết quả tối ưu | AC-GSO-045 | 1 |

### MOD-16 FAE — Fair Access Engine

Định nghĩa: [acceptance-criteria.md](../06-modules/16-fair-access-engine/acceptance-criteria.md) · Feature: [features.md](../06-modules/16-fair-access-engine/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-FAE-001 FIFO | AC-FAE-001, 002 | 2 |
| FEAT-FAE-002 Lottery | AC-FAE-003..005 | 3 |
| FEAT-FAE-003 Weighted Lottery | AC-FAE-006, 007 | 2 |
| FEAT-FAE-004 Time Window | AC-FAE-008, 009, 047 | 3 |
| FEAT-FAE-005 Priority Queue | AC-FAE-010, 011 | 2 |
| FEAT-FAE-006 Quota Allocation | AC-FAE-012, 013, 031 | 3 |
| FEAT-FAE-007 Hybrid Queue | AC-FAE-014, 015 | 2 |
| FEAT-FAE-008 Cấu hình chính sách | AC-FAE-016..018, 048 | 4 |
| FEAT-FAE-009 Mô phỏng chính sách | AC-FAE-019, 020 | 2 |
| FEAT-FAE-010 Đánh giá tính công bằng | AC-FAE-021, 022, 045, 046 | 4 |
| FEAT-FAE-011 Kiểm toán kết quả | AC-FAE-005, 023..025 | 4 |
| FEAT-FAE-012 Giới hạn mua theo tài khoản, sự kiện và nhiều đơn | AC-FAE-026..028 | 3 |
| FEAT-FAE-013 Giới hạn lượt giữ ghế và phiên mua đồng thời | AC-FAE-029, 030 | 2 |
| FEAT-FAE-014 Quyền mua thành viên và nhóm khách | AC-FAE-031, 032 | 2 |
| FEAT-FAE-015 Phát hiện hành vi lạm dụng | AC-FAE-033..035, 037 | 4 |
| FEAT-FAE-016 Chấm điểm rủi ro | AC-FAE-036, 037 | 2 |
| FEAT-FAE-017 Xác minh bổ sung và tạm hạn chế | AC-FAE-038, 039 | 2 |
| FEAT-FAE-018 Khiếu nại và xem xét lại | AC-FAE-040, 041 | 2 |
| FEAT-FAE-019 Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | AC-FAE-042, 043 | 2 |
| FEAT-FAE-020 So sánh hiệu quả chính sách công bằng | AC-FAE-044 | 1 |

### MOD-17 FRG — Predictive Seat Fragmentation

Định nghĩa: [acceptance-criteria.md](../06-modules/17-predictive-seat-fragmentation/acceptance-criteria.md) · Feature: [features.md](../06-modules/17-predictive-seat-fragmentation/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-FRG-001 Phát hiện cụm ghế trống | AC-FRG-001..003, 022..024, 031 | 7 |
| FEAT-FRG-002 Phát hiện ghế lẻ | AC-FRG-004..006, 022, 025 | 5 |
| FEAT-FRG-003 Phân tích quy mô nhóm khách hàng | AC-FRG-007, 008, 026 | 3 |
| FEAT-FRG-004 Dự báo khả năng bán ghế | AC-FRG-009, 010 | 2 |
| FEAT-FRG-005 Dự báo doanh thu bị mất | AC-FRG-011, 012 | 2 |
| FEAT-FRG-006 Đánh giá ảnh hưởng của từng lượt đặt | AC-FRG-013..015, 027, 028 | 5 |
| FEAT-FRG-007 Heatmap rủi ro | AC-FRG-016, 017, 029 | 3 |
| FEAT-FRG-008 Đề xuất phương án tối ưu | AC-FRG-018, 019 | 2 |
| FEAT-FRG-009 Năng lực phục vụ nhóm 2–6 người | AC-FRG-025, 030, 031 | 3 |
| FEAT-FRG-010 Cảnh báo khu vực có nguy cơ phân mảnh cao | AC-FRG-032, 033 | 2 |
| FEAT-FRG-011 Đề xuất vị trí thay thế | AC-FRG-028, 034, 035 | 3 |
| FEAT-FRG-012 So sánh hiệu quả trước và sau tối ưu | AC-FRG-036, 037 | 2 |

### MOD-18 REC — Explainable Seat Recommendation

Định nghĩa: [acceptance-criteria.md](../06-modules/18-explainable-recommendation/acceptance-criteria.md) · Feature: [features.md](../06-modules/18-explainable-recommendation/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-REC-001 Thiết lập sở thích | AC-REC-001, 002, 024 | 3 |
| FEAT-REC-002 Thiết lập trọng số | AC-REC-003..005 | 3 |
| FEAT-REC-003 Xếp hạng ghế | AC-REC-006..008 | 3 |
| FEAT-REC-004 Top-K Recommendation | AC-REC-009..011, 021, 022, 024 | 6 |
| FEAT-REC-005 Phân tích điểm số | AC-REC-012, 013, 023, 038 | 4 |
| FEAT-REC-006 Giải thích kết quả | AC-REC-014, 015, 025..028 | 6 |
| FEAT-REC-007 So sánh phương án | AC-REC-016, 017, 031 | 3 |
| FEAT-REC-008 Tính toán lại theo thời gian thực | AC-REC-018..020 | 3 |
| FEAT-REC-009 Giải thích khi không tìm được ghế phù hợp | AC-REC-029, 030 | 2 |
| FEAT-REC-010 Điều chỉnh ưu tiên và tính lại kết quả | AC-REC-032, 033 | 2 |
| FEAT-REC-011 Phân tích What-if | AC-REC-034..037 | 4 |

### MOD-19 TWN — Event Digital Twin

Định nghĩa: [acceptance-criteria.md](../06-modules/19-event-digital-twin/acceptance-criteria.md) · Feature: [features.md](../06-modules/19-event-digital-twin/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-TWN-001 Tạo kịch bản mô phỏng | AC-TWN-001, 002, 023, 027, 028 | 5 |
| FEAT-TWN-002 Cấu hình hành vi người dùng | AC-TWN-003, 004, 031 | 3 |
| FEAT-TWN-003 Mô phỏng bán vé | AC-TWN-005, 006, 024, 025 | 4 |
| FEAT-TWN-004 Mô phỏng hàng đợi | AC-TWN-007, 032 | 2 |
| FEAT-TWN-005 Mô phỏng doanh thu | AC-TWN-008 | 1 |
| FEAT-TWN-006 Mô phỏng thay đổi giá | AC-TWN-009 | 1 |
| FEAT-TWN-007 Mô phỏng sự cố | AC-TWN-010..012, 023, 036 | 5 |
| FEAT-TWN-008 Mô phỏng thay đổi sơ đồ | AC-TWN-013 | 1 |
| FEAT-TWN-009 Điều chỉnh tốc độ mô phỏng | AC-TWN-014 | 1 |
| FEAT-TWN-010 Pause/Resume | AC-TWN-015, 016, 026 | 3 |
| FEAT-TWN-011 Random Seed | AC-TWN-017, 018 | 2 |
| FEAT-TWN-012 So sánh kịch bản | AC-TWN-019, 020, 045 | 3 |
| FEAT-TWN-013 What-if Analysis | AC-TWN-021 | 1 |
| FEAT-TWN-014 Xuất báo cáo | AC-TWN-022, 046 | 2 |
| FEAT-TWN-015 Tập khách hàng giả lập | AC-TWN-029, 030 | 2 |
| FEAT-TWN-016 Mô phỏng thay đổi sức chứa (tăng/giảm) | AC-TWN-033, 034 | 2 |
| FEAT-TWN-017 Mô phỏng chiến lược tối ưu ghế | AC-TWN-035 | 1 |
| FEAT-TWN-018 Đánh giá chi phí – lợi ích và tác động khách hàng | AC-TWN-037 | 1 |
| FEAT-TWN-019 Dự báo rủi ro (chạy lặp nhiều seed) | AC-TWN-038 | 1 |
| FEAT-TWN-020 Đề xuất cấu hình phù hợp | AC-TWN-039 | 1 |
| FEAT-TWN-021 Lịch sử mô phỏng | AC-TWN-040 | 1 |
| FEAT-TWN-022 Chuyển cấu hình được phê duyệt sang sự kiện thật | AC-TWN-041..044 | 4 |

### MOD-20 TTM — Transaction Time Machine

Định nghĩa: [acceptance-criteria.md](../06-modules/20-transaction-time-machine/acceptance-criteria.md) · Feature: [features.md](../06-modules/20-transaction-time-machine/features.md)

| Feature | AC | Số AC |
|---|---|---|
| FEAT-TTM-001 Event Timeline | AC-TTM-001, 002, 027 | 3 |
| FEAT-TTM-002 Transaction Search | AC-TTM-003, 004, 027 | 3 |
| FEAT-TTM-003 State Snapshot | AC-TTM-005 | 1 |
| FEAT-TTM-004 State Reconstruction | AC-TTM-006, 007, 042 | 3 |
| FEAT-TTM-005 State Comparison | AC-TTM-008, 033 | 2 |
| FEAT-TTM-006 Event Replay | AC-TTM-009..011 | 3 |
| FEAT-TTM-007 Root Cause Analysis | AC-TTM-012, 038 | 2 |
| FEAT-TTM-008 Distributed Tracing | AC-TTM-013 | 1 |
| FEAT-TTM-009 Mô phỏng phương án thay thế | AC-TTM-014 | 1 |
| FEAT-TTM-010 Compensating Transaction | AC-TTM-015..019, 024, 039 | 7 |
| FEAT-TTM-011 Recovery History | AC-TTM-020 | 1 |
| FEAT-TTM-012 Audit Trail | AC-TTM-021..023, 040, 041 | 5 |
| FEAT-TTM-013 Danh mục lịch sử giao dịch | AC-TTM-025, 026 | 2 |
| FEAT-TTM-014 Ngữ cảnh tại thời điểm | AC-TTM-028..030 | 3 |
| FEAT-TTM-015 Đối chiếu dữ liệu xuyên module | AC-TTM-031, 032 | 2 |
| FEAT-TTM-016 Mô phỏng lại giao dịch cô lập | AC-TTM-034, 035 | 2 |
| FEAT-TTM-017 Phát hiện bước lỗi | AC-TTM-036 | 1 |
| FEAT-TTM-018 Xác định phạm vi ảnh hưởng | AC-TTM-037 | 1 |
| FEAT-TTM-019 Hồ sơ điều tra & báo cáo điều tra | AC-TTM-038, 043 | 2 |

## 4. Liên kết

[Acceptance Testing](../14-testing/acceptance-testing.md) · [User Story Catalog](user-story-catalog.md) · [Requirements Traceability](requirements-traceability.md) · [Definition of Done](../17-planning/definition-of-done.md)

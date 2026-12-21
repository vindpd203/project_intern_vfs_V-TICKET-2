# Requirements Traceability Matrix (RTM) — V-TICKET 2.0

> Ma trận truy xuất yêu cầu **BRQ → FEAT/FR → US → AC → TC → API → SCR** cho toàn bộ 466 feature của 20 module (đánh số module theo [đặc tả v2](product-specification-v2.md), nhóm A–G), kèm truy xuất **mục đặc tả v2 → FEAT**, **WF01–WF30 → WF-GEN → module** và **NFR / SEC → module → tài liệu kiểm thử**.
> Đã có khung Express, PostgreSQL và 15 route Identity. Phạm vi còn lại theo [tiến độ](../../../PROGRESS.md).
> Sinh bằng script (20/12/2026) từ tham chiếu **thực tế** trong `06-modules/*/{features, use-cases, user-stories, acceptance-criteria, api-specification, ui-ux, test-cases}.md`, bảng "Ánh xạ đặc tả v2" của từng `features.md`, `07-workflows/README.md` + `wfNN-*.md`, [business-requirements.md](../03-business-analysis/business-requirements.md) và [non-functional-requirements.md](non-functional-requirements.md). Chỉ trích dẫn mã đã được định nghĩa (đã kiểm bằng script); ô không tìm thấy liên kết ghi "—" và được liệt kê ở §7. Mọi con số trong file là **đếm từ tài liệu**, không phải kết quả kiểm thử.

## 1. Phương pháp truy xuất

| Cột | Nguồn dữ liệu |
|---|---|
| BRQ | `BRQ-NNN` định nghĩa tại [business-requirements.md](../03-business-analysis/business-requirements.md); tài liệu module không ghi mã BRQ nên BRQ gắn với feature **ở cấp module** theo cột *Module* của BRQ (§3). Mỗi mục module ở §4 liệt kê BRQ liên quan |
| Feature | Heading/dòng `FEAT-<CODE>-NNN` trong `features.md`; cột Phase lấy từ cột Priority/Phase của feature |
| FR | `FR-<CODE>-NNN` cùng số với feature — định nghĩa tại [functional-requirements.md](functional-requirements.md) |
| UC | UC tham chiếu trong mục feature ∪ UC có dòng/mục tham chiếu feature (hoặc FR cùng số) ∪ UC ghi trên AC/US của feature |
| US | US tham chiếu trong mục feature ∪ US có dòng tham chiếu feature (hoặc FR cùng số) |
| AC | AC tham chiếu trong mục feature ∪ AC có dòng tham chiếu feature (hoặc FR cùng số) |
| TC | TC tham chiếu feature/FR ∪ TC tham chiếu AC hoặc US của feature ∪ TC ghi trên dòng AC của feature. TC chỉ tham chiếu BR/EC **không** được gán vào feature (tránh gán thừa) — thống kê ở §7.3 |
| API | Trường *API dự kiến*/cột API của feature ∪ API có đặc tả tham chiếu feature |
| SCR | Trường *Màn hình*/cột SCR của feature ∪ SCR có đặc tả tham chiếu feature |
| Role, Rule | Không lặp lại ở ma trận: role/permission xem `roles-permissions.md` của module và [permission-matrix.md](../05-roles-permissions/permission-matrix.md); BR/INV xem mục feature trong `features.md` |
| Deprecated | Mã có nhãn `Deprecated (ADR-014)` trong file định nghĩa được giữ trong ma trận, gắn nhãn **Deprecated (ADR-014)**, và **không** tính vào độ phủ (§2) |

Danh sách mã nén theo quy ước tài liệu: `TC-BKG-001..003, 009` = TC-BKG-001, TC-BKG-002, TC-BKG-003, TC-BKG-009; nhiều nhóm mã cách nhau bằng `;`. Ô có hơn 14 TC được thay bằng số lượng theo module.

## 2. Thống kê độ phủ

Tính trên feature **hiệu lực** (không Deprecated). "Có X" = số feature có ít nhất một mã X liên kết.

| Nhóm | Module | Feature hiệu lực | Deprecated | Có UC | Có US | Có AC | Có TC | Có API | Có SCR | TC gắn feature / tổng TC module | WF-GEN tham gia |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | MOD-01 ACC — Account & Identity Management | 29 | 0 | 29 | 29 | 29 | 29 | 29 | 29 | 84/105 | 10 |
| A | MOD-02 EVT — Event Management | 35 | 0 | 35 | 35 | 35 | 35 | 35 | 35 | 98/123 | 13 |
| A | MOD-03 MAP — Seat Map Engine | 39 | 0 | 39 | 39 | 39 | 39 | 38 | 39 | 87/96 | 6 |
| B | MOD-04 BKG — Real-time Booking Engine | 29 | 0 | 29 | 29 | 29 | 29 | 29 | 27 | 107/107 | 11 |
| B | MOD-05 WRM — Virtual Waiting Room | 18 | 0 | 18 | 18 | 18 | 18 | 17 | 18 | 75/77 | 6 |
| B | MOD-06 SSA — Smart Seat Allocation | 18 | 0 | 18 | 18 | 18 | 18 | 18 | 18 | 85/100 | 2 |
| C | MOD-07 PRC — Dynamic Pricing Engine | 25 | 1 | 25 | 25 | 25 | 25 | 25 | 25 | 81/88 | 10 |
| C | MOD-08 PAY — Wallet & Payment | 25 | 0 | 25 | 25 | 25 | 25 | 25 | 25 | 102/120 | 13 |
| D | MOD-09 TKT — Ticket Issuance & Check-in | 27 | 0 | 26 | 27 | 27 | 27 | 27 | 27 | 89/104 | 10 |
| D | MOD-10 RSL — Ticket Resale Marketplace | 18 | 0 | 16 | 18 | 18 | 18 | 16 | 18 | 72/75 | 3 |
| E | MOD-11 AIM — AI & Machine Learning | 26 | 0 | 26 | 26 | 26 | 26 | 26 | 26 | 90/91 | 5 |
| E | MOD-12 RCV — Adaptive Recovery Engine | 28 | 0 | 28 | 28 | 28 | 28 | 28 | 28 | 88/99 | 7 |
| F | MOD-13 LAB — Simulation & Performance Laboratory | 16 | 0 | 16 | 16 | 16 | 16 | 16 | 16 | 70/70 | 1 |
| F | MOD-14 OPS — Infrastructure & DevOps | 29 | 0 | 22 | 28 | 29 | 29 | 15 | 16 | 77/80 | 15 |
| G | MOD-15 GSO — Global Seat Optimization | 19 | 0 | 19 | 19 | 19 | 19 | 19 | 19 | 85/85 | 4 |
| G | MOD-16 FAE — Fair Access Engine | 20 | 0 | 20 | 20 | 20 | 20 | 20 | 20 | 71/86 | 4 |
| G | MOD-17 FRG — Predictive Seat Fragmentation | 12 | 0 | 12 | 12 | 12 | 12 | 12 | 12 | 50/73 | 4 |
| G | MOD-18 REC — Explainable Seat Recommendation | 11 | 0 | 11 | 11 | 11 | 11 | 11 | 11 | 54/72 | 1 |
| G | MOD-19 TWN — Event Digital Twin | 22 | 0 | 22 | 22 | 22 | 22 | 22 | 22 | 93/93 | 1 |
| G | MOD-20 TTM — Transaction Time Machine | 19 | 0 | 19 | 19 | 19 | 19 | 19 | 19 | 93/94 | 4 |
| | **Tổng** | **465** | **1** | **455** | **464** | **465** | **465** | **447** | **450** | **1651/1838** | |

## 3. BRQ → module → FR

BRQ chỉ được **tham chiếu** (định nghĩa ở [business-requirements.md](../03-business-analysis/business-requirements.md)). Cột *FR hiệu lực* là tổng FR không Deprecated của các module được BRQ nêu; truy vết đến từng FR xem §4 của module.

| BRQ | Yêu cầu nghiệp vụ (tóm tắt) | Module | Phase module | FR hiệu lực |
|---|---|---|---|---|
| BRQ-001 | Ban tổ chức tạo sự kiện, suất diễn, hạng vé, đợt mở bán và gửi duyệt; Admin duyệt trước khi công bố | MOD-01 ACC, MOD-02 EVT | 1 | 64 |
| BRQ-002 | Quản lý địa điểm dựng sơ đồ ghế (khu, hàng, ghế, lối đi, sân khấu) và công bố phiên bản bất biến cho suất diễn | MOD-03 MAP | 1 | 39 |
| BRQ-003 | Khách xem sơ đồ ghế trực quan, thấy trạng thái ghế gần thời gian thực và tự chọn ghế | MOD-03 MAP, MOD-04 BKG | 1, 2 | 68 |
| BRQ-004 | Hệ thống không bao giờ bán trùng ghế, kể cả khi hàng nghìn người cùng chọn một ghế | MOD-04 BKG | 2 | 29 |
| BRQ-005 | Ghế được giữ tạm thời có thời hạn (mặc định 5 phút) để khách thanh toán; hết hạn tự trả ghế về bán | MOD-04 BKG | 2 | 29 |
| BRQ-006 | Mỗi đơn tối đa 6 vé (mặc định, cấu hình theo sự kiện), chỉ một suất diễn/đơn | MOD-04 BKG | 2 | 29 |
| BRQ-007 | Thanh toán (mô phỏng) an toàn, không trừ tiền hai lần khi khách bấm lại hoặc mạng chập chờn | MOD-08 PAY | 2 | 25 |
| BRQ-008 | Phát hành vé điện tử có mã QR ngay sau thanh toán; khách xem vé trong tài khoản | MOD-09 TKT | 2 | 27 |
| BRQ-009 | Nhân viên soát vé xác minh vé tại cổng được phân công, mỗi vé chỉ vào cửa một lần | MOD-09 TKT | 2 | 27 |
| BRQ-010 | Khách yêu cầu hoàn vé theo chính sách sự kiện; hoàn tiền vượt ngưỡng cần Kế toán duyệt | MOD-04 BKG, MOD-08 PAY, MOD-09 TKT | 2 | 81 |
| BRQ-011 | Khi hủy sự kiện/suất diễn, hoàn tiền hàng loạt cho toàn bộ đơn liên quan (mục tiêu nghiên cứu 10.000 giao… | MOD-02 EVT, MOD-08 PAY | 1, 2 | 60 |
| BRQ-012 | Giờ mở bán, khách vào phòng chờ ảo, được biết vị trí và thời gian chờ ước tính thay vì gặp lỗi | MOD-05 WRM | 2 | 18 |
| BRQ-013 | Phân phối vé công bằng cho sự kiện "hot": rút thăm, hạn mức theo nhóm khách, hạn chế bot/đầu cơ | MOD-05 WRM, MOD-16 FAE | 2, 4 | 38 |
| BRQ-014 | Nhóm khách (2–6 người) được gợi ý các ghế liền nhau tốt nhất theo ngân sách, hạng vé, tầm nhìn | MOD-03 MAP, MOD-06 SSA | 1, 3 | 57 |
| BRQ-015 | Ban tổ chức phân bổ ghế cho nhiều nhóm cùng lúc (đặt đoàn, đợt phân bổ) nhằm giảm ghế lẻ, tăng lấp đầy | MOD-15 GSO | 3 | 19 |
| BRQ-016 | Khách cần hỗ trợ tiếp cận (xe lăn, người đi kèm) tìm được ghế phù hợp và giữ được người đi kèm cạnh bên | MOD-03 MAP, MOD-06 SSA | 1, 3 | 57 |
| BRQ-017 | Gợi ý ghế có giải thích vì sao ghế được đề xuất (khoảng cách, góc nhìn, giá) | MOD-18 REC | 3 | 11 |
| BRQ-018 | Dự báo khả năng phân mảnh ghế để BTC điều chỉnh sơ đồ giá/mở bán trước | MOD-11 AIM, MOD-17 FRG | 3, 5 | 38 |
| BRQ-019 | Giá động và khuyến mãi (voucher, đợt giá) với lịch sử giá minh bạch, khóa giá trong thời gian giữ ghế | MOD-07 PRC | 4 | 25 |
| BRQ-020 | BTC/Analyst mô phỏng hành vi mua vé (khách lẻ, nhóm, VIP, bỏ hàng đợi, bỏ giỏ, thanh toán lỗi) và chính sách… | MOD-19 TWN | 5 | 22 |
| BRQ-021 | Mô phỏng sự cố vận hành (DB quá tải, worker dừng, mất WebSocket, đóng khu vực ghế) và chạy thử (dry-run)… | MOD-12 RCV, MOD-13 LAB, MOD-19 TWN | 4, 5 | 66 |
| BRQ-022 | Có phòng thí nghiệm hiệu năng để benchmark tái lập được và báo cáo trung thực (ghi rõ cấu hình máy) | MOD-13 LAB, MOD-14 OPS | 1, 5 | 45 |
| BRQ-023 | Khi phải đóng một khu vực ghế sát giờ diễn, hệ thống xác định khách bị ảnh hưởng, đề xuất ghế thay thế giữ… | MOD-12 RCV, MOD-15 GSO, MOD-19 TWN | 3, 4, 5 | 69 |
| BRQ-024 | Khách bị ảnh hưởng nhận đề nghị, chấp nhận/từ chối trong thời hạn; hết hạn áp dụng hành động mặc định đã… | MOD-08 PAY, MOD-09 TKT, MOD-12 RCV | 2, 4 | 80 |
| BRQ-025 | Truy vết, tái hiện và bù trừ giao dịch dở dang (ví dụ đã trừ tiền nhưng chưa có vé) | MOD-08 PAY, MOD-20 TTM | 2, 5 | 44 |
| BRQ-026 | Bán lại vé chính thức giữa khách với trần giá, vé cũ bị vô hiệu và phát hành vé mới cho người mua | MOD-08 PAY, MOD-09 TKT, MOD-10 RSL | 2, 4 | 70 |
| BRQ-027 | Phân quyền theo role và phạm vi (tổ chức, địa điểm, suất diễn), tách nhiệm vụ người tạo – người duyệt – người… | MOD-01 ACC | 1 | 29 |
| BRQ-028 | Mọi hành động nhạy cảm (duyệt, hoàn tiền, khóa ghế, thực thi phục hồi, đổi quyền) được ghi nhật ký kiểm toán… | Mọi module (20) | 1, 2, 3, 4, 5 | 465 |
| BRQ-029 | Kế toán đối soát thanh toán – hoàn tiền – sổ cái theo sự kiện/kỳ | MOD-08 PAY | 2 | 25 |
| BRQ-030 | Bảo vệ dữ liệu cá nhân: tối thiểu hóa, che PII với role không cần thiết, dữ liệu phân tích ẩn danh | Mọi module (20) | 1, 2, 3, 4, 5 | 465 |
| BRQ-031 | Trung tâm vận hành giám sát mở bán theo thời gian thực (hàng đợi, tốc độ giữ ghế, lỗi, sự cố) | MOD-04 BKG, MOD-05 WRM, MOD-12 RCV, MOD-14 OPS | 1, 2, 4 | 104 |
| BRQ-032 | Học máy hỗ trợ dự báo nhu cầu/hành vi, mô hình được kiểm duyệt trước khi dùng | MOD-11 AIM | 5 | 26 |

Module không được BRQ nào nêu tên: không có. BRQ ở cấp nghiệp vụ (32 mã) không liệt kê từng chức năng; chức năng mới của đặc tả v2 được truy vết trực tiếp qua mục đặc tả ở §5.

## 4. Ma trận FEAT/FR → US → AC → TC → API → SCR

### Nhóm A — Quản lý nền tảng và sự kiện

#### MOD-01 ACC — Account & Identity Management

[features](../06-modules/01-account-identity/features.md) · [use-cases](../06-modules/01-account-identity/use-cases.md) · [user-stories](../06-modules/01-account-identity/user-stories.md) · [acceptance-criteria](../06-modules/01-account-identity/acceptance-criteria.md) · [test-cases](../06-modules/01-account-identity/test-cases.md) · [api-specification](../06-modules/01-account-identity/api-specification.md) · [ui-ux](../06-modules/01-account-identity/ui-ux.md)

BRQ: BRQ-001, 027, 028, 030 · Phase module: 1 · WF-GEN: WF-GEN-001..007, 018..020

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-ACC-001 Đăng ký | Phase 1 | FR-ACC-001 | UC-ACC-001 | US-ACC-001 | AC-ACC-001, 002 | TC-ACC-001, 004, 053 | API-ACC-001 | SCR-ACC-001 |
| FEAT-ACC-002 Đăng nhập | Phase 1 | FR-ACC-002 | UC-ACC-002, 015 | US-ACC-002, 020 | AC-ACC-003, 004, 029 | TC-ACC-007..009, 064, 065 | API-ACC-004, 005 | SCR-ACC-002 |
| FEAT-ACC-003 Đăng xuất | Phase 1 | FR-ACC-003 | UC-ACC-003 | US-ACC-003, 023 | AC-ACC-005, 030 | TC-ACC-013, 066 | API-ACC-007, 049 | SCR-ACC-008 |
| FEAT-ACC-004 Xác thực email | Phase 1 | FR-ACC-004 | UC-ACC-001 | US-ACC-004 | AC-ACC-006, 007 | TC-ACC-011, 015..018 | API-ACC-002, 003 | SCR-ACC-003 |
| FEAT-ACC-005 Quên mật khẩu | Phase 1 | FR-ACC-005 | UC-ACC-004 | US-ACC-005 | AC-ACC-008 | TC-ACC-019 | API-ACC-008 | SCR-ACC-004 |
| FEAT-ACC-006 Đặt lại mật khẩu | Phase 1 | FR-ACC-006 | UC-ACC-004 | US-ACC-006 | AC-ACC-009, 010 | TC-ACC-020..022 | API-ACC-009, 010 | SCR-ACC-005, 007 |
| FEAT-ACC-007 Refresh Token | Phase 1 | FR-ACC-007 | UC-ACC-005 | US-ACC-007 | AC-ACC-011, 012 | TC-ACC-023..025 | API-ACC-006 | SCR-ACC-002 |
| FEAT-ACC-008 Xác thực hai lớp (TOTP) | Phase 1 | FR-ACC-008 | UC-ACC-002, 006 | US-ACC-008; US-OPS-017 | AC-ACC-013, 014 | TC-ACC-028..031 | API-ACC-005, 013..015 | SCR-ACC-002, 007 |
| FEAT-ACC-009 Quản lý phiên đăng nhập | Phase 1 | FR-ACC-009 | UC-ACC-007 | US-ACC-009, 031 | AC-ACC-015, 031 | TC-ACC-032, 033, 067, 068 | API-ACC-016..018 | SCR-ACC-008 |
| FEAT-ACC-010 Quản lý thiết bị | Phase 1 | FR-ACC-010 | UC-ACC-007 | US-ACC-010 | AC-ACC-016 | TC-ACC-034 | API-ACC-019..021 | SCR-ACC-008 |
| FEAT-ACC-011 Quản lý hồ sơ | Phase 1 | FR-ACC-011 | UC-ACC-008, 017 | US-ACC-011, 024 | AC-ACC-017, 018, 032 | TC-ACC-035..037, 069 | API-ACC-011, 012, 050, 051 | SCR-ACC-006 |
| FEAT-ACC-012 Quản lý tổ chức | Phase 1 | FR-ACC-012 | UC-ACC-009, 023 | US-ACC-012, 017, 042 | AC-ACC-019, 020, 033 | TC-ACC-038..040, 070, 071 | API-ACC-022..026 | SCR-ACC-010, 011, 016 |
| FEAT-ACC-013 Quản lý thành viên | Phase 1 | FR-ACC-013 | UC-ACC-010 | US-ACC-013, 033 | AC-ACC-021, 022, 034 | TC-ACC-042, 044, 045, 072 | API-ACC-027..030, 066 | SCR-ACC-012, 013 |
| FEAT-ACC-014 Phân quyền | Phase 1 | FR-ACC-014 | UC-ACC-011, 012 | US-ACC-014, 018, 034 | AC-ACC-023..025, 035 | TC-ACC-046..049, 055, 073 | API-ACC-031..035, 042, 043 | SCR-ACC-012, 017 |
| FEAT-ACC-015 Khóa và mở khóa tài khoản | Phase 1 | FR-ACC-015 | UC-ACC-013 | US-ACC-015, 038 | AC-ACC-026, 027, 036 | TC-ACC-050, 051, 074 | API-ACC-036..039 | SCR-ACC-014, 015 |
| FEAT-ACC-016 Lịch sử hoạt động | Phase 1 | FR-ACC-016 | UC-ACC-014 | US-ACC-016, 019, 043 | AC-ACC-028, 037 | TC-ACC-052, 075 | API-ACC-040, 041 | SCR-ACC-009, 015 |
| FEAT-ACC-017 Đăng nhập Google | Phase 1 | FR-ACC-017 | UC-ACC-016 | US-ACC-021 | AC-ACC-038, 039 | TC-ACC-076..078 | API-ACC-046..048 | SCR-ACC-002, 022 |
| FEAT-ACC-018 Xác thực OTP | Phase 1 | FR-ACC-018 | UC-ACC-015, 017 | US-ACC-020, 022 | AC-ACC-040, 041 | TC-ACC-079..082 | API-ACC-044, 045 | SCR-ACC-002, 006, 020 |
| FEAT-ACC-019 Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | FR-ACC-019 | UC-ACC-017 | US-ACC-025 | AC-ACC-042 | TC-ACC-083 | API-ACC-052, 053 | SCR-ACC-018 |
| FEAT-ACC-020 Tùy chọn thông báo | Phase 1 | FR-ACC-020 | UC-ACC-017 | US-ACC-026 | AC-ACC-043 | TC-ACC-084 | API-ACC-054, 055 | SCR-ACC-019 |
| FEAT-ACC-021 Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL… | FR-ACC-021 | UC-ACC-018 | US-ACC-027, 028 | AC-ACC-044, 045 | TC-ACC-085..087 | API-ACC-056..058 | SCR-ACC-020, 021 |
| FEAT-ACC-022 Lịch sử đăng nhập | Phase 1 | FR-ACC-022 | UC-ACC-019 | US-ACC-029 | AC-ACC-046 | TC-ACC-088 | API-ACC-059, 060 | SCR-ACC-008, 015 |
| FEAT-ACC-023 Cảnh báo đăng nhập bất thường | Phase 1 | FR-ACC-023 | UC-ACC-019 | US-ACC-030 | AC-ACC-047 | TC-ACC-089, 090 | API-ACC-004, 045, 061 | SCR-ACC-002, 008 |
| FEAT-ACC-024 Chuyển quyền quản lý tổ chức | Phase 1 | FR-ACC-024 | UC-ACC-020 | US-ACC-032 | AC-ACC-048 | TC-ACC-091, 092 | API-ACC-063..065 | SCR-ACC-011, 023 |
| FEAT-ACC-025 Quản lý role & permission | Phase 1 | FR-ACC-025 | UC-ACC-021 | US-ACC-035 | AC-ACC-049 | TC-ACC-093 | API-ACC-062, 067..069 | SCR-ACC-017, 024 |
| FEAT-ACC-026 Lịch sử thay đổi quyền | Phase 1 | FR-ACC-026 | UC-ACC-021 | US-ACC-036 | AC-ACC-050 | TC-ACC-094 | API-ACC-070 | SCR-ACC-012, 025 |
| FEAT-ACC-027 Quản lý tài khoản vi phạm | Phase 1 (nguồn tự động từ MOD-16/MOD-11… | FR-ACC-027 | UC-ACC-022 | US-ACC-037 | AC-ACC-051 | TC-ACC-095, 096 | API-ACC-071..073 | SCR-ACC-015, 026 |
| FEAT-ACC-028 Engine phê duyệt chung (Approval Workflow) | Phase 1 | FR-ACC-028 | UC-ACC-023 | US-ACC-039, 042 | AC-ACC-052, 053, 056 | TC-ACC-097, 099, 102..104 | API-ACC-074, 079, 080 | SCR-ACC-031 |
| FEAT-ACC-029 Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | FR-ACC-029 | UC-ACC-023 | US-ACC-040, 041 | AC-ACC-054, 055 | TC-ACC-098, 100, 101 | API-ACC-075..078 | SCR-ACC-027..030 |

#### MOD-02 EVT — Event Management

[features](../06-modules/02-event-management/features.md) · [use-cases](../06-modules/02-event-management/use-cases.md) · [user-stories](../06-modules/02-event-management/user-stories.md) · [acceptance-criteria](../06-modules/02-event-management/acceptance-criteria.md) · [test-cases](../06-modules/02-event-management/test-cases.md) · [api-specification](../06-modules/02-event-management/api-specification.md) · [ui-ux](../06-modules/02-event-management/ui-ux.md)

BRQ: BRQ-001, 011, 028, 030 · Phase module: 1 · WF-GEN: WF-GEN-002..007, 012, 016..019, 023, 030

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-EVT-001 Tạo sự kiện | Phase 1 | FR-EVT-001 | UC-EVT-001 | US-EVT-001 | AC-EVT-001, 002 | TC-EVT-001..004 | API-EVT-001, 041 | SCR-EVT-003, 004 |
| FEAT-EVT-002 Chỉnh sửa sự kiện | Phase 1 | FR-EVT-002 | UC-EVT-004 | US-EVT-002 | AC-EVT-003, 004 | TC-EVT-005, 006, 008 | API-EVT-002, 003 | SCR-EVT-004 |
| FEAT-EVT-003 Sao chép sự kiện | Phase 1 | FR-EVT-003 | UC-EVT-005 | US-EVT-003 | AC-EVT-005 | TC-EVT-009 | API-EVT-004 | SCR-EVT-003 |
| FEAT-EVT-004 Quản lý địa điểm | Phase 1 | FR-EVT-004 | UC-EVT-006 | US-EVT-004 | AC-EVT-006, 007 | TC-EVT-011, 012 | API-EVT-016..019 | SCR-EVT-009 |
| FEAT-EVT-005 Quản lý suất diễn | Phase 1 | FR-EVT-005 | UC-EVT-001, 004, 017 | US-EVT-005, 042 | AC-EVT-008, 009, 043, 064 | TC-EVT-014..017, 092, 093, 123 | API-EVT-020..022, 069, 091 | SCR-EVT-005 |
| FEAT-EVT-006 Quản lý hạng vé | Phase 1 | FR-EVT-006 | UC-EVT-001, 019 | US-EVT-006, 047 | AC-EVT-010, 063 | TC-EVT-020, 021, 120 | API-EVT-028..031 | SCR-EVT-006 |
| FEAT-EVT-007 Quản lý số lượng vé | Phase 1 | FR-EVT-007 | UC-EVT-001 | US-EVT-007 | AC-EVT-011, 012 | TC-EVT-023..025 | API-EVT-031, 032 | SCR-EVT-006 |
| FEAT-EVT-008 Thiết lập chính sách bán vé | Phase 1 | FR-EVT-008 | UC-EVT-001, 019 | US-EVT-008, 046 | AC-EVT-013, 014, 049 | TC-EVT-026, 027, 103 | API-EVT-033, 035 | SCR-EVT-007 |
| FEAT-EVT-009 Thiết lập chính sách hoàn tiền | Phase 1 | FR-EVT-009 | UC-EVT-001 | US-EVT-009 | AC-EVT-015 | TC-EVT-028, 029 | API-EVT-034, 035 | SCR-EVT-002, 007 |
| FEAT-EVT-010 Quản lý các đợt mở bán | Phase 1 | FR-EVT-010 | UC-EVT-001, 003, 007, 010, 021, 022 | US-EVT-010, 018, 043 | AC-EVT-016, 017, 052, 058 | TC-EVT-030, 033, 035, 108, 115 | API-EVT-025..027, 036..038, 076, 077 | SCR-EVT-008, 014 |
| FEAT-EVT-011 Duyệt sự kiện | Phase 1 | FR-EVT-011 | UC-EVT-002 | US-EVT-011 | AC-EVT-018, 019, 061 | TC-EVT-036..039, 118 | API-EVT-002, 005..007 | SCR-EVT-004, 010, 011 |
| FEAT-EVT-012 Công khai sự kiện | Phase 1 | FR-EVT-012 | UC-EVT-003, 012, 013 | US-EVT-012, 020, 045 | AC-EVT-020, 021, 062 | TC-EVT-041..043, 119 | API-EVT-008, 014, 015 | SCR-EVT-001, 002, 004 |
| FEAT-EVT-013 Hoãn sự kiện | Phase 1 | FR-EVT-013 | UC-EVT-008 | US-EVT-013, 019 | AC-EVT-022, 023 | TC-EVT-044, 046 | API-EVT-009, 010, 023 | SCR-EVT-012 |
| FEAT-EVT-014 Hủy sự kiện | Phase 1 | FR-EVT-014 | UC-EVT-009 | US-EVT-014, 017 | AC-EVT-024..026, 060 | TC-EVT-048..052, 117 | API-EVT-011, 012, 024 | SCR-EVT-012, 015 |
| FEAT-EVT-015 Kết thúc và lưu trữ sự kiện | Phase 1 | FR-EVT-015 | UC-EVT-010 | US-EVT-015, 044 | AC-EVT-027, 028, 058, 059 | TC-EVT-054, 055, 115, 116 | API-EVT-013, 090 | SCR-EVT-012 |
| FEAT-EVT-016 Báo cáo sự kiện | Phase 1 | FR-EVT-016 | UC-EVT-011 | US-EVT-016 | AC-EVT-029, 030 | TC-EVT-057, 058, 070 | API-EVT-039, 040 | SCR-EVT-013, 014 |
| FEAT-EVT-017 Trang chủ và bộ sưu tập khám phá | Phase 1 | FR-EVT-017 | UC-EVT-013, 015 | US-EVT-021, 022 | AC-EVT-031, 032 | TC-EVT-071..074 | API-EVT-042, 043 | SCR-EVT-016, 019 |
| FEAT-EVT-018 Tìm kiếm, lọc và sắp xếp sự kiện | Phase 1 | FR-EVT-018 | UC-EVT-013 | US-EVT-023 | AC-EVT-033 | TC-EVT-075, 076 | API-EVT-014, 056 | SCR-EVT-001 |
| FEAT-EVT-019 Yêu thích sự kiện và theo dõi ban tổ chức | Phase 1 | FR-EVT-019 | UC-EVT-013 | US-EVT-024 | AC-EVT-034 | TC-EVT-077, 078 | API-EVT-044..049 | SCR-EVT-002, 017 |
| FEAT-EVT-020 Đăng ký nhận thông báo mở bán | Phase 1 | FR-EVT-020 | UC-EVT-013 | US-EVT-025 | AC-EVT-035 | TC-EVT-079, 080 | API-EVT-050..052 | SCR-EVT-002, 017 |
| FEAT-EVT-021 Media và nội dung mô tả sự kiện | Phase 1 | FR-EVT-021 | UC-EVT-014 | US-EVT-026 | AC-EVT-036 | TC-EVT-081, 082 | API-EVT-003, 053..055 | SCR-EVT-018 |
| FEAT-EVT-022 Quản lý danh mục sự kiện | Phase 1 | FR-EVT-022 | UC-EVT-015 | US-EVT-027 | AC-EVT-037 | TC-EVT-083 | API-EVT-056..058 | SCR-EVT-004, 019 |
| FEAT-EVT-023 Nghệ sĩ, diễn giả và nhà tài trợ | Phase 1 | FR-EVT-023 | UC-EVT-014 | US-EVT-028 | AC-EVT-038 | TC-EVT-084 | API-EVT-059, 060 | SCR-EVT-002, 018 |
| FEAT-EVT-024 Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | FR-EVT-024 | UC-EVT-014 | US-EVT-029 | AC-EVT-039 | TC-EVT-085, 086 | API-EVT-035, 061 | SCR-EVT-002, 007 |
| FEAT-EVT-025 Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | FR-EVT-025 | UC-EVT-016 | US-EVT-030 | AC-EVT-040 | TC-EVT-087, 088 | API-EVT-062..064 | SCR-EVT-020 |
| FEAT-EVT-026 Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | FR-EVT-026 | UC-EVT-016 | US-EVT-031 | AC-EVT-041, 042 | TC-EVT-089..091 | API-EVT-065..068 | SCR-EVT-005, 021 |
| FEAT-EVT-027 Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | FR-EVT-027 | UC-EVT-018 | US-EVT-032, 033 | AC-EVT-044 | TC-EVT-094, 095 | API-EVT-070, 071 | SCR-EVT-012, 022 |
| FEAT-EVT-028 Loại vé: miễn phí, nhóm, thành viên, Early Bird | Phase 1 | FR-EVT-028 | UC-EVT-019 | US-EVT-034 | AC-EVT-045, 046 | TC-EVT-096..098 | API-EVT-028, 029 | SCR-EVT-002, 006 |
| FEAT-EVT-029 Vé mời | Phase 1 (phát hành cần MOD-04/MOD-09… | FR-EVT-029 | UC-EVT-020 | US-EVT-035 | AC-EVT-047 | TC-EVT-099..101 | API-EVT-072..075 | SCR-EVT-023 |
| FEAT-EVT-030 Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng | Phase 1 | FR-EVT-030 | UC-EVT-019 | US-EVT-036 | AC-EVT-048 | TC-EVT-102 | API-EVT-028, 029 | SCR-EVT-002, 006 |
| FEAT-EVT-031 Loại đợt mở bán, quota theo đợt và chuyển vé còn lại | Phase 1 | FR-EVT-031 | UC-EVT-021 | US-EVT-037 | AC-EVT-050, 051 | TC-EVT-104..107 | API-EVT-036, 037, 078 | SCR-EVT-008 |
| FEAT-EVT-032 Chương trình khuyến mãi và mã giảm giá | Phase 1 (áp dụng: lát cắt MOD-07 ở… | FR-EVT-032 | UC-EVT-023 | US-EVT-038 | AC-EVT-053, 057 | TC-EVT-109, 110, 114, 121, 122 | API-EVT-079..087 | SCR-EVT-024..026 |
| FEAT-EVT-033 Loại ưu đãi và đối tượng áp dụng | Phase 1 | FR-EVT-033 | UC-EVT-023 | US-EVT-039 | AC-EVT-054 | TC-EVT-111 | API-EVT-079, 082 | SCR-EVT-024 |
| FEAT-EVT-034 Giới hạn lượt, ngân sách và điều kiện kết hợp mã | Phase 1 | FR-EVT-034 | UC-EVT-023 | US-EVT-040 | AC-EVT-055 | TC-EVT-112 | API-EVT-079, 082 | SCR-EVT-024 |
| FEAT-EVT-035 Thống kê hiệu quả khuyến mãi | Phase 1 (số liệu có từ Phase 2) | FR-EVT-035 | UC-EVT-024 | US-EVT-041 | AC-EVT-056 | TC-EVT-113 | API-EVT-088, 089 | SCR-EVT-024, 025 |

#### MOD-03 MAP — Seat Map Engine

[features](../06-modules/03-seat-map-engine/features.md) · [use-cases](../06-modules/03-seat-map-engine/use-cases.md) · [user-stories](../06-modules/03-seat-map-engine/user-stories.md) · [acceptance-criteria](../06-modules/03-seat-map-engine/acceptance-criteria.md) · [test-cases](../06-modules/03-seat-map-engine/test-cases.md) · [api-specification](../06-modules/03-seat-map-engine/api-specification.md) · [ui-ux](../06-modules/03-seat-map-engine/ui-ux.md)

BRQ: BRQ-002, 003, 014, 016, 028, 030 · Phase module: 1 · WF-GEN: WF-GEN-003..005, 008, 009, 021

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-MAP-001 Thiết kế sân khấu | Phase 1 | FR-MAP-001 | UC-MAP-001 | US-MAP-001 | AC-MAP-001 | TC-MAP-001, 002 | API-MAP-001, 006 | SCR-MAP-002 |
| FEAT-MAP-002 Thiết kế khán đài | Phase 1 | FR-MAP-002 | UC-MAP-001 | US-MAP-002 | AC-MAP-002 | TC-MAP-023, 052 | API-MAP-001, 006 | SCR-MAP-002 |
| FEAT-MAP-003 Tạo hàng ghế | Phase 1 | FR-MAP-003 | UC-MAP-002 | US-MAP-003, 044 | AC-MAP-003, 046 | TC-MAP-003, 085 | API-MAP-006, 007 | SCR-MAP-002, 003 |
| FEAT-MAP-004 Tự động sinh ghế | Phase 1 | FR-MAP-004 | UC-MAP-002 | US-MAP-004, 026, 044 | AC-MAP-004, 028, 046 | TC-MAP-004..006, 055, 057, 061, 085 | API-MAP-006, 007, 020 | SCR-MAP-002, 003, 011 |
| FEAT-MAP-005 Đánh số ghế | Phase 1 | FR-MAP-005 | UC-MAP-002 | US-MAP-005 | AC-MAP-005 | TC-MAP-007, 010 | API-MAP-006, 008 | SCR-MAP-002, 003 |
| FEAT-MAP-006 Sinh ghế vòng cung | Phase 1 | FR-MAP-006 | UC-MAP-002 | US-MAP-006 | AC-MAP-006 | TC-MAP-011 | API-MAP-007 | SCR-MAP-002, 003 |
| FEAT-MAP-007 Khu vực VIP | Phase 1 | FR-MAP-007 | UC-MAP-001, 015 | US-MAP-007, 048 | AC-MAP-007, 050 | TC-MAP-012, 052, 091 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-008 Khu vực đứng | Phase 1 | FR-MAP-008 | UC-MAP-001 | US-MAP-008 | AC-MAP-008 | TC-MAP-013 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-009 Lối đi | Phase 1 | FR-MAP-009 | UC-MAP-003 | US-MAP-009 | AC-MAP-009 | TC-MAP-021, 052 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-010 Vật cản | Phase 1 | FR-MAP-010 | UC-MAP-003, 015 | US-MAP-010, 045 | AC-MAP-010, 047 | TC-MAP-014, 086 | API-MAP-006, 009 | SCR-MAP-002, 004 |
| FEAT-MAP-011 Khu vực hỗ trợ tiếp cận | Phase 1 | FR-MAP-011 | UC-MAP-003, 010, 015 | US-MAP-011, 027, 046 | AC-MAP-011, 029, 048 | TC-MAP-015, 016, 052, 059, 087 | API-MAP-006, 007 | SCR-MAP-002, 009 |
| FEAT-MAP-012 Drag and Drop | Phase 1 | FR-MAP-012 | UC-MAP-004 | US-MAP-012 | AC-MAP-012 | TC-MAP-048, 053 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-013 Zoom và Pan | Phase 1 | FR-MAP-013 | UC-MAP-004, 009, 010 | US-MAP-013 | AC-MAP-013 | TC-MAP-049, 062 | — | SCR-MAP-002, 007..009 |
| FEAT-MAP-014 Rotate và Resize | Phase 1 | FR-MAP-014 | UC-MAP-004 | US-MAP-014 | AC-MAP-014 | TC-MAP-053 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-015 Multi-select | Phase 1 | FR-MAP-015 | UC-MAP-004 | US-MAP-015 | AC-MAP-015 | TC-MAP-018, 053 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-016 Copy/Paste | Phase 1 | FR-MAP-016 | UC-MAP-004 | US-MAP-016 | AC-MAP-016 | TC-MAP-017, 053 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-017 Undo/Redo | Phase 1 | FR-MAP-017 | UC-MAP-004 | US-MAP-017 | AC-MAP-017 | TC-MAP-019, 054 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-018 Collision Detection | Phase 1 | FR-MAP-018 | UC-MAP-005 | US-MAP-018 | AC-MAP-018, 052 | TC-MAP-020..022, 051, 093 | API-MAP-009 | SCR-MAP-004 |
| FEAT-MAP-019 Version History | Phase 1 | FR-MAP-019 | UC-MAP-007 | US-MAP-019 | AC-MAP-019, 030 | TC-MAP-024..028 | API-MAP-002..004, 011, 012, 015 | SCR-MAP-005 |
| FEAT-MAP-020 Import/Export JSON | Phase 1 | FR-MAP-020 | UC-MAP-002, 008 | US-MAP-020, 026 | AC-MAP-020, 028 | TC-MAP-034, 035, 037, 055, 057, 061 | API-MAP-013, 014 | SCR-MAP-006 |
| FEAT-MAP-021 Preview | Phase 1 | FR-MAP-021 | UC-MAP-009 | US-MAP-021, 028 | AC-MAP-021 | TC-MAP-056, 062 | API-MAP-005 | SCR-MAP-007, 009 |
| FEAT-MAP-022 Heatmap | Phase 2 (cần MOD-04) | FR-MAP-022 | UC-MAP-011 | US-MAP-022, 049 | AC-MAP-022, 051 | TC-MAP-038, 039, 062, 092 | API-MAP-017 | SCR-MAP-008 |
| FEAT-MAP-023 Publish phiên bản sơ đồ | Phase 1 | FR-MAP-023 | UC-MAP-004, 006 | US-MAP-023 | AC-MAP-023, 026, 027 | TC-MAP-029..033, 044, 058 | API-MAP-010 | SCR-MAP-004 |
| FEAT-MAP-024 Cung cấp dữ liệu sơ đồ cho suất diễn | Phase 1 | FR-MAP-024 | UC-MAP-010, 019 | US-MAP-024, 027 | AC-MAP-024, 029, 044 | TC-MAP-040, 059, 060, 083 | API-MAP-016, 019 | SCR-MAP-009 |
| FEAT-MAP-025 Thay đổi bố cục khi đang bán | Phase 2 (đánh giá) · Phase 4 (luồng… | FR-MAP-025 | UC-MAP-012, 018 | US-MAP-025, 047 | AC-MAP-025, 049 | TC-MAP-041..043, 088..090 | API-MAP-018, 019, 025..027 | SCR-MAP-010, 016 |
| FEAT-MAP-026 Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | Phase 1 | FR-MAP-026 | UC-MAP-013 | US-MAP-029, 030 | AC-MAP-031, 032 | TC-MAP-063..066 | API-MAP-001, 006, 021, 022 | SCR-MAP-001, 002, 012 |
| FEAT-MAP-027 Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | Phase 1 | FR-MAP-027 | UC-MAP-001 | US-MAP-031 | AC-MAP-033 | TC-MAP-067, 068 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-028 Cổng ra vào | Phase 1 | FR-MAP-028 | UC-MAP-001, 003 | US-MAP-032 | AC-MAP-034 | TC-MAP-069 | API-MAP-006 | SCR-MAP-002 |
| FEAT-MAP-029 Group/Ungroup và căn chỉnh đối tượng | Phase 1 | FR-MAP-029 | UC-MAP-014 | US-MAP-033 | AC-MAP-035 | TC-MAP-070 | API-MAP-006 | SCR-MAP-002, 013 |
| FEAT-MAP-030 Khóa đối tượng và quản lý layer | Phase 1 | FR-MAP-030 | UC-MAP-014 | US-MAP-034 | AC-MAP-036 | TC-MAP-071 | API-MAP-006 | SCR-MAP-002, 013 |
| FEAT-MAP-031 Vùng giá (price zone) | Phase 1 | FR-MAP-031 | UC-MAP-015 | US-MAP-035 | AC-MAP-037 | TC-MAP-072 | API-MAP-006, 019 | SCR-MAP-014 |
| FEAT-MAP-032 Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | Phase 1 | FR-MAP-032 | UC-MAP-015 | US-MAP-036 | AC-MAP-038 | TC-MAP-073 | API-MAP-006, 019 | SCR-MAP-002, 014 |
| FEAT-MAP-033 Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát… | FR-MAP-033 | UC-MAP-016 | US-MAP-037 | AC-MAP-039 | TC-MAP-074, 075 | API-MAP-009, 019, 023 | SCR-MAP-004 |
| FEAT-MAP-034 Khôi phục phiên bản an toàn | Phase 1 | FR-MAP-034 | UC-MAP-017 | US-MAP-038 | AC-MAP-040 | TC-MAP-076, 077 | API-MAP-004, 015 | SCR-MAP-005 |
| FEAT-MAP-035 Lịch sử chỉnh sửa | Phase 1 | FR-MAP-035 | UC-MAP-017 | US-MAP-039 | AC-MAP-041 | TC-MAP-078 | API-MAP-024 | SCR-MAP-015 |
| FEAT-MAP-036 Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | FR-MAP-036 | UC-MAP-019 | US-MAP-040 | AC-MAP-042 | TC-MAP-079..081, 094 | API-MAP-016 | SCR-MAP-009, 017 |
| FEAT-MAP-037 Giá từng ghế và lọc theo ngân sách/hạng | Phase 2 (bảng giá tĩnh) · Phase 4 (giá… | FR-MAP-037 | UC-MAP-019 | US-MAP-041 | AC-MAP-043 | TC-MAP-082 | API-MAP-016 | SCR-MAP-009, 017 |
| FEAT-MAP-038 Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2… | FR-MAP-038 | UC-MAP-019 | US-MAP-042 | AC-MAP-044 | TC-MAP-083 | API-MAP-009, 016 | SCR-MAP-009, 017 |
| FEAT-MAP-039 Hiển thị ghế được đề xuất | Phase 3 (cần MOD-06/MOD-18) | FR-MAP-039 | UC-MAP-019 | US-MAP-043 | AC-MAP-045 | TC-MAP-084 | API-MAP-016 | SCR-MAP-009 |

### Nhóm B — Đặt vé và điều phối truy cập

#### MOD-04 BKG — Real-time Booking Engine

[features](../06-modules/04-booking-engine/features.md) · [use-cases](../06-modules/04-booking-engine/use-cases.md) · [user-stories](../06-modules/04-booking-engine/user-stories.md) · [acceptance-criteria](../06-modules/04-booking-engine/acceptance-criteria.md) · [test-cases](../06-modules/04-booking-engine/test-cases.md) · [api-specification](../06-modules/04-booking-engine/api-specification.md) · [ui-ux](../06-modules/04-booking-engine/ui-ux.md)

BRQ: BRQ-003..006, 010, 028, 030, 031 · Phase module: 2 · WF-GEN: WF-GEN-005, 007..016

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-BKG-001 Chọn ghế | Phase 2 | FR-BKG-001 | UC-BKG-001 | US-BKG-001 | AC-BKG-001, 002 | TC-BKG-003, 057 | API-BKG-001 | SCR-BKG-001 |
| FEAT-BKG-002 Giữ ghế | Phase 2 | FR-BKG-002 | UC-BKG-001, 014 | US-BKG-002, 039 | AC-BKG-003..006, 031 | 17 TC: BKG 17 | API-BKG-003, 006 | SCR-BKG-001 |
| FEAT-BKG-003 Giải phóng ghế | Phase 2 | FR-BKG-003 | UC-BKG-002 | US-BKG-003 | AC-BKG-007, 008 | TC-BKG-012..015, 060, 101 | API-BKG-007, 008 | SCR-BKG-001, 002 |
| FEAT-BKG-004 Đếm ngược | Phase 2 | FR-BKG-004 | UC-BKG-005 | US-BKG-004 | AC-BKG-009 | TC-BKG-016, 017 | API-BKG-004, 005 | SCR-BKG-002, 005 |
| FEAT-BKG-005 Hết hạn giữ ghế | Phase 2 | FR-BKG-005 | UC-BKG-005 | US-BKG-005 | AC-BKG-010, 011, 032 | TC-BKG-018, 019, 025, 052, 053, 095 | API-BKG-004 | SCR-BKG-005 |
| FEAT-BKG-006 Đồng bộ thời gian thực | Phase 2 | FR-BKG-006 | UC-BKG-007 | US-BKG-006, 039 | AC-BKG-012, 033 | TC-BKG-020, 021, 051, 061, 099 | API-BKG-001, 002 | SCR-BKG-001 |
| FEAT-BKG-007 Tạo đơn hàng | Phase 2 | FR-BKG-007 | UC-BKG-003, 017 | US-BKG-007, 037 | AC-BKG-013, 014, 034 | TC-BKG-022..025, 082, 101 | API-BKG-009 | SCR-BKG-002 |
| FEAT-BKG-008 Hủy đơn hàng | Phase 2 | FR-BKG-008 | UC-BKG-004 | US-BKG-008 | AC-BKG-015 | TC-BKG-026, 027, 058, 064 | API-BKG-011 | SCR-BKG-002, 003 |
| FEAT-BKG-009 Kiểm tra trạng thái | Phase 2 | FR-BKG-009 | UC-BKG-009 | US-BKG-009, 010, 039 | AC-BKG-016, 030, 035 | TC-BKG-028, 029, 100, 101 | API-BKG-004, 005, 010, 012..014 | SCR-BKG-003, 004, 006 |
| FEAT-BKG-010 Xử lý nhiều tab | Phase 2 | FR-BKG-010 | UC-BKG-008, 021 | US-BKG-011, 035 | AC-BKG-017, 036 | TC-BKG-030, 031, 102 | API-BKG-005 | SCR-BKG-001, 002, 005 |
| FEAT-BKG-011 Chống đặt trùng | Phase 2 | FR-BKG-011 | UC-BKG-001, 017 | US-BKG-012, 038 | AC-BKG-004, 018, 037 | TC-BKG-005, 006, 032, 033, 044, 103, 104 | API-BKG-003, 006 | SCR-BKG-001 |
| FEAT-BKG-012 Chống tạo đơn trùng | Phase 2 | FR-BKG-012 | UC-BKG-003, 017 | US-BKG-013, 038 | AC-BKG-019, 020, 038 | TC-BKG-034..036, 105 | API-BKG-003, 006, 009, 025, 027, 029, 031, 032 | — |
| FEAT-BKG-013 Xử lý mất kết nối | Phase 2 | FR-BKG-013 | UC-BKG-007, 021 | US-BKG-014, 036 | AC-BKG-021, 039 | TC-BKG-021, 037, 106 | API-BKG-002, 005 | SCR-BKG-001, 005 |
| FEAT-BKG-014 Xử lý thanh toán sát thời hạn | Phase 2 | FR-BKG-014 | UC-BKG-006 | US-BKG-015, 016; US-PAY-003 | AC-BKG-022, 023, 040 | TC-BKG-038..040, 044, 059, 064, 096, 104 | API-BKG-022 | SCR-BKG-002, 003 |
| FEAT-BKG-015 Phục hồi giao dịch | Phase 2 | FR-BKG-015 | UC-BKG-011, 021 | US-BKG-017, 036 | AC-BKG-024, 025, 029, 041 | TC-BKG-041..043, 049, 107 | API-BKG-017..019 | SCR-BKG-008 |
| FEAT-BKG-016 Khóa / mở khóa ghế suất diễn | Phase 2 | FR-BKG-016 | UC-BKG-010 | US-BKG-018, 019, 034 | AC-BKG-026, 042 | TC-BKG-045, 046, 093, 094 | API-BKG-015, 016 | SCR-BKG-007, 008 |
| FEAT-BKG-017 Hold hệ thống (RECOVERY / ALLOCATION) | Phase 2 | FR-BKG-017 | UC-BKG-012 | US-BKG-020 | AC-BKG-027, 043 | TC-BKG-047, 097 | API-BKG-020 | — |
| FEAT-BKG-018 Khởi tạo tồn kho ghế suất diễn | Phase 2 | FR-BKG-018 | UC-BKG-013 | US-BKG-021 | AC-BKG-028, 044 | TC-BKG-048, 098 | API-BKG-021 | SCR-BKG-006 |
| FEAT-BKG-019 Vé không phân ghế (khu đứng) | Phase 2 | FR-BKG-019 | UC-BKG-014 | US-BKG-022 | AC-BKG-045, 046 | TC-BKG-062..064 | API-BKG-003, 014, 021, 023, 024 | SCR-BKG-001, 006 |
| FEAT-BKG-020 Đồng bộ và đối soát kho vé | Phase 2 | FR-BKG-020 | UC-BKG-022 | US-BKG-023 | AC-BKG-047 | TC-BKG-065, 066 | API-BKG-014, 017, 018, 021 | SCR-BKG-006, 008 |
| FEAT-BKG-021 Phân bổ ghế theo đợt mở bán | Phase 2 | FR-BKG-021 | UC-BKG-001 | US-BKG-024 | AC-BKG-048, 049 | TC-BKG-067..071 | API-BKG-001, 003, 015, 016 | SCR-BKG-001, 007 |
| FEAT-BKG-022 Giữ nguyên nhóm ghế theo yêu cầu | Phase 2 | FR-BKG-022 | UC-BKG-015 | US-BKG-025 | AC-BKG-050 | TC-BKG-072..074 | API-BKG-003, 007, 008 | SCR-BKG-001, 002 |
| FEAT-BKG-023 Thay đổi lựa chọn ghế | Phase 2 | FR-BKG-023 | UC-BKG-016 | US-BKG-026 | AC-BKG-051 | TC-BKG-075..077 | API-BKG-025 | SCR-BKG-001, 002 |
| FEAT-BKG-024 Thông tin người tham dự | Phase 2 | FR-BKG-024 | UC-BKG-017 | US-BKG-027 | AC-BKG-052 | TC-BKG-078, 079 | API-BKG-026 | SCR-BKG-002 |
| FEAT-BKG-025 Áp dụng voucher vào đơn | Phase 2 | FR-BKG-025 | UC-BKG-017 | US-BKG-028 | AC-BKG-053 | TC-BKG-080, 081 | API-BKG-027, 028 | SCR-BKG-002 |
| FEAT-BKG-026 Xác nhận thông tin và chuyển sang thanh toán | Phase 2 | FR-BKG-026 | UC-BKG-017 | US-BKG-029 | AC-BKG-054, 055 | TC-BKG-083..085 | API-BKG-022, 029 | SCR-BKG-002; SCR-PAY-002 |
| FEAT-BKG-027 Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | FR-BKG-027 | UC-BKG-018 | US-BKG-030, 031 | AC-BKG-056, 057 | TC-BKG-086, 087 | API-BKG-012, 013, 030 | SCR-BKG-004, 006, 009 |
| FEAT-BKG-028 Xử lý đơn hàng bất thường | Phase 2 | FR-BKG-028 | UC-BKG-019 | US-BKG-032 | AC-BKG-058 | TC-BKG-088, 089 | API-BKG-017, 018, 031 | SCR-BKG-008, 010 |
| FEAT-BKG-029 Phát hành vé mời từ ghế RESERVED | Phase 2 | FR-BKG-029 | UC-BKG-020 | US-BKG-033 | AC-BKG-059, 060 | TC-BKG-090..092 | API-BKG-032 | SCR-BKG-011 |

#### MOD-05 WRM — Virtual Waiting Room

[features](../06-modules/05-virtual-waiting-room/features.md) · [use-cases](../06-modules/05-virtual-waiting-room/use-cases.md) · [user-stories](../06-modules/05-virtual-waiting-room/user-stories.md) · [acceptance-criteria](../06-modules/05-virtual-waiting-room/acceptance-criteria.md) · [test-cases](../06-modules/05-virtual-waiting-room/test-cases.md) · [api-specification](../06-modules/05-virtual-waiting-room/api-specification.md) · [ui-ux](../06-modules/05-virtual-waiting-room/ui-ux.md)

BRQ: BRQ-012, 013, 028, 030, 031 · Phase module: 2 · WF-GEN: WF-GEN-005, 007..011

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-WRM-001 Tham gia hàng đợi | Phase 2 | FR-WRM-001 | UC-WRM-001, 006 | US-WRM-001 | AC-WRM-001, 002 | TC-WRM-001..004, 038, 042, 047 | API-WRM-001, 003, 006 | SCR-WRM-001 |
| FEAT-WRM-002 Cấp số thứ tự | Phase 2 | FR-WRM-002 | UC-WRM-001, 009 | US-WRM-002, 024 | AC-WRM-003, 030 | TC-WRM-006, 007, 068, 069 | API-WRM-001, 012 | SCR-WRM-001, 005 |
| FEAT-WRM-003 Hiển thị vị trí | Phase 2 | FR-WRM-003 | UC-WRM-002 | US-WRM-003, 015 | AC-WRM-004 | TC-WRM-008, 032, 039 | API-WRM-002 | SCR-WRM-001 |
| FEAT-WRM-004 Ước tính thời gian chờ | Phase 2 | FR-WRM-004 | UC-WRM-002 | US-WRM-004 | AC-WRM-005 | TC-WRM-009, 010, 046 | API-WRM-002, 011 | SCR-WRM-001, 004 |
| FEAT-WRM-005 Cấp quyền truy cập | Phase 2 | FR-WRM-005 | UC-WRM-003 | US-WRM-005, 025 | AC-WRM-006, 007, 031 | TC-WRM-011..013, 045, 070 | API-WRM-005 | SCR-WRM-002 |
| FEAT-WRM-006 Giới hạn lưu lượng | Phase 2 | FR-WRM-006 | UC-WRM-010 | US-WRM-006 | AC-WRM-008 | TC-WRM-019, 020, 038, 048 | API-WRM-001..006 | SCR-WRM-001, 004 |
| FEAT-WRM-007 Xử lý mất kết nối | Phase 2 | FR-WRM-007 | UC-WRM-004 | US-WRM-007, 026 | AC-WRM-009, 010, 032 | TC-WRM-021..023, 071 | API-WRM-001, 002, 004 | SCR-WRM-001 |
| FEAT-WRM-008 Phát hiện phiên trùng | Phase 2 | FR-WRM-008 | UC-FAE-021; UC-WRM-001, 005, 009 | US-WRM-008 | AC-WRM-011, 012 | TC-WRM-005, 024, 025 | API-WRM-001, 005, 012, 013 | SCR-WRM-001, 005 |
| FEAT-WRM-009 Điều chỉnh tốc độ tiếp nhận | Phase 2 | FR-WRM-009 | UC-WRM-008 | US-WRM-009, 016, 028 | AC-WRM-013, 014, 034 | TC-WRM-026, 043, 044, 049, 074, 075 | API-WRM-008, 010, 015 | SCR-WRM-003, 004, 006 |
| FEAT-WRM-010 Giám sát hàng đợi | Phase 2 | FR-WRM-010 | UC-WRM-009 | US-WRM-010, 014, 027 | AC-WRM-015, 020, 033 | TC-WRM-027, 028, 033, 034, 041, 072, 073 | API-WRM-011, 012, 017 | SCR-WRM-004, 005, 007 |
| FEAT-WRM-011 Cấu hình và vòng đời phòng chờ | Phase 2 | FR-WRM-011 | UC-WRM-007 | US-WRM-011, 013 | AC-WRM-016, 017 | TC-WRM-029..031, 040, 077 | API-WRM-007..009, 015 | SCR-WRM-003, 004 |
| FEAT-WRM-012 Xác minh admission token | Phase 2 | FR-WRM-012 | UC-WRM-011 | US-WRM-012 | AC-WRM-018, 019 | TC-WRM-014..018, 037 | API-WRM-014 | SCR-WRM-001 |
| FEAT-WRM-013 Thông báo đến lượt | Phase 2 | FR-WRM-013 | UC-WRM-016 | US-WRM-017 | AC-WRM-021 | TC-WRM-050, 051 | — | SCR-WRM-001, 002 |
| FEAT-WRM-014 Xử lý bỏ lượt | Phase 2 | FR-WRM-014 | UC-WRM-012 | US-WRM-018 | AC-WRM-022, 023 | TC-WRM-052..055 | API-WRM-002, 016 | SCR-WRM-001 |
| FEAT-WRM-015 Tự động giảm lưu lượng khi quá tải | Phase 2 | FR-WRM-015 | UC-WRM-013 | US-WRM-019 | AC-WRM-024 | TC-WRM-056, 057, 076 | API-WRM-008, 010, 011 | SCR-WRM-001, 004, 007 |
| FEAT-WRM-016 Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16… | FR-WRM-016 | UC-WRM-014 | US-WRM-020, 021 | AC-WRM-025, 026 | TC-WRM-058..061 | API-FAE-020, 022; API-WRM-001, 002, 007, 008 | SCR-WRM-001, 003 |
| FEAT-WRM-017 Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi… | FR-WRM-017 | UC-WRM-014, 015 | US-WRM-022 | AC-WRM-027, 028 | TC-WRM-062..065 | API-FAE-021; API-WRM-001, 006, 007, 017 | SCR-WRM-001, 003 |
| FEAT-WRM-018 Thời gian chờ tối đa | Phase 2 | FR-WRM-018 | UC-WRM-002, 014 | US-WRM-023 | AC-WRM-029 | TC-WRM-066, 067 | API-WRM-001, 002, 007, 008 | SCR-WRM-001, 003, 004 |

#### MOD-06 SSA — Smart Seat Allocation

[features](../06-modules/06-smart-seat-allocation/features.md) · [use-cases](../06-modules/06-smart-seat-allocation/use-cases.md) · [user-stories](../06-modules/06-smart-seat-allocation/user-stories.md) · [acceptance-criteria](../06-modules/06-smart-seat-allocation/acceptance-criteria.md) · [test-cases](../06-modules/06-smart-seat-allocation/test-cases.md) · [api-specification](../06-modules/06-smart-seat-allocation/api-specification.md) · [ui-ux](../06-modules/06-smart-seat-allocation/ui-ux.md)

BRQ: BRQ-014, 016, 028, 030 · Phase module: 3 · WF-GEN: WF-GEN-009, 010

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-SSA-001 Nhập ngân sách | Phase 3 | FR-SSA-001 | UC-SSA-001, 002 | US-SSA-001 | AC-SSA-001..003, 050 | TC-SSA-002..005, 033, 092 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-002 Nhập số lượng vé | Phase 3 | FR-SSA-002 | UC-SSA-001 | US-SSA-002 | AC-SSA-004, 005 | TC-SSA-001, 006..010 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-003 Chọn sở thích | Phase 3 | FR-SSA-003 | UC-SSA-001 | US-SSA-003, 004, 022 | AC-SSA-006..009, 053 | TC-SSA-011..015, 096 | API-SSA-001, 010 | SCR-SSA-001 |
| FEAT-SSA-004 Tìm ghế liền nhau | Phase 3 | FR-SSA-004 | UC-SSA-001, 007 | US-SSA-004, 005 | AC-SSA-008, 010, 011 | TC-SSA-013, 015..017, 097 | API-SSA-001 | SCR-SSA-002 |
| FEAT-SSA-005 Tính khoảng cách | Phase 3 | FR-SSA-005 | UC-SSA-001 | US-SSA-006 | AC-SSA-012, 013 | TC-SSA-018..020 | API-SSA-001, 002 | SCR-SSA-002, 003 |
| FEAT-SSA-006 Tính góc nhìn | Phase 3 | FR-SSA-006 | UC-SSA-001 | US-SSA-007 | AC-SSA-013, 014, 040 | TC-SSA-020, 021, 076 | API-SSA-001 | SCR-SSA-002, 003 |
| FEAT-SSA-007 Tính điểm ghế | Phase 3 | FR-SSA-007 | UC-SSA-001, 003, 007 | US-SSA-008, 009 | AC-SSA-015..017, 044 | TC-SSA-022..025, 057, 058, 082, 083 | API-SSA-001, 002 | SCR-SSA-002, 003 |
| FEAT-SSA-008 Hạn chế ghế lẻ | Phase 3 | FR-SSA-008 | UC-SSA-001, 007 | US-SSA-010, 027 | AC-SSA-018, 019, 052 | TC-SSA-026..030, 094, 095 | API-SSA-001, 006 | SCR-SSA-002, 004 |
| FEAT-SSA-009 Gợi ý nhóm ghế | Phase 3 | FR-SSA-009 | UC-SSA-001, 002 | US-SSA-011, 026 | AC-SSA-003, 020..023, 051 | TC-SSA-001, 005, 031..035, 039, 051, 053, 093 | API-SSA-001, 003 | SCR-SSA-001, 002 |
| FEAT-SSA-010 So sánh phương án | Phase 3 | FR-SSA-010 | UC-SSA-002, 003, 006, 010 | US-SSA-012, 026 | AC-SSA-023..025, 034, 050 | TC-SSA-039..043, 051, 058, 092 | API-SSA-002, 004 | SCR-SSA-003 |
| FEAT-SSA-011 Cấu hình chính sách phân bổ | Phase 3 | FR-SSA-011 | UC-SSA-004, 008 | US-SSA-013, 016 | AC-SSA-026..029 | TC-SSA-044..049 | API-SSA-005, 006, 011 | SCR-SSA-004, 007 |
| FEAT-SSA-012 Tạm dừng/mở lại gợi ý (kill switch) | Phase 3 | FR-SSA-012 | UC-SSA-005 | US-SSA-014 | AC-SSA-030, 031 | TC-SSA-050 | API-SSA-007 | SCR-SSA-006 |
| FEAT-SSA-013 Nhật ký & chỉ số phân bổ | Phase 3 | FR-SSA-013 | UC-SSA-002, 006 | US-SSA-015 | AC-SSA-032..034 | TC-SSA-043, 055, 056 | API-SSA-008, 009 | SCR-SSA-005 |
| FEAT-SSA-014 Khai báo nhu cầu chi tiết | Phase 3 | FR-SSA-014 | UC-SSA-001 | US-SSA-017..019 | AC-SSA-035..038 | TC-SSA-066..073 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-015 Chế độ lựa chọn ghế (8 chế độ) | Phase 3 | FR-SSA-015 | UC-SSA-001, 004 | US-SSA-020..022 | AC-SSA-039..042 | TC-SSA-074..080 | API-SSA-001, 006, 010 | SCR-SSA-001, 004 |
| FEAT-SSA-016 Tìm ghế gần nhau khi không có khối liền | Phase 3 | FR-SSA-016 | UC-SSA-001, 007 | US-SSA-021, 023 | AC-SSA-043, 044 | TC-SSA-081..083 | API-SSA-001 | SCR-SSA-002 |
| FEAT-SSA-017 Tìm phương án thay thế | Phase 3 | FR-SSA-017 | UC-SSA-009 | US-SSA-024 | AC-SSA-045, 046 | TC-SSA-084..086 | API-SSA-012 | SCR-SSA-002, 008 |
| FEAT-SSA-018 Kiểm tra lại tình trạng ghế trước khi giữ | Phase 3 | FR-SSA-018 | UC-SSA-010 | US-SSA-025 | AC-SSA-047..049 | TC-SSA-087..091 | API-SSA-013 | SCR-SSA-002, 003, 008 |

### Nhóm C — Giá vé và tài chính

#### MOD-07 PRC — Dynamic Pricing Engine

[features](../06-modules/07-dynamic-pricing/features.md) · [use-cases](../06-modules/07-dynamic-pricing/use-cases.md) · [user-stories](../06-modules/07-dynamic-pricing/user-stories.md) · [acceptance-criteria](../06-modules/07-dynamic-pricing/acceptance-criteria.md) · [test-cases](../06-modules/07-dynamic-pricing/test-cases.md) · [api-specification](../06-modules/07-dynamic-pricing/api-specification.md) · [ui-ux](../06-modules/07-dynamic-pricing/ui-ux.md)

BRQ: BRQ-019, 028, 030 · Phase module: 4 · WF-GEN: WF-GEN-003, 005, 006, 008, 009, 011..013, 016, 027

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-PRC-001 Quản lý bảng giá | Phase 4 (lát cắt Phase 2) | FR-PRC-001 | UC-PRC-001, 013 | US-PRC-001, 034 | AC-PRC-001, 002, 056 | TC-PRC-001, 002, 015, 083 | API-PRC-001..004, 008 | SCR-PRC-001, 008 |
| FEAT-PRC-002 Định giá theo tốc độ bán (nhu cầu) | Phase 4 | FR-PRC-002 | UC-PRC-002, 010, 012, 014 | US-PRC-002, 016 | AC-PRC-003, 004, 028 | TC-PRC-005..007, 041, 047, 050, 051 | API-PRC-006, 007, 011, 012, 026, 028, 031 | SCR-PRC-002, 003, 010, 013 |
| FEAT-PRC-003 Định giá theo thời gian tới sự kiện | Phase 4 | FR-PRC-003 | UC-PRC-002, 010, 012, 014 | US-PRC-003, 023 | AC-PRC-005, 006, 045 | TC-PRC-008, 009, 071 | API-PRC-011, 012, 026, 028 | SCR-PRC-002, 008, 010, 013 |
| FEAT-PRC-004 Định giá theo tỷ lệ lấp đầy và số ghế còn lại | Phase 4 | FR-PRC-004 | UC-PRC-002, 010, 012, 014 | US-PRC-004, 022 | AC-PRC-007, 044 | TC-PRC-010, 070 | API-PRC-011, 012, 026, 028 | SCR-PRC-002, 010, 013 |
| FEAT-PRC-005 Giá trần và giá sàn | Phase 4 | FR-PRC-005 | UC-PRC-001, 003, 012, 015 | US-PRC-005 | AC-PRC-008, 009, 032 | TC-PRC-003, 004, 011..013, 053 | API-PRC-004, 005, 037 | SCR-PRC-001, 006 |
| FEAT-PRC-006 Khóa giá | Phase 4 (lát cắt Phase 2) | FR-PRC-006 | UC-PRC-004 | US-PRC-006 | AC-PRC-010..012, 030 | TC-PRC-015..018, 046, 052, 088 | API-PRC-010, 023 | SCR-PRC-007 |
| FEAT-PRC-007 Lịch sử giá và lý do thay đổi | Phase 4 | FR-PRC-007 | UC-PRC-001, 005, 012 | US-PRC-007, 017, 028 | AC-PRC-013, 014, 051 | TC-PRC-019, 020, 078 | API-PRC-008, 009, 031 | SCR-PRC-003, 008, 015, 016 |
| FEAT-PRC-008 Áp dụng voucher và khuyến mãi | Phase 4 (lát cắt Phase 2: voucher cơ… | FR-PRC-008 | UC-PRC-006..009, 011 | US-EVT-038; US-PRC-008..010, 018 | AC-PRC-015..018, 029, 031 | TC-PRC-021..030, 042, 043 | API-PRC-010, 013..022, 024, 025 | SCR-PRC-007 |
| FEAT-PRC-009 Giá nhóm | Phase 4 | FR-PRC-009 | UC-PRC-004, 006..008, 011, 013 | US-PRC-010 | AC-PRC-036 | TC-PRC-058 | API-PRC-006..008, 010, 013..019, 022, 023 | SCR-PRC-001, 007, 008 |
| FEAT-PRC-010 Flash Sale — **Deprecated (ADR-014)** | — | FR-PRC-010 | UC-PRC-006..008, 011 | US-PRC-011 | AC-PRC-019 | TC-PRC-031 | API-PRC-013..019, 022, 024 | SCR-PRC-005, 007, 008 |
| FEAT-PRC-011 Giá Early Bird | Phase 4 | FR-PRC-011 | UC-PRC-004, 006..008, 011, 013 | US-PRC-012 | AC-PRC-020, 037 | TC-PRC-032, 059, 060 | API-PRC-006..008, 013..019, 022, 023 | SCR-PRC-001, 007, 008 |
| FEAT-PRC-012 Giá thành viên | Phase 4 | FR-PRC-012 | UC-PRC-004, 006..008, 011, 013 | US-PRC-013 | AC-PRC-021, 038 | TC-PRC-033, 061, 062 | API-PRC-006..008, 013..019, 022, 023 | SCR-PRC-001, 007, 008 |
| FEAT-PRC-013 Thực thi luật kết hợp ưu đãi | Phase 4 | FR-PRC-013 | UC-PRC-006, 008 | US-PRC-014 | AC-PRC-022..024 | TC-PRC-034..037 | API-PRC-010, 013..015, 024 | SCR-PRC-007 |
| FEAT-PRC-014 Tìm tổ hợp ưu đãi phù hợp | Phase 4 | FR-PRC-014 | UC-PRC-008 | US-PRC-015 | AC-PRC-025..027 | TC-PRC-038..040 | API-PRC-010, 024 | SCR-PRC-007 |
| FEAT-PRC-015 Giá theo khu vực, hàng ghế và từng ghế | Phase 4 (lát cắt Phase 2: giá theo khu) | FR-PRC-015 | UC-PRC-013 | US-PRC-019 | AC-PRC-033, 034 | TC-PRC-054..056, 086 | API-PRC-006..008 | SCR-PRC-001, 008, 014 |
| FEAT-PRC-016 Giá theo đợt mở bán | Phase 4 | FR-PRC-016 | UC-PRC-004, 013 | US-PRC-020 | AC-PRC-035 | TC-PRC-057 | API-PRC-006..008, 023 | SCR-PRC-001, 008 |
| FEAT-PRC-017 Chính sách định giá động | Phase 4 | FR-PRC-017 | UC-PRC-012, 014 | US-PRC-021 | AC-PRC-042, 043 | TC-PRC-067..069, 087 | API-PRC-026..031 | SCR-PRC-010, 012, 013 |
| FEAT-PRC-018 Điều chỉnh giá theo nhu cầu từng khu vực | Phase 4 | FR-PRC-018 | UC-PRC-012, 014 | US-PRC-024 | AC-PRC-046 | TC-PRC-072 | API-PRC-026, 028, 031 | SCR-PRC-013, 014 |
| FEAT-PRC-019 Giảm giá khu vực bán chậm | Phase 4 | FR-PRC-019 | UC-PRC-012, 014 | US-PRC-025 | AC-PRC-047 | TC-PRC-073 | API-PRC-026, 028, 031 | SCR-PRC-013, 014 |
| FEAT-PRC-020 Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | FR-PRC-020 | UC-PRC-017, 018 | US-PRC-026 | AC-PRC-048, 049, 057 | TC-PRC-074..076, 084 | API-PRC-023, 024, 036 | SCR-PRC-017, 018 |
| FEAT-PRC-021 Chi tiết giá và phí trước thanh toán | Phase 4 (lát cắt Phase 2: tạm tính… | FR-PRC-021 | UC-PRC-016 | US-PRC-027 | AC-PRC-050 | TC-PRC-077 | API-PRC-010 | SCR-PRC-007 |
| FEAT-PRC-022 So sánh hiệu quả chính sách giá | Phase 4 | FR-PRC-022 | UC-PRC-018 | US-PRC-029 | AC-PRC-052 | TC-PRC-079 | API-PRC-032 | SCR-PRC-015, 016 |
| FEAT-PRC-023 Dự báo doanh thu | Phase 4 (cần MOD-11, Phase 5 — xem FEAT) | FR-PRC-023 | UC-PRC-019 | US-PRC-030 | AC-PRC-053 | TC-PRC-080 | API-PRC-033 | SCR-PRC-015..017 |
| FEAT-PRC-024 Mô phỏng thay đổi giá | Phase 4 | FR-PRC-024 | UC-PRC-019 | US-PRC-031 | AC-PRC-054 | TC-PRC-081 | API-PRC-034 | SCR-PRC-013, 015, 016 |
| FEAT-PRC-025 Tỷ lệ chuyển đổi theo giá | Phase 4 | FR-PRC-025 | UC-PRC-017, 018 | US-PRC-032 | AC-PRC-055, 057 | TC-PRC-082, 084 | API-PRC-035 | SCR-PRC-015, 016 |
| FEAT-PRC-026 Phê duyệt chính sách giá trước khi áp dụng | Phase 4 | FR-PRC-026 | UC-PRC-014, 015 | US-PRC-033 | AC-PRC-039..041 | TC-PRC-063..066 | API-PRC-029, 037 | SCR-PRC-006, 012, 013 |

#### MOD-08 PAY — Wallet & Payment

[features](../06-modules/08-wallet-payment/features.md) · [use-cases](../06-modules/08-wallet-payment/use-cases.md) · [user-stories](../06-modules/08-wallet-payment/user-stories.md) · [acceptance-criteria](../06-modules/08-wallet-payment/acceptance-criteria.md) · [test-cases](../06-modules/08-wallet-payment/test-cases.md) · [api-specification](../06-modules/08-wallet-payment/api-specification.md) · [ui-ux](../06-modules/08-wallet-payment/ui-ux.md)

BRQ: BRQ-007, 010, 011, 024..026, 028..030 · Phase module: 2 · WF-GEN: WF-GEN-010, 012..018, 020, 023..025, 030

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-PAY-001 Nạp tiền giả lập | Phase 2 | FR-PAY-001 | UC-PAY-001 | US-PAY-001 | AC-PAY-001, 002 | TC-PAY-001, 014, 024 | API-PAY-001, 002, 006 | SCR-PAY-001 |
| FEAT-PAY-002 Thanh toán | Phase 2 | FR-PAY-002 | UC-PAY-002, 018 | US-PAY-002, 003 | AC-PAY-003..006, 060 | TC-PAY-002, 003, 017, 025, 041, 045, 046, 054, 101 | API-PAY-004..006 | SCR-PAY-002 |
| FEAT-PAY-003 Giữ tiền (escrow) | Phase 2 | FR-PAY-003 | UC-PAY-002, 008 | US-PAY-004, 005 | AC-PAY-007, 009 | TC-PAY-002, 038 | API-PAY-029..031 | SCR-PAY-012, 013 |
| FEAT-PAY-004 Giải phóng tiền (settlement) | Phase 2 | FR-PAY-004 | UC-PAY-008 | US-PAY-005 | AC-PAY-008, 009, 061 | TC-PAY-010, 038, 102 | API-PAY-029 | SCR-PAY-012, 013 |
| FEAT-PAY-005 Hoàn tiền toàn phần | Phase 2 | FR-PAY-005 | UC-PAY-004..006 | US-PAY-006, 007, 017, 030 | AC-PAY-010..012, 062, 063 | TC-PAY-004, 005, 023, 027, 035, 042, 103..105 | API-PAY-008..013 | SCR-PAY-004..006 |
| FEAT-PAY-006 Hoàn tiền một phần | Phase 2 | FR-PAY-006 | UC-PAY-004..006 | US-PAY-008 | AC-PAY-013, 014, 064 | TC-PAY-006, 042, 048, 106 | API-PAY-008..010 | SCR-PAY-004..006, 019 |
| FEAT-PAY-007 Hoàn tiền hàng loạt | Phase 2 | FR-PAY-007 | UC-PAY-007 | US-PAY-009, 010, 030 | AC-PAY-015..017, 065 | TC-PAY-007, 028, 043, 050, 053, 062, 107 | API-PAY-014..018, 035 | SCR-PAY-007, 008 |
| FEAT-PAY-008 Phí nền tảng | Phase 2 | FR-PAY-008 | UC-PAY-004, 007, 014 | US-PAY-011 | AC-PAY-018, 019, 066 | TC-PAY-008, 037, 061, 108 | API-PAY-019, 020 | SCR-PAY-002, 014 |
| FEAT-PAY-009 Phí chuyển nhượng | Phase 2 | FR-PAY-009 | UC-PAY-009 | US-PAY-012 | AC-PAY-020, 021 | TC-PAY-009, 044 | API-PAY-021 | SCR-PAY-003 |
| FEAT-PAY-010 Double-entry Ledger | Phase 2 | FR-PAY-010 | UC-PAY-010, 011, 027 | US-PAY-013, 032 | AC-PAY-022, 023, 026, 067, 068 | TC-PAY-011, 036, 039, 040, 109, 110 | API-PAY-022..024, 051, 052, 063 | SCR-PAY-009 |
| FEAT-PAY-011 Đối soát | Phase 2 | FR-PAY-011 | UC-PAY-010, 011, 026 | US-PAY-014, 031 | AC-PAY-024..026, 069..071 | TC-PAY-011, 013, 036, 055, 111..113 | API-PAY-025..028 | SCR-PAY-010, 011 |
| FEAT-PAY-012 Lịch sử giao dịch | Phase 2 | FR-PAY-012 | UC-PAY-012 | US-PAY-015, 017, 034 | AC-PAY-027, 028, 072, 073 | TC-PAY-012, 030, 031, 114, 115 | API-PAY-003, 007, 012 | SCR-PAY-003, 005, 013 |
| FEAT-PAY-013 Phục hồi giao dịch | Phase 2 | FR-PAY-013 | UC-PAY-003, 013 | US-PAY-003, 016, 033 | AC-PAY-029..031, 074 | TC-PAY-049, 051, 052, 116 | API-PAY-032..034 | SCR-PAY-015 |
| FEAT-PAY-014 Quản lý ví và số dư | Phase 2 | FR-PAY-014 | UC-PAY-015 | US-PAY-018 | AC-PAY-032..034 | TC-PAY-063..067 | API-PAY-001, 036, 037 | SCR-PAY-001 |
| FEAT-PAY-015 Khóa / mở khóa ví | Phase 2 | FR-PAY-015 | UC-PAY-016 | US-PAY-019 | AC-PAY-035, 036 | TC-PAY-068..070 | API-PAY-038..040 | SCR-PAY-001, 016 |
| FEAT-PAY-016 Thanh toán kết hợp voucher | Phase 2 | FR-PAY-016 | UC-PAY-017 | US-PAY-020 | AC-PAY-037, 038 | TC-PAY-071..074, 119 | API-PAY-004 | SCR-PAY-002 |
| FEAT-PAY-017 Yêu cầu thanh toán: tạo, xác nhận, kiểm tra trạng thái, hết hạn | Phase 2 | FR-PAY-017 | UC-PAY-018 | US-PAY-021 | AC-PAY-039..042 | TC-PAY-075..078, 117 | API-PAY-004, 005, 041, 042 | SCR-PAY-002, 017 |
| FEAT-PAY-018 Thanh toán thành công nhưng chưa có vé | Phase 2 | FR-PAY-018 | UC-PAY-019 | US-PAY-022 | AC-PAY-043, 044 | TC-PAY-079..081 | API-PAY-005, 061, 062 | SCR-PAY-015, 017 |
| FEAT-PAY-019 Biên nhận giao dịch | Phase 2 | FR-PAY-019 | UC-PAY-020 | US-PAY-023 | AC-PAY-045, 046 | TC-PAY-082..084 | API-PAY-002, 043, 044 | SCR-PAY-003, 018 |
| FEAT-PAY-020 Điều kiện hoàn vé và phí hủy | Phase 2 | FR-PAY-020 | UC-PAY-021 | US-PAY-024 | AC-PAY-047..049 | TC-PAY-085..088 | API-PAY-045..047 | SCR-PAY-004, 026 |
| FEAT-PAY-021 Theo dõi tiến độ hoàn tiền | Phase 2 | FR-PAY-021 | UC-PAY-022 | US-PAY-025 | AC-PAY-050, 051 | TC-PAY-089, 090 | API-PAY-013, 048 | SCR-PAY-019, 020 |
| FEAT-PAY-022 Tái dựng số dư từ lịch sử bút toán | Phase 2 | FR-PAY-022 | UC-PAY-023 | US-PAY-026 | AC-PAY-052, 053 | TC-PAY-091..093 | API-PAY-022, 049, 050 | SCR-PAY-009, 021 |
| FEAT-PAY-023 Tổng hợp doanh thu theo sự kiện | Phase 2 | FR-PAY-023 | UC-PAY-025 | US-PAY-027 | AC-PAY-054 | TC-PAY-094, 118 | API-PAY-053 | SCR-PAY-013, 022 |
| FEAT-PAY-024 Thanh quyết toán với ban tổ chức | Phase 2 | FR-PAY-024 | UC-PAY-024 | US-PAY-028 | AC-PAY-055..057 | TC-PAY-095..098 | API-PAY-054..058 | SCR-PAY-013, 023, 024 |
| FEAT-PAY-025 Xuất báo cáo tài chính CSV/Excel | Phase 2 | FR-PAY-025 | UC-PAY-025 | US-PAY-029 | AC-PAY-058, 059 | TC-PAY-099, 100 | API-PAY-059, 060 | SCR-PAY-009, 011, 022, 024, 025 |

### Nhóm D — Vé điện tử và chuyển nhượng

#### MOD-09 TKT — Ticket Issuance & Check-in

[features](../06-modules/09-ticket-checkin/features.md) · [use-cases](../06-modules/09-ticket-checkin/use-cases.md) · [user-stories](../06-modules/09-ticket-checkin/user-stories.md) · [acceptance-criteria](../06-modules/09-ticket-checkin/acceptance-criteria.md) · [test-cases](../06-modules/09-ticket-checkin/test-cases.md) · [api-specification](../06-modules/09-ticket-checkin/api-specification.md) · [ui-ux](../06-modules/09-ticket-checkin/ui-ux.md)

BRQ: BRQ-008..010, 024, 026, 028, 030 · Phase module: 2 · WF-GEN: WF-GEN-013, 015..020, 023, 029, 030

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-TKT-001 Phát hành vé | Phase 2 | FR-TKT-001 | UC-TKT-001 | US-TKT-001 | AC-TKT-001, 002 | TC-TKT-001, 042, 050, 056 | API-TKT-001, 002 | SCR-TKT-001, 002 |
| FEAT-TKT-002 QR Code | Phase 2 (QR tĩnh ký số) / Phase 4 (QR… | FR-TKT-002 | UC-TKT-002 | US-TKT-002, 015 | AC-TKT-003, 004, 025, 060 | TC-TKT-002, 015, 023, 053, 057, 101 | API-TKT-003, 023 | SCR-TKT-002, 012 |
| FEAT-TKT-003 Vé PDF | Phase 2 | FR-TKT-003 | UC-TKT-003 | US-TKT-003 | AC-TKT-005 | TC-TKT-003, 014, 022 | API-TKT-004 | SCR-TKT-002 |
| FEAT-TKT-004 Quản lý chủ sở hữu | Phase 2 | FR-TKT-004 | UC-TKT-008 | US-TKT-004, 005 | AC-TKT-006, 007, 026 | TC-TKT-011, 029, 035, 040 | API-TKT-001, 002, 009, 010, 024 | SCR-TKT-001, 010, 011 |
| FEAT-TKT-005 Kiểm tra vé | Phase 2 | FR-TKT-005 | UC-TKT-004 | US-TKT-006 | AC-TKT-008, 009, 045 | TC-TKT-004, 016..018, 035, 082 | API-TKT-011 | SCR-TKT-005 |
| FEAT-TKT-006 Check-in | Phase 2 | FR-TKT-006 | UC-TKT-004 | US-TKT-007 | AC-TKT-010, 011 | TC-TKT-005, 028, 030, 055 | API-TKT-012, 013 | SCR-TKT-004, 005 |
| FEAT-TKT-007 Chống sử dụng vé nhiều lần | Phase 2 (online) / Phase 2 mở rộng… | FR-TKT-007 | UC-TKT-004, 011 | US-TKT-008 | AC-TKT-012, 013 | TC-TKT-012, 047, 052 | API-TKT-012, 016, 021, 022 | SCR-TKT-005, 007 |
| FEAT-TKT-008 Thu hồi vé | Phase 2 | FR-TKT-008 | UC-TKT-007 | US-TKT-009 | AC-TKT-014, 015 | TC-TKT-008, 031, 039, 043 | API-TKT-008 | SCR-TKT-010, 011 |
| FEAT-TKT-009 Cấp lại vé | Phase 2 (Operator, khách) / Phase 4… | FR-TKT-009 | UC-TKT-006 | US-TKT-010 | AC-TKT-016, 017, 061 | TC-TKT-007, 014, 021, 027, 102 | API-TKT-006, 007 | SCR-TKT-002, 011 |
| FEAT-TKT-010 Chuyển quyền sở hữu | Phase 2 (mở rộng) | FR-TKT-010 | UC-TKT-005, 012 | US-TKT-011, 021 | AC-TKT-018..020, 037..040 | TC-TKT-006, 020, 025, 026, 041, 044, 045, 070..075, 104 | API-TKT-005, 029..032 | SCR-TKT-003, 013 |
| FEAT-TKT-011 Thống kê check-in | Phase 2 | FR-TKT-011 | UC-TKT-010, 017 | US-TKT-012, 014, 025 | AC-TKT-021, 022, 046 | TC-TKT-010, 033, 055, 083 | API-TKT-020, 039 | SCR-TKT-006, 007, 018 |
| FEAT-TKT-012 Cổng & phân công Staff (bổ trợ) | Phase 2 | FR-TKT-012 | UC-TKT-009 | US-TKT-013, 032 | AC-TKT-023, 024, 049 | TC-TKT-009, 017, 028, 087 | API-TKT-013..019, 037, 038 | SCR-TKT-004, 008, 009 |
| FEAT-TKT-013 Thông tin người tham dự | Phase 2 | FR-TKT-013 | UC-TKT-013 | US-TKT-016 | AC-TKT-027, 028 | TC-TKT-060, 061 | API-TKT-025 | SCR-TKT-002 |
| FEAT-TKT-014 Gửi vé qua email | Phase 2 | FR-TKT-014 | — | US-TKT-017 | AC-TKT-029, 030 | TC-TKT-062, 063 | API-TKT-026 | SCR-TKT-001, 002 |
| FEAT-TKT-015 Vé của tôi theo nhóm | Phase 2 | FR-TKT-015 | UC-TKT-008 | US-TKT-018 | AC-TKT-031, 032 | TC-TKT-064, 065 | API-TKT-001, 029 | SCR-TKT-001, 013 |
| FEAT-TKT-016 Chi tiết vé, vị trí ghế, hướng dẫn vào cửa | Phase 2 | FR-TKT-016 | UC-TKT-002, 017 | US-TKT-019 | AC-TKT-033, 034 | TC-TKT-066, 067 | API-TKT-002, 027 | SCR-TKT-002, 014 |
| FEAT-TKT-017 Yêu cầu hoàn vé từ "Vé của tôi" | Phase 2 | FR-TKT-017 | UC-TKT-014 | US-TKT-020 | AC-TKT-035, 036 | TC-TKT-068, 069 | API-PAY-008; API-TKT-028 | SCR-PAY-004; SCR-TKT-002 |
| FEAT-TKT-018 Check-in bằng mã vé thủ công | Phase 2 | FR-TKT-018 | UC-TKT-015 | US-TKT-022 | AC-TKT-041, 042 | TC-TKT-076, 077 | API-TKT-033 | SCR-TKT-015 |
| FEAT-TKT-019 Ngoại lệ check-in có phê duyệt | Phase 2 | FR-TKT-019 | UC-TKT-016 | US-TKT-023, 024 | AC-TKT-043, 044 | TC-TKT-078..081 | API-TKT-034..036 | SCR-TKT-005, 007, 016, 017 |
| FEAT-TKT-020 Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | FR-TKT-020 | UC-TKT-017 | US-TKT-025 | AC-TKT-047, 048 | TC-TKT-067, 084..086 | API-TKT-039..042 | SCR-TKT-005, 007, 014, 018 |
| FEAT-TKT-021 Lịch sử xác thực vé và quét bất thường | Phase 2 | FR-TKT-021 | UC-TKT-017 | US-TKT-026 | AC-TKT-050, 051 | TC-TKT-088, 089 | API-TKT-043, 044, 056 | SCR-TKT-007, 010, 011, 018 |
| FEAT-TKT-022 Tạo và phân loại yêu cầu hỗ trợ | Phase 2 | FR-TKT-022 | UC-TKT-018 | US-TKT-027 | AC-TKT-052, 053 | TC-TKT-090, 091 | API-TKT-045, 049 | SCR-TKT-019, 020, 022 |
| FEAT-TKT-023 Phân công người xử lý hỗ trợ | Phase 2 | FR-TKT-023 | UC-TKT-019 | US-TKT-028 | AC-TKT-054, 055 | TC-TKT-092, 093, 100, 103 | API-TKT-050, 051 | SCR-TKT-022..024 |
| FEAT-TKT-024 Trao đổi và đính kèm bằng chứng | Phase 2 | FR-TKT-024 | UC-TKT-019 | US-TKT-029 | AC-TKT-056 | TC-TKT-094, 095, 103 | API-TKT-047..049 | SCR-TKT-021..024 |
| FEAT-TKT-025 Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | FR-TKT-025 | UC-TKT-018, 019 | US-TKT-027, 029 | AC-TKT-057 | TC-TKT-096 | API-TKT-045, 047, 053; API-TTM-001 | SCR-TKT-020, 023, 024 |
| FEAT-TKT-026 Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 | FR-TKT-026 | UC-TKT-019 | US-TKT-030 | AC-TKT-058 | TC-TKT-097 | API-TKT-046, 047, 052, 053 | SCR-TKT-019, 021..024 |
| FEAT-TKT-027 Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | FR-TKT-027 | UC-TKT-019 | US-TKT-031 | AC-TKT-059 | TC-TKT-098, 099 | API-TKT-053..055 | SCR-TKT-021, 023 |

#### MOD-10 RSL — Ticket Resale Marketplace

[features](../06-modules/10-resale-marketplace/features.md) · [use-cases](../06-modules/10-resale-marketplace/use-cases.md) · [user-stories](../06-modules/10-resale-marketplace/user-stories.md) · [acceptance-criteria](../06-modules/10-resale-marketplace/acceptance-criteria.md) · [test-cases](../06-modules/10-resale-marketplace/test-cases.md) · [api-specification](../06-modules/10-resale-marketplace/api-specification.md) · [ui-ux](../06-modules/10-resale-marketplace/ui-ux.md)

BRQ: BRQ-026, 028, 030 · Phase module: 4 · WF-GEN: WF-GEN-017, 018, 020

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-RSL-001 Đăng bán vé | Phase 4 — lõi | FR-RSL-001 | UC-RSL-001, 003, 006 | US-RSL-001, 002 | AC-RSL-001..004, 007, 031 | TC-RSL-001..004, 006..008, 016, 031, 052 | API-RSL-001, 004, 006 | SCR-RSL-003, 004 |
| FEAT-RSL-002 Tìm kiếm vé bán lại | Phase 4 — lõi | FR-RSL-002 | UC-RSL-002 | US-RSL-003, 020 | AC-RSL-005, 032, 040 | TC-RSL-012, 013, 017, 049, 063 | API-RSL-002, 003 | SCR-RSL-001, 002, 016 |
| FEAT-RSL-003 Thiết lập giới hạn giá | Phase 4 — lõi | FR-RSL-003 | UC-RSL-001, 003 | US-RSL-004, 005 | AC-RSL-003, 006, 007, 031 | TC-RSL-003, 006, 007, 014..016, 031, 052 | API-RSL-007..009, 023 | SCR-RSL-007, 008 |
| FEAT-RSL-004 Khóa vé khi niêm yết | Phase 4 — lõi | FR-RSL-004 | UC-RSL-001, 005, 006, 010 | US-RSL-001, 006 | AC-RSL-001, 008, 029 | TC-RSL-001, 002, 005, 009, 010, 047 | API-RSL-001, 005 | SCR-RSL-003, 004 |
| FEAT-RSL-005 Giữ tiền trung gian (escrow) mô phỏng | Phase 4 — lõi | FR-RSL-005 | UC-RSL-004, 009 | US-RSL-007, 008, 017 | AC-RSL-013, 017 | TC-RSL-023, 024, 029, 030 | API-RSL-011, 015 | SCR-RSL-011 |
| FEAT-RSL-006 Thanh toán mua lại | Phase 4 — lõi | FR-RSL-006 | UC-RSL-002, 004 | US-RSL-009 | AC-RSL-009..012, 014, 030, 032 | TC-RSL-017..022, 025, 048, 050, 055 | API-RSL-010..013 | SCR-RSL-002, 005 |
| FEAT-RSL-007 Chuyển quyền sở hữu | Phase 4 — lõi | FR-RSL-007 | UC-RSL-004 | US-RSL-010 | AC-RSL-015, 047 | TC-RSL-026, 027, 072 | API-RSL-012 | SCR-RSL-006 |
| FEAT-RSL-008 Vô hiệu hóa vé cũ | Phase 4 — lõi | FR-RSL-008 | UC-RSL-004 | US-RSL-011 | AC-RSL-015, 016 | TC-RSL-026..028 | — | SCR-RSL-006 |
| FEAT-RSL-009 Phát hành vé mới | Phase 4 — lõi | FR-RSL-009 | UC-RSL-004 | US-RSL-010 | AC-RSL-015, 016 | TC-RSL-026..028 | — | SCR-RSL-006 |
| FEAT-RSL-010 Hủy listing / hủy giao dịch | Phase 4 — lõi | FR-RSL-010 | UC-RSL-005, 006, 010 | US-RSL-012, 013 | AC-RSL-018..020, 033 | TC-RSL-010, 011, 032..034, 051, 054 | API-RSL-005, 014 | SCR-RSL-004, 005 |
| FEAT-RSL-011 Xử lý tranh chấp | Phase 4 — mở rộng | FR-RSL-011 | UC-RSL-007, 013 | US-RSL-014, 015, 024 | AC-RSL-021..024, 045, 046 | TC-RSL-035..040, 070, 071 | API-RSL-016..020, 024, 025 | SCR-RSL-006, 009..011 |
| FEAT-RSL-012 Phục hồi giao dịch (saga recovery) | Phase 4 — lõi | FR-RSL-012 | UC-RSL-008, 012 | US-RSL-016 | AC-RSL-025..027, 043 | TC-RSL-041..045, 067, 068 | API-RSL-021, 022 | SCR-RSL-012 |
| FEAT-RSL-013 Kiểm tra điều kiện chuyển nhượng | Phase 4 — lõi | FR-RSL-013 | UC-RSL-011 | US-RSL-018 | AC-RSL-034 | TC-RSL-056, 057 | API-RSL-026 | SCR-RSL-003 |
| FEAT-RSL-014 Theo dõi trạng thái và lịch sử giao dịch | Phase 4 — lõi | FR-RSL-014 | — | US-RSL-019 | AC-RSL-039 | TC-RSL-062 | API-RSL-006, 012, 013 | SCR-RSL-004, 006 |
| FEAT-RSL-015 Chính sách chuyển nhượng (số lần, thời hạn, loại vé bị cấm) | Phase 4 — lõi | FR-RSL-015 | UC-RSL-011 | US-RSL-021 | AC-RSL-035..038 | TC-RSL-058..061 | API-RSL-007..009 | SCR-RSL-007, 008 |
| FEAT-RSL-016 Phát hiện hành vi đầu cơ | Phase 4 — mở rộng | FR-RSL-016 | UC-RSL-012 | US-RSL-022 | AC-RSL-041 | TC-RSL-064, 065 | API-RSL-027, 028, 030 | SCR-RSL-013, 014 |
| FEAT-RSL-017 Tạm ngừng giao dịch bất thường | Phase 4 — mở rộng | FR-RSL-017 | UC-RSL-012 | US-RSL-023 | AC-RSL-042..044, 049 | TC-RSL-066..069, 074 | API-RSL-029, 030 | SCR-RSL-004, 014 |
| FEAT-RSL-018 Dashboard chuyển nhượng | Phase 4 — mở rộng | FR-RSL-018 | — | US-RSL-025 | AC-RSL-048 | TC-RSL-073 | API-RSL-023, 031 | SCR-RSL-007, 011, 015 |

### Nhóm E — AI, phân tích và xử lý sự cố

#### MOD-11 AIM — AI & Machine Learning

[features](../06-modules/11-ai-machine-learning/features.md) · [use-cases](../06-modules/11-ai-machine-learning/use-cases.md) · [user-stories](../06-modules/11-ai-machine-learning/user-stories.md) · [acceptance-criteria](../06-modules/11-ai-machine-learning/acceptance-criteria.md) · [test-cases](../06-modules/11-ai-machine-learning/test-cases.md) · [api-specification](../06-modules/11-ai-machine-learning/api-specification.md) · [ui-ux](../06-modules/11-ai-machine-learning/ui-ux.md)

BRQ: BRQ-018, 028, 030, 032 · Phase module: 5 · WF-GEN: WF-GEN-006, 007, 020, 026, 030

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-AIM-001 Thu thập dữ liệu | Phase 5 — lõi | FR-AIM-001 | UC-AIM-001 | US-AIM-001, 002 | AC-AIM-001, 002, 027 | TC-AIM-001..005, 047 | API-AIM-001..003, 009, 010 | SCR-AIM-001, 002 |
| FEAT-AIM-002 Làm sạch dữ liệu | Phase 5 — lõi | FR-AIM-002 | UC-AIM-001 | US-AIM-003 | AC-AIM-003 | TC-AIM-006..008 | API-AIM-001, 003 | SCR-AIM-002 |
| FEAT-AIM-003 Feature Engineering | Phase 5 — lõi | FR-AIM-003 | UC-AIM-002 | US-AIM-004 | AC-AIM-004 | TC-AIM-009, 010 | API-AIM-004, 005 | SCR-AIM-003 |
| FEAT-AIM-004 Huấn luyện mô hình | Phase 5 — lõi | FR-AIM-004 | UC-AIM-003, 012 | US-AIM-005 | AC-AIM-005, 006, 029, 030 | TC-AIM-011..014, 049..053 | API-AIM-006, 009, 010 | SCR-AIM-004 |
| FEAT-AIM-005 Dự báo nhu cầu | Phase 5 — lõi | FR-AIM-005 | UC-AIM-007, 012 | US-AIM-006, 018 | AC-AIM-007, 008, 025, 026, 028..031 | TC-AIM-015..017, 045, 046, 048..054, 057, 058 | API-AIM-015, 016 | SCR-AIM-007 |
| FEAT-AIM-006 Dự báo doanh thu | Phase 5 — lõi | FR-AIM-006 | UC-AIM-007, 012 | US-AIM-007, 019 | AC-AIM-009, 026, 032 | TC-AIM-018, 019, 046, 059 | API-AIM-015, 016 | SCR-AIM-007, 015 |
| FEAT-AIM-007 Dự báo thời điểm bán hết | Phase 5 — lõi | FR-AIM-007 | UC-AIM-007, 012 | US-AIM-008 | AC-AIM-010, 026 | TC-AIM-020, 021, 046 | API-AIM-015, 016 | SCR-AIM-007 |
| FEAT-AIM-008 Phát hiện bất thường | Phase 5 — lõi | FR-AIM-008 | UC-AIM-008, 012 | US-AIM-009, 021 | AC-AIM-011, 012, 034 | TC-AIM-022..024, 061, 090 | API-AIM-015, 017, 018 | SCR-AIM-008 |
| FEAT-AIM-009 Gợi ý sự kiện | Phase 5 — mở rộng | FR-AIM-009 | UC-AIM-005, 009, 012, 014 | US-AIM-010, 011, 020 | AC-AIM-013..015, 030, 033 | TC-AIM-025..029, 050..052, 056, 060 | API-AIM-015, 019, 020, 026 | SCR-AIM-011, 020 |
| FEAT-AIM-010 Phân nhóm khách hàng | Phase 5 — mở rộng | FR-AIM-010 | UC-AIM-007, 010, 012 | US-AIM-012 | AC-AIM-016, 017, 028 | TC-AIM-030..032, 048 | API-AIM-015, 021 | SCR-AIM-009 |
| FEAT-AIM-011 Dự báo bỏ hàng đợi | Phase 5 — mở rộng | FR-AIM-011 | UC-AIM-011, 012 | US-AIM-013 | AC-AIM-018 | TC-AIM-033, 034 | API-AIM-015, 022 | SCR-AIM-010 |
| FEAT-AIM-012 Đánh giá mô hình | Phase 5 — lõi | FR-AIM-012 | UC-AIM-004 | US-AIM-014 | AC-AIM-019, 020 | TC-AIM-035..037 | API-AIM-008, 010, 011, 024 | SCR-AIM-005 |
| FEAT-AIM-013 Quản lý phiên bản mô hình | Phase 5 — lõi | FR-AIM-013 | UC-AIM-005, 006, 012 | US-AIM-015..017, 036 | AC-AIM-021..025, 052 | TC-AIM-038..045, 054, 055, 088 | API-AIM-007, 008, 012..014, 023 | SCR-AIM-004, 006, 012 |
| FEAT-AIM-014 Dự báo lưu lượng truy cập khi mở bán | Phase 5 — mở rộng | FR-AIM-014 | UC-AIM-012, 013 | US-AIM-022 | AC-AIM-035 | TC-AIM-062, 063 | API-AIM-015, 016, 025 | SCR-AIM-007, 016 |
| FEAT-AIM-015 Gợi ý khu vực ngồi | Phase 5 — mở rộng | FR-AIM-015 | UC-AIM-014 | US-AIM-023 | AC-AIM-036 | TC-AIM-064 | API-AIM-027 | SCR-AIM-021 |
| FEAT-AIM-016 Học sở thích chỗ ngồi & tín hiệu cá nhân hóa đề xuất ghế | Phase 5 — mở rộng | FR-AIM-016 | UC-AIM-012, 014 | US-AIM-024 | AC-AIM-037 | TC-AIM-065, 066 | API-AIM-015, 028 | SCR-AIM-021 |
| FEAT-AIM-017 Dự báo tác động khuyến mãi | Phase 5 — mở rộng | FR-AIM-017 | UC-AIM-015 | US-AIM-025 | AC-AIM-038 | TC-AIM-067, 068 | API-AIM-029 | SCR-AIM-019 |
| FEAT-AIM-018 Đánh giá hiệu quả giá vé | Phase 5 — mở rộng | FR-AIM-018 | UC-AIM-015 | US-AIM-026 | AC-AIM-039 | TC-AIM-069 | API-AIM-030 | SCR-AIM-019 |
| FEAT-AIM-019 Dự báo tỷ lệ lấp đầy | Phase 5 — mở rộng | FR-AIM-019 | UC-AIM-012, 013 | US-AIM-027 | AC-AIM-040 | TC-AIM-070 | API-AIM-015, 016 | SCR-AIM-007 |
| FEAT-AIM-020 Bộ phát hiện bất thường nghiệp vụ | Phase 5 — lõi | FR-AIM-020 | UC-AIM-008 | US-AIM-028 | AC-AIM-041, 042 | TC-AIM-071..073, 090 | API-AIM-015, 017, 023 | SCR-AIM-008, 012 |
| FEAT-AIM-021 Cảnh báo rủi ro cho bộ phận vận hành | Phase 5 — lõi | FR-AIM-021 | UC-AIM-008 | US-AIM-029 | AC-AIM-043, 044 | TC-AIM-074..076 | API-AIM-017, 018, 031, 032 | SCR-AIM-008 |
| FEAT-AIM-022 Theo dõi sai số & drift mô hình đang phục vụ | Phase 5 — lõi | FR-AIM-022 | UC-AIM-016 | US-AIM-030 | AC-AIM-045 | TC-AIM-077 | API-AIM-024, 033 | SCR-AIM-005, 018 |
| FEAT-AIM-023 Thuật toán theo quy tắc khi chưa đủ dữ liệu | Phase 5 — lõi | FR-AIM-023 | UC-AIM-013, 016 | US-AIM-031 | AC-AIM-046 | TC-AIM-078, 079 | API-AIM-023, 034 | SCR-AIM-007, 011, 012, 018, 019, 021 |
| FEAT-AIM-024 Khung báo cáo định kỳ (ngày, tuần, tháng) | Phase 5 — lõi | FR-AIM-024 | UC-AIM-017 | US-AIM-032 | AC-AIM-047, 048 | TC-AIM-080..082 | API-AIM-035..039, 046 | SCR-AIM-017 |
| FEAT-AIM-025 Xuất báo cáo CSV, Excel, PDF | Phase 5 — lõi | FR-AIM-025 | UC-AIM-018 | US-AIM-033 | AC-AIM-049 | TC-AIM-083, 084, 089 | API-AIM-040, 041 | SCR-AIM-013..017 |
| FEAT-AIM-026 Dashboard phân tích & tổng kết sau sự kiện | Phase 5 — lõi | FR-AIM-026 | UC-AIM-017, 019 | US-AIM-034, 035 | AC-AIM-048, 050, 051 | TC-AIM-082, 085..087 | API-AIM-042..045 | SCR-AIM-013..016 |

#### MOD-12 RCV — Adaptive Recovery Engine

[features](../06-modules/12-adaptive-recovery/features.md) · [use-cases](../06-modules/12-adaptive-recovery/use-cases.md) · [user-stories](../06-modules/12-adaptive-recovery/user-stories.md) · [acceptance-criteria](../06-modules/12-adaptive-recovery/acceptance-criteria.md) · [test-cases](../06-modules/12-adaptive-recovery/test-cases.md) · [api-specification](../06-modules/12-adaptive-recovery/api-specification.md) · [ui-ux](../06-modules/12-adaptive-recovery/ui-ux.md)

BRQ: BRQ-021, 023, 024, 028, 030, 031 · Phase module: 4 · WF-GEN: WF-GEN-014, 015, 021..024, 029

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-RCV-001 Phát hiện sự cố | Phase 4 | FR-RCV-001 | UC-RCV-001, 013 | US-RCV-001, 002, 037 | AC-RCV-001..003, 051 | TC-RCV-001, 002, 005, 006, 008, 092 | API-RCV-001..005 | SCR-RCV-001..003 |
| FEAT-RCV-002 Phân tích phạm vi ảnh hưởng | Phase 4 | FR-RCV-002 | UC-RCV-002 | US-RCV-003, 021 | AC-RCV-004, 056 | TC-RCV-007, 098 | API-RCV-003, 006 | SCR-RCV-003 |
| FEAT-RCV-003 Xác định khách hàng bị ảnh hưởng | Phase 4 | FR-RCV-003 | UC-RCV-002 | US-RCV-004 | AC-RCV-005 | TC-RCV-009..011 | API-RCV-007 | SCR-RCV-003 |
| FEAT-RCV-004 Tìm ghế thay thế | Phase 4 | FR-RCV-004 | UC-RCV-003 | US-RCV-005 | AC-RCV-006, 052 | TC-RCV-012, 013, 093, 094 | API-RCV-010 | SCR-RCV-004 |
| FEAT-RCV-005 Tái phân bổ ghế | Phase 4 | FR-RCV-005 | UC-RCV-003 | US-RCV-006 | AC-RCV-007, 008, 029, 052 | TC-RCV-015, 016, 050, 093, 094 | API-RCV-008 | SCR-RCV-004 |
| FEAT-RCV-006 Giữ nhóm khách hàng | Phase 4 | FR-RCV-006 | UC-RCV-003 | US-RCV-007 | AC-RCV-009 | TC-RCV-017, 018, 055 | API-RCV-008 | SCR-RCV-004, 008 |
| FEAT-RCV-007 Đề xuất nâng hạng | Phase 4 | FR-RCV-007 | UC-RCV-003, 005 | US-RCV-008, 035 | AC-RCV-010, 047 | TC-RCV-019, 020, 087, 088 | API-RCV-008 | SCR-RCV-004, 008 |
| FEAT-RCV-008 Tính chênh lệch giá | Phase 4 | FR-RCV-008 | UC-RCV-003 | US-RCV-009 | AC-RCV-011 | TC-RCV-021, 022 | API-RCV-009 | SCR-RCV-004, 008 |
| FEAT-RCV-009 Tính chi phí bồi hoàn | Phase 4 | FR-RCV-009 | UC-RCV-003, 005 | US-RCV-010, 036 | AC-RCV-012, 049, 050 | TC-RCV-023, 090, 091 | API-RCV-009, 025 | SCR-RCV-004, 006, 010 |
| FEAT-RCV-010 Tạo nhiều phương án | Phase 4 | FR-RCV-010 | UC-RCV-003 | US-RCV-011 | AC-RCV-013, 050 | TC-RCV-014, 015, 091 | API-RCV-008, 015 | SCR-RCV-004 |
| FEAT-RCV-011 So sánh phương án (kèm dry-run) | Phase 4 | FR-RCV-011 | UC-RCV-004 | US-RCV-012, 017 | AC-RCV-014, 015, 055 | TC-RCV-025..028, 097 | API-RCV-009, 011, 012 | SCR-RCV-004 |
| FEAT-RCV-012 Phê duyệt | Phase 4 | FR-RCV-012 | UC-RCV-005 | US-RCV-013, 014, 017, 035 | AC-RCV-016..018, 030, 047 | TC-RCV-024, 029..034, 087, 088 | API-RCV-009, 013 | SCR-RCV-005, 006 |
| FEAT-RCV-013 Gửi thông báo | Phase 4 | FR-RCV-013 | UC-RCV-006 | US-RCV-015, 034 | AC-RCV-019, 020, 048 | TC-RCV-035..037, 089 | API-RCV-014, 020, 024 | SCR-RCV-007 |
| FEAT-RCV-014 Tiếp nhận phản hồi | Phase 4 | FR-RCV-014 | UC-RCV-007, 008, 023 | US-RCV-016, 033 | AC-RCV-021..023, 045 | TC-RCV-038..042, 084, 085, 099 | API-RCV-017..019 | SCR-RCV-008 |
| FEAT-RCV-015 Tính toán lại | Phase 4 | FR-RCV-015 | UC-RCV-009, 023 | US-RCV-017, 033 | AC-RCV-024, 045, 046 | TC-RCV-044, 084..086, 099 | API-RCV-016 | SCR-RCV-004, 007 |
| FEAT-RCV-016 Phát hành lại vé | Phase 4 | FR-RCV-016 | UC-RCV-010 | US-RCV-018 | AC-RCV-025 | TC-RCV-045, 046 | API-RCV-019 | SCR-RCV-007, 008 |
| FEAT-RCV-017 Hoàn tiền | Phase 4 | FR-RCV-017 | UC-RCV-005, 008, 011 | US-RCV-019, 030, 036 | AC-RCV-026, 049, 053 | TC-RCV-043, 047, 090, 095 | API-RCV-014, 019 | SCR-RCV-007, 008 |
| FEAT-RCV-018 Báo cáo sau sự cố | Phase 4 | FR-RCV-018 | UC-RCV-012 | US-RCV-020 | AC-RCV-027, 028, 054 | TC-RCV-047..049, 096 | API-RCV-021..023 | SCR-RCV-009 |
| FEAT-RCV-019 Phân loại sự cố và mức độ nghiêm trọng | Phase 4 | FR-RCV-019 | UC-RCV-014 | US-RCV-021 | AC-RCV-031 | TC-RCV-061, 062 | API-RCV-026 | SCR-RCV-001..003 |
| FEAT-RCV-020 Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | FR-RCV-020 | UC-RCV-014 | US-RCV-022, 023 | AC-RCV-032, 033 | TC-RCV-063..066 | API-RCV-027..030 | SCR-RCV-001, 003, 011, 012 |
| FEAT-RCV-021 Tạm dừng / mở lại bán vé do sự cố | Phase 4 | FR-RCV-021 | UC-RCV-015 | US-RCV-024 | AC-RCV-034 | TC-RCV-067, 068 | API-RCV-031 | SCR-RCV-003 |
| FEAT-RCV-022 Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | FR-RCV-022 | UC-RCV-016 | US-RCV-025 | AC-RCV-035 | TC-RCV-069, 070 | API-RCV-001, 004, 032 | SCR-RCV-002, 003 |
| FEAT-RCV-023 Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | FR-RCV-023 | UC-RCV-017 | US-RCV-026 | AC-RCV-036 | TC-RCV-071, 072 | API-RCV-001, 004, 008 | SCR-RCV-002..004 |
| FEAT-RCV-024 Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | FR-RCV-024 | UC-RCV-018 | US-RCV-027 | AC-RCV-037, 038 | TC-RCV-073..075 | API-RCV-033 | SCR-RCV-003, 012 |
| FEAT-RCV-025 Thay đổi địa điểm | Phase 4 | FR-RCV-025 | UC-RCV-019 | US-RCV-028 | AC-RCV-039 | TC-RCV-076 | API-RCV-001, 008, 019 | SCR-RCV-002, 004, 008 |
| FEAT-RCV-026 Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | FR-RCV-026 | UC-RCV-020 | US-RCV-029, 030 | AC-RCV-040, 041 | TC-RCV-077..079 | API-RCV-019, 034, 035 | SCR-RCV-006, 008, 013 |
| FEAT-RCV-027 Thanh toán thành công nhưng chưa có vé | Phase 4 | FR-RCV-027 | UC-RCV-021 | US-RCV-031 | AC-RCV-042, 043 | TC-RCV-080..082 | API-RCV-003, 019 | SCR-RCV-003, 008, 014 |
| FEAT-RCV-028 Sai lệch dữ liệu đặt vé | Phase 4 | FR-RCV-028 | UC-RCV-022 | US-RCV-032 | AC-RCV-044 | TC-RCV-083 | API-RCV-036 | SCR-RCV-014 |

### Nhóm F — Kiểm thử và vận hành

#### MOD-13 LAB — Simulation & Performance Laboratory

[features](../06-modules/13-performance-laboratory/features.md) · [use-cases](../06-modules/13-performance-laboratory/use-cases.md) · [user-stories](../06-modules/13-performance-laboratory/user-stories.md) · [acceptance-criteria](../06-modules/13-performance-laboratory/acceptance-criteria.md) · [test-cases](../06-modules/13-performance-laboratory/test-cases.md) · [api-specification](../06-modules/13-performance-laboratory/api-specification.md) · [ui-ux](../06-modules/13-performance-laboratory/ui-ux.md)

BRQ: BRQ-021, 022, 028, 030 · Phase module: 5 · WF-GEN: WF-GEN-028

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-LAB-001 Quản lý kịch bản kiểm thử | Phase 5 (bước 1) | FR-LAB-001 | UC-LAB-001 | US-LAB-001 | AC-LAB-001, 002, 021 | TC-LAB-001, 016, 024, 025, 027 | API-LAB-001..005, 020, 021 | SCR-LAB-002, 009 |
| FEAT-LAB-002 Quản lý dữ liệu giả lập | Phase 5 (bước 1; mở rộng v2: bước 2) | FR-LAB-002 | UC-LAB-002 | US-LAB-002, 021 | AC-LAB-003, 004, 043 | TC-LAB-002, 019..021, 038, 068, 069 | API-LAB-006..008 | SCR-LAB-003 |
| FEAT-LAB-003 Load Testing | Phase 5 (bước 1) | FR-LAB-003 | UC-LAB-003 | US-LAB-003 | AC-LAB-005, 018, 020, 023 | TC-LAB-003, 015, 029, 031, 041, 044 | API-LAB-009..012, 015, 019 | SCR-LAB-004, 005 |
| FEAT-LAB-004 Stress Testing | Phase 5 (bước 2) | FR-LAB-004 | UC-LAB-003, 010 | US-LAB-004, 013 | AC-LAB-006, 019 | TC-LAB-004, 026, 030, 070 | API-LAB-009, 013 | SCR-LAB-004, 005, 010 |
| FEAT-LAB-005 Spike Testing | Phase 5 (bước 1) | FR-LAB-005 | UC-LAB-003, 009 | US-LAB-005 | AC-LAB-007, 017 | TC-LAB-005, 035, 047 | API-LAB-009, 014 | SCR-LAB-004, 005 |
| FEAT-LAB-006 Soak Testing | Phase 5 (bước 2) | FR-LAB-006 | UC-LAB-003, 010 | US-LAB-006, 013 | AC-LAB-008, 019 | TC-LAB-006, 022, 026, 030, 070 | API-LAB-009, 013, 014 | SCR-LAB-004, 005, 010 |
| FEAT-LAB-007 Concurrency Testing | Phase 5 (bước 1) | FR-LAB-007 | UC-LAB-004 | US-LAB-007 | AC-LAB-009, 010, 025 | TC-LAB-007, 008, 023, 040, 049 | API-LAB-009, 015 | SCR-LAB-004, 005 |
| FEAT-LAB-008 Failure Simulation | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ… | FR-LAB-008 | UC-LAB-005, 010 | US-LAB-008, 013, 018 | AC-LAB-011, 019, 035..038 | TC-LAB-009, 026, 030, 045, 060..063, 070 | API-LAB-009, 013, 015, 027 | SCR-LAB-004, 005, 010 |
| FEAT-LAB-009 Algorithm Benchmark | Phase 5 (bước 1) | FR-LAB-009 | UC-LAB-001, 006 | US-LAB-009 | AC-LAB-012, 021 | TC-LAB-010, 024, 025, 027, 037, 039 | API-LAB-009, 015 | SCR-LAB-004, 005, 008 |
| FEAT-LAB-010 Performance Monitoring | Phase 5 (bước 1) | FR-LAB-010 | UC-LAB-007 | US-LAB-010, 019 | AC-LAB-013, 022, 026, 041 | TC-LAB-011, 027, 028, 032, 033, 036, 041..043, 046, 066 | API-LAB-010, 011, 014, 015 | SCR-LAB-001, 005 |
| FEAT-LAB-011 So sánh kết quả | Phase 5 (bước 1) | FR-LAB-011 | UC-LAB-008 | US-LAB-011, 020 | AC-LAB-014, 015, 042 | TC-LAB-012, 013, 018, 037, 048, 067 | API-LAB-016, 018, 026 | SCR-LAB-001, 007 |
| FEAT-LAB-012 Xuất báo cáo | Phase 5 (bước 1) | FR-LAB-012 | UC-LAB-009 | US-LAB-012 | AC-LAB-016, 017, 024 | TC-LAB-014, 017, 034, 035, 047 | API-LAB-017 | SCR-LAB-006 |
| FEAT-LAB-013 Mô phỏng hành vi người dùng ảo (persona mix) | Phase 5 (bước 2) | FR-LAB-013 | UC-LAB-011 | US-LAB-014 | AC-LAB-027..030 | TC-LAB-050..054 | API-LAB-001, 004, 022 | SCR-LAB-002, 004, 005 |
| FEAT-LAB-014 Scalability Testing | Phase 5 (bước 2) | FR-LAB-014 | UC-LAB-003, 010 | US-LAB-015 | AC-LAB-031, 032 | TC-LAB-055..057 | API-LAB-009, 025 | SCR-LAB-002, 004, 005, 011 |
| FEAT-LAB-015 Mô phỏng hủy sự kiện và hoàn tiền hàng loạt | Phase 5 (bước 2) | FR-LAB-015 | UC-LAB-005, 010 | US-LAB-016 | AC-LAB-033, 034 | TC-LAB-058, 059 | API-LAB-009, 027 | SCR-LAB-004..006 |
| FEAT-LAB-016 Giám sát tính đúng: ghế bán trùng và giao dịch ghi trùng | Phase 5 (bước 1) | FR-LAB-016 | UC-LAB-012 | US-LAB-017 | AC-LAB-039, 040 | TC-LAB-064, 065 | API-LAB-015, 023, 024 | SCR-LAB-001, 005, 012 |

#### MOD-14 OPS — Infrastructure & DevOps

[features](../06-modules/14-infrastructure-devops/features.md) · [use-cases](../06-modules/14-infrastructure-devops/use-cases.md) · [user-stories](../06-modules/14-infrastructure-devops/user-stories.md) · [acceptance-criteria](../06-modules/14-infrastructure-devops/acceptance-criteria.md) · [test-cases](../06-modules/14-infrastructure-devops/test-cases.md) · [api-specification](../06-modules/14-infrastructure-devops/api-specification.md) · [ui-ux](../06-modules/14-infrastructure-devops/ui-ux.md)

BRQ: BRQ-022, 028, 030, 031 · Phase module: 1 (cơ bản) → 5 · WF-GEN: WF-GEN-001..003, 006, 007, 011, 013..020, 028

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-OPS-001 Environment Management (Quản lý môi trường) | Phase 1 → Phase 5 (rotate secret theo… | FR-OPS-001 | UC-OPS-001, 019 | US-OPS-001, 027 | AC-OPS-001, 033 | TC-OPS-001, 031, 032, 076 | — | — |
| FEAT-OPS-002 Docker (Đóng gói container) | Phase 1 | FR-OPS-002 | UC-OPS-001 | US-OPS-001 | AC-OPS-002 | TC-OPS-005, 030 | — | — |
| FEAT-OPS-003 CI/CD | Phase 1 (CI) → Phase 2 (E2E, deploy… | FR-OPS-003 | UC-OPS-002..004 | US-OPS-002, 003, 005 | AC-OPS-003 | TC-OPS-003, 006 | — | — |
| FEAT-OPS-004 Database Migration Strategy (Chiến lược migration) | Phase 1 → Phase 2 (rà soát index bảng… | FR-OPS-004 | UC-OPS-001, 003, 004 | US-OPS-003, 004, 028 | AC-OPS-004, 034 | TC-OPS-007, 009, 033, 077 | API-OPS-002 | — |
| FEAT-OPS-005 Cache Strategy (Hạ tầng cache) | Phase 2 (in-process + ETag) → Phase 5… | FR-OPS-005 | — | — | AC-OPS-005 | TC-OPS-011, 012 | — | — |
| FEAT-OPS-006 Message Queue (Chuyển phát thông điệp) | Phase 1 | FR-OPS-006 | — | US-OPS-006 | AC-OPS-006 | TC-OPS-013, 035 | API-OPS-008 | SCR-OPS-001 |
| FEAT-OPS-007 Background Jobs (Tác vụ nền) | Phase 1 | FR-OPS-007 | UC-OPS-006 | US-OPS-006, 008 | AC-OPS-007, 016 | TC-OPS-014..018, 027, 037 | API-OPS-005..008 | SCR-OPS-002, 003 |
| FEAT-OPS-008 Logging (Ghi log) | Phase 1 | FR-OPS-008 | UC-OPS-008 | US-OPS-010 | AC-OPS-008 | TC-OPS-004, 019 | — | — |
| FEAT-OPS-009 Metrics (Chỉ số) | Phase 2 | FR-OPS-009 | UC-OPS-005 | US-OPS-007 | AC-OPS-009, 017 | TC-OPS-029, 035, 037 | API-OPS-003, 004 | SCR-OPS-001 |
| FEAT-OPS-010 Tracing (Truy vết phân tán) | Phase 5 | FR-OPS-010 | UC-OPS-008 | US-OPS-010 | AC-OPS-010 | TC-OPS-020 | — | — |
| FEAT-OPS-011 Health Check (Kiểm tra sức khỏe) | Phase 1 | FR-OPS-011 | UC-OPS-005 | US-OPS-007 | AC-OPS-011, 017 | TC-OPS-010, 021, 035, 037 | API-OPS-001..003 | SCR-OPS-001 |
| FEAT-OPS-012 Alerting (Cảnh báo) | Phase 2 (rule severity P1) → Phase 5… | FR-OPS-012 | UC-OPS-007 | US-OPS-009 | AC-OPS-012, 018 | TC-OPS-022, 023 | — | SCR-OPS-001 |
| FEAT-OPS-013 Backup (Sao lưu) | Phase 2 (`pg_dump`) → Phase 5 (PITR… | FR-OPS-013 | UC-OPS-009 | US-OPS-011, 029 | AC-OPS-013, 035 | TC-OPS-024, 078 | — | — |
| FEAT-OPS-014 Restore (Khôi phục) | Phase 5 | FR-OPS-014 | UC-OPS-009, 018 | US-OPS-011 | AC-OPS-014 | TC-OPS-024, 025 | — | — |
| FEAT-OPS-015 Horizontal Scaling (Mở rộng ngang) | Phase 5 | FR-OPS-015 | UC-OPS-010 | US-OPS-012 | AC-OPS-015 | TC-OPS-026, 034, 036 | — | — |
| FEAT-OPS-016 Reverse Proxy, Load Balancer & API Gateway (Cửa vào hệ thống) | Phase 1 → Phase 5 (cân bằng tải nhiều… | FR-OPS-016 | — | US-OPS-013 | AC-OPS-019 | TC-OPS-038..040 | — | SCR-OPS-004 |
| FEAT-OPS-017 Object Storage (Lưu trữ đối tượng) | Phase 1 (`media`) → Phase 2 (`private`)… | FR-OPS-017 | — | US-OPS-014 | AC-OPS-020 | TC-OPS-041..043 | — | — |
| FEAT-OPS-018 Operations Dashboard (Dashboard vận hành: theo dõi API, database, Redis, hàng đợi) | Phase 2 → Phase 5 | FR-OPS-018 | UC-OPS-017 | US-OPS-015 | AC-OPS-021 | TC-OPS-044..046 | API-OPS-009 | SCR-OPS-004 |
| FEAT-OPS-019 Rate Limiting (Giới hạn tần suất) | Phase 2 → Phase 5 (bucket tập trung) | FR-OPS-019 | UC-OPS-013 | US-OPS-016 | AC-OPS-022 | TC-OPS-047..049 | API-OPS-018, 019 | SCR-OPS-004, 009 |
| FEAT-OPS-020 Administrative Access Control (Kiểm soát truy cập quản trị) | Phase 1 (guard + audit) → Phase 5 (MFA… | FR-OPS-020 | — | US-OPS-017 | AC-OPS-023 | TC-OPS-050..052 | API-OPS-003, 005..011, 013..016, 018..023, 027..029 | — |
| FEAT-OPS-021 Shared Kernel Platform Tables (Bảng nền tảng dùng chung: audit, event log, outbox, idempotency) | Phase 1 | FR-OPS-021 | — | US-OPS-018 | AC-OPS-024 | TC-OPS-053, 054 | — | — |
| FEAT-OPS-022 Feature Flags (Cờ tính năng) | Phase 2 | FR-OPS-022 | UC-OPS-011 | US-OPS-019 | AC-OPS-025 | TC-OPS-055..057 | API-OPS-010..012 | SCR-OPS-007 |
| FEAT-OPS-023 Maintenance Mode (Chế độ bảo trì) | Phase 2 | FR-OPS-023 | UC-OPS-012, 018 | US-OPS-020 | AC-OPS-026 | TC-OPS-058..060 | API-OPS-013..017 | SCR-OPS-008, 013 |
| FEAT-OPS-024 System Limits (Cấu hình giới hạn hệ thống) | Phase 2 | FR-OPS-024 | UC-OPS-013 | US-OPS-021 | AC-OPS-027 | TC-OPS-061, 062 | API-OPS-018, 019 | SCR-OPS-009 |
| FEAT-OPS-025 Disaster Recovery Plan & Recovery Time Tracking (Kế hoạch phục hồi sau sự cố và theo dõi thời gian phục hồi) | Phase 5 | FR-OPS-025 | UC-OPS-018 | US-OPS-022 | AC-OPS-028 | TC-OPS-063, 064 | API-OPS-029 | SCR-OPS-006 |
| FEAT-OPS-026 Notification Channels & Delivery (Kênh gửi, giao và gửi lại thông báo) | Phase 1 (in-app, email) → Phase 2… | FR-OPS-026 | UC-OPS-016 | US-OPS-023 | AC-OPS-029 | TC-OPS-065..067, 079 | API-OPS-027, 028 | SCR-OPS-005, 012 |
| FEAT-OPS-027 Event-driven Notification Dispatch (Phát thông báo theo domain event) | Theo loại thông báo: Phase 1 → Phase 4 | FR-OPS-027 | — | US-OPS-024 | AC-OPS-030 | TC-OPS-067..070 | — | SCR-OPS-005, 012 |
| FEAT-OPS-028 Notification Template Management (Quản lý mẫu thông báo) | Phase 1 (seed, chỉ đọc) → Phase 2… | FR-OPS-028 | UC-OPS-014 | US-OPS-025 | AC-OPS-031 | TC-OPS-071, 072 | API-OPS-020..023 | SCR-OPS-010, 011 |
| FEAT-OPS-029 Notification Inbox (Hộp thông báo và đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | FR-OPS-029 | UC-OPS-015 | US-OPS-026 | AC-OPS-032 | TC-OPS-073..075, 080 | API-OPS-024..026 | SCR-OPS-012 |

### Nhóm G — 6 module đặc trưng của V-TICKET 2.0

#### MOD-15 GSO — Global Seat Optimization

[features](../06-modules/15-global-seat-optimization/features.md) · [use-cases](../06-modules/15-global-seat-optimization/use-cases.md) · [user-stories](../06-modules/15-global-seat-optimization/user-stories.md) · [acceptance-criteria](../06-modules/15-global-seat-optimization/acceptance-criteria.md) · [test-cases](../06-modules/15-global-seat-optimization/test-cases.md) · [api-specification](../06-modules/15-global-seat-optimization/api-specification.md) · [ui-ux](../06-modules/15-global-seat-optimization/ui-ux.md)

BRQ: BRQ-015, 023, 028, 030 · Phase module: 3 · WF-GEN: WF-GEN-010, 021, 022, 027

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-GSO-001 Gom yêu cầu phân bổ | Phase 3 (nguồn LOTTERY: Phase 4) | FR-GSO-001 | UC-GSO-001..003, 009, 010 | US-GSO-001..003 | AC-GSO-001..006, 034, 035, 048 | 18 TC: GSO 18 | API-GSO-001, 002, 006..009 | SCR-GSO-001, 003, 004 |
| FEAT-GSO-002 Tạo danh sách phương án | Phase 3 | FR-GSO-002 | UC-GSO-004, 006 | US-GSO-004, 026 | AC-GSO-007, 008, 039 | TC-GSO-015..017, 057, 064..066 | API-GSO-016 | SCR-GSO-005 |
| FEAT-GSO-003 Tối ưu nhiều nhóm khách hàng | Phase 3 | FR-GSO-003 | UC-GSO-004, 006, 008, 009 | US-GSO-005, 017, 026 | AC-GSO-009, 010, 033, 036, 039 | TC-GSO-018..022, 054, 058, 062..066 | API-GSO-010..012, 016 | SCR-GSO-005, 006 |
| FEAT-GSO-004 Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | Phase 3 | FR-GSO-004 | UC-GSO-002, 004, 008 | US-GSO-003, 006, 020 | AC-GSO-011, 012, 036, 037 | TC-GSO-023..025, 062, 063, 084 | API-GSO-007, 010 | SCR-GSO-004, 005 |
| FEAT-GSO-005 Tối ưu doanh thu theo chính sách | Phase 3 | FR-GSO-005 | UC-GSO-002, 004 | US-GSO-007, 027 | AC-GSO-013, 047 | TC-GSO-026, 081 | API-GSO-007, 010, 024 | SCR-GSO-004, 005 |
| FEAT-GSO-006 Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | Phase 3 | FR-GSO-006 | UC-GSO-001, 004 | US-GSO-001, 008, 020 | AC-GSO-014, 015, 037 | TC-GSO-027, 028, 084 | API-GSO-001, 007 | SCR-GSO-001, 004 |
| FEAT-GSO-007 Hạn chế ghế lẻ | Phase 3 | FR-GSO-007 | UC-GSO-002, 004 | US-GSO-009, 028 | AC-GSO-016, 038 | TC-GSO-029, 030, 085 | API-GSO-007, 010 | SCR-GSO-004, 005 |
| FEAT-GSO-008 Đảm bảo ngân sách | Phase 3 | FR-GSO-008 | UC-GSO-001, 004, 006 | US-GSO-001, 010 | AC-GSO-017, 018 | TC-GSO-031, 032 | API-GSO-001, 013 | SCR-GSO-001, 002 |
| FEAT-GSO-009 Kiểm soát tính công bằng | Phase 3 | FR-GSO-009 | UC-GSO-002, 004, 010 | US-GSO-011 | AC-GSO-019, 020 | TC-GSO-033..035 | API-GSO-007, 010 | SCR-GSO-004, 005 |
| FEAT-GSO-010 So sánh chiến lược phân bổ | Phase 3 (PoC-05) | FR-GSO-010 | UC-GSO-004, 008 | US-GSO-012, 025 | AC-GSO-021..023, 036, 046 | TC-GSO-036..040, 060, 062, 063, 082 | API-GSO-017, 018 | SCR-GSO-007, 011 |
| FEAT-GSO-011 Timeout và Fallback | Phase 3 | FR-GSO-011 | UC-GSO-002, 005, 009, 011 | US-GSO-013, 016 | AC-GSO-024..026 | TC-GSO-041..044, 056 | API-GSO-007, 015, 019, 020 | SCR-GSO-006, 008 |
| FEAT-GSO-012 Commit kết quả (hold ALLOCATION) | Phase 3 | FR-GSO-012 | UC-GSO-003, 004, 006, 009 | US-GSO-014, 017, 026 | AC-GSO-027..029, 034, 039, 048 | TC-GSO-045..049, 055, 064..066, 083 | API-GSO-013, 014 | SCR-GSO-005, 006 |
| FEAT-GSO-013 Khách xem/xác nhận kết quả phân bổ | Phase 3 | FR-GSO-013 | UC-GSO-007 | US-GSO-015 | AC-GSO-030..032 | TC-GSO-050..053 | API-GSO-003..005 | SCR-GSO-002 |
| FEAT-GSO-014 Phân tích kho ghế trống và cấu trúc dãy | Phase 3 | FR-GSO-014 | UC-GSO-012 | US-GSO-018 | AC-GSO-040 | TC-GSO-067, 068 | API-GSO-021 | SCR-GSO-009, 011 |
| FEAT-GSO-015 Phân tích nhu cầu theo nhóm | Phase 3 | FR-GSO-015 | UC-GSO-012 | US-GSO-019 | AC-GSO-041 | TC-GSO-069, 070 | API-GSO-022 | SCR-GSO-009, 011 |
| FEAT-GSO-016 Cân bằng lấp đầy giữa các khu vực | Phase 3 | FR-GSO-016 | UC-GSO-002, 004 | US-GSO-021 | AC-GSO-042 | TC-GSO-071, 072 | API-GSO-006, 007, 010, 024 | SCR-GSO-004, 005, 010 |
| FEAT-GSO-017 Hồ sơ trọng số mục tiêu | Phase 3 | FR-GSO-017 | UC-GSO-013 | US-GSO-022 | AC-GSO-043 | TC-GSO-073..075 | API-GSO-023..025 | SCR-GSO-010 |
| FEAT-GSO-018 Chạy thử trước khi áp dụng | Phase 3 | FR-GSO-018 | UC-GSO-002, 003, 014 | US-GSO-023 | AC-GSO-044 | TC-GSO-076..078 | API-GSO-017, 018, 026 | SCR-GSO-007, 011 |
| FEAT-GSO-019 Đánh giá kết quả tối ưu | Phase 3 | FR-GSO-019 | UC-GSO-015 | US-GSO-024 | AC-GSO-045 | TC-GSO-079, 080 | API-GSO-027 | SCR-GSO-005, 011, 012 |

#### MOD-16 FAE — Fair Access Engine

[features](../06-modules/16-fair-access-engine/features.md) · [use-cases](../06-modules/16-fair-access-engine/use-cases.md) · [user-stories](../06-modules/16-fair-access-engine/user-stories.md) · [acceptance-criteria](../06-modules/16-fair-access-engine/acceptance-criteria.md) · [test-cases](../06-modules/16-fair-access-engine/test-cases.md) · [api-specification](../06-modules/16-fair-access-engine/api-specification.md) · [ui-ux](../06-modules/16-fair-access-engine/ui-ux.md)

BRQ: BRQ-013, 028, 030 · Phase module: 4 · WF-GEN: WF-GEN-005, 007, 008, 026

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-FAE-001 FIFO | Phase 4 | FR-FAE-001 | UC-FAE-001, 006 | US-FAE-001 | AC-FAE-001, 002 | TC-FAE-001, 002, 039 | API-FAE-008, 020, 022 | SCR-FAE-001, 006 |
| FEAT-FAE-002 Lottery | Phase 4 | FR-FAE-002 | UC-FAE-003..005, 011, 012 | US-FAE-002, 003, 014 | AC-FAE-003..005 | TC-FAE-003..005, 007, 009, 037, 038, 040 | API-FAE-008..015, 021 | SCR-FAE-001, 003..005, 009 |
| FEAT-FAE-003 Weighted Lottery | Phase 4 | FR-FAE-003 | UC-FAE-001, 003, 004 | US-FAE-004 | AC-FAE-006, 007 | TC-FAE-010, 011 | API-FAE-001, 003, 008, 013, 017 | SCR-FAE-001..003 |
| FEAT-FAE-004 Time Window | Phase 4 | FR-FAE-004 | UC-FAE-001, 006, 023 | US-FAE-005, 028 | AC-FAE-008, 009, 047 | TC-FAE-012, 013, 039, 081 | API-FAE-008, 015, 020, 047 | SCR-FAE-001, 005, 006, 018 |
| FEAT-FAE-005 Priority Queue | Phase 4 | FR-FAE-005 | UC-FAE-001, 006 | US-FAE-006 | AC-FAE-010, 011 | TC-FAE-014, 015 | API-FAE-008, 020, 022 | SCR-FAE-001, 006 |
| FEAT-FAE-006 Quota Allocation | Phase 4 | FR-FAE-006 | UC-FAE-001, 007, 015 | US-FAE-007, 018 | AC-FAE-012, 013, 031 | TC-FAE-016..019, 059, 060 | API-FAE-003, 008, 021, 023 | SCR-FAE-001, 006, 011 |
| FEAT-FAE-007 Hybrid Queue | Phase 4 | FR-FAE-007 | UC-FAE-001, 006 | US-FAE-008 | AC-FAE-014, 015 | TC-FAE-020, 021 | API-FAE-001, 003, 008, 020 | SCR-FAE-001, 002 |
| FEAT-FAE-008 Cấu hình chính sách | Phase 4 | FR-FAE-008 | UC-FAE-001, 002, 008, 023 | US-FAE-009, 010, 028 | AC-FAE-016..018, 048 | TC-FAE-022..025, 027, 046, 082 | API-FAE-001..008, 022, 047 | SCR-FAE-001, 006, 018 |
| FEAT-FAE-009 Mô phỏng chính sách | Phase 4 | FR-FAE-009 | UC-FAE-009 | US-FAE-011 | AC-FAE-019, 020 | TC-FAE-028, 029 | API-FAE-017, 018 | SCR-FAE-002 |
| FEAT-FAE-010 Đánh giá tính công bằng | Phase 4 | FR-FAE-010 | UC-FAE-010, 020, 022, 024 | US-FAE-012, 026, 027 | AC-FAE-021, 022, 045, 046 | TC-FAE-030..032, 079, 080 | API-FAE-018 | SCR-FAE-002, 007, 017, 019 |
| FEAT-FAE-011 Kiểm toán kết quả | Phase 4 | FR-FAE-011 | UC-FAE-005, 011, 012 | US-FAE-003, 013, 014 | AC-FAE-005, 023..025 | TC-FAE-008, 009, 033, 034, 036 | API-FAE-015, 016, 019 | SCR-FAE-005, 008, 009 |
| FEAT-FAE-012 Giới hạn mua theo tài khoản, sự kiện và nhiều đơn | Phase 4 | FR-FAE-012 | UC-FAE-013, 014 | US-FAE-015, 016 | AC-FAE-026..028 | TC-FAE-050..055 | API-FAE-024..027, 037 | SCR-FAE-010, 016, 018 |
| FEAT-FAE-013 Giới hạn lượt giữ ghế và phiên mua đồng thời | Phase 4 | FR-FAE-013 | UC-FAE-013, 014 | US-FAE-017 | AC-FAE-029, 030 | TC-FAE-056..058 | API-FAE-024, 025, 027, 028 | SCR-FAE-010, 016 |
| FEAT-FAE-014 Quyền mua thành viên và nhóm khách | Phase 4 | FR-FAE-014 | UC-FAE-015 | US-FAE-018 | AC-FAE-031, 032 | TC-FAE-059..061 | API-FAE-021, 029..031 | SCR-FAE-011, 016, 018 |
| FEAT-FAE-015 Phát hiện hành vi lạm dụng | Phase 4 | FR-FAE-015 | UC-FAE-016, 024 | US-FAE-019, 020 | AC-FAE-033..035, 037 | TC-FAE-062..066, 069 | API-FAE-032, 033, 043..045 | SCR-FAE-012, 013, 017 |
| FEAT-FAE-016 Chấm điểm rủi ro | Phase 4 | FR-FAE-016 | UC-FAE-016, 017, 024 | US-FAE-020 | AC-FAE-036, 037 | TC-FAE-067..069 | API-FAE-033..035, 043..045 | SCR-FAE-012, 013, 017 |
| FEAT-FAE-017 Xác minh bổ sung và tạm hạn chế | Phase 4 | FR-FAE-017 | UC-FAE-013, 017, 018 | US-FAE-021, 022 | AC-FAE-038, 039 | TC-FAE-070..072 | API-FAE-027, 028, 035..038 | SCR-FAE-013, 016 |
| FEAT-FAE-018 Khiếu nại và xem xét lại | Phase 4 | FR-FAE-018 | UC-FAE-019, 020 | US-FAE-023, 024 | AC-FAE-040, 041 | TC-FAE-073..075 | API-FAE-039..042, 048 | SCR-FAE-014, 015, 020 |
| FEAT-FAE-019 Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | Phase 4 | FR-FAE-019 | UC-FAE-013, 021 | US-FAE-025 | AC-FAE-042, 043 | TC-FAE-076, 077 | API-FAE-020, 027 | SCR-FAE-006, 012 |
| FEAT-FAE-020 So sánh hiệu quả chính sách công bằng | Phase 4 | FR-FAE-020 | UC-FAE-022 | US-FAE-026 | AC-FAE-044 | TC-FAE-078 | API-FAE-046 | SCR-FAE-002, 019 |

#### MOD-17 FRG — Predictive Seat Fragmentation

[features](../06-modules/17-predictive-seat-fragmentation/features.md) · [use-cases](../06-modules/17-predictive-seat-fragmentation/use-cases.md) · [user-stories](../06-modules/17-predictive-seat-fragmentation/user-stories.md) · [acceptance-criteria](../06-modules/17-predictive-seat-fragmentation/acceptance-criteria.md) · [test-cases](../06-modules/17-predictive-seat-fragmentation/test-cases.md) · [api-specification](../06-modules/17-predictive-seat-fragmentation/api-specification.md) · [ui-ux](../06-modules/17-predictive-seat-fragmentation/ui-ux.md)

BRQ: BRQ-018, 028, 030 · Phase module: 3 · WF-GEN: WF-GEN-009, 010, 022, 027

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-FRG-001 Phát hiện cụm ghế trống | Phase 3 | FR-FRG-001 | UC-FRG-001, 002, 008, 012 | US-FRG-001, 009, 011..013, 017 | AC-FRG-001..003, 022..024, 031 | TC-FRG-001, 002, 035, 037, 043, 050, 051, 061 | API-FRG-001..005, 012, 013, 015, 016 | SCR-FRG-001, 006, 007 |
| FEAT-FRG-002 Phát hiện ghế lẻ | Phase 3 | FR-FRG-002 | UC-FRG-002, 008, 012 | US-FRG-002, 009, 017 | AC-FRG-004..006, 022, 025 | TC-FRG-005, 006, 008, 009, 043, 052 | API-FRG-003..005, 012, 013 | SCR-FRG-001, 006 |
| FEAT-FRG-003 Phân tích quy mô nhóm khách hàng | Phase 3 (mô hình MOD-11: Phase 5) | FR-FRG-003 | UC-FRG-003, 012 | US-FRG-003, 016 | AC-FRG-007, 008, 026 | TC-FRG-013, 014, 053, 054 | API-FRG-006, 017 | SCR-FRG-003 |
| FEAT-FRG-004 Dự báo khả năng bán ghế | Phase 3 | FR-FRG-004 | UC-FRG-004 | US-FRG-004, 013 | AC-FRG-009, 010 | TC-FRG-016..018 | API-FRG-007 | SCR-FRG-003 |
| FEAT-FRG-005 Dự báo doanh thu bị mất | Phase 3 | FR-FRG-005 | UC-FRG-004 | US-FRG-005, 010 | AC-FRG-011, 012 | TC-FRG-019, 033 | API-FRG-007, 014 | SCR-FRG-003 |
| FEAT-FRG-006 Đánh giá ảnh hưởng của từng lượt đặt | Phase 3 | FR-FRG-006 | UC-FRG-005, 009 | US-FRG-006, 014; US-SSA-027 | AC-FRG-013..015, 027, 028 | TC-FRG-021..025, 047, 055..057, 071 | API-FRG-008, 018 | SCR-FRG-005 |
| FEAT-FRG-007 Heatmap rủi ro | Phase 3 | FR-FRG-007 | UC-FRG-006, 008 | US-FRG-007, 009, 017 | AC-FRG-016, 017, 029 | TC-FRG-026, 027, 058 | API-FRG-004, 009, 012, 013 | SCR-FRG-002, 006 |
| FEAT-FRG-008 Đề xuất phương án tối ưu | Phase 3 | FR-FRG-008 | UC-FRG-007, 008 | US-FRG-008 | AC-FRG-018, 019 | TC-FRG-028..030 | API-FRG-010, 011, 013 | SCR-FRG-004 |
| FEAT-FRG-009 Năng lực phục vụ nhóm 2–6 người | Phase 3 | FR-FRG-009 | UC-FRG-002, 012 | US-FRG-012, 013, 016 | AC-FRG-025, 030, 031 | TC-FRG-052, 059..061 | API-FRG-004, 015 | SCR-FRG-001, 009 |
| FEAT-FRG-010 Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | FR-FRG-010 | UC-FRG-010 | US-FRG-013 | AC-FRG-032, 033 | TC-FRG-062..064, 073 | API-FRG-020, 021 | SCR-FRG-001, 002, 008 |
| FEAT-FRG-011 Đề xuất vị trí thay thế | Phase 3 | FR-FRG-011 | UC-FRG-009 | US-FRG-014 | AC-FRG-028, 034, 035 | TC-FRG-056, 057, 065..067 | API-FRG-019 | SCR-FRG-005 |
| FEAT-FRG-012 So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN… | FR-FRG-012 | UC-FRG-011 | US-FRG-015 | AC-FRG-036, 037 | TC-FRG-068..070 | API-FRG-022 | SCR-FRG-009 |

#### MOD-18 REC — Explainable Seat Recommendation

[features](../06-modules/18-explainable-recommendation/features.md) · [use-cases](../06-modules/18-explainable-recommendation/use-cases.md) · [user-stories](../06-modules/18-explainable-recommendation/user-stories.md) · [acceptance-criteria](../06-modules/18-explainable-recommendation/acceptance-criteria.md) · [test-cases](../06-modules/18-explainable-recommendation/test-cases.md) · [api-specification](../06-modules/18-explainable-recommendation/api-specification.md) · [ui-ux](../06-modules/18-explainable-recommendation/ui-ux.md)

BRQ: BRQ-017, 028, 030 · Phase module: 3 · WF-GEN: WF-GEN-009

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-REC-001 Thiết lập sở thích | Phase 3 | FR-REC-001 | UC-REC-001, 004 | US-REC-001, 012 | AC-REC-001, 002, 024 | TC-REC-001..003, 036 | API-REC-001..003 | SCR-REC-004 |
| FEAT-REC-002 Thiết lập trọng số | Phase 3 | FR-REC-002 | UC-REC-002, 003, 012 | US-REC-002, 003, 013 | AC-REC-003..005 | TC-REC-005..009 | API-REC-002, 004, 010..013, 019 | SCR-REC-004, 005 |
| FEAT-REC-003 Xếp hạng ghế | Phase 3 | FR-REC-003 | UC-REC-004 | US-REC-004, 012 | AC-REC-006..008 | TC-REC-004, 010..013, 016 | API-REC-004, 006 | SCR-REC-001 |
| FEAT-REC-004 Top-K Recommendation | Phase 3 | FR-REC-004 | UC-REC-004, 007, 010 | US-REC-005, 011, 014 | AC-REC-009..011, 021, 022, 024 | TC-REC-017..021, 036, 040, 041, 050 | API-REC-004, 005, 009, 017 | SCR-REC-001, 007 |
| FEAT-REC-005 Phân tích điểm số | Phase 3 (đánh giá offline: Phase 5) | FR-REC-005 | UC-REC-005, 009, 014 | US-REC-006, 010, 023 | AC-REC-012, 013, 023, 038 | TC-REC-022, 023, 026, 038, 070 | API-REC-004, 007, 014..016, 021 | SCR-REC-002, 006, 009 |
| FEAT-REC-006 Giải thích kết quả | Phase 3 | FR-REC-006 | UC-REC-005 | US-REC-007, 015 | AC-REC-014, 015, 025..028 | TC-REC-024, 025, 053..057, 071 | API-REC-004, 007, 018 | SCR-REC-001, 002, 004 |
| FEAT-REC-007 So sánh phương án | Phase 3 | FR-REC-007 | UC-REC-006 | US-REC-008, 017 | AC-REC-016, 017, 031 | TC-REC-027, 028, 060 | API-REC-008 | SCR-REC-003 |
| FEAT-REC-008 Tính toán lại theo thời gian thực | Phase 3 | FR-REC-008 | UC-REC-007, 008 | US-REC-009 | AC-REC-018..020 | TC-REC-029..032, 044 | API-REC-005 | SCR-REC-001 |
| FEAT-REC-009 Giải thích khi không tìm được ghế phù hợp | Phase 3 | FR-REC-009 | UC-REC-011 | US-REC-016 | AC-REC-029, 030 | TC-REC-058, 059 | API-REC-004 | SCR-REC-001 |
| FEAT-REC-010 Điều chỉnh ưu tiên và tính lại kết quả | Phase 3 | FR-REC-010 | UC-REC-012 | US-REC-018 | AC-REC-032, 033 | TC-REC-061..063 | API-REC-019 | SCR-REC-001, 003 |
| FEAT-REC-011 Phân tích What-if | Phase 3 | FR-REC-011 | UC-REC-013 | US-REC-019..022 | AC-REC-034..037 | TC-REC-064..067, 069 | API-REC-020 | SCR-REC-008 |

#### MOD-19 TWN — Event Digital Twin

[features](../06-modules/19-event-digital-twin/features.md) · [use-cases](../06-modules/19-event-digital-twin/use-cases.md) · [user-stories](../06-modules/19-event-digital-twin/user-stories.md) · [acceptance-criteria](../06-modules/19-event-digital-twin/acceptance-criteria.md) · [test-cases](../06-modules/19-event-digital-twin/test-cases.md) · [api-specification](../06-modules/19-event-digital-twin/api-specification.md) · [ui-ux](../06-modules/19-event-digital-twin/ui-ux.md)

BRQ: BRQ-020, 021, 023, 028, 030 · Phase module: 5 · WF-GEN: WF-GEN-027

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-TWN-001 Tạo kịch bản mô phỏng | Phase 5 | FR-TWN-001 | UC-TWN-001, 004 | US-TWN-001, 024 | AC-TWN-001, 002, 023, 027, 028 | TC-TWN-001, 013, 020, 024..026, 028, 032, 037, 050, 059, 061, 062 | API-TWN-001..006 | SCR-TWN-001..003 |
| FEAT-TWN-002 Cấu hình hành vi người dùng | Phase 5 | FR-TWN-002 | UC-TWN-001 | US-TWN-002, 026 | AC-TWN-003, 004, 031 | TC-TWN-002, 012, 023, 066, 067 | API-TWN-007 | SCR-TWN-002 |
| FEAT-TWN-003 Mô phỏng bán vé | Phase 5 | FR-TWN-003 | UC-TWN-002 | US-TWN-003 | AC-TWN-005, 006, 024, 025 | TC-TWN-003, 026, 033, 036, 039, 040, 042..044, 051, 054, 057 | API-TWN-009..011, 016, 017 | SCR-TWN-001, 003..005 |
| FEAT-TWN-004 Mô phỏng hàng đợi | Phase 5 | FR-TWN-004 | UC-TWN-001, 002 | US-TWN-004, 026 | AC-TWN-007, 032 | TC-TWN-004, 068, 069 | API-TWN-004, 009 | SCR-TWN-002, 004 |
| FEAT-TWN-005 Mô phỏng doanh thu | Phase 5 | FR-TWN-005 | UC-TWN-002 | US-TWN-005 | AC-TWN-008 | TC-TWN-005 | API-TWN-011, 017 | SCR-TWN-005 |
| FEAT-TWN-006 Mô phỏng thay đổi giá | Phase 5 | FR-TWN-006 | UC-TWN-001 | US-TWN-006 | AC-TWN-009 | TC-TWN-006 | API-TWN-004 | SCR-TWN-002 |
| FEAT-TWN-007 Mô phỏng sự cố | Phase 5 | FR-TWN-007 | UC-TWN-001, 004, 005 | US-TWN-007, 015, 025 | AC-TWN-010..012, 023, 036 | TC-TWN-007, 014, 024..026, 028, 035, 046, 052, 056, 074 | API-TWN-008, 022 | SCR-TWN-002, 004, 005 |
| FEAT-TWN-008 Mô phỏng thay đổi sơ đồ | Phase 5 | FR-TWN-008 | UC-TWN-001 | US-TWN-008 | AC-TWN-013 | TC-TWN-011, 018 | API-TWN-004, 005 | SCR-TWN-002 |
| FEAT-TWN-009 Điều chỉnh tốc độ mô phỏng | Phase 5 | FR-TWN-009 | UC-TWN-003 | US-TWN-009 | AC-TWN-014 | TC-TWN-030 | API-TWN-014 | SCR-TWN-004 |
| FEAT-TWN-010 Pause/Resume | Phase 5 | FR-TWN-010 | UC-TWN-003 | US-TWN-010 | AC-TWN-015, 016, 026 | TC-TWN-034, 038, 041, 045, 048, 053, 055, 060 | API-TWN-012, 013, 015 | SCR-TWN-004 |
| FEAT-TWN-011 Random Seed | Phase 5 | FR-TWN-011 | UC-TWN-002, 008 | US-TWN-011 | AC-TWN-017, 018 | TC-TWN-016, 022, 029, 031, 049 | API-TWN-009, 011 | SCR-TWN-003..005 |
| FEAT-TWN-012 So sánh kịch bản | Phase 5 | FR-TWN-012 | UC-TWN-006 | US-TWN-012 | AC-TWN-019, 020, 045 | TC-TWN-008, 015, 021, 058, 091 | API-TWN-018 | SCR-TWN-001, 006 |
| FEAT-TWN-013 What-if Analysis | Phase 5 | FR-TWN-013 | UC-TWN-007 | US-TWN-013 | AC-TWN-021 | TC-TWN-009, 017 | API-TWN-019 | SCR-TWN-007 |
| FEAT-TWN-014 Xuất báo cáo | Phase 5 | FR-TWN-014 | UC-TWN-008 | US-TWN-014 | AC-TWN-022, 046 | TC-TWN-010, 019, 027, 047, 092 | API-TWN-020, 021, 033 | SCR-TWN-008 |
| FEAT-TWN-015 Tập khách hàng giả lập | Phase 5 | FR-TWN-015 | UC-TWN-001 | US-TWN-016 | AC-TWN-029, 030 | TC-TWN-063..065 | API-TWN-004, 023 | SCR-TWN-002 |
| FEAT-TWN-016 Mô phỏng thay đổi sức chứa (tăng/giảm) | Phase 5 | FR-TWN-016 | UC-TWN-001 | US-TWN-017 | AC-TWN-033, 034 | TC-TWN-070, 071 | API-TWN-004 | SCR-TWN-002, 005 |
| FEAT-TWN-017 Mô phỏng chiến lược tối ưu ghế | Phase 5 | FR-TWN-017 | UC-TWN-001, 007 | US-TWN-018 | AC-TWN-035 | TC-TWN-072, 073 | API-TWN-004, 019 | SCR-TWN-002, 005, 006 |
| FEAT-TWN-018 Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | FR-TWN-018 | UC-TWN-009 | US-TWN-019 | AC-TWN-037 | TC-TWN-075, 076 | API-TWN-025..027, 033 | SCR-TWN-010 |
| FEAT-TWN-019 Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | FR-TWN-019 | UC-TWN-009 | US-TWN-020 | AC-TWN-038 | TC-TWN-077..079 | API-TWN-010, 024, 025, 027 | SCR-TWN-003, 009, 010 |
| FEAT-TWN-020 Đề xuất cấu hình phù hợp | Phase 5 | FR-TWN-020 | UC-TWN-009 | US-TWN-021 | AC-TWN-039 | TC-TWN-080, 081 | API-TWN-025, 027 | SCR-TWN-010 |
| FEAT-TWN-021 Lịch sử mô phỏng | Phase 5 | FR-TWN-021 | UC-TWN-009 | US-TWN-022 | AC-TWN-040 | TC-TWN-082 | API-TWN-026, 028 | SCR-TWN-011 |
| FEAT-TWN-022 Chuyển cấu hình được phê duyệt sang sự kiện thật | Phase 5 | FR-TWN-022 | UC-TWN-010 | US-TWN-023 | AC-TWN-041..044 | TC-TWN-083..090, 093 | API-TWN-029..032, 034 | SCR-TWN-005, 012 |

#### MOD-20 TTM — Transaction Time Machine

[features](../06-modules/20-transaction-time-machine/features.md) · [use-cases](../06-modules/20-transaction-time-machine/use-cases.md) · [user-stories](../06-modules/20-transaction-time-machine/user-stories.md) · [acceptance-criteria](../06-modules/20-transaction-time-machine/acceptance-criteria.md) · [test-cases](../06-modules/20-transaction-time-machine/test-cases.md) · [api-specification](../06-modules/20-transaction-time-machine/api-specification.md) · [ui-ux](../06-modules/20-transaction-time-machine/ui-ux.md)

BRQ: BRQ-025, 028, 030 · Phase module: 5 · WF-GEN: WF-GEN-015, 020, 025, 029

| Feature | Phase | FR | UC | US | AC | TC | API | SCR |
|---|---|---|---|---|---|---|---|---|
| FEAT-TTM-001 Event Timeline | Phase 5 | FR-TTM-001 | UC-TTM-001 | US-TTM-001, 019, 022 | AC-TTM-001, 002, 027 | TC-TTM-001..003, 053, 057..059 | API-TTM-001 | SCR-TTM-002 |
| FEAT-TTM-002 Transaction Search | Phase 5 | FR-TTM-002 | UC-TTM-001 | US-TTM-002, 014, 022 | AC-TTM-003, 004, 027 | TC-TTM-004..007, 046, 057..059 | API-TTM-002 | SCR-TTM-001 |
| FEAT-TTM-003 State Snapshot | Phase 5 | FR-TTM-003 | UC-TTM-002 | US-TTM-003 | AC-TTM-005 | TC-TTM-008, 009 | API-TTM-003, 004 | SCR-TTM-002 |
| FEAT-TTM-004 State Reconstruction | Phase 5 | FR-TTM-004 | UC-TTM-002 | US-TTM-004, 023 | AC-TTM-006, 007, 042 | TC-TTM-010..013, 050, 090, 091 | API-TTM-005 | SCR-TTM-002 |
| FEAT-TTM-005 State Comparison | Phase 5 | FR-TTM-005 | UC-TTM-003 | US-TTM-005, 023 | AC-TTM-008, 033 | TC-TTM-014, 015, 070, 071 | API-TTM-006 | SCR-TTM-003 |
| FEAT-TTM-006 Event Replay | Phase 5 | FR-TTM-006 | UC-TTM-004 | US-TTM-006, 007, 009 | AC-TTM-009..011 | TC-TTM-016..021, 048, 051 | API-TTM-007..009 | SCR-TTM-004 |
| FEAT-TTM-007 Root Cause Analysis | Phase 5 | FR-TTM-007 | UC-TTM-005, 011 | US-TTM-007 | AC-TTM-012, 038 | TC-TTM-022, 080..082, 094 | API-TTM-010, 033 | SCR-TTM-004, 011 |
| FEAT-TTM-008 Distributed Tracing | Phase 5 | FR-TTM-008 | UC-TTM-005 | US-TTM-008 | AC-TTM-013 | TC-TTM-023, 024 | API-TTM-011 | SCR-TTM-005 |
| FEAT-TTM-009 Mô phỏng phương án thay thế | Phase 5 | FR-TTM-009 | UC-TTM-006 | US-TTM-009 | AC-TTM-014 | TC-TTM-025, 026 | API-TTM-012 | SCR-TTM-004 |
| FEAT-TTM-010 Compensating Transaction | Phase 5 | FR-TTM-010 | UC-TTM-007..009 | US-TTM-010, 011, 025 | AC-TTM-015..019, 024, 039 | 20 TC: TTM 20 | API-TTM-013..017, 022, 023 | SCR-TTM-006, 007 |
| FEAT-TTM-011 Recovery History | Phase 5 | FR-TTM-011 | UC-TTM-010 | US-TTM-012 | AC-TTM-020 | TC-TTM-039, 040 | API-TTM-018 | SCR-TTM-008 |
| FEAT-TTM-012 Audit Trail | Phase 5 | FR-TTM-012 | UC-TTM-010 | US-TTM-013, 014, 024 | AC-TTM-021..023, 040, 041 | TC-TTM-041..043, 087..089 | API-TTM-019..021, 037 | SCR-TTM-009, SCR-ACC-032 |
| FEAT-TTM-013 Danh mục lịch sử giao dịch | Phase 5 | FR-TTM-013 | UC-TTM-001 | US-TTM-015 | AC-TTM-025, 026 | TC-TTM-054..056 | API-TTM-001, 024 | SCR-TTM-002, 014 |
| FEAT-TTM-014 Ngữ cảnh tại thời điểm | Phase 5 | FR-TTM-014 | UC-TTM-012 | US-TTM-016 | AC-TTM-028..030 | TC-TTM-060..065 | API-TTM-025 | SCR-TTM-011, 012 |
| FEAT-TTM-015 Đối chiếu dữ liệu xuyên module | Phase 5 | FR-TTM-015 | UC-TTM-013 | US-TTM-017 | AC-TTM-031, 032 | TC-TTM-066..069 | API-TTM-026, 027 | SCR-TTM-013 |
| FEAT-TTM-016 Mô phỏng lại giao dịch cô lập | Phase 5 | FR-TTM-016 | UC-TTM-014 | US-TTM-018 | AC-TTM-034, 035 | TC-TTM-072..074 | API-TTM-007, 008 | SCR-TTM-004, 011 |
| FEAT-TTM-017 Phát hiện bước lỗi | Phase 5 | FR-TTM-017 | UC-TTM-011 | US-TTM-019, 020 | AC-TTM-036 | TC-TTM-075..077 | API-TTM-031 | SCR-TTM-011 |
| FEAT-TTM-018 Xác định phạm vi ảnh hưởng | Phase 5 | FR-TTM-018 | UC-TTM-011 | US-TTM-020 | AC-TTM-037 | TC-TTM-078, 079 | API-TTM-032 | SCR-TTM-011 |
| FEAT-TTM-019 Hồ sơ điều tra & báo cáo điều tra | Phase 5 | FR-TTM-019 | UC-TTM-011 | US-TTM-021 | AC-TTM-038, 043 | TC-TTM-080..082, 092..094 | API-TTM-028..030, 033..036 | SCR-TTM-010, 011 |

## 5. Đặc tả v2 → FEAT

Nguồn: bảng "Ánh xạ đặc tả v2" trong `features.md` của từng module (mỗi gạch đầu dòng của mục IV đặc tả xuất hiện một lần). Script đối chiếu **từng gạch đầu dòng** của mục IV trong [product-specification-v2.md](product-specification-v2.md) với cột gạch đầu dòng của bảng ánh xạ (so khớp văn bản đã chuẩn hóa).

### 5.1. Độ phủ theo module

| Module (đặc tả) | Gạch đầu dòng §IV | Khớp với dòng ánh xạ | Dòng ánh xạ | Dòng có FEAT | Đã có | Mở rộng | Mới | Khác | FEAT được ánh xạ / FEAT hiệu lực |
|---|---|---|---|---|---|---|---|---|---|
| M01 → MOD-01 ACC | 48 | 48 | 57 | 57 | 23 | 12 | 16 | 6 | 29/29 |
| M02 → MOD-02 EVT | 84 | 84 | 84 | 83 | 21 | 16 | 46 | 1 | 34/35 |
| M03 → MOD-03 MAP | 71 | 71 | 71 | 71 | 31 | 10 | 30 | 0 | 38/39 |
| M04 → MOD-04 BKG | 44 | 44 | 45 | 44 | 16 | 16 | 12 | 1 | 28/29 |
| M05 → MOD-05 WRM | 34 | 34 | 34 | 34 | 18 | 8 | 8 | 0 | 17/18 |
| M06 → MOD-06 SSA | 22 | 22 | 32 | 32 | 7 | 7 | 18 | 0 | 15/18 |
| M07 → MOD-07 PRC | 29 | 29 | 29 | 29 | 3 | 10 | 16 | 0 | 22/25 |
| M08 → MOD-08 PAY | 54 | 54 | 54 | 54 | 18 | 16 | 20 | 0 | 25/25 |
| M09 → MOD-09 TKT | 45 | 45 | 57 | 57 | 20 | 8 | 29 | 0 | 27/27 |
| M10 → MOD-10 RSL | 33 | 33 | 33 | 33 | 19 | 5 | 8 | 1 | 17/18 |
| M11 → MOD-11 AIM | 30 | 30 | 42 | 42 | 12 | 5 | 17 | 8 | 23/26 |
| M12 → MOD-12 RCV | 48 | 48 | 49 | 49 | 22 | 12 | 15 | 0 | 26/28 |
| M13 → MOD-13 LAB | 35 | 35 | 35 | 35 | 18 | 9 | 8 | 0 | 13/16 |
| M14 → MOD-14 OPS | 45 | 45 | 60 | 60 | 25 | 3 | 32 | 0 | 29/29 |
| M15 → MOD-15 GSO | 22 | 20 | 22 | 22 | 2 | 13 | 7 | 0 | 15/19 |
| M16 → MOD-16 FAE | 30 | 30 | 30 | 30 | 4 | 8 | 18 | 0 | 17/20 |
| M17 → MOD-17 FRG | 15 | 14 | 14 | 14 | 3 | 7 | 4 | 0 | 9/12 |
| M18 → MOD-18 REC | 27 | 21 | 22 | 22 | 7 | 9 | 6 | 0 | 9/11 |
| M19 → MOD-19 TWN | 28 | 28 | 33 | 33 | 13 | 10 | 10 | 0 | 19/22 |
| M20 → MOD-20 TTM | 35 | 35 | 44 | 44 | 14 | 11 | 19 | 0 | 15/19 |
| **Tổng** | **779** | **770** | **847** | **845** | **296** | **195** | **339** | **17** | **427/465** |

- *Gạch đầu dòng §IV*: số dòng `- …` trong mục chi tiết của module ở đặc tả (kể cả dòng thuộc ví dụ minh họa). *Dòng ánh xạ* có thể nhiều hơn vì module thêm dòng cho mục V (chức năng dùng chung), bảng trạng thái hoặc ví dụ; có thể ít hơn khi nhiều dòng ví dụ được gộp thành một dòng.
- *Khác*: dòng ánh xạ có độ phủ không thuộc ba mức Đã có / Mở rộng / Mới (ví dụ "Thuộc module khác → MOD-08", "Không áp dụng").
- *FEAT được ánh xạ / FEAT hiệu lực*: số feature hiệu lực của module xuất hiện ít nhất một lần trong bảng ánh xạ; feature không xuất hiện là chức năng nền/kỹ thuật bổ sung ngoài gạch đầu dòng của đặc tả (liệt kê ở §5.3).

### 5.2. Mục đặc tả → FEAT

| Mục đặc tả | Module | Dòng ánh xạ | FEAT |
|---|---|---|---|
| 1.1 | MOD-01 ACC | 12 | FEAT-ACC-001..008, 017, 018 |
| 1.2 | MOD-01 ACC | 8 | FEAT-ACC-011, 018..021 |
| 1.3 | MOD-01 ACC | 6 | FEAT-ACC-009, 010, 022, 023 |
| 1.4 | MOD-01 ACC | 8 | FEAT-ACC-012..014, 024, 028 |
| 1.5 | MOD-01 ACC | 8 | FEAT-ACC-014, 025, 026 |
| 1.6 | MOD-01 ACC | 6 | FEAT-ACC-015, 016, 027, 029 |
| V.4 | MOD-01 ACC | 9 | FEAT-ACC-012, 028, 029 |
| 2.1 | MOD-02 EVT | 14 | FEAT-EVT-012, 017..020 |
| 2.2 | MOD-02 EVT | 18 | FEAT-EVT-001..003, 010..015, 021..024 |
| 2.3 | MOD-02 EVT | 11 | FEAT-EVT-004, 005, 025, 026 |
| 2.4 | MOD-02 EVT | 9 | FEAT-EVT-005..007, 013, 014, 027 |
| 2.5 | MOD-02 EVT | 13 | FEAT-EVT-006, 008, 009, 028..030 |
| 2.6 | MOD-02 EVT | 9 | FEAT-EVT-010, 031 |
| 2.7 | MOD-02 EVT | 10 | FEAT-EVT-032..035 |
| 3.1 | MOD-03 MAP | 20 | FEAT-MAP-001..006, 008..011, 026..028 |
| 3.2 | MOD-03 MAP | 15 | FEAT-MAP-012..017, 029, 030 |
| 3.3 | MOD-03 MAP | 10 | FEAT-MAP-007, 010, 011, 031, 032 |
| 3.4 | MOD-03 MAP | 8 | FEAT-MAP-018, 025, 033 |
| 3.5 | MOD-03 MAP | 8 | FEAT-MAP-019..021, 023, 026, 034, 035 |
| 3.6 | MOD-03 MAP | 10 | FEAT-MAP-013, 024, 036..039 |
| 4.1 | MOD-04 BKG | 7 | FEAT-BKG-006, 009, 016, 018..021 |
| 4.2 | MOD-04 BKG | 11 | FEAT-BKG-002..005, 009..011, 013, 022 |
| 4.3 | MOD-04 BKG | 9 | FEAT-BKG-002, 003, 007, 023..026 |
| 4.4 | MOD-04 BKG | 10 | FEAT-BKG-005, 007..009, 027, 028 |
| 4.5 | MOD-04 BKG | 7 | FEAT-BKG-011..015 |
| Trạng thái ghế | MOD-04 BKG | 1 | FEAT-BKG-006, 014, 016, 017, 029 |
| 5.1 | MOD-05 WRM | 11 | FEAT-WRM-001..004, 007, 013, 014 |
| 5.2 | MOD-05 WRM | 8 | FEAT-WRM-005, 006, 009, 011, 012, 015 |
| 5.3 | MOD-05 WRM | 7 | FEAT-WRM-002, 009, 016..018 |
| 5.4 | MOD-05 WRM | 8 | FEAT-WRM-009, 010 |
| 6.1 | MOD-06 SSA | 11 | FEAT-SSA-001..003, 005, 009, 014 |
| 6.2 | MOD-06 SSA | 8 | FEAT-SSA-015, 016 |
| 6.3 | MOD-06 SSA | 11 | FEAT-FRG-006; FEAT-SSA-001, 004..009, 016..018 |
| 6.4 | MOD-06 SSA | 2 | FEAT-SSA-010 |
| 7.1 | MOD-07 PRC | 10 | FEAT-PRC-001, 005, 009, 011, 012, 015, 016 |
| 7.2 | MOD-07 PRC | 8 | FEAT-PRC-002..004, 017..019 |
| 7.3 | MOD-07 PRC | 5 | FEAT-PRC-006, 007, 020, 021 |
| 7.4 | MOD-07 PRC | 6 | FEAT-PRC-007, 022..026 |
| 8.1 | MOD-08 PAY | 8 | FEAT-PAY-001, 012, 014, 015 |
| 8.2 | MOD-08 PAY | 11 | FEAT-PAY-002, 016..019 |
| 8.3 | MOD-08 PAY | 11 | FEAT-PAY-005..007, 013, 020, 021 |
| 8.4 | MOD-08 PAY | 9 | FEAT-PAY-003, 004, 008..010, 022 |
| 8.5 | MOD-08 PAY | 9 | FEAT-PAY-008, 011, 023..025 |
| Quy tắc | MOD-08 PAY | 6 | FEAT-PAY-005, 010, 014, 018 |
| 9.1 | MOD-09 TKT | 10 | FEAT-TKT-001..004, 008, 009, 013, 014 |
| 9.2 | MOD-09 TKT | 10 | FEAT-TKT-010, 015..017 |
| 9.3 | MOD-09 TKT | 12 | FEAT-TKT-005..007, 018, 019 |
| 9.4 | MOD-09 TKT | 7 | FEAT-TKT-011, 012, 020 |
| 9.5 | MOD-09 TKT | 6 | FEAT-TKT-002, 007, 008, 010, 021 |
| V.2 | MOD-09 TKT | 12 | FEAT-TKT-022..027 |
| 10.1 | MOD-10 RSL | 8 | FEAT-RSL-001, 004, 005, 010, 013, 014 |
| 10.2 | MOD-10 RSL | 8 | FEAT-RSL-002, 006, 009, 014 |
| 10.3 | MOD-10 RSL | 9 | FEAT-RSL-004..009, 012 |
| 10.4 | MOD-10 RSL | 8 | FEAT-RSL-003, 011, 015..017 |
| 11.1 | MOD-11 AIM | 6 | FEAT-AIM-005, 007, 014 |
| 11.2 | MOD-11 AIM | 5 | FEAT-AIM-009, 015, 016 |
| 11.3 | MOD-11 AIM | 5 | FEAT-AIM-006, 017..019 |
| 11.4 | MOD-11 AIM | 5 | FEAT-AIM-008, 020, 021 |
| 11.5 | MOD-11 AIM | 9 | FEAT-AIM-001, 002, 004, 012, 013, 022, 023 |
| V.3 | MOD-11 AIM | 12 | FEAT-AIM-024..026 |
| 12.1 | MOD-12 RCV | 10 | FEAT-RCV-001, 002, 018..021 |
| 12.2 | MOD-12 RCV | 11 | FEAT-RCV-001, 022..028 |
| 12.3 | MOD-12 RCV | 8 | FEAT-RCV-002, 003, 006, 009 |
| 12.4 | MOD-12 RCV | 9 | FEAT-RCV-004..010 |
| 12.5 | MOD-12 RCV | 10 | FEAT-RCV-009, 013..017 |
| Ví dụ | MOD-12 RCV | 1 | FEAT-RCV-010, 015, 023 |
| 13.1 | MOD-13 LAB | 9 | FEAT-LAB-002, 007, 013 |
| 13.2 | MOD-13 LAB | 6 | FEAT-LAB-003..007, 014 |
| 13.3 | MOD-13 LAB | 9 | FEAT-LAB-008, 015 |
| 13.4 | MOD-13 LAB | 11 | FEAT-LAB-008, 010, 011, 016 |
| 14.1 | MOD-14 OPS | 12 | FEAT-OPS-001, 002, 004..007, 015..017 |
| 14.2 | MOD-14 OPS | 9 | FEAT-OPS-002, 003 |
| 14.3 | MOD-14 OPS | 10 | FEAT-OPS-008..012, 018 |
| 14.4 | MOD-14 OPS | 8 | FEAT-OPS-001, 019..024 |
| 14.5 | MOD-14 OPS | 6 | FEAT-OPS-013, 014, 025 |
| V.1 | MOD-14 OPS | 15 | FEAT-OPS-026..029 |
| 15.F1 | MOD-15 GSO | 1 | FEAT-GSO-014 |
| 15.F2 | MOD-15 GSO | 1 | FEAT-GSO-014 |
| 15.F3 | MOD-15 GSO | 1 | FEAT-GSO-015 |
| 15.F4 | MOD-15 GSO | 1 | FEAT-GSO-001..003 |
| 15.F5 | MOD-15 GSO | 1 | FEAT-GSO-004 |
| 15.F6 | MOD-15 GSO | 1 | FEAT-GSO-006 |
| 15.F7 | MOD-15 GSO | 1 | FEAT-GSO-007 |
| 15.F8 | MOD-15 GSO | 1 | FEAT-GSO-016 |
| 15.F9 | MOD-15 GSO | 1 | FEAT-GSO-005 |
| 15.F10 | MOD-15 GSO | 1 | FEAT-GSO-010 |
| 15.F11 | MOD-15 GSO | 1 | FEAT-GSO-017 |
| 15.F12 | MOD-15 GSO | 1 | FEAT-GSO-018 |
| 15.F13 | MOD-15 GSO | 1 | FEAT-GSO-019 |
| 15.EX | MOD-15 GSO | 1 | FEAT-GSO-003, 004 |
| 15.C | MOD-15 GSO | 1 | FEAT-GSO-002, 003, 012 |
| 15.A1 | MOD-15 GSO | 1 | FEAT-GSO-010, 014, 015 |
| 15.A2 | MOD-15 GSO | 1 | FEAT-GSO-010 |
| 15.A3 | MOD-15 GSO | 1 | FEAT-GSO-010, 016 |
| 15.A4 | MOD-15 GSO | 1 | FEAT-GSO-010 |
| 15.A5 | MOD-15 GSO | 1 | FEAT-GSO-010 |
| 15.A6 | MOD-15 GSO | 1 | FEAT-GSO-003, 010, 017 |
| 15.A7 | MOD-15 GSO | 1 | FEAT-GSO-003, 010 |
| 16.1 | MOD-16 FAE | 8 | FEAT-FAE-005, 006, 008, 012..014 |
| 16.2 | MOD-16 FAE | 9 | FEAT-FAE-015..018 |
| 16.3 | MOD-16 FAE | 6 | FEAT-FAE-001, 002, 004, 006, 008, 014, 019 |
| 16.4 | MOD-16 FAE | 7 | FEAT-FAE-009, 010, 018, 020 |
| 17.1 | MOD-17 FRG | 1 | FEAT-FRG-002 |
| 17.2 | MOD-17 FRG | 1 | FEAT-FRG-001 |
| 17.3 | MOD-17 FRG | 1 | FEAT-FRG-001 |
| 17.4 | MOD-17 FRG | 1 | FEAT-FRG-001 |
| 17.5 | MOD-17 FRG | 1 | FEAT-FRG-002 |
| 17.6 | MOD-17 FRG | 1 | FEAT-FRG-009 |
| 17.7 | MOD-17 FRG | 1 | FEAT-FRG-001 |
| 17.8 | MOD-17 FRG | 1 | FEAT-FRG-006 |
| 17.9 | MOD-17 FRG | 1 | FEAT-FRG-003 |
| 17.10 | MOD-17 FRG | 1 | FEAT-FRG-010 |
| 17.11 | MOD-17 FRG | 1 | FEAT-FRG-011 |
| 17.12 | MOD-17 FRG | 1 | FEAT-FRG-007 |
| 17.13 | MOD-17 FRG | 1 | FEAT-FRG-012 |
| Ví dụ | MOD-17 FRG | 1 | FEAT-FRG-006, 011 |
| 18.1 | MOD-18 REC | 9 | FEAT-REC-001, 003, 005, 006, 009 |
| 18.2 | MOD-18 REC | 8 | FEAT-REC-002, 007, 010 |
| 18.3 | MOD-18 REC | 5 | FEAT-REC-006, 011 |
| 19.1 | MOD-19 TWN | 9 | FEAT-TWN-001, 002, 015 |
| 19.2 | MOD-19 TWN | 11 | FEAT-TWN-001, 003, 004, 006..008, 013, 016, 017 |
| 19.3 | MOD-19 TWN | 5 | FEAT-TWN-005, 012, 013 |
| 19.4 | MOD-19 TWN | 8 | FEAT-TWN-012, 014, 018..022 |
| 20.1 | MOD-20 TTM | 10 | FEAT-TTM-001, 012, 013 |
| 20.2 | MOD-20 TTM | 10 | FEAT-TTM-001, 002 |
| 20.3 | MOD-20 TTM | 8 | FEAT-TTM-004, 005, 014, 015 |
| 20.4 | MOD-20 TTM | 7 | FEAT-TTM-001, 006, 007, 010, 016..019 |
| V.5 | MOD-20 TTM | 9 | FEAT-TTM-012 |

### 5.3. Khoảng trống ánh xạ đặc tả

**Gạch đầu dòng đặc tả không khớp dòng ánh xạ nào (9):**

| Module | Mục | Gạch đầu dòng | Ghi chú |
|---|---|---|---|
| MOD-15 GSO | M15 | Nhóm thứ nhất muốn mua 4 vé | Dòng của ví dụ minh họa; được gộp ở dòng ánh xạ `15.EX` (FEAT-GSO-003, 004) |
| MOD-15 GSO | M15 | Nhóm thứ hai muốn mua 6 vé | Dòng của ví dụ minh họa; được gộp ở dòng ánh xạ `15.EX` (FEAT-GSO-003, 004) |
| MOD-17 FRG | M17 | Ghế được chọn | Dòng chú giải ký hiệu màu của ví dụ minh họa sơ đồ; không có dòng ánh xạ riêng |
| MOD-18 REC | 18.3 | Ngồi liền nhau đủ 4 người | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |
| MOD-18 REC | 18.3 | Tổng giá 4.600.000đ | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |
| MOD-18 REC | 18.3 | Thấp hơn ngân sách 400.000đ | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |
| MOD-18 REC | 18.3 | Khoảng cách tới sân khấu 18m | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |
| MOD-18 REC | 18.3 | Góc nhìn lệch 8° | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |
| MOD-18 REC | 18.3 | Không tạo thêm ghế đơn lẻ | Dòng của giao diện kết quả minh họa; được gộp ở dòng ánh xạ "Giao diện kết quả minh họa" mục 18.3 |

**Dòng ánh xạ không có FEAT của module (2):**

| Module | Mục | Gạch đầu dòng | Xử lý ghi trong bảng ánh xạ |
|---|---|---|---|
| MOD-02 EVT | 2.3 | Quản lý lối đi | Thuộc module khác → MOD-03 (`map_elements` loại lối đi, domain-model §2) |
| MOD-04 BKG | 4.4 | Yêu cầu hoàn vé | Thuộc module khác → MOD-08 (bảng `refunds` thuộc PAY theo domain-model §2; FEAT-PAY-005/006, API-PAY-008, SCR-PAY-004)… |

**Feature hiệu lực không xuất hiện trong bảng ánh xạ (38):**

| Module | Số | Feature |
|---|---|---|
| MOD-02 EVT | 1 | FEAT-EVT-016 |
| MOD-03 MAP | 1 | FEAT-MAP-022 |
| MOD-04 BKG | 1 | FEAT-BKG-001 |
| MOD-05 WRM | 1 | FEAT-WRM-008 |
| MOD-06 SSA | 3 | FEAT-SSA-011..013 |
| MOD-07 PRC | 3 | FEAT-PRC-008, 013, 014 |
| MOD-10 RSL | 1 | FEAT-RSL-018 |
| MOD-11 AIM | 3 | FEAT-AIM-003, 010, 011 |
| MOD-12 RCV | 2 | FEAT-RCV-011, 012 |
| MOD-13 LAB | 3 | FEAT-LAB-001, 009, 012 |
| MOD-15 GSO | 4 | FEAT-GSO-008, 009, 011, 013 |
| MOD-16 FAE | 3 | FEAT-FAE-003, 007, 011 |
| MOD-17 FRG | 3 | FEAT-FRG-004, 005, 008 |
| MOD-18 REC | 2 | FEAT-REC-004, 008 |
| MOD-19 TWN | 3 | FEAT-TWN-009..011 |
| MOD-20 TTM | 4 | FEAT-TTM-003, 008, 009, 011 |

## 6. WF01–WF30 → WF-GEN → module

Nguồn: [07-workflows/README.md §3](../07-workflows/README.md) (cột Module theo đặc tả) và dòng *Module* trong bảng tổng quan của từng file `wfNN-*.md` (module tham gia, kể cả module hỗ trợ). *FEAT truy vết* là số mã FEAT hiện có được trích trong file workflow. Ba luồng tổng thể (§VII đặc tả) ở [overall-flows.md](../07-workflows/overall-flows.md).

| Spec | WF-GEN | Workflow | Module (đặc tả) | Module tham gia | Phase | FEAT truy vết |
|---|---|---|---|---|---|---|
| WF01 | [WF-GEN-001](../07-workflows/wf01-account-registration.md) | Đăng ký và xác thực tài khoản | MOD-01 | MOD-01, MOD-14 | 1 | 10 |
| WF02 | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md) | Đăng ký và phê duyệt tổ chức | MOD-01 | MOD-01, MOD-02, MOD-14 | 1 | 3 |
| WF03 | [WF-GEN-003](../07-workflows/wf03-event-creation-review.md) | Tạo và kiểm duyệt sự kiện | MOD-01, MOD-02 | MOD-01, MOD-02, MOD-03, MOD-07, MOD-14 | 1 | 7 |
| WF04 | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | Tạo địa điểm và thiết kế sơ đồ ghế | MOD-02, MOD-03 | MOD-01, MOD-02, MOD-03 | 1 | 5 |
| WF05 | [WF-GEN-005](../07-workflows/wf05-sales-configuration.md) | Cấu hình và mở bán vé | MOD-02, MOD-03, MOD-07 | MOD-01, MOD-02, MOD-03, MOD-04, MOD-05, MOD-07, MOD-16 | 1 (bảng giá tĩnh: 2; giá động: 4) | 13 |
| WF06 | [WF-GEN-006](../07-workflows/wf06-event-discovery.md) | Tìm kiếm và khám phá sự kiện | MOD-02, MOD-11 | MOD-01, MOD-02, MOD-07, MOD-11, MOD-14 | 1 (gợi ý AI: 5) | 1 |
| WF07 | [WF-GEN-007](../07-workflows/wf07-waiting-room.md) | Tham gia phòng chờ | MOD-05, MOD-16 | MOD-01, MOD-02, MOD-04, MOD-05, MOD-11, MOD-14, MOD-16 | 2 (công bằng: 4) | 8 |
| WF08 | [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md) | Chọn ghế thủ công | MOD-03, MOD-04 | MOD-03, MOD-04, MOD-05, MOD-07, MOD-16 | 2 (viewer sơ đồ: 1) | 12 |
| WF09 | [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md) | Đề xuất ghế tự động | MOD-06, MOD-17, MOD-18 | MOD-03, MOD-04, MOD-05, MOD-06, MOD-07, MOD-17, MOD-18 | 3 | 7 |
| WF10 | [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) | Tối ưu phân bổ ghế toàn cục | MOD-06, MOD-15, MOD-17 | MOD-04, MOD-05, MOD-06, MOD-08, MOD-15, MOD-17 | 3 | 11 |
| WF11 | [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md) | Giữ ghế và giải phóng ghế | MOD-04 | MOD-04, MOD-05, MOD-07, MOD-14 | 2 | 15 |
| WF12 | [WF-GEN-012](../07-workflows/wf12-order-voucher.md) | Tạo đơn hàng và áp dụng voucher | MOD-02, MOD-04, MOD-07 | MOD-02, MOD-04, MOD-07, MOD-08 | 2 (lát cắt giá tĩnh + voucher cơ bản; PRC đầy đủ: 4) | 16 |
| WF13 | [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md) | Thanh toán và phát hành vé | MOD-04, MOD-08, MOD-09 | MOD-04, MOD-07, MOD-08, MOD-09, MOD-14 | 2 | 17 |
| WF14 | [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) | Thanh toán thành công khi hết hạn giữ ghế | MOD-04, MOD-08, MOD-12 | MOD-04, MOD-08, MOD-12, MOD-14 | 2 (MOD-12: 4) | 13 |
| WF15 | [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) | Thanh toán thành công nhưng chưa có vé | MOD-08, MOD-09, MOD-12, MOD-20 | MOD-04, MOD-08, MOD-09, MOD-12, MOD-14, MOD-20 | 2 (MOD-12: 4, MOD-20: 5) | 23 |
| WF16 | [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md) | Hủy đơn và hoàn vé | MOD-04, MOD-08, MOD-09 | MOD-02, MOD-04, MOD-07, MOD-08, MOD-09, MOD-14 | 2 | 10 |
| WF17 | [WF-GEN-017](../07-workflows/wf17-ticket-transfer.md) | Chuyển nhượng vé | MOD-08, MOD-09, MOD-10 | MOD-02, MOD-08, MOD-09, MOD-10, MOD-14 | 4 | 22 |
| WF18 | [WF-GEN-018](../07-workflows/wf18-ticket-gift.md) | Tặng vé | MOD-09, MOD-10 | MOD-01, MOD-02, MOD-08, MOD-09, MOD-10, MOD-14 | 2 (MOD-10: 4) | 7 |
| WF19 | [WF-GEN-019](../07-workflows/wf19-checkin.md) | Check-in tại sự kiện | MOD-09 | MOD-01, MOD-02, MOD-09, MOD-14 | 2 | 12 |
| WF20 | [WF-GEN-020](../07-workflows/wf20-used-ticket-handling.md) | Xử lý vé đã được sử dụng | MOD-09, MOD-20 | MOD-01, MOD-08, MOD-09, MOD-10, MOD-11, MOD-14, MOD-20 | 2 (MOD-20: 5) | 21 |
| WF21 | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) | Thay đổi sơ đồ sau khi bán vé | MOD-03, MOD-12, MOD-15 | MOD-03, MOD-12, MOD-15 | 4 (phát hiện tác động: 1) | 10 |
| WF22 | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | Tái phân bổ ghế hàng loạt | MOD-12, MOD-15, MOD-17 | MOD-12, MOD-15, MOD-17 | 4 (dry-run MOD-19: 5) | 14 |
| WF23 | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | Hoãn hoặc hủy sự kiện | MOD-02, MOD-08, MOD-09, MOD-12 | MOD-02, MOD-08, MOD-09, MOD-12 | 2 (chưa có vé: 1; MOD-12: 4) | 9 |
| WF24 | [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) | Hoàn tiền hàng loạt | MOD-08, MOD-12 | MOD-08, MOD-12 | 2 (nguồn MOD-12: 4; đo 10.000: 5) | 10 |
| WF25 | [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) | Đối soát và thanh quyết toán | MOD-08, MOD-20 | MOD-08, MOD-20 | 2 (MOD-20: 5) | 18 |
| WF26 | [WF-GEN-026](../07-workflows/wf26-anomaly-detection.md) | Phát hiện hành vi bất thường | MOD-11, MOD-16 | MOD-11, MOD-16 | 4 (mô hình AIM: 5) | 12 |
| WF27 | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | Mô phỏng chiến lược bán vé | MOD-07, MOD-15, MOD-17, MOD-19 | MOD-07, MOD-15, MOD-17, MOD-19 | 5 | 29 |
| WF28 | [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md) | Kiểm thử tải và phục hồi sự cố | MOD-13, MOD-14 | MOD-13, MOD-14 | 5 (khung kiểm thử, giám sát cơ bản: 1) | 14 |
| WF29 | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | Truy vết giao dịch và xử lý khiếu nại | MOD-12, MOD-20, MOD-09 | MOD-09, MOD-12, MOD-20 | 5 (hỗ trợ khách hàng: 2) | 18 |
| WF30 | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | Tổng kết và phân tích sau sự kiện | MOD-02, MOD-08, MOD-09, MOD-11 | MOD-02, MOD-08, MOD-09, MOD-11 | 2 (khung báo cáo, dự báo: 5) | 17 |

Số workflow liên module mà mỗi module tham gia nằm ở cột *WF-GEN tham gia* của §2 và dòng "WF-GEN" của từng module ở §4.

## 7. Khoảng trống truy xuất

### 7.1. Feature hiệu lực thiếu liên kết

| Khoảng trống | Số feature | Feature |
|---|---|---|
| Không có TC | 0 | — |
| Không có AC | 0 | — |
| Không có US | 1 | FEAT-OPS-005 |
| Không có UC | 10 | FEAT-OPS-005, 006, 016, 017, 020, 021, 027; FEAT-RSL-014, 018; FEAT-TKT-014 |
| Không có API | 18 | FEAT-MAP-013; FEAT-OPS-001..003, 005, 008, 010, 012..017, 021, 027; FEAT-RSL-008, 009; FEAT-WRM-013 |
| Không có SCR | 15 | FEAT-BKG-012, 017; FEAT-OPS-001..005, 008, 010, 013..015, 017, 020, 021 |

### 7.2. Diễn giải khoảng trống API / SCR / UC

Phần lớn feature thiếu API/SCR là năng lực **hạ tầng, job hoặc consumer nội bộ** (đặc biệt MOD-14) — `features.md` ghi rõ không có API/màn hình. Bảng trích nguyên văn trường tương ứng để reviewer xác nhận "không áp dụng" hay thiếu đặc tả.

| Feature | Thiếu | Trường API trong features.md | Trường Màn hình trong features.md |
|---|---|---|---|
| FEAT-BKG-012 Chống tạo đơn trùng | SCR | API-BKG-003, 006, 009, 025, 027, 029, 031, 032 | — |
| FEAT-BKG-017 Hold hệ thống (RECOVERY / ALLOCATION) | SCR | API-BKG-020 | — (hiển thị gián tiếp ở MOD-12 Operations Center) |
| FEAT-MAP-013 Zoom và Pan | API | Không (client) | SCR-MAP-002, SCR-MAP-007, SCR-MAP-008, SCR-MAP-009 |
| FEAT-OPS-001 Environment Management (Quản lý môi trường) | API, SCR | Không có. | Không có màn hình ứng dụng. |
| FEAT-OPS-002 Docker (Đóng gói container) | API, SCR | Không. | Không. |
| FEAT-OPS-003 CI/CD | API, SCR | Không (dùng GitHub API). | GitHub Actions UI (công cụ ngoài). |
| FEAT-OPS-004 Database Migration Strategy (Chiến lược migration) | SCR | Không (readiness API-OPS-002 phản ánh trạng thái schema). | Không. |
| FEAT-OPS-005 Cache Strategy (Hạ tầng cache) | UC, API, SCR | Không. | Không (hit ratio hiển thị trên dashboard Grafana). |
| FEAT-OPS-006 Message Queue (Chuyển phát thông điệp) | UC | Không công khai. | SCR-OPS-001 (outbox lag). |
| FEAT-OPS-008 Logging (Ghi log) | API, SCR | Không. | Grafana Explore (công cụ ngoài). |
| FEAT-OPS-010 Tracing (Truy vết phân tán) | API, SCR | Không. | Grafana/Tempo (công cụ ngoài). |
| FEAT-OPS-012 Alerting (Cảnh báo) | API | Không. | Alertmanager/Grafana (công cụ ngoài); cảnh báo active hiển thị tóm tắt trên SCR-OPS-001. |
| FEAT-OPS-013 Backup (Sao lưu) | API, SCR | Không. | Không (metric tuổi backup trên Grafana). |
| FEAT-OPS-014 Restore (Khôi phục) | API, SCR | Không. | Không. |
| FEAT-OPS-015 Horizontal Scaling (Mở rộng ngang) | API, SCR | Không. | Không. |
| FEAT-OPS-016 Reverse Proxy, Load Balancer & API Gateway (Cửa vào hệ thống) | UC, API | Không. | Không (trạng thái upstream hiển thị trên SCR-OPS-004). |
| FEAT-OPS-017 Object Storage (Lưu trữ đối tượng) | UC, API, SCR | Không công khai (port nội bộ). | Không. |
| FEAT-OPS-020 Administrative Access Control (Kiểm soát truy cập quản trị) | UC, SCR | Không riêng; áp dụng cho API-OPS-003, API-OPS-005..011, API-OPS-013..016… | Không riêng (trang 403 chuẩn kèm hướng dẫn bật 2FA). |
| FEAT-OPS-021 Shared Kernel Platform Tables (Bảng nền tảng dùng chung: audit, event log, outbox, idempotency) | UC, API, SCR | Không. | Không (tra cứu audit ở MOD-20). |
| FEAT-OPS-027 Event-driven Notification Dispatch (Phát thông báo theo domain event) | UC, API | Không công khai. | Không riêng (kết quả ở SCR-OPS-012, SCR-OPS-005). |
| FEAT-RSL-008 Vô hiệu hóa vé cũ | API | Không có REST; lệnh nội bộ | SCR-RSL-006 (người bán thấy "Vé đã chuyển cho người mua") |
| FEAT-RSL-009 Phát hành vé mới | API | Không có REST; lệnh nội bộ | SCR-RSL-006 |
| FEAT-RSL-014 Theo dõi trạng thái và lịch sử giao dịch | UC | API-RSL-006, API-RSL-012, API-RSL-013 (mở rộng: `side`, `from`, `to`, `timeline`) | SCR-RSL-004, SCR-RSL-006 |
| FEAT-RSL-018 Dashboard chuyển nhượng | UC | API-RSL-023 (mở rộng), API-RSL-031 | SCR-RSL-007, SCR-RSL-011, SCR-RSL-015 |
| FEAT-TKT-014 Gửi vé qua email | UC | API-TKT-026 | SCR-TKT-001, SCR-TKT-002 |
| FEAT-WRM-013 Thông báo đến lượt | API | Không có API WRM mới; WS `queue.admitted`, `queue.turn_missed`, `queue.max_wait_warning`… | SCR-WRM-001, SCR-WRM-002 |

### 7.3. Mã chưa gắn với feature nào (truy xuất ngược)

| Loại | Tổng mã | Deprecated | Hiệu lực chưa gắn feature | Mã |
|---|---|---|---|---|
| UC | 354 | 3 | 0 | — |
| US | 628 | 3 | 0 | — |
| AC | 1006 | 5 | 3 | AC-FRG-020, 021; AC-RSL-028 |
| API | 774 | 28 | 0 | Đã nối ACC-049..051, 066 và MAP-020 |
| SCR | 321 | 7 | 0 | Đã nối ACC-032 qua TTM-012, FRG-006 qua policy, MAP-011 qua cấu hình |
| TC | 1838 | 5 | 186 | 174 TC chỉ tham chiếu BR/EC/INV (truy xuất qua quy tắc); 12 TC chỉ tham chiếu PERM/API hoặc AC/US chưa gắn feature; 0 TC không có mã truy xuất |

Phân bố TC hiệu lực chưa gắn feature theo module: ACC 21, EVT 25, MAP 9, WRM 2, SSA 15, PRC 6, PAY 18, TKT 15, RSL 3, AIM 1, RCV 11, OPS 3, FAE 15, FRG 23, REC 18, TTM 1.

### 7.4. Độ phủ quy tắc bằng test case (NFR-038)

| Loại | Tổng | Có ≥ 1 TC tham chiếu trực tiếp | Chưa có |
|---|---|---|---|
| BR của 20 module | 846 | 846 | — |
| BR-GEN (xuyên module) | 17 | 17 | — |
| INV | 15 | 15 | — |

NFR-038 — các mã INV và BR-GEN đã được gắn trực tiếp vào kịch bản dự kiến. Chưa xác nhận kết quả thực thi.

| Quy tắc | Test dự kiến |
|---|---|
| BR-GEN-001 | TC-BKG-034 |
| BR-GEN-002 | TC-BKG-082 |
| BR-GEN-003 | TC-ACC-062 |
| BR-GEN-004 | TC-ACC-101 |
| BR-GEN-005 | TC-ACC-099 |
| BR-GEN-006 | TC-EVT-034 |
| BR-GEN-007 | TC-ACC-058 |
| BR-GEN-008 | TC-BKG-016 |
| BR-GEN-009 | TC-BKG-082 |
| BR-GEN-010 | TC-BKG-001 |
| BR-GEN-011 | TC-EVT-028 |
| BR-GEN-012 | TC-EVT-026 |
| BR-GEN-013 | TC-TWN-033 |
| BR-GEN-014 | TC-RCV-008 |
| BR-GEN-015 | TC-MAP-033 |
| BR-GEN-016 | TC-ACC-061 |
| BR-GEN-017 | TC-BKG-001 |
| INV-001 | TC-EVT-100, TC-SSA-051, TC-SSA-090, TC-RCV-081, TC-LAB-007, TC-OPS-024, TC-REC-044 |
| INV-002 | TC-BKG-085, TC-TKT-040, TC-TKT-049, TC-RCV-045 |
| INV-003 | TC-TTM-032 |
| INV-004 | TC-PAY-054, TC-LAB-008 |
| INV-005 | TC-PAY-062, TC-LAB-040, TC-LAB-058 |
| INV-006 | TC-TKT-055, TC-TKT-080 |
| INV-007 | TC-TKT-041, TC-TKT-074 |
| INV-008 | TC-MAP-031 |
| INV-009 | TC-BKG-063 |
| INV-010 | TC-SSA-059, TC-PRC-088 |
| INV-011 | TC-RCV-043 |
| INV-012 | TC-AIM-005, TC-RCV-027 |
| INV-013 | TC-OPS-024 |
| INV-014 | TC-BKG-055 |
| INV-015 | TC-PAY-054 |

## 8. Truy xuất NFR và SEC

Ánh xạ NFR/SEC → module do người lập RTM xác định từ nội dung NFR/SEC (cột *Cơ sở*), cột Module của [security-requirements.md](../15-security/security-requirements.md) và cột *Phương pháp đo*/*Kiểm chứng*. Cột TC chỉ liệt kê TC hiệu lực **thực sự tồn tại**: với NFR — TC trích dẫn INV/BR-GEN mà NFR dựa vào và TC có loại tương ứng (Performance, Concurrency, Recovery) trong module được ánh xạ; với SEC — TC trích dẫn INV mà SEC dựa vào. Mọi giá trị NFR là mục tiêu (research target), chưa có số đo. NFR-045..NFR-050 bổ sung theo đặc tả v2.

### 8.1. NFR → module → tài liệu kiểm thử

| NFR | Nhóm | Module | Cơ sở | Tài liệu kiểm thử | TC liên quan | SEC liên quan |
|---|---|---|---|---|---|---|
| NFR-001 | Performance | MOD-04 BKG, MOD-13 LAB | API giữ ghế (MOD-04), đo bằng k6 trong LAB | [performance-testing](../14-testing/performance-testing.md) | TC-BKG-050..052, 061; TC-LAB-007, 008, 023, 040, 046, 047, 058 | — |
| NFR-002 | Performance | MOD-03 MAP | Render Canvas 2D (ADR-006, PoC-03) | [performance-testing](../14-testing/performance-testing.md) | TC-MAP-049, 051, 060, 061, 094 | — |
| NFR-003 | Performance | MOD-04 BKG | Sự kiện WS `seat.status_changed` | [performance-testing](../14-testing/performance-testing.md) | TC-BKG-050..052, 061 | — |
| NFR-004 | Performance | MOD-06 SSA | Thư viện allocation một nhóm | [performance-testing](../14-testing/performance-testing.md), [unit-testing](../14-testing/unit-testing.md) | TC-SSA-053, 054 | — |
| NFR-005 | Performance | MOD-15 GSO | Phân bổ lô + fallback greedy | [performance-testing](../14-testing/performance-testing.md) | TC-GSO-041, 056, 057 | — |
| NFR-006 | Performance | MOD-12 RCV | Sinh phương án phục hồi (PoC-06) | [performance-testing](../14-testing/performance-testing.md) | TC-RCV-050 | — |
| NFR-007 | Performance | MOD-08 PAY | Hoàn tiền hàng loạt, INV-005 | [performance-testing](../14-testing/performance-testing.md), [integration-testing](../14-testing/integration-testing.md) | TC-LAB-040, 058; TC-OPS-024; TC-PAY-053, 054, 062 | — |
| NFR-008 | Scalability | MOD-04 BKG | Tồn kho `performance_seats` | [performance-testing](../14-testing/performance-testing.md) | TC-BKG-050..052, 061 | — |
| NFR-009 | Scalability | MOD-05 WRM | Phòng chờ hấp thụ lưu lượng mở bán | [performance-testing](../14-testing/performance-testing.md) | TC-WRM-019, 038, 039, 046, 076 | SEC-014 |
| NFR-010 | Scalability | MOD-14 OPS, MOD-05 WRM, MOD-04 BKG | Kết nối HTTP + WebSocket đồng thời | [performance-testing](../14-testing/performance-testing.md) | TC-BKG-050..052, 061; TC-OPS-034, 070; TC-WRM-019, 038, 039, 046, 076 | — |
| NFR-011 | Scalability | MOD-04 BKG | PoC-01, mã lỗi `BKG_SEAT_UNAVAILABLE` | [concurrency-testing](../14-testing/concurrency-testing.md), [performance-testing](../14-testing/performance-testing.md) | TC-BKG-032, 033, 036, 063, 103, 104 | — |
| NFR-012 | Availability & Resilience | MOD-14 OPS, MOD-05 WRM, MOD-04 BKG | Kịch bản mở bán | [performance-testing](../14-testing/performance-testing.md) | TC-BKG-050..052, 061; TC-OPS-034, 070; TC-WRM-019, 038, 039, 046, 076 | — |
| NFR-013 | Availability & Resilience | MOD-04 BKG, MOD-14 OPS | Fallback PostgreSQL, worker thu hồi hold | [failure-simulation](../14-testing/failure-simulation.md) | 21 TC: BKG 11, OPS 10 | — |
| NFR-014 | Availability & Resilience | MOD-14 OPS | RPO/RTO PostgreSQL | [failure-simulation](../14-testing/failure-simulation.md), [backup-recovery](../16-devops/backup-recovery.md) | — | — |
| NFR-015 | Consistency & Correctness | MOD-04 BKG, MOD-09 TKT | INV-001, INV-002 | [concurrency-testing](../14-testing/concurrency-testing.md) | 21 TC: BKG 6, EVT 1, LAB 1, OPS 1, RCV 2, REC 1, SSA 2, TKT 7 | — |
| NFR-016 | Consistency & Correctness | MOD-08 PAY | INV-004, Idempotency-Key | [concurrency-testing](../14-testing/concurrency-testing.md), [integration-testing](../14-testing/integration-testing.md) | TC-LAB-008; TC-OPS-024; TC-PAY-045..048, 054, 058, 064, 067, 083, 093, 101 | SEC-018 |
| NFR-017 | Consistency & Correctness | MOD-04 BKG | TTL hold, sweeper | [integration-testing](../14-testing/integration-testing.md) | — | — |
| NFR-018 | Consistency & Correctness | MOD-08 PAY | INV-003 | [integration-testing](../14-testing/integration-testing.md) | TC-OPS-024; TC-TTM-032 | — |
| NFR-019 | Consistency & Correctness | MOD-04 BKG | `order.max_tickets` | [concurrency-testing](../14-testing/concurrency-testing.md) | TC-BKG-032, 033, 036, 063, 103, 104 | SEC-013 |
| NFR-020 | Consistency & Correctness | MOD-14 OPS, MOD-20 TTM | Outbox, consumer idempotent | [integration-testing](../14-testing/integration-testing.md), [failure-simulation](../14-testing/failure-simulation.md) | TC-OPS-012, 013, 024, 027, 043, 049, 063, 065, 068, 078; TC-TTM-037, 038, 048 | — |
| NFR-021 | Security | MOD-01 ACC | JWT + refresh rotation (ADR-011) | [integration-testing](../14-testing/integration-testing.md) | — | SEC-001..007, 036, 037 |
| NFR-022 | Security | Mọi module | Deny-by-default, ma trận quyền 10 role | [integration-testing](../14-testing/integration-testing.md) | — | SEC-008..012, 016, 017, 031 |
| NFR-023 | Security | MOD-14 OPS | SAST, quét dependency trong CI | [ci-cd](../16-devops/ci-cd.md), [code-quality](../13-engineering/code-quality.md) | — | SEC-015, 018, 019, 021, 022, 029, 030, 035 |
| NFR-024 | Security | MOD-01 ACC, MOD-04 BKG, MOD-05 WRM, MOD-08 PAY | Rate limit đăng nhập, giữ ghế, hàng đợi, thanh toán (BR-GEN-016) | [integration-testing](../14-testing/integration-testing.md), [performance-testing](../14-testing/performance-testing.md) | — | SEC-006, 013, 014, 020, 031 |
| NFR-025 | Security | MOD-14 OPS | TLS, quét secret | [ci-cd](../16-devops/ci-cd.md) | — | SEC-024, 025 |
| NFR-026 | Privacy | MOD-01 ACC, MOD-09 TKT, MOD-11 AIM | Che PII theo role (BR-GEN-007) | [integration-testing](../14-testing/integration-testing.md) | — | SEC-023, 032..034 |
| NFR-027 | Privacy | MOD-01 ACC | Xóa/ẩn danh tài khoản | [e2e-testing](../14-testing/e2e-testing.md) | — | SEC-026 |
| NFR-028 | Auditability | Mọi module | `audit_logs` append-only (INV-013), dùng chung mọi module | [integration-testing](../14-testing/integration-testing.md) | TC-OPS-024 | SEC-010, 012, 017, 027, 028, 034 |
| NFR-029 | Auditability | MOD-20 TTM | Tái dựng vòng đời đơn từ `domain_events` | [integration-testing](../14-testing/integration-testing.md) | — | — |
| NFR-030 | Observability | MOD-14 OPS | Log JSON, metrics RED | [monitoring](../16-devops/monitoring.md) | — | — |
| NFR-031 | Observability | MOD-14 OPS | Ngưỡng cảnh báo | [failure-simulation](../14-testing/failure-simulation.md), [monitoring](../16-devops/monitoring.md) | — | SEC-028 |
| NFR-032 | Usability & Accessibility | MOD-02 EVT, MOD-03 MAP, MOD-04 BKG, MOD-09 TKT, MOD-12 RCV | Luồng khách hàng: xem sự kiện, chọn ghế, checkout, vé, recovery offer | [e2e-testing](../14-testing/e2e-testing.md) | — | — |
| NFR-033 | Usability & Accessibility | MOD-04 BKG, MOD-09 TKT | Luồng khách 360 px, app Staff | [e2e-testing](../14-testing/e2e-testing.md) | — | — |
| NFR-034 | Usability & Accessibility | MOD-04 BKG | Thông điệp lỗi tiếng Việt, đồng hồ hold | [e2e-testing](../14-testing/e2e-testing.md) | — | — |
| NFR-035 | Maintainability | MOD-14 OPS | Kiểm tra dependency giữa module | [ci-cd](../16-devops/ci-cd.md), [code-quality](../13-engineering/code-quality.md) | — | — |
| NFR-036 | Maintainability | MOD-06 SSA, MOD-15 GSO | Coverage tầng domain + thư viện allocation | [code-quality](../13-engineering/code-quality.md), [unit-testing](../14-testing/unit-testing.md) | — | — |
| NFR-037 | Maintainability | MOD-14 OPS | ADR, đồng bộ tài liệu | [code-quality](../13-engineering/code-quality.md) | — | — |
| NFR-038 | Testability | Mọi module | Chính file RTM này (§3, §4) | [test-strategy](../14-testing/test-strategy.md) | — | — |
| NFR-039 | Testability | MOD-14 OPS | Testcontainers | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md) | — | — |
| NFR-040 | Portability | MOD-14 OPS | Docker Compose | [docker](../16-devops/docker.md) | — | — |
| NFR-041 | Portability | MOD-14 OPS | Review kiến trúc | — (review kiến trúc) | — | — |
| NFR-042 | Determinism of Simulation | MOD-19 TWN | PoC-07, PRNG có seed | [unit-testing](../14-testing/unit-testing.md) | — | — |
| NFR-043 | Determinism of Simulation | MOD-19 TWN, MOD-13 LAB | INV-012, schema `sim`/`lab` | [integration-testing](../14-testing/integration-testing.md) | TC-AIM-005; TC-RCV-027 | SEC-032 |
| NFR-044 | Determinism of Simulation | MOD-13 LAB | BR-GEN-013 | [performance-testing](../14-testing/performance-testing.md) | — | — |
| NFR-045 | Scalability | MOD-02 EVT, MOD-04 BKG, MOD-07 PRC, MOD-13 LAB | 8 hạng vé: hạng vé MOD-02, tồn kho MOD-04, báo giá MOD-07 | [performance-testing](../14-testing/performance-testing.md) | 18 TC: BKG 4, EVT 2, LAB 7, PRC 5 | — |
| NFR-046 | Scalability | MOD-02 EVT, MOD-07 PRC | 15 chương trình khuyến mãi: cấu hình MOD-02, báo giá MOD-07 | [performance-testing](../14-testing/performance-testing.md), [unit-testing](../14-testing/unit-testing.md) | TC-EVT-060, 061; TC-PRC-040, 046, 047, 086, 087 | — |
| NFR-047 | Consistency & Correctness | MOD-07 PRC, MOD-04 BKG | `pricing_usage_counters`, redemption trong transaction | [concurrency-testing](../14-testing/concurrency-testing.md), [integration-testing](../14-testing/integration-testing.md) | TC-BKG-032, 033, 036, 063, 103, 104; TC-PRC-024, 044, 059, 085 | — |
| NFR-048 | Usability & Accessibility | Mọi module | 6 portal của đặc tả v2 §VIII, route prefix | [e2e-testing](../14-testing/e2e-testing.md), [performance-testing](../14-testing/performance-testing.md) | — | — |
| NFR-049 | Availability & Resilience | MOD-14 OPS | Notification Center MOD-14, BR-OPS-035 | [failure-simulation](../14-testing/failure-simulation.md), [integration-testing](../14-testing/integration-testing.md) | — | — |
| NFR-050 | Auditability | MOD-01 ACC, MOD-20 TTM | Engine phê duyệt MOD-01; tra cứu audit MOD-20 | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md) | — | — |

### 8.2. SEC → NFR → module → tài liệu kiểm thử

| SEC | Yêu cầu (tóm tắt) | Module (security-requirements) | NFR | NFR liên quan khác nhóm | Kiểm chứng | TC liên quan |
|---|---|---|---|---|---|---|
| SEC-001 | Mật khẩu hash bằng Argon2id, salt riêng, tham số cấu hình được, rehash khi nâng… | ACC | NFR-021 | — | [unit-testing](../14-testing/unit-testing.md), [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-002 | Mật khẩu 10–128 ký tự theo BR-ACC-002, từ chối mật khẩu phổ biến/đã lộ | ACC | NFR-021 | — | [unit-testing](../14-testing/unit-testing.md) | — |
| SEC-003 | Access token JWT TTL ~15 phút, kiểm `alg` theo whitelist, `iss`, `aud`, `exp`… | ACC | NFR-021 | — | [unit-testing](../14-testing/unit-testing.md), [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-004 | Refresh token opaque, xoay vòng mỗi lần dùng, lưu hash, cookie… | ACC | NFR-021 | — | [integration-testing](../14-testing/integration-testing.md), [e2e-testing](../14-testing/e2e-testing.md) | — |
| SEC-005 | 2FA TOTP bắt buộc cho SUPER_ADMIN, ADMIN, OPERATOR, ACCOUNTANT; step-up cho… | ACC | NFR-021 | — | [integration-testing](../14-testing/integration-testing.md), [e2e-testing](../14-testing/e2e-testing.md) | — |
| SEC-006 | Rate limit và khóa tạm thời cho đăng nhập, quên mật khẩu, TOTP, refresh, đăng ký | ACC | NFR-024 | NFR-021 | [integration-testing](../14-testing/integration-testing.md), [performance-testing](../14-testing/performance-testing.md) | — |
| SEC-007 | Không lộ sự tồn tại tài khoản qua đăng nhập, quên mật khẩu, đăng ký | ACC | NFR-021 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-008 | Deny-by-default: mọi route cần `@RequirePermission` hoặc `@Public()` tường… | ACC (mọi module) | NFR-022 | — | [unit-testing](../14-testing/unit-testing.md), [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-009 | Object-level authorization: lọc scope trong truy vấn; tài nguyên ngoài scope… | Mọi module | NFR-022 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-010 | Thực thi SOD-01..07 trong domain, mỗi SoD có test âm; mọi loại đối tượng của… | ACC, EVT, FAE, PAY, RCV, TTM | NFR-022, 028 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-011 | Chặn tự gán quyền; gán/thu hồi ADMIN, SUPER_ADMIN cần Super Admin thứ hai duyệt | ACC | NFR-022 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-012 | Break-glass: lý do bắt buộc, step-up TOTP, ≤ 60 phút, cảnh báo Super Admin… | ACC | NFR-022, 028 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-013 | Chống seat hoarding: giới hạn hold hiệu lực/user/suất, tối đa vé/đơn theo… | BKG | NFR-024 | NFR-019 | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md), [performance-testing](../14-testing/performance-testing.md) | — |
| SEC-014 | Chống bot khi mở bán: admission token của phòng chờ gắn user + phiên, dùng một… | WRM, FAE | NFR-024 | NFR-009 | [integration-testing](../14-testing/integration-testing.md), [performance-testing](../14-testing/performance-testing.md) | — |
| SEC-015 | QR vé là token ký số (ticket id + version), không chứa PII; check-in kiểm chữ… | TKT | NFR-023 | — | [unit-testing](../14-testing/unit-testing.md), [integration-testing](../14-testing/integration-testing.md), [e2e-testing](../14-testing/e2e-testing.md) | — |
| SEC-016 | Check-in đúng một lần (INV-006), Staff chỉ tại performance/gate được phân công… | TKT | NFR-022 | — | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md) | TC-TKT-055, 080 |
| SEC-017 | Hoàn tiền chỉ về phương thức gốc, tổng hoàn ≤ đã trả (INV-005), duyệt theo… | PAY | NFR-022, 028 | — | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md) | TC-LAB-040, 058; TC-OPS-024; TC-PAY-062 |
| SEC-018 | Callback thanh toán: kiểm chữ ký, đối chiếu số tiền + đơn, xử lý idempotent | PAY | NFR-023 | NFR-016 | [integration-testing](../14-testing/integration-testing.md), [concurrency-testing](../14-testing/concurrency-testing.md) | — |
| SEC-019 | Giá, giảm giá, phí luôn tính lại phía server (INV-010); bỏ qua mọi giá từ client | BKG, PRC | NFR-023 | — | [unit-testing](../14-testing/unit-testing.md), [integration-testing](../14-testing/integration-testing.md) | TC-SSA-059 |
| SEC-020 | Bán lại/chuyển nhượng: trần giá `resale.max_price_ratio`, giới hạn số lần… | RSL, TKT | NFR-024 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-021 | Validate input theo whitelist, từ chối field lạ; SQL chỉ qua truy vấn tham số hóa hoặc… | Mọi module | NFR-023 | — | [unit-testing](../14-testing/unit-testing.md), [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-022 | Response lỗi theo problem+json, không lộ stack trace, SQL, đường dẫn nội bộ | Mọi module | NFR-023 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-023 | Phân loại dữ liệu và masking PII theo role tại response DTO server… | ACC, TKT, BKG | NFR-026 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-024 | TLS cho mọi kết nối ngoài local; mã hóa TOTP secret; mã hóa backup | OPS, ACC | NFR-025 | — | [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-025 | Secret (khóa JWT, khóa ký QR, mật khẩu DB) không nằm trong repo; quét secret… | OPS | NFR-025 | — | [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-026 | Đồng ý xử lý dữ liệu theo mục đích, rút lại đồng ý, xem/tải/yêu cầu xóa dữ liệu… | ACC | NFR-027 | — | [e2e-testing](../14-testing/e2e-testing.md) | — |
| SEC-027 | Audit hành động nhạy cảm theo danh mục audit-logging §3; `audit_logs`… | Shared kernel, mọi module | NFR-028 | — | [integration-testing](../14-testing/integration-testing.md) | TC-OPS-024 |
| SEC-028 | Cảnh báo bảo mật: tái sử dụng refresh token, đột biến đăng nhập sai/403/429… | OPS | NFR-028 | NFR-031 | [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-029 | Quét lỗ hổng dependency mỗi PR; 0 high/critical chưa có ngoại lệ ghi nhận | OPS | NFR-023 | — | [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-030 | Security headers (CSP, HSTS, `X-Content-Type-Options`, `frame-ancestors`), CORS… | ACC, OPS | NFR-023 | — | [integration-testing](../14-testing/integration-testing.md), [code-quality](../13-engineering/code-quality.md), [ci-cd](../16-devops/ci-cd.md) | — |
| SEC-031 | WebSocket `/ws`: xác thực khi kết nối, kiểm quyền khi subscribe từng kênh, giới… | BKG, WRM, OPS | NFR-022, 024 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-032 | Dữ liệu `sim`/`lab` cách ly bằng DB role (INV-012), dataset mô phỏng không chứa… | TWN, LAB | NFR-026 | NFR-043 | [integration-testing](../14-testing/integration-testing.md) | TC-AIM-005; TC-RCV-027 |
| SEC-033 | Analyst và dữ liệu ML chỉ truy cập dữ liệu ẩn danh/tổng hợp | AIM, ACC | NFR-026 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-034 | Xuất danh sách người mua (CSV) cần permission riêng, giới hạn trường, audit… | EVT, BKG | NFR-026, 028 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-035 | Upload (ảnh sự kiện, nhập sơ đồ ghế, hồ sơ xác minh tổ chức, tệp đính kèm hỗ… | EVT, MAP, ACC, TKT, OPS | NFR-023 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-036 | Đăng nhập Google (OIDC): Authorization Code + PKCE, `state`/`nonce` một lần… | ACC | NFR-021 | — | [integration-testing](../14-testing/integration-testing.md) | — |
| SEC-037 | OTP và đăng nhập bất thường: OTP lưu băm, dùng một lần, giới hạn thử/gửi… | ACC | NFR-021 | — | [unit-testing](../14-testing/unit-testing.md), [integration-testing](../14-testing/integration-testing.md) | — |

### 8.3. Liên kết trực tiếp trong test case

Bảng 8.1–8.2 ghi đối chiếu theo chủ đề trước khi bổ sung kịch bản. Bảng dưới là nguồn tra cứu trực tiếp ngày 21/12/2026. Có 1.838 mã riêng của module (gồm 5 Deprecated) và 42 mã GEN xuyên module, tổng 1.880 (khớp `node scripts/docs/check.mjs`). Số liệu §2 và §7 chỉ tính nhóm riêng. Đủ liên kết cho 50 NFR và 37 SEC. Mỗi liên kết chỉ thể hiện kịch bản dự kiến cho một hoặc nhiều điều kiện của yêu cầu, chưa chứng minh đạt toàn bộ ngưỡng.

| Mã | Kịch bản trực tiếp |
|---|---|
| NFR-001 | TC-BKG-050, TC-GEN-006 |
| NFR-002 | TC-GEN-001 |
| NFR-003 | TC-BKG-051 |
| NFR-004 | TC-GEN-002 |
| NFR-005 | TC-GEN-003 |
| NFR-006 | TC-GEN-004 |
| NFR-007 | TC-GEN-005 |
| NFR-008 | TC-GEN-006 |
| NFR-009 | TC-GEN-007 |
| NFR-010 | TC-GEN-008 |
| NFR-011 | TC-GEN-009 |
| NFR-012 | TC-GEN-008 |
| NFR-013 | TC-GEN-010 |
| NFR-014 | TC-GEN-011 |
| NFR-015 | TC-GEN-009 |
| NFR-016 | TC-GEN-012 |
| NFR-017 | TC-BKG-018 |
| NFR-018 | TC-GEN-012 |
| NFR-019 | TC-GEN-013 |
| NFR-020 | TC-BKG-085, TC-GEN-014 |
| NFR-021 | TC-GEN-015 |
| NFR-022 | TC-GEN-016, TC-EVT-034 |
| NFR-023 | TC-GEN-017 |
| NFR-024 | TC-ACC-061 |
| NFR-025 | TC-GEN-018 |
| NFR-026 | TC-ACC-058 |
| NFR-027 | TC-GEN-019 |
| NFR-028 | TC-ACC-062 |
| NFR-029 | TC-GEN-020 |
| NFR-030 | TC-GEN-021 |
| NFR-031 | TC-GEN-021 |
| NFR-032 | TC-GEN-022 |
| NFR-033 | TC-GEN-022 |
| NFR-034 | TC-GEN-022 |
| NFR-035 | TC-GEN-023 |
| NFR-036 | TC-GEN-023 |
| NFR-037 | TC-GEN-024 |
| NFR-038 | TC-GEN-024 |
| NFR-039 | TC-GEN-025 |
| NFR-040 | TC-GEN-026 |
| NFR-041 | TC-GEN-026 |
| NFR-042 | TC-TWN-029 |
| NFR-043 | TC-TWN-033 |
| NFR-044 | TC-GEN-027 |
| NFR-045 | TC-GEN-006 |
| NFR-046 | TC-GEN-028 |
| NFR-047 | TC-GEN-028 |
| NFR-048 | TC-GEN-029 |
| NFR-049 | TC-GEN-014 |
| NFR-050 | TC-GEN-030 |
| SEC-001 | TC-ACC-001 |
| SEC-002 | TC-GEN-031 |
| SEC-003 | TC-GEN-015 |
| SEC-004 | TC-ACC-024 |
| SEC-005 | TC-GEN-032 |
| SEC-006 | TC-ACC-061 |
| SEC-007 | TC-ACC-004 |
| SEC-008 | TC-GEN-016 |
| SEC-009 | TC-EVT-034 |
| SEC-010 | TC-ACC-099 |
| SEC-011 | TC-GEN-032 |
| SEC-012 | TC-GEN-032 |
| SEC-013 | TC-GEN-013 |
| SEC-014 | TC-GEN-007 |
| SEC-015 | TC-GEN-033 |
| SEC-016 | TC-GEN-033 |
| SEC-017 | TC-GEN-034 |
| SEC-018 | TC-GEN-012 |
| SEC-019 | TC-BKG-082 |
| SEC-020 | TC-GEN-035 |
| SEC-021 | TC-GEN-036 |
| SEC-022 | TC-GEN-036 |
| SEC-023 | TC-ACC-058 |
| SEC-024 | TC-GEN-018 |
| SEC-025 | TC-GEN-018 |
| SEC-026 | TC-GEN-019 |
| SEC-027 | TC-ACC-062 |
| SEC-028 | TC-GEN-021 |
| SEC-029 | TC-GEN-017 |
| SEC-030 | TC-GEN-039 |
| SEC-031 | TC-GEN-037 |
| SEC-032 | TC-TWN-033 |
| SEC-033 | TC-GEN-040 |
| SEC-034 | TC-GEN-042 |
| SEC-035 | TC-GEN-038 |
| SEC-036 | TC-GEN-041 |
| SEC-037 | TC-GEN-041 |

## 9. Cách cập nhật RTM

1. Sửa tài liệu module trước (features, use-cases, test-cases, acceptance-criteria, bảng "Ánh xạ đặc tả v2"…), không sửa trực tiếp ma trận để "lấp" khoảng trống.
2. Trích xuất lại tham chiếu từ 20 thư mục `06-modules/`, `07-workflows/` và đặc tả v2 (kiểm mã tồn tại, nén dải mã, đánh dấu Deprecated) rồi thay toàn bộ §2–§8. Script Python dùng để lập RTM chạy ngoài repository và **chưa được lưu** vào repo (giai đoạn tài liệu không thêm mã nguồn); khi có thư mục công cụ, nên đưa script vào CI để kiểm tra RTM tự động.
3. Khoảng trống ở §5.3 và §7 phải giảm hoặc được ghi rõ "không áp dụng" trong `features.md`; khi test được thực thi, kết quả ghi ở `test-cases.md` của module và [PROGRESS.md](../../../PROGRESS.md), không ghi vào RTM.

## 10. Liên kết

[Functional Requirements](functional-requirements.md) · [Non-functional Requirements](non-functional-requirements.md) · [Use Case Catalog](use-case-catalog.md) · [User Story Catalog](user-story-catalog.md) · [Acceptance Criteria](acceptance-criteria.md) · [Đặc tả v2](product-specification-v2.md) · [Ánh xạ đặc tả v2](spec-v2-mapping.md) · [Workflows](../07-workflows/README.md) · [Security Requirements](../15-security/security-requirements.md) · [Test Strategy](../14-testing/test-strategy.md)

### Bổ sung truy vết ngày 21/12/2026

Khi tái sinh bảng, đọc cả trường mở rộng trong features.md. ACC-003 gọi API-ACC-049 qua TC-ACC-066, ACC-011 dùng API-ACC-050/051 cho ảnh đại diện và ACC-013 dùng API-ACC-066 cho trạng thái thành viên. Cấu hình quản trị dùng chung là cạnh hỗ trợ, không truyền quyền từ feature sang người sử dụng. SCR-ACC-032 gọi API-TTM-019 của FEAT-TTM-012, kiểm scope và che PII tại TTM. SCR-FRG-006 gọi API-FRG-012/013.

Khi đi từ FR tới dữ liệu, nối mã FEAT ở §4 với Actor trong FR, PERM và BR trong features.md rồi tra bảng của owner trong [dictionary](../09-database/data-dictionary.md). Không tự động coi màn hình là chủ bảng. Kiểm sâu sáu đường đi ở [điều kiện nghiệm thu](../17-planning/definition-of-done.md).

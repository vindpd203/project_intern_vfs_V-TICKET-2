> Ghi chú: Mindmap nghiệp vụ (Business Domain → Stakeholder → Process → Workflow → Rule/Invariant). Nhập vào XMind: File → Import → Markdown (xóa topic ghi chú này nếu XMind tạo ra). Bổ sung cho mục Why/What/Who của mindmap gốc v-ticket.md (mindmap gốc dùng đánh số module cũ và không bị sửa). Đồng bộ đặc tả v2 ngày 20/12/2026: 04-requirements/product-specification-v2.md, spec-v2-mapping.md, 08-system-design/domain-model.md, 07-workflows (WF-GEN-001..030), 03-business-analysis, 05-roles-permissions. Mọi quy trình là thiết kế dự kiến, chưa triển khai.

# V-TICKET 2.0 — Nghiệp vụ

## Lĩnh vực áp dụng (đặc tả v2 §I.2)
- Concert, lễ hội âm nhạc
- Sân vận động, sự kiện thể thao
- Rạp chiếu phim — suất chiếu lặp nhiều lần mỗi ngày
- Nhà hát
- Hội nghị, hội thảo
- Triển lãm
- Chương trình biểu diễn nghệ thuật
- Sự kiện nội bộ doanh nghiệp — vé mời, ghế RESERVED không bán công khai
- Khu vui chơi, giải trí có phân bổ chỗ ngồi
- Ảnh hưởng thiết kế: sơ đồ hỗ trợ cả ghế có số và khu đứng không số (MOD-03, MOD-04)

## Business Domains — 12 bounded context
### Identity
- Module: MOD-01 ACC
- Thực thể: users, organizations, role_assignments, sessions, approval_policies, approval_requests, approval_steps, notification_preferences
- Engine phê duyệt chung (Approval Workflow)
  - Approval Request: PENDING → APPROVED, REJECTED, CANCELLED hoặc EXPIRED; hỗ trợ hai cấp
  - Người yêu cầu ≠ người duyệt cho mọi loại đối tượng
  - Loại đối tượng: ORGANIZATION_VERIFICATION, EVENT_REVIEW, EVENT_CANCELLATION, SEAT_MAP_CHANGE, PRICE_TABLE, PRICING_POLICY, REFUND, REFUND_BATCH, SETTLEMENT, RECOVERY_PLAN, CHECKIN_EXCEPTION, RESALE_DISPUTE_REFUND, RECOMMENDATION_PRESET, ML_MODEL_VERSION, LAB_RUN, TWIN_CONFIG_PROMOTION, TTM_COMPENSATION, INVITATION_ISSUANCE, ROLE_ASSIGNMENT
- Quy tắc then chốt
  - BR-ACC-009 Xoay vòng refresh token + phát hiện tái sử dụng
  - BR-ACC-018 Tổ chức mới chờ Admin duyệt
  - BR-ACC-020 Tổ chức luôn có ít nhất 1 Organizer ACTIVE
  - BR-ACC-024 Two-person rule cho ADMIN/SUPER_ADMIN (SOD-04)
### Catalog
- Module: MOD-02 EVT
- Thực thể: venues, events, performances, ticket_tiers, event_policies, sales_phases, promotions, vouchers (chỉ cấu hình), event_invitations
- Trạng thái Event — 14 trạng thái
  - DRAFT, PENDING_REVIEW, APPROVED, REJECTED, PUBLISHED
  - ON_SALE, SALES_PAUSED, SALES_CLOSED, IN_PROGRESS — tổng hợp từ suất diễn
  - COMPLETED, ARCHIVED, POSTPONED, CANCELLED, REFUND_PROCESSING
  - Duyệt: DRAFT → PENDING_REVIEW → APPROVED hoặc REJECTED; REJECTED → DRAFT
  - Hủy có đơn PAID: CANCELLED → REFUND_PROCESSING → ARCHIVED
- Trạng thái Performance
  - SCHEDULED → ON_SALE ↔ SALES_PAUSED → SALES_CLOSED → IN_PROGRESS → COMPLETED
  - Chưa diễn ra → POSTPONED → SCHEDULED
  - Trước IN_PROGRESS → CANCELLED
  - Sold out là thuộc tính dẫn xuất, không phải trạng thái
- Quy tắc then chốt
  - BR-EVT-003 SOD-03: người duyệt không thuộc tổ chức
  - BR-EVT-007 Không trùng lịch tại venue
  - BR-EVT-008 Suất gắn seat map version PUBLISHED, khóa sau khi mở bán
  - BR-EVT-015 Đóng băng chính sách bán khi đang ON_SALE
  - BR-EVT-017 Hủy: lan truyền bắt buộc, không đảo ngược
### Venue & Layout
- Module: MOD-03 MAP
- Thực thể: seat_maps, seat_map_versions, map_seats, map_layers, seat_map_change_requests
- Trạng thái Seat Map Version: DRAFT → PUBLISHED → ARCHIVED
- Che khuất tầm nhìn là thuộc tính map_seats.view_restriction, không phải trạng thái ghế
- Đổi sơ đồ khi đang bán: change request cần phê duyệt + phân tích tác động (WF-GEN-021)
- Quy tắc then chốt
  - BR-MAP-001 Version PUBLISHED bất biến (INV-008)
  - BR-MAP-009 Chỗ xe lăn cần ghế đi kèm
  - BR-MAP-012 seat_key ổn định qua các version
  - BR-MAP-018 Publish yêu cầu validate 0 lỗi
### Inventory & Booking
- Module: MOD-04 BKG, MOD-05 WRM, MOD-16 FAE
- Thực thể: performance_seats, seat_holds, orders, queue_entries
- Trạng thái Performance Seat — 8 trạng thái
  - AVAILABLE — có thể giữ
  - HELD — thuộc hold ACTIVE loại CUSTOMER hoặc ALLOCATION
  - PAYMENT_PENDING — thuộc hold đang thanh toán
  - SOLD — thuộc đơn PAID, có vé hợp lệ
  - BLOCKED — lý do PRODUCTION, INCIDENT, QUOTA, NOT_FOR_SALE, WITHHELD_AFTER_REFUND
  - MAINTENANCE — ghế hỏng hoặc đang bảo trì
  - RESERVED — để dành vé mời, nhà tài trợ, nội bộ; chỉ phát hành qua luồng vé mời
  - RECOVERY_HOLD — ghế thay thế giữ cho phương án phục hồi MOD-12
  - Khách hàng chỉ thấy 4 nhóm: Còn trống, Đang được giữ, Đã bán, Không bán; role nội bộ thấy đủ 8
- Trạng thái Seat Hold
  - ACTIVE → PAYMENT_PENDING → CONVERTED
  - ACTIVE → RELEASED hoặc EXPIRED
  - Loại hold: CUSTOMER, RECOVERY, ALLOCATION
- Trạng thái Order
  - PENDING_PAYMENT → PAID → PARTIALLY_REFUNDED → REFUNDED
  - PENDING_PAYMENT → CANCELLED hoặc EXPIRED
  - Đơn tổng 0 đồng (vé miễn phí, vé mời) đi PENDING_PAYMENT → PAID không qua thanh toán
- Trạng thái Queue Entry
  - WAITING → ADMITTED → USED
  - WAITING, ADMITTED → ABANDONED hoặc REJECTED
  - ADMITTED → EXPIRED
  - SKIPPED khi lỡ lượt, có thể gọi lại (bổ sung theo MOD-05)
- Quy tắc then chốt
  - BR-BKG-001 Một ghế thuộc tối đa một hold hiệu lực hoặc một đơn PAID (INV-001)
  - BR-BKG-004 Tối đa 1 hold CUSTOMER mỗi user mỗi performance
  - BR-BKG-005 Bắt buộc admission token khi phòng chờ bật
  - BR-BKG-008 Giữ N ghế trong một transaction, đủ hoặc không
  - BR-BKG-015 Thanh toán thành công muộn → không bán ghế, hoàn tiền tự động
  - BR-WRM-004 Không role nào được chèn hàng, đổi thứ tự
  - BR-FAE-004 Ngẫu nhiên commit-reveal
### Allocation (thư viện thuần)
- Module: MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC
- Không sở hữu trạng thái giao dịch, chỉ hàm thuần
- Quy tắc then chốt
  - BR-SSA-009 Ràng buộc cứng không cấu hình được
  - BR-SSA-010 SSA không giữ ghế
  - BR-GSO-006 Một ghế tối đa một nhóm trong lời giải
  - BR-GSO-012 GSO không đổi giá, không đổi hạng vé
  - BR-REC-001 Gợi ý không giữ hay đặt trước ghế
  - BR-REC-007 Giải thích trung thực, tổng đóng góp bằng điểm
### Pricing
- Module: MOD-07 PRC — Dynamic Pricing Engine, Phase 4
- Lát cắt Phase 2: bảng giá tĩnh theo hạng/khu, snapshot giá vào đơn, khóa giá trong hold, áp dụng voucher cơ bản
- Khuyến mãi: cấu hình ở MOD-02 (promotions, vouchers); áp dụng và bộ đếm lượt dùng ở MOD-07 (voucher_redemptions, pricing_usage_counters)
- Chính sách định giá cần phê duyệt trước khi áp dụng (PRICING_POLICY)
- Quy tắc then chốt
  - BR-PRC-001 Giá tính phía server
  - BR-PRC-005 Giá khóa tại thời điểm tạo hold
  - BR-PRC-009 Cấm định giá cá nhân hóa
### Payment
- Module: MOD-08 PAY
- Thực thể: wallets, wallet_holds, payments, payment_attempts, refunds, refund_batches, journal_entries, ledger_postings, settlements, settlement_lines
- Trạng thái Payment: PENDING → SUCCEEDED, FAILED hoặc CANCELLED
- Trạng thái Refund
  - REQUESTED → PENDING_APPROVAL → APPROVED → PROCESSING → SUCCEEDED
  - PENDING_APPROVAL → REJECTED
  - PROCESSING → FAILED → PROCESSING (retry)
- Thanh quyết toán (settlement) cho ban tổ chức sau sự kiện, cần phê duyệt (SETTLEMENT)
- Phí chuyển nhượng giữ bằng wallet hold khi gửi yêu cầu, thu khi người nhận chấp nhận, nhả khi từ chối hoặc hết hạn
- Quy tắc then chốt
  - BR-PAY-001 Mọi chuyển động tiền là một journal_entry cân Nợ/Có
  - BR-PAY-003 Mỗi đơn tối đa một payment SUCCEEDED
  - BR-PAY-009 Grace period 120 giây cho hold PAYMENT_PENDING
  - BR-PAY-016 Người tạo refund thủ công không tự duyệt (SOD-01)
### Ticketing
- Module: MOD-09 TKT, MOD-10 RSL
- Thực thể: tickets, ticket_ownerships, ticket_transfers, checkins, gates, resale_listings, support_cases
- Trạng thái Ticket
  - ISSUED → CHECKED_IN
  - ISSUED ↔ LOCKED — lock_reason RESALE, TRANSFER, RECOVERY
  - ISSUED, LOCKED → VOIDED (có vé thay thế)
  - ISSUED, LOCKED → REVOKED (không có vé thay thế)
- Trạng thái Resale Listing
  - ACTIVE → RESERVED → SOLD
  - ACTIVE, RESERVED → CANCELLED hoặc EXPIRED
- Customer Support (chức năng dùng chung do TKT sở hữu)
  - Support Case: NEW → ASSIGNED → IN_PROGRESS ↔ WAITING_CUSTOMER → RESOLVED → CLOSED; ESCALATED; CANCELLED
- Chính sách chuyển nhượng: TransferPolicyService thuộc MOD-10, MOD-09 dùng bản tối thiểu ở Phase 2
- Quy tắc then chốt
  - BR-TKT-001 Vé chỉ được tạo từ booking.order.paid
  - BR-TKT-004 Một vé chỉ check-in thành công một lần
  - BR-TKT-011 Staff chỉ check-in tại suất diễn được phân công (SOD-05)
  - BR-RSL-001 Chỉ chủ sở hữu hiện tại của vé hợp lệ mới được niêm yết (INV-007)
### Intelligence
- Module: MOD-11 AIM, Phase 5
- Dataset ẩn danh, huấn luyện offline, promote mô hình có duyệt
- Khung báo cáo dùng chung: report_definitions, report_runs, report_exports
- Quy tắc then chốt
  - BR-AIM-011 Người duyệt khác người huấn luyện và người đề xuất
  - BR-AIM-020 AIM chỉ đọc schema sim, không ghi dữ liệu mô phỏng vào vận hành (INV-012)
### Recovery
- Module: MOD-12 RCV, MOD-20 TTM
- Trạng thái Incident
  - REPORTED → ASSESSING → PLANNING → RESOLVING → RESOLVED → CLOSED
  - REPORTED, ASSESSING → DISMISSED
- Trạng thái Recovery Plan
  - DRAFT → SIMULATED → PENDING_APPROVAL → APPROVED → EXECUTING → COMPLETED
  - PENDING_APPROVAL → REJECTED
  - EXECUTING → FAILED
  - Chưa thực thi → SUPERSEDED
  - Phê duyệt qua approval_requests loại RECOVERY_PLAN của MOD-01
  - Dry-run: Phase 4 dùng dry-run nội bộ / dry-run MOD-15; mô phỏng MOD-19 là tùy chọn từ Phase 5
- Trạng thái Recovery Offer: OFFERED → ACCEPTED, DECLINED hoặc EXPIRED; khách có thể yêu cầu phương án khác
- Quy tắc then chốt
  - BR-RCV-001 Không đổi ghế vé đã xác nhận khi offer chưa ACCEPTED (INV-011)
  - BR-RCV-008 Khách không bao giờ trả thêm
  - BR-RCV-011 Phương án phải qua dry-run trước khi trình
  - BR-RCV-016 Hết hạn → hành động mặc định đã duyệt (mặc định REFUND)
  - BR-TTM-004 Người duyệt bù trừ khác người tạo và người thực thi (SOD-06)
### Simulation
- Module: MOD-19 TWN, MOD-13 LAB, Phase 5
- Trạng thái Simulation Run
  - CREATED → RUNNING ↔ PAUSED → COMPLETED
  - CREATED, RUNNING, PAUSED → CANCELLED
  - RUNNING, PAUSED → FAILED
- Đưa cấu hình kịch bản đã duyệt sang sự kiện thật cần phê duyệt (TWIN_CONFIG_PROMOTION)
- Quy tắc then chốt
  - BR-TWN-001 Cô lập dữ liệu mô phỏng
  - BR-TWN-002 Run tất định, tái lập được
  - BR-TWN-006 Không phát sinh tác dụng phụ thật
  - BR-LAB-001 Không bao giờ chạy vào production
  - BR-LAB-004 Tách Mục tiêu – Đo được – Quy đổi
### Platform
- Module: MOD-14 OPS
- Hạ tầng, job, observability, feature flag — không chứa luật nghiệp vụ
- Notification Center: in-app, email, SMS mô phỏng, push; template do module nghiệp vụ cung cấp; tùy chọn nhận thông báo thuộc MOD-01

## Chức năng dùng chung (đặc tả v2 §V)
- Notification Center — MOD-14 OPS
- Customer Support — MOD-09 TKT; khiếu nại thanh toán chuyển Accountant
- Dashboard & Reporting — khung báo cáo MOD-11 AIM; dashboard nghiệp vụ ở từng module; dashboard kỹ thuật MOD-14
- Approval Workflow — engine chung MOD-01 ACC; module nghiệp vụ giữ trạng thái PENDING_APPROVAL của đối tượng mình
- Audit & Activity Log — ghi qua AuditService vào audit_logs của shared kernel; tra cứu, xuất MOD-20 TTM

## Stakeholders
### Bên liên quan dự án
- SH-01 Nhóm phát triển (thực tập sinh)
- SH-02 Mentor / Reviewer (người giám sát dự án)
- SH-03 AI Coding Agent
### Bên liên quan nghiệp vụ — R01–R10 tương đương ROLE-01..10
- SH-10 Khách vãng lai — ROLE-01 GUEST
- SH-11 Khách hàng (lẻ, nhóm, cần tiếp cận, fan săn vé) — ROLE-02 CUSTOMER
- SH-12 Ban tổ chức sự kiện — ROLE-03 ORGANIZER
- SH-13 Quản lý địa điểm — ROLE-04 VENUE_MANAGER
- SH-14 Nhân viên soát vé, hỗ trợ tại sự kiện — ROLE-05 STAFF
- SH-15 Kế toán — ROLE-06 ACCOUNTANT
- SH-16 Vận hành viên nền tảng — ROLE-07 OPERATOR
- SH-17 Chuyên viên phân tích — ROLE-08 ANALYST
- SH-18 Quản trị viên — ROLE-09 ADMIN
- SH-19 Quản trị cấp cao — ROLE-10 SUPER_ADMIN
- SH-20 Đội kỹ thuật hạ tầng — ngoài RBAC ứng dụng
- SH-21 Nhà cung cấp thanh toán (mô phỏng) — hệ thống ngoài
- SH-22 Nghệ sĩ / đơn vị biểu diễn — gián tiếp
- SH-23 Cơ quan quản lý (dữ liệu cá nhân, thuế/kế toán) — ràng buộc pháp lý
### 6 portal (đặc tả v2 §VIII)
- Customer Portal — Guest, Customer — / (/events, /checkout, /me/..., /resale/...)
- Organizer Portal — Organizer, Venue Manager — /organizer/... (Seat Map Studio /organizer/studio/..., Digital Twin /organizer/twin/...)
- Staff Portal — Staff — /staff/...
- Finance Portal — Accountant — /finance/...
- Operations Center — Operator, Analyst — /ops/... (/ops/analytics, /ops/simulation, /ops/lab, /ops/incidents, /ops/optimization, /ops/timeline)
- Admin Portal — Admin, Super Admin — /admin/...
- Portal chỉ tổ chức giao diện; quyền vẫn kiểm tra theo permission + scope ở backend
### Persona
- PER-01 Fan săn vé giờ mở bán
- PER-02 Trưởng nhóm đi xem cùng bạn
- PER-03 Khách cần hỗ trợ tiếp cận
- PER-04 Ban tổ chức
- PER-05 Quản lý địa điểm
- PER-06 Nhân viên soát vé
- PER-07 Kế toán
- PER-08 Vận hành viên
- PER-09 Chuyên viên phân tích
- PER-10 Quản trị viên
- PER-11 Quản trị cấp cao
### User Journeys
- J-01 Săn vé giờ mở bán (PER-01)
- J-02 Mua vé nhóm ngồi liền nhau (PER-02)
- J-03 Mua vé ghế tiếp cận (PER-03)
- J-04 Khách bị ảnh hưởng khi đóng khu vực ghế (PER-02, PER-03)
- J-05 Tạo, mô phỏng và mở bán sự kiện (PER-04, PER-05)
- J-06 Soát vé ngày diễn (PER-06)
- J-07 Vận hành viên xử lý sự cố (PER-08)
- J-08 Kế toán duyệt hoàn tiền và đối soát (PER-07)
- J-09 Phân tích viên so sánh chính sách bằng mô phỏng (PER-09)

## Luồng hoạt động tổng thể (đặc tả v2 §VII, 07-workflows/overall-flows.md)
- Luồng khách hàng mua vé: tìm kiếm → chi tiết → đăng nhập → phòng chờ nếu cần → kiểm tra quyền mua → chọn ghế thủ công hoặc tối ưu, đề xuất → giữ ghế → tạo đơn → khuyến mãi → thanh toán → phát hành vé → QR → check-in
- Luồng ban tổ chức: đăng ký, xác minh tổ chức → tạo sự kiện → địa điểm, sơ đồ → hạng vé → giá và chính sách → mô phỏng → kiểm duyệt → mở bán → vận hành → check-in → đối soát doanh thu → tổng kết
- Luồng xử lý sự cố thay đổi chỗ ngồi: phát hiện → khóa khu vực → xác định vé, khách → phân tích ghế thay thế → tối ưu tái phân bổ → phê duyệt → gửi khách → đổi ghế, phát hành lại vé hoặc hoàn tiền → đối soát → đóng sự cố

## Business Processes (TO-BE)
### BP-01 Tạo và mở bán sự kiện
- Organizer tạo event, performance, ticket tier, event policy, sales phase, khuyến mãi
- Gắn seat map version PUBLISHED
- Gửi kiểm duyệt → Admin không thuộc tổ chức duyệt qua engine phê duyệt (SOD-03)
- Publish → mở bán theo sales phase → sinh tồn kho performance_seats
- Workflow: WF-GEN-002, WF-GEN-003, WF-GEN-004, WF-GEN-005
### BP-02 Mua vé
- Khám phá sự kiện, phòng chờ cấp admission token
- Chọn tay trên Canvas hoặc đề xuất ghế tự động / tối ưu toàn cục
- Giữ ghế 5 phút → tạo đơn ≤ 6 vé, áp voucher → thanh toán mô phỏng
- Phát hành vé QR
- Workflow: WF-GEN-006, WF-GEN-007, WF-GEN-008, WF-GEN-009, WF-GEN-010, WF-GEN-011, WF-GEN-012, WF-GEN-013
- Ngoại lệ: WF-GEN-014 thanh toán thành công khi hết hạn giữ ghế, WF-GEN-015 thanh toán thành công nhưng chưa có vé
### BP-03 Hoàn vé
- Khách hủy đơn, yêu cầu hoàn; hoặc hoãn/hủy sự kiện kích hoạt hoàn tiền hàng loạt
- Duyệt theo ngưỡng qua engine phê duyệt, người tạo không tự duyệt (SOD-01)
- Hoàn về phương thức gốc, thu hồi vé
- Workflow: WF-GEN-016, WF-GEN-023, WF-GEN-024
### BP-04 Check-in
- Staff được phân công quét QR
- Kiểm chữ ký và trạng thái vé phía server
- Check-in đúng một lần (INV-006); vé đã dùng xử lý theo ngoại lệ có phê duyệt
- Workflow: WF-GEN-019, WF-GEN-020
### BP-05 Xử lý sự cố đóng khu vực ghế
- Operator báo cáo, xác nhận → phong tỏa khu vực
- Phân tích tác động, sinh phương án giữ nhóm (MOD-15 tối ưu, MOD-17 đánh giá phân mảnh)
- Dry-run → Organizer duyệt nghiệp vụ, Accountant duyệt tài chính khi vượt ngưỡng (SOD-02)
- Gửi offer → khách chấp nhận, từ chối, yêu cầu phương án khác hoặc hết hạn
- Phát hành lại vé hoặc hoàn tiền → báo cáo sau sự cố
- Workflow: WF-GEN-021, WF-GEN-022, WF-GEN-029
### BP-06 Chuyển nhượng, tặng và bán lại vé
- Chuyển nhượng, tặng: vé LOCKED (TRANSFER) đến khi người nhận chấp nhận
- Bán lại: niêm yết với trần giá, escrow và đổi chủ nguyên tử, vé cũ VOIDED, vé mới ISSUED
- Workflow: WF-GEN-017, WF-GEN-018

## Workflows liên module — WF01–WF30 = WF-GEN-001..030
### Tài khoản, tổ chức, sự kiện
- WF-GEN-001 Đăng ký và xác thực tài khoản
- WF-GEN-002 Đăng ký và phê duyệt tổ chức
- WF-GEN-003 Tạo và kiểm duyệt sự kiện
- WF-GEN-004 Tạo địa điểm và thiết kế sơ đồ ghế
- WF-GEN-005 Cấu hình và mở bán vé
- WF-GEN-006 Tìm kiếm và khám phá sự kiện
### Truy cập và chọn ghế
- WF-GEN-007 Tham gia phòng chờ
- WF-GEN-008 Chọn ghế thủ công
- WF-GEN-009 Đề xuất ghế tự động
- WF-GEN-010 Tối ưu phân bổ ghế toàn cục
- WF-GEN-011 Giữ ghế và giải phóng ghế
### Đơn hàng, thanh toán, vé
- WF-GEN-012 Tạo đơn hàng và áp dụng voucher
- WF-GEN-013 Thanh toán và phát hành vé
- WF-GEN-014 Thanh toán thành công khi hết hạn giữ ghế
- WF-GEN-015 Thanh toán thành công nhưng chưa có vé
- WF-GEN-016 Hủy đơn và hoàn vé
- WF-GEN-017 Chuyển nhượng vé
- WF-GEN-018 Tặng vé
- WF-GEN-019 Check-in tại sự kiện
- WF-GEN-020 Xử lý vé đã được sử dụng
### Sự cố, tài chính, phân tích
- WF-GEN-021 Thay đổi sơ đồ sau khi bán vé
- WF-GEN-022 Tái phân bổ ghế hàng loạt
- WF-GEN-023 Hoãn hoặc hủy sự kiện
- WF-GEN-024 Hoàn tiền hàng loạt
- WF-GEN-025 Đối soát và thanh quyết toán
- WF-GEN-026 Phát hiện hành vi bất thường
- WF-GEN-027 Mô phỏng chiến lược bán vé
- WF-GEN-028 Kiểm thử tải và phục hồi sự cố
- WF-GEN-029 Truy vết giao dịch và xử lý khiếu nại
- WF-GEN-030 Tổng kết và phân tích sau sự kiện
### Ghi chú
- Mỗi WF-GEN có file riêng wf01..wf30 trong 07-workflows; ba luồng tổng thể ở overall-flows.md
- Luồng nội bộ module dùng mã WF-CODE-NNN, không đổi
- Mã WF-GEN bản nháp trước (đánh số theo chủ đề, ví dụ WF-GEN-0x0..132) đã được ánh xạ sang mã mới trong 07-workflows/README.md và không còn dùng

## Business Invariants — không role nào được vượt qua
- INV-001 Một performance_seat thuộc tối đa một hold hiệu lực hoặc một đơn PAID
- INV-002 Mỗi ghế SOLD ứng với đúng một vé hợp lệ
- INV-003 Mỗi journal_entry có tổng Nợ = tổng Có, posting append-only
- INV-004 Mỗi đơn tối đa một payment SUCCEEDED; đơn tổng 0 đồng không có payment
- INV-005 Tổng đã hoàn ≤ tổng đã thanh toán của đơn
- INV-006 Một vé check-in thành công một lần mỗi suất diễn
- INV-007 Một vé có đúng một chủ sở hữu hiện tại
- INV-008 Phiên bản sơ đồ PUBLISHED bất biến
- INV-009 Ghế giữ + đã bán của một hạng vé ≤ sức chứa hạng vé
- INV-010 Tổng đơn = giá item − giảm giá + phí, không âm
- INV-011 Ghế của vé đã xác nhận không bị đổi khi chưa có chấp nhận
- INV-012 Dữ liệu mô phỏng/kiểm thử không ghi vào schema vận hành
- INV-013 audit_logs và domain_events append-only
- INV-014 Một đơn chỉ chứa ghế của một suất diễn
- INV-015 Ví mô phỏng không âm (trừ tài khoản hệ thống)
- Mục tiêu 0% bán trùng ghế của đặc tả v2 tương ứng INV-001

## Separation of Duties
- SOD-01 Người tạo hoàn tiền thủ công không tự phê duyệt
- SOD-02 Operator tạo phương án phục hồi, Organizer duyệt nghiệp vụ, Accountant duyệt tài chính khi vượt ngưỡng
- SOD-03 Admin không duyệt sự kiện của tổ chức mình là thành viên
- SOD-04 Gán/thu hồi ADMIN, SUPER_ADMIN cần Super Admin khác duyệt
- SOD-05 Staff không sửa đơn, hoàn tiền, đổi ghế
- SOD-06 Người thực hiện giao dịch bù trừ không tự duyệt
- SOD-07 Không đổi chính sách phân phối khi đợt mở bán đang diễn ra
- Engine phê duyệt chung: người yêu cầu ≠ người duyệt cho mọi loại đối tượng

## Configurable Policies (mặc định)
- hold.ttl_seconds = 300
- order.max_tickets = 6
- hold.max_active_per_user_per_performance = 1
- payment.grace_seconds = 120 (đề xuất)
- queue.admission_token_ttl_seconds = 600 (đề xuất)
- refund.approval_threshold_vnd theo tổ chức
- recovery.offer_response_hours = 24, ít nhất 2 giờ trước giờ diễn
- resale.max_price_ratio = 1.10 × giá gốc (đề xuất)
- resale.platform_max_price_ratio = 1.20
- Giới hạn chuyển nhượng đặt tên transfer.*, do MOD-10 sở hữu

## Quyết định nghiệp vụ còn mở
- DM-OPEN-02 Thời điểm trả ghế về bán sau hoàn vé: đã chốt A (sau thu hồi vé và chi SUCCEEDED); mặc định refund_returns_inventory chưa chốt
- DM-OPEN-01 Đảm bảo INV-002 khi thu hồi/phát hành lại vé: outbox + job đối soát hay cùng transaction
- OD-WRM-8 Mang lượt chờ sang đợt mở bán sau; OD-WRM-9 giới hạn số lần gọi lại
- Tính lại phương án phục hồi trong giới hạn đã duyệt có cần duyệt lại không (SOD-02)
- Đăng nhập Google thật hay IdP mô phỏng; nguồn GeoIP; proxy Caddy hay Nginx
- Tài khoản Admin/Super Admin đầu tiên tạo bằng seed migration có audit
- Nội dung D-003..D-005 của mindmap gốc (ADR-003..005 Reserved)

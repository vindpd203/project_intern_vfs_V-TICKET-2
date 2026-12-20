# Features — MOD-10 Ticket Resale Marketplace (RSL)

> Mỗi `FEAT-RSL-NNN` tương ứng yêu cầu `FR-RSL-NNN` (cùng số) trong [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Tất cả: **Implementation Status = ⬜ Not Started (Planned)**. Priority ghi "Phase 4 — lõi" (cần cho luồng bán lại tối thiểu) hoặc "Phase 4 — mở rộng".
> Ký hiệu: P = giá listing (VND), F = phí chuyển nhượng, `face` = mệnh giá item gốc (OD-RSL-4).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md — M10 Ticket Resale Marketplace](../../04-requirements/product-specification-v2.md) (mục 10.1–10.4). Quyết định ràng buộc: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Chức năng trong đặc tả | FEAT | Độ phủ |
|---|---|---|---|
| 10.1 | Kiểm tra điều kiện chuyển nhượng | FEAT-RSL-013 | Mới |
| 10.1 | Đăng bán vé | FEAT-RSL-001, FEAT-RSL-004 | Đã có |
| 10.1 | Thiết lập giá bán lại | FEAT-RSL-001 (giá ≤ trần, BR-RSL-004) | Đã có |
| 10.1 | Xem phí chuyển nhượng | FEAT-RSL-001 (dry-run trả `feeVnd`, `estimatedPayoutVnd`) | Đã có |
| 10.1 | Chỉnh sửa tin đăng | FEAT-RSL-001 (A2 — sửa giá, API-RSL-004) | Đã có |
| 10.1 | Hủy tin đăng | FEAT-RSL-010 | Đã có |
| 10.1 | Theo dõi trạng thái giao dịch | FEAT-RSL-014 | Mới |
| 10.1 | Nhận tiền sau khi giao dịch hoàn tất | FEAT-RSL-005 | Đã có |
| 10.2 | Tìm kiếm vé bán lại | FEAT-RSL-002 | Mở rộng (tìm toàn sàn, không bắt buộc chọn suất diễn) |
| 10.2 | Lọc theo giá, khu vực, sự kiện | FEAT-RSL-002 | Mở rộng (thêm lọc theo sự kiện, từ khóa, ngày diễn) |
| 10.2 | Xem thông tin vị trí ghế | FEAT-RSL-002 | Đã có |
| 10.2 | Xem giá gốc và giá bán lại | FEAT-RSL-002 (`faceValueVnd`, `priceVnd`, % so mệnh giá) | Đã có |
| 10.2 | Đặt mua vé | FEAT-RSL-006 | Đã có |
| 10.2 | Thanh toán | FEAT-RSL-006 | Đã có |
| 10.2 | Nhận vé mới | FEAT-RSL-009 | Đã có |
| 10.2 | Xem lịch sử giao dịch | FEAT-RSL-014 | Mới |
| 10.3 | Khóa quyền sử dụng vé trong quá trình giao dịch | FEAT-RSL-004 (vé `LOCKED`, `lock_reason=RESALE`) | Đã có |
| 10.3 | Tạm giữ tiền trung gian mô phỏng | FEAT-RSL-005 | Đã có |
| 10.3 | Xác nhận thanh toán | FEAT-RSL-006 (`payment.payment.succeeded` → `ESCROWED`) | Đã có |
| 10.3 | Chuyển quyền sở hữu | FEAT-RSL-007 | Mở rộng (phát `resale.transaction.completed`, tăng `transfer_count` theo chuỗi vé) |
| 10.3 | Thu hồi mã vé cũ | FEAT-RSL-008 | Đã có |
| 10.3 | Phát hành mã vé mới | FEAT-RSL-009 | Đã có |
| 10.3 | Thu phí chuyển nhượng | FEAT-RSL-005 (BR-RSL-013) | Đã có |
| 10.3 | Chuyển tiền cho người bán | FEAT-RSL-005 | Đã có |
| 10.3 | Hoàn tác hoặc bồi hoàn khi giao dịch thất bại | FEAT-RSL-012 | Mở rộng (saga tạm dừng khi giao dịch bị giữ xét duyệt) |
| 10.4 | Cấu hình giá bán lại tối đa | FEAT-RSL-003 | Đã có |
| 10.4 | Giới hạn số lần chuyển nhượng | FEAT-RSL-015 | Mới |
| 10.4 | Cấu hình thời hạn chuyển nhượng | FEAT-RSL-015 (chuyển nhượng/tặng); cutoff bán lại giữ ở FEAT-RSL-003 | Mới |
| 10.4 | Cấm chuyển nhượng một số loại vé | FEAT-RSL-015 | Mới |
| 10.4 | Phát hiện hành vi đầu cơ | FEAT-RSL-016 | Mới |
| 10.4 | Quản lý khiếu nại | Customer Support (`support_cases`) — RSL cung cấp ngữ cảnh giao dịch và nhận chuyển cấp thành tranh chấp qua FEAT-RSL-011 | Thuộc module khác → MOD-09 |
| 10.4 | Xử lý tranh chấp | FEAT-RSL-011 | Mở rộng (nhận từ khiếu nại MOD-09; duyệt hoàn tiền qua engine phê duyệt MOD-01) |
| 10.4 | Tạm ngừng giao dịch bất thường | FEAT-RSL-017 | Mới |

Tổng: 33 gạch đầu dòng — 19 `Đã có`, 5 `Mở rộng`, 8 `Mới`, 1 `Thuộc module khác`.

**Chức năng dùng chung (mục V) và luồng (mục VI) liên quan đến RSL** — không tính vào 33 dòng trên:

| Nguồn | Nội dung | Xử lý trong RSL |
|---|---|---|
| V.1 Notification Center | Thông báo chuyển nhượng vé | Gửi bởi MOD-14 OPS; RSL cung cấp template và phát domain event (xem [technical-design.md §14](technical-design.md)) |
| V.2 Customer Support | Khiếu nại chuyển nhượng | Thuộc MOD-09 TKT; liên kết tranh chấp qua FEAT-RSL-011, BR-RSL-045 |
| V.3 Dashboard & Reporting | Dashboard chuyển nhượng | FEAT-RSL-018 (Mới) — dashboard nghiệp vụ của RSL; khung báo cáo/xuất file thuộc MOD-11 AIM |
| V.4 Approval Workflow | Phê duyệt hoàn tiền tranh chấp vượt ngưỡng | Engine phê duyệt MOD-01; RSL giữ trạng thái `PENDING_APPROVAL` của tranh chấp (BR-RSL-046) |
| V.5 Audit & Activity Log | Nhật ký thao tác | Ghi qua `AuditService` (kernel `audit_logs`), BR-RSL-030 |
| VI WF17, WF18 | Chuyển nhượng vé, tặng vé | MOD-09 thực thi; RSL sở hữu chính sách chuyển nhượng (FEAT-RSL-015) và dịch vụ kiểm tra điều kiện (FEAT-RSL-013) |

## Tổng quan

| FEAT | Tên | Actor chính | API | SCR | Priority |
|---|---|---|---|---|---|
| FEAT-RSL-001 | Đăng bán vé | Customer (seller) | API-RSL-001, 004, 006 | SCR-RSL-003, 004 | Phase 4 — lõi |
| FEAT-RSL-002 | Tìm kiếm vé bán lại | Guest, Customer | API-RSL-002, 003 | SCR-RSL-001, 002, 016 | Phase 4 — lõi |
| FEAT-RSL-003 | Thiết lập giới hạn giá | Organizer, Super Admin | API-RSL-007, 008, 009, 023 | SCR-RSL-007, 008 | Phase 4 — lõi |
| FEAT-RSL-004 | Khóa vé khi niêm yết | System (qua TKT) | API-RSL-001, 005 | SCR-RSL-003, 004 | Phase 4 — lõi |
| FEAT-RSL-005 | Escrow mô phỏng | System, Accountant | API-RSL-015 | SCR-RSL-011 | Phase 4 — lõi |
| FEAT-RSL-006 | Thanh toán mua lại | Customer (buyer) | API-RSL-010, 011, 012, 013 | SCR-RSL-002, 005 | Phase 4 — lõi |
| FEAT-RSL-007 | Chuyển quyền sở hữu | System | API-RSL-012 | SCR-RSL-006 | Phase 4 — lõi |
| FEAT-RSL-008 | Vô hiệu hóa vé cũ | System | — (lệnh nội bộ tới TKT) | SCR-RSL-006 | Phase 4 — lõi |
| FEAT-RSL-009 | Phát hành vé mới | System | — (lệnh nội bộ tới TKT) | SCR-RSL-006 | Phase 4 — lõi |
| FEAT-RSL-010 | Hủy listing / giao dịch | Customer, System | API-RSL-005, 014 | SCR-RSL-004, 005 | Phase 4 — lõi |
| FEAT-RSL-011 | Xử lý tranh chấp | Customer, Admin, Accountant | API-RSL-016..020, 024, 025 | SCR-RSL-006, 009, 010, 011 | Phase 4 — mở rộng |
| FEAT-RSL-012 | Phục hồi giao dịch | System, Operator | API-RSL-021, 022 | SCR-RSL-012 | Phase 4 — lõi |
| FEAT-RSL-013 | Kiểm tra điều kiện chuyển nhượng | Customer, System (MOD-09) | API-RSL-026 | SCR-RSL-003 | Phase 4 — lõi |
| FEAT-RSL-014 | Theo dõi trạng thái và lịch sử giao dịch | Customer | API-RSL-006, 012, 013 | SCR-RSL-004, 006 | Phase 4 — lõi |
| FEAT-RSL-015 | Chính sách chuyển nhượng | Organizer, Super Admin, System | API-RSL-007, 008, 009 | SCR-RSL-007, 008 | Phase 4 — lõi |
| FEAT-RSL-016 | Phát hiện hành vi đầu cơ | System, Admin | API-RSL-027, 028 | SCR-RSL-013, 014 | Phase 4 — mở rộng |
| FEAT-RSL-017 | Tạm ngừng giao dịch bất thường | Admin, System | API-RSL-029, 030 | SCR-RSL-014 | Phase 4 — mở rộng |
| FEAT-RSL-018 | Dashboard chuyển nhượng | Organizer, Admin, Accountant, Analyst | API-RSL-023, 031 | SCR-RSL-007, 011, 015 | Phase 4 — mở rộng |

---

## FEAT-RSL-001 — Đăng bán vé

| Trường | Nội dung |
|---|---|
| Tên chức năng | Đăng bán vé (Create resale listing) |
| Mô tả | Chủ vé chọn một vé `ISSUED` của mình, đặt giá ≤ trần, hệ thống tạo `resale_listings` trạng thái `ACTIVE` và yêu cầu TKT khóa vé |
| Mục đích | Cho khách không đi được thu hồi tiền qua kênh chính thức thay vì chợ đen |
| Actor | ROLE-02 Customer (người bán); System |
| Điều kiện trước | Đăng nhập; vé thuộc người bán (INV-007); vé `ISSUED`; đơn gốc `PAID` và không có yêu cầu hoàn tiền đang mở; sự kiện `resale.enabled=true`; suất diễn `SCHEDULED`/`ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED`; trước cutoff; người bán < 20 listing đang hoạt động |
| Điều kiện sau | Listing `ACTIVE` với `price_cap_vnd` snapshot; vé `LOCKED` (lock_reason `RESALE`); outbox `resale.listing.created` |
| Input | `ticketId`, `priceVnd`, header `Idempotency-Key` |
| Output | `listingId`, `status`, `priceVnd`, `priceCapVnd`, `expiresAt` (= cutoff), `estimatedPayoutVnd` (= P − F) |
| Business Rules | BR-RSL-001, 002, 003, 004, 006, 007, 027, 031, 032 |
| Main Flow | 1. Seller mở "Bán lại" từ vé → 2. UI gọi API-RSL-001 với `dryRun=true` để nhận trần giá, phí, payout ước tính → 3. Seller nhập giá → 4. API-RSL-001: kiểm tra quyền, eligibility vé (TKT), chính sách (EVT), trần → 5. Trong một DB transaction: INSERT listing + gọi `TicketService.lock(ticketId, RESALE, listingId)` (UPDATE có điều kiện `status='ISSUED'`) + ghi outbox → 6. Trả 201 |
| Alternative Flow | A1 `dryRun=true`: chỉ trả trần giá, phí, payout ước tính, không ghi. A2 Sửa giá (API-RSL-004) khi listing `ACTIVE`: giá mới ≤ trần **hiện hành** (BR-RSL-004), tăng `version`. A3 Gửi lại cùng `Idempotency-Key` → trả kết quả đã lưu |
| Exception Flow | E1 vé không thuộc người dùng → 404 `RSL_TICKET_NOT_FOUND` (không lộ tồn tại). E2 vé `CHECKED_IN`/`REVOKED`/`VOIDED`/hoàn tiền đang chờ → 409 `RSL_TICKET_NOT_ELIGIBLE`. E3 vé đã `LOCKED` → 409 `RSL_TICKET_ALREADY_LISTED` (hoặc khóa bởi sự cố). E4 vượt trần → 422 `RSL_PRICE_ABOVE_CAP`. E5 sau cutoff → 409 `RSL_LISTING_CUTOFF_PASSED`. E6 sự kiện tắt resale → 409 `RSL_RESALE_DISABLED`. E7 TKT lock thất bại do tranh chấp → rollback toàn bộ, 409 |
| Validation | `priceVnd` integer, ≥ `resale.min_price_vnd` (10.000), ≤ `price_cap_vnd`; `ticketId` UUID — xem [validations.md](validations.md) |
| Permissions | PERM-RSL-001 `resale_listing.create.own`, PERM-RSL-003 `resale_listing.update.own`, PERM-RSL-005 `resale_listing.read.own` |
| Màn hình liên quan | SCR-RSL-003, SCR-RSL-004 |
| API dự kiến | API-RSL-001, API-RSL-004, API-RSL-006 |
| Dependencies | MOD-09 TKT (eligibility, lock), MOD-02 EVT (policy, giờ diễn), MOD-04 BKG (mệnh giá `order_items`), MOD-08 PAY (trạng thái hoàn tiền của đơn gốc) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-001, 002, 003, 004, 007, 031 |
| Mở rộng (đặc tả v2) | Điều kiện đăng bán được đánh giá bởi `TransferPolicyService` (FEAT-RSL-013): thêm số lần đổi chủ theo chuỗi vé (BR-RSL-037), loại vé bị cấm (BR-RSL-039), hạn chế tài khoản (BR-RSL-042). Lỗi mới: 409 `RSL_TRANSFER_LIMIT_REACHED`, 409 `RSL_TICKET_TYPE_NOT_TRANSFERABLE`, 403 `RSL_ACCOUNT_RESTRICTED` |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-002 — Tìm kiếm vé bán lại

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tìm kiếm vé bán lại (Search listings) |
| Mô tả | Liệt kê listing `ACTIVE` theo suất diễn, khu, khoảng giá; sắp xếp theo giá/vị trí; hiển thị trên sơ đồ ghế (lớp phủ) |
| Mục đích | Người mua tìm được vé khi suất diễn đã bán hết ở kênh chính |
| Actor | ROLE-01 Guest, ROLE-02 Customer |
| Điều kiện trước | Sự kiện bật resale; suất diễn chưa qua cutoff |
| Điều kiện sau | Không thay đổi dữ liệu |
| Input | `performanceId` (bắt buộc), `sectionId?`, `tierId?`, `minPrice?`, `maxPrice?`, `sort` (`price_asc`/`price_desc`/`listed_at_desc`), `cursor`, `limit` (≤ 50) |
| Output | Danh sách `{listingId, seat{section,row,number}, tierName, priceVnd, faceValueVnd, listedAt}`; `nextCursor` |
| Business Rules | BR-RSL-033, BR-RSL-027, BR-RSL-003 |
| Main Flow | 1. Người dùng mở trang suất diễn → tab "Vé bán lại" → 2. API-RSL-002 truy vấn index `(performance_id, status, price_vnd)` → 3. UI hiển thị danh sách + đánh dấu ghế trên Canvas (dữ liệu tọa độ lấy từ MAP) → 4. Chọn listing → API-RSL-003 |
| Alternative Flow | A1 Không có kết quả → empty state gợi ý bật thông báo (ngoài phạm vi Phase 4, chỉ hiển thị thông điệp). A2 Listing đã `RESERVED` khi xem chi tiết → hiển thị "đang có người mua" |
| Exception Flow | E1 `performanceId` không tồn tại/không công khai → 404 `RSL_PERFORMANCE_NOT_ELIGIBLE`. E2 `limit` > 50 → 422 |
| Validation | `minPrice ≤ maxPrice`; `limit` 1..50; `sort` thuộc enum |
| Permissions | PERM-RSL-004 `resale_listing.list` |
| Màn hình liên quan | SCR-RSL-001, SCR-RSL-002 |
| API dự kiến | API-RSL-002, API-RSL-003 |
| Dependencies | MOD-03 MAP (tọa độ ghế), MOD-02 EVT (thông tin suất diễn) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-005, AC-RSL-032 |
| Mở rộng (đặc tả v2) | Tìm **toàn sàn**: `performanceId` không còn bắt buộc; thêm lọc `eventId`, `q` (tên sự kiện/địa điểm), `dateFrom`/`dateTo`; trang `/resale` (SCR-RSL-016) liệt kê sự kiện có listing `ACTIVE` kèm giá thấp nhất, rồi đi vào SCR-RSL-001. Chỉ sự kiện thỏa BR-RSL-047. AC-RSL-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-003 — Thiết lập giới hạn giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | Thiết lập giới hạn giá và bật/tắt resale |
| Mô tả | Organizer đặt `resale.enabled`, `resale.max_price_ratio` (≤ trần nền tảng), `resale.listing_cutoff_minutes` cho sự kiện; Super Admin đặt `resale.platform_max_price_ratio`; Organizer xem báo cáo tổng hợp resale của sự kiện |
| Mục đích | BTC kiểm soát thị trường thứ cấp, chống thổi giá |
| Actor | ROLE-03 Organizer; ROLE-10 Super Admin |
| Điều kiện trước | Organizer có scope tổ chức sở hữu sự kiện; sự kiện chưa `COMPLETED`/`CANCELLED` |
| Điều kiện sau | Giá trị mới lưu ở `event_policies` (qua service MOD-02) hoặc cấu hình nền tảng; audit log; event nội bộ `resale.policy.updated` |
| Input | `enabled`, `maxPriceRatio` (decimal 2 chữ số, lưu dạng bps), `listingCutoffMinutes` |
| Output | Chính sách hiệu lực + `platformMaxPriceRatio` |
| Business Rules | BR-RSL-004, 005, 027, 003, 030 |
| Main Flow | 1. Organizer mở SCR-RSL-007 → 2. API-RSL-007 trả chính sách hiện hành → 3. Sửa và lưu API-RSL-008 → 4. RSL kiểm tra `0.50 ≤ ratio ≤ platform max` (cho phép < 1.00 nếu BTC muốn bán lại dưới mệnh giá) → 5. Gọi MOD-02 cập nhật `event_policies` → 6. Audit |
| Alternative Flow | A1 Tắt resale khi đang có listing `ACTIVE`: các listing bị hủy (lý do `RESALE_DISABLED`), vé mở khóa; giao dịch đang chạy tiếp tục đến kết thúc. A2 Super Admin hạ trần nền tảng dưới ratio của một số sự kiện: ratio hiệu lực = min(event, platform) cho listing mới; báo cáo danh sách sự kiện bị ảnh hưởng |
| Exception Flow | E1 ratio > platform max → 422 `RSL_RATIO_ABOVE_PLATFORM_MAX`. E2 ratio < 0.50 hoặc quá 2 chữ số thập phân → 422 `RSL_RATIO_INVALID`. E3 sự kiện thuộc tổ chức khác → 404 `GEN_NOT_FOUND` (không lộ tồn tại) |
| Validation | `maxPriceRatio` 0.50–`platformMax`; `listingCutoffMinutes` 30–1440; `platformMaxPriceRatio` 1.00–2.00 |
| Permissions | PERM-RSL-007 `resale_policy.update.organization`, PERM-RSL-008 `resale_policy.update.platform`, PERM-RSL-020 `resale_report.read.organization` |
| Màn hình liên quan | SCR-RSL-007, SCR-RSL-008 |
| API dự kiến | API-RSL-007, API-RSL-008, API-RSL-009, API-RSL-023 |
| Dependencies | MOD-02 EVT (`event_policies`), cấu hình nền tảng (OD-RSL-5), MOD-01 ACC (scope) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-006, AC-RSL-007, AC-RSL-031 |
| Mở rộng (đặc tả v2) | Khối chính sách **chuyển nhượng** (số lần, thời hạn, loại vé bị cấm) dùng chung API/màn hình nhưng là FEAT-RSL-015; panel tóm tắt của SCR-RSL-007 là một phần của FEAT-RSL-018 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-004 — Khóa vé khi niêm yết

| Trường | Nội dung |
|---|---|
| Tên chức năng | Khóa vé (Ticket lock for resale) |
| Mô tả | Vé chuyển `ISSUED → LOCKED` khi listing tạo; `LOCKED → ISSUED` khi listing `CANCELLED`/`EXPIRED`; vé `LOCKED` không thể check-in, chuyển nhượng, niêm yết lần hai |
| Mục đích | Không để người bán vừa bán vừa dùng/chuyển vé (chống bán hai lần) |
| Actor | System (RSL gọi TKT) |
| Điều kiện trước | Vé `ISSUED`, không bị khóa bởi lý do khác |
| Điều kiện sau | `tickets.status=LOCKED`, `lock_reason=RESALE`, `lock_ref=listingId`; `ticket.ticket.locked` (TKT phát) |
| Input | `ticketId`, `listingId` |
| Output | Kết quả khóa/mở khóa |
| Business Rules | BR-RSL-007, BR-RSL-028 |
| Main Flow | Khóa: trong transaction tạo listing (FEAT-RSL-001 bước 5). Mở khóa: trong transaction hủy/hết hạn listing — `TicketService.unlock(ticketId, lockRef=listingId)` chỉ thành công khi `lock_ref` khớp |
| Alternative Flow | A1 MOD-12 cần khóa vé đang niêm yết: RCV gọi `ResaleService.suspendForIncident(ticketIds)` → listing `ACTIVE` → `CANCELLED` (reason `INCIDENT`), TKT chuyển `lock_reason=RECOVERY` mà không qua `ISSUED`; listing `RESERVED` → giao dịch bị bù trừ (BR-RSL-016) |
| Exception Flow | E1 `lock_ref` không khớp khi mở khóa → không mở (vé đang bị quy trình khác giữ), ghi cảnh báo. E2 TKT không phản hồi → rollback transaction tạo listing |
| Validation | `lock_ref` bắt buộc; chỉ RSL được mở khóa vé có `lock_reason=RESALE` |
| Permissions | Không có quyền trực tiếp cho người dùng; kích hoạt qua PERM-RSL-001/002 |
| Màn hình liên quan | SCR-RSL-003, SCR-RSL-004 (hiển thị nhãn "Đang bán lại — vé tạm khóa") |
| API dự kiến | API-RSL-001, API-RSL-005 (gián tiếp) |
| Dependencies | MOD-09 TKT, MOD-12 RCV |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-008, AC-RSL-029 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-005 — Giữ tiền trung gian (escrow) mô phỏng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Escrow mô phỏng và giải ngân |
| Mô tả | Tiền người mua được ghi Có vào tài khoản sổ cái `RESALE_ESCROW` (MOD-08); đến `payout_release_at` không có tranh chấp mở → giải ngân: Nợ escrow P_net, Có ví người bán (P_net − F), Có `PLATFORM_FEE_REVENUE` F; Accountant theo dõi số dư escrow |
| Mục đích | Bảo vệ người mua tới khi suất diễn diễn ra; tách bạch tiền nền tảng giữ hộ |
| Actor | System; ROLE-06 Accountant (xem, đối soát) |
| Điều kiện trước | Thanh toán `SUCCEEDED` cho giao dịch |
| Điều kiện sau | Giao dịch `ESCROWED` (sau thu tiền) / `SETTLED` (sau giải ngân); số dư escrow của giao dịch = 0 sau giải ngân hoặc hoàn tiền |
| Input | `resaleTransactionId`, `paymentId`, số tiền |
| Output | `journal_entries` cân bằng; báo cáo escrow (API-RSL-015) |
| Business Rules | BR-RSL-012, 013, 017, 019, 020 |
| Main Flow | 1. Nhận `payment.payment.succeeded` (reference RESALE) → 2. Yêu cầu PAY post entry capture vào escrow (idempotency key `rsl:{txId}:capture`) → 3. Job giải ngân (OPS) quét `payout_release_at ≤ now AND payout_hold=false AND status=TRANSFERRED` → 4. PAY post entry settlement (`rsl:{txId}:settle`) → 5. Giao dịch `SETTLED`, phát `resale.transaction.settled` |
| Alternative Flow | A1 Tranh chấp mở → `payout_hold=true`, job bỏ qua. A2 Hoàn tiền một phần do tranh chấp: P_net = P − R; F tính trên P_net |
| Exception Flow | E1 PAY lỗi tạm thời → retry theo BR-RSL-034. E2 Hết retry → đánh dấu `stuck`, Operator xử lý (FEAT-RSL-012) |
| Validation | Số tiền BIGINT > 0; tổng Nợ = tổng Có (INV-003) |
| Permissions | PERM-RSL-013 `resale_escrow.read` |
| Màn hình liên quan | SCR-RSL-011 |
| API dự kiến | API-RSL-015 |
| Dependencies | MOD-08 PAY (ledger, wallet), MOD-02 EVT (giờ kết thúc suất diễn), MOD-14 OPS (job) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-013, AC-RSL-017 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-006 — Thanh toán mua lại

| Trường | Nội dung |
|---|---|
| Tên chức năng | Mua và thanh toán vé bán lại |
| Mô tả | Người mua giữ listing (`ACTIVE → RESERVED`, TTL 300 s), tạo `resale_transactions` `PAYMENT_PENDING`, thanh toán qua PAY mô phỏng (ví hoặc thẻ giả lập) |
| Mục đích | Đảm bảo một listing chỉ bán cho đúng một người, có thời hạn |
| Actor | ROLE-02 Customer (người mua) |
| Điều kiện trước | Đăng nhập; listing `ACTIVE`; người mua ≠ người bán; người mua chưa đạt `resale.max_purchases_per_buyer_per_performance` |
| Điều kiện sau | Thành công: giao dịch `ESCROWED` → kích hoạt hoán đổi (FEAT-RSL-007). Thất bại: giao dịch `FAILED`/`EXPIRED`, listing về `ACTIVE` (hoặc `EXPIRED` nếu đã qua cutoff) |
| Input | `listingId`, `Idempotency-Key`; khi thanh toán: `method` (`WALLET`/`SIMULATED_CARD`), `Idempotency-Key` |
| Output | `transactionId`, `amountVnd`, `reservationExpiresAt`, trạng thái thanh toán |
| Business Rules | BR-RSL-008, 009, 010, 011, 018, 026, 031 |
| Main Flow | 1. API-RSL-010: `UPDATE resale_listings SET status='RESERVED', reserved_until=now()+ttl WHERE id=$1 AND status='ACTIVE' AND seller_user_id<>$buyer` → 1 dòng = thắng → INSERT transaction (price snapshot) + outbox `resale.listing.reserved` → 2. UI chuyển SCR-RSL-005 → 3. API-RSL-011 gọi PAY tạo payment `reference_type=RESALE_TRANSACTION` → 4. `payment.payment.succeeded` → FEAT-RSL-005 capture → `ESCROWED` |
| Alternative Flow | A1 Thanh toán thất bại khi còn TTL: giao dịch `FAILED`, listing `ACTIVE`; người mua có thể mua lại (giao dịch mới). A2 Retry cùng key → kết quả cũ |
| Exception Flow | E1 0 dòng cập nhật → 409 `RSL_LISTING_NOT_AVAILABLE`. E2 buyer = seller → 422 `RSL_BUYER_IS_SELLER`. E3 vượt giới hạn → 422 `RSL_PURCHASE_LIMIT_EXCEEDED`. E4 thanh toán đến sau `reserved_until` → PAY vẫn ghi nhận, RSL yêu cầu hoàn tiền tự động (EC-RSL-002), 409 `RSL_RESERVATION_EXPIRED` |
| Validation | `method` enum; Idempotency-Key UUID; số tiền do server tính |
| Permissions | PERM-RSL-009 `resale_listing.purchase`, PERM-RSL-010 `resale_transaction.read.own` |
| Màn hình liên quan | SCR-RSL-002, SCR-RSL-005 |
| API dự kiến | API-RSL-010, API-RSL-011, API-RSL-012, API-RSL-013 |
| Dependencies | MOD-08 PAY, MOD-14 OPS (job hết hạn reservation) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-009, 010, 011, 012, 014, 030, 032 |
| Mở rộng (đặc tả v2) | `resale.listing.reserved` trở thành domain event canonical (trước là nội bộ). Người mua bị hạn chế (FEAT-RSL-017) → 403 `RSL_ACCOUNT_RESTRICTED` |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-007 — Chuyển quyền sở hữu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Chuyển quyền sở hữu (Ownership swap) |
| Mô tả | Sau khi `ESCROWED`, RSL gửi lệnh `TicketService.reissueForResale(oldTicketId, buyerId, txId)`; TKT thực hiện trong **một** DB transaction: void vé cũ (FEAT-RSL-008), tạo vé mới (FEAT-RSL-009), ghi `ticket_ownerships` (seller → buyer) |
| Mục đích | Đảm bảo luôn đúng một vé hợp lệ, đúng một chủ sở hữu (INV-002, INV-007) |
| Actor | System |
| Điều kiện trước | Giao dịch `ESCROWED`; vé cũ `LOCKED` với `lock_ref=listingId` |
| Điều kiện sau | Giao dịch `TRANSFERRED` (`new_ticket_id` ghi nhận); listing `SOLD`; outbox `resale.listing.sold`; TKT phát `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred` |
| Input | `oldTicketId`, `buyerUserId`, `resaleTransactionId` (idempotency key `rsl:{txId}:swap`) |
| Output | `newTicketId` |
| Business Rules | BR-RSL-014, BR-RSL-016 |
| Main Flow | 1. Saga step SWAP → 2. TKT transaction (xem FEAT-RSL-008/009) → 3. RSL cập nhật giao dịch `TRANSFERRED` + listing `SOLD` + outbox (transaction riêng của RSL, idempotent) → 4. Thông báo người mua/người bán (MOD-14 notification) |
| Alternative Flow | A1 Lệnh lặp (retry) với cùng key → TKT trả `newTicketId` đã tạo, không tạo vé thứ hai |
| Exception Flow | E1 Vé cũ không còn `LOCKED/RESALE` (bị thu hồi, khóa sự cố) → TKT trả lỗi nghiệp vụ → bù trừ: hoàn escrow (BR-RSL-016). E2 TKT lỗi tạm thời → retry; hết retry → bù trừ (chưa hoán đổi nên được phép hoàn) |
| Validation | Idempotency key bắt buộc; `buyerUserId` tồn tại, không bị khóa vĩnh viễn |
| Permissions | Không cấp cho người dùng — chỉ saga nội bộ |
| Màn hình liên quan | SCR-RSL-006 |
| API dự kiến | API-RSL-012 (xem trạng thái) |
| Dependencies | MOD-09 TKT |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-015 |
| Mở rộng (đặc tả v2) | Khi giao dịch sang `TRANSFERRED` (vé mới đã phát hành cho người mua) RSL phát domain event canonical `resale.transaction.completed` (payload: transactionId, listingId, oldTicketId, newTicketId, amountVnd, performanceId) cùng outbox với `resale.listing.sold`. Bán lại tính là một lần đổi chủ: TKT tăng `transfer_count` của chuỗi vé khi `reissueForResale` (BR-RSL-037). AC-RSL-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-008 — Vô hiệu hóa vé cũ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Vô hiệu hóa vé cũ |
| Mô tả | Vé của người bán `LOCKED → VOIDED` (`void_reason=RESALE`, `replaced_by_ticket_id`), QR/secret cũ bị từ chối tại cổng |
| Mục đích | Người bán không thể dùng ảnh chụp QR cũ để vào cửa |
| Actor | System (TKT thực thi theo lệnh RSL) |
| Điều kiện trước | Bước SWAP đang chạy |
| Điều kiện sau | Vé cũ `VOIDED`; check-in bằng QR cũ trả kết quả `REJECTED_VOIDED` |
| Input | `oldTicketId` |
| Output | Trạng thái vé cũ |
| Business Rules | BR-RSL-014, BR-RSL-015 |
| Main Flow | Bước đầu trong transaction TKT: `UPDATE tickets SET status='VOIDED' WHERE id=$old AND status='LOCKED' AND lock_ref=$listing` (1 dòng bắt buộc) — void **trước** insert vé mới để partial unique index INV-002 không xung đột |
| Alternative Flow | A1 Ứng dụng Staff offline có cache vé cũ: khi đồng bộ, bản check-in offline bằng vé `VOIDED` bị đánh dấu xung đột (quy tắc của MOD-09) |
| Exception Flow | E1 0 dòng → rollback toàn bộ transaction TKT |
| Validation | Trạng thái nguồn phải `LOCKED` |
| Permissions | Không cấp cho người dùng |
| Màn hình liên quan | SCR-RSL-006 (người bán thấy "Vé đã chuyển cho người mua") |
| API dự kiến | Không có REST; lệnh nội bộ |
| Dependencies | MOD-09 TKT |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-015, AC-RSL-016 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-009 — Phát hành vé mới

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phát hành vé mới cho người mua |
| Mô tả | TKT tạo vé `ISSUED` mới cùng `performance_seat_id`, cùng `order_item_id` gốc, `issue_reason=RESALE`, `origin_ticket_id`=vé cũ, chủ sở hữu = người mua, secret QR mới |
| Mục đích | Người mua có vé hợp lệ duy nhất; truy vết được nguồn gốc |
| Actor | System |
| Điều kiện trước | Vé cũ vừa `VOIDED` trong cùng transaction |
| Điều kiện sau | Vé mới `ISSUED`; `ticket_ownerships` thêm dòng (from seller, to buyer, reason RESALE, ref txId); `performance_seats` vẫn `SOLD` |
| Input | `performanceSeatId`, `buyerUserId`, `originTicketId`, `resaleTransactionId` |
| Output | `newTicketId`, QR mới (người mua xem trong "Vé của tôi") |
| Business Rules | BR-RSL-014, BR-RSL-015 |
| Main Flow | INSERT vé mới → INSERT ownership → outbox các event TKT → COMMIT |
| Alternative Flow | A1 Retry cùng `resaleTransactionId` → trả vé đã phát hành (unique `tickets(resale_transaction_id)`) |
| Exception Flow | E1 Vi phạm partial unique index (còn vé hợp lệ khác cho ghế) → rollback, báo lỗi invariant, cảnh báo Operator |
| Validation | `resaleTransactionId` unique trên vé mới |
| Permissions | Không cấp cho người dùng |
| Màn hình liên quan | SCR-RSL-006 |
| API dự kiến | Không có REST; lệnh nội bộ |
| Dependencies | MOD-09 TKT |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-015, AC-RSL-016 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-010 — Hủy listing / hủy giao dịch

| Trường | Nội dung |
|---|---|
| Tên chức năng | Hủy listing, hủy giao dịch chưa thanh toán, hủy hàng loạt theo hệ thống |
| Mô tả | Người bán hủy listing `ACTIVE`; người mua hủy giao dịch `PAYMENT_PENDING`; hệ thống hủy khi suất diễn hủy/hoãn, sự kiện tắt resale, người bán bị khóa tài khoản, cutoff (→ `EXPIRED`) |
| Mục đích | Trả vé về trạng thái dùng được, giải phóng listing |
| Actor | ROLE-02 Customer; System |
| Điều kiện trước | Listing `ACTIVE` (người bán) / giao dịch `PAYMENT_PENDING` (người mua) |
| Điều kiện sau | Listing `CANCELLED`/`EXPIRED` + vé `ISSUED` (hoặc giữ `LOCKED` cho RECOVERY); giao dịch `CANCELLED`; outbox `resale.listing.cancelled` |
| Input | `listingId` hoặc `transactionId`, `reason` (enum) |
| Output | Trạng thái mới |
| Business Rules | BR-RSL-024, 025, 003, 016 |
| Main Flow | Người bán: API-RSL-005 → UPDATE có điều kiện `status='ACTIVE'` → unlock vé → outbox. Người mua: API-RSL-014 → giao dịch `CANCELLED`, listing `RESERVED → ACTIVE`, PAY hủy payment `PENDING` |
| Alternative Flow | A1 `catalog.performance.cancelled`/`catalog.event.cancelled`: hủy toàn bộ listing `ACTIVE/RESERVED`, giao dịch `ESCROWED`/`TRANSFERRED` chưa giải ngân → hoàn escrow cho người mua (vé người mua bị TKT `REVOKED` theo luồng hủy sự kiện). A2 `catalog.event.postponed`: hủy listing `ACTIVE`, chặn tạo mới. A3 `identity.user.locked` (người bán): hủy listing `ACTIVE`, đặt `payout_hold=true` cho giao dịch chưa giải ngân |
| Exception Flow | E1 Listing `RESERVED` → 409 `RSL_LISTING_NOT_CANCELLABLE`. E2 Giao dịch đã `ESCROWED` → 409 `RSL_TRANSACTION_NOT_CANCELLABLE` (chỉ qua tranh chấp) |
| Validation | `reason` thuộc enum; version khớp (optimistic lock) |
| Permissions | PERM-RSL-002 `resale_listing.cancel.own`, PERM-RSL-011 `resale_transaction.cancel.own` |
| Màn hình liên quan | SCR-RSL-004, SCR-RSL-005 |
| API dự kiến | API-RSL-005, API-RSL-014 |
| Dependencies | MOD-09 TKT, MOD-08 PAY, MOD-02 EVT (events), MOD-01 ACC (events) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-018, 019, 020, 033 |
| Mở rộng (đặc tả v2) | Lý do hủy hệ thống thêm `SUSPENDED` (FEAT-RSL-017). Hoãn: tiêu thụ cả `catalog.performance.postponed` (suất diễn) và `catalog.event.postponed` (sự kiện) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-011 — Xử lý tranh chấp

| Trường | Nội dung |
|---|---|
| Tên chức năng | Mở và xử lý tranh chấp |
| Mô tả | Người mua hoặc người bán mở tranh chấp trước `payout_release_at`; Admin nhận xử lý, quyết định `RELEASE_TO_SELLER` / `PARTIAL_REFUND` / `FULL_REFUND`; hoàn tiền ≥ ngưỡng cần Accountant duyệt |
| Mục đích | Có kênh giải quyết sai lệch (vé không quét được do lỗi hệ thống, trừ tiền sai, người bán không nhận payout) |
| Actor | ROLE-02 Customer, ROLE-09 Admin, ROLE-06 Accountant |
| Điều kiện trước | Người mở là một bên của giao dịch; giao dịch `TRANSFERRED` (hoặc `ESCROWED` quá hạn); chưa có tranh chấp mở; trước `payout_release_at` |
| Điều kiện sau | `RESOLVED` với kết quả; PAY thực hiện hoàn/giải ngân tương ứng; `FULL_REFUND` khi vé người mua chưa `CHECKED_IN` → TKT thu hồi vé (`REVOKED`) theo luồng thu hồi chuẩn |
| Input | Mở: `reasonCode`, `description` (≤ 2000), `evidenceRefs[]`. Xử lý: `outcome`, `refundAmountVnd`, `resolutionNote` |
| Output | `disputeId`, `status`, `outcome`, `approvalRequired` |
| Business Rules | BR-RSL-020, 021, 022, 023, 030, 031 |
| Main Flow | 1. Customer API-RSL-016 → `OPEN`, `payout_hold=true` → 2. Admin API-RSL-024 nhận → `UNDER_REVIEW` (kiểm tra SoD) → 3. API-RSL-019 quyết định → nếu hoàn < ngưỡng: `RESOLVED`, thực thi ngay; ≥ ngưỡng: `PENDING_APPROVAL` → 4. Accountant API-RSL-020 duyệt → `RESOLVED`, PAY hoàn (key `rsl:{txId}:dispute:{disputeId}`) → 5. `payout_hold=false`, job giải ngân phần còn lại |
| Alternative Flow | A1 Accountant từ chối → về `UNDER_REVIEW`, Admin quyết định lại. A2 Người mở rút (API-RSL-025) khi `OPEN` → `WITHDRAWN`. A3 Admin bác (`REJECTED`) → giải ngân bình thường |
| Exception Flow | E1 Quá hạn → 409 `RSL_DISPUTE_WINDOW_CLOSED`. E2 Đã có tranh chấp mở → 409 `RSL_DISPUTE_ALREADY_OPEN`. E3 Admin vi phạm SoD → 403 `RSL_SOD_VIOLATION`. E4 Hoàn > đã thu → 422 `RSL_REFUND_EXCEEDS_CAPTURED` |
| Validation | `refundAmountVnd` 1..(P − đã hoàn) với `PARTIAL_REFUND`; = P với `FULL_REFUND`; `resolutionNote` ≥ 20 ký tự |
| Permissions | PERM-RSL-014, 015, 016, 017 |
| Màn hình liên quan | SCR-RSL-006, SCR-RSL-009, SCR-RSL-010, SCR-RSL-011 |
| API dự kiến | API-RSL-016, 017, 018, 019, 020, 024, 025 |
| Dependencies | MOD-08 PAY (refund), MOD-09 TKT (revoke), MOD-01 ACC (thành viên tổ chức để kiểm tra SoD) |
| Priority | Phase 4 — mở rộng |
| Acceptance Criteria | AC-RSL-021, 022, 023, 024 |
| Mở rộng (đặc tả v2) | (a) **Khiếu nại** chuyển nhượng là yêu cầu hỗ trợ của MOD-09 (Customer Support); khi cần quyết định tiền, Staff/Operator xử lý yêu cầu chuyển cấp sang tranh chấp qua service `ResaleDisputeService.openFromSupportCase(supportCaseId, transactionId, side)` — tranh chấp lưu `support_case_id`, kết quả được báo ngược cho yêu cầu hỗ trợ (BR-RSL-045). (b) Hoàn tiền ≥ ngưỡng: tranh chấp sang `PENDING_APPROVAL` và tạo approval request ở **engine phê duyệt MOD-01** (`subject_type=RESALE_DISPUTE_REFUND`); RSL phản ứng với `identity.approval.approved`/`rejected` (BR-RSL-046). API-RSL-020 chuyển `Deprecated (ADR-014)`. AC-RSL-045, 046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-012 — Phục hồi giao dịch (saga recovery)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phục hồi giao dịch bán lại dở dang |
| Mô tả | Saga lưu `saga_step`, `retry_count`, `next_retry_at`; worker tiếp tục bước dở dang sau crash; lỗi trước SWAP → bù trừ ngược (hoàn escrow); lỗi sau SWAP → chỉ retry tiến; hết retry → `stuck=true`, Operator xem và kích hoạt hành động được phép |
| Mục đích | Không mất tiền, không mất vé, không nhân đôi bút toán khi lỗi (trụ cột Recovery) |
| Actor | System; ROLE-07 Operator |
| Điều kiện trước | Giao dịch ở trạng thái không kết thúc (`PAYMENT_PENDING`, `ESCROWED`, `COMPENSATING`, `TRANSFERRED` chờ giải ngân) |
| Điều kiện sau | Giao dịch đạt trạng thái kết thúc hợp lệ (`SETTLED`, `REFUNDED`, `FAILED`, `EXPIRED`, `CANCELLED`) hoặc vẫn `stuck` kèm lý do |
| Input | Operator: `action` (`RETRY_STEP` / `COMPENSATE` / `MARK_REVIEWED`), `reason` (≥ 20 ký tự), `Idempotency-Key` |
| Output | Trạng thái saga sau hành động, audit record |
| Business Rules | BR-RSL-016, 017, 031, 034, 030 |
| Main Flow | 1. Job `resale.saga.resume` mỗi 30 s lấy giao dịch `next_retry_at ≤ now` (`FOR UPDATE SKIP LOCKED`) → 2. Thực hiện lại bước theo `saga_step` với idempotency key của bước → 3. Thành công → bước kế; thất bại → `retry_count+1`, backoff 2^n × 10 s → 4. `retry_count ≥ 5` → `stuck=true`, cảnh báo Operations Center |
| Alternative Flow | A1 Operator `COMPENSATE` chỉ khi `saga_step < SWAP`. A2 `RETRY_STEP` đặt lại `retry_count=0`. A3 `MARK_REVIEWED` cho trường hợp đã xử lý thủ công ở PAY (chỉ ghi chú, không đổi tiền) |
| Exception Flow | E1 `COMPENSATE` sau SWAP → 409 `RSL_RECOVERY_ACTION_NOT_ALLOWED`. E2 Hai Operator thao tác cùng lúc → `version` conflict 409 `RSL_VERSION_CONFLICT` |
| Validation | `action` enum; `reason` bắt buộc; Idempotency-Key bắt buộc |
| Permissions | PERM-RSL-018 `resale_saga.read`, PERM-RSL-019 `resale_saga.recover` |
| Màn hình liên quan | SCR-RSL-012 |
| API dự kiến | API-RSL-021, API-RSL-022 |
| Dependencies | MOD-14 OPS (job, alert), MOD-08 PAY, MOD-09 TKT, MOD-20 TTM (truy vết event log) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-025, 026, 027 |
| Mở rộng (đặc tả v2) | Giao dịch có `review_hold=true` (FEAT-RSL-017) bị job resume bỏ qua; khi hồ sơ `CLEARED` saga chạy tiếp từ `saga_step` hiện tại, khi `CONFIRMED` hoặc đến cutoff thì chuyển `COMPENSATE` (BR-RSL-044). Giao dịch bị giữ không tính là `stuck` |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-013 — Kiểm tra điều kiện chuyển nhượng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Kiểm tra điều kiện chuyển nhượng (Transfer eligibility check) |
| Mô tả | Dịch vụ duy nhất đánh giá một vé có được **bán lại**, **chuyển nhượng** hay **tặng** không, theo chính sách chuyển nhượng do RSL sở hữu (FEAT-RSL-015) và các điều kiện bán lại (FEAT-RSL-001). Trả về **tất cả** lý do không đạt (không dừng ở lý do đầu tiên) kèm thông số chính sách hiệu lực. Customer gọi qua API-RSL-026; MOD-09 gọi in-process `TransferPolicyService.evaluate` trước khi chuyển nhượng/tặng (WF17, WF18) |
| Mục đích | Người bán biết trước vì sao vé không bán/chuyển được; một nguồn quy tắc duy nhất cho cả bán lại, chuyển nhượng và tặng (không để MOD-09 và MOD-10 lệch nhau) |
| Actor | ROLE-02 Customer (chủ vé); System (MOD-09 TKT, FEAT-RSL-001) |
| Điều kiện trước | Đăng nhập; vé thuộc người gọi (INV-007) |
| Điều kiện sau | Không thay đổi dữ liệu |
| Input | `ticketId`, `action` ∈ {`RESALE`, `TRANSFER`, `GIFT`} |
| Output | `{ action, eligible, reasons: [{ code, message }], policy: { transferCount, maxTransfers, cutoffAt, blockedByTicketType }, resale?: { priceCapVnd, minPriceVnd, feeBps, estimatedPayoutAtCapVnd } }` |
| Business Rules | BR-RSL-001, 002, 003, 027, 032, 036, 037, 038, 039, 042 |
| Main Flow | 1. Tải vé (TKT), suất diễn và chính sách (EVT `event_policies`, cấu hình nền tảng) → 2. Chạy lần lượt mọi kiểm tra, gom lý do: trạng thái vé `ISSUED`, hoàn tiền đang mở, trạng thái suất diễn, `transfer.enabled`/`resale.enabled`, `transfer_count < transfer.max_count`, thời hạn (`transfer.cutoff_hours` cho TRANSFER/GIFT, `resale.listing_cutoff_minutes` cho RESALE), loại vé bị cấm, hạn chế tài khoản (FEAT-RSL-017), số listing hoạt động (chỉ RESALE) → 3. `eligible = reasons rỗng` |
| Alternative Flow | A1 `action=RESALE` và đạt → kèm trần giá, phí, payout ước tính (thay cho dry-run cũ của API-RSL-001, dry-run vẫn giữ). A2 MOD-09 gọi in-process với `actorUserId` → cùng kết quả, MOD-09 ánh xạ mã lý do sang mã lỗi `TKT_*` của mình |
| Exception Flow | E1 Vé không thuộc người gọi → 404 `RSL_TICKET_NOT_FOUND` (không lộ tồn tại). E2 Không đọc được chính sách (EVT lỗi) → 503 `RSL_POLICY_UNAVAILABLE`; MOD-09 phải từ chối chuyển nhượng (fail-closed, BR-RSL-036) |
| Validation | `ticketId` UUID; `action` thuộc enum |
| Permissions | PERM-RSL-021 `transfer_eligibility.read.own` |
| Màn hình liên quan | SCR-RSL-003 (khối "Điều kiện bán lại"); màn hình chuyển nhượng/tặng vé của MOD-09 dùng chung API |
| API dự kiến | API-RSL-026; service interface `TransferPolicyService.evaluate(ticketId, action, actorUserId)` |
| Dependencies | MOD-09 TKT (trạng thái vé, `transfer_count`, nguồn phát hành), MOD-02 EVT (chính sách, trạng thái suất diễn, hạng vé), MOD-08 PAY (hoàn tiền đang mở), MOD-01 ACC |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-014 — Theo dõi trạng thái và lịch sử giao dịch

| Trường | Nội dung |
|---|---|
| Tên chức năng | Theo dõi trạng thái giao dịch (người bán) và lịch sử giao dịch (người bán, người mua) |
| Mô tả | Mỗi bên xem danh sách giao dịch bán lại của mình (lọc theo vai trò `SELLER`/`BUYER`, trạng thái, khoảng thời gian) và chi tiết với **timeline** các mốc: đặt giữ, đã thanh toán (escrow), đã chuyển vé, đang giữ xét duyệt, tranh chấp, đã giải ngân/đã hoàn. Cập nhật thời gian thực qua WebSocket `resale.transaction_updated` |
| Mục đích | Người bán biết khi nào nhận tiền và vì sao bị giữ; người mua tra lại vé đã mua; cả hai có bằng chứng khi khiếu nại |
| Actor | ROLE-02 Customer (người bán, người mua) |
| Điều kiện trước | Đăng nhập; là một bên của giao dịch |
| Điều kiện sau | Không thay đổi dữ liệu |
| Input | Danh sách: `side?`, `status?`, `from?`, `to?`, `cursor`, `limit`. Chi tiết: `transactionId` |
| Output | `{ transactionId, side, status, amountVnd, feeVnd, payoutVnd, refundedVnd, payoutReleaseAt, holdReason?, timeline: [{ milestone, at }], counterpartyMasked, newTicketId? (chỉ người mua), dispute? }` |
| Business Rules | BR-RSL-033, BR-RSL-048 |
| Main Flow | 1. Mở "Bán lại của tôi" (SCR-RSL-004) → tab Đã bán/Đã mua → API-RSL-013 → 2. Chọn giao dịch → API-RSL-012 trả timeline → 3. Trang chi tiết (SCR-RSL-006) đăng ký kênh `user:{id}` để nhận cập nhật |
| Alternative Flow | A1 Giao dịch bị giữ xét duyệt (FEAT-RSL-017) → `holdReason=UNDER_REVIEW`, không lộ tín hiệu đầu cơ. A2 Có tranh chấp → hiển thị trạng thái tranh chấp và liên kết yêu cầu hỗ trợ MOD-09 nếu có |
| Exception Flow | E1 Không phải một bên → 404 `RSL_TRANSACTION_NOT_FOUND`. E2 `from > to` → 422 `RSL_INVALID_QUERY` |
| Validation | `side` ∈ {`SELLER`, `BUYER`}; khoảng thời gian ≤ 366 ngày; `limit` 1..50 |
| Permissions | PERM-RSL-005 `resale_listing.read.own`, PERM-RSL-010 `resale_transaction.read.own` |
| Màn hình liên quan | SCR-RSL-004, SCR-RSL-006 |
| API dự kiến | API-RSL-006, API-RSL-012, API-RSL-013 (mở rộng: `side`, `from`, `to`, `timeline`) |
| Dependencies | MOD-14 OPS (WebSocket gateway), MOD-09 TKT (liên kết yêu cầu hỗ trợ) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-015 — Chính sách chuyển nhượng (số lần, thời hạn, loại vé bị cấm)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Cấu hình chính sách chuyển nhượng dùng chung cho bán lại, chuyển nhượng và tặng |
| Mô tả | RSL là **chủ sở hữu chính sách chuyển nhượng** (resale policy theo đặc tả 10.4). Organizer cấu hình theo sự kiện: bật/tắt chuyển nhượng (`transfer.enabled`), số lần đổi chủ tối đa theo chuỗi vé (`transfer.max_count`), thời hạn chuyển nhượng/tặng (`transfer.cutoff_hours`), hạng vé bị cấm chuyển nhượng (`transfer.blocked_tier_ids`), cấm vé mời/nội bộ (`transfer.block_complimentary`). Super Admin đặt trần nền tảng `transfer.platform_max_count`. MOD-09 không tự định nghĩa các ngưỡng này mà đọc qua FEAT-RSL-013 |
| Mục đích | Chống phe vé quay vòng vé qua nhiều tài khoản; chốt danh sách người vào cửa trước giờ diễn; giữ vé mời/vé tài trợ không bị thương mại hóa |
| Actor | ROLE-03 Organizer; ROLE-10 Super Admin; System (MOD-09 khi chuyển nhượng/tặng) |
| Điều kiện trước | Organizer có scope tổ chức sở hữu sự kiện; sự kiện chưa `COMPLETED`/`ARCHIVED`/`CANCELLED` |
| Điều kiện sau | Phiên bản chính sách mới lưu ở `event_policies` (qua MOD-02, chính sách bất biến theo phiên bản); audit; event nội bộ `resale.policy.updated` |
| Input | Khối `transfer` trong body API-RSL-008: `{ enabled, maxCount, cutoffHours, blockedTierIds[], blockComplimentary }`; API-RSL-009: `platformMaxTransferCount` |
| Output | Chính sách hiệu lực (gồm cả phần resale của FEAT-RSL-003) |
| Business Rules | BR-RSL-036, 037, 038, 039, 040, 030 |
| Main Flow | 1. Organizer mở SCR-RSL-007, tab "Chuyển nhượng" → 2. Sửa và lưu (API-RSL-008) → 3. RSL kiểm tra `0 ≤ maxCount ≤ platformMaxTransferCount`, `blockedTierIds` thuộc sự kiện, `cutoffHours` trong khoảng → 4. Ghi qua MOD-02 → 5. Audit |
| Alternative Flow | A1 `maxCount = 0` → cấm mọi hình thức đổi chủ (bán lại, chuyển nhượng, tặng) cho sự kiện. A2 Thêm hạng vé vào danh sách cấm khi đã có listing của hạng đó → listing hiện có giữ nguyên (BR-RSL-040), chỉ chặn thao tác mới; SCR-RSL-007 hiển thị số listing bị ảnh hưởng. A3 Super Admin hạ trần nền tảng → giá trị hiệu lực = min(event, platform) |
| Exception Flow | E1 `maxCount` > trần nền tảng → 422 `RSL_TRANSFER_POLICY_INVALID`. E2 Hạng vé không thuộc sự kiện → 422 `RSL_TRANSFER_POLICY_INVALID`. E3 Sự kiện khác tổ chức → 404 `GEN_NOT_FOUND` |
| Validation | `maxCount` 0..`platformMaxTransferCount`; `cutoffHours` 0..168; `platformMaxTransferCount` 0..10 |
| Permissions | PERM-RSL-007 `resale_policy.update.organization`, PERM-RSL-008 `resale_policy.update.platform` (mở rộng phạm vi sang khối chuyển nhượng) |
| Màn hình liên quan | SCR-RSL-007, SCR-RSL-008 |
| API dự kiến | API-RSL-007, API-RSL-008, API-RSL-009 (mở rộng); `TransferPolicyService` (in-process) |
| Dependencies | MOD-02 EVT (`event_policies`, `ticket_tiers`), MOD-09 TKT (`transfer_count`, nguồn phát hành vé), cấu hình nền tảng (OD-RSL-5) |
| Priority | Phase 4 — lõi |
| Acceptance Criteria | AC-RSL-035, 036, 037, 038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-016 — Phát hiện hành vi đầu cơ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phát hiện hành vi đầu cơ (speculation detection) |
| Mô tả | Chấm điểm rủi ro đầu cơ cho từng người dùng bằng tín hiệu **có giải thích được**: tín hiệu nội bộ RSL (đăng bán sát trần hàng loạt, bán lại ngay sau khi mua ở kênh chính, bán lại vé vừa mua lại, mua lại số lượng lớn trên nhiều suất) và tín hiệu ngoài: cảnh báo bất thường của MOD-11 (FEAT-AIM-008, event `ml.anomaly.detected`) và cờ rủi ro truy cập của MOD-16 (event `access.risk.flagged`). Điểm ≥ ngưỡng → mở hồ sơ rủi ro (`resale_risk_cases`) cho Admin xem xét |
| Mục đích | Trần giá chặn thổi giá từng vé nhưng không chặn được gom vé quy mô lớn; cần phát hiện sớm để tạm ngừng trước khi vé đến tay người mua cuối |
| Actor | System; ROLE-09 Admin (xem xét); ROLE-03 Organizer (chỉ số tổng hợp của sự kiện) |
| Điều kiện trước | Resale bật cho ít nhất một sự kiện; tín hiệu ngoài chỉ dùng khi event mang tham chiếu người dùng giải được |
| Điều kiện sau | Hồ sơ `OPEN` (hoặc `SUSPENDED` nếu bật tự động tạm ngừng) với danh sách tín hiệu, điểm; event nội bộ `resale.risk_case.opened`; WebSocket `resale.risk_case_opened`; thông báo Admin qua MOD-14 |
| Input | Dữ liệu listing/giao dịch của RSL; `ml.anomaly.detected`, `access.risk.flagged`; `ticket.ticket.issued` (thời điểm phát hành) |
| Output | `{ caseId, subjectUserId, score, signals: [{ code, weight, evidence }], status }` |
| Business Rules | BR-RSL-041, BR-RSL-042 |
| Main Flow | 1. Job `resale.speculation.scan` mỗi 15 phút và handler event ngoài tính lại điểm cho người dùng có hoạt động mới → 2. Tổng trọng số tín hiệu trong cửa sổ (tối đa 100) → 3. ≥ `resale.speculation_score_threshold` và chưa có hồ sơ mở → tạo hồ sơ; đã có → cộng tín hiệu vào hồ sơ đang mở → 4. Admin xem danh sách (API-RSL-027) và chi tiết (API-RSL-028) |
| Alternative Flow | A1 `resale.auto_suspend_enabled=true` và điểm ≥ `resale.auto_suspend_score` → hồ sơ tạo ở `SUSPENDED`, áp dụng tạm ngừng mặc định (FEAT-RSL-017) và ghi actor = System. A2 Admin tạo hồ sơ thủ công từ khiếu nại (API-RSL-030) |
| Exception Flow | E1 Event ngoài không giải được người dùng (bút danh không ánh xạ) → bỏ qua tín hiệu, ghi log, không mở hồ sơ. E2 Event lặp → inbox dedupe, không cộng tín hiệu hai lần |
| Validation | `score` 0..100; mỗi tín hiệu có `evidence` tham chiếu id listing/giao dịch/cảnh báo |
| Permissions | PERM-RSL-022 `resale_risk_case.read` |
| Màn hình liên quan | SCR-RSL-013, SCR-RSL-014 |
| API dự kiến | API-RSL-027, API-RSL-028 |
| Dependencies | MOD-11 AIM (`ml.anomaly.detected`), MOD-16 FAE (`access.risk.flagged`), MOD-09 TKT (`ticket.ticket.issued`), MOD-14 OPS (job, notification) |
| Priority | Phase 4 — mở rộng |
| Acceptance Criteria | AC-RSL-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-017 — Tạm ngừng giao dịch bất thường

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tạm ngừng giao dịch bất thường và xử lý hồ sơ rủi ro |
| Mô tả | Admin xử lý hồ sơ rủi ro: `SUSPEND` (tạm ngừng: hủy listing `ACTIVE` của người dùng, hủy giao dịch `PAYMENT_PENDING`, giữ xét duyệt giao dịch `ESCROWED` chưa hoán đổi — saga tạm dừng, giữ payout giao dịch đã hoán đổi, hạn chế tài khoản không được đăng bán/mua lại đến `restricted_until`), `CLEAR` (gỡ mọi giữ, saga tiếp tục), `CONFIRM` (xác nhận đầu cơ: bù trừ hoàn tiền cho người mua của giao dịch chưa hoán đổi, giữ hạn chế). Không bao giờ đảo giao dịch đã hoán đổi (BR-RSL-016) |
| Mục đích | Ngăn đầu cơ lan rộng mà vẫn bảo vệ người mua ngay tình |
| Actor | ROLE-09 Admin; ROLE-10 Super Admin (break-glass); System (tạm ngừng tự động khi bật) |
| Điều kiện trước | Hồ sơ ở trạng thái cho phép hành động (state-machine §4); Admin không phải một bên của giao dịch trong hồ sơ, không là thành viên tổ chức BTC liên quan (BR-RSL-043) |
| Điều kiện sau | Hồ sơ `SUSPENDED`/`CLEARED`/`CONFIRMED`; listing, giao dịch, hạn chế cập nhật theo BR-RSL-042/043; audit; thông báo các bên bị ảnh hưởng (không nêu tín hiệu chi tiết) |
| Input | `action` ∈ {`SUSPEND`, `CLEAR`, `CONFIRM`}, `restriction` ∈ {`BLOCK_LISTING`, `BLOCK_PURCHASE`, `BLOCK_ALL`} (khi SUSPEND/CONFIRM), `restrictedUntil?`, `note` (≥ 20 ký tự), `Idempotency-Key`, `If-Match` |
| Output | `{ caseId, status, affected: { listingsCancelled, transactionsCancelled, transactionsOnReview, payoutsHeld } }` |
| Business Rules | BR-RSL-042, 043, 044, 016, 030, 031 |
| Main Flow | 1. Admin mở hồ sơ (SCR-RSL-014) → 2. Chọn hành động, nhập ghi chú → 3. API-RSL-029: kiểm tra SoD, trạng thái, version → 4. Áp dụng theo lô trong transaction của RSL (listing, giao dịch, hồ sơ) + lệnh mở khóa vé tới TKT + outbox → 5. Giao dịch cần hoàn tiền được đưa vào saga `COMPENSATE` |
| Alternative Flow | A1 Giao dịch bị giữ xét duyệt mà đến cutoff của listing vẫn chưa có quyết định → tự động bù trừ hoàn tiền người mua (BR-RSL-044). A2 Hạn chế hết hạn `restricted_until` → tự gỡ, hồ sơ giữ trạng thái cuối |
| Exception Flow | E1 Vi phạm SoD → 403 `RSL_SOD_VIOLATION`. E2 Hành động không hợp lệ với trạng thái → 409 `RSL_RISK_CASE_INVALID_STATE`. E3 Version lệch → 409 `RSL_VERSION_CONFLICT`. E4 Giao dịch đang ở bước SWAP khi tạm ngừng → không chặn được, sau khi hoán đổi chỉ áp `payout_hold` (EC-RSL-018) |
| Validation | `note` 20..2000; `restrictedUntil` > now và ≤ now + 365 ngày |
| Permissions | PERM-RSL-023 `resale_risk_case.manage`; khách bị hạn chế nhận 403 `RSL_ACCOUNT_RESTRICTED` khi đăng bán/mua lại |
| Màn hình liên quan | SCR-RSL-014; SCR-RSL-004 (thông báo hạn chế cho khách) |
| API dự kiến | API-RSL-029, API-RSL-030 |
| Dependencies | MOD-09 TKT (mở khóa vé), MOD-08 PAY (hoàn tiền), MOD-01 ACC (thành viên tổ chức — SoD), MOD-14 OPS (notification) |
| Priority | Phase 4 — mở rộng |
| Acceptance Criteria | AC-RSL-042, 043, 044, 049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RSL-018 — Dashboard chuyển nhượng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dashboard chuyển nhượng (đặc tả V.3) |
| Mô tả | Dashboard nghiệp vụ của RSL: số listing hoạt động, đã bán, tỷ lệ giá bán lại/mệnh giá (trung vị, p90), doanh thu phí, số dư escrow chờ giải ngân, số tranh chấp và hồ sơ rủi ro theo trạng thái, số lượt chuyển nhượng/tặng (đọc từ MOD-09). Organizer xem trong phạm vi sự kiện của tổ chức (SCR-RSL-007, panel tóm tắt); Admin xem toàn nền tảng (SCR-RSL-015); Accountant xem phần tiền ở SCR-RSL-011 |
| Mục đích | BTC đánh giá thị trường thứ cấp của sự kiện; Admin phát hiện sự kiện có tỷ lệ bán lại bất thường |
| Actor | ROLE-03 Organizer, ROLE-09 Admin, ROLE-06 Accountant, ROLE-08 Analyst (tổng hợp), ROLE-10 Super Admin |
| Điều kiện trước | Có quyền báo cáo resale với scope phù hợp |
| Điều kiện sau | Không thay đổi dữ liệu |
| Input | `eventId?`, `performanceId?`, `from`, `to`, `granularity` ∈ {`DAY`, `WEEK`, `MONTH`} |
| Output | Bộ chỉ số theo kỳ; không có danh tính người dùng |
| Business Rules | BR-RSL-033 (không lộ danh tính), BR-RSL-048 |
| Main Flow | 1. Mở dashboard → 2. API-RSL-023 (Organizer, theo sự kiện) hoặc API-RSL-031 (nền tảng) → 3. Hiển thị KPI + biểu đồ theo kỳ → 4. Xuất CSV/Excel/PDF qua khung báo cáo MOD-11 |
| Alternative Flow | A1 Nhóm < 10 giao dịch với Analyst → ẩn số liệu nhóm (PERM-RSL-020) |
| Exception Flow | E1 Khoảng thời gian > 366 ngày → 422 `RSL_INVALID_QUERY`. E2 MOD-09 không trả số chuyển nhượng → hiển thị phần resale, ô chuyển nhượng ghi "không có dữ liệu" |
| Validation | `from ≤ to`; `granularity` thuộc enum |
| Permissions | PERM-RSL-020 `resale_report.read.organization` (scope Organization/Platform), PERM-RSL-013 (phần escrow) |
| Màn hình liên quan | SCR-RSL-007, SCR-RSL-011, SCR-RSL-015 |
| API dự kiến | API-RSL-023 (mở rộng), API-RSL-031 |
| Dependencies | MOD-09 TKT (số chuyển nhượng/tặng), MOD-11 AIM (khung xuất báo cáo), MOD-08 PAY (số dư escrow) |
| Priority | Phase 4 — mở rộng |
| Acceptance Criteria | AC-RSL-048 |
| Implementation Status | ⬜ Not Started (Planned) |

# Test Cases — MOD-10 Resale Marketplace (RSL)

> **Dự kiến, chưa thực thi.** Cột "Kết quả" để trống cho đến khi chạy có bằng chứng.
> Tầng: U = unit (Jest), I = integration (Jest + Testcontainers PostgreSQL), E = E2E (Playwright), P = performance (k6). Chiến lược chung: [test-strategy.md](../../14-testing/test-strategy.md).
> Dữ liệu chuẩn: mệnh giá 1.000.000 VND, ratio 1.10, phí 500 bps, cutoff 120 phút, TTL 300 s.

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Tầng | Kết quả |
|---|---|---|---|---|---|---|---|---|
| TC-RSL-001 | Positive | Tạo listing hợp lệ | Vé `ISSUED` của U1, resale bật | POST listing giá 1.050.000 | 201, listing `ACTIVE`, `priceCapVnd`=1.100.000, `estimatedPayoutVnd`=997.500 | FEAT-RSL-001, BR-RSL-001, AC-RSL-001 | I | |
| TC-RSL-002 | Integration | Tạo listing khóa vé và phát event | Như TC-RSL-001 | Tạo listing; đọc `tickets`, `outbox_messages` | Vé `LOCKED/RESALE`, `lock_ref`=listingId; outbox có `resale.listing.created` | FEAT-RSL-004, AC-RSL-001 | I | |
| TC-RSL-003 | Business rule | Resale bị tắt | `resale.enabled=false` | Tạo listing | 409 `RSL_RESALE_DISABLED` | BR-RSL-027, AC-RSL-031 | I | |
| TC-RSL-004 | Negative | Vé không đủ điều kiện | Biến thể: vé `CHECKED_IN`; vé `REVOKED`; đơn có refund `PENDING_APPROVAL`; vé của U2 | Tạo listing bởi U1 | 409 `RSL_TICKET_NOT_ELIGIBLE` (3 biến thể đầu); 404 `RSL_TICKET_NOT_FOUND` (vé người khác) | BR-RSL-001, BR-RSL-002, EC-RSL-015, AC-RSL-002 | I | |
| TC-RSL-005 | Negative | Vé đang niêm yết | Listing `ACTIVE` cho vé | Tạo listing lần 2 | 409 `RSL_TICKET_ALREADY_LISTED`, 1 listing duy nhất | BR-RSL-007, AC-RSL-008 | I | |
| TC-RSL-006 | Negative | Giá vượt trần | — | Giá 1.200.000 | 422 `RSL_PRICE_ABOVE_CAP`, `priceCapVnd`=1.100.000 | BR-RSL-004, AC-RSL-003 | U, I | |
| TC-RSL-007 | Boundary | Biên giá | — | Giá 1.100.000; 1.100.001; 10.000; 9.999 | 201; 422 ABOVE_CAP; 201; 422 BELOW_MIN | BR-RSL-004, BR-RSL-006, AC-RSL-003 | U | |
| TC-RSL-008 | Boundary | Biên cutoff | Suất 20:00, cutoff 120 | Tạo lúc 17:59:59 và 18:00:00 (đồng hồ giả lập) | 201; 409 `RSL_LISTING_CUTOFF_PASSED` | BR-RSL-003, AC-RSL-004 | U, I | |
| TC-RSL-009 | Recovery (job) | Cutoff hết hạn listing | 3 listing `ACTIVE`, `expires_at` đã qua | Chạy job cutoff | 3 listing `EXPIRED`, vé `ISSUED` | BR-RSL-003, BR-RSL-007, AC-RSL-008 | I | |
| TC-RSL-010 | Positive | Người bán hủy listing | Listing `ACTIVE` | POST cancel | 200 `CANCELLED`, vé `ISSUED`, outbox `resale.listing.cancelled` | FEAT-RSL-010, AC-RSL-008, 018 | I | |
| TC-RSL-011 | Permission | Người khác hủy listing | Listing của U1 | U2 POST cancel | 404 `RSL_LISTING_NOT_FOUND`, listing không đổi | PERM-RSL-002, AC-RSL-018 | I | |
| TC-RSL-012 | Positive | Tìm kiếm lọc, sắp xếp, phân trang | 30 listing, 3 khu | GET khu A, giá ≤ 1.050.000, `price_asc`, limit 10 | Chỉ `ACTIVE` khu A thỏa giá, tăng dần, `nextCursor` đúng | FEAT-RSL-002, AC-RSL-005 | I | |
| TC-RSL-013 | Security | Không lộ PII | Listing có seller | GET search & detail | Response không có `sellerUserId`, email, `ticketId`, QR (contract test schema) | BR-RSL-033, AC-RSL-005 | I | |
| TC-RSL-014 | Positive | Organizer đặt ratio | Trần nền tảng 1.20 | PUT ratio 1.05 | 200; listing mới trần = 1.050.000 | FEAT-RSL-003, AC-RSL-006 | I | |
| TC-RSL-015 | Negative / Permission | Ratio vượt trần; khác tổ chức | — | PUT 1.25; Organizer org B sửa sự kiện org A | 422 `RSL_RATIO_ABOVE_PLATFORM_MAX`; 404 `GEN_NOT_FOUND` | BR-RSL-005, PERM-RSL-007, AC-RSL-006 | I | |
| TC-RSL-016 | Business rule | Hạ trần khi có listing | Listing giá 1.100.000, ratio hạ còn 1.05 | Đọc listing; PATCH giá 1.080.000 | Listing giữ 1.100.000; PATCH 422 (trần mới 1.050.000) | BR-RSL-004, EC-RSL-008, AC-RSL-007 | I | |
| TC-RSL-017 | Permission | Guest mua | Không đăng nhập | POST purchase | 401 | PERM-RSL-009, AC-RSL-032 | I | |
| TC-RSL-018 | Positive | Reserve listing | Listing `ACTIVE` giá 1.050.000 | U2 POST purchase | 201; listing `RESERVED`; giao dịch `PAYMENT_PENDING`, `amount_vnd`=1.050.000, hết hạn +300 s | FEAT-RSL-006, BR-RSL-011, AC-RSL-009 | I | |
| TC-RSL-019 | Negative | Tự mua vé của mình | Listing của U1 | U1 POST purchase | 422 `RSL_BUYER_IS_SELLER` | BR-RSL-008, AC-RSL-010 | I | |
| TC-RSL-020 | Concurrency | 100 người mua cùng listing | 1 listing `ACTIVE` | 100 request song song (Promise.all, 100 kết nối) | Đúng 1 × 201, 99 × 409 `RSL_LISTING_NOT_AVAILABLE`; 1 giao dịch | BR-RSL-010, EC-RSL-001, AC-RSL-011 | I | |
| TC-RSL-021 | Recovery (job) | Hết TTL reservation | Giao dịch `PAYMENT_PENDING`, payment không tồn tại, TTL qua | Chạy job | Giao dịch `EXPIRED`, listing `ACTIVE` | BR-RSL-009, AC-RSL-012 | I | |
| TC-RSL-022 | Boundary | Thanh toán đến sau hết hạn | Giao dịch `EXPIRED` | Phát `payment.payment.succeeded` | Không SWAP; refund tạo; ledger cân bằng; vé vẫn của seller | EC-RSL-002, AC-RSL-012 | I | |
| TC-RSL-023 | Integration | Thu tiền vào escrow | Giao dịch `PAYMENT_PENDING` | PAY mô phỏng SUCCESS | Giao dịch `ESCROWED`; entry Nợ CLEARING 1.050.000 / Có ESCROW 1.050.000 | FEAT-RSL-005, BR-RSL-012, AC-RSL-013 | I | |
| TC-RSL-024 | Business rule | Cân bằng sổ cái | Sau 20 giao dịch đủ loại (settle, refund, partial) | Truy vấn tổng Nợ/Có theo entry | Mọi entry cân bằng; số dư ESCROW = Σ giao dịch chưa kết thúc tiền | BR-RSL-017, AC-RSL-013 | I | |
| TC-RSL-025 | Idempotency | Gửi lại thanh toán | Giao dịch đã gọi pay với key K | Gửi lại key K cùng payload; key K khác payload | Cùng response, 1 payment; 422 `GEN_IDEMPOTENCY_KEY_REUSED` | BR-RSL-018, BR-RSL-031, EC-RSL-013, AC-RSL-014 | I | |
| TC-RSL-026 | Positive | Hoán đổi vé | Giao dịch `ESCROWED` | Chạy bước SWAP | Vé cũ `VOIDED`, vé mới `ISSUED` owner U2, `ticket_ownerships` +1, giao dịch `TRANSFERRED`, listing `SOLD`, outbox `resale.listing.sold` | FEAT-RSL-007, 008, 009, AC-RSL-015 | I | |
| TC-RSL-027 | Concurrency / Invariant | Lỗi giữa transaction TKT | Giao dịch `ESCROWED`; tiêm lỗi sau khi void, trước khi insert | Chạy SWAP | Rollback: vé cũ vẫn `LOCKED`, không có vé mới; đúng 1 vé hợp lệ cho ghế; retry sau thành công | BR-RSL-014, AC-RSL-015 | I | |
| TC-RSL-028 | Integration | Check-in sau hoán đổi | Sau TC-RSL-026 | Staff quét QR cũ rồi QR mới | Cũ: `REJECTED_VOIDED`; mới: `ACCEPTED` | BR-RSL-015, AC-RSL-016 | I, E | |
| TC-RSL-029 | Positive | Giải ngân | Giao dịch `TRANSFERRED` P=1.100.000, release đã qua | Chạy job settle | F=55.000; payout=1.045.000; ESCROW giảm 1.100.000; `SETTLED` | BR-RSL-013, AC-RSL-017 | U, I | |
| TC-RSL-030 | Boundary | Làm tròn phí và thời điểm giải ngân | P=10.001; release_at = T | Chạy job tại T−1 s và T | T−1 s: không giải ngân; T: F=500, payout=9.501 | BR-RSL-013, BR-RSL-019, AC-RSL-017 | U, I | |
| TC-RSL-031 | Positive | Sửa giá listing | Listing `ACTIVE` version 1 | PATCH 1.000.000, If-Match 1 | 200, version 2; If-Match 1 lần nữa → 409 `RSL_VERSION_CONFLICT` | FEAT-RSL-001, AC-RSL-007 | I | |
| TC-RSL-032 | Negative | Hủy listing đang reserved | Listing `RESERVED` | Seller cancel | 409 `RSL_LISTING_NOT_CANCELLABLE` | EC-RSL-003, AC-RSL-018 | I | |
| TC-RSL-033 | Positive | Người mua hủy trước thanh toán | Giao dịch `PAYMENT_PENDING` | POST cancel | Giao dịch `CANCELLED`, listing `ACTIVE` | FEAT-RSL-010, AC-RSL-019 | I | |
| TC-RSL-034 | Integration | Hủy suất diễn | 2 listing `ACTIVE`, 1 giao dịch `ESCROWED`, 1 `TRANSFERRED` | Phát `catalog.performance.cancelled` (2 lần) | Listing `CANCELLED`; 2 giao dịch `REFUNDED` đúng số tiền; lần phát thứ 2 không tạo thêm refund | BR-RSL-024, EC-RSL-006, AC-RSL-020 | I | |
| TC-RSL-035 | Positive | Mở tranh chấp | Giao dịch `TRANSFERRED`, trước release | Buyer mở | 201 `OPEN`; `payout_hold=true`; job settle bỏ qua | FEAT-RSL-011, BR-RSL-020, AC-RSL-021 | I | |
| TC-RSL-036 | Negative | Quá hạn / trùng tranh chấp | Giao dịch đã `SETTLED`; giao dịch có tranh chấp `OPEN` | Mở tranh chấp | 409 `RSL_DISPUTE_WINDOW_CLOSED`; 409 `RSL_DISPUTE_ALREADY_OPEN` | BR-RSL-020, AC-RSL-021 | I | |
| TC-RSL-037 | Permission / SoD | Admin có xung đột lợi ích | Admin A là thành viên tổ chức BTC; Admin B là buyer | A, B assign | 403 `RSL_SOD_VIOLATION` cả hai | BR-RSL-021, AC-RSL-022 | I | |
| TC-RSL-038 | Business rule | Hoàn tiền cần duyệt | Ngưỡng 500.000; P=1.100.000; tranh chấp `UNDER_REVIEW` | Admin `PARTIAL_REFUND` 600.000; Accountant approve | `PENDING_APPROVAL` → `RESOLVED`; refund 600.000; payout tính trên 500.000 | BR-RSL-022, AC-RSL-023 | I | |
| TC-RSL-039 | Permission / SoD | Người quyết định tự duyệt | Admin X có thêm role Accountant | X resolve rồi X approve | 403 `RSL_SOD_VIOLATION` | BR-RSL-022, AC-RSL-023 | I | |
| TC-RSL-040 | Negative | Hoàn vượt số đã thu | P=1.000.000, đã hoàn 300.000 | Resolve `PARTIAL_REFUND` 800.000 | 422 `RSL_REFUND_EXCEEDS_CAPTURED` | BR-RSL-023, AC-RSL-024 | U, I | |
| TC-RSL-041 | Recovery | TKT lỗi sau khi thu tiền | Giao dịch `ESCROWED`; TKT stub luôn lỗi | Chạy saga đến hết retry | `COMPENSATING → REFUNDED`; buyer nhận 100% qua ledger; listing `ACTIVE` | BR-RSL-016, EC-RSL-010, AC-RSL-025 | I | |
| TC-RSL-042 | Recovery | Vé bị thu hồi giữa reserve và SWAP | Giao dịch `ESCROWED`; phát `ticket.ticket.revoked` | Chạy SWAP | TKT từ chối; bù trừ hoàn tiền; listing `CANCELLED` (`TICKET_REVOKED`) | BR-RSL-016, EC-RSL-004, AC-RSL-025 | I | |
| TC-RSL-043 | Recovery | Lỗi giải ngân tạm thời | PAY stub lỗi 2 lần rồi thành công | Chạy job settle nhiều lần | `retry_count`=2; đúng 1 entry settle (key `rsl:{txId}:settle`) | BR-RSL-016, BR-RSL-034, EC-RSL-011, AC-RSL-026 | I | |
| TC-RSL-044 | Recovery | Hết retry → Operator | PAY stub luôn lỗi | Chạy job 5 lần; Operator RETRY_STEP sau khi gỡ lỗi; thử COMPENSATE | `stuck=true` + `resale.saga.stuck`; RETRY → `SETTLED`; COMPENSATE → 409 `RSL_RECOVERY_ACTION_NOT_ALLOWED` | FEAT-RSL-012, AC-RSL-026 | I | |
| TC-RSL-045 | Recovery | Worker chết giữa saga | Giao dịch `ESCROWED`, capture đã ghi | Kill process trước SWAP và sau khi TKT commit nhưng trước khi RSL ghi `TRANSFERRED`; khởi động lại | Hoàn tất `TRANSFERRED`; đúng 1 vé mới, 1 entry capture | EC-RSL-009, AC-RSL-027 | I | |
| TC-RSL-046 | Permission | Admin không vượt invariant | Admin, Super Admin | PATCH listing của U1; tìm route force-transfer; sửa `journal_entries` qua API | 403; không có route (404); không có API sửa ledger | BR-RSL-029, AC-RSL-028 | I | |
| TC-RSL-047 | Integration | Sự cố trên vé đang niêm yết | Listing `ACTIVE` vé A; listing `RESERVED` + giao dịch `ESCROWED` vé B | RCV `suspendForIncident([A,B])` | A: listing `CANCELLED/INCIDENT`, vé `LOCKED/RECOVERY`; B: bù trừ, `REFUNDED`, vé `LOCKED/RECOVERY` | BR-RSL-028, EC-RSL-005, AC-RSL-029 | I | |
| TC-RSL-048 | Business rule | Giới hạn mua/suất diễn | U2 đã mua 6 vé bán lại của suất | Mua vé thứ 7 | 422 `RSL_PURCHASE_LIMIT_EXCEEDED` | BR-RSL-026, AC-RSL-030 | I | |
| TC-RSL-049 | Performance | Tìm kiếm trên 50.000 listing | Dữ liệu tổng hợp: 50.000 listing `ACTIVE` một suất (giả định cực đại = 50.000 ghế/sự kiện, mục tiêu nghiên cứu) | k6: 200 VU, 5 phút, bộ lọc ngẫu nhiên | Ghi nhận p50/p95/p99; mục tiêu đề xuất p95 ≤ 300 ms (**chưa đo**); ghi cấu hình máy | AC-RSL-005 | P | |
| TC-RSL-050 | Performance / Concurrency | Mua đồng thời diện rộng | 1.000 listing, 5.000 người mua ảo | k6: mỗi VU chọn ngẫu nhiên listing, purchase + pay SUCCESS trong 60 s | 0 listing bán 2 lần; 0 ghế có 2 vé hợp lệ; ghi throughput, tỷ lệ 409 | BR-RSL-010, AC-RSL-011 | P | |
| TC-RSL-051 | Business rule | Hoãn suất diễn | 2 listing `ACTIVE` | Phát `catalog.event.postponed`; tạo listing mới | Listing `CANCELLED/POSTPONED`; tạo mới 409 `RSL_TICKET_NOT_ELIGIBLE` | BR-RSL-025, EC-RSL-007, AC-RSL-020 | I | |
| TC-RSL-052 | Business rule | Giới hạn listing/người | U1 có 20 listing `ACTIVE` | Tạo listing 21 | 422 `RSL_LISTING_LIMIT_EXCEEDED` | BR-RSL-032, AC-RSL-031 | I | |
| TC-RSL-053 | Business rule (audit) | Ghi audit | — | Đổi policy, sửa giá, resolve, approve, recover | Mỗi hành động 1 dòng `audit_logs` có actor, lý do, before/after; không có API xóa | BR-RSL-030, AC-RSL-028 | I | |
| TC-RSL-054 | Integration | Khóa tài khoản | Seller có 2 listing `ACTIVE`, 1 giao dịch `TRANSFERRED`; buyer khác có giao dịch `ESCROWED` | Phát `identity.user.locked` cho seller và buyer | Listing seller `CANCELLED/SELLER_LOCKED`; `payout_hold=true`; giao dịch của buyer bị khóa vẫn SWAP | BR-RSL-035, EC-RSL-012, 016, AC-RSL-033 | I | |
| TC-RSL-055 | Boundary | Reservation qua cutoff rồi thất bại | Listing `RESERVED`, `expires_at` qua trong lúc reserve | Payment FAIL | Listing `EXPIRED`, vé `ISSUED` | BR-RSL-009, EC-RSL-014, AC-RSL-012 | I | |
| TC-RSL-056 | Positive / Negative | Kiểm tra điều kiện trả đủ lý do | Vé `transfer_count=2`, `max_count=2`, quá hạn 24 giờ | GET eligibility `action=TRANSFER`; vé của U2 bởi U1 | 200 `eligible=false`, đúng 2 lý do; 404 `RSL_TICKET_NOT_FOUND` | FEAT-RSL-013, BR-RSL-036, AC-RSL-034 | I | |
| TC-RSL-057 | Integration | Hợp đồng service với MOD-09 | Stub MOD-09 gọi `TransferPolicyService.evaluate` | Gọi với `GIFT`; giả lập EVT lỗi | Kết quả giống API-RSL-026; EVT lỗi → lỗi `RSL_POLICY_UNAVAILABLE` (fail-closed) | BR-RSL-036, EC-RSL-023, AC-RSL-034 | I | |
| TC-RSL-058 | Boundary | Biên số lần đổi chủ | `max_count=2`; vé `transfer_count` 1, 2; vé cấp lại `issue_reason=RECOVERY` | Đánh giá RESALE/TRANSFER/GIFT | 1 → đạt; 2 → `TRANSFER_LIMIT_REACHED` cả ba; cấp lại không làm tăng bộ đếm | BR-RSL-037, EC-RSL-021, AC-RSL-035 | U | |
| TC-RSL-059 | Business rule | Loại vé bị cấm | Vé mời (ghế `RESERVED`), vé hạng VIP bị cấm, vé Standard | Đăng bán từng vé | 409 `RSL_TICKET_TYPE_NOT_TRANSFERABLE` cho 2 vé đầu; Standard 201 | BR-RSL-039, EC-RSL-022, AC-RSL-036 | I | |
| TC-RSL-060 | Boundary | Biên thời hạn chuyển nhượng và bán lại | Suất 20:00; đồng hồ giả lập | Đánh giá TRANSFER tại 19:59:59 và 20:00:00 ngày trước; RESALE tại 17:59:59 và 18:00:00 | Đạt / `CUTOFF_PASSED`; đạt / `CUTOFF_PASSED` | BR-RSL-038, AC-RSL-037 | U | |
| TC-RSL-061 | Negative / Business rule | Cấu hình chính sách và snapshot | Trần nền tảng 3; 1 listing VIP `ACTIVE` | PUT `maxCount=4`; PUT cấm VIP; tạo listing VIP mới | 422 `RSL_TRANSFER_POLICY_INVALID`; phiên bản mới, listing cũ giữ `ACTIVE`; listing mới 409 | BR-RSL-040, EC-RSL-017, AC-RSL-038 | I | |
| TC-RSL-062 | Security | Lịch sử giao dịch che danh tính | Giao dịch `TRANSFERRED` U1 → U2 | U1, U2, U3 GET chi tiết; GET danh sách `side=SELLER` | U1 không có `newTicketId`, tên U2 masked; U2 có `newTicketId`; U3 404; timeline đúng thứ tự | BR-RSL-048, AC-RSL-039 | I | |
| TC-RSL-063 | Positive | Tìm kiếm toàn sàn | 3 sự kiện có listing, 1 sự kiện `POSTPONED` | GET không `performanceId`, `group=event`; lọc `eventId`, giá | Sự kiện hoãn bị loại; `minPriceVnd` đúng; lọc sự kiện đúng | BR-RSL-047, AC-RSL-040 | I | |
| TC-RSL-064 | Unit | Chấm điểm đầu cơ | Bộ dữ liệu tín hiệu cố định | Tính điểm với các tổ hợp tín hiệu | Điểm = Σ trọng số, chặn 100; ≥ 60 → mở hồ sơ; < 60 → không | BR-RSL-041, AC-RSL-041 | U | |
| TC-RSL-065 | Integration / Idempotency | Tín hiệu ngoài và dedupe | Người dùng đã có hồ sơ `OPEN` | Phát `ml.anomaly.detected` 2 lần, `access.risk.flagged` 1 lần; event bút danh không giải được | Tín hiệu cộng 1 lần mỗi event; vẫn 1 hồ sơ; event không giải được bị bỏ qua có log | BR-RSL-041, EC-RSL-020, AC-RSL-041 | I | |
| TC-RSL-066 | Integration | Hiệu ứng tạm ngừng | Như AC-RSL-042 | POST action `SUSPEND` | Đúng hiệu ứng trên listing, vé, giao dịch, hạn chế; `affected` đúng số; audit 1 dòng | BR-RSL-042, AC-RSL-042 | I | |
| TC-RSL-067 | Recovery (job) | Giữ xét duyệt tới cutoff | Giao dịch `review_hold`, listing `expires_at` đã qua | Chạy job cutoff | Giao dịch `COMPENSATING → REFUNDED` 100%; listing `EXPIRED`; vé `ISSUED` của người bán | BR-RSL-044, EC-RSL-019, AC-RSL-043 | I | |
| TC-RSL-068 | Integration | CLEAR và CONFIRM | Hai hồ sơ `SUSPENDED`, mỗi hồ sơ 1 giao dịch `review_hold` | CLEAR hồ sơ 1; CONFIRM hồ sơ 2 | Hồ sơ 1: saga tiếp tục, giao dịch `TRANSFERRED`; hồ sơ 2: giao dịch `REFUNDED`, hạn chế còn hiệu lực | BR-RSL-043, AC-RSL-043 | I | |
| TC-RSL-069 | Permission | Tài khoản bị hạn chế | `BLOCK_LISTING` đến D | Đăng bán trước D; mua lại; đăng bán sau D (đồng hồ giả lập) | 403 `RSL_ACCOUNT_RESTRICTED`; mua 201; sau D 201 | BR-RSL-042, AC-RSL-044 | I | |
| TC-RSL-070 | Integration | Chuyển khiếu nại thành tranh chấp | Stub MOD-09 Customer Support; giao dịch trong và ngoài cửa sổ | Gọi `openFromSupportCase` hai lần; resolve tranh chấp | Trong cửa sổ: `OPEN` + `support_case_id`, `linkResolution` được gọi khi `RESOLVED`; ngoài cửa sổ: 409 `RSL_DISPUTE_WINDOW_CLOSED` | BR-RSL-045, AC-RSL-045 | I | |
| TC-RSL-071 | Integration / Idempotency | Duyệt hoàn tiền qua engine MOD-01 | Stub engine phê duyệt; ngưỡng 500.000 | Resolve hoàn 600.000; phát approved 2 lần; tranh chấp khác phát rejected | `approval_request_id` lưu; đúng 1 refund; rejected → `UNDER_REVIEW` | BR-RSL-046, EC-RSL-024, AC-RSL-046 | I | |
| TC-RSL-072 | Integration | Event hoàn tất và bộ đếm đổi chủ | Giao dịch `ESCROWED`, vé `transfer_count=0` | Chạy SWAP, rồi chạy lại bước MARK_SOLD (giả lập crash) | 1 `resale.transaction.completed`, 1 `resale.listing.sold` trong outbox; vé mới `transfer_count=1` | BR-RSL-037, AC-RSL-047 | I | |
| TC-RSL-073 | Permission | Dashboard chuyển nhượng | Organizer org A, Analyst, Admin; dữ liệu 2 tổ chức | GET API-RSL-023/031 | Organizer chỉ org A; Analyst ẩn nhóm < 10; không có trường danh tính (contract test) | BR-RSL-048, PERM-RSL-020, AC-RSL-048 | I | |
| TC-RSL-074 | Permission / SoD | SoD hồ sơ rủi ro | Admin A là người mua trong hồ sơ; Admin B là thành viên tổ chức BTC | A, B POST action | 403 `RSL_SOD_VIOLATION`, hồ sơ không đổi | BR-RSL-043, AC-RSL-049 | I | |
| TC-RSL-075 | Concurrency | Tạm ngừng đua với mua | Listing `ACTIVE` của người bị nghi | Song song: SUSPEND và 20 request purchase | Hoặc listing `CANCELLED/SUSPENDED` và mọi purchase 409, hoặc 1 purchase thắng rồi giao dịch bị `CANCELLED`/giữ xét duyệt theo trạng thái; không có giao dịch mồ côi | BR-RSL-042, EC-RSL-024 | I | |

## Độ phủ

| Loại | TC |
|---|---|
| Positive | 001, 010, 012, 014, 018, 026, 029, 031, 033, 035, 056, 063 |
| Negative | 004, 005, 006, 019, 032, 036, 040, 061 |
| Boundary | 007, 008, 022, 030, 055, 058, 060 |
| Permission / SoD / Security | 011, 013, 015, 017, 037, 039, 046, 062, 069, 073, 074 |
| Business rule | 003, 016, 024, 034, 038, 048, 051, 052, 053, 059 |
| Unit (chấm điểm) | 064 |
| Integration | 002, 023, 028, 034, 047, 054, 057, 065, 066, 068, 070, 071, 072 |
| Concurrency | 020, 027, 050, 075 |
| Recovery | 009, 021, 041, 042, 043, 044, 045, 067 |
| Performance | 049, 050 |
| Idempotency | 025, 065, 071 |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-035 | SEC-020 | Đăng bán tại trần rồi vượt trần và chuyển nhượng vé đã khóa | Chấp nhận giá hợp lệ, từ chối vượt trần và vé không đủ điều kiện | Planned |

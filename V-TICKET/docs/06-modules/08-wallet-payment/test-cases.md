# Test Cases — MOD-08 Wallet & Payment (PAY)

> **Dự kiến — chưa thực thi.** TC-PAY-001..062 từ vòng 1; TC-PAY-063..120 bổ sung theo đặc tả v2. Cột "Kết quả" để trống cho tới khi có bằng chứng chạy thật. Công cụ: Jest (unit), Jest + Testcontainers PostgreSQL (integration/concurrency), Playwright (E2E), k6 (performance, qua MOD-13).
> Mọi test integration kết thúc bằng kiểm tra trial balance = 0 (Σ Nợ = Σ Có).

## Thống kê

| Loại | Số TC |
|---|---|
| Positive | 28 |
| Negative | 15 |
| Boundary | 10 |
| Permission | 10 |
| Business rule | 23 |
| Integration | 12 |
| Concurrency | 10 |
| Recovery | 10 |
| Performance | 2 |
| **Tổng** | **120** |

## Danh sách

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-PAY-001 | Positive | Nạp tiền thành công | Ví 0 ₫ | POST topup 500.000, scenario SUCCESS | 201; số dư 500.000; 1 entry TOPUP (Nợ 1010 / Có 2010) | FEAT-PAY-001, BR-PAY-001, AC-PAY-001 | |
| TC-PAY-002 | Positive | Thanh toán bằng ví | Ví 3.000.000; đơn 2.100.000 hold còn 200 s | POST payment WALLET | 200 SUCCEEDED; ví 900.000; escrow suất diễn +2.100.000; outbox `payment.payment.succeeded` | FEAT-PAY-002, 003, BR-PAY-012, AC-PAY-003, AC-PAY-007 | |
| TC-PAY-003 | Positive | Thanh toán thẻ giả lập qua callback | Đơn hợp lệ | POST payment SIM_CARD → callback SUCCEEDED ký đúng | 202 rồi SUCCEEDED; entry Nợ 1010 / Có 2020; WS `payment.status_changed` | FEAT-PAY-002, AC-PAY-003 | |
| TC-PAY-004 | Positive | Hoàn tiền tự duyệt dưới ngưỡng về ví | Đơn ví 800.000, ngưỡng 2.000.000, trong window | POST refund-request toàn đơn | APPROVED → SUCCEEDED; ví +(800.000 − phí không hoàn); vé REVOKED | FEAT-PAY-005, BR-PAY-014, AC-PAY-010 | |
| TC-PAY-005 | Positive | Accountant duyệt refund trên ngưỡng | Refund 3.000.000 PENDING_APPROVAL do Operator tạo | Accountant approve | APPROVED, entry Nợ 2020 / Có 2040, event `payment.refund.approved` | FEAT-PAY-005, BR-PAY-015, AC-PAY-011 | |
| TC-PAY-006 | Positive | Hoàn một phần 2/4 vé | Đơn 4 vé PAID | POST refunds PARTIAL 2 item | Đơn PARTIALLY_REFUNDED; chỉ 2 vé REVOKED; `refunded_amount` = giá 2 vé | FEAT-PAY-006, BR-PAY-018, BR-PAY-004, AC-PAY-013 | |
| TC-PAY-007 | Positive | Batch hoàn tiền khi hủy suất | 3 đơn PAID của suất diễn | Phát `catalog.performance.cancelled` → Accountant duyệt → chạy job | Batch COMPLETED, 3 refund SUCCEEDED, counters 3/3/0/0, WS progress | FEAT-PAY-007, BR-PAY-023, AC-PAY-015, AC-PAY-017 | |
| TC-PAY-008 | Positive | Báo giá phí đúng công thức | rate 500 bps, min 5.000, max 200.000 | Quote giá 1.000.000 ×2; giá 50.000 ×1; giá 10.000.000 ×1 | 50.000/vé (tổng 100.000); 5.000 (min); 200.000 (max) | FEAT-PAY-008, BR-PAY-019, AC-PAY-018 | |
| TC-PAY-009 | Positive | Thu phí chuyển nhượng | Ví 100.000, phí 20.000 | MOD-09 gọi hold rồi capture | Sau hold: khả dụng 80.000, giữ 20.000; sau capture: ví 80.000; entry Nợ 2011 / Có 4020; status CHARGED | FEAT-PAY-009, BR-PAY-021, AC-PAY-020 | |
| TC-PAY-010 | Positive | Settlement sau 72 h | Performance COMPLETED 73 h, escrow 10.000.000 (phí 500.000), không refund mở | Chạy job | Entry SETTLEMENT: Nợ 2020 10.000.000 / Có 2030 9.500.000 / Có 4010 500.000; escrow CLOSED | FEAT-PAY-004, BR-PAY-013, AC-PAY-008 | |
| TC-PAY-011 | Positive | Trial balance cân | Sau chuỗi TC-PAY-001..010 | GET trial-balance | `difference = 0` | FEAT-PAY-010, BR-PAY-001, AC-PAY-022, AC-PAY-026 | |
| TC-PAY-012 | Positive | Lịch sử giao dịch của khách | Khách có nạp, thanh toán, hoàn | GET transactions | Đủ 3 loại, đúng thứ tự thời gian, không có dữ liệu người khác | FEAT-PAY-012, AC-PAY-027 | |
| TC-PAY-013 | Positive | Đối soát sạch | Dữ liệu nhất quán | POST reconciliation-run 4 check | COMPLETED, 0 item | FEAT-PAY-011, BR-PAY-026, AC-PAY-024 | |
| TC-PAY-014 | Negative | Nạp vượt hạn mức | — | Nạp 50.000.001; nạp khi số dư 199.000.000 thêm 2.000.000 | 422 `PAY_TOPUP_LIMIT_EXCEEDED`; số dư không đổi | BR-PAY-011, AC-PAY-002 | |
| TC-PAY-015 | Negative | Số tiền sai kiểu | — | amount = 0, −1, 1000.5, "abc" | 400 `PAY_VALIDATION_FAILED` | BR-PAY-028 | |
| TC-PAY-016 | Negative | Ví không đủ | Ví 100.000, đơn 500.000 | POST payment WALLET | 402 `PAY_INSUFFICIENT_FUNDS`; hold về ACTIVE; ví không đổi | BR-PAY-005, EC-PAY-008 | |
| TC-PAY-017 | Negative | Thanh toán đơn đã hết hạn | Đơn EXPIRED | POST payment | 409 `PAY_ORDER_NOT_PAYABLE`; không tạo payment | FEAT-PAY-002 | |
| TC-PAY-018 | Negative | Callback sai chữ ký / quá hạn timestamp | Payment PENDING | Gửi callback chữ ký sai; timestamp lệch 400 s | 401; payment vẫn PENDING; security log | BR-PAY-029, EC-PAY-005 | |
| TC-PAY-019 | Negative | Client gửi amount / dữ liệu thẻ | — | Body có `amount`, `cardNumber`, `cvv` | 400; không tạo payment | BR-PAY-007, BR-PAY-029 | |
| TC-PAY-020 | Negative | Yêu cầu hoàn ngoài window | Còn 10 h tới giờ diễn, cutoff 48 h | POST refund-request | 422 `PAY_REFUND_WINDOW_CLOSED` | BR-PAY-017 | |
| TC-PAY-021 | Negative | Hoàn vé đã check-in | Vé CHECKED_IN | POST refund-request vé đó | 422 `PAY_TICKET_ALREADY_USED` | BR-PAY-031, EC-PAY-013 | |
| TC-PAY-022 | Negative | Fee policy hồi tố | Super Admin | PUT fee-policy effectiveFrom = now − 1 phút | 422 `PAY_FEE_POLICY_RETROACTIVE` | BR-PAY-019 | |
| TC-PAY-023 | Negative | Accountant từ chối refund | Refund PENDING_APPROVAL | Reject với lý do | REJECTED; không entry; vé vẫn ISSUED; event `payment.refund.rejected` | FEAT-PAY-005 | |
| TC-PAY-024 | Boundary | Biên hạn mức nạp | — | Nạp 9.999 / 10.000 / 50.000.000 / 50.000.001 | Lỗi / OK / OK / Lỗi | BR-PAY-011, AC-PAY-002 | |
| TC-PAY-025 | Boundary | Hold hết hạn tại `beginPayment` (Proposed, ADR-017) | Đồng hồ giả lập; đơn đã qua checkout | `beginPayment` khi `decision_at < expires_at` và khi `decision_at ≥ expires_at`. Biên 15/14 s kiểm ở BKG checkout (TC-BKG-025; API-BKG-029) | Còn hạn: OK; hết hạn: 409 `PAY_ORDER_NOT_PAYABLE` (từ `BKG_HOLD_EXPIRED`), payment `CANCELLED` | BR-PAY-008, AC-PAY-006 | |
| TC-PAY-026 | Boundary | Biên grace period | Payment PENDING, hold PAYMENT_PENDING | Callback tại `expires_at + 120 s` và `+121 s` | 120 s: đơn PAID; 121 s: late success → refund | BR-PAY-009, BR-PAY-010 | |
| TC-PAY-027 | Boundary | Biên ngưỡng duyệt | Ngưỡng 2.000.000 | Khách yêu cầu hoàn 2.000.000 và 2.000.001 | Tự duyệt / PENDING_APPROVAL | BR-PAY-015, AC-PAY-011 | |
| TC-PAY-028 | Boundary | Biên kích thước batch MANUAL | — | 10.000 orderIds; 10.001 orderIds | 201 / 422 `PAY_BATCH_TOO_LARGE` | FEAT-PAY-007 | |
| TC-PAY-029 | Boundary | Số attempt tối đa | Provider DECLINE | 3 attempt lỗi, thử lần 4 | Sau lần 3 payment FAILED; lần 4 → 422 `PAY_MAX_ATTEMPTS_EXCEEDED` | BR-PAY-030 | |
| TC-PAY-030 | Permission | Customer đọc payment người khác | 2 khách | Khách A GET payment của B | 404 `PAY_NOT_FOUND` | PERM-PAY-004, AC-PAY-027 | |
| TC-PAY-031 | Permission | Organizer đọc payment tổ chức khác | Organizer tổ chức X | GET payments organizationId=Y | 404 `PAY_NOT_FOUND`; với X: PII che | PERM-PAY-005, AC-PAY-028 | |
| TC-PAY-032 | Permission | Staff tạo hoàn tiền | User chỉ có STAFF | POST refunds | 403 (SOD-05) | PERM-PAY-009 | |
| TC-PAY-033 | Permission | Admin/Super Admin và fee/ledger | Admin, Super Admin | Admin PUT fee-policy; Super Admin PUT fee-policy; cả hai tìm API sửa posting | 403 / 200 / không tồn tại route (405/404) | PERM-PAY-019, PERM-PAY-020 | |
| TC-PAY-034 | Permission | Operator unfreeze escrow | Escrow FROZEN | Operator POST unfreeze | 403; Accountant làm được | PERM-PAY-017, BR-PAY-033 | |
| TC-PAY-035 | Business rule | SOD-01 tự duyệt | Accountant tạo refund thủ công | Chính Accountant đó approve | 403 `PAY_SOD_VIOLATION`; DB CHECK cũng chặn nếu bỏ qua domain | BR-PAY-016, EC-PAY-014, AC-PAY-012 | |
| TC-PAY-036 | Business rule | Đảo bút toán cần 2 Accountant | Item AMOUNT_MISMATCH | A đề xuất REVERSAL; A duyệt; B duyệt | A duyệt: 403; B duyệt: entry REVERSAL với `reverses_entry_id`, entry gốc giữ nguyên | BR-PAY-002, BR-PAY-032, AC-PAY-023, AC-PAY-025 | |
| TC-PAY-037 | Business rule | Phí nền tảng hoàn theo nguyên nhân | Đơn 1 vé 1.000.000 + phí 50.000 | Hoàn CUSTOMER_REQUEST; đơn khác hoàn EVENT_CANCELLED | 1.000.000 (không hoàn phí) / 1.050.000 | BR-PAY-020, AC-PAY-019 | |
| TC-PAY-038 | Business rule | Escrow FROZEN chặn settlement | Như TC-PAY-010 nhưng FROZEN | Chạy job | Không entry SETTLEMENT; log `SETTLEMENT_SKIPPED_FROZEN` | BR-PAY-033, AC-PAY-009 | |
| TC-PAY-039 | Business rule | DB từ chối entry lệch | Kết nối DB trực tiếp bằng role ứng dụng | INSERT entry Nợ 100 / Có 90 rồi COMMIT | Commit thất bại (constraint trigger) | BR-PAY-001, AC-PAY-022 | |
| TC-PAY-040 | Business rule | Posting không sửa/xóa được | Role ứng dụng | UPDATE/DELETE `ledger_postings` | permission denied | BR-PAY-002, AC-PAY-023 | |
| TC-PAY-041 | Integration | E2E thanh toán → vé | Seed suất diễn, hold | Playwright: chọn ghế → đơn → thanh toán ví | Đơn PAID (MOD-04), vé ISSUED (MOD-09), hiển thị ở "Vé của tôi" | FEAT-PAY-002 | |
| TC-PAY-042 | Integration | Refund approved → thu hồi vé, cập nhật đơn | Đơn 2 vé | Duyệt refund toàn phần | MOD-09 vé REVOKED; MOD-04 đơn REFUNDED; ghế theo `refund_returns_inventory` | FEAT-PAY-005, AC-PAY-013 | |
| TC-PAY-043 | Integration | Hủy suất tạo batch | Suất diễn có đơn | MOD-02 phát `catalog.performance.cancelled` (2 lần) | 1 batch PENDING_APPROVAL duy nhất (partial unique) | BR-PAY-023, AC-PAY-015 | |
| TC-PAY-044 | Integration | Chuyển nhượng lỗi sau khi thu phí | Phí đã thu | MOD-09 lỗi → gọi refund(transferId) 2 lần | 1 entry TRANSFER_FEE_REFUND; ví về như cũ | BR-PAY-021, EC-PAY-019, AC-PAY-021 | |
| TC-PAY-045 | Concurrency | 100 request cùng Idempotency-Key | Ví đủ | 100 POST payment song song cùng key | 1 payment, 1 entry; các response cùng `paymentId` hoặc 409 in-progress | BR-PAY-003, BR-PAY-006, EC-PAY-001, AC-PAY-004 | |
| TC-PAY-046 | Concurrency | Hai payment khác key cho một đơn | — | 2 POST song song khác key | 1 tạo được, 1 nhận 409 `PAY_PAYMENT_IN_PROGRESS`; tối đa 1 SUCCEEDED | BR-PAY-003, BR-PAY-035, EC-PAY-002, AC-PAY-005 | |
| TC-PAY-047 | Concurrency | Hai thanh toán ví vượt số dư | Ví 1.000.000; 2 đơn 700.000 | Song song | 1 SUCCEEDED, 1 402; số dư 300.000 ≥ 0 | BR-PAY-005, BR-PAY-027, EC-PAY-009 | |
| TC-PAY-048 | Concurrency | Hai refund vượt tổng đã trả | Đã trả 2.000.000 | 2 refund 1.500.000 song song | 1 thành công, 1 422 `PAY_REFUND_EXCEEDS_PAID`; `refunded_amount` = 1.500.000 | BR-PAY-004, EC-PAY-010, AC-PAY-014 | |
| TC-PAY-049 | Recovery | Thanh toán thành công muộn | Đơn EXPIRED, payment PENDING | Callback SUCCEEDED | Payment SUCCEEDED; refund LATE_PAYMENT tự duyệt → SUCCEEDED; tổng ví/clearing về như trước | BR-PAY-010, EC-PAY-003, AC-PAY-030 | |
| TC-PAY-050 | Recovery | Crash giữa chunk batch | Batch 1.000 đơn, chunk 200 | Kill worker khi đang xử lý chunk 3 → restart | Hoàn tất 1.000 refund, 0 trùng (đếm theo order), counters đúng | BR-PAY-022, EC-PAY-011, AC-PAY-016 | |
| TC-PAY-051 | Recovery | Provider timeout | Scenario TIMEOUT rồi provider chuyển SUCCEEDED | Chờ job phục hồi | Payment SUCCEEDED qua `getStatus`; đơn PAID nếu còn trong grace, ngược lại hoàn tiền | BR-PAY-024, EC-PAY-006, AC-PAY-029 | |
| TC-PAY-052 | Recovery | Refund lỗi hết lượt | Provider refund luôn lỗi | Để job retry | 5 lần với backoff; FAILED; event `payment.refund.failed`; alert; Operator retry reset bộ đếm | BR-PAY-025, AC-PAY-031 | |
| TC-PAY-053 | Performance | Batch 10.000 refund (TARGET) | Seed 10.000 đơn PAID trong schema `lab` | Chạy batch trên cấu hình máy ghi rõ | Ghi nhận thời gian, throughput; 0 trùng, 0 sót; trial balance = 0. **Mục tiêu nghiên cứu, chưa có số đo** | BR-PAY-022, AC-PAY-017 | |
| TC-PAY-054 | Performance | Thanh toán ví đồng thời khi mở bán (TARGET) | 5.000 đơn khác nhau, k6 | 5.000 thanh toán trong 60 s | Ghi p95/p99 latency, 0 vi phạm INV-004/INV-015; ngưỡng p95 do MOD-13 chốt | FEAT-PAY-002 | |
| TC-PAY-055 | Business rule | Đối soát phát hiện đơn PAID thiếu payment | Seed đơn PAID không payment (schema test) | Chạy đối soát ORDER_PAYMENT | Item `PAID_ORDER_WITHOUT_PAYMENT` CRITICAL; event `payment.reconciliation.discrepancy_found` | BR-PAY-026, EC-PAY-016, AC-PAY-024 | |
| TC-PAY-056 | Integration | Hoàn tiền vào ví bị khóa | `identity.user.locked` | Refund về ví | Ví nhận tiền; thanh toán từ ví bị chặn | EC-PAY-017 | |
| TC-PAY-057 | Business rule | Mô phỏng không ghi sổ thật | MOD-19 chạy kịch bản 1.000 thanh toán | Đếm `journal_entries` schema vận hành trước/sau | Không đổi | BR-PAY-034 | |
| TC-PAY-058 | Concurrency | Callback trùng | Payment SUCCEEDED | Gửi lại cùng callback 5 lần song song | 204 cả 5; 1 entry duy nhất | BR-PAY-003, EC-PAY-004 | |
| TC-PAY-059 | Recovery | Event không mất khi crash sau commit | Fault injection sau commit | Kill process trước relay | Sau restart event được relay; MOD-04 chuyển PAID | EC-PAY-007 | |
| TC-PAY-060 | Business rule | Hoàn tiền sau settlement | Escrow CLOSED | Duyệt refund | Entry Nợ 2030 (+5010) / Có 2040; 2030 âm được phép | BR-PAY-027, EC-PAY-012 | |
| TC-PAY-061 | Business rule | Fee snapshot | Đơn tạo với policy v1; v2 hiệu lực sau đó | Thanh toán | `payments.fee_amount` = phí v1 | BR-PAY-019, EC-PAY-015, AC-PAY-018 | |
| TC-PAY-062 | Business rule | Batch bỏ qua đơn đã hoàn | 1 đơn REFUNDED, 1 đơn PARTIALLY_REFUNDED trong suất hủy | Chạy batch | Đơn 1 skipped; đơn 2 hoàn phần còn lại; INV-005 giữ | BR-PAY-004, EC-PAY-018, AC-PAY-016 | |
| TC-PAY-063 | Positive | Tạo ví tường minh | User chưa có ví | POST `/wallets/me` | 201; ví `ACTIVE`; 2 tài khoản 2010, 2011 số dư 0 | FEAT-PAY-014, AC-PAY-032 | |
| TC-PAY-064 | Concurrency | Tạo ví song song | User chưa có ví | 10 POST `/wallets/me` song song | Đúng 1 ví (unique `user_id`); các response cùng `walletId` | FEAT-PAY-014, AC-PAY-032 | |
| TC-PAY-065 | Positive | Hiển thị khả dụng/đang giữ/tổng | Ví 1.000.000; yêu cầu ví 300.000 `confirm=false` | GET `/wallets/me`, GET `/wallets/me/holds` | available 700.000, held 300.000, total 1.000.000; 1 khoản giữ `ACTIVE` | FEAT-PAY-014, BR-PAY-037, AC-PAY-033 | |
| TC-PAY-066 | Negative | Chi vượt khả dụng dù tổng đủ | available 700.000, held 300.000 | Thanh toán ví 800.000 | 402 `PAY_INSUFFICIENT_FUNDS`; khoản giữ cũ không đổi | BR-PAY-005, BR-PAY-037, AC-PAY-034 | |
| TC-PAY-067 | Concurrency | Hai yêu cầu giữ tiền song song vượt khả dụng | available 700.000 | 2 yêu cầu `confirm=false` 400.000 song song | 1 `ACTIVE`, 1 nhận 402; available 300.000 ≥ 0 | BR-PAY-037, EC-PAY-022, AC-PAY-034 | |
| TC-PAY-068 | Business rule | Ví khóa chặn chi, vẫn nhận hoàn | Ví `ACTIVE` 500.000; refund 200.000 `APPROVED` về ví | Accountant khóa → khách nạp, thanh toán → worker xử lý refund | Nạp/thanh toán 409 `PAY_WALLET_LOCKED`; refund `SUCCEEDED`, available +200.000; audit khóa | BR-PAY-038, EC-PAY-017, AC-PAY-035 | |
| TC-PAY-069 | Negative | Mở khóa ví khóa do IDENTITY | `identity.user.locked` đã khóa ví | Accountant POST unlock | 409 `PAY_WALLET_LOCK_SOURCE_IDENTITY`; MOD-01 mở user → ví tự `ACTIVE` | BR-PAY-038, AC-PAY-036 | |
| TC-PAY-070 | Permission | Operator khóa ví / Customer tra cứu ví | User OPERATOR, CUSTOMER | Operator POST lock; Customer GET `/wallets` | 403 `PAY_FORBIDDEN` cả hai | PERM-PAY-025, PERM-PAY-026, AC-PAY-036 | |
| TC-PAY-071 | Positive | Thanh toán đơn có voucher | Đơn 2 × 1.000.000, giảm 200.000, phí theo giá sau giảm | POST payment WALLET | `amount` = `total_amount` của MOD-04; response có `discountAmount`; entry Có 2020 đúng amount | FEAT-PAY-016, BR-PAY-040, AC-PAY-037 | |
| TC-PAY-072 | Integration | Nhả lượt voucher khi đơn hết hạn | MOD-07 đã giữ lượt khi tạo đơn | Để hold hết hạn → `booking.order.expired` | MOD-07 nhả lượt; PAY không ghi bảng `voucher_redemptions`; payment `PENDING` (nếu có) → `CANCELLED` | FEAT-PAY-016, AC-PAY-037 | |
| TC-PAY-073 | Positive | Đơn 0 ₫ không tạo payment (D7) | Đơn giảm 100%, `total_amount=0` | Xác nhận đơn (API-BKG-029) | 0 payment; 0 `journal_entry` mới; MOD-04 `PAID`, MOD-09 phát hành vé | FEAT-PAY-016, BR-PAY-040, EC-PAY-025, AC-PAY-038 | |
| TC-PAY-074 | Negative | Phương thức không khớp tổng | Đơn tổng 50.000; đơn tổng 0 | `VOUCHER_ONLY` (Deprecated) cho đơn 50.000; `WALLET` cho đơn 0 | 422 `PAY_PAYMENT_METHOD_NOT_ALLOWED` cả hai | BR-PAY-040, AC-PAY-038 | |
| TC-PAY-075 | Positive | Tạo rồi xác nhận yêu cầu ví | Ví 1.000.000; đơn 600.000 | POST payment `confirm=false` → POST confirm | Sau tạo: `PENDING`, ghế `PAYMENT_PENDING`, entry `WALLET_HOLD`; sau xác nhận: entry `PAYMENT_WALLET_CAPTURE` Nợ 2011 / Có 2020, `SUCCEEDED`, hold `CAPTURED` | FEAT-PAY-017, BR-PAY-053, AC-PAY-039 | |
| TC-PAY-076 | Boundary | Giới hạn refresh trạng thái | Payment sandbox `PENDING`, provider `SUCCEEDED` | GET status `refresh=true` tại t=0 và t=3 s | t=0: gọi `getStatus`, chốt `SUCCEEDED`; t=3 s: không gọi provider (đếm lời gọi adapter = 1) | FEAT-PAY-017, AC-PAY-040 | |
| TC-PAY-077 | Recovery | Yêu cầu hết hạn được dọn | Yêu cầu ví 300.000 `PENDING`, đồng hồ giả lập | Tua qua `expires_at`, chạy job | Hold `RELEASED` (Nợ 2011 / Có 2010), payment `CANCELLED` `EXPIRED`, event `payment.payment.cancelled`/`failed` (BKG trả hold) được gọi 1 lần | FEAT-PAY-017, BR-PAY-039, EC-PAY-021, AC-PAY-041 | |
| TC-PAY-078 | Boundary | Biên hạn xác nhận | `expires_at` = T | Confirm tại T − 1 s và T + 1 s | OK / 409 `PAY_PAYMENT_REQUEST_EXPIRED` | BR-PAY-039, AC-PAY-042 | |
| TC-PAY-079 | Integration | Phát hiện orphan và tự khép khi có vé | Đơn `PAID`, consumer MOD-09 bị tắt | Chờ 10 phút giả lập → bật consumer | `payment.payment.orphaned` 1 lần; sau `ticket.ticket.issued` đủ item → `RESOLVED_TICKETED`; 0 refund | FEAT-PAY-018, BR-PAY-036, EC-PAY-020, AC-PAY-043 | |
| TC-PAY-080 | Recovery | Bồi hoàn khi quá hạn xử lý orphan | Orphan `DETECTED`, MOD-09 vẫn lỗi | Tua 60 phút, chạy job | Refund `TICKET_NOT_ISSUED` tự duyệt (hoàn cả phí) cho item thiếu; `RESOLVED_COMPENSATED`; thông báo khách | BR-PAY-036, AC-PAY-044 | |
| TC-PAY-081 | Concurrency | Đua phát vé và bồi hoàn | Item thiếu vé, hai TX cùng xử lý | Thử cả hai thứ tự commit và làm chậm event | Vé commit trước thì không refund. APPROVED commit trước thì rollback phát, một khoản hoàn, không có vé hợp lệ. | BR-PAY-036, EC-PAY-020, AC-PAY-044 | |
| TC-PAY-082 | Positive | Biên nhận cho payment, refund, nạp ví | 3 giao dịch thành công | GET `/receipts` | 3 biên nhận, số dạng `RC-2026-NNNNNNN`, snapshot đúng nội dung; không có route PUT/DELETE | FEAT-PAY-019, BR-PAY-042, AC-PAY-045 | |
| TC-PAY-083 | Concurrency | Số biên nhận không trùng | 50 thanh toán song song | Chạy song song | 50 số biên nhận khác nhau, tăng dần theo sequence (cho phép nhảy số) | BR-PAY-042, AC-PAY-045 | |
| TC-PAY-084 | Permission | Phạm vi xem biên nhận | Biên nhận của A thuộc tổ chức X | A tải PDF; B GET; Organizer Y GET; Organizer X GET | A: PDF; B, Organizer Y: 404; Organizer X: PII che | PERM-PAY-004, PERM-PAY-005, AC-PAY-046 | |
| TC-PAY-085 | Positive | Báo giá điều kiện hoàn theo vé | Đơn 3 vé: CHECKED_IN, đã chuyển nhượng, ISSUED | GET refund-eligibility | Lý do `CHECKED_IN`, `TRANSFERRED`, vé 3 hợp lệ có số thực nhận; không ghi dữ liệu | FEAT-PAY-020, BR-PAY-031, AC-PAY-047 | |
| TC-PAY-086 | Boundary | Biên bậc phí hủy | Bậc ≥ 168 h: 10%, ≥ 48 h: 20%; `final_amount` 1.000.000, phí nền tảng 0 | Báo giá khi còn 168 h 0 phút và 167 h 59 phút | 100.000 / 200.000 | BR-PAY-043, AC-PAY-048 | |
| TC-PAY-087 | Business rule | Snapshot phí hủy | Refund đã tạo với policy v1 | BTC lưu v2 hiệu lực; refund được duyệt | `cancellation_fee` và `cancellation_fee_policy_version` = v1 | BR-PAY-043, EC-PAY-029, AC-PAY-048 | |
| TC-PAY-088 | Negative | Bậc phí vượt trần / sai tổ chức | Trần 3.000 bps | Organizer X PUT 3.500 bps; Organizer Y PUT cho sự kiện của X | 422 `PAY_CANCELLATION_FEE_POLICY_INVALID`; 404 | PERM-PAY-027, BR-PAY-043, AC-PAY-049 | |
| TC-PAY-089 | Integration | Timeline hoàn tiền với phê duyệt | Refund `PENDING_APPROVAL` | Khách mở chi tiết; engine MOD-01 duyệt; worker xử lý | Timeline đủ mốc; WS `refund.status_changed` cho từng chuyển trạng thái | FEAT-PAY-021, AC-PAY-050 | |
| TC-PAY-090 | Positive | Dashboard hoàn tiền khớp dữ liệu | Seed 10 refund nhiều trạng thái, 2 tổ chức | GET dashboard (Accountant platform, Organizer X) | Số đếm/tổng khớp truy vấn đối chứng; Organizer X chỉ thấy tổ chức X | FEAT-PAY-021, AC-PAY-051 | |
| TC-PAY-091 | Positive | Rebuild DRY_RUN | Cache 1 ví lệch 5.000 (seed trực tiếp schema test) | POST rebuild-run `DRY_RUN` | 1 drift 5.000; checksum các bảng ngoài `ledger_rebuild_runs` không đổi | FEAT-PAY-022, BR-PAY-046, AC-PAY-052 | |
| TC-PAY-092 | Positive | Rebuild APPLY và số dư as-of | Như TC-PAY-091 | POST `APPLY`; GET accounts `asOf` = thời điểm trước giao dịch cuối | Cache = Σ posting; 0 `journal_entry` mới; số dư as-of đúng | BR-PAY-046, AC-PAY-053 | |
| TC-PAY-093 | Concurrency | Rebuild khi có posting đồng thời | Run `APPLY` trên 1.000 ví | Đồng thời 200 thanh toán ví | Sau cùng mọi cache = Σ posting; không mất posting; trial balance = 0 | BR-PAY-046, EC-PAY-030, AC-PAY-053 | |
| TC-PAY-094 | Positive | Doanh thu theo sự kiện khớp sổ cái | Sự kiện có voucher, hoàn một phần, 1 suất đã settlement | GET revenue | Gộp, giảm, đã thu, đã hoàn, phí đúng số seed; `ledgerCheck.difference = 0` | FEAT-PAY-023, BR-PAY-052, AC-PAY-054 | |
| TC-PAY-095 | Negative | Lập settlement khi chưa sẵn sàng | 1 suất `ON_SALE`; trường hợp khác 1 refund `PROCESSING` | POST settlement | 409 `PAY_SETTLEMENT_NOT_READY` với lý do tương ứng; không tạo bản ghi | FEAT-PAY-024, BR-PAY-050, AC-PAY-055 | |
| TC-PAY-096 | Positive | Settlement đầy đủ vòng đời | Sự kiện đủ điều kiện; Accountant A, B | A lập → gửi duyệt → B duyệt (engine) → A ghi chi trả | `DRAFT → PENDING_APPROVAL → APPROVED → COMPLETED`; entry `PAYOUT` Nợ 2030 / Có 1020; `payment.settlement.completed` 1 lần | FEAT-PAY-024, AC-PAY-056 | |
| TC-PAY-097 | Business rule | SoD settlement | Settlement do A lập | Engine phát approved với approver = A | Không áp dụng, giữ `PENDING_APPROVAL`, audit `PAY_SOD_VIOLATION`, alert | BR-PAY-044, BR-PAY-050, EC-PAY-034, AC-PAY-056 | |
| TC-PAY-098 | Business rule | Refund muộn làm settlement lỗi thời | Settlement `APPROVED` | Duyệt refund tranh chấp của sự kiện → A ghi chi trả | Settlement `VOIDED`; payout 409 `PAY_SETTLEMENT_STALE` | BR-PAY-050, EC-PAY-031, AC-PAY-057 | |
| TC-PAY-099 | Permission | Xuất báo cáo theo scope | Accountant X, Organizer X | Accountant xuất `TRANSACTIONS` XLSX; Organizer xuất `LEDGER` | File chỉ dữ liệu X, PII che; audit; Organizer 403 | FEAT-PAY-025, PERM-PAY-034, AC-PAY-058 | |
| TC-PAY-100 | Boundary | Giới hạn dòng và hạn link | Bộ lọc 100.000 / 100.001 dòng | Tạo export; tải link sau 16 phút | `READY` / 422 `PAY_EXPORT_TOO_LARGE`; link cũ hết hạn, API-PAY-060 cấp link mới | BR-PAY-051, EC-PAY-032, AC-PAY-059 | |
| TC-PAY-101 | Concurrency | Webhook trùng lưu một lần | Callback E đã xử lý | Gửi E 5 lần song song | 1 dòng `provider_webhook_events`; 204 cả 5; 0 entry/outbox mới | BR-PAY-055, EC-PAY-004, AC-PAY-060 | |
| TC-PAY-102 | Business rule | Doanh thu chỉ ghi nhận tại settlement | Suất diễn có đơn trả, 1 refund có phí hủy giữ lại | Kiểm tra posting 4010/2030 trước và sau settlement | Trước: 0 posting; sau: 2030 = net gồm phí hủy, 4010 = phí | FEAT-PAY-004, AC-PAY-061 | |
| TC-PAY-103 | Integration | Refund trên ngưỡng qua engine phê duyệt | Ngưỡng 2.000.000; Operator tạo 3.000.000 | Tạo refund → Accountant khác duyệt trong engine | `approval_request_id` được lưu; `identity.approval.approved` → `APPROVED`, entry Nợ 2020 / Có 2040 | FEAT-PAY-005, BR-PAY-044, AC-PAY-062 | |
| TC-PAY-104 | Business rule | Engine báo tự duyệt | Refund do Accountant A tạo | Phát `identity.approval.approved` với approver A | Refund giữ `PENDING_APPROVAL`; audit + alert; DB CHECK chặn nếu bỏ qua domain | BR-PAY-016, BR-PAY-044, EC-PAY-034, AC-PAY-062 | |
| TC-PAY-105 | Recovery | Event phê duyệt giao lại nhiều lần | Refund đã `APPROVED` | Giao lại cùng event 3 lần | 0 entry/outbox mới (inbox `processed_events`) | BR-PAY-044, EC-PAY-035, AC-PAY-063 | |
| TC-PAY-106 | Positive | Hoàn theo ticketIds có voucher | Đơn 4 vé, vé 1–2 có giảm 100.000 | POST refunds `PARTIAL` với `ticketIds` vé 1–2 | Số hoàn = Σ `final_amount` − phí nền tảng không hoàn − phí hủy (nếu có); `refund_items.ticket_id` đúng | FEAT-PAY-006, AC-PAY-064 | |
| TC-PAY-107 | Integration | Hủy sự kiện → batch → đóng sự kiện | Sự kiện 3 suất có đơn `PAID` | Phát `catalog.event.refund_processing_started` (2 lần) → duyệt → chạy | 1 batch `EVENT_CANCELLED`; sau hoàn tất `payment.refund_batch.completed` có `eventId` | FEAT-PAY-007, BR-PAY-054, AC-PAY-065 | |
| TC-PAY-108 | Business rule | Bảng kê phí khớp 4010 | Sự kiện đã settlement, có refund lý do khác nhau | GET revenue / settlement lines | Tổng phí = Σ Có 4010 của entry `SETTLEMENT` sự kiện | FEAT-PAY-008, AC-PAY-066 | |
| TC-PAY-109 | Positive | Sao kê và đóng tài khoản | Escrow 500.000; tài khoản số dư 0 | GET account detail; POST close cho từng tài khoản | Số dư lũy kế khớp; đóng số dư 0 OK; còn số dư 409 `PAY_ACCOUNT_NOT_EMPTY` | FEAT-PAY-010, AC-PAY-067 | |
| TC-PAY-110 | Business rule | Bù trừ chỉ khi đã duyệt | 1 đề xuất `PENDING`, 1 `APPROVED` | Gọi `CompensationService.post` (đề xuất đã duyệt gọi 2 lần) | `PAY_COMPENSATION_NOT_APPROVED`; 1 entry `COMPENSATION` cân bằng, entry gốc không đổi | BR-PAY-047, AC-PAY-068 | |
| TC-PAY-111 | Business rule | Đối soát cuối ngày duy nhất | Ngày D | Lịch chạy; POST `DAILY_CLOSE` D lần nữa | 1 run thành công; lần 2: 409 `PAY_RECONCILIATION_ALREADY_CLOSED`; `payment.reconciliation.completed` 1 lần | FEAT-PAY-011, BR-PAY-048, AC-PAY-069 | |
| TC-PAY-112 | Recovery | Giao dịch thiếu trong hệ thống | Provider `SUCCEEDED`, payment `PENDING` | Chạy check `PROVIDER` | Item `MISSING_IN_SYSTEM`; `RECOVER_PAYMENT` → `SUCCEEDED` (hoặc hoàn muộn) | BR-PAY-049, EC-PAY-027, AC-PAY-070 | |
| TC-PAY-113 | Business rule | Khoản thu trùng ở provider | Provider có 2 charge thành công cho 1 đơn | Chạy đối soát | Item `DUPLICATE_RECORDING`; refund `DUPLICATE_CHARGE` tự duyệt đúng một lần cho attempt thừa kể cả khi đối soát lặp. Một payment `SUCCEEDED`, giữ nguyên vé và tồn, restoreVoucher=false | BR-PAY-049, EC-PAY-026, AC-PAY-071 | |
| TC-PAY-114 | Positive | Lịch sử có số dư sau biến động | Ví có nạp, giữ, capture, hoàn | GET transactions | Mỗi dòng có `availableAfter`/`heldAfter`; dòng mới nhất = số dư hiện tại | FEAT-PAY-012, AC-PAY-072 | |
| TC-PAY-115 | Permission | Tra cứu theo mã tham chiếu | Khách A, B; Accountant X | A tra `receiptNo` của mình và của B; Accountant X tra `providerRef` tổ chức Y | Thấy / 404 / 404 | FEAT-PAY-012, AC-PAY-073 | |
| TC-PAY-116 | Recovery | Retry hoàn tiền an toàn | Provider đã hoàn, PAY ghi timeout | Job retry | `getStatus` → `SUCCEEDED`; số lời gọi `refund` của adapter = 1; tham chiếu `refund:{refundId}` | FEAT-PAY-013, BR-PAY-045, EC-PAY-028, AC-PAY-074 | |
| TC-PAY-117 | Integration | Trạng thái ghế theo thanh toán | Ghế `HELD` của hold `ACTIVE` | Tạo yêu cầu → provider DECLINE còn TTL (attempt `FAILED`) → thử lại attempt #2 → để hết hạn sau grace | Ghế `PAYMENT_PENDING` → giữ nguyên `PAYMENT_PENDING` qua attempt `FAILED` (Proposed, ADR-017) → `AVAILABLE`; PAY không ghi `performance_seats` | BR-PAY-053, AC-PAY-041 | |
| TC-PAY-118 | Permission | Analyst xem doanh thu tổng hợp | User ANALYST | GET revenue sự kiện | Chỉ số tổng hợp, không danh sách khách/PII; không có `byCustomer` | PERM-PAY-029, AC-PAY-054 | |
| TC-PAY-119 | Business rule | Cờ khôi phục voucher theo lý do hoàn | 2 đơn có voucher | Hoàn đơn 1 lý do `CUSTOMER_REQUEST`, đơn 2 lý do `EVENT_CANCELLED` | `payment.refund.succeeded`: đơn 1 `restoreVoucher=false`, đơn 2 `true` | BR-PAY-041, FEAT-PAY-016 | |
| TC-PAY-120 | Integration | Nhiều attempt thất bại, hold giữ `PAYMENT_PENDING`, attempt sau thành công (Proposed, ADR-017) | Đơn `PENDING_PAYMENT`, hold `ACTIVE` còn TTL; provider kịch bản DECLINE, DECLINE, SUCCESS | Tạo payment → attempt #1 DECLINE → thử lại #2 DECLINE → thử lại #3 SUCCESS | Sau #1 và #2: attempt `FAILED`, payment chưa kết thúc, hold và ghế vẫn `PAYMENT_PENDING`, không có `payment.payment.failed`/`cancelled`, `beginPayment` chỉ gọi 1 lần; sau #3: payment `SUCCEEDED`, ghế `SOLD` | BR-PAY-030, BR-PAY-053, FEAT-PAY-002, ADR-017 | |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-012 | NFR-016, NFR-018, SEC-018 | Gửi callback mô phỏng sai chữ ký, sai số tiền rồi gửi lặp callback hợp lệ và retry cùng key | Hai mẫu sai không ghi tiền. Chỉ một payment thành công, cùng kết quả, tổng Nợ bằng Có, chênh lệch đối soát bằng 0 | Planned |
| TC-GEN-034 | SEC-017 | Thử hoàn sai phương thức rồi hoàn từng phần đến và vượt số tiền đã trả | Chỉ hoàn về nguồn gốc, không vượt số tiền đã thu | Planned |

### Kiểm thử liên module · BR-PAY-010/018/036/043

- Cho job chi chạy trước event thu hồi, đồng thời check-in. Nếu quét thắng thì không chi và không trả tồn. Khi thu hồi thắng, thử timeout sau chi, tra provider trước retry, giao lặp SUCCEEDED. Một lần chi và cập nhật đúng item. Không hoàn vượt tổng khi hai yêu cầu cùng chờ duyệt.
- Hai item PAID thiếu một vé. Dừng worker qua hạn, cho TKT phát bù ngay trước, tại và sau hạn. Kiểm lại theo WF15, mỗi item chỉ có một kết cục và một thông báo kết quả cuối. Khi RCV báo sớm, PAY không tự hoàn chỉ vì cảnh báo.
- Ví dụ item có unit_price 100.000, discount_amount 10.000, fee_amount 5.000, final_amount 95.000. Khi phí hủy 10% trên giá sau giảm và phí nền tảng không hoàn, nhận 81.000. Hoàn đủ cả phí khi TICKET_NOT_ISSUED nhận 95.000, không cộng phí lần hai. Chính sách không phí hủy nhưng không hoàn phí nền tảng nhận 90.000. Mọi nhánh: Σ refund lũy kế của item ≤ 95.000 (INV-005).

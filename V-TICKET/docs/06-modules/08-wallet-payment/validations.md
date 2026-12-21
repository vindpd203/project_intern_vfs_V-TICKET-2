# Validations — MOD-08 Wallet & Payment (PAY)

> Phân tầng: **FE** (Zod — trải nghiệm, không tin cậy), **BE** (DTO/Zod ở API — chặn dữ liệu sai), **Business** (domain service — trạng thái, chính sách), **DB** (constraint — lưới an toàn cuối cho invariant).
> Lỗi validation định dạng trả 400 `PAY_VALIDATION_FAILED` kèm `errors[] {field, message}`; vi phạm nghiệp vụ trả 409/422 với mã riêng.

## 1. Trường dữ liệu

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `amount` (top-up) | integer VND | Có | 10.000 | 50.000.000 | Số nguyên dương; số dư sau nạp ≤ 200.000.000 | "Số tiền nạp phải từ 10.000 ₫ đến 50.000.000 ₫" |
| `method` | enum | Có | — | — | `WALLET` \| `SIM_CARD` (`SIM_CARD` = cổng sandbox; `VOUCHER_ONLY` — Deprecated (ADR-014), đơn 0 ₫ không gọi PAY — D7) | "Phương thức thanh toán không hợp lệ" |
| `scenario` | enum | Không | — | — | `SUCCESS`,`DECLINE`,`TIMEOUT`,`DELAYED_SUCCESS`; chỉ khi env ∈ {demo, test, lab} | "Kịch bản giả lập không được phép ở môi trường này" |
| `Idempotency-Key` | UUID (header) | Có (API ghi tiền) | — | — | UUID v4/v7 | "Thiếu hoặc sai định dạng Idempotency-Key" |
| `amount`, `cardNumber`, `cvv`, `expiry` (payment body) | — | **Cấm** | — | — | Từ chối field lạ (strict schema) | "Không chấp nhận dữ liệu số tiền/thẻ từ client" |
| `orderItemIds` | uuid[] | Không | 1 | 6 | Thuộc đơn; không trùng; chưa hoàn | "Vé được chọn không hợp lệ" |
| `kind` | enum | Có (API-PAY-009) | — | — | `FULL`,`PARTIAL`,`GOODWILL`; PARTIAL cần `orderItemIds`; GOODWILL cần `amount` | "Kiểu hoàn tiền không khớp dữ liệu" |
| `amount` (goodwill) | integer VND | Khi GOODWILL | 1.000 | số còn có thể hoàn | ≤ payment.amount − refunded_amount | "Số tiền hoàn vượt số đã thanh toán" |
| `reason` (refund) | enum | Có | — | — | `CUSTOMER_REQUEST`,`SUPPORT`,`DISPUTE`,`RECOVERY`,`LATE_PAYMENT`,`EVENT_CANCELLED` (2 giá trị cuối chỉ hệ thống) | "Lý do hoàn tiền không hợp lệ" |
| `note` | string | Có (thủ công) | 10 | 500 | Trim; không HTML | "Ghi chú từ 10 đến 500 ký tự" |
| `reason` (reject/freeze) | string | Có | 10 | 500 | — | "Vui lòng nêu lý do (10–500 ký tự)" |
| `orderIds` (batch MANUAL) | uuid[] | Khi MANUAL | 1 | 10.000 | Không trùng; cùng tổ chức | "Danh sách đơn tối đa 10.000" |
| `rateBps` | integer | Khi PLATFORM | 0 | 2.000 | — | "Tỷ lệ phí phải từ 0 đến 20%" |
| `minPerTicket`, `maxPerTicket` | integer VND | Không | 0 | 1.000.000 | min ≤ max | "Phí tối thiểu không được lớn hơn tối đa" |
| `effectiveFrom` | ISO datetime | Có | now + 1 h | now + 365 ngày | — | "Thời điểm hiệu lực phải sau hiện tại ít nhất 1 giờ" |
| `ticketCount` (quote) | integer | Có | 1 | 6 | ≤ `order.max_tickets` | "Số vé từ 1 đến 6" |
| `from`, `to` | ISO date | Không | — | — | from ≤ to; khoảng ≤ 366 ngày (đối soát ≤ 31) | "Khoảng thời gian không hợp lệ" |
| `limit` | integer | Không | 1 | 100 | Mặc định 20 | "limit từ 1 đến 100" |
| `X-Sim-Signature` | string | Có (callback) | — | — | HMAC-SHA256 khớp; timestamp lệch ≤ 300 s | (401, không trả chi tiết) |

## 2. Phân tầng theo thao tác

| Thao tác | Frontend | Backend (API) | Business (domain) | Database |
|---|---|---|---|---|
| Nạp tiền | Khoảng số tiền, định dạng | Schema, env cho `scenario`, rate limit 10/giờ | Hạn mức số dư, ví `ACTIVE` | CHECK `balance_cached >= 0`; unique idempotency |
| Thanh toán | Ẩn nút khi hold < 15 s (Proposed, ADR-017) | Strict schema (cấm amount/thẻ), Idempotency-Key | Đơn `PENDING_PAYMENT`, hold ≥ 15 s (kiểm ở checkout MOD-04), attempt ≤ 3, đủ số dư | Partial unique `SUCCEEDED`/`PENDING` theo `order_id`; CHECK amount > 0 |
| Callback | — | HMAC, timestamp, `eventId` dedupe | providerRef khớp attempt; amount khớp | Unique `(provider, provider_ref)` |
| Yêu cầu hoàn | Chọn vé, hiển thị window | Schema | Window, vé chưa check-in, INV-005, 1 yêu cầu mở | CHECK `refunded_amount <= amount`; unique `refund_items(order_item_id) WHERE active` |
| Duyệt hoàn | Ẩn nút khi là người tạo | Permission + scope | SOD-01, kiểm tra lại INV-005, trạng thái vé | CHECK `approved_by <> created_by` |
| Batch | Kiểm tra CSV | ≤ 10.000, Idempotency-Key | Nguồn hợp lệ, không batch trùng | Partial unique `source_ref`; unique `(batch_id, order_id)` |
| Ghi sổ | — | — | Template entry, số dư không âm | Constraint trigger cân bằng; INSERT-only; CHECK `allow_negative OR balance >= 0` |
| Phí | Xem trước | Biên rate/min/max | Không hồi tố | Unique `(fee_type, organization_id, version)` |
| Đối soát | — | Phạm vi ≤ 31 ngày | Người duyệt ≠ người đề xuất | Partial unique run `RUNNING`; CHECK `approved_by <> proposed_by` |

## 3. Trường bổ sung theo đặc tả v2

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `confirm` (API-PAY-004) | boolean | Không | — | — | Mặc định `true`; `false` = tạo yêu cầu chờ xác nhận | "Giá trị confirm không hợp lệ" |
| `refresh` (API-PAY-005) | boolean | Không | — | — | Tối đa 1 lần gọi provider/10 s/payment | — (trả trạng thái lưu) |
| `ticketIds` | uuid[] | Không | 1 | 6 | Thuộc đơn; không trùng; loại trừ lẫn nhau với `orderItemIds` | "Vé được chọn không hợp lệ" |
| `reason` (khóa ví) | string | Có | 10 | 500 | Trim; không HTML | "Vui lòng nêu lý do khóa ví (10–500 ký tự)" |
| `supportCaseId` | uuid | Có với Operator/Admin khi tra cứu ví/payment | — | — | Case tồn tại ở MOD-09 và đang mở | "Cần mã yêu cầu hỗ trợ hợp lệ" |
| `email` (tra cứu ví) | string | Một trong `email`/`userId` | 3 | 254 | Định dạng email; so khớp chính xác (không wildcard) | "Email không hợp lệ" |
| `tiers[].minHoursBefore` | integer | Có | 0 | 8.760 | Giảm dần nghiêm ngặt giữa các bậc | "Các bậc phải xếp theo số giờ giảm dần" |
| `tiers[].feeBps` | integer | Có | 0 | `fee.cancellation_max_bps` | Số nguyên | "Phí hủy tối đa {trần}%" |
| `tiers` | array | Có | 1 | 5 | — | "Cần 1 đến 5 bậc phí" |
| `mode` (rebuild) | enum | Có | — | — | `DRY_RUN` \| `APPLY`; `APPLY` cần `DRY_RUN` cùng phạm vi trong 24 h | "Hãy chạy thử (DRY_RUN) trước khi áp dụng" |
| `scopeType` (rebuild) | enum | Có | — | — | `PLATFORM` \| `ORGANIZATION` \| `ACCOUNT`; `scopeId` bắt buộc trừ `PLATFORM` | "Phạm vi không hợp lệ" |
| `asOf` | ISO datetime | Không | — | now | ≤ now | "Thời điểm tra cứu không được ở tương lai" |
| `runType` / `businessDate` | enum / ISO date | `businessDate` có khi `DAILY_CLOSE` | — | hôm qua | `businessDate` < hôm nay (giờ Asia/Ho_Chi_Minh) | "Chỉ đóng sổ cho ngày đã kết thúc" |
| `payoutRef` | string | Có (chi trả) | 1 | 64 | `[A-Za-z0-9-_]` | "Mã tham chiếu chi trả không hợp lệ" |
| `reportType` | enum | Có | — | — | `TRANSACTIONS`, `LEDGER`, `RECONCILIATION`, `EVENT_REVENUE`, `SETTLEMENT`, `REFUND_BATCH` | "Loại báo cáo không hợp lệ" |
| `format` | enum | Có | — | — | `CSV` \| `XLSX` | "Định dạng không hỗ trợ" |
| `receiptNo` | string | Có (path) | — | — | `^RC-\d{4}-\d{7}$` | "Số biên nhận không hợp lệ" |
| `action` (orphan) | enum | Có | — | — | `RETRY_ISSUANCE` \| `REFUND`; Accountant chỉ `REFUND` | "Hành động không hợp lệ" |
| `postings[]` (compensation, nội bộ) | array | Có | 2 | 50 | Σ DEBIT = Σ CREDIT; amount > 0; tài khoản `ACTIVE` | `PAY_LEDGER_UNBALANCED` |

## 4. Phân tầng cho thao tác bổ sung

| Thao tác | Frontend | Backend (API) | Business (domain) | Database |
|---|---|---|---|---|
| Tạo ví | Ẩn nút khi đã có ví | JWT | — | Unique `wallets.user_id` |
| Giữ / chốt / nhả tiền ví | Hiển thị khả dụng | Idempotency-Key (chốt) | Khả dụng ≥ số giữ; ví không `LOCKED` khi giữ mới; mỗi khoản giữ chốt hoặc nhả một lần | CHECK `balance_cached >= 0` (2010, 2011); state guard `wallet_holds.status='ACTIVE'`; unique `(purpose, ref_id)` |
| Khóa ví | Modal lý do | Permission + `supportCaseId` | Nguồn khóa (BR-PAY-038) | CHECK `status IN ('ACTIVE','LOCKED')`, `lock_source` khác null khi `LOCKED` |
| Xác nhận yêu cầu | Đếm ngược, disable khi hết hạn | Idempotency-Key | `expires_at` > now, chủ đơn | State guard `status='PENDING' AND confirmed_at IS NULL` |
| Thanh toán voucher | Hiển thị dòng giảm | Strict schema | Phương thức khớp tổng (BR-PAY-040) | CHECK `amount > 0` (đơn 0 ₫ không có payment — D7) |
| Biên nhận | — | Mẫu `receiptNo` | Chỉ nguồn `SUCCEEDED` | Unique `receipt_no`; unique `(source_type, source_id, kind) WHERE kind='ORIGINAL'` |
| Báo giá hoàn / phí hủy | Xem trước | Schema | Điều kiện từng vé, bậc phí | Unique `fee_policies(fee_type, event_id, version)` |
| Tái dựng số dư | Bắt buộc DRY_RUN trước | Permission platform | Không run chồng | Partial unique run `RUNNING` theo phạm vi |
| Settlement | Hiển thị lý do chưa sẵn sàng | Idempotency-Key | BR-PAY-050 | Partial unique `(organization_id, event_id)` hiệu lực; CHECK `approved_by <> created_by` |
| Export | Ước lượng dòng | Giới hạn 100.000 | Scope + che PII | `finance_exports.expires_at` |
| Webhook | — | HMAC, timestamp | — | Unique `provider_webhook_events(provider, event_id)` |

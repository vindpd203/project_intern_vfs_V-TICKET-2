# Features — MOD-08 Wallet & Payment (PAY)

> 25 feature (13 từ vòng 1, 12 bổ sung theo đặc tả v2: FEAT-PAY-014..025). Mỗi `FEAT-PAY-NNN` ↔ `FR-PAY-NNN` (cùng số). Mọi feature: **Implementation Status = ⬜ Not Started (Planned)**.
> Ưu tiên: toàn module thuộc **Phase 2** (Hoàn thiện hệ thống bán vé — [docs/README.md §4](../../README.md)); nhãn MVP/P1 của vòng 1 đã thay bằng Phase. Mindmap gốc (đánh số cũ) gọi module này là M10.
> Quy ước: số tiền `BIGINT` VND; mọi chuyển động tiền là một `journal_entry` cân bằng (BR-PAY-001); không có tiền thật (BR-PAY-029).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M08 Wallet & Payment** (8.1–8.5 và "Quy tắc nghiệp vụ quan trọng"); quyết định đồng bộ tại [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md) và [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả v2 | FEAT | Bao phủ | Ghi chú |
|---|---|---|---|---|
| 8.1 | Tạo ví | FEAT-PAY-014 | Mới | Tạo tường minh (API-PAY-036), vẫn giữ tạo lười khi truy cập lần đầu |
| 8.1 | Xem số dư | FEAT-PAY-014 | Mới | Tổng = khả dụng + đang giữ |
| 8.1 | Số dư khả dụng | FEAT-PAY-014 | Mới | Số dư tài khoản 2010 của user |
| 8.1 | Số dư đang bị giữ | FEAT-PAY-014 | Mới | Số dư tài khoản 2011 + danh sách `wallet_holds` |
| 8.1 | Nạp tiền mô phỏng | FEAT-PAY-001 | Đã có | Event chuẩn `payment.wallet.topped_up` |
| 8.1 | Lịch sử biến động số dư | FEAT-PAY-012 | Mở rộng | Thêm số dư sau mỗi biến động (`balanceAfter`) |
| 8.1 | Khóa và mở khóa ví | FEAT-PAY-015 | Mới | Khóa thủ công + khóa theo `identity.user.locked` |
| 8.1 | Tra cứu giao dịch | FEAT-PAY-012 | Mở rộng | Tra cứu theo mã tham chiếu trong scope; tra cứu xuyên module (timeline) thuộc MOD-20 |
| 8.2 | Thanh toán bằng ví | FEAT-PAY-002 | Đã có | |
| 8.2 | Thanh toán qua cổng thanh toán sandbox | FEAT-PAY-002 | Đã có | Phương thức `SIM_CARD` qua `SimulatedProvider` = cổng sandbox (ADR-013) |
| 8.2 | Thanh toán kết hợp voucher | FEAT-PAY-016 | Mới | Kiểm tra/ghi lượt voucher thuộc MOD-07 (`voucher_redemptions`); PAY thu số tiền sau giảm |
| 8.2 | Tạo yêu cầu thanh toán | FEAT-PAY-017 | Mới | |
| 8.2 | Xác nhận thanh toán | FEAT-PAY-017 | Mới | |
| 8.2 | Kiểm tra trạng thái thanh toán | FEAT-PAY-017 | Mới | |
| 8.2 | Xử lý thanh toán thất bại | FEAT-PAY-002 | Đã có | Ghế quay `PAYMENT_PENDING → HELD` nếu hold còn TTL (MOD-04) |
| 8.2 | Xử lý thanh toán hết hạn | FEAT-PAY-017 | Mới | Khác với thành công muộn (FEAT-PAY-013, WF14) |
| 8.2 | Xử lý callback/webhook trùng | FEAT-PAY-002 | Mở rộng | Hộp thư webhook `provider_webhook_events` (BR-PAY-055) |
| 8.2 | Xử lý thanh toán thành công nhưng chưa nhận vé | FEAT-PAY-018 | Mới | `payment.payment.orphaned`, WF15 |
| 8.2 | Tạo biên nhận giao dịch | FEAT-PAY-019 | Mới | |
| 8.3 | Yêu cầu hoàn tiền | FEAT-PAY-005 | Đã có | |
| 8.3 | Kiểm tra điều kiện hoàn vé | FEAT-PAY-020 | Mới | |
| 8.3 | Hoàn tiền toàn phần | FEAT-PAY-005 | Đã có | |
| 8.3 | Hoàn tiền một phần | FEAT-PAY-006 | Đã có | |
| 8.3 | Hoàn tiền theo từng vé | FEAT-PAY-006 | Mở rộng | Nhận `ticketIds`, trạng thái hoàn theo từng vé |
| 8.3 | Hoàn tiền hàng loạt | FEAT-PAY-007 | Mở rộng | Duyệt qua engine phê duyệt MOD-01; WF24; sự kiện `REFUND_PROCESSING`. Mục tiêu 10.000 giao dịch là **mục tiêu nghiên cứu** |
| 8.3 | Tính phí hủy vé | FEAT-PAY-020 | Mới | |
| 8.3 | Phê duyệt hoàn tiền | FEAT-PAY-005 | Mở rộng | Engine phê duyệt MOD-01 (`approval_requests`) |
| 8.3 | Theo dõi tiến độ hoàn tiền | FEAT-PAY-021 | Mới | Gồm dashboard hoàn tiền nghiệp vụ của PAY |
| 8.3 | Xử lý hoàn tiền thất bại | FEAT-PAY-013 | Đã có | |
| 8.3 | Thử lại giao dịch hoàn tiền an toàn | FEAT-PAY-013 | Mở rộng | BR-PAY-045 |
| 8.4 | Quản lý tài khoản kế toán | FEAT-PAY-010 | Mở rộng | Xem/đóng tài khoản, sao kê theo tài khoản |
| 8.4 | Ghi nhận bút toán Nợ/Có | FEAT-PAY-010 | Đã có | |
| 8.4 | Ghi nhận doanh thu | FEAT-PAY-004 | Mở rộng | Doanh thu ghi nhận tại settlement escrow |
| 8.4 | Ghi nhận phí nền tảng | FEAT-PAY-008 | Đã có | |
| 8.4 | Ghi nhận phí chuyển nhượng | FEAT-PAY-009 | Đã có | |
| 8.4 | Ghi nhận khoản phải trả ban tổ chức | FEAT-PAY-004 | Đã có | Tài khoản 2030 |
| 8.4 | Ghi nhận tiền đang tạm giữ | FEAT-PAY-003 | Đã có | Escrow 2020; tiền giữ trên ví (2011) ở FEAT-PAY-014 |
| 8.4 | Tạo bút toán bù trừ | FEAT-PAY-010 | Mở rộng | Entry `COMPENSATION` (BR-PAY-047) |
| 8.4 | Tái dựng số dư từ lịch sử giao dịch | FEAT-PAY-022 | Mới | |
| 8.5 | Đối soát giao dịch | FEAT-PAY-011 | Đã có | |
| 8.5 | Đối soát cuối ngày | FEAT-PAY-011 | Mở rộng | Run `DAILY_CLOSE` (BR-PAY-048) |
| 8.5 | Phát hiện giao dịch chênh lệch | FEAT-PAY-011 | Mở rộng | Event chuẩn `payment.reconciliation.discrepancy_found` |
| 8.5 | Xử lý giao dịch thiếu | FEAT-PAY-011 | Mở rộng | `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER` (BR-PAY-049) |
| 8.5 | Xử lý giao dịch ghi nhận trùng | FEAT-PAY-011 | Mở rộng | `DUPLICATE_RECORDING` (BR-PAY-049) |
| 8.5 | Tổng hợp doanh thu theo sự kiện | FEAT-PAY-023 | Mới | |
| 8.5 | Tính phí nền tảng | FEAT-PAY-008 | Mở rộng | Bảng kê phí theo sự kiện khi quyết toán |
| 8.5 | Thanh quyết toán với ban tổ chức | FEAT-PAY-024 | Mới | Cần phê duyệt → `payment.settlement.completed` |
| 8.5 | Xuất báo cáo CSV/Excel | FEAT-PAY-025 | Mới | PAY sở hữu báo cáo tài chính; khung báo cáo MOD-11 có thể render |
| Quy tắc | Tổng Debit luôn bằng tổng Credit | FEAT-PAY-010 | Đã có | BR-PAY-001 (INV-003) |
| Quy tắc | Không chi vượt số dư khả dụng | FEAT-PAY-014 | Mở rộng | BR-PAY-005 + BR-PAY-037 (INV-015) |
| Quy tắc | Không ghi nhận một giao dịch hai lần | FEAT-PAY-010 | Đã có | BR-PAY-003, BR-PAY-006, unique `journal_entries(entry_type, source_type, source_id)` |
| Quy tắc | Không sửa trực tiếp bút toán đã ghi sổ | FEAT-PAY-010 | Đã có | BR-PAY-002 |
| Quy tắc | Hoàn tiền thông qua giao dịch bù trừ | FEAT-PAY-005 | Đã có | Entry `REFUND_APPROVE`/`REFUND_SETTLE_*` mới, không sửa entry thanh toán (BR-PAY-002, BR-PAY-014) |
| Quy tắc | Một khoản thanh toán thành công phải được phát hành vé hoặc xử lý bồi hoàn phù hợp | FEAT-PAY-018 | Mới | BR-PAY-036 |

**Tổng: 54 gạch đầu dòng** — Đã có 18 · Mở rộng 16 · Mới 20 · Thuộc module khác 0.

Ranh giới với chức năng dùng chung (mục V đặc tả): thông báo thanh toán/hoàn tiền gửi qua Notification Center MOD-14 (PAY cung cấp template + domain event); khiếu nại thanh toán là `support_cases` của MOD-09, chuyển Accountant xử lý; phê duyệt hoàn tiền lớn, hoàn tiền hàng loạt, thanh quyết toán đi qua engine phê duyệt MOD-01; audit ghi qua `AuditService` (`audit_logs`), tra cứu/truy vết xuyên module thuộc MOD-20 (WF29); dashboard hoàn tiền và báo cáo tài chính là dashboard nghiệp vụ của PAY, khung báo cáo chung thuộc MOD-11.

## Tổng quan

| FEAT | Tên | Actor chính | Priority | UC | US | AC |
|---|---|---|---|---|---|---|
| FEAT-PAY-001 | Nạp tiền giả lập | Customer | Phase 2 | UC-PAY-001 | US-PAY-001 | AC-PAY-001, 002 |
| FEAT-PAY-002 | Thanh toán | Customer | Phase 2 | UC-PAY-002, 018 | US-PAY-002, 003 | AC-PAY-003..006, 060 |
| FEAT-PAY-003 | Giữ tiền (escrow) | Hệ thống, Accountant | Phase 2 | UC-PAY-008 | US-PAY-004 | AC-PAY-007 |
| FEAT-PAY-004 | Giải phóng tiền (settlement) | Hệ thống, Accountant | Phase 2 | UC-PAY-008 | US-PAY-005 | AC-PAY-008, 009, 061 |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Customer, Accountant, Operator, Admin | Phase 2 | UC-PAY-004, 005, 006 | US-PAY-006, 007, 017, 030 | AC-PAY-010..012, 062, 063 |
| FEAT-PAY-006 | Hoàn tiền một phần | Operator, Accountant, Organizer | Phase 2 | UC-PAY-005, 006 | US-PAY-008 | AC-PAY-013, 014, 064 |
| FEAT-PAY-007 | Hoàn tiền hàng loạt | Hệ thống, Accountant, Operator | Phase 2 | UC-PAY-007 | US-PAY-009, 010, 030 | AC-PAY-015..017, 065 |
| FEAT-PAY-008 | Phí nền tảng | Super Admin, Customer | Phase 2 | UC-PAY-014 | US-PAY-011 | AC-PAY-018, 019, 066 |
| FEAT-PAY-009 | Phí chuyển nhượng | Customer (qua MOD-09) | Phase 2 | UC-PAY-009 | US-PAY-012 | AC-PAY-020, 021 |
| FEAT-PAY-010 | Double-entry Ledger | Hệ thống, Accountant | Phase 2 | UC-PAY-011, 027 | US-PAY-013, 032 | AC-PAY-022, 023, 067, 068 |
| FEAT-PAY-011 | Đối soát | Accountant, Operator | Phase 2 | UC-PAY-010, 011, 026 | US-PAY-014, 031 | AC-PAY-024..026, 069..071 |
| FEAT-PAY-012 | Lịch sử giao dịch | Customer, Organizer, Accountant, Admin | Phase 2 | UC-PAY-012 | US-PAY-015, 017, 034 | AC-PAY-027, 028, 072, 073 |
| FEAT-PAY-013 | Phục hồi giao dịch | Hệ thống, Operator | Phase 2 | UC-PAY-003, 013 | US-PAY-003, 016, 033 | AC-PAY-029..031, 074 |
| FEAT-PAY-014 | Quản lý ví và số dư (tạo, xem, khả dụng, đang giữ) | Customer | Phase 2 | UC-PAY-015 | US-PAY-018 | AC-PAY-032..034 |
| FEAT-PAY-015 | Khóa / mở khóa ví | Accountant, Admin, hệ thống | Phase 2 | UC-PAY-016 | US-PAY-019 | AC-PAY-035, 036 |
| FEAT-PAY-016 | Thanh toán kết hợp voucher | Customer | Phase 2 | UC-PAY-017 | US-PAY-020 | AC-PAY-037, 038 |
| FEAT-PAY-017 | Yêu cầu thanh toán: tạo, xác nhận, trạng thái, hết hạn | Customer, hệ thống | Phase 2 | UC-PAY-018 | US-PAY-021 | AC-PAY-039..042 |
| FEAT-PAY-018 | Thanh toán thành công nhưng chưa có vé | Hệ thống, Operator, Accountant | Phase 2 | UC-PAY-019 | US-PAY-022 | AC-PAY-043, 044 |
| FEAT-PAY-019 | Biên nhận giao dịch | Hệ thống, Customer, Accountant | Phase 2 | UC-PAY-020 | US-PAY-023 | AC-PAY-045, 046 |
| FEAT-PAY-020 | Điều kiện hoàn vé và phí hủy | Customer, Organizer | Phase 2 | UC-PAY-021 | US-PAY-024 | AC-PAY-047..049 |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Customer, Accountant, Operator | Phase 2 | UC-PAY-022 | US-PAY-025 | AC-PAY-050, 051 |
| FEAT-PAY-022 | Tái dựng số dư từ lịch sử bút toán | Accountant | Phase 2 | UC-PAY-023 | US-PAY-026 | AC-PAY-052, 053 |
| FEAT-PAY-023 | Tổng hợp doanh thu theo sự kiện | Accountant, Organizer | Phase 2 | UC-PAY-025 | US-PAY-027 | AC-PAY-054 |
| FEAT-PAY-024 | Thanh quyết toán với ban tổ chức | Accountant, Organizer | Phase 2 | UC-PAY-024 | US-PAY-028 | AC-PAY-055..057 |
| FEAT-PAY-025 | Xuất báo cáo tài chính CSV/Excel | Accountant, Organizer | Phase 2 | UC-PAY-025 | US-PAY-029 | AC-PAY-058, 059 |

---

## FEAT-PAY-001 — Nạp tiền giả lập

| Mục | Nội dung |
|---|---|
| Tên chức năng | Nạp tiền giả lập vào ví (Simulated wallet top-up) |
| Mô tả | Khách nạp một số tiền VND giả lập vào ví cá nhân qua `SimulatedProvider`; số dư dùng để thanh toán đơn và phí chuyển nhượng. |
| Mục đích | Cho phép demo/benchmark luồng mua vé end-to-end mà không cần tiền thật; tạo số dư có kiểm soát cho kịch bản mô phỏng. |
| Actor | Customer (ROLE-02) |
| Điều kiện trước | Đã đăng nhập; ví `ACTIVE` (tạo lười khi truy cập lần đầu); môi trường bật `payment.simulated_topup_enabled`. |
| Điều kiện sau | Thành công: số dư ví tăng đúng số tiền; 1 `journal_entry` loại `TOPUP` (Nợ 1010 / Có 2010); event `payment.wallet.topped_up`. Thất bại: số dư không đổi. |
| Input | `amount` (VND), `scenario` (chỉ môi trường demo/test: `SUCCESS`/`DECLINE`/`TIMEOUT`), header `Idempotency-Key`. |
| Output | `topupId`, `status`, `balanceAfter`, `journalEntryId`. |
| Business Rules | BR-PAY-001, BR-PAY-005, BR-PAY-006, BR-PAY-011, BR-PAY-028, BR-PAY-029 |
| Main Flow | 1. Khách nhập số tiền → 2. API kiểm tra hạn mức → 3. Gọi `SimulatedProvider.charge` → 4. Provider trả `SUCCEEDED` → 5. Trong 1 transaction: khóa dòng `wallets`, ghi entry TOPUP, cập nhật `balance_cached`, ghi outbox → 6. Trả số dư mới. |
| Alternative Flow | A1. Cùng `Idempotency-Key` gửi lại → trả kết quả đã lưu, không ghi entry mới. A2. Provider trả `PROCESSING` → trả 202, kết quả qua callback + WS `payment.status_changed`. |
| Exception Flow | E1. Vượt hạn mức → 422 `PAY_TOPUP_LIMIT_EXCEEDED`. E2. Provider `DECLINE` → 402 `PAY_PROVIDER_DECLINED`, không ghi sổ. E3. Provider timeout → payment `PENDING`, xử lý bởi FEAT-PAY-013. |
| Validation | `amount` nguyên dương, 10.000 ≤ amount ≤ 50.000.000; số dư sau nạp ≤ 200.000.000 (xem [validations.md](validations.md)). |
| Permissions | PERM-PAY-002 `wallet.topup.own` |
| Màn hình liên quan | SCR-PAY-001 |
| API dự kiến | API-PAY-001, API-PAY-002, API-PAY-006 |
| Dependencies | MOD-01 (danh tính), `SimulatedProvider` |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-001, AC-PAY-002 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.1: event `payment.wallet.topped_up` nay là domain event chuẩn (không còn module-internal), Notification Center MOD-14 gửi thông báo nạp; ví `LOCKED` (FEAT-PAY-015) không được nạp → 409 `PAY_WALLET_LOCKED`; nạp thành công sinh biên nhận (FEAT-PAY-019). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-002 — Thanh toán

| Mục | Nội dung |
|---|---|
| Tên chức năng | Thanh toán đơn hàng (Order payment) |
| Mô tả | Thu tiền cho một đơn `PENDING_PAYMENT` của MOD-04 bằng `WALLET` (đồng bộ) hoặc `SIM_CARD` (provider giả lập, bất đồng bộ qua callback). Hỗ trợ thanh toán sát hạn hold với grace period. |
| Mục đích | Chuyển đơn sang `PAID` đúng một lần, không thu trùng (INV-004), không thu sai số tiền (INV-010). |
| Actor | Customer (ROLE-02); hệ thống (callback provider) |
| Điều kiện trước | Đơn thuộc khách, trạng thái `PENDING_PAYMENT`; hold `ACTIVE` còn ≥ 15 s (biên kiểm một lần ở checkout MOD-04 qua `order.min_remaining_seconds` — Proposed, ADR-017, BR-PAY-008); đơn chưa có payment `PENDING`/`SUCCEEDED`. |
| Điều kiện sau | Thành công: payment `SUCCEEDED`, entry `PAYMENT_WALLET`/`PAYMENT_PROVIDER` (Có 2020 escrow của suất diễn), outbox `payment.payment.succeeded` → MOD-04 chuyển đơn `PAID`. Thất bại: payment `FAILED`/attempt mới; hold quay `ACTIVE` nếu còn TTL. |
| Input | `orderId` (path), `method` (`WALLET`/`SIM_CARD`), `scenario` (demo/test), header `Idempotency-Key`. **Không nhận `amount` từ client.** |
| Output | `paymentId`, `status`, `amount`, `attemptNo`, `holdExpiresAt`, `graceUntil`. |
| Business Rules | BR-PAY-003, BR-PAY-005, BR-PAY-006, BR-PAY-007, BR-PAY-008, BR-PAY-009, BR-PAY-010, BR-PAY-012, BR-PAY-024, BR-PAY-030, BR-PAY-035 |
| Main Flow | 1. Khách bấm "Thanh toán" → 2. PAY đọc đơn từ MOD-04 (số tiền server) → 3. Gọi MOD-04 chuyển hold `ACTIVE → PAYMENT_PENDING` (guard thời gian còn lại) → 4. Tạo payment `PENDING` + attempt #1 → 5a. `WALLET`: khóa ví, kiểm tra số dư, ghi entry, payment `SUCCEEDED`, outbox — cùng transaction. 5b. `SIM_CARD`: gọi adapter `createCharge`, chờ callback ký HMAC → ghi entry + `SUCCEEDED` → 6. MOD-04 nhận event, đơn `PAID`. |
| Alternative Flow | A1. Retry cùng key → trả payment cũ. A2. Attempt `FAILED` và hold còn TTL → khách thử lại (attempt ≤ 3), hold về `ACTIVE`. A3. Callback đến trong grace (`expires_at` < now ≤ `expires_at + 120 s`) → vẫn hợp lệ. |
| Exception Flow | E1. Hold còn < 15 s bị chặn từ checkout MOD-04 (API-BKG-029, `BKG_HOLD_TOO_CLOSE_TO_EXPIRY`); PAY không còn phát `PAY_HOLD_TOO_CLOSE_TO_EXPIRY` (Proposed, ADR-017). E2. Hold/đơn đã hết hạn (kể cả `beginPayment` gặp `BKG_HOLD_EXPIRED`) → 409 `PAY_ORDER_NOT_PAYABLE`. E3. Ví không đủ → 402 `PAY_INSUFFICIENT_FUNDS`. E4. Đơn đã có payment khác đang xử lý → 409 `PAY_PAYMENT_IN_PROGRESS`. E5. Đã trả → 409 `PAY_ORDER_ALREADY_PAID`. E6. Callback thành công sau khi đơn hết hạn → FEAT-PAY-013 hoàn tiền tự động (BR-PAY-010). |
| Validation | `method` ∈ enum; `Idempotency-Key` UUID; chữ ký callback hợp lệ; `providerRef` khớp attempt. |
| Permissions | PERM-PAY-003 `payment.create.own`, PERM-PAY-004 `payment.read.own` |
| Màn hình liên quan | SCR-PAY-002 |
| API dự kiến | API-PAY-004, API-PAY-005, API-PAY-006 |
| Dependencies | MOD-04 (đọc đơn, chuyển hold `PAYMENT_PENDING`, FEAT-BKG-014), MOD-09 (nhận gián tiếp qua `booking.order.paid`), MOD-14 (outbox relay) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-003, AC-PAY-004, AC-PAY-005, AC-PAY-006 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.2 (Mở rộng — callback/webhook trùng): mọi callback hợp lệ chữ ký được lưu vào hộp thư `provider_webhook_events` (unique `(provider, event_id)`) trước khi xử lý; callback trùng trả 204, không side effect (BR-PAY-055, AC-PAY-060). Trạng thái ghế trong lúc thanh toán do MOD-04 sở hữu (BR-PAY-053): `HELD → PAYMENT_PENDING` khi bắt đầu; thất bại còn TTL → `HELD`; thành công → `SOLD`. Bước tạo/xác nhận tách được qua FEAT-PAY-017; đơn có voucher theo FEAT-PAY-016. Cổng sandbox = `SIM_CARD` qua `SimulatedProvider` (ADR-013). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-003 — Giữ tiền (escrow)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Giữ tiền trong tài khoản escrow theo suất diễn |
| Mô tả | Tiền của mọi đơn đã trả được ghi Có vào tài khoản `ESCROW` riêng của từng `performance`; không chuyển cho BTC cho tới settlement. Accountant/Operator có thể **đóng băng** (FROZEN) escrow khi có sự cố. |
| Mục đích | Bảo đảm luôn có nguồn để hoàn tiền khi hủy suất/sự cố; tách bạch tiền từng suất diễn để đối soát. |
| Actor | Hệ thống (ghi khi thanh toán); Accountant (freeze/unfreeze); Operator (freeze khi có incident); Organizer (xem) |
| Điều kiện trước | Suất diễn tồn tại; tài khoản escrow tạo lười ở payment đầu tiên của suất diễn. |
| Điều kiện sau | Số dư escrow = Σ thanh toán − Σ hoàn đã duyệt − Σ settlement của suất diễn; trạng thái tài khoản `ACTIVE`/`FROZEN`/`CLOSED`. |
| Input | Freeze: `performanceId`, `reason`, `incidentId` (tùy chọn). |
| Output | `escrowAccountId`, `balance`, `status`, `frozenReason`. |
| Business Rules | BR-PAY-012, BR-PAY-033, BR-PAY-001, BR-PAY-027 |
| Main Flow | 1. Payment thành công → posting Có 2020 (escrow của suất diễn) → 2. Refund duyệt → posting Nợ 2020 → 3. Accountant xem số dư theo suất diễn. |
| Alternative Flow | A1. Operator freeze khi `recovery.incident.reported` cho suất diễn (MOD-12, Phase 4) → settlement bị chặn. A2. Accountant unfreeze sau khi incident `RESOLVED`. |
| Exception Flow | E1. Unfreeze bởi Operator → 403 `PAY_FORBIDDEN`. E2. Freeze escrow `CLOSED` → 409 `PAY_ESCROW_CLOSED`. |
| Validation | `reason` 10–500 ký tự; `performanceId` thuộc scope tổ chức của Accountant. |
| Permissions | PERM-PAY-016 `escrow.read`, PERM-PAY-017 `escrow.freeze` |
| Màn hình liên quan | SCR-PAY-012, SCR-PAY-013 |
| API dự kiến | API-PAY-029, API-PAY-030, API-PAY-031 |
| Dependencies | MOD-02 (suất diễn), MOD-12 (incident) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-007 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-004 — Giải phóng tiền (settlement)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Giải phóng tiền escrow cho BTC (settlement — chỉ ghi sổ) |
| Mô tả | Job định kỳ chuyển số dư escrow của suất diễn đã hoàn tất sang `ORGANIZER_PAYABLE` (phần thuần) và `PLATFORM_FEE_REVENUE` (phí), bằng một bút toán `SETTLEMENT`. Không chi trả thật. |
| Mục đích | Ghi nhận nghĩa vụ trả BTC và doanh thu phí sau khi rủi ro hoàn tiền đã qua. |
| Actor | Hệ thống (job `settlement-runner`); Accountant (xem, freeze để chặn) |
| Điều kiện trước | Performance `COMPLETED` ≥ `settlement.delay_hours` (72 h); escrow `ACTIVE` (không FROZEN); không có refund `REQUESTED/PENDING_APPROVAL/APPROVED/PROCESSING` của suất diễn. |
| Điều kiện sau | Escrow số dư 0, trạng thái `CLOSED`; entry `SETTLEMENT`; event `payment.escrow.settled`. |
| Input | Không (job); tham số cấu hình `settlement.delay_hours`. |
| Output | `journalEntryId`, `netAmount`, `feeAmount` theo suất diễn. |
| Business Rules | BR-PAY-013, BR-PAY-033, BR-PAY-001, BR-PAY-019 |
| Main Flow | 1. Job quét suất diễn đủ điều kiện → 2. Khóa dòng escrow → 3. Tính fee = Σ `fee_amount` của đơn còn hiệu lực; net = số dư − fee → 4. Ghi entry Nợ 2020 / Có 2030 + Có 4010 → 5. Đóng escrow. |
| Alternative Flow | A1. Có refund mở → bỏ qua, chạy lại lần sau. A2. Refund phát sinh **sau** settlement → Nợ 2030 (phần thuần) + Nợ 5010 (phần phí nếu phải hoàn) (BR-PAY-027). |
| Exception Flow | E1. Escrow FROZEN → bỏ qua, ghi log `SETTLEMENT_SKIPPED_FROZEN`. E2. Lỗi giữa chừng → transaction rollback, job chạy lại (idempotent theo `performanceId`). |
| Validation | net ≥ 0; fee ≤ số dư escrow. |
| Permissions | PERM-PAY-016 `escrow.read`, PERM-PAY-017 `escrow.freeze` (để chặn) |
| Màn hình liên quan | SCR-PAY-012, SCR-PAY-013 |
| API dự kiến | API-PAY-029 |
| Dependencies | MOD-02 (`catalog.event.completed`, trạng thái performance), MOD-14 (scheduler) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-008, AC-PAY-009 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.4 (Mở rộng — ghi nhận doanh thu): entry `SETTLEMENT` là thời điểm **ghi nhận doanh thu**: phần net (gồm phí hủy giữ lại — BR-PAY-043) vào 2030 phải trả BTC, phí nền tảng vào doanh thu 4010; trước settlement, tiền của suất diễn chỉ là nợ phải trả trong escrow 2020 (AC-PAY-061). Kích hoạt bằng `catalog.performance.completed` (canonical mới của MOD-02) thay vì chỉ poll. Bảng kê theo sự kiện và chi trả cho BTC: FEAT-PAY-024. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-005 — Hoàn tiền toàn phần

| Mục | Nội dung |
|---|---|
| Tên chức năng | Hoàn toàn bộ tiền một đơn |
| Mô tả | Hoàn 100% số tiền đơn còn có thể hoàn (trừ phí không hoàn theo BR-PAY-020) về phương thức gốc. Nguồn: khách yêu cầu, Operator/Admin/Organizer tạo thủ công, MOD-12 (phục hồi), late payment. |
| Mục đích | Trả tiền đúng, đủ, một lần; đồng bộ thu hồi vé (MOD-09) và trạng thái đơn (MOD-04). |
| Actor | Customer (yêu cầu), Operator/Admin/Organizer (tạo thủ công), Accountant (duyệt), hệ thống |
| Điều kiện trước | Đơn `PAID` hoặc `PARTIALLY_REFUNDED`; payment `SUCCEEDED`; vé liên quan chưa `CHECKED_IN` (BR-PAY-031) trừ nguồn hủy suất/sự cố; trong refund window với yêu cầu của khách. |
| Điều kiện sau | Refund `SUCCEEDED`; entry `REFUND_APPROVE` + `REFUND_SETTLE_*`; đơn → `REFUNDED` (MOD-04); vé → `REVOKED` (MOD-09, khi refund `APPROVED`). |
| Input | `orderId`, `reason` (`CUSTOMER_REQUEST`/`SUPPORT`/`DISPUTE`/`RECOVERY`/`LATE_PAYMENT`/`EVENT_CANCELLED`), `note`, `Idempotency-Key`. |
| Output | `refundId`, `status`, `amount`, `feeRefunded`, `requiresApproval`. |
| Business Rules | BR-PAY-004, BR-PAY-014, BR-PAY-015, BR-PAY-016, BR-PAY-017, BR-PAY-020, BR-PAY-025, BR-PAY-031 |
| Main Flow | 1. Tạo refund `REQUESTED` (khóa dòng payment, kiểm tra INV-005) → 2. amount ≤ ngưỡng và nguồn tự động → `APPROVED`; ngược lại `PENDING_APPROVAL` → 3. Accountant duyệt → `APPROVED`: entry Nợ 2020 / Có 2040, event `payment.refund.approved` → 4. Khi hoàn gắn với quyền vé, kiểm đủ bằng chứng TKT theo WF16 trước khi worker chuyển `PROCESSING` → ví: Nợ 2040 / Có 2010; thẻ giả lập: adapter `refund` rồi Nợ 2040 / Có 1010 → 5. `SUCCEEDED`, event `payment.refund.succeeded`. |
| Alternative Flow | A1. Accountant từ chối → `REJECTED`, event `payment.refund.rejected`, vé giữ nguyên. A2. Nguồn `EVENT_CANCELLED`/`LATE_PAYMENT`/`RECOVERY` đã duyệt → `REQUESTED → APPROVED` trực tiếp. |
| Exception Flow | E1. Ngoài refund window → 422 `PAY_REFUND_WINDOW_CLOSED`. E2. Vé đã check-in → 422 `PAY_TICKET_ALREADY_USED`. E3. Đã hoàn hết → 409 `PAY_ALREADY_REFUNDED`. E4. Provider refund lỗi → `FAILED` → retry (BR-PAY-025). E5. Người tạo tự duyệt → 403 `PAY_SOD_VIOLATION`. |
| Validation | `reason` ∈ enum; `note` bắt buộc (10–500 ký tự) với refund thủ công. |
| Permissions | PERM-PAY-008, PERM-PAY-009, PERM-PAY-010, PERM-PAY-011, PERM-PAY-012 |
| Màn hình liên quan | SCR-PAY-004, SCR-PAY-005, SCR-PAY-006 |
| API dự kiến | API-PAY-008, API-PAY-009, API-PAY-010, API-PAY-011, API-PAY-012, API-PAY-013 |
| Dependencies | MOD-04 (trạng thái đơn), MOD-09 (kiểm tra check-in, thu hồi vé), MOD-02 (refund window) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-010, AC-PAY-011, AC-PAY-012 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.3 (Mở rộng — phê duyệt hoàn tiền): refund `PENDING_APPROVAL` tạo `approval_request` (`subject_type=REFUND`) trong **engine phê duyệt MOD-01**; PAY giữ trạng thái `PENDING_APPROVAL` và chỉ chuyển `APPROVED`/`REJECTED` khi nhận `identity.approval.approved`/`rejected`, kiểm tra lại SOD-01, INV-005 và trạng thái vé khi áp dụng (BR-PAY-044, AC-PAY-062, AC-PAY-063). API-PAY-010/011 → Deprecated (ADR-014). Số tiền hoàn trừ phí hủy (FEAT-PAY-020); báo giá trước khi gửi qua API-PAY-045; tiến độ theo dõi ở FEAT-PAY-021; biên nhận hoàn tiền ở FEAT-PAY-019. Lý do bổ sung: `TICKET_NOT_ISSUED` (FEAT-PAY-018), `DUPLICATE_CHARGE` (FEAT-PAY-011). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-006 — Hoàn tiền một phần

| Mục | Nội dung |
|---|---|
| Tên chức năng | Hoàn một phần đơn theo vé (order item) |
| Mô tả | Hoàn tiền cho tập con vé trong đơn (ví dụ 2/4 vé bị ảnh hưởng sự cố) hoặc một khoản bồi hoàn không gắn vé (`goodwill`, chỉ Operator/Accountant, luôn cần duyệt). |
| Mục đích | Phục vụ trụ cột Recovery (chỉ một phần nhóm bị ảnh hưởng) và hỗ trợ khách. |
| Actor | Operator, Accountant, Organizer (đề xuất), MOD-12 |
| Điều kiện trước | Như FEAT-PAY-005; `orderItemIds` thuộc đơn, chưa được hoàn, vé chưa `CHECKED_IN`. |
| Điều kiện sau | Đơn → `PARTIALLY_REFUNDED` (còn item chưa hoàn) hoặc `REFUNDED` (hết item); chỉ vé của item được chọn bị `REVOKED`. |
| Input | `orderId`, `orderItemIds[]` **hoặc** `amount` (goodwill), `reason`, `note`, `Idempotency-Key`. |
| Output | Như FEAT-PAY-005 + `items[]` (itemId, amount). |
| Business Rules | BR-PAY-004, BR-PAY-018, BR-PAY-015, BR-PAY-016, BR-PAY-020 |
| Main Flow | Như FEAT-PAY-005; amount = Σ giá item được chọn (+ phí item nếu BR-PAY-020 cho hoàn). |
| Alternative Flow | A1. Goodwill amount (không thu hồi vé) → luôn `PENDING_APPROVAL`. |
| Exception Flow | E1. Σ đã hoàn + amount > đã trả → 422 `PAY_REFUND_EXCEEDS_PAID`. E2. Item không thuộc đơn → 422 `PAY_INVALID_ORDER_ITEM`. E3. Item đã hoàn → 409 `PAY_ITEM_ALREADY_REFUNDED`. |
| Validation | Đúng một trong `orderItemIds` / `amount`; `amount` > 0. |
| Permissions | PERM-PAY-009 `refund.create`, PERM-PAY-010 `refund.approve` |
| Màn hình liên quan | SCR-PAY-005, SCR-PAY-006 |
| API dự kiến | API-PAY-009, API-PAY-010 |
| Dependencies | MOD-04, MOD-09, MOD-12 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-013, AC-PAY-014 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.3 (Mở rộng — hoàn theo từng vé): API nhận `ticketIds` (ánh xạ 1:1 sang `order_item_id` qua MOD-09) thay cho `orderItemIds`; số hoàn mỗi vé = `order_items.final_amount` (đã trừ voucher, gồm phí) − phí hủy − phí nền tảng không hoàn; `refund_items` lưu `ticket_id` và trạng thái hoàn từng vé hiển thị ở SCR-PAY-019 (AC-PAY-064). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-007 — Hoàn tiền hàng loạt

| Mục | Nội dung |
|---|---|
| Tên chức năng | Hoàn tiền hàng loạt (bulk refund batch) |
| Mô tả | Tạo một `refund_batch` cho mọi đơn `PAID/PARTIALLY_REFUNDED` của suất diễn bị hủy (hoặc danh sách từ MOD-12); sau khi Accountant duyệt, job xử lý theo chunk, có checkpoint, idempotent theo từng refund, báo tiến độ realtime. **Mục tiêu nghiên cứu 10.000 refund/batch — chưa đạt, chưa đo.** |
| Mục đích | Hoàn tiền nhanh, không sót, không trùng khi hủy suất diễn quy mô lớn; chạy tiếp an toàn sau crash. |
| Actor | Hệ thống (tạo tự động khi `catalog.performance.cancelled`/`catalog.event.cancelled`), Accountant (duyệt), Operator (tạo thủ công, pause/resume, retry lỗi) |
| Điều kiện trước | Nguồn hợp lệ (suất diễn `CANCELLED` hoặc recovery plan đã duyệt); chưa có batch `RUNNING/PAUSED/APPROVED` cùng `source_ref`. |
| Điều kiện sau | Batch `COMPLETED` (mọi refund `SUCCEEDED`) hoặc `COMPLETED_WITH_ERRORS` (danh sách lỗi để retry); event `payment.refund_batch.completed`. |
| Input | `source` (`PERFORMANCE_CANCELLED`/`EVENT_CANCELLED`/`RECOVERY`/`MANUAL`), `sourceRef`, `scope` (performanceId hoặc danh sách orderIds ≤ 10.000), `reason`, `Idempotency-Key`. |
| Output | `batchId`, `status`, `totalOrders`, `totalAmount`, `processed`, `succeeded`, `failed`, `skipped`, `checkpoint`. |
| Business Rules | BR-PAY-022, BR-PAY-023, BR-PAY-004, BR-PAY-016, BR-PAY-020, BR-PAY-025, BR-PAY-014 |
| Main Flow | 1. Tạo batch `PENDING_APPROVAL`, snapshot số đơn & tổng tiền → 2. Accountant duyệt (≠ người tạo) → `APPROVED` → 3. Job lấy chunk 200 đơn theo `order_id > checkpoint` → 4. Mỗi đơn: tạo refund `APPROVED` với key `batch:{batchId}:order:{orderId}` (unique) → 5. Cập nhật counters + checkpoint trong **cùng** transaction của chunk → 6. Worker xử lý refund → 7. Hết đơn → `COMPLETED`. |
| Alternative Flow | A1. Operator `pause` → job dừng sau chunk hiện tại; `resume` → tiếp từ checkpoint. A2. Đơn đã hoàn đủ bởi refund lẻ → `skipped` (lý do `ALREADY_REFUNDED`). |
| Exception Flow | E1. Worker crash giữa chunk → transaction chunk rollback; lần chạy lại tạo refund idempotent, không trùng. E2. Refund lỗi quá 5 lần → đếm `failed`, batch `COMPLETED_WITH_ERRORS`, cảnh báo Operator. E3. Accountant từ chối → `REJECTED`. |
| Validation | `scope` không rỗng; ≤ 10.000 orderIds với `MANUAL`; `reason` bắt buộc. |
| Permissions | PERM-PAY-013 `refund_batch.create`, PERM-PAY-014 `refund_batch.approve`, PERM-PAY-015 `refund_batch.control` |
| Màn hình liên quan | SCR-PAY-007, SCR-PAY-008 |
| API dự kiến | API-PAY-014, API-PAY-015, API-PAY-016, API-PAY-017, API-PAY-018, API-PAY-035 |
| Dependencies | MOD-02 (sự kiện hủy), MOD-04 (danh sách đơn), MOD-09 (thu hồi vé), MOD-12, MOD-14 (job runner), MOD-13 (benchmark) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-015, AC-PAY-016, AC-PAY-017 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.3 (Mở rộng — hoàn tiền hàng loạt): batch `PENDING_APPROVAL` tạo `approval_request` (`subject_type=REFUND_BATCH`) trong engine phê duyệt MOD-01 (mục «Phê duyệt hoàn tiền hàng loạt»); PAY phản ứng `identity.approval.approved/rejected` (API-PAY-015 → Deprecated (ADR-014)). Nguồn bổ sung: `catalog.event.refund_processing_started` (sự kiện `CANCELLED → REFUND_PROCESSING`); khi mọi refund của sự kiện kết thúc, `payment.refund_batch.completed` cho phép MOD-02 chuyển sự kiện `REFUND_PROCESSING → ARCHIVED` (BR-PAY-054, AC-PAY-065). Luồng end-to-end: WF24 (WF-GEN-024). Mục tiêu 10.000 giao dịch/batch vẫn là **mục tiêu nghiên cứu**. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-008 — Phí nền tảng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tính và ghi nhận phí nền tảng |
| Mô tả | PAY cung cấp báo giá phí (`fee quote`) theo vé cho MOD-04 khi tạo đơn; phí được **snapshot** vào đơn (`fee_amount`), nằm trong escrow tới settlement rồi ghi doanh thu 4010. Super Admin cấu hình mặc định nền tảng và override theo tổ chức. |
| Mục đích | Minh bạch phí với khách, đúng INV-010, không đổi phí hồi tố. |
| Actor | Super Admin (cấu hình), Customer (xem báo giá trong checkout), MOD-04 (gọi quote) |
| Điều kiện trước | Có fee policy hiệu lực (mặc định nền tảng). |
| Điều kiện sau | Đơn lưu `fee_amount` + `fee_policy_version`; thay đổi policy chỉ áp dụng cho đơn tạo sau `effective_from`. |
| Input | Quote: `performanceId`, `tierId`, `ticketCount`. Cấu hình: `rateBps`, `minPerTicketVnd`, `maxPerTicketVnd`, `effectiveFrom`, `organizationId` (override). |
| Output | `feePerTicket`, `feeTotal`, `policyVersion`. |
| Business Rules | BR-PAY-019, BR-PAY-020, BR-PAY-007 |
| Main Flow | 1. MOD-04 gọi quote khi tạo đơn → 2. fee/vé = clamp(round(giá × rateBps / 10.000), min, max) → 3. MOD-04 cộng vào tổng đơn. |
| Alternative Flow | A1. Tổ chức có override → dùng override. A2. Vé giá 0 (vé mời) → phí 0. |
| Exception Flow | E1. `effectiveFrom` trong quá khứ → 422 `PAY_FEE_POLICY_RETROACTIVE`. E2. `rateBps` > 2.000 → 422 `PAY_FEE_POLICY_INVALID`. |
| Validation | 0 ≤ rateBps ≤ 2.000; 0 ≤ min ≤ max. |
| Permissions | PERM-PAY-018 `fee_policy.read`, PERM-PAY-019 `fee_policy.update` |
| Màn hình liên quan | SCR-PAY-014, SCR-PAY-002 (hiển thị phí) |
| API dự kiến | API-PAY-019, API-PAY-020 |
| Dependencies | MOD-04 (tạo đơn), MOD-07 (Phase 4 — giá động; lát cắt bảng giá tĩnh/voucher cơ bản dùng từ Phase 2; phí tính trên giá sau khuyến mãi) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-018, AC-PAY-019 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.5 (Mở rộng — tính phí nền tảng khi quyết toán): bảng kê phí theo sự kiện = Σ `fee_amount` của vé không được hoàn phí, khớp với Σ Có 4010 của các entry `SETTLEMENT` thuộc sự kiện (AC-PAY-066); hiển thị trong FEAT-PAY-023/024. `fee_policies` thêm `fee_type=CANCELLATION` (FEAT-PAY-020); Super Admin đặt trần `fee.cancellation_max_bps`. Phí tính trên giá sau giảm voucher (FEAT-PAY-016). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-009 — Phí chuyển nhượng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Thu và hoàn phí chuyển nhượng vé |
| Mô tả | Khi người chuyển gửi yêu cầu chuyển nhượng (MOD-09), PAY **giữ** phí cố định (`fee.transfer_vnd`, mặc định đề xuất 20.000 VND/vé) trên ví người chuyển (`wallet_holds`, FEAT-PAY-014); **chốt** khi người nhận chấp nhận; **nhả** khi từ chối/hủy/hết hạn/thất bại (quyết định D6). Tặng miễn phí → phí 0. |
| Mục đích | Hạn chế phe vé, bù chi phí vận hành; bảo đảm không thu phí khi chuyển không thành. |
| Actor | Customer (người chuyển) thông qua MOD-09; hệ thống |
| Điều kiện trước | MOD-09 đã kiểm tra điều kiện chuyển; ví người chuyển đủ số dư. |
| Điều kiện sau | Giữ: entry `WALLET_HOLD` (Nợ 2010 / Có 2011) + `wallet_holds` `ACTIVE` gắn `transferId`; chốt: entry `TRANSFER_FEE` (Nợ 2011 / Có 4020), khoản giữ `CAPTURED`; nhả: entry `WALLET_HOLD_RELEASE`, khoản giữ `RELEASED`; `TRANSFER_FEE_REFUND` chỉ khi lỗi sau khi đã chốt. |
| Input | `transferId`, `payerUserId`, `ticketCount` (service interface nội bộ, idempotent theo `transferId`). |
| Output | `feeChargeId`, `amount`, `status`. |
| Business Rules | BR-PAY-021, BR-PAY-005, BR-PAY-001 |
| Main Flow | 1. MOD-09 gọi `holdTransferFee` khi tạo yêu cầu → 2. Khóa ví, kiểm tra khả dụng, tạo khoản giữ → 3. Người nhận chấp nhận, MOD-09 gọi `captureTransferFee` → 4. Chốt phí, event `payment.transfer_fee.charged`. |
| Alternative Flow | A1. Phí = 0 (sự kiện miễn phí chuyển) → không ghi entry, trả `WAIVED`. |
| Exception Flow | E1. Không đủ số dư → `PAY_INSUFFICIENT_FUNDS`, MOD-09 không chuyển. E2. Từ chối/hủy/hết hạn/lỗi trước khi chốt → `releaseTransferFee(transferId)` (idempotent); lỗi sau khi chốt → `refundTransferFee(transferId)`. |
| Validation | `transferId` duy nhất; `ticketCount` 1–6. |
| Permissions | Gọi nội bộ; quyền gốc là PERM-TKT-006 `ticket.transfer.own` của MOD-09 |
| Màn hình liên quan | Hiển thị trong màn hình chuyển nhượng của MOD-09; lịch sử ở SCR-PAY-003 |
| API dự kiến | API-PAY-021 (internal) |
| Dependencies | MOD-09 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-020, AC-PAY-021 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-010 — Double-entry Ledger

| Mục | Nội dung |
|---|---|
| Tên chức năng | Sổ cái kép (double-entry ledger) |
| Mô tả | Hệ thống tài khoản (chart of accounts) + `journal_entries` + `ledger_postings` append-only. Mọi chuyển động tiền ở FEAT-PAY-001..009 đi qua `LedgerService.post(entry)` duy nhất; sửa sai chỉ bằng entry đảo (`REVERSAL`). |
| Mục đích | Thực thi INV-003/INV-015, truy vết mọi đồng tiền, nền tảng cho đối soát và MOD-20. |
| Actor | Hệ thống; Accountant (đọc, trial balance) |
| Điều kiện trước | Tài khoản tồn tại và `ACTIVE` (escrow cho phép `FROZEN` khi ghi Nợ hoàn tiền). |
| Điều kiện sau | Entry có ≥ 2 posting, Σ Nợ = Σ Có; `balance_cached` của ví/escrow cập nhật cùng transaction. |
| Input | `entryType`, `postings[] {accountId, direction, amount}`, `sourceType`, `sourceId`, `idempotencyKey`. |
| Output | `journalEntryId`, `postedAt`. |
| Business Rules | BR-PAY-001, BR-PAY-002, BR-PAY-005, BR-PAY-027, BR-PAY-028, BR-PAY-034 |
| Main Flow | 1. Service dựng entry theo template (xem [data-model.md](data-model.md) §3) → 2. Kiểm tra cân bằng + số dư không âm (khóa dòng tài khoản theo thứ tự id tăng dần) → 3. INSERT entry + postings → 4. Deferred constraint trigger xác nhận cân bằng khi commit. |
| Alternative Flow | A1. Đảo bút toán: entry `REVERSAL` với `reverses_entry_id`, postings đảo chiều, chỉ qua FEAT-PAY-011 (đã duyệt 2 Accountant) hoặc MOD-20 (Phase 5, entry `COMPENSATION`). |
| Exception Flow | E1. Lệch Nợ/Có → DB từ chối, `PAY_LEDGER_UNBALANCED` (lỗi hệ thống, alert). E2. Ví âm → `PAY_INSUFFICIENT_FUNDS`. E3. Mọi UPDATE/DELETE posting → DB role không có quyền. |
| Validation | amount > 0; direction ∈ {DEBIT, CREDIT}; cùng currency VND. |
| Permissions | PERM-PAY-020 `ledger.read` |
| Màn hình liên quan | SCR-PAY-009 |
| API dự kiến | API-PAY-022, API-PAY-023, API-PAY-024, API-PAY-051, API-PAY-052, API-PAY-063 |
| Dependencies | PostgreSQL (trigger, quyền INSERT-only), MOD-20 (Phase 5 — compensation), MOD-01 (engine phê duyệt cho compensation) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-022, AC-PAY-023 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.4 (Mở rộng — quản lý tài khoản kế toán, bút toán bù trừ): (1) tài khoản mới 2011 `CUSTOMER_WALLET_HELD` và 1020 `PAYOUT_CLEARING`; API-PAY-051 xem chi tiết/sao kê một tài khoản kèm số dư lũy kế; tài khoản tạo tự động theo chủ sở hữu (user, performance, organization), đóng (`CLOSED`) chỉ khi số dư 0 (AC-PAY-067). (2) Entry `COMPENSATION` (`compensates_entry_id`) do MOD-20/MOD-12 yêu cầu qua `CompensationService.post` (API-PAY-052) **chỉ** khi đề xuất bù trừ đã được duyệt trong engine MOD-01 (SOD-06); entry gốc không đổi (BR-PAY-047, AC-PAY-068). Phụ thuộc MOD-20 là **Phase 5**. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-011 — Đối soát

| Mục | Nội dung |
|---|---|
| Tên chức năng | Đối soát payment ↔ ledger ↔ order ↔ provider |
| Mô tả | `reconciliation_run` hằng ngày (02:00 Asia/Ho_Chi_Minh) hoặc theo yêu cầu, sinh `reconciliation_items` cho mỗi chênh lệch; Accountant đề xuất cách xử lý, Accountant khác duyệt; xử lý bằng entry đảo/hoàn tiền, không sửa dữ liệu. |
| Mục đích | Phát hiện sớm thanh toán mồ côi, đơn PAID thiếu payment, lệch số tiền, lệch số dư cache. |
| Actor | Accountant (chạy, xử lý, duyệt), Operator (chạy, xem), hệ thống (lịch) |
| Điều kiện trước | Không có run khác `RUNNING` cho cùng phạm vi. |
| Điều kiện sau | Run `COMPLETED` với số item theo loại; item `OPEN → PROPOSED → RESOLVED` hoặc `ACCEPTED_AS_IS`. |
| Input | `scope` (ngày, organizationId, performanceId), `checks[]` ⊆ {`PAYMENT_LEDGER`, `ORDER_PAYMENT`, `PROVIDER`, `BALANCE`}. |
| Output | `runId`, `status`, `itemsByType`, danh sách item. |
| Business Rules | BR-PAY-026, BR-PAY-032, BR-PAY-002, BR-PAY-010 |
| Main Flow | 1. Tạo run → 2. Chạy các check (xem [technical-design.md](technical-design.md) §6) → 3. Ghi item với loại `MISSING_LEDGER_ENTRY`, `AMOUNT_MISMATCH`, `ORPHAN_PAYMENT`, `PAID_ORDER_WITHOUT_PAYMENT`, `PROVIDER_STATUS_MISMATCH`, `BALANCE_DRIFT` → 4. Event `payment.reconciliation.discrepancy_found` nếu có item mức `CRITICAL` → 5. Accountant đề xuất (`REVERSAL`/`REFUND`/`RECOVER_PAYMENT`/`REBUILD_BALANCE_CACHE`/`ACCEPT`) → 6. Accountant thứ hai duyệt → hệ thống thực thi. |
| Alternative Flow | A1. `ORPHAN_PAYMENT` (payment SUCCEEDED, đơn không PAID > 15 phút) → hệ thống tự tạo refund `LATE_PAYMENT` (BR-PAY-010), item `RESOLVED` tự động. A2. `BALANCE_DRIFT` → rebuild cache từ postings (không tạo entry). |
| Exception Flow | E1. Run trùng phạm vi → 409 `PAY_RECONCILIATION_RUNNING`. E2. Người đề xuất tự duyệt → 403 `PAY_SOD_VIOLATION`. |
| Validation | Phạm vi ngày ≤ 31 ngày; `checks` không rỗng. |
| Permissions | PERM-PAY-021, PERM-PAY-022, PERM-PAY-023, PERM-PAY-024 |
| Màn hình liên quan | SCR-PAY-010, SCR-PAY-011 |
| API dự kiến | API-PAY-025, API-PAY-026, API-PAY-027, API-PAY-028 |
| Dependencies | MOD-04 (đọc đơn), `SimulatedProvider` (báo cáo giao dịch), MOD-20 (Phase 5) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-024, AC-PAY-025, AC-PAY-026 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.5 (Mở rộng): (1) đối soát cuối ngày — run `run_type=DAILY_CLOSE` duy nhất cho mỗi `business_date` (cắt 00:00 Asia/Ho_Chi_Minh, chạy 02:00), kết thúc phát `payment.reconciliation.completed` (BR-PAY-048, AC-PAY-069); (2) mỗi item `WARNING`/`CRITICAL` phát `payment.reconciliation.discrepancy_found` — event module-internal `payment.reconciliation.mismatch_detected` **Deprecated (ADR-014) → `payment.reconciliation.discrepancy_found`**; (3) loại item mới `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER`, `DUPLICATE_RECORDING`, `TICKET_NOT_ISSUED`; hành động mới `REFUND_DUPLICATE` (refund `DUPLICATE_CHARGE` tự duyệt) (BR-PAY-049, AC-PAY-070, AC-PAY-071). Luồng: WF25 (WF-GEN-025). Phụ thuộc MOD-20 là Phase 5. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-012 — Lịch sử giao dịch

| Mục | Nội dung |
|---|---|
| Tên chức năng | Lịch sử giao dịch theo scope |
| Mô tả | Customer xem nạp/thanh toán/hoàn/phí của chính mình; Organizer xem payment/refund của sự kiện thuộc tổ chức (PII che); Accountant xem theo tổ chức/nền tảng; Admin/Operator xem dạng che để hỗ trợ/tranh chấp. |
| Mục đích | Minh bạch với khách; công cụ tra cứu cho tài chính và hỗ trợ. |
| Actor | Customer, Organizer, Accountant, Operator, Admin |
| Điều kiện trước | Đăng nhập; có quyền đọc theo scope. |
| Điều kiện sau | Không đổi dữ liệu (read-only). |
| Input | Bộ lọc: `type`, `status`, `from`, `to`, `performanceId`, `orderId`; `cursor`, `limit` (≤ 100). |
| Output | Danh sách giao dịch: `type`, `amount`, `direction`, `status`, `occurredAt`, `orderId`, `journalEntryId`, khách (che). |
| Business Rules | BR-PAY-028 (định dạng tiền); che PII theo role-overview §3 |
| Main Flow | 1. Mở màn hình → 2. API áp scope theo role assignment → 3. Trả trang dữ liệu cursor. |
| Alternative Flow | A1. Accountant xuất CSV/Excel (≤ 100.000 dòng, job nền) — chuyển sang FEAT-PAY-025. |
| Exception Flow | E1. Truy cập đơn của người khác → 404 `PAY_NOT_FOUND` (không lộ tồn tại). E2. Ngoài scope tổ chức → 404 `PAY_NOT_FOUND`. |
| Validation | `from ≤ to`, khoảng ≤ 366 ngày; `limit` 1–100. |
| Permissions | PERM-PAY-001, PERM-PAY-004, PERM-PAY-005, PERM-PAY-006, PERM-PAY-011, PERM-PAY-012 |
| Màn hình liên quan | SCR-PAY-003, SCR-PAY-013, SCR-PAY-005 |
| API dự kiến | API-PAY-003, API-PAY-007, API-PAY-012 |
| Dependencies | MOD-01 (scope), MOD-04 (thông tin đơn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-027, AC-PAY-028 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.1 (Mở rộng — lịch sử biến động số dư, tra cứu giao dịch): API-PAY-003 trả `availableAfter`, `heldAfter` cho từng biến động (tính từ posting, khớp số dư hiện tại — AC-PAY-072) và gồm cả biến động giữ/nhả tiền; tra cứu theo mã tham chiếu (`paymentId`, `refundId`, `receiptNo`, `providerRef`, `orderId`) trong scope (AC-PAY-073). Xuất CSV (trước đây ghi P1) chuyển sang FEAT-PAY-025. Truy vết xuyên module (timeline giao dịch) thuộc MOD-20 (WF29). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-013 — Phục hồi giao dịch

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phục hồi payment/refund dở dang |
| Mô tả | Job `payment-recovery` (mỗi 60 s) tìm payment `PENDING` quá `payment.provider_timeout_seconds` (30 s) + 5 phút và refund `PROCESSING/FAILED` cần retry; hỏi trạng thái provider (`getStatus`) để chốt kết quả; xử lý thanh toán thành công muộn bằng hoàn tiền tự động; Operator kích hoạt thủ công. |
| Mục đích | Không để tiền "treo" (đã trừ mà không có vé, hoặc đã duyệt hoàn mà chưa trả) — yêu cầu kiểm chứng "Phục hồi giao dịch dở dang". |
| Actor | Hệ thống; Operator (recover/retry thủ công) |
| Điều kiện trước | Payment `PENDING` có `providerRef`, hoặc refund `FAILED` còn lượt retry. |
| Điều kiện sau | Payment về trạng thái kết thúc (`SUCCEEDED`/`FAILED`/`CANCELLED`); refund `SUCCEEDED` hoặc `FAILED` hết lượt + alert. |
| Input | Thủ công: `paymentId` hoặc `refundId`, `reason`. |
| Output | Trạng thái mới, `resolution` (`PROVIDER_CONFIRMED_SUCCESS`, `PROVIDER_CONFIRMED_FAILURE`, `LATE_SUCCESS_REFUNDED`, `RETRY_SCHEDULED`). |
| Business Rules | BR-PAY-010, BR-PAY-024, BR-PAY-025, BR-PAY-003, BR-PAY-006 |
| Main Flow | 1. Job khóa bản ghi bằng `FOR UPDATE SKIP LOCKED` → 2. `adapter.getStatus(providerRef)` → 3. `SUCCEEDED` → ghi entry + `SUCCEEDED` + outbox (như callback) → 4. MOD-04 nhận event: đơn còn `PENDING_PAYMENT` → `PAID`; đơn đã `EXPIRED/CANCELLED` → ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY → refund `LATE_PAYMENT` tự duyệt. |
| Alternative Flow | A1. Provider `FAILED` → payment `FAILED`, event `payment.payment.failed`. A2. Provider vẫn `PROCESSING` → lùi lịch theo backoff. A3. `booking.order.expired` khi payment `PENDING` → gọi `adapter.cancel`; chỉ `CANCELLED` khi provider xác nhận không thu tiền. |
| Exception Flow | E1. Provider không trả lời quá 24 h → item `PROVIDER_STATUS_MISMATCH` cho đối soát, alert Operator. E2. Refund hết 5 lượt → `FAILED`, event `payment.refund.failed`, alert. |
| Validation | `reason` bắt buộc khi thao tác thủ công. |
| Permissions | PERM-PAY-007 `payment.recover`, PERM-PAY-015 `refund_batch.control` (retry trong batch) |
| Màn hình liên quan | SCR-PAY-015 |
| API dự kiến | API-PAY-032, API-PAY-033, API-PAY-034 |
| Dependencies | MOD-04 (FEAT-BKG-014, reconciler), MOD-14 (scheduler, alert), `SimulatedProvider` |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-029, AC-PAY-030, AC-PAY-031 |
| Mở rộng (đặc tả v2) | Đặc tả v2 8.3 (Mở rộng — thử lại hoàn tiền an toàn): mọi lần gọi provider của một refund dùng cùng `provider_idempotency_ref = refund:{refundId}`; trước mỗi lần retry (tự động hoặc API-PAY-034) gọi `getStatus` — nếu provider đã hoàn thì chốt `SUCCEEDED`, không gọi lại (BR-PAY-045, AC-PAY-074). Thanh toán thành công muộn (đơn đã hết hạn) là WF14 (WF-GEN-014); thanh toán thành công nhưng chưa có vé tách sang FEAT-PAY-018 (WF15). |
| Implementation Status | ⬜ Not Started (Planned) |

---

## Feature bổ sung theo đặc tả v2 (FEAT-PAY-014..025)

## FEAT-PAY-014 — Quản lý ví và số dư

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tạo ví, xem số dư, số dư khả dụng và số dư đang bị giữ |
| Mô tả | Mỗi user có đúng một ví VND giả lập gồm hai tài khoản sổ cái: 2010 `CUSTOMER_WALLET` (**khả dụng**) và 2011 `CUSTOMER_WALLET_HELD` (**đang giữ**). Tiền chuyển 2010 → 2011 khi một nghiệp vụ cần giữ chỗ tiền chưa chốt (yêu cầu thanh toán ví chưa xác nhận — FEAT-PAY-017; giao dịch bán lại của MOD-10 ở Phase 4) và chuyển ra khi chốt (capture) hoặc hủy (release). Số dư tổng = khả dụng + đang giữ. |
| Mục đích | Khách biết chính xác số tiền chi được; chống chi vượt khi nhiều nghiệp vụ dùng ví song song (quy tắc "Không chi vượt số dư khả dụng"). |
| Actor | Customer (ROLE-02); hệ thống (tạo lười); MOD-10 qua `WalletHoldPort` (Phase 4) |
| Điều kiện trước | Đã đăng nhập. Tạo ví: user chưa có ví (nếu đã có → trả ví hiện có). |
| Điều kiện sau | Ví `ACTIVE` với 2 tài khoản sổ cái 2010/2011 số dư 0; hoặc số dư được hiển thị với `available`, `held`, `total`. |
| Input | Tạo: không có body. Xem: không. Danh sách giữ: `status` (`ACTIVE`/`CAPTURED`/`RELEASED`/`EXPIRED`), `cursor`, `limit`. |
| Output | `walletId`, `status`, `available`, `held`, `total`, `currency`; danh sách `wallet_holds` (`purpose`, `refId`, `amount`, `status`, `expiresAt`). |
| Business Rules | BR-PAY-005, BR-PAY-037, BR-PAY-038, BR-PAY-001, BR-PAY-028 |
| Main Flow | 1. Khách mở SCR-PAY-001 → 2. API-PAY-001 trả ví (tạo lười nếu chưa có) → 3. Hiển thị 3 con số + danh sách khoản đang giữ (API-PAY-037). Giữ tiền: TX {khóa `wallets`, kiểm tra `available ≥ amount`, entry `WALLET_HOLD` Nợ 2010 / Có 2011, `wallet_holds` `ACTIVE`}. Chốt: entry `PAYMENT_WALLET_CAPTURE` Nợ 2011 / Có 2020. Hủy: entry `WALLET_HOLD_RELEASE` Nợ 2011 / Có 2010. |
| Alternative Flow | A1. Khách bấm "Tạo ví" (API-PAY-036) khi đã có ví → 200 trả ví cũ (idempotent tự nhiên theo `user_id`). A2. Khoản giữ quá `expiresAt` → job hết hạn release (BR-PAY-039). A3. MOD-10 giữ tiền người mua khi niêm yết được `resale.listing.reserved` (Phase 4, cùng cơ chế). |
| Exception Flow | E1. Giữ tiền vượt khả dụng → 402 `PAY_INSUFFICIENT_FUNDS`. E2. Ví `LOCKED` → 409 `PAY_WALLET_LOCKED` khi tạo khoản giữ mới. E3. `balance_cached` lệch Σ posting → đối soát `BALANCE_DRIFT`, sửa bằng FEAT-PAY-022. |
| Validation | `amount` giữ > 0 (BIGINT VND); mỗi `wallet_holds` thuộc đúng một ví; `(purpose, ref_id)` duy nhất. |
| Permissions | PERM-PAY-001 `wallet.read.own` |
| Màn hình liên quan | SCR-PAY-001 (mở rộng) |
| API dự kiến | API-PAY-001 (mở rộng), API-PAY-036, API-PAY-037 |
| Dependencies | MOD-01 (danh tính), MOD-10 (Phase 4 — người dùng `WalletHoldPort`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-032, AC-PAY-033, AC-PAY-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-015 — Khóa / mở khóa ví

| Mục | Nội dung |
|---|---|
| Tên chức năng | Khóa và mở khóa ví giả lập |
| Mô tả | Accountant/Admin khóa ví khi nghi gian lận hoặc đang xử lý khiếu nại thanh toán (support case MOD-09); hệ thống tự khóa khi nhận `identity.user.locked`. Ví `LOCKED` chặn nạp, chi và tạo khoản giữ mới nhưng **vẫn nhận tiền hoàn** và vẫn cho release khoản đang giữ. Tra cứu ví theo user/email (che PII) phục vụ thao tác này. |
| Mục đích | Ngăn thất thoát khi tài khoản bị chiếm đoạt mà không làm khách mất tiền hoàn. |
| Actor | Accountant (ROLE-06), Admin (ROLE-09), Operator (tra cứu, có support case), hệ thống |
| Điều kiện trước | Ví tồn tại; khóa: ví `ACTIVE`; mở: ví `LOCKED` với `lock_source=MANUAL` (ví khóa do `IDENTITY` chỉ mở khi MOD-01 mở khóa user). |
| Điều kiện sau | `wallets.status`, `lock_source`, `lock_reason`, `locked_by`, `locked_at` cập nhật; audit; event module-internal `payment.wallet.locked` / `payment.wallet.unlocked` → Notification Center MOD-14 báo khách. |
| Input | `walletId`, `reason` (10–500 ký tự), `supportCaseId` (tùy chọn). Tra cứu: `userId` hoặc `email`, `cursor`, `limit`. |
| Output | `walletId`, `status`, `lockSource`, `lockedAt`. |
| Business Rules | BR-PAY-038, BR-PAY-005 |
| Main Flow | 1. Accountant tra cứu ví (SCR-PAY-016, API-PAY-038) → 2. Chọn "Khóa ví", nhập lý do → 3. TX `UPDATE wallets SET status='LOCKED' WHERE id=? AND status='ACTIVE'` + audit + outbox → 4. Khách nhận thông báo. |
| Alternative Flow | A1. `identity.user.locked` → khóa với `lock_source=IDENTITY`; `identity` mở khóa user (MOD-01) → PAY tự mở nếu nguồn là `IDENTITY`. A2. Ví đang có khoản giữ `ACTIVE` khi bị khóa → khoản giữ không được capture (trừ capture do hệ thống đã bắt đầu trước khi khóa), hết hạn sẽ release. |
| Exception Flow | E1. Mở ví khóa do `IDENTITY` → 409 `PAY_WALLET_LOCK_SOURCE_IDENTITY`. E2. Khóa ví đã khóa → 200 trạng thái hiện tại (state guard). E3. Operator gọi khóa → 403 `PAY_FORBIDDEN`. |
| Validation | `reason` bắt buộc; `supportCaseId` UUID nếu có. |
| Permissions | PERM-PAY-025 `wallet.read`, PERM-PAY-026 `wallet.lock` |
| Màn hình liên quan | SCR-PAY-016, SCR-PAY-001 (hiển thị trạng thái khóa) |
| API dự kiến | API-PAY-038, API-PAY-039, API-PAY-040 |
| Dependencies | MOD-01 (`identity.user.locked`, mở khóa user), MOD-09 (support case), MOD-14 (Notification Center) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-035, AC-PAY-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-016 — Thanh toán kết hợp voucher

| Mục | Nội dung |
|---|---|
| Tên chức năng | Thanh toán đơn đã áp dụng voucher |
| Mô tả | Voucher được cấu hình ở MOD-02 (`promotions`, `vouchers`) và được MOD-07 kiểm tra, tính giảm vào báo giá, giữ lượt dùng (`voucher_redemptions`) khi MOD-04 tạo đơn. PAY thu đúng `orders.total_amount` **sau giảm**, hiển thị dòng giảm giá, ; đơn giảm 100% (tổng 0 ₫) là đơn 0 đồng do MOD-04 chuyển `PAID` không có payment (BR-BKG-040, D7 — `VOUCHER_ONLY` — Deprecated (ADR-014)). Hoàn tiền tính trên `order_items.final_amount`. |
| Mục đích | Khách dùng voucher trong cùng luồng thanh toán; không thu sai tiền (INV-010); đơn miễn phí vẫn đi qua `payment.payment.succeeded` để MOD-04/MOD-09 xử lý thống nhất. |
| Actor | Customer (ROLE-02); MOD-07 (giữ/xác nhận/hoàn lượt voucher) |
| Điều kiện trước | Đơn `PENDING_PAYMENT` đã có `discount_amount` và `voucher_code` snapshot (MOD-04/MOD-07). |
| Điều kiện sau | Payment `SUCCEEDED` với `amount = total_amount`, `discount_amount` snapshot; MOD-07 chốt lượt voucher khi nhận `booking.order.paid`; đơn hết hạn/hủy → MOD-07 nhả lượt khi nhận `booking.order.expired/cancelled`. |
| Input | Như FEAT-PAY-002; đơn `total_amount = 0` không gọi PAY (D7). |
| Output | Như FEAT-PAY-002 + `discountAmount`, `voucherCode` (che một phần). |
| Business Rules | BR-PAY-040, BR-PAY-041, BR-PAY-007 |
| Main Flow | 1. Checkout hiển thị giá gốc, giảm giá, phí, tổng → 2. Khách chọn phương thức → 3. PAY lấy `total_amount` từ MOD-04 (không nhận từ client) → 4. Thanh toán như FEAT-PAY-002/017. |
| Alternative Flow | A1. Tổng 0 ₫ → MOD-04 xác nhận đơn 0 đồng (API-BKG-029), không payment, không entry, không biên nhận PAY (D7; `VOUCHER_ONLY` — Deprecated (ADR-014)). A2. Hoàn tiền vé có voucher → số hoàn = `final_amount` trừ phí không hoàn và phí hủy của item (không hoàn phần giảm); khôi phục lượt voucher theo BR-PAY-041. |
| Exception Flow | E1. Tạo payment cho đơn tổng 0, hoặc `VOUCHER_ONLY` (Deprecated) → 422 `PAY_PAYMENT_METHOD_NOT_ALLOWED`. E2. Phí nền tảng của vé giảm 100% — theo BR-PAY-019 tính trên giá sau giảm nên = 0 (nếu `min` > 0 thì vẫn thu `min` → tổng > 0, không phải đơn 0 đồng). |
| Validation | `method` ∈ {`WALLET`, `SIM_CARD`} (`VOUCHER_ONLY` — Deprecated (ADR-014)); không nhận `voucherCode`/`amount` từ client ở bước thanh toán. |
| Permissions | PERM-PAY-003 `payment.create.own` |
| Màn hình liên quan | SCR-PAY-002 |
| API dự kiến | API-PAY-004 (mở rộng) |
| Dependencies | MOD-07 (áp dụng/ghi lượt voucher — lát cắt voucher cơ bản dùng từ Phase 2 theo spec-v2-mapping §2), MOD-02 (cấu hình voucher), MOD-04 (đơn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-037, AC-PAY-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-017 — Yêu cầu thanh toán: tạo, xác nhận, kiểm tra trạng thái, hết hạn

| Mục | Nội dung |
|---|---|
| Tên chức năng | Vòng đời yêu cầu thanh toán (payment request) |
| Mô tả | Một `payments` ở trạng thái `PENDING` là **yêu cầu thanh toán** có `expires_at`. Tạo (API-PAY-004 với `confirm=false`): ghế chuyển `PAYMENT_PENDING` (MOD-04), với ví thì số tiền bị **giữ** (2010 → 2011). Xác nhận (API-PAY-041): ví → capture vào escrow; cổng sandbox → xác nhận đến từ callback/`getStatus`. Kiểm tra trạng thái (API-PAY-005, `refresh=true` hỏi lại provider). Hết hạn: job release tiền giữ, payment `CANCELLED` (`cancel_reason=EXPIRED`), gọi MOD-04 event `payment.payment.cancelled`/`failed` (BKG trả hold). Mặc định `confirm=true` giữ hành vi một bước của FEAT-PAY-002. |
| Mục đích | Tách bước xem lại (tổng tiền, voucher, phí) khỏi bước chi tiền; hiện thực "Tạo yêu cầu", "Xác nhận", "Kiểm tra trạng thái", "Xử lý hết hạn" của đặc tả. |
| Actor | Customer (ROLE-02); hệ thống (job hết hạn) |
| Điều kiện trước | Như FEAT-PAY-002 (đơn `PENDING_PAYMENT`, hold `ACTIVE` còn ≥ 15 s (Proposed, ADR-017), không có payment `PENDING/SUCCEEDED` khác). |
| Điều kiện sau | Tạo: payment `PENDING`, `expires_at` theo BR-PAY-039, ghế `PAYMENT_PENDING`, (ví) `wallet_holds` `ACTIVE`. Xác nhận: payment `SUCCEEDED`, khoản giữ `CAPTURED`. Hết hạn/hủy: payment `CANCELLED`, khoản giữ `RELEASED`, ghế về `HELD` (hold còn TTL) hoặc `AVAILABLE` (MOD-04 thu hồi). |
| Input | Tạo: `orderId`, `method`, `confirm` (mặc định `true`), `Idempotency-Key`. Xác nhận: `paymentId`, `Idempotency-Key`. Hủy: `paymentId`. Trạng thái: `paymentId`, `refresh`. |
| Output | `paymentId`, `status`, `amount`, `expiresAt`, `walletHoldId?`, `nextAction` (`CONFIRM`/`WAIT_PROVIDER`/`NONE`). |
| Business Rules | BR-PAY-039, BR-PAY-037, BR-PAY-053, BR-PAY-008, BR-PAY-009, BR-PAY-035 |
| Main Flow | 1. Khách vào bước thanh toán → 2. Tạo yêu cầu (`confirm=false`) → 3. PAY gọi `beginPayment` (API-BKG-022) (ghế `HELD → PAYMENT_PENDING`) → 4. Ví: giữ tiền; Sandbox: `createCharge` → 5. Khách xem tóm tắt và bấm "Xác nhận" → 6. Ví: TX {capture Nợ 2011 / Có 2020, payment `SUCCEEDED`, outbox}; Sandbox: chờ callback → 7. SCR-PAY-017 hiển thị kết quả (WS `payment.status_changed`, dự phòng poll API-PAY-005). |
| Alternative Flow | A1. Khách hủy (API-PAY-042) → release + event `payment.payment.cancelled`/`failed` (BKG trả hold) → ghế `HELD`, khách chọn lại phương thức. A2. `refresh=true` với payment sandbox `PENDING` → `adapter.getStatus` (tối đa 1 lần/10 s/payment). A3. `confirm=true` → tạo và xác nhận trong cùng request (hành vi FEAT-PAY-002). |
| Exception Flow | E1. Xác nhận sau `expires_at` → 409 `PAY_PAYMENT_REQUEST_EXPIRED`. E2. Xác nhận payment đã `SUCCEEDED` → 200 trạng thái hiện tại (state guard). E3. Ví bị khóa giữa chừng → 409 `PAY_WALLET_LOCKED`, khoản giữ release. E4. Provider báo thành công sau khi yêu cầu đã hết hạn → FEAT-PAY-013 (thành công muộn, WF14). |
| Validation | `confirm` boolean; `expires_at` > now khi xác nhận; chỉ chủ đơn xác nhận/hủy. |
| Permissions | PERM-PAY-003 `payment.create.own`, PERM-PAY-004 `payment.read.own` |
| Màn hình liên quan | SCR-PAY-002 (mở rộng), SCR-PAY-017 |
| API dự kiến | API-PAY-004 (mở rộng), API-PAY-005 (mở rộng), API-PAY-041, API-PAY-042 |
| Dependencies | MOD-04 (`beginPayment` (API-BKG-022), event `payment.payment.cancelled`/`failed`, FEAT-BKG-014), MOD-14 (scheduler job hết hạn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-039, AC-PAY-040, AC-PAY-041, AC-PAY-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-018 — Thanh toán thành công nhưng chưa có vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phát hiện và xử lý khoản thanh toán thành công chưa được phát hành vé (orphaned payment) |
| Mô tả | Khác FEAT-PAY-013 (đơn đã hết hạn khi tiền về — WF14): ở đây đơn đã `PAID` nhưng MOD-09 chưa phát hành đủ vé (consumer lỗi, ghế bị khóa sự cố, lỗi ký QR…). Job `orphan-detector` so `booking.order.paid` với `ticket.ticket.issued` theo từng `order_item`; quá `payment.orphan_detect_minutes` → đánh dấu payment `orphan_status=DETECTED`, phát `payment.payment.orphaned` cho MOD-09 (thử phát hành lại), MOD-12 (đề xuất ghế thay thế nếu ghế cũ không dùng được) và MOD-20 (timeline điều tra). Kết thúc bằng **vé hoặc bồi hoàn**, không bao giờ cả hai. |
| Mục đích | Hiện thực quy tắc "Một khoản thanh toán thành công phải được phát hành vé hoặc xử lý bồi hoàn phù hợp" (WF15). |
| Actor | Hệ thống (job); Operator, Accountant (xử lý thủ công) |
| Điều kiện trước | Payment `SUCCEEDED`, đơn `PAID`, có item chưa có vé hợp lệ sau `payment.orphan_detect_minutes` (đề xuất 10 phút). |
| Điều kiện sau | `RESOLVED_TICKETED` (đủ vé) hoặc `RESOLVED_COMPENSATED` (refund `TICKET_NOT_ISSUED` cho item thiếu vé, tự duyệt) — event module-internal `payment.payment.orphan_resolved`. |
| Input | Thủ công: `paymentId`, `action` (`RETRY_ISSUANCE`/`REFUND`), `orderItemIds?`, `reason`. |
| Output | `paymentId`, `orphanStatus`, `missingItems[]`, `resolution`, `refundId?`. |
| Business Rules | BR-PAY-036, BR-PAY-010, BR-PAY-004 |
| Main Flow | 1. Job mỗi 60 s quét đơn `PAID` > 10 phút thiếu vé → 2. payment `orphan_status: NONE → DETECTED`, outbox `payment.payment.orphaned` → 3. MOD-09 thử phát hành → `ticket.ticket.issued` → 4. PAY ghi nhận đủ vé → `RESOLVED_TICKETED`. |
| Alternative Flow | A1. Quá `payment.orphan_resolution_minutes` (đề xuất 60 phút) vẫn thiếu vé → refund `TICKET_NOT_ISSUED` cho item thiếu (tự duyệt, hoàn cả phí) → `RESOLVED_COMPENSATED`. A2. Operator chọn `REFUND` sớm hoặc `RETRY_ISSUANCE` (phát lại event) ở SCR-PAY-015. A3. MOD-12 đề xuất ghế thay thế và khách chấp nhận → vé phát hành → `RESOLVED_TICKETED`. |
| Exception Flow | E1. Vé đã commit thì không duyệt hoàn do thiếu vé. Nếu APPROVED commit trước, TKT chặn phát (BR-PAY-036). E2. Thao tác trên payment không DETECTED → 409 PAY_INVALID_STATE. |
| Validation | `reason` 10–500 ký tự khi thủ công; `orderItemIds` thuộc đơn. |
| Permissions | PERM-PAY-035 `payment.orphan.resolve` |
| Màn hình liên quan | SCR-PAY-015 (tab "Đã trả chưa có vé"), SCR-PAY-017 (thông báo khách) |
| API dự kiến | API-PAY-061, API-PAY-062 |
| Dependencies | MOD-04 (`booking.order.paid`), MOD-09 (`ticket.ticket.issued`, phát hành lại), MOD-12 (ghế thay thế), MOD-20 (truy vết), MOD-14 (Notification Center) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-043, AC-PAY-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-019 — Biên nhận giao dịch

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tạo và tra cứu biên nhận (receipt) |
| Mô tả | Mỗi payment `SUCCEEDED` (đơn 0 ₫ không có payment nên không có biên nhận PAY — D7), mỗi refund `SUCCEEDED` và mỗi lần nạp ví thành công sinh đúng một biên nhận số `RC-YYYY-NNNNNNN`, bất biến, gồm: bên bán (BTC), sự kiện/suất diễn, danh sách vé (ghế, hạng), giá gốc, giảm giá, phí nền tảng, phí hủy (với refund), tổng, phương thức, thời điểm, mã payment/refund. Hiển thị HTML và tải PDF; gửi email qua Notification Center MOD-14. Biên nhận là chứng từ mô phỏng, **không phải hóa đơn điện tử**. |
| Mục đích | Minh bạch với khách; chứng từ để đối chiếu khi khiếu nại thanh toán (support case MOD-09, WF29). |
| Actor | Hệ thống (sinh); Customer (xem/tải); Accountant, Organizer (xem trong scope) |
| Điều kiện trước | Payment/refund/top-up đã `SUCCEEDED`. |
| Điều kiện sau | `payment_receipts` có 1 dòng cho nguồn; event module-internal `payment.receipt.issued` → MOD-14 gửi email. |
| Input | `receiptNo` hoặc bộ lọc `sourceType`, `orderId`, `from`, `to`. |
| Output | JSON biên nhận; `Accept: application/pdf` → file PDF. |
| Business Rules | BR-PAY-042, BR-PAY-028 |
| Main Flow | 1. TX ghi `SUCCEEDED` đồng thời INSERT `payment_receipts` (số lấy từ sequence theo năm) → 2. Outbox `payment.receipt.issued` → 3. Khách mở SCR-PAY-018 từ email/lịch sử. |
| Alternative Flow | A1. Sai thông tin hiển thị (ví dụ tên BTC đổi) → biên nhận giữ snapshot lúc phát hành; điều chỉnh tạo biên nhận mới `kind=ADJUSTMENT` tham chiếu biên nhận gốc. |
| Exception Flow | E1. Yêu cầu biên nhận cho payment chưa `SUCCEEDED` → 409 `PAY_RECEIPT_NOT_AVAILABLE`. E2. Ngoài scope → 404 `PAY_NOT_FOUND`. |
| Validation | `receiptNo` khớp mẫu `^RC-\d{4}-\d{7}$`. |
| Permissions | PERM-PAY-004, PERM-PAY-011 (Own); PERM-PAY-005, PERM-PAY-006 (tổ chức/nền tảng) |
| Màn hình liên quan | SCR-PAY-018, SCR-PAY-003 (link) |
| API dự kiến | API-PAY-043, API-PAY-044 |
| Dependencies | MOD-02 (tên sự kiện/BTC snapshot), MOD-04 (item đơn), MOD-14 (gửi email) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-045, AC-PAY-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-020 — Điều kiện hoàn vé và phí hủy

| Mục | Nội dung |
|---|---|
| Tên chức năng | Kiểm tra điều kiện hoàn từng vé và tính phí hủy |
| Mô tả | API báo giá hoàn tiền (refund eligibility) trả cho từng vé: đủ/không đủ điều kiện và lý do (`CHECKED_IN`, `TRANSFERRED`, `LOCKED`, `WINDOW_CLOSED`, `ALREADY_REFUNDED`, `CUSTOMER_REFUND_DISABLED`), số tiền đã trả (`final_amount`), phí nền tảng hoàn/không hoàn, **phí hủy** theo bậc thời gian trước giờ diễn, số tiền thực nhận. Organizer cấu hình bảng bậc phí hủy cho sự kiện của mình trong trần do Super Admin đặt (`fee.cancellation_max_bps`). |
| Mục đích | Khách biết trước số tiền nhận lại; chính sách hủy minh bạch, không hồi tố. |
| Actor | Customer (xem báo giá, yêu cầu hoàn); Organizer (cấu hình); Super Admin (trần phí qua FEAT-PAY-008) |
| Điều kiện trước | Đơn `PAID`/`PARTIALLY_REFUNDED` của khách; sự kiện có policy phí hủy (mặc định nền tảng nếu BTC chưa cấu hình). |
| Điều kiện sau | Không đổi dữ liệu (báo giá). Khi khách gửi yêu cầu (FEAT-PAY-005/006), `refunds.cancellation_fee` và `cancellation_fee_policy_version` được snapshot. |
| Input | Báo giá: `orderId`, `ticketIds?`. Cấu hình: `eventId`, `tiers[] {minHoursBefore, feeBps}`, `effectiveFrom`. |
| Output | `items[] {ticketId, orderItemId, eligible, reasons[], paidAmount, platformFeeRefundable, cancellationFee, refundAmount}`, `total`, `policyVersion`, `deadline`. `paidAmount` là `order_items.final_amount` (DD-01). |
| Business Rules | BR-PAY-043, BR-PAY-017, BR-PAY-020, BR-PAY-031, BR-PAY-018 |
| Main Flow | 1. Khách mở SCR-PAY-004 → 2. API-PAY-045 tính theo từng vé (đọc trạng thái vé MOD-09, policy MOD-02, giờ diễn) → 3. Hiển thị bảng tính → 4. Khách chọn vé hợp lệ và gửi yêu cầu (API-PAY-008). |
| Alternative Flow | A1. Lý do hủy không do khách (`EVENT_CANCELLED`, `RECOVERY`, `TICKET_NOT_ISSUED`, `LATE_PAYMENT`, `DUPLICATE_CHARGE`) → phí hủy = 0. A2. Organizer đổi bậc phí → chỉ áp dụng cho yêu cầu tạo sau `effectiveFrom` (≥ now + 1 giờ). |
| Exception Flow | E1. Bậc phí vượt trần → 422 `PAY_CANCELLATION_FEE_POLICY_INVALID`. E2. Không có vé nào đủ điều kiện → 200 với `total.refundAmount=0` và lý do từng vé (UI chặn gửi). |
| Validation | `tiers` 1–5 bậc, `minHoursBefore` giảm dần, `feeBps` 0..`fee.cancellation_max_bps`; `effectiveFrom` ≥ now + 1 giờ. |
| Permissions | PERM-PAY-008 `refund.request.own` (báo giá), PERM-PAY-027 `cancellation_fee_policy.update` |
| Màn hình liên quan | SCR-PAY-004 (mở rộng), SCR-PAY-026 |
| API dự kiến | API-PAY-045, API-PAY-046, API-PAY-047 |
| Dependencies | MOD-02 (`event_policies`, giờ diễn), MOD-09 (trạng thái vé) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-047, AC-PAY-048, AC-PAY-049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-021 — Theo dõi tiến độ hoàn tiền

| Mục | Nội dung |
|---|---|
| Tên chức năng | Timeline hoàn tiền cho khách và dashboard hoàn tiền cho tài chính/vận hành |
| Mô tả | Khách thấy từng refund với timeline `REQUESTED → PENDING_APPROVAL → APPROVED → PROCESSING → SUCCEEDED/FAILED`, trạng thái phê duyệt (từ engine MOD-01), phương thức nhận, thời điểm dự kiến. Accountant/Operator có dashboard hoàn tiền: số refund theo trạng thái/lý do, tổng tiền, tuổi refund chờ duyệt, refund `FAILED`, batch đang chạy, theo tổ chức/sự kiện. Đây là dashboard nghiệp vụ của PAY ("Dashboard hoàn tiền" mục V.3 đặc tả). |
| Mục đích | Giảm khiếu nại "tiền hoàn đâu"; phát hiện sớm refund kẹt. |
| Actor | Customer; Accountant; Operator; Organizer (sự kiện của tổ chức) |
| Điều kiện trước | Có refund trong scope. |
| Điều kiện sau | Không đổi dữ liệu. |
| Input | Timeline: `refundId`. Dashboard: `organizationId?`, `eventId?`, `from`, `to`. |
| Output | Timeline `[{status, at, actor (che), note}]`; dashboard `{countsByStatus, amountByStatus, countsByReason, pendingApprovalAgeP50, oldestPendingApproval, failedCount, runningBatches}`. |
| Business Rules | BR-PAY-044, BR-PAY-025, BR-PAY-028 |
| Main Flow | 1. Khách mở SCR-PAY-019 từ lịch sử/thông báo → 2. API-PAY-013 trả timeline → 3. WS `refund.status_changed` cập nhật trực tiếp. |
| Alternative Flow | A1. Accountant mở SCR-PAY-020 → API-PAY-048 tổng hợp từ `refunds`, `refund_batches` (read model, độ trễ ≤ 60 s). |
| Exception Flow | E1. Refund của người khác → 404 `PAY_NOT_FOUND`. E2. Khoảng thời gian > 366 ngày → 400 `PAY_VALIDATION_FAILED`. |
| Validation | `from ≤ to`; ≤ 366 ngày. |
| Permissions | PERM-PAY-011 `refund.read.own`, PERM-PAY-012 `refund.read` |
| Màn hình liên quan | SCR-PAY-019, SCR-PAY-020 |
| API dự kiến | API-PAY-013 (mở rộng), API-PAY-048 |
| Dependencies | MOD-01 (trạng thái approval request), MOD-11 (có thể dùng khung báo cáo cho báo cáo định kỳ) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-050, AC-PAY-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-022 — Tái dựng số dư từ lịch sử bút toán

| Mục | Nội dung |
|---|---|
| Tên chức năng | Rebuild số dư và số dư tại thời điểm (as-of) từ `ledger_postings` |
| Mô tả | Postings là nguồn sự thật; `balance_cached` (ví 2010/2011, escrow, mọi tài khoản) chỉ là cache. Run tái dựng tính lại số dư mọi tài khoản trong phạm vi từ Σ posting, so với cache, báo cáo drift; chế độ `DRY_RUN` không ghi gì, chế độ `APPLY` ghi đè cache (không tạo/sửa posting). Bổ sung truy vấn số dư as-of (`asOf`) để đối chiếu quá khứ. |
| Mục đích | Hiện thực "Tái dựng số dư từ lịch sử giao dịch"; sửa `BALANCE_DRIFT` có kiểm soát; phục vụ điều tra MOD-20. |
| Actor | Accountant (platform scope) |
| Điều kiện trước | Không có rebuild run `RUNNING` chồng phạm vi. |
| Điều kiện sau | Run `COMPLETED` với `accountsChecked`, `driftCount`, `driftTotal`, danh sách drift; `APPLY` → cache = Σ posting; audit. |
| Input | `scopeType` (`PLATFORM`/`ORGANIZATION`/`ACCOUNT`), `scopeId?`, `mode` (`DRY_RUN`/`APPLY`), `reason`. As-of: `asOf` trên API-PAY-022. |
| Output | `runId`, `status`, `drifts[] {accountId, cached, computed, diff}`. |
| Business Rules | BR-PAY-046, BR-PAY-001, BR-PAY-027 |
| Main Flow | 1. Accountant chạy `DRY_RUN` (SCR-PAY-021) → 2. Job tính Σ posting theo tài khoản (chunk 1.000 tài khoản) → 3. Xem drift → 4. Chạy `APPLY` với lý do → 5. Mỗi tài khoản: khóa dòng, tính lại trong cùng TX, ghi cache. |
| Alternative Flow | A1. Đối soát `BALANCE` tìm thấy drift → item đề xuất `REBUILD_BALANCE_CACHE` dùng cùng service với `scopeType=ACCOUNT`. |
| Exception Flow | E1. Run trùng phạm vi → 409 `PAY_REBUILD_RUNNING`. E2. Số dư tính lại âm ở tài khoản không cho âm → không ghi cache, item đối soát `CRITICAL` (dấu hiệu bug). |
| Validation | `reason` 10–500 ký tự; `asOf` ≤ now. |
| Permissions | PERM-PAY-020 `ledger.read` (as-of, xem run), PERM-PAY-028 `ledger.manage` |
| Màn hình liên quan | SCR-PAY-021, SCR-PAY-009 (as-of) |
| API dự kiến | API-PAY-022 (mở rộng `asOf`), API-PAY-049, API-PAY-050 |
| Dependencies | MOD-14 (job runner), MOD-20 (dùng số dư as-of khi điều tra) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-052, AC-PAY-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-023 — Tổng hợp doanh thu theo sự kiện

| Mục | Nội dung |
|---|---|
| Tên chức năng | Báo cáo doanh thu theo sự kiện / suất diễn |
| Mô tả | Tổng hợp cho từng sự kiện và từng suất diễn: doanh thu gộp (Σ `unit_price`), giảm giá voucher, đã thu, đã hoàn, phí hủy giữ lại, phí nền tảng, phí chuyển nhượng, đang giữ trong escrow, đã settlement, phải trả BTC, đã chi trả (mô phỏng). Số liệu lấy từ `ledger_postings` và snapshot đơn, đối chiếu được với sổ cái. Là nguồn dữ liệu cho "Dashboard doanh thu" (MOD-11 có thể render) và WF30 (tổng kết sau sự kiện). |
| Mục đích | Accountant/Organizer nắm doanh thu thật theo sự kiện; đầu vào thanh quyết toán (FEAT-PAY-024). |
| Actor | Accountant; Organizer (tổ chức mình); Analyst (số liệu tổng hợp, không PII) |
| Điều kiện trước | Sự kiện trong scope. |
| Điều kiện sau | Không đổi dữ liệu. |
| Input | `eventId`, `performanceId?`, `asOf?`. |
| Output | `{ eventId, currency, gross, discount, collected, refunded, cancellationFeeRetained, platformFee, transferFee, escrowHeld, settled, organizerPayable, paidOut, byPerformance[], ledgerCheck: {difference} }`. |
| Business Rules | BR-PAY-052, BR-PAY-028 |
| Main Flow | 1. Mở SCR-PAY-022 (hoặc tab doanh thu SCR-PAY-013 cho Organizer) → 2. API-PAY-053 tổng hợp → 3. Hiển thị và cho xuất (FEAT-PAY-025). |
| Alternative Flow | A1. `asOf` trong quá khứ → dùng posting `posted_at ≤ asOf`. |
| Exception Flow | E1. `ledgerCheck.difference ≠ 0` → hiển thị cảnh báo đỏ và tạo item đối soát `AMOUNT_MISMATCH`. E2. Ngoài scope → 404. |
| Validation | `eventId` UUID; `asOf` ≤ now. |
| Permissions | PERM-PAY-029 `revenue.read` |
| Màn hình liên quan | SCR-PAY-022, SCR-PAY-013 (mở rộng) |
| API dự kiến | API-PAY-053 |
| Dependencies | MOD-02 (sự kiện/suất diễn), MOD-04 (snapshot đơn), MOD-11 (dashboard doanh thu dùng dữ liệu này) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-054 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-024 — Thanh quyết toán với ban tổ chức

| Mục | Nội dung |
|---|---|
| Tên chức năng | Lập, duyệt và ghi nhận chi trả quyết toán (settlement) với BTC |
| Mô tả | Khác FEAT-PAY-004 (chuyển escrow của **từng suất diễn** sang 2030/4010): thanh quyết toán lập **bảng kê theo sự kiện** cho tổ chức khi mọi suất diễn đã kết thúc và escrow đã settlement; bảng kê gồm doanh thu, giảm giá, hoàn, phí hủy giữ lại, phí nền tảng, net phải trả. Bảng kê gửi duyệt qua engine phê duyệt MOD-01 ("Phê duyệt thanh quyết toán"); sau khi duyệt, Accountant ghi nhận chi trả mô phỏng (entry `PAYOUT` Nợ 2030 / Có 1020) → `COMPLETED`, phát `payment.settlement.completed`. Không chuyển tiền thật. |
| Mục đích | Khép vòng tiền với BTC có kiểm soát hai người; đầu vào WF25, WF30. |
| Actor | Accountant (lập, ghi chi trả); Accountant khác (duyệt qua engine MOD-01); Organizer (xem, xác nhận đã nhận bảng kê) |
| Điều kiện trước | Mọi suất diễn của sự kiện `COMPLETED`/`CANCELLED`; mọi escrow của sự kiện `CLOSED` (FEAT-PAY-004); không có refund `REQUESTED/PENDING_APPROVAL/APPROVED/PROCESSING`; chưa có settlement hiệu lực cho (tổ chức, sự kiện). |
| Điều kiện sau | `settlements` `COMPLETED` + `settlement_lines`; entry `PAYOUT`; event `payment.settlement.completed` (MOD-02 báo cáo, MOD-11 dashboard, MOD-20 timeline, MOD-14 thông báo BTC). |
| Input | Lập: `organizationId`, `eventId`, `note`, `Idempotency-Key`. Chi trả: `payoutRef` (mã tham chiếu mô phỏng), `note`. |
| Output | `settlementId`, `status`, `lines[]`, `netPayable`, `approvalRequestId`, `payoutEntryId`. |
| Business Rules | BR-PAY-050, BR-PAY-044, BR-PAY-001, BR-PAY-027 |
| Main Flow | 1. Accountant tạo settlement `DRAFT` (API-PAY-054) — hệ thống tính bảng kê từ sổ cái → 2. Gửi duyệt (API-PAY-057) → `PENDING_APPROVAL`, tạo `approval_request` `subject_type=SETTLEMENT` → 3. Accountant khác duyệt trong engine MOD-01 → `identity.approval.approved` → `APPROVED` → 4. Ghi chi trả (API-PAY-058): TX {khóa 2030 của tổ chức, entry `PAYOUT`, `COMPLETED`, outbox `payment.settlement.completed`}. |
| Alternative Flow | A1. Bị từ chối → `REJECTED` (lý do từ engine), có thể lập settlement mới. A2. Phát sinh refund/điều chỉnh sau khi lập và trước chi trả → settlement `VOIDED` (`PAY_SETTLEMENT_STALE`), lập lại. A3. Refund sau khi `COMPLETED` → Nợ 2030 (2030 có thể âm = phải thu BTC, BR-PAY-027), đưa vào settlement kỳ sau. |
| Exception Flow | E1. Chưa đủ điều kiện → 409 `PAY_SETTLEMENT_NOT_READY` (kèm danh sách lý do). E2. Đã có settlement hiệu lực → 409 `PAY_SETTLEMENT_ALREADY_EXISTS`. E3. Người lập cũng là người duyệt → engine từ chối; PAY kiểm tra lại khi nhận event và không áp dụng (`PAY_SOD_VIOLATION` trong audit). |
| Validation | `note` ≤ 500 ký tự; `payoutRef` 1–64 ký tự. |
| Permissions | PERM-PAY-030 `settlement.create`, PERM-PAY-031 `settlement.read`, PERM-PAY-032 `settlement.approve`, PERM-PAY-033 `settlement.payout` |
| Màn hình liên quan | SCR-PAY-023, SCR-PAY-024, SCR-PAY-013 (Organizer xem) |
| API dự kiến | API-PAY-054, API-PAY-055, API-PAY-056, API-PAY-057, API-PAY-058 |
| Dependencies | MOD-01 (engine phê duyệt), MOD-02 (trạng thái sự kiện/suất diễn), MOD-14 (thông báo), MOD-20 (timeline) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-055, AC-PAY-056, AC-PAY-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PAY-025 — Xuất báo cáo tài chính CSV/Excel

| Mục | Nội dung |
|---|---|
| Tên chức năng | Xuất báo cáo tài chính (CSV/XLSX) |
| Mô tả | Job nền xuất: giao dịch (payments/refunds), sổ cái (entries + postings), đối soát (run + items), doanh thu theo sự kiện, bảng kê settlement, danh sách refund của batch. PAY sở hữu nội dung và quyền của báo cáo tài chính; khung báo cáo MOD-11 (`report_definitions/report_runs/report_exports`) có thể gọi PAY để render cùng dữ liệu. |
| Mục đích | Accountant đối chiếu ngoài hệ thống; Organizer lưu chứng từ doanh thu. |
| Actor | Accountant; Organizer (chỉ doanh thu & settlement của tổ chức mình) |
| Điều kiện trước | Có quyền đọc dữ liệu tương ứng trong scope. |
| Điều kiện sau | `finance_exports` `READY` với file và link tải ký (hết hạn 15 phút); audit; event module-internal `payment.export.ready` → MOD-14 thông báo. |
| Input | `reportType` (`TRANSACTIONS`/`LEDGER`/`RECONCILIATION`/`EVENT_REVENUE`/`SETTLEMENT`/`REFUND_BATCH`), `format` (`CSV`/`XLSX`), bộ lọc (`organizationId`, `eventId`, `from`, `to`, `runId`, `settlementId`, `batchId`). |
| Output | `exportId`, `status`, `rowCount`, `downloadUrl` (khi `READY`), `expiresAt`. |
| Business Rules | BR-PAY-051, BR-PAY-028 |
| Main Flow | 1. Chọn loại báo cáo + bộ lọc (SCR-PAY-025) → 2. API-PAY-059 tạo export `QUEUED` → 3. Job đếm dòng, sinh file theo chunk, che PII theo role → 4. `READY`, WS `finance_export.status_changed` → 5. Tải qua API-PAY-060. |
| Alternative Flow | A1. Link hết hạn → gọi lại API-PAY-060 sinh link mới trong 7 ngày lưu file. |
| Exception Flow | E1. > 100.000 dòng → 422 `PAY_EXPORT_TOO_LARGE` (gợi ý chia khoảng thời gian). E2. File đã xóa sau 7 ngày → 410 `PAY_EXPORT_EXPIRED`. E3. Organizer chọn `LEDGER`/`RECONCILIATION` → 403 `PAY_FORBIDDEN`. |
| Validation | `format` ∈ enum; `from ≤ to`, ≤ 366 ngày. |
| Permissions | PERM-PAY-034 `finance_export.create` (+ quyền đọc dữ liệu nguồn) |
| Màn hình liên quan | SCR-PAY-025, nút "Xuất" ở SCR-PAY-009/011/022/024 |
| API dự kiến | API-PAY-059, API-PAY-060 |
| Dependencies | MOD-11 (khung báo cáo — tùy chọn), MOD-14 (job, lưu file, thông báo) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-PAY-058, AC-PAY-059 |
| Implementation Status | ⬜ Not Started (Planned) |

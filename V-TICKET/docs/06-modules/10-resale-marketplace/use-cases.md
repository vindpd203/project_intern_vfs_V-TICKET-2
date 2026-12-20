# Use Cases — MOD-10 Resale Marketplace (RSL)

## 1. Danh mục

| UC | Tên | Actor chính | FEAT |
|---|---|---|---|
| UC-RSL-001 | Đăng bán vé | Customer (seller) | FEAT-RSL-001, 004 |
| UC-RSL-002 | Tìm và xem vé bán lại | Guest, Customer | FEAT-RSL-002 |
| UC-RSL-003 | Cấu hình resale & trần giá | Organizer, Super Admin | FEAT-RSL-003 |
| UC-RSL-004 | Mua vé bán lại | Customer (buyer), System | FEAT-RSL-005, 006, 007, 008, 009 |
| UC-RSL-005 | Hủy listing / hủy giao dịch | Customer | FEAT-RSL-010, 004 |
| UC-RSL-006 | Hết hạn listing tại cutoff | System | FEAT-RSL-010, 004 |
| UC-RSL-007 | Giải quyết tranh chấp | Customer, Admin, Accountant | FEAT-RSL-011 |
| UC-RSL-008 | Phục hồi saga bị kẹt | System, Operator | FEAT-RSL-012 |
| UC-RSL-009 | Giải ngân cho người bán | System, Accountant | FEAT-RSL-005 |
| UC-RSL-010 | Xử lý hủy/hoãn suất diễn với resale | System | FEAT-RSL-010 |
| UC-RSL-011 | Kiểm tra điều kiện và áp chính sách chuyển nhượng | Customer, Organizer, System (MOD-09) | FEAT-RSL-013, 015 |
| UC-RSL-012 | Phát hiện đầu cơ và tạm ngừng giao dịch | System, Admin | FEAT-RSL-016, 017 |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer, Staff/Operator (MOD-09), Admin, Accountant | FEAT-RSL-011 |

```mermaid
flowchart LR
    CU["Customer"] --> UC1["UC-RSL-001 Đăng bán"]
    CU --> UC4["UC-RSL-004 Mua vé"]
    CU --> UC5["UC-RSL-005 Hủy"]
    CU --> UC7["UC-RSL-007 Tranh chấp"]
    GU["Guest"] --> UC2["UC-RSL-002 Tìm kiếm"]
    CU --> UC2
    OR["Organizer"] --> UC3["UC-RSL-003 Cấu hình"]
    SA["Super Admin"] --> UC3
    AD["Admin"] --> UC7
    AC["Accountant"] --> UC7
    AC --> UC9["UC-RSL-009 Giải ngân"]
    OP["Operator"] --> UC8["UC-RSL-008 Phục hồi saga"]
    SYS["System"] --> UC6["UC-RSL-006 Cutoff"]
    SYS --> UC10["UC-RSL-010 Hủy/hoãn suất diễn"]
    CU --> UC11["UC-RSL-011 Điều kiện chuyển nhượng"]
    OR --> UC11
    SYS --> UC12["UC-RSL-012 Đầu cơ và tạm ngừng"]
    AD --> UC12
    CU --> UC13["UC-RSL-013 Khiếu nại thành tranh chấp"]
    AD --> UC13
    AC --> UC13
```

---

## UC-RSL-001 — Đăng bán vé

| Mục | Nội dung |
|---|---|
| Actors | Customer (seller); System; TKT |
| Trigger | Seller bấm "Bán lại" trên vé trong "Vé của tôi" |
| Preconditions | Đăng nhập; vé `ISSUED` thuộc seller; `resale.enabled=true`; trước cutoff; < 20 listing hoạt động |
| Postconditions | Listing `ACTIVE`; vé `LOCKED`; `resale.listing.created` |
| Main flow | 1. Hệ thống hiển thị trần giá, phí, payout ước tính (dry-run). 2. Seller nhập giá, xác nhận điều khoản. 3. Hệ thống kiểm tra BR-RSL-001..007, 027, 032. 4. Tạo listing + khóa vé trong một transaction. 5. Hiển thị listing trong "Đang bán" |
| Alternative | A1 Seller sửa giá khi `ACTIVE` (≤ trần hiện hành). A2 Gửi trùng request → trả listing đã tạo |
| Exception | E1 Vé không eligible/đã listed/sau cutoff/vượt trần → thông báo lỗi tương ứng, không tạo gì |
| BR | BR-RSL-001, 002, 003, 004, 006, 007, 027, 031, 032 |
| Permissions | PERM-RSL-001, PERM-RSL-003 |
| Requirements | FR-RSL-001, FR-RSL-004 |
| AC | AC-RSL-001, 002, 003, 004, 007, 008, 031 |

## UC-RSL-002 — Tìm và xem vé bán lại

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Mở trang suất diễn, chọn tab "Vé bán lại" |
| Preconditions | Sự kiện bật resale |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. Hệ thống trả listing `ACTIVE` theo bộ lọc. 2. Hiển thị danh sách + ghế đánh dấu trên sơ đồ. 3. Người dùng mở chi tiết listing |
| Alternative | A1 Guest bấm "Mua" → chuyển đăng nhập, quay lại listing |
| Exception | E1 Suất diễn không tồn tại → 404. E2 Listing vừa `RESERVED` → nút "Mua" bị vô hiệu |
| BR | BR-RSL-033, BR-RSL-027 |
| Permissions | PERM-RSL-004 |
| Requirements | FR-RSL-002 |
| AC | AC-RSL-005, AC-RSL-032 |

## UC-RSL-003 — Cấu hình resale & trần giá

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Super Admin |
| Trigger | Organizer mở cấu hình resale của sự kiện; Super Admin mở cấu hình nền tảng |
| Preconditions | Organizer có scope tổ chức của sự kiện |
| Postconditions | Policy cập nhật, audit, `resale.policy.updated` |
| Main flow | 1. Xem policy hiện hành + trần nền tảng. 2. Sửa `enabled`, ratio, cutoff. 3. Hệ thống kiểm tra BR-RSL-005. 4. Lưu qua MOD-02. 5. Ghi audit |
| Alternative | A1 Tắt resale → hủy listing `ACTIVE`. A2 Super Admin hạ trần nền tảng → ratio hiệu lực = min(event, platform) cho listing mới |
| Exception | E1 Ratio vượt trần → 422. E2 Sự kiện khác tổ chức → 404 |
| BR | BR-RSL-003, 004, 005, 027, 030 |
| Permissions | PERM-RSL-007, PERM-RSL-008, PERM-RSL-020 |
| Requirements | FR-RSL-003 |
| AC | AC-RSL-006, AC-RSL-007, AC-RSL-031 |

## UC-RSL-004 — Mua vé bán lại

| Mục | Nội dung |
|---|---|
| Actors | Customer (buyer); System; PAY; TKT |
| Trigger | Buyer bấm "Mua" trên listing |
| Preconditions | Đăng nhập; listing `ACTIVE`; buyer ≠ seller; dưới giới hạn mua |
| Postconditions | Giao dịch `TRANSFERRED`; listing `SOLD`; buyer có vé mới `ISSUED`; vé cũ `VOIDED`; escrow giữ P |
| Main flow | 1. Reserve listing (TTL 300 s). 2. Buyer thanh toán (ví/thẻ mô phỏng). 3. PAY báo `SUCCEEDED` → capture escrow. 4. TKT hoán đổi vé (void + issue + ownership). 5. Listing `SOLD`, thông báo hai bên |
| Alternative | A1 Thanh toán thất bại còn TTL → giao dịch `FAILED`, listing `ACTIVE`, buyer thử lại bằng giao dịch mới. A2 Buyer hủy trước khi trả → UC-RSL-005 |
| Exception | E1 Listing đã bị người khác reserve → 409. E2 Hết TTL → `EXPIRED`. E3 Thanh toán đến muộn → hoàn tự động. E4 SWAP thất bại vĩnh viễn → bù trừ (hoàn escrow) |
| BR | BR-RSL-008..018, 026, 031 |
| Permissions | PERM-RSL-009, PERM-RSL-010 |
| Requirements | FR-RSL-005, FR-RSL-006, FR-RSL-007, FR-RSL-008, FR-RSL-009 |
| AC | AC-RSL-009..016, AC-RSL-030 |

```mermaid
sequenceDiagram
    actor B as Buyer
    participant RSL as RSL
    participant PAY as PAY
    participant TKT as TKT
    B->>RSL: POST purchase (Idempotency-Key)
    RSL->>RSL: UPDATE listing ACTIVE to RESERVED
    RSL-->>B: transactionId, reservationExpiresAt
    B->>RSL: POST payment
    RSL->>PAY: createPayment(RESALE_TRANSACTION)
    PAY-->>RSL: payment.payment.succeeded
    RSL->>PAY: post capture to RESALE_ESCROW
    RSL->>TKT: reissueForResale(old, buyer, tx)
    TKT-->>RSL: newTicketId
    RSL->>RSL: tx TRANSFERRED, listing SOLD, outbox resale.listing.sold
    RSL-->>B: vé mới trong Vé của tôi
```

## UC-RSL-005 — Hủy listing / hủy giao dịch

| Mục | Nội dung |
|---|---|
| Actors | Customer (seller hoặc buyer) |
| Trigger | Seller bấm "Ngừng bán"; buyer bấm "Hủy" ở trang thanh toán |
| Preconditions | Listing `ACTIVE` (seller); giao dịch `PAYMENT_PENDING` (buyer) |
| Postconditions | Listing `CANCELLED` + vé `ISSUED`; hoặc giao dịch `CANCELLED` + listing `ACTIVE` |
| Main flow | 1. Xác nhận hủy. 2. UPDATE có điều kiện. 3. Mở khóa vé / hủy payment `PENDING`. 4. Outbox event |
| Alternative | Không |
| Exception | E1 Listing `RESERVED` → seller không hủy được. E2 Giao dịch đã `ESCROWED` → chỉ qua tranh chấp |
| BR | BR-RSL-007, BR-RSL-016 |
| Permissions | PERM-RSL-002, PERM-RSL-011 |
| Requirements | FR-RSL-010, FR-RSL-004 |
| AC | AC-RSL-018, AC-RSL-019 |

## UC-RSL-006 — Hết hạn listing tại cutoff

| Mục | Nội dung |
|---|---|
| Actors | System (job OPS) |
| Trigger | Job mỗi phút: listing `ACTIVE` có `expires_at ≤ now` |
| Preconditions | Listing `ACTIVE` |
| Postconditions | Listing `EXPIRED`; vé `ISSUED`; outbox `resale.listing.expired` (event nội bộ module) |
| Main flow | 1. Lấy lô ≤ 500 listing (`FOR UPDATE SKIP LOCKED`). 2. Cập nhật + mở khóa vé. 3. Thông báo người bán |
| Alternative | A1 Listing `RESERVED` tại cutoff → chờ TTL; thanh toán thất bại → `EXPIRED` thay vì `ACTIVE` |
| Exception | E1 TKT lỗi khi mở khóa → retry lô sau, listing giữ nguyên `ACTIVE` nhưng bị ẩn khỏi tìm kiếm vì `expires_at` đã qua |
| BR | BR-RSL-003, BR-RSL-009 |
| Permissions | Không (system) |
| Requirements | FR-RSL-010 |
| AC | AC-RSL-004, AC-RSL-008, AC-RSL-012 |

## UC-RSL-007 — Giải quyết tranh chấp

| Mục | Nội dung |
|---|---|
| Actors | Customer (bên mở); Admin (xử lý); Accountant (duyệt) |
| Trigger | Bên mua/bán mở tranh chấp |
| Preconditions | Là một bên; trước `payout_release_at`; chưa có tranh chấp mở |
| Postconditions | Tranh chấp `RESOLVED`/`REJECTED`/`WITHDRAWN`; tiền xử lý theo kết quả; `payout_hold=false` |
| Main flow | 1. Customer mở, đính kèm bằng chứng. 2. Admin nhận (SoD). 3. Admin xem lịch sử giao dịch, log check-in (TKT), event log (TTM). 4. Quyết định. 5. ≥ ngưỡng → Accountant duyệt. 6. PAY thực hiện hoàn/giải ngân. 7. Thông báo hai bên |
| Alternative | A1 Accountant từ chối → Admin quyết định lại. A2 Bên mở rút |
| Exception | E1 Quá hạn/trùng → 409. E2 SoD → 403. E3 Hoàn vượt → 422 |
| BR | BR-RSL-020, 021, 022, 023, 030 |
| Permissions | PERM-RSL-014, 015, 016, 017 |
| Requirements | FR-RSL-011 |
| AC | AC-RSL-021, 022, 023, 024 |

## UC-RSL-008 — Phục hồi saga bị kẹt

| Mục | Nội dung |
|---|---|
| Actors | System; Operator |
| Trigger | Worker khởi động lại; job resume; cảnh báo `stuck` |
| Preconditions | Giao dịch chưa kết thúc |
| Postconditions | Giao dịch kết thúc hợp lệ hoặc `stuck` có ghi chú |
| Main flow | 1. Job resume chạy lại bước theo `saga_step` (idempotent). 2. Hết retry → `stuck`. 3. Operator xem chi tiết (bước, lỗi cuối, event log). 4. Chọn `RETRY_STEP`/`COMPENSATE`/`MARK_REVIEWED` có lý do |
| Alternative | A1 Lỗi tự hết trước khi Operator thao tác → giao dịch tự hoàn tất, cảnh báo tự đóng |
| Exception | E1 `COMPENSATE` sau SWAP → 409 |
| BR | BR-RSL-016, 017, 031, 034, 030 |
| Permissions | PERM-RSL-018, PERM-RSL-019 |
| Requirements | FR-RSL-012 |
| AC | AC-RSL-025, 026, 027 |

## UC-RSL-009 — Giải ngân cho người bán

| Mục | Nội dung |
|---|---|
| Actors | System; Accountant (theo dõi) |
| Trigger | Job giải ngân mỗi 5 phút |
| Preconditions | Giao dịch `TRANSFERRED`, `payout_release_at ≤ now`, `payout_hold=false` |
| Postconditions | Giao dịch `SETTLED`; ví người bán + payout; doanh thu phí + F; escrow của giao dịch = 0 |
| Main flow | 1. Lấy lô giao dịch. 2. Tính F, payout (BR-RSL-013). 3. PAY post entry (key `rsl:{txId}:settle`). 4. Cập nhật `SETTLED`. 5. Accountant xem báo cáo escrow |
| Alternative | A1 Có hoàn một phần trước đó → tính trên P_net |
| Exception | E1 PAY lỗi → retry/stuck (UC-RSL-008) |
| BR | BR-RSL-012, 013, 017, 019 |
| Permissions | PERM-RSL-013 (Accountant xem) |
| Requirements | FR-RSL-005 |
| AC | AC-RSL-013, AC-RSL-017 |

## UC-RSL-010 — Xử lý hủy/hoãn suất diễn với resale

| Mục | Nội dung |
|---|---|
| Actors | System |
| Trigger | `catalog.performance.cancelled`, `catalog.event.cancelled`, `catalog.event.postponed`, `identity.user.locked` |
| Preconditions | Có listing/giao dịch liên quan |
| Postconditions | Listing `CANCELLED`; giao dịch chưa giải ngân được hoàn (hủy) hoặc giữ payout (khóa tài khoản) |
| Main flow | 1. Handler idempotent (lưu `event_id` đã xử lý). 2. Hủy listing theo lô. 3. Với hủy suất diễn: yêu cầu PAY hoàn escrow cho người mua (key `rsl:{txId}:cancel-refund`). 4. Thông báo |
| Alternative | A1 Hoãn: chỉ hủy listing `ACTIVE`, chặn tạo mới. A2 Khóa tài khoản người bán: `payout_hold=true` |
| Exception | E1 Lỗi giữa lô → lô sau tiếp tục từ listing chưa xử lý |
| BR | BR-RSL-024, 025, 035 |
| Permissions | Không (system) |
| Requirements | FR-RSL-010 |
| AC | AC-RSL-020, AC-RSL-033 |

## UC-RSL-011 — Kiểm tra điều kiện và áp chính sách chuyển nhượng

| Mục | Nội dung |
|---|---|
| Actors | Customer (chủ vé); Organizer (cấu hình); System — MOD-09 TKT khi chuyển nhượng/tặng (WF17, WF18) |
| Trigger | Customer mở "Bán lại"/"Chuyển nhượng"/"Tặng" trên vé; MOD-09 nhận yêu cầu chuyển nhượng/tặng; Organizer lưu chính sách |
| Preconditions | Vé thuộc người gọi; chính sách sự kiện đọc được |
| Postconditions | Kết quả `eligible` + lý do (không đổi dữ liệu); hoặc phiên bản chính sách mới (Organizer) |
| Main flow | 1. Organizer cấu hình khối chuyển nhượng (FEAT-RSL-015). 2. Customer mở thao tác trên vé → UI gọi API-RSL-026 với `action` tương ứng. 3. RSL đánh giá BR-RSL-036..039, 042 và trả mọi lý do. 4. Nếu đạt, Customer tiếp tục: bán lại → UC-RSL-001; chuyển nhượng/tặng → MOD-09. 5. Tại thời điểm thực hiện, RSL (bán lại) hoặc MOD-09 (chuyển/tặng) gọi lại `TransferPolicyService.evaluate` — kết quả lần này là quyết định |
| Alternative | A1 Chính sách đổi giữa bước 3 và 5 → bước 5 dùng chính sách mới (EC-RSL-017). A2 `transfer.max_count=0` → mọi `action` trả `TRANSFER_DISABLED` |
| Exception | E1 Chính sách không đọc được → 503 `RSL_POLICY_UNAVAILABLE`, MOD-09 từ chối chuyển (EC-RSL-023). E2 Vé không thuộc người gọi → 404 |
| BR | BR-RSL-036, 037, 038, 039, 040, 042 |
| Permissions | PERM-RSL-021, PERM-RSL-007, PERM-RSL-008 |
| Requirements | FR-RSL-013, FR-RSL-015 |
| AC | AC-RSL-034, 035, 036, 037, 038 |

```mermaid
sequenceDiagram
    actor C as Customer
    participant T as TKT
    participant R as RSL TransferPolicyService
    participant E as EVT event_policies
    C->>R: GET eligibility (action=GIFT)
    R->>E: đọc chính sách hiệu lực
    R-->>C: eligible + reasons
    C->>T: tặng vé cho người nhận
    T->>R: evaluate(ticketId, GIFT, actor)
    R-->>T: eligible=true
    T->>T: lock TRANSFER, chờ người nhận chấp nhận
```

## UC-RSL-012 — Phát hiện đầu cơ và tạm ngừng giao dịch

| Mục | Nội dung |
|---|---|
| Actors | System (job quét, handler event AIM/FAE); Admin |
| Trigger | Job `resale.speculation.scan` 15 phút; `ml.anomaly.detected`; `access.risk.flagged`; Admin tạo hồ sơ thủ công |
| Preconditions | Người dùng có hoạt động bán lại trong cửa sổ; Admin không xung đột lợi ích |
| Postconditions | Hồ sơ `OPEN`/`SUSPENDED`/`CLEARED`/`CONFIRMED`; listing/giao dịch/hạn chế cập nhật theo BR-RSL-042, 043 |
| Main flow | 1. Hệ thống tính điểm (BR-RSL-041) và mở hồ sơ, thông báo Admin. 2. Admin xem tín hiệu và bằng chứng (SCR-RSL-014). 3. Admin chọn Tạm ngừng → listing bị hủy, giao dịch trước SWAP bị giữ, payout giữ, tài khoản bị hạn chế. 4. Admin điều tra (có thể xem log giao dịch qua MOD-20). 5. Admin Gỡ (CLEAR) → saga tiếp tục; hoặc Xác nhận (CONFIRM) → người mua chưa nhận vé được hoàn 100% |
| Alternative | A1 Tạm ngừng tự động khi bật. A2 Đến cutoff mà giao dịch còn bị giữ → tự bù trừ (BR-RSL-044). A3 Admin gỡ ngay ở `OPEN` khi tín hiệu là báo động giả |
| Exception | E1 SoD → 403. E2 Hồ sơ đã kết thúc → 409. E3 Giao dịch đang SWAP → chỉ giữ payout (EC-RSL-018) |
| BR | BR-RSL-016, 041, 042, 043, 044, 030 |
| Permissions | PERM-RSL-022, PERM-RSL-023 |
| Requirements | FR-RSL-016, FR-RSL-017 |
| AC | AC-RSL-041, 042, 043, 044, 049 |

## UC-RSL-013 — Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt

| Mục | Nội dung |
|---|---|
| Actors | Customer; Staff/Operator xử lý yêu cầu hỗ trợ (MOD-09); Admin; Accountant (engine phê duyệt MOD-01) |
| Trigger | Customer gửi khiếu nại chuyển nhượng ở Customer Support MOD-09 |
| Preconditions | Giao dịch bán lại của khách trong cửa sổ tranh chấp (BR-RSL-020), không bị giữ xét duyệt |
| Postconditions | Tranh chấp kết thúc; yêu cầu hỗ trợ nhận kết quả; tiền xử lý theo outcome |
| Main flow | 1. Nhân viên hỗ trợ phân loại "khiếu nại chuyển nhượng", xác định cần quyết định tiền. 2. Gọi `ResaleDisputeService.openFromSupportCase` → tranh chấp `OPEN`, `payout_hold=true`. 3. Admin nhận và quyết định (UC-RSL-007). 4. Hoàn ≥ ngưỡng → RSL tạo approval request ở MOD-01, tranh chấp `PENDING_APPROVAL`. 5. Accountant duyệt ở hộp phê duyệt chung → `identity.approval.approved` → RSL `RESOLVED`, hoàn tiền qua PAY. 6. RSL báo kết quả về yêu cầu hỗ trợ (`SupportCaseService.linkResolution`) |
| Alternative | A1 `identity.approval.rejected` → tranh chấp `UNDER_REVIEW`, Admin quyết định lại. A2 Khiếu nại ngoài cửa sổ → không tạo tranh chấp; yêu cầu hỗ trợ xử lý theo luồng truy vết/bồi hoàn WF29 (MOD-20) |
| Exception | E1 Đã có tranh chấp mở → 409 `RSL_DISPUTE_ALREADY_OPEN`, yêu cầu hỗ trợ được gắn vào tranh chấp hiện có. E2 Giao dịch đang bị giữ xét duyệt → 409 `RSL_TRANSACTION_UNDER_REVIEW` |
| BR | BR-RSL-020, 021, 022, 023, 045, 046 |
| Permissions | PERM-RSL-014, 016, 017 |
| Requirements | FR-RSL-011 |
| AC | AC-RSL-045, 046 |

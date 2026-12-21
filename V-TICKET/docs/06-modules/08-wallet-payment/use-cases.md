# Use Cases — MOD-08 Wallet & Payment (PAY)

> 27 use case (UC-PAY-001..014 vòng 1; UC-PAY-015..027 bổ sung theo đặc tả v2). Requirement tham chiếu dạng `FR-PAY-NNN` (cùng số với FEAT). Sequence chi tiết ở [workflows.md](workflows.md).

## Sơ đồ tổng quan

```mermaid
flowchart LR
    CU["Customer"] --> UC1["UC-PAY-001 Nạp ví"]
    CU --> UC2["UC-PAY-002 Thanh toán"]
    CU --> UC4["UC-PAY-004 Yêu cầu hoàn"]
    CU --> UC12["UC-PAY-012 Lịch sử"]
    SYS["Hệ thống / Provider giả lập"] --> UC3["UC-PAY-003 Thanh toán muộn"]
    SYS --> UC7["UC-PAY-007 Hoàn hàng loạt"]
    SYS --> UC8["UC-PAY-008 Escrow và settlement"]
    SYS --> UC13["UC-PAY-013 Phục hồi treo"]
    OP["Operator / Admin / Organizer"] --> UC5["UC-PAY-005 Hoàn thủ công"]
    AC["Accountant"] --> UC6["UC-PAY-006 Duyệt hoàn"]
    AC --> UC10["UC-PAY-010 Đối soát"]
    AC --> UC11["UC-PAY-011 Đảo bút toán"]
    TKT["MOD-09"] --> UC9["UC-PAY-009 Phí chuyển nhượng"]
    SA["Super Admin"] --> UC14["UC-PAY-014 Cấu hình phí"]
```

## UC-PAY-001 — Nạp tiền vào ví giả lập

| Mục | Nội dung |
|---|---|
| Actors | Customer; `SimulatedProvider` |
| Trigger | Khách bấm "Nạp tiền" ở SCR-PAY-001 |
| Preconditions | Đăng nhập; `payment.simulated_topup_enabled=true` |
| Postconditions | Số dư tăng; entry `TOPUP`; hoặc không đổi nếu thất bại |
| Main Flow | 1. Nhập số tiền, chọn kịch bản (demo) → 2. Hệ thống kiểm tra hạn mức → 3. Provider xác nhận → 4. Ghi entry, cập nhật số dư → 5. Hiển thị số dư mới |
| Alternative | A1. Retry cùng key → kết quả cũ. A2. Provider `PROCESSING` → chờ callback |
| Exception | E1. Vượt hạn mức. E2. Provider từ chối. E3. Timeout → UC-PAY-013 |
| Business Rules | BR-PAY-001, BR-PAY-006, BR-PAY-011, BR-PAY-029 |
| Permissions | PERM-PAY-002 |
| Requirements | FR-PAY-001 |
| AC | AC-PAY-001, AC-PAY-002 |

## UC-PAY-002 — Thanh toán đơn hàng

| Mục | Nội dung |
|---|---|
| Actors | Customer; MOD-04; `SimulatedProvider` |
| Trigger | Khách bấm "Thanh toán" ở SCR-PAY-002 |
| Preconditions | Đơn `PENDING_PAYMENT` của khách; hold `ACTIVE` còn ≥ 15 s (Proposed, ADR-017); chưa có payment `PENDING/SUCCEEDED` |
| Postconditions | Payment `SUCCEEDED` + entry vào escrow + event → đơn `PAID` (MOD-04) → vé (MOD-09); hoặc payment `FAILED` |
| Main Flow | 1. Chọn phương thức → 2. PAY lấy số tiền từ MOD-04 → 3. MOD-04 chuyển hold `PAYMENT_PENDING` → 4. Tạo payment + attempt → 5. Ví: trừ tiền ngay; thẻ giả lập: chờ callback → 6. Ghi entry + outbox → 7. UI nhận WS `payment.status_changed` |
| Alternative | A1. Attempt lỗi, còn TTL → thử lại (≤ 3). A2. Callback trong grace 120 s → vẫn `PAID` |
| Exception | E1. Hold < 15 s bị chặn từ checkout MOD-04 (API-BKG-029), PAY không phát mã riêng. E2. Đơn/hold hết hạn → `PAY_ORDER_NOT_PAYABLE`. E3. Không đủ số dư. E4. Đã có payment đang xử lý. E5. Thành công muộn → UC-PAY-003 |
| Business Rules | BR-PAY-003, 005, 006, 007, 008, 009, 012, 030, 035 |
| Permissions | PERM-PAY-003, PERM-PAY-004 |
| Requirements | FR-PAY-002, FR-PAY-003 |
| AC | AC-PAY-003, AC-PAY-004, AC-PAY-005, AC-PAY-006, AC-PAY-007 |

## UC-PAY-003 — Xử lý thanh toán thành công muộn

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (PAY, MOD-04), Customer (nhận thông báo) |
| Trigger | Provider báo `SUCCEEDED` sau khi đơn `EXPIRED/CANCELLED` (callback hoặc `getStatus`) |
| Preconditions | Payment `PENDING` với `providerRef` |
| Postconditions | Payment `SUCCEEDED`; refund `LATE_PAYMENT` `SUCCEEDED`; khách được thông báo; ghế **không** được bán cho khách này |
| Main Flow | 1. Ghi payment `SUCCEEDED` + entry vào escrow → 2. MOD-04 thấy đơn không thể `PAID` → ghi outbox, sau commit giao command `RefundLatePayment` cho PAY → 3. Refund tự duyệt, hoàn theo phương thức gốc → 4. Thông báo |
| Alternative | A1. MOD-04 không phản hồi → đối soát phát hiện `ORPHAN_PAYMENT` sau 15 phút → tự tạo refund |
| Exception | E1. Refund lỗi → retry (BR-PAY-025) |
| Business Rules | BR-PAY-010, BR-PAY-003, BR-PAY-020 |
| Permissions | Hệ thống |
| Requirements | FR-PAY-013 |
| AC | AC-PAY-030 |

## UC-PAY-004 — Khách yêu cầu hoàn tiền

| Mục | Nội dung |
|---|---|
| Actors | Customer; Accountant (nếu cần duyệt) |
| Trigger | Khách bấm "Yêu cầu hoàn tiền" ở SCR-PAY-004 |
| Preconditions | Đơn `PAID/PARTIALLY_REFUNDED`; trong refund window; vé chưa check-in; chưa có yêu cầu mở |
| Postconditions | Refund `APPROVED` (≤ ngưỡng) hoặc `PENDING_APPROVAL`; khi `APPROVED` yêu cầu thu hồi theo WF16 |
| Main Flow | 1. Chọn đơn (toàn bộ hoặc vé) → 2. Hệ thống tính số tiền hoàn (trừ phí không hoàn) và hiển thị → 3. Xác nhận → 4. Tạo refund → 5. Tự duyệt nếu ≤ ngưỡng → 6. Chỉ chi khi có xác nhận TKT từng item theo WF16 → `SUCCEEDED` |
| Alternative | A1. > ngưỡng → chờ UC-PAY-006 |
| Exception | E1. Ngoài window. E2. Vé đã check-in. E3. Đã hoàn |
| Business Rules | BR-PAY-004, 014, 015, 017, 020, 031 |
| Permissions | PERM-PAY-008, PERM-PAY-011 |
| Requirements | FR-PAY-005, FR-PAY-006 |
| AC | AC-PAY-010, AC-PAY-011 |

## UC-PAY-005 — Tạo hoàn tiền thủ công (toàn phần / một phần)

| Mục | Nội dung |
|---|---|
| Actors | Operator, Admin (tranh chấp), Organizer (sự kiện tổ chức mình), Accountant; MOD-12 (hệ thống) |
| Trigger | Support case, tranh chấp, sự cố |
| Preconditions | Quyền PERM-PAY-009 trong scope; đơn có payment `SUCCEEDED` |
| Postconditions | Refund `PENDING_APPROVAL` (thủ công) hoặc `APPROVED` (nguồn `RECOVERY` từ plan đã duyệt) |
| Main Flow | 1. Mở đơn ở SCR-PAY-005 → 2. Chọn toàn phần / item / goodwill → 3. Nhập lý do + ghi chú → 4. Tạo refund |
| Alternative | A1. MOD-12 gọi với `RECOVERY` → `REQUESTED → APPROVED` |
| Exception | E1. Vượt số đã trả. E2. Item không thuộc đơn/đã hoàn |
| Business Rules | BR-PAY-004, 015, 016, 018, 020, 031 |
| Permissions | PERM-PAY-009 |
| Requirements | FR-PAY-005, FR-PAY-006 |
| AC | AC-PAY-013, AC-PAY-014 |

## UC-PAY-006 — Duyệt / từ chối hoàn tiền

| Mục | Nội dung |
|---|---|
| Actors | Accountant |
| Trigger | Refund `PENDING_APPROVAL` trong hàng đợi SCR-PAY-005 |
| Preconditions | Accountant trong scope; không phải người tạo |
| Postconditions | `APPROVED` (entry Nợ escrow / Có 2040, event `payment.refund.approved`) hoặc `REJECTED` |
| Main Flow | 1. Mở SCR-PAY-006 → 2. Xem đơn, lịch sử, số đã hoàn, trạng thái vé → 3. Duyệt → 4. Hệ thống kiểm tra lại INV-005 và trạng thái vé trong transaction |
| Alternative | A1. Từ chối kèm lý do → thông báo người yêu cầu |
| Exception | E1. Tự duyệt → `PAY_SOD_VIOLATION`. E2. Vé đã check-in trong lúc chờ → `PAY_TICKET_ALREADY_USED` |
| Business Rules | BR-PAY-004, 016, 031 |
| Permissions | PERM-PAY-010 |
| Requirements | FR-PAY-005 |
| AC | AC-PAY-011, AC-PAY-012, AC-PAY-062, AC-PAY-063 |
| Mở rộng (đặc tả v2) | Quyết định duyệt/từ chối được thực hiện trong **engine phê duyệt MOD-01** (`approval_requests`, `subject_type=REFUND`); SCR-PAY-006 hiển thị trạng thái approval và liên kết tới hộp duyệt chung. PAY áp dụng kết quả khi nhận `identity.approval.approved`/`rejected`, kiểm tra lại SOD-01, INV-005, trạng thái vé (BR-PAY-044) |

## UC-PAY-007 — Hoàn tiền hàng loạt khi hủy suất diễn

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống, Accountant, Operator |
| Trigger | `catalog.performance.cancelled` / `catalog.event.cancelled`; hoặc Operator tạo thủ công; hoặc MOD-12 |
| Preconditions | Không có batch đang hoạt động cùng nguồn |
| Postconditions | Batch `COMPLETED` / `COMPLETED_WITH_ERRORS`; mọi đơn đủ điều kiện có refund |
| Main Flow | 1. Tạo batch, snapshot số đơn/tổng tiền → 2. Accountant duyệt → 3. Job chạy chunk 200 → 4. Tiến độ qua WS `refund_batch.progress` → 5. Hoàn tất, báo cáo |
| Alternative | A1. Pause/Resume. A2. Đơn đã hoàn lẻ → skipped |
| Exception | E1. Crash → resume từ checkpoint. E2. Refund lỗi quá lượt → `COMPLETED_WITH_ERRORS`, Operator retry |
| Business Rules | BR-PAY-004, 016, 020, 022, 023, 025 |
| Permissions | PERM-PAY-013, PERM-PAY-014, PERM-PAY-015 |
| Requirements | FR-PAY-007 |
| AC | AC-PAY-015, AC-PAY-016, AC-PAY-017, AC-PAY-065 |
| Mở rộng (đặc tả v2) | Trigger bổ sung `catalog.event.refund_processing_started`; duyệt batch qua engine phê duyệt MOD-01 (`subject_type=REFUND_BATCH`); khi xong, `payment.refund_batch.completed` cho MOD-02 đóng `REFUND_PROCESSING → ARCHIVED`. Luồng WF24 (WF-GEN-024) |

## UC-PAY-008 — Giữ và giải phóng tiền escrow

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống, Accountant, Operator, Organizer (xem) |
| Trigger | Payment thành công (giữ); job settlement (giải phóng); incident (freeze) |
| Preconditions | Suất diễn tồn tại |
| Postconditions | Escrow `ACTIVE/FROZEN/CLOSED` đúng; entry `SETTLEMENT` khi đủ điều kiện |
| Main Flow | 1. Tiền vào escrow suất diễn → 2. Suất diễn `COMPLETED` + 72 h, không refund mở → 3. Settlement chia net/phí → 4. Escrow `CLOSED` |
| Alternative | A1. Operator freeze khi incident; Accountant unfreeze sau khi xử lý |
| Exception | E1. Escrow FROZEN → bỏ qua settlement |
| Business Rules | BR-PAY-012, 013, 033 |
| Permissions | PERM-PAY-016, PERM-PAY-017 |
| Requirements | FR-PAY-003, FR-PAY-004 |
| AC | AC-PAY-007, AC-PAY-008, AC-PAY-009 |

## UC-PAY-009 — Thu / hoàn phí chuyển nhượng

| Mục | Nội dung |
|---|---|
| Actors | MOD-09 (gọi), Customer (người chuyển) |
| Trigger | Khách xác nhận chuyển vé ở màn hình của MOD-09 |
| Preconditions | MOD-09 đã kiểm tra điều kiện chuyển |
| Postconditions | Phí giữ khi yêu cầu; ghi `TRANSFER_FEE_REVENUE` khi người nhận chấp nhận; nhả nếu không thành (D6) |
| Main Flow | 1. MOD-09 gọi `holdTransferFee(transferId)` → 2. Giữ phí trên ví → 3. Người nhận chấp nhận, MOD-09 chuyển vé và gọi `captureTransferFee` |
| Alternative | A1. Miễn phí → `WAIVED` |
| Exception | E1. Thiếu số dư → không chuyển. E2. Từ chối/hết hạn/lỗi trước khi chốt → `releaseTransferFee`; lỗi sau khi chốt → `refundTransferFee` |
| Business Rules | BR-PAY-005, BR-PAY-021 |
| Permissions | Gọi nội bộ (gốc: PERM-TKT-006 của MOD-09) |
| Requirements | FR-PAY-009 |
| AC | AC-PAY-020, AC-PAY-021 |

## UC-PAY-010 — Chạy đối soát

| Mục | Nội dung |
|---|---|
| Actors | Accountant, Operator, hệ thống (02:00 hằng ngày) |
| Trigger | Lịch hoặc bấm "Chạy đối soát" ở SCR-PAY-010 |
| Preconditions | Không có run trùng phạm vi |
| Postconditions | Run `COMPLETED`, danh sách item chênh lệch |
| Main Flow | 1. Chọn phạm vi + loại check → 2. Hệ thống chạy 4 nhóm check → 3. Ghi item theo loại/mức → 4. Event `payment.reconciliation.discrepancy_found` khi có CRITICAL |
| Alternative | A1. `ORPHAN_PAYMENT` → tự tạo refund `LATE_PAYMENT`. A2. `BALANCE_DRIFT` → đề xuất rebuild cache |
| Exception | E1. Run trùng → 409. E2. Run lỗi → `FAILED`, chạy lại |
| Business Rules | BR-PAY-010, BR-PAY-026 |
| Permissions | PERM-PAY-021, PERM-PAY-022 |
| Requirements | FR-PAY-011 |
| AC | AC-PAY-024, AC-PAY-026 |

## UC-PAY-011 — Xử lý chênh lệch bằng bút toán đảo

| Mục | Nội dung |
|---|---|
| Actors | Accountant A (đề xuất), Accountant B (duyệt) |
| Trigger | Item `OPEN` loại `AMOUNT_MISMATCH`/`MISSING_LEDGER_ENTRY` |
| Preconditions | Item trong scope |
| Postconditions | Entry `REVERSAL` (và entry đúng nếu cần) được ghi; item `RESOLVED` |
| Main Flow | 1. A chọn hành động + lý do → item `PROPOSED` → 2. B xem diff → duyệt → 3. Hệ thống ghi entry đảo qua `LedgerService` → 4. Item `RESOLVED` |
| Alternative | A1. B từ chối → item về `OPEN` |
| Exception | E1. A tự duyệt → `PAY_SOD_VIOLATION` |
| Business Rules | BR-PAY-002, BR-PAY-026, BR-PAY-032 |
| Permissions | PERM-PAY-023, PERM-PAY-024 |
| Requirements | FR-PAY-010, FR-PAY-011 |
| AC | AC-PAY-023, AC-PAY-025 |

## UC-PAY-012 — Xem lịch sử giao dịch

| Mục | Nội dung |
|---|---|
| Actors | Customer, Organizer, Accountant, Operator, Admin |
| Trigger | Mở SCR-PAY-003 / SCR-PAY-013 / SCR-PAY-005 |
| Preconditions | Có quyền đọc trong scope |
| Postconditions | Không đổi dữ liệu |
| Main Flow | 1. Chọn bộ lọc → 2. API áp scope + che PII → 3. Hiển thị trang cursor |
| Alternative | A1. Xem chi tiết một giao dịch kèm entry |
| Exception | E1. Ngoài scope → 404 (không lộ tồn tại) |
| Business Rules | BR-PAY-028 |
| Permissions | PERM-PAY-001, 004, 005, 006, 011, 012 |
| Requirements | FR-PAY-012 |
| AC | AC-PAY-027, AC-PAY-028 |

## UC-PAY-013 — Phục hồi payment / refund treo

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (job 60 s), Operator |
| Trigger | Payment `PENDING` quá timeout + 5 phút; refund `FAILED` đến lịch retry; Operator bấm "Phục hồi" ở SCR-PAY-015 |
| Preconditions | Bản ghi chưa bị worker khác khóa |
| Postconditions | Trạng thái kết thúc hoặc lịch retry mới |
| Main Flow | 1. Khóa `SKIP LOCKED` → 2. `getStatus` → 3. Áp kết quả như callback → 4. Ghi audit |
| Alternative | A1. Vẫn `PROCESSING` → backoff |
| Exception | E1. > 24 h không có kết quả → item đối soát + alert. E2. Refund hết lượt → `FAILED` |
| Business Rules | BR-PAY-010, 024, 025 |
| Permissions | PERM-PAY-007 |
| Requirements | FR-PAY-013 |
| AC | AC-PAY-029, AC-PAY-031 |

## UC-PAY-014 — Cấu hình phí nền tảng

| Mục | Nội dung |
|---|---|
| Actors | Super Admin |
| Trigger | Thay đổi hợp đồng phí |
| Preconditions | `effectiveFrom` ≥ now + 1 giờ |
| Postconditions | Phiên bản policy mới; đơn cũ giữ snapshot |
| Main Flow | 1. Mở SCR-PAY-014 → 2. Nhập rate/min/max, phạm vi (nền tảng/tổ chức) → 3. Xem trước ví dụ phí → 4. Lưu (audit) |
| Alternative | A1. Hủy phiên bản chưa hiệu lực |
| Exception | E1. Hồi tố → 422. E2. Ngoài biên → 422 |
| Business Rules | BR-PAY-019 |
| Permissions | PERM-PAY-019, PERM-PAY-018 |
| Requirements | FR-PAY-008 |
| AC | AC-PAY-018, AC-PAY-019 |

## Use case bổ sung theo đặc tả v2

```mermaid
flowchart LR
    CU["Customer"] --> U15["UC-PAY-015 Ví và số dư"]
    CU --> U17["UC-PAY-017 Thanh toán có voucher"]
    CU --> U18["UC-PAY-018 Yêu cầu thanh toán"]
    CU --> U20["UC-PAY-020 Biên nhận"]
    CU --> U21["UC-PAY-021 Điều kiện hoàn và phí hủy"]
    CU --> U22["UC-PAY-022 Theo dõi hoàn tiền"]
    SYS["Hệ thống"] --> U19["UC-PAY-019 Đã trả chưa có vé"]
    AC["Accountant"] --> U16["UC-PAY-016 Khóa mở khóa ví"]
    AC --> U23["UC-PAY-023 Tái dựng số dư"]
    AC --> U24["UC-PAY-024 Thanh quyết toán"]
    AC --> U25["UC-PAY-025 Doanh thu và xuất báo cáo"]
    AC --> U26["UC-PAY-026 Giao dịch thiếu hoặc trùng"]
    TTM["MOD-20 / MOD-12"] --> U27["UC-PAY-027 Bút toán bù trừ"]
    ORG["Organizer"] --> U21
    ORG --> U25
```

## UC-PAY-015 — Xem ví, số dư khả dụng và đang giữ

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở SCR-PAY-001 hoặc bấm "Tạo ví" |
| Preconditions | Đăng nhập |
| Postconditions | Ví tồn tại (`ACTIVE`); hiển thị khả dụng, đang giữ, tổng và các khoản giữ |
| Main Flow | 1. Hệ thống tải ví (tạo nếu chưa có) → 2. Hiển thị khả dụng (2010), đang giữ (2011), tổng → 3. Khách mở danh sách khoản giữ (mục đích, đơn liên quan, hạn) |
| Alternative | A1. Khoản giữ hết hạn trong lúc xem → WS `wallet.balance_changed` cập nhật |
| Exception | E1. Ví `LOCKED` → hiển thị banner khóa, ẩn nút nạp |
| Business Rules | BR-PAY-005, BR-PAY-037, BR-PAY-038 |
| Permissions | PERM-PAY-001 |
| Requirements | FR-PAY-014 |
| AC | AC-PAY-032, AC-PAY-033, AC-PAY-034 |

## UC-PAY-016 — Khóa / mở khóa ví

| Mục | Nội dung |
|---|---|
| Actors | Accountant, Admin; hệ thống (`identity.user.locked`) |
| Trigger | Nghi gian lận, khiếu nại thanh toán (support case MOD-09), user bị khóa ở MOD-01 |
| Preconditions | Quyền PERM-PAY-026; ví tồn tại |
| Postconditions | Ví `LOCKED`/`ACTIVE`; audit; khách được thông báo qua MOD-14 |
| Main Flow | 1. Tra cứu ví theo email/userId (SCR-PAY-016) → 2. Xem số dư, khoản giữ, giao dịch gần nhất (PII che) → 3. Khóa kèm lý do → 4. Hệ thống chặn nạp/chi/giữ mới |
| Alternative | A1. Mở khóa ví `MANUAL` kèm ghi chú. A2. Hệ thống tự khóa/mở theo trạng thái user ở MOD-01 |
| Exception | E1. Mở ví khóa do `IDENTITY` → 409 `PAY_WALLET_LOCK_SOURCE_IDENTITY` |
| Business Rules | BR-PAY-038 |
| Permissions | PERM-PAY-025, PERM-PAY-026 |
| Requirements | FR-PAY-015 |
| AC | AC-PAY-035, AC-PAY-036 |

## UC-PAY-017 — Thanh toán đơn có voucher

| Mục | Nội dung |
|---|---|
| Actors | Customer; MOD-07 (voucher), MOD-04 (đơn) |
| Trigger | Khách đến bước thanh toán với đơn đã áp voucher |
| Preconditions | Đơn `PENDING_PAYMENT` có `discount_amount` snapshot |
| Postconditions | Payment `SUCCEEDED` đúng tổng sau giảm; MOD-07 chốt lượt voucher khi `booking.order.paid` |
| Main Flow | 1. SCR-PAY-002 hiển thị giá gốc, giảm giá, phí, tổng → 2. Khách chọn ví/sandbox → 3. Thanh toán như UC-PAY-002 |
| Alternative | A1. Tổng 0 ₫ → nút "Xác nhận nhận vé" → MOD-04 xác nhận đơn 0 đồng (API-BKG-029), không payment, không bút toán (D7) |
| Exception | E1. Phương thức không hợp với tổng → 422 `PAY_PAYMENT_METHOD_NOT_ALLOWED`. E2. Đơn hết hạn → MOD-07 nhả lượt voucher |
| Business Rules | BR-PAY-040, BR-PAY-041, BR-PAY-007 |
| Permissions | PERM-PAY-003 |
| Requirements | FR-PAY-016 |
| AC | AC-PAY-037, AC-PAY-038 |

## UC-PAY-018 — Tạo, xác nhận và theo dõi yêu cầu thanh toán

| Mục | Nội dung |
|---|---|
| Actors | Customer; MOD-04; `SimulatedProvider`; job hết hạn |
| Trigger | Khách vào bước thanh toán (tạo yêu cầu) và bấm "Xác nhận" |
| Preconditions | Như UC-PAY-002 |
| Postconditions | Payment `SUCCEEDED` (đã xác nhận) hoặc `CANCELLED` (hủy/hết hạn) và tiền giữ được nhả; ghế theo MOD-04 |
| Main Flow | 1. Tạo yêu cầu `confirm=false` → ghế `PAYMENT_PENDING`, (ví) giữ tiền → 2. Hiển thị hạn yêu cầu → 3. Khách xác nhận → 4. Capture/chờ callback → 5. SCR-PAY-017 hiển thị kết quả |
| Alternative | A1. Khách hủy yêu cầu → nhả tiền, ghế `HELD`. A2. Khách bấm "Kiểm tra lại" → `refresh=true` |
| Exception | E1. Xác nhận sau hạn → 409 `PAY_PAYMENT_REQUEST_EXPIRED`. E2. Hết hạn không xác nhận → job hủy, nhả tiền, MOD-04 xử lý ghế |
| Business Rules | BR-PAY-039, BR-PAY-037, BR-PAY-053 |
| Permissions | PERM-PAY-003, PERM-PAY-004 |
| Requirements | FR-PAY-017 |
| AC | AC-PAY-039, AC-PAY-040, AC-PAY-041, AC-PAY-042 |

## UC-PAY-019 — Xử lý thanh toán thành công nhưng chưa có vé

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (orphan detector); MOD-09, MOD-12, MOD-20; Operator/Accountant |
| Trigger | Đơn `PAID` quá `payment.orphan_detect_minutes` thiếu vé |
| Preconditions | Payment `SUCCEEDED`, `orphan_status=NONE` |
| Postconditions | `RESOLVED_TICKETED` hoặc `RESOLVED_COMPENSATED`; khách được thông báo |
| Main Flow | 1. Phát hiện → `DETECTED`, `payment.payment.orphaned` → 2. MOD-09 phát hành lại → 3. Đủ vé → `RESOLVED_TICKETED` |
| Alternative | A1. Quá `payment.orphan_resolution_minutes` → refund `TICKET_NOT_ISSUED` tự duyệt. A2. Operator chọn `REFUND`/`RETRY_ISSUANCE` ở SCR-PAY-015 |
| Exception | E1. Vé commit trước chặn refund thiếu vé. Nếu APPROVED commit trước, TKT không cho commit phát vé. |
| Business Rules | BR-PAY-036, BR-PAY-004 |
| Permissions | PERM-PAY-035 (thủ công) |
| Requirements | FR-PAY-018 |
| AC | AC-PAY-043, AC-PAY-044 |

## UC-PAY-020 — Xem và tải biên nhận

| Mục | Nội dung |
|---|---|
| Actors | Customer; Accountant, Organizer (scope) |
| Trigger | Mở link biên nhận trong email, lịch sử giao dịch hoặc chi tiết refund |
| Preconditions | Giao dịch `SUCCEEDED` |
| Postconditions | Không đổi dữ liệu |
| Main Flow | 1. Mở SCR-PAY-018 → 2. Xem chi tiết biên nhận → 3. Tải PDF |
| Alternative | A1. Biên nhận có biên nhận điều chỉnh → hiển thị liên kết hai chiều |
| Exception | E1. Ngoài scope → 404. E2. Giao dịch chưa thành công → 409 `PAY_RECEIPT_NOT_AVAILABLE` |
| Business Rules | BR-PAY-042 |
| Permissions | PERM-PAY-004, PERM-PAY-011, PERM-PAY-005, PERM-PAY-006 |
| Requirements | FR-PAY-019 |
| AC | AC-PAY-045, AC-PAY-046 |

## UC-PAY-021 — Kiểm tra điều kiện hoàn và phí hủy

| Mục | Nội dung |
|---|---|
| Actors | Customer; Organizer (cấu hình bậc phí) |
| Trigger | Khách mở SCR-PAY-004; Organizer mở SCR-PAY-026 |
| Preconditions | Đơn `PAID`/`PARTIALLY_REFUNDED`; policy phí hủy hiệu lực |
| Postconditions | Báo giá theo vé (không ghi); hoặc phiên bản policy phí hủy mới |
| Main Flow | 1. Hệ thống tính điều kiện từng vé + phí hủy theo bậc → 2. Khách chọn vé hợp lệ → 3. Gửi yêu cầu (UC-PAY-004) với snapshot phí |
| Alternative | A1. Organizer lưu bậc phí mới hiệu lực sau ≥ 1 giờ |
| Exception | E1. Bậc vượt trần → 422 `PAY_CANCELLATION_FEE_POLICY_INVALID`. E2. Không vé nào hợp lệ → form khóa, hiển thị lý do |
| Business Rules | BR-PAY-043, BR-PAY-017, BR-PAY-031 |
| Permissions | PERM-PAY-008, PERM-PAY-027 |
| Requirements | FR-PAY-020 |
| AC | AC-PAY-047, AC-PAY-048, AC-PAY-049 |

## UC-PAY-022 — Theo dõi tiến độ hoàn tiền

| Mục | Nội dung |
|---|---|
| Actors | Customer; Accountant, Operator, Organizer |
| Trigger | Mở chi tiết refund (SCR-PAY-019) hoặc dashboard (SCR-PAY-020) |
| Preconditions | Refund trong scope |
| Postconditions | Không đổi dữ liệu |
| Main Flow | 1. Hiển thị timeline + trạng thái phê duyệt → 2. WS cập nhật khi đổi trạng thái |
| Alternative | A1. Dashboard lọc theo tổ chức/sự kiện/khoảng thời gian, drill-down sang SCR-PAY-006 |
| Exception | E1. Ngoài scope → 404 |
| Business Rules | BR-PAY-044, BR-PAY-025 |
| Permissions | PERM-PAY-011, PERM-PAY-012 |
| Requirements | FR-PAY-021 |
| AC | AC-PAY-050, AC-PAY-051 |

## UC-PAY-023 — Tái dựng số dư

| Mục | Nội dung |
|---|---|
| Actors | Accountant (platform) |
| Trigger | Item đối soát `BALANCE_DRIFT` hoặc kiểm tra định kỳ |
| Preconditions | Không có run chồng phạm vi |
| Postconditions | Báo cáo drift (`DRY_RUN`) hoặc cache = Σ posting (`APPLY`); audit |
| Main Flow | 1. Chọn phạm vi, chạy `DRY_RUN` → 2. Xem drift → 3. Chạy `APPLY` với lý do |
| Alternative | A1. Xem số dư as-of một thời điểm trên SCR-PAY-009 |
| Exception | E1. Run trùng → 409. E2. Số dư tính lại âm ở tài khoản không cho âm → không ghi, item `CRITICAL` |
| Business Rules | BR-PAY-046 |
| Permissions | PERM-PAY-028, PERM-PAY-020 |
| Requirements | FR-PAY-022 |
| AC | AC-PAY-052, AC-PAY-053 |

## UC-PAY-024 — Lập và duyệt thanh quyết toán với BTC

| Mục | Nội dung |
|---|---|
| Actors | Accountant A (lập, ghi chi trả), Accountant B (duyệt trong engine MOD-01), Organizer (xem) |
| Trigger | Sự kiện kết thúc, mọi escrow đã `CLOSED` |
| Preconditions | BR-PAY-050 thỏa |
| Postconditions | Settlement `COMPLETED`, entry `PAYOUT`, `payment.settlement.completed` |
| Main Flow | 1. A lập bảng kê → `DRAFT` → 2. A gửi duyệt → `PENDING_APPROVAL` + approval request → 3. B duyệt → `APPROVED` → 4. A ghi chi trả mô phỏng → `COMPLETED` |
| Alternative | A1. B từ chối → `REJECTED`. A2. Số liệu đổi trước chi trả → `VOIDED`, lập lại |
| Exception | E1. Chưa đủ điều kiện → 409 `PAY_SETTLEMENT_NOT_READY`. E2. A tự duyệt → không được áp dụng (SoD) |
| Business Rules | BR-PAY-050, BR-PAY-044, BR-PAY-027 |
| Permissions | PERM-PAY-030, PERM-PAY-031, PERM-PAY-032, PERM-PAY-033 |
| Requirements | FR-PAY-024 |
| AC | AC-PAY-055, AC-PAY-056, AC-PAY-057 |

## UC-PAY-025 — Xem doanh thu theo sự kiện và xuất báo cáo

| Mục | Nội dung |
|---|---|
| Actors | Accountant, Organizer, Analyst (tổng hợp) |
| Trigger | Mở SCR-PAY-022 / tab doanh thu SCR-PAY-013; bấm "Xuất" |
| Preconditions | Quyền PERM-PAY-029 / PERM-PAY-034 trong scope |
| Postconditions | Báo cáo hiển thị; file export `READY` |
| Main Flow | 1. Chọn sự kiện → 2. Xem doanh thu theo suất diễn + kiểm tra khớp sổ cái → 3. Xuất CSV/XLSX → 4. Nhận thông báo, tải file |
| Alternative | A1. Xem as-of thời điểm quá khứ |
| Exception | E1. > 100.000 dòng → 422 `PAY_EXPORT_TOO_LARGE`. E2. Link hết hạn → tạo link mới |
| Business Rules | BR-PAY-051, BR-PAY-052 |
| Permissions | PERM-PAY-029, PERM-PAY-034 |
| Requirements | FR-PAY-023, FR-PAY-025 |
| AC | AC-PAY-054, AC-PAY-058, AC-PAY-059 |

## UC-PAY-026 — Xử lý giao dịch thiếu / ghi nhận trùng

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (đối soát cuối ngày), Accountant A/B |
| Trigger | Item `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER`, `DUPLICATE_RECORDING` |
| Preconditions | Run `DAILY_CLOSE`/theo yêu cầu đã `COMPLETED` |
| Postconditions | Item `RESOLVED`/`ACCEPTED_AS_IS`; payment được phục hồi, khoản thu trùng được hoàn, hoặc entry trùng được đảo |
| Main Flow | 1. Hệ thống tự xử lý: `MISSING_IN_SYSTEM` → `RECOVER_PAYMENT`; khoản thu provider trùng → refund `DUPLICATE_CHARGE` → 2. Loại còn lại: A đề xuất (`REVERSAL`), B duyệt → 3. Item đóng |
| Alternative | A1. `MISSING_IN_PROVIDER` → điều tra (MOD-20 timeline), chỉ `ACCEPT` hoặc `REVERSAL` có duyệt |
| Exception | E1. A tự duyệt → 403 `PAY_SOD_VIOLATION` |
| Business Rules | BR-PAY-049, BR-PAY-026, BR-PAY-032 |
| Permissions | PERM-PAY-021..024 |
| Requirements | FR-PAY-011 |
| AC | AC-PAY-069, AC-PAY-070, AC-PAY-071 |

## UC-PAY-027 — Ghi bút toán bù trừ đã duyệt

| Mục | Nội dung |
|---|---|
| Actors | MOD-20 TTM (Phase 5) hoặc MOD-12 RCV gọi `CompensationService.post`; người duyệt trong engine MOD-01 |
| Trigger | Đề xuất bù trừ (`ttm.compensation.proposed` của MOD-20 hoặc phương án bồi hoàn của MOD-12) đã được duyệt |
| Preconditions | `approval_request` `APPROVED`, người đề xuất ≠ người duyệt (SOD-06) |
| Postconditions | Entry `COMPENSATION` cân bằng, tham chiếu entry/nguồn gốc; entry gốc không đổi |
| Main Flow | 1. Module gọi với `compensationId`, `approvalRequestId`, postings → 2. PAY xác minh approval + SoD → 3. `LedgerService.post` → 4. Trả `journalEntryId` |
| Alternative | A1. Gọi lại cùng `compensationId` → trả entry cũ (idempotent) |
| Exception | E1. Chưa duyệt → `PAY_COMPENSATION_NOT_APPROVED`. E2. Không cân bằng → `PAY_LEDGER_UNBALANCED` |
| Business Rules | BR-PAY-047, BR-PAY-001, BR-PAY-002 |
| Permissions | Gọi nội bộ (quyền gốc thuộc MOD-20/MOD-12 + approval MOD-01) |
| Requirements | FR-PAY-010 |
| AC | AC-PAY-067, AC-PAY-068 |

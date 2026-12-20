# User Stories — MOD-10 Resale Marketplace (RSL)

> Epic: **EP-RSL — Bán lại vé chính thức**. Priority theo module: Phase 4. DoD chung: code + unit/integration test cho BR liên quan pass, API tuân thủ [api-specification.md](api-specification.md), audit cho hành động nhạy cảm, tài liệu đồng bộ — xem [definition-of-done.md](../../17-planning/definition-of-done.md).

| US | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|
| US-RSL-001 | FEAT-RSL-001, 004 | Phase 4 — lõi | MOD-09 lock API | AC-RSL-001, 002, 003, 004, 031 |
| US-RSL-002 | FEAT-RSL-001 | Phase 4 — lõi | US-RSL-001 | AC-RSL-007 |
| US-RSL-003 | FEAT-RSL-002 | Phase 4 — lõi | MOD-03 tọa độ ghế | AC-RSL-005, 032 |
| US-RSL-004 | FEAT-RSL-003 | Phase 4 — lõi | MOD-02 `event_policies` | AC-RSL-006, 007, 031 |
| US-RSL-005 | FEAT-RSL-003 | Phase 4 — lõi | OD-RSL-5 | AC-RSL-006 |
| US-RSL-006 | FEAT-RSL-004 | Phase 4 — lõi | MOD-09, MOD-12 | AC-RSL-008, 029 |
| US-RSL-007 | FEAT-RSL-005 | Phase 4 — lõi | MOD-08 ledger | AC-RSL-013 |
| US-RSL-008 | FEAT-RSL-005 | Phase 4 — lõi | US-RSL-007 | AC-RSL-017 |
| US-RSL-009 | FEAT-RSL-006 | Phase 4 — lõi | MOD-08 payment (OD-RSL-6) | AC-RSL-009, 010, 011, 012, 014, 030 |
| US-RSL-010 | FEAT-RSL-007, 009 | Phase 4 — lõi | MOD-09 reissue | AC-RSL-015 |
| US-RSL-011 | FEAT-RSL-008 | Phase 4 — lõi | MOD-09 check-in | AC-RSL-016 |
| US-RSL-012 | FEAT-RSL-010 | Phase 4 — lõi | US-RSL-001 | AC-RSL-018 |
| US-RSL-013 | FEAT-RSL-010 | Phase 4 — lõi | MOD-02, MOD-01 events | AC-RSL-019, 020, 033 |
| US-RSL-014 | FEAT-RSL-011 | Phase 4 — mở rộng | US-RSL-010 | AC-RSL-021 |
| US-RSL-015 | FEAT-RSL-011 | Phase 4 — mở rộng | US-RSL-014 | AC-RSL-022, 023, 024 |
| US-RSL-016 | FEAT-RSL-012 | Phase 4 — lõi | MOD-14 jobs/alerts | AC-RSL-025, 026, 027 |
| US-RSL-017 | FEAT-RSL-005 | Phase 4 — lõi | US-RSL-007 | AC-RSL-013, 017 |
| US-RSL-018 | FEAT-RSL-013 | Phase 4 — lõi | MOD-09 `transfer_count`, MOD-02 policy | AC-RSL-034 |
| US-RSL-019 | FEAT-RSL-014 | Phase 4 — lõi | US-RSL-009 | AC-RSL-039 |
| US-RSL-020 | FEAT-RSL-002 | Phase 4 — lõi | US-RSL-003 | AC-RSL-040 |
| US-RSL-021 | FEAT-RSL-015 | Phase 4 — lõi | MOD-02 `event_policies` kind mới | AC-RSL-035, 036, 037, 038 |
| US-RSL-022 | FEAT-RSL-016 | Phase 4 — mở rộng | MOD-11, MOD-16 events | AC-RSL-041 |
| US-RSL-023 | FEAT-RSL-017 | Phase 4 — mở rộng | US-RSL-022 | AC-RSL-042, 043, 044, 049 |
| US-RSL-024 | FEAT-RSL-011 | Phase 4 — mở rộng | MOD-09 Customer Support, MOD-01 engine phê duyệt | AC-RSL-045, 046 |
| US-RSL-025 | FEAT-RSL-018 | Phase 4 — mở rộng | MOD-11 khung báo cáo | AC-RSL-048 |

---

### US-RSL-001 — Đăng bán vé không dùng được
- **As a** Customer, **I want** to list my unused ticket at a price within the cap, **so that** I can recover my money safely.
- Diễn giải: khách đăng bán vé của mình qua nền tảng, biết trước payout sau phí.
- Given vé `ISSUED` của tôi, trước cutoff, giá ≤ trần · When tôi xác nhận đăng bán · Then listing `ACTIVE` và vé hiển thị "đang bán lại".

### US-RSL-002 — Sửa giá và theo dõi listing
- **As a** seller, **I want** to edit the price and see the status of my listings, **so that** I can sell faster.
- Diễn giải: người bán chỉnh giá khi listing còn `ACTIVE`, giá mới vẫn phải ≤ trần hiện hành.
- Given listing `ACTIVE` · When tôi sửa giá ≤ trần · Then giá cập nhật, `version` tăng.

### US-RSL-003 — Tìm vé bán lại
- **As a** buyer (Guest/Customer), **I want** to search resale tickets by section and price, **so that** I can still attend a sold-out show.
- Diễn giải: tìm vé bán lại theo khu, giá; thấy vị trí trên sơ đồ ghế; không thấy danh tính người bán.
- Given suất diễn có listing · When tôi lọc theo khu A, giá ≤ 2.000.000 · Then chỉ thấy listing `ACTIVE` thỏa điều kiện.

### US-RSL-004 — BTC đặt trần giá
- **As an** Organizer, **I want** to enable resale and set a price ratio cap, **so that** scalpers cannot inflate prices for my event.
- Diễn giải: BTC bật/tắt resale, đặt ratio ≤ trần nền tảng, cutoff.
- Given trần nền tảng 1.20 · When tôi đặt 1.05 · Then listing mới bị giới hạn ở 1.05 × mệnh giá.

### US-RSL-005 — Super Admin đặt trần nền tảng
- **As a** Super Admin, **I want** to set the platform maximum ratio, **so that** no organizer can allow excessive markups.
- Diễn giải: giới hạn trên áp dụng cho mọi sự kiện.
- Given trần nền tảng 1.20 · When tôi hạ xuống 1.10 · Then ratio hiệu lực cho listing mới = min(event, 1.10), có audit.

### US-RSL-006 — Vé bị khóa khi đang bán
- **As a** seller, **I want** my ticket to be locked while listed, **so that** it cannot be used or sold twice by mistake.
- Diễn giải: vé `LOCKED` khi niêm yết; nếu có sự cố, quy trình phục hồi được ưu tiên.
- Given listing `ACTIVE` · When tôi cố đăng bán lần hai hoặc quét vé tại cổng · Then bị từ chối.

### US-RSL-007 — Tiền được giữ trung gian
- **As a** buyer, **I want** my payment held in escrow until the show is over, **so that** I am protected if something goes wrong.
- Diễn giải: tiền vào tài khoản escrow, không vào người bán ngay.
- Given thanh toán thành công · When kiểm tra sổ cái · Then có entry Nợ clearing / Có escrow bằng giá vé.

### US-RSL-008 — Người bán nhận tiền
- **As a** seller, **I want** to receive the payout minus the fee after the show, **so that** I know exactly what I earn.
- Diễn giải: giải ngân sau giờ kết thúc + 48 giờ nếu không có tranh chấp.
- Given giao dịch `TRANSFERRED`, đã qua thời điểm giải ngân · When job chạy · Then ví tôi nhận P − F.

### US-RSL-009 — Mua và thanh toán
- **As a** Customer, **I want** to reserve a listing and pay within 5 minutes, **so that** nobody else can buy it meanwhile.
- Diễn giải: giữ listing có thời hạn, thanh toán mô phỏng, không bị trừ tiền hai lần.
- Given listing `ACTIVE` · When tôi bấm Mua · Then listing `RESERVED` cho tôi trong 300 giây.

### US-RSL-010 — Nhận vé mới
- **As a** buyer, **I want** a brand-new ticket issued in my name, **so that** the seller cannot reuse the old QR.
- Diễn giải: hoán đổi nguyên tử, vé mới xuất hiện trong "Vé của tôi".
- Given thanh toán đã vào escrow · When hoán đổi xong · Then tôi có vé `ISSUED` mới, vé cũ `VOIDED`.

### US-RSL-011 — Staff từ chối vé cũ
- **As a** Staff, **I want** voided resale tickets to be rejected at the gate with a clear reason, **so that** I do not admit two people for one seat.
- Diễn giải: quét QR cũ ra kết quả "Vé đã được chuyển nhượng".
- Given vé cũ `VOIDED` · When tôi quét · Then kết quả `REJECTED_VOIDED`.

### US-RSL-012 — Ngừng bán
- **As a** seller, **I want** to cancel my listing while no one is buying it, **so that** I can attend the show after all.
- Diễn giải: hủy listing `ACTIVE`, vé mở khóa.
- Given listing `ACTIVE` · When tôi hủy · Then vé `ISSUED` và dùng được.

### US-RSL-013 — Hủy giao dịch và hủy tự động
- **As a** buyer, **I want** to cancel before paying, and be automatically refunded if the show is cancelled, **so that** I never lose money.
- Diễn giải: hủy trước thanh toán; hệ thống tự hoàn escrow khi hủy suất diễn; tài khoản người bán bị khóa thì payout bị giữ.
- Given giao dịch `ESCROWED` · When suất diễn bị hủy · Then tôi được hoàn toàn bộ giá đã trả.

### US-RSL-014 — Mở tranh chấp
- **As a** buyer or seller, **I want** to open a dispute before payout, **so that** a problem can be reviewed by the platform.
- Diễn giải: tranh chấp mở đóng băng giải ngân.
- Given trước thời điểm giải ngân · When tôi mở tranh chấp · Then trạng thái `OPEN`, payout bị giữ.

### US-RSL-015 — Admin xử lý, Accountant duyệt
- **As an** Admin, **I want** to resolve disputes with refunds above the threshold approved by an Accountant, **so that** decisions are fair and controlled.
- Diễn giải: tách người quyết định và người duyệt; Admin có xung đột lợi ích bị chặn.
- Given hoàn ≥ ngưỡng · When Admin quyết định · Then tranh chấp `PENDING_APPROVAL` đến khi một Accountant khác duyệt.

### US-RSL-016 — Phục hồi giao dịch kẹt
- **As an** Operator, **I want** to see stuck resale sagas and retry or compensate safely, **so that** money and tickets are never lost.
- Diễn giải: chỉ được bù trừ trước bước hoán đổi.
- Given giao dịch `stuck` ở bước SETTLE · When tôi chọn `RETRY_STEP` · Then không phát sinh bút toán trùng.

### US-RSL-017 — Kế toán theo dõi escrow
- **As an** Accountant, **I want** to see escrow balances and pending payouts, **so that** I can reconcile resale money.
- Diễn giải: số dư escrow = Σ giao dịch chưa giải ngân/chưa hoàn.
- Given các giao dịch `ESCROWED/TRANSFERRED` · When tôi mở báo cáo · Then tổng escrow khớp tổng giao dịch chưa kết thúc tiền.

### US-RSL-018 — Biết trước vé có bán/chuyển/tặng được không
- **As a** Customer, **I want** to see every reason why my ticket cannot be resold, transferred or gifted, **so that** I do not waste time filling forms that will be rejected.
- Diễn giải: một màn hình kiểm tra điều kiện dùng chung cho bán lại (MOD-10) và chuyển nhượng/tặng (MOD-09), hiển thị số lần đã đổi chủ và hạn chót.
- Given vé đã đổi chủ 2/2 lần và đã quá hạn chuyển nhượng · When tôi kiểm tra `action=TRANSFER` · Then thấy cả hai lý do `TRANSFER_LIMIT_REACHED` và `CUTOFF_PASSED`.

### US-RSL-019 — Theo dõi giao dịch và xem lịch sử
- **As a** seller or buyer, **I want** a timeline of each resale transaction and a filterable history, **so that** I know when I will be paid or where my ticket is.
- Diễn giải: người bán thấy trạng thái giữ tiền và ngày giải ngân; người mua thấy vé mới; bên kia luôn bị che danh tính.
- Given giao dịch `TRANSFERRED` của tôi với vai trò người bán · When tôi mở chi tiết · Then thấy các mốc đặt giữ, thanh toán, chuyển vé và ngày giải ngân dự kiến, không thấy mã vé mới.

### US-RSL-020 — Tìm vé bán lại trên toàn sàn
- **As a** buyer, **I want** to search resale tickets across all events by name, date and price, **so that** I can find tickets without knowing the exact show first.
- Diễn giải: trang `/resale` liệt kê sự kiện còn vé bán lại, giá thấp nhất; chọn sự kiện để vào sơ đồ ghế.
- Given 3 sự kiện có listing, 1 sự kiện đang hoãn · When tôi tìm theo từ khóa · Then chỉ thấy sự kiện đủ điều kiện, sự kiện hoãn không xuất hiện.

### US-RSL-021 — BTC giới hạn chuyển nhượng
- **As an** Organizer, **I want** to limit how many times a ticket can change hands, set a transfer deadline and forbid some ticket types, **so that** scalpers cannot cycle tickets and complimentary tickets are not sold.
- Diễn giải: một bộ chính sách áp cho bán lại, chuyển nhượng và tặng.
- Given `transfer.max_count=1`, vé đã chuyển nhượng 1 lần · When người nhận muốn bán lại hoặc tặng tiếp · Then bị từ chối với lý do `TRANSFER_LIMIT_REACHED`.

### US-RSL-022 — Admin nhận cảnh báo đầu cơ
- **As an** Admin, **I want** suspected speculators to be scored with explainable signals, **so that** I can review evidence instead of guessing.
- Diễn giải: tín hiệu nội bộ (đăng bán sát trần hàng loạt, bán ngay sau khi mua) cộng cảnh báo AI/rủi ro truy cập.
- Given người dùng có 6 listing giá ≥ 95% trần (20), 4 vé của một suất diễn đăng bán trong 24 giờ sau khi phát hành (25) và một cảnh báo `ml.anomaly.detected` (20) · When job quét chạy · Then một hồ sơ `OPEN` điểm 65 được tạo (ngưỡng 60) và tôi thấy từng tín hiệu kèm bằng chứng.

### US-RSL-023 — Tạm ngừng giao dịch bất thường
- **As an** Admin, **I want** to suspend a suspicious user's listings and hold their pending trades, **so that** speculation stops without hurting honest buyers.
- Diễn giải: tạm ngừng không đảo giao dịch đã chuyển vé; người mua chưa nhận vé được hoàn tiền nếu xác nhận đầu cơ.
- Given hồ sơ `OPEN` có 2 listing `ACTIVE` và 1 giao dịch `ESCROWED` · When tôi tạm ngừng · Then 2 listing bị hủy, giao dịch bị giữ xét duyệt, người dùng không đăng bán được đến ngày hạn chế.

### US-RSL-024 — Khiếu nại thành tranh chấp
- **As a** Customer, **I want** my resale complaint filed through support to become a dispute when money is involved, **so that** I do not have to file twice.
- Diễn giải: khiếu nại tiếp nhận ở Customer Support (MOD-09); tranh chấp RSL giữ liên kết; hoàn tiền lớn duyệt qua engine phê duyệt chung.
- Given yêu cầu hỗ trợ về giao dịch `TRANSFERRED` trong cửa sổ tranh chấp · When nhân viên hỗ trợ chuyển cấp · Then tranh chấp `OPEN` có `support_case_id`, payout của người bán bị giữ.

### US-RSL-025 — Dashboard chuyển nhượng
- **As an** Organizer, **I want** a resale and transfer dashboard for my event, **so that** I can judge whether the secondary market is healthy.
- Diễn giải: số listing, đã bán, tỷ lệ giá/mệnh giá, số lượt chuyển nhượng/tặng theo ngày/tuần/tháng, không có danh tính.
- Given sự kiện của tôi có 120 giao dịch bán lại trong tuần · When tôi mở dashboard theo tuần · Then thấy số đã bán, trung vị tỷ lệ giá và doanh thu phí của tuần.

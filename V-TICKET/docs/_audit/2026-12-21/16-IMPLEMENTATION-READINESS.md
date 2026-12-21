# 16. Khả năng triển khai từ tài liệu

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](17-IMPROVEMENT-ROADMAP.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

| Có thể…? | Kết luận | Bằng chứng và giới hạn |
| --- | --- | --- |
| Hiểu toàn bộ sản phẩm | PARTIAL | [02-PRODUCT-BUSINESS-REVIEW](02-PRODUCT-BUSINESS-REVIEW.md) · Rõ ba trụ cột, còn quyết định bồi hoàn. |
| Xác định MVP | PARTIAL | [02-PRODUCT-BUSINESS-REVIEW](02-PRODUCT-BUSINESS-REVIEW.md) · Có scope, cần chốt mốc demo so với Must. |
| Thiết kế DB | PARTIAL | [10-DATABASE-API-REVIEW](10-DATABASE-API-REVIEW.md) · Chưa ánh xạ vé đứng. |
| Dựng hợp đồng API | PARTIAL | [10-DATABASE-API-REVIEW](10-DATABASE-API-REVIEW.md) · Có danh mục, cần chốt xác minh lần hai và quota. |
| Làm frontend | PARTIAL | [11-UI-UX-REVIEW](11-UI-UX-REVIEW.md) · Có inventory, định danh URL chưa ổn định. |
| Làm backend | PARTIAL | [09-ARCHITECTURE-REVIEW](09-ARCHITECTURE-REVIEW.md) · Có khung module, đồ thị gọi còn mâu thuẫn. |
| Phân quyền | PARTIAL | [04-ROLE-PERMISSION-MATRIX](04-ROLE-PERMISSION-MATRIX.md) · Tra được scope, mẫu phê duyệt có bước không thực thi được. |
| Tối ưu chỗ | PARTIAL | [07-SEAT-OPTIMIZATION-REVIEW](07-SEAT-OPTIMIZATION-REVIEW.md) · Có baseline, công thức và lọc chưa xác định duy nhất. |
| Xử lý tranh chấp | PARTIAL | [08-CONCURRENCY-FAILURE-REVIEW](08-CONCURRENCY-FAILURE-REVIEW.md) · Có khóa, cần lịch chờ qua expiry. |
| Tích hợp thanh toán mô phỏng | PARTIAL | [05-BUSINESS-FLOW-REVIEW](05-BUSINESS-FLOW-REVIEW.md) · Có luồng chính, thiếu phân xử khi bù trừ. |
| Viết test | YES | [14-REQUIREMENTS-TRACEABILITY](14-REQUIREMENTS-TRACEABILITY.md) · Có AC và TC để bắt đầu. Ca mâu thuẫn cần chốt kết quả trước automation. |
| Xác định hoàn thành | PARTIAL | [02-PRODUCT-BUSINESS-REVIEW](02-PRODUCT-BUSINESS-REVIEW.md) · Có DoD, MS-0 chưa phản ánh baseline. |
| Dựng môi trường dev | YES | [09-ARCHITECTURE-REVIEW](09-ARCHITECTURE-REVIEW.md) · Có Compose và hướng dẫn dự án, đánh giá khả năng theo tài liệu, chưa chạy clean install. |
| Chia milestone | PARTIAL | [02-PRODUCT-BUSINESS-REVIEW](02-PRODUCT-BUSINESS-REVIEW.md) · Có phase, cần sửa tiêu chí và lịch TASK-029. |
| Estimate đáng tin | NO | [02-PRODUCT-BUSINESS-REVIEW](02-PRODUCT-BUSINESS-REVIEW.md) · Chưa có velocity đo qua sprint đại diện. |

## Ba lát cắt trên giấy

Dùng [RTM](../../04-requirements/requirements-traceability.md) và [từ điển dữ liệu](../../09-database/data-dictionary.md). Đây là dự kiến, chưa chạy end-to-end. Mỗi dòng là phạm vi truy vết của feature, không đòi gọi mọi API trong một lượt.

### A. Tạo và mở bán

Organizer đúng tổ chức tạo events, gắn performances, sơ đồ phiên bản, hạng và sales_phases. Nộp duyệt, Admin duyệt, công khai rồi mở theo giờ. Kiểm tra khách thấy đúng suất khi ON_SALE. Thử chéo tổ chức và hai đợt chồng nhau, phải từ chối và giữ bản cũ. Phải chốt mở lại SALES_CLOSED (052), đường dẫn công khai (111) và chiều kiểm tra MAP (091).

| Feature | FR | UC | Màn hình | API | AC | Test |
| --- | --- | --- | --- | --- | --- | --- |
| [FEAT-EVT-001 Tạo sự kiện](../../06-modules/02-event-management/features.md#L144) | FR-EVT-001 | UC-EVT-001 | SCR-EVT-003, 004 | [API-EVT-001, 041](../../06-modules/02-event-management/api-specification.md) | AC-EVT-001, 002 | [TC-EVT-001..004](../../06-modules/02-event-management/test-cases.md) |
| [FEAT-EVT-005 Quản lý suất diễn](../../06-modules/02-event-management/features.md#L240) | FR-EVT-005 | UC-EVT-001, 004, 017 | SCR-EVT-005 | [API-EVT-020..022, 069, 091](../../06-modules/02-event-management/api-specification.md) | AC-EVT-008, 009, 043, 064 | [TC-EVT-014..017, 092, 093, 123](../../06-modules/02-event-management/test-cases.md) |
| [FEAT-EVT-010 Quản lý các đợt mở bán](../../06-modules/02-event-management/features.md#L360) | FR-EVT-010 | UC-EVT-001, 003, 007, 010, 021, 022 | SCR-EVT-008, 014 | [API-EVT-025..027, 036..038, 076, 077](../../06-modules/02-event-management/api-specification.md) | AC-EVT-016, 017, 052, 058 | [TC-EVT-030, 033, 035, 108, 115](../../06-modules/02-event-management/test-cases.md) |
| [FEAT-EVT-011 Duyệt sự kiện](../../06-modules/02-event-management/features.md#L384) | FR-EVT-011 | UC-EVT-002 | SCR-EVT-004, 010, 011 | [API-EVT-002, 005..007](../../06-modules/02-event-management/api-specification.md) | AC-EVT-018, 019, 061 | [TC-EVT-036..039, 118](../../06-modules/02-event-management/test-cases.md) |
| [FEAT-EVT-012 Công khai sự kiện](../../06-modules/02-event-management/features.md#L408) | FR-EVT-012 | UC-EVT-003, 012, 013 | SCR-EVT-001, 002, 004 | [API-EVT-008, 014, 015](../../06-modules/02-event-management/api-specification.md) | AC-EVT-020, 021, 062 | [TC-EVT-041..043, 119](../../06-modules/02-event-management/test-cases.md) |


### B. Từ ghế đến vé

Customer chọn S1, hai phiên cùng giữ. Chỉ một seat_holds ACTIVE, một seat_hold_items, price_locks tương ứng, TTL 300 giây theo TC-BKG-001. Tạo orders và order_items, thanh toán mô phỏng một lần, đối chiếu payments và ledger_postings, phát qua outbox, chờ tickets theo item. Gửi lại cùng khóa không trừ thêm. Thử hết hạn trong khi chờ khóa (055), phí và voucher (092, 102), trộn vé đứng (101), thu muộn (054), phát chậm (161), hủy (051) và miễn phí (162). Mỗi nhánh cần oracle riêng trước khi ghép.

| Feature | FR | UC | Màn hình | API | AC | Test |
| --- | --- | --- | --- | --- | --- | --- |
| [FEAT-BKG-002 Giữ ghế](../../06-modules/04-booking-engine/features.md#L122) | FR-BKG-002 | UC-BKG-001, 014 | SCR-BKG-001 | [API-BKG-003, 006](../../06-modules/04-booking-engine/api-specification.md) | AC-BKG-003..006, 031 | [TC-BKG-001, 002 …](../../06-modules/04-booking-engine/test-cases.md) |
| [FEAT-BKG-007 Tạo đơn hàng](../../06-modules/04-booking-engine/features.md#L247) | FR-BKG-007 | UC-BKG-003, 017 | SCR-BKG-002 | [API-BKG-009](../../06-modules/04-booking-engine/api-specification.md) | AC-BKG-013, 014, 034 | [TC-BKG-022..025, 082, 101](../../06-modules/04-booking-engine/test-cases.md) |
| [FEAT-PAY-002 Thanh toán](../../06-modules/08-wallet-payment/features.md#L130) | FR-PAY-002 | UC-PAY-002, 018 | SCR-PAY-002 | [API-PAY-004..006](../../06-modules/08-wallet-payment/api-specification.md) | AC-PAY-003..006, 060 | [TC-PAY-002, 003, 017, 025, 041, 045, 046, 054, 101](../../06-modules/08-wallet-payment/test-cases.md) |
| [FEAT-TKT-001 Phát hành vé](../../06-modules/09-ticket-checkin/features.md#L107) | FR-TKT-001 | UC-TKT-001 | SCR-TKT-001, 002 | [API-TKT-001, 002](../../06-modules/09-ticket-checkin/api-specification.md) | AC-TKT-001, 002 | [TC-TKT-001, 042, 050, 056](../../06-modules/09-ticket-checkin/test-cases.md) |


### C. Xác thực và check-in

Staff có staff_assignments đúng cổng và suất dùng PERM-TKT-011 để verify. Chưa ghi nhận đã vào. PERM-TKT-012 để check-in, đọc lại tickets tại thời điểm ghi checkins. Retry cùng scanId trả lại kết quả, hai cổng với scanId khác chỉ một lần thành công. Thử vé đã thu hồi sau verify và Staff sai suất, không ghi nhận lượt vào thành công. Cần chọn mã báo trùng (053) và thời điểm mất hiệu lực khi hoàn (051).

| Feature | FR | UC | Màn hình | API | AC | Test |
| --- | --- | --- | --- | --- | --- | --- |
| [FEAT-TKT-005 Kiểm tra vé](../../06-modules/09-ticket-checkin/features.md#L207) | FR-TKT-005 | UC-TKT-004 | SCR-TKT-005 | [API-TKT-011](../../06-modules/09-ticket-checkin/api-specification.md) | AC-TKT-008, 009, 045 | [TC-TKT-004, 016..018, 035, 082](../../06-modules/09-ticket-checkin/test-cases.md) |
| [FEAT-TKT-006 Check-in](../../06-modules/09-ticket-checkin/features.md#L232) | FR-TKT-006 | UC-TKT-004 | SCR-TKT-004, 005 | [API-TKT-012, 013](../../06-modules/09-ticket-checkin/api-specification.md) | AC-TKT-010, 011 | [TC-TKT-005, 028, 030, 055](../../06-modules/09-ticket-checkin/test-cases.md) |


<a id="vt-audit-161"></a>

### VT-AUDIT-161 — Đơn PAID thiếu vé có hai đồng hồ bồi hoàn

- Severity: P1
- Category: Recovery
- Status: OPEN
- Affected Modules: PAY, RCV, TKT, BKG
- Source Files: [business-rules.md L55](../../06-modules/08-wallet-payment/business-rules.md#L55) · [business-rules.md L45](../../06-modules/12-adaptive-recovery/business-rules.md#L45) · [business-rules.md L89](../../06-modules/12-adaptive-recovery/business-rules.md#L89) · [wf15-paid-without-ticket.md L209](../../07-workflows/wf15-paid-without-ticket.md#L209)
- Evidence: BR-PAY-036 và BR-RCV-036 cùng áp dụng khi incident mở. Khác 054 vì đơn đã PAID đúng hạn.
- Current Behavior: PAY đề xuất 60 phút, RCV 30 phút.
- Expected Behavior: Ví dụ nếu PO chọn 60 phút từ paid_at, RCV báo sớm phút 30, PAY quyết định hoàn ở phút 60 trừ khi item đã có vé hoặc đã bồi hoàn.
- Root Cause: Chưa chốt owner và mốc tính chung.
- Business Impact: Khách có thể nhận thông báo trái nhau.
- Technical Impact: Hai job cạnh tranh với consumer phát vé.
- Failure Scenario: RCV yêu cầu hoàn ở phút 30, vé đến phút 31, PAY quét lại phút 60.
- Recommended Solution: Một deadline tuyệt đối, một quyết định bồi hoàn theo item, kiểm lại trước commit.
- Alternative Solution: Chuyển quyền cho RCV khi incident mở, quy định failover.
- Trade-offs: Một owner ít nhánh hơn, chuyển quyền cần timeout nếu RCV dừng.
- Estimated Effort: M
- Dependencies: 051 và PO chốt SLA
- Acceptance Criteria: Test trước, đúng và sau hạn với worker dừng, chỉ một kết cục mỗi item.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “PAY đề xuất 60 phút, RCV 30 phút.” → Sau “Ví dụ nếu PO chọn 60 phút từ paid_at, RCV báo sớm phút 30, PAY quyết định hoàn ở phút 60 trừ khi item đã có vé hoặc đã bồi hoàn.” (đề xuất).

<a id="vt-audit-162"></a>

### VT-AUDIT-162 — Đơn miễn phí còn thiếu cách kết thúc sự cố không thể phát vé

- Severity: P2
- Category: Ngoại lệ
- Status: OPEN
- Affected Modules: BKG, PRC, TKT
- Source Files: [wf15-paid-without-ticket.md L24](../../07-workflows/wf15-paid-without-ticket.md#L24) · [wf15-paid-without-ticket.md L27](../../07-workflows/wf15-paid-without-ticket.md#L27)
- Evidence: WF15 quy định giữ ghế và chuyển Operator sau ngưỡng, để mở quyền thu hồi.
- Current Behavior: Giữ để xử lý tay, chưa rõ nếu không thể cấp.
- Expected Behavior: Ví dụ chỉ sau quyết định được duyệt mới thu hồi quyền, nhả đúng ghế và khôi phục voucher đủ điều kiện một lần.
- Root Cause: Chưa xác định quyền lợi sau thất bại vĩnh viễn.
- Business Impact: Ghế có thể bị treo.
- Technical Impact: Không xác định điều kiện đóng sự cố cuối.
- Failure Scenario: Voucher 100%, vượt ba lần, suất sắp bắt đầu.
- Recommended Solution: Chốt thẩm quyền, hạn và cách xử lý voucher.
- Alternative Solution: Duy trì quyền đến hết suất, đối soát sau.
- Trade-offs: Phương án sau giữ quyền lâu nhưng giảm tồn bán.
- Estimated Effort: M
- Dependencies: PO và chính sách voucher
- Acceptance Criteria: Test có/không voucher, vé tới muộn, thao tác lặp, không sinh payment hay refund.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Giữ để xử lý tay, chưa rõ nếu không thể cấp.” → Sau “Ví dụ chỉ sau quyết định được duyệt mới thu hồi quyền, nhả đúng ghế và khôi phục voucher đủ điều kiện một lần.” (đề xuất).

# 10. Database và API

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](11-UI-UX-REVIEW.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

## Biên dữ liệu

Đọc [ERD](../../09-database/ERD.md), [dictionary §2–3](../../09-database/data-dictionary.md), [schema thực](../../../Backend/db/schema.sql) và [vòng đời](../../09-database/data-lifecycle.md). Có 187 dòng bảng module kể cả plan_approvals cũ, 5 bảng kernel tách riêng. SQL khởi tạo hiện có 7 bảng Identity, không đủ để suy ra transaction bán vé đã chạy. Đây phù hợp phạm vi code hiện tại.

| Phân biệt | Quan hệ và điều kiện cần kiểm |
|---|---|
| Layout và tồn kho | seat_map_versions PUBLISHED bất biến. Ghế hình học được ánh xạ sang performance_seats theo suất, không khóa ghế vật lý toàn sự kiện. Dùng FK ghép cho quan hệ item–suất để tránh trộn suất. |
| Giữ và mua | seat_holds có hạn, đơn gắn hold duy nhất, giỏ dùng hold. Một item mỗi vé, XOR seat/zone. Không tạo thêm bảng Booking chỉ để đặt tên. |
| Ghi tiền | Một order có nhiều lần thử nhưng tối đa một payment SUCCEEDED. Đơn 0 đồng không cần payment. Nhiều refund không vượt số thu, khóa aggregate khi cộng lũy kế. Không hard delete lịch sử tài chính, dùng bút toán đảo. |
| Vé và ghế | Ticket lưu lịch sử ownership, QR và trạng thái riêng, partial unique chỉ chứng minh tối đa một vé hợp lệ. Sau WF13 phải kiểm thiếu qua WF15. Đổi chủ không sửa bản đồ. |
| Giá và thời gian | BIGINT VND, phân bổ giảm và phí xuống item trước khi cố định. timestamptz và UTC, so sau khi khóa theo 055. Lưu version để đối soát. |
| Chuẩn hóa và lịch sử | Snapshot giá là lặp có chủ đích. DD-07 cho phép bảng append-only thiếu updated_at. Chính sách lưu và ẩn danh không đồng nghĩa soft-delete đồng loạt. Kiểm thử restore xong vẫn cân ledger, không phục hồi PII đã ẩn. |
| Truy vấn | [Transaction strategy L10–11](../../09-database/transaction-strategy.md#L10) dùng READ COMMITTED kèm điều kiện cho ghi, snapshot đọc riêng. Khóa theo thứ tự, rollback cả nhóm. Đo kế hoạch truy vấn tồn kho và sweeper trước partition. [Indexing](../../09-database/indexing-strategy.md) mới là thiết kế. |

**Trước migration** phải chốt XOR zone/seat, tiền, thứ tự refund và quyền ghi. Lựa chọn runner, partition, dọn lịch sử có thể kiểm chứng sau trên DB có dữ liệu cũ. CREATE TABLE IF NOT EXISTS không chứng minh khả năng nâng cấp.

## Hợp đồng API

[Quy ước §6, §8–9](../../10-api/api-conventions.md) có version /api/v1, danh từ và hành động, cursor mặc định 20, tối đa 100, khóa sắp xếp cuối id. Snapshot ghế dùng seq và delta riêng. Kiểm filter trái scope, cursor sai, sort trùng khóa, trang cuối và delta hết hạn. [API PAY](../../06-modules/08-wallet-payment/api-specification.md) dùng Idempotency-Key cho ghi tiền. Webhook cần xác nhận số tiền, chữ ký và idempotency riêng, không yêu cầu cookie khách. Lỗi theo problem+json. Trước khi giao FE cần mẫu request, status, body thành công và lỗi cho từng nhánh. Ví dụ PATCH /me lấy If-Match từ ETag, thiếu 428, cũ 409. Không suy diễn các field phone dự kiến là hợp lệ trong schema hiện có.

[OpenAPI](../../10-api/openapi.json) chỉ mô tả HTTP Identity, 15 cặp method/path. 774 mã thiết kế gồm 752 REST và 22 nội bộ, 28 mã ngừng dùng. Một mã có thể ghi nhiều phương thức nên không lấy 15/774 làm phần trăm implementation. [Kiểm tra hiện có](../../../../scripts/docs/check.mjs) so method/path chứ không chứng minh schema runtime. Cột PERM dưới đây chỉ trích dòng danh mục. UNKNOWN có thể là public, cookie, callback hoặc service nội bộ. Cần xem section chi tiết trước khi kết luận thiếu quyền hay payload. 5 API không có FEAT trong RTM §4 được phân tích tại [141](14-REQUIREMENTS-TRACEABILITY.md). Màn hình không phải consumer duy nhất.

<a id="vt-audit-101"></a>

### VT-AUDIT-101 — BKG nhận tiền vé đứng nhưng TKT bắt buộc có ghế

- Severity: P0
- Category: Mô hình dữ liệu
- Status: OPEN
- Affected Modules: MAP, BKG, TKT, PAY
- Source Files: [project-scope.md L13](../../01-overview/project-scope.md#L13) · [features.md L556](../../06-modules/04-booking-engine/features.md#L556) · [data-model.md L279](../../06-modules/04-booking-engine/data-model.md#L279) · [domain-events.md L131](../../10-api/domain-events.md#L131) · [README.md L73](../../06-modules/09-ticket-checkin/README.md#L73) · [data-model.md L35](../../06-modules/09-ticket-checkin/data-model.md#L35) · [features.md L120](../../06-modules/09-ticket-checkin/features.md#L120)
- Evidence: EV-021 cho phép zoneInventoryId không có performanceSeatId. TKT yêu cầu ghế và nhãn. TC-BKG-064 chỉ xét số item và kho.
- Current Behavior: Đơn khu đứng PAID nhưng không thể tạo dòng ticket theo schema đích
- Expected Behavior: Mỗi item của đơn được phép bán đều có một vé hợp lệ đúng loại
- Root Cause: Hợp đồng tồn kho mở rộng trước hợp đồng phát vé.
- Business Impact: Khách có thể trả tiền nhưng không được vào.
- Technical Impact: NOT NULL làm rollback cả transaction cấp vé của đơn hỗn hợp. Phát lại vẫn lỗi.
- Failure Scenario: Một ghế A1 và hai vé đứng tạo ba item, hai item thiếu seat ID.
- Recommended Solution: Chốt loại admission ghế hoặc khu, ràng buộc XOR theo suất và unique theo item. Cập nhật hiển thị, cổng, hoàn từng vé và consumer.
- Alternative Solution: Nếu PO duyệt lùi phạm vi, chặn loại vé này từ cấu hình và trước nhận tiền.
- Trade-offs: XOR giữ đúng Phase 2 nhưng phải sửa TKT. Tạm chặn giảm rủi ro nhưng giảm phạm vi đã hứa.
- Estimated Effort: L
- Dependencies: Quyết định PO, BKG và TKT
- Acceptance Criteria: Đơn toàn đứng, hỗn hợp và miễn phí cấp đủ vé dù nhận event hai lần. Quét riêng từng vé, hoàn một vé chỉ trả đúng một suất khu.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Đơn khu đứng PAID nhưng không thể tạo dòng ticket theo schema đích” → Sau “Mỗi item của đơn được phép bán đều có một vé hợp lệ đúng loại” (đề xuất).

<a id="vt-audit-102"></a>

### VT-AUDIT-102 — Hợp đồng số tiền item chưa có tên và phép ánh xạ duy nhất

- Severity: P1
- Category: Tài chính
- Status: OPEN
- Affected Modules: BKG, PRC, PAY
- Source Files: [data-dictionary.md L360](../../09-database/data-dictionary.md#L360) · [data-model.md L345](../../06-modules/07-dynamic-pricing/data-model.md#L345) · [data-model.md L283](../../06-modules/04-booking-engine/data-model.md#L283) · [business-rules.md L39](../../06-modules/08-wallet-payment/business-rules.md#L39)
- Evidence: BKG có final_amount gồm phí, PRC nêu paid_amount và list_price. DD-01 còn mở. BR-PAY-020 thay đổi quyền hoàn phí theo lý do.
- Current Behavior: paid_amount chưa phân biệt giá sau giảm với tổng đã gồm phí
- Expected Behavior: Một breakdown theo item và quy tắc xác định cơ sở hoàn cho từng lý do
- Root Cause: Các tên thuộc hai thế hệ schema.
- Business Impact: Hoàn thừa phí hoặc bỏ phí khi hủy sự kiện.
- Technical Impact: Mapper và đối soát có thể cộng phí hai lần.
- Failure Scenario: Vé 100, giảm 10, phí 5. Tổng 95, nếu chính sách hoàn đủ giá nhưng không hoàn phí thì cơ sở là 90.
- Recommended Solution: Dùng công thức BKG và công bố mapping tại PRC, PAY, DD-01. Test làm tròn theo đơn.
- Alternative Solution: Giữ tên từng context với adapter typed và contract test.
- Trade-offs: Tên chung dễ đọc, adapter tách context nhưng phải duy trì hai phía.
- Estimated Effort: M
- Dependencies: 092, chính sách phí
- Acceptance Criteria: Fixture trên trả 95 khi hoàn cả phí, 90 khi không hoàn phí. Tổng lũy kế không vượt thực thu.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “paid_amount chưa phân biệt giá sau giảm với tổng đã gồm phí” → Sau “Một breakdown theo item và quy tắc xác định cơ sở hoàn cho từng lý do” (đề xuất).

<a id="vt-audit-103"></a>

### VT-AUDIT-103 — Mở lại liên kết xác minh có hai kết quả

- Severity: P1
- Category: API
- Status: OPEN
- Affected Modules: ACC
- Source Files: [edge-cases.md L6](../../06-modules/01-account-identity/edge-cases.md#L6) · [test-cases.md L41](../../06-modules/01-account-identity/test-cases.md#L41) · [registration.spec.ts L38](../../../Backend/test/identity/registration.spec.ts#L38) · [registration.ts L42](../../../Backend/src/modules/identity/application/use-cases/registration.ts#L42)
- Evidence: EC-ACC-002 và TC-ACC-017 kỳ vọng 200 cho token đã dùng khi ACTIVE. Jest kiểm 400 ACC_TOKEN_INVALID.
- Current Behavior: Token dùng lại trả 200 trong TC, 400 trong adapter hiện tại
- Expected Behavior: Chốt một kết quả trên client, OpenAPI, EC, TC và Jest
- Root Cause: Đặc tả phân biệt token đã dùng và lạ, implementation tìm token còn mở.
- Business Impact: Người dùng bấm lại thấy báo lỗi dù đã kích hoạt.
- Technical Impact: Regression hiện tại có thể xanh khi TC không đạt.
- Failure Scenario: Trình duyệt gửi lại yêu cầu sau khi mất response đầu.
- Recommended Solution: Giữ token dùng một lần, chọn thông điệp không tiết lộ tài khoản, thống nhất status và đường đăng nhập.
- Alternative Solution: Cho phản hồi idempotent chỉ khi xác định chính xác token đã dùng, không cấp phiên.
- Trade-offs: 400 đơn giản, 200 thuận UX nhưng cần bằng chứng token đã tiêu thụ.
- Estimated Effort: S
- Dependencies: Chính sách Identity
- Acceptance Criteria: Test lần đầu, lần hai, token lạ, hết hạn và hai request đồng thời. Chỉ một lần kích hoạt.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Token dùng lại trả 200 trong TC, 400 trong adapter hiện tại” → Sau “Chốt một kết quả trên client, OpenAPI, EC, TC và Jest” (đề xuất).

<a id="vt-audit-104"></a>

### VT-AUDIT-104 — Gửi lại xác minh vượt ngưỡng không cùng HTTP status

- Severity: P2
- Category: API
- Status: OPEN
- Affected Modules: ACC
- Source Files: [api-specification.md L16](../../06-modules/01-account-identity/api-specification.md#L16) · [authentication.md L27](../../10-api/authentication.md#L27) · [registration.ts L32](../../../Backend/src/modules/identity/application/use-cases/registration.ts#L32) · [auth.routes.ts L30](../../../Backend/src/modules/identity/presentation/http/auth.routes.ts#L30)
- Evidence: Bảng dự kiến có 429. Use case bỏ gửi khi đủ ngưỡng, route trả 202. AC-ACC-007 chỉ yêu cầu không gửi thêm.
- Current Behavior: Không phân biệt quota riêng email và giới hạn request chung
- Expected Behavior: Nêu rõ status với từng loại hạn mức, giữ cùng thông điệp cho email không tồn tại
- Root Cause: Chồng chính sách giới hạn và chống lộ tài khoản.
- Business Impact: Khách không biết thời điểm có thể thử lại.
- Technical Impact: FE có thể chờ Retry-After không tồn tại.
- Failure Scenario: Sau 5 lần người dùng tiếp tục bấm resend.
- Recommended Solution: Tách 202 ẩn quota theo email với 429 cho giới hạn chung, chốt lần phát ban đầu có tính không.
- Alternative Solution: Thông báo thời gian chờ chung không phụ thuộc email.
- Trade-offs: Không lộ email nhưng thông báo ít cụ thể.
- Estimated Effort: S
- Dependencies: BR-ACC-005, 007, 029
- Acceptance Criteria: Kiểm lần đầu và biên 5/6, tài khoản lạ và đang chờ, số email và status đồng nhất.
- Confidence Level: Cao về bằng chứng văn bản, tác động là mô phỏng trên giấy.

**Ví dụ sửa** · Trước “Không phân biệt quota riêng email và giới hạn request chung” → Sau “Nêu rõ status với từng loại hạn mức, giữ cùng thông điệp cho email không tồn tại” (đề xuất).

## Đảo chiều API → FEAT

| Mã | Method và đích theo danh mục | PERM tại dòng | FEAT §4 |
| --- | --- | --- | --- |
| [API-ACC-001](../../06-modules/01-account-identity/api-specification.md#L14) | `POST /auth/register`  | PERM-ACC-001 | FEAT-ACC-001 |
| [API-ACC-002](../../06-modules/01-account-identity/api-specification.md#L15) | `POST /auth/verify-email`  | PERM-ACC-004 | FEAT-ACC-004 |
| [API-ACC-003](../../06-modules/01-account-identity/api-specification.md#L16) | `POST /auth/verify-email/resend`  | PERM-ACC-004 | FEAT-ACC-004 |
| [API-ACC-004](../../06-modules/01-account-identity/api-specification.md#L17) | `POST /auth/login`  | PERM-ACC-002 | FEAT-ACC-002, FEAT-ACC-023 |
| [API-ACC-005](../../06-modules/01-account-identity/api-specification.md#L18) | `POST /auth/mfa/verify`  | PERM-ACC-002 | FEAT-ACC-002, FEAT-ACC-008 |
| [API-ACC-006](../../06-modules/01-account-identity/api-specification.md#L19) | `POST /auth/refresh`  | UNKNOWN | FEAT-ACC-007 |
| [API-ACC-007](../../06-modules/01-account-identity/api-specification.md#L20) | `POST /auth/logout`  | PERM-ACC-003 | FEAT-ACC-003 |
| [API-ACC-008](../../06-modules/01-account-identity/api-specification.md#L21) | `POST /auth/password/forgot`  | PERM-ACC-005 | FEAT-ACC-005 |
| [API-ACC-009](../../06-modules/01-account-identity/api-specification.md#L22) | `POST /auth/password/reset`  | PERM-ACC-005 | FEAT-ACC-006 |
| [API-ACC-010](../../06-modules/01-account-identity/api-specification.md#L23) | `PUT /me/password`  | PERM-ACC-006 | FEAT-ACC-006 |
| [API-ACC-011](../../06-modules/01-account-identity/api-specification.md#L29) | `GET /me` Bearer | PERM-ACC-007 | FEAT-ACC-011 |
| [API-ACC-012](../../06-modules/01-account-identity/api-specification.md#L30) | `PATCH /me` Bearer | PERM-ACC-008 | FEAT-ACC-011 |
| [API-ACC-013](../../06-modules/01-account-identity/api-specification.md#L31) | `POST /me/mfa/totp`  | PERM-ACC-009 | FEAT-ACC-008 |
| [API-ACC-014](../../06-modules/01-account-identity/api-specification.md#L32) | `POST /me/mfa/totp/confirm`  | PERM-ACC-009 | FEAT-ACC-008 |
| [API-ACC-015](../../06-modules/01-account-identity/api-specification.md#L33) | `DELETE /me/mfa/totp`  | PERM-ACC-009 | FEAT-ACC-008 |
| [API-ACC-016](../../06-modules/01-account-identity/api-specification.md#L34) | `GET /me/sessions`  | PERM-ACC-010 | FEAT-ACC-009 |
| [API-ACC-017](../../06-modules/01-account-identity/api-specification.md#L35) | `DELETE /me/sessions/{sessionId}`  | PERM-ACC-010 | FEAT-ACC-009 |
| [API-ACC-018](../../06-modules/01-account-identity/api-specification.md#L36) | `DELETE /me/sessions?scope=others`  | PERM-ACC-010 | FEAT-ACC-009 |
| [API-ACC-019](../../06-modules/01-account-identity/api-specification.md#L37) | `GET /me/devices`  | PERM-ACC-011 | FEAT-ACC-010 |
| [API-ACC-020](../../06-modules/01-account-identity/api-specification.md#L38) | `PATCH /me/devices/{deviceId}`  | PERM-ACC-011 | FEAT-ACC-010 |
| [API-ACC-021](../../06-modules/01-account-identity/api-specification.md#L39) | `DELETE /me/devices/{deviceId}`  | PERM-ACC-011 | FEAT-ACC-010 |
| [API-ACC-022](../../06-modules/01-account-identity/api-specification.md#L45) | `POST /organizations`  | PERM-ACC-013 | FEAT-ACC-012 |
| [API-ACC-023](../../06-modules/01-account-identity/api-specification.md#L46) | `GET /organizations/{orgId}`  | PERM-ACC-014 | FEAT-ACC-012 |
| [API-ACC-024](../../06-modules/01-account-identity/api-specification.md#L47) | `PATCH /organizations/{orgId}`  | PERM-ACC-015 | FEAT-ACC-012 |
| [API-ACC-025](../../06-modules/01-account-identity/api-specification.md#L48) | **Deprecated (ADR-014) → API-ACC-077** · `POST /admin/organizations/{orgId}/decision`  | PERM-ACC-016 | FEAT-ACC-012 |
| [API-ACC-026](../../06-modules/01-account-identity/api-specification.md#L49) | `POST /admin/organizations/{orgId}/status`  | PERM-ACC-017 | FEAT-ACC-012 |
| [API-ACC-027](../../06-modules/01-account-identity/api-specification.md#L50) | `GET /organizations/{orgId}/members`  | PERM-ACC-018 | FEAT-ACC-013 |
| [API-ACC-028](../../06-modules/01-account-identity/api-specification.md#L51) | `POST /organizations/{orgId}/invitations`  | PERM-ACC-019 | FEAT-ACC-013 |
| [API-ACC-029](../../06-modules/01-account-identity/api-specification.md#L52) | `POST /invitations/{token}/accept` (`/decline`)  | UNKNOWN | FEAT-ACC-013 |
| [API-ACC-030](../../06-modules/01-account-identity/api-specification.md#L53) | `DELETE /organizations/{orgId}/members/{userId}`  | PERM-ACC-020 | FEAT-ACC-013 |
| [API-ACC-031](../../06-modules/01-account-identity/api-specification.md#L59) | `GET /role-assignments`  | PERM-ACC-025 | FEAT-ACC-014 |
| [API-ACC-032](../../06-modules/01-account-identity/api-specification.md#L60) | `POST /role-assignments`  | PERM-ACC-021 | FEAT-ACC-014 |
| [API-ACC-033](../../06-modules/01-account-identity/api-specification.md#L61) | `DELETE /role-assignments/{assignmentId}`  | PERM-ACC-021 | FEAT-ACC-014 |
| [API-ACC-034](../../06-modules/01-account-identity/api-specification.md#L62) | **Deprecated (ADR-014) → API-ACC-077** · `POST /role-assignment-requests/{requestId}/approve`  | PERM-ACC-024 | FEAT-ACC-014 |
| [API-ACC-035](../../06-modules/01-account-identity/api-specification.md#L63) | **Deprecated (ADR-014) → API-ACC-077** · `POST /role-assignment-requests/{requestId}/reject`  | PERM-ACC-024 | FEAT-ACC-014 |
| [API-ACC-036](../../06-modules/01-account-identity/api-specification.md#L71) | `GET /admin/users`  | PERM-ACC-026 | FEAT-ACC-015 |
| [API-ACC-037](../../06-modules/01-account-identity/api-specification.md#L72) | `POST /admin/users/{userId}/lock`  | PERM-ACC-027 | FEAT-ACC-015 |
| [API-ACC-038](../../06-modules/01-account-identity/api-specification.md#L73) | `POST /admin/users/{userId}/unlock`  | PERM-ACC-028 | FEAT-ACC-015 |
| [API-ACC-039](../../06-modules/01-account-identity/api-specification.md#L74) | `POST /admin/users/{userId}/force-credential-reset`  | PERM-ACC-029 | FEAT-ACC-015 |
| [API-ACC-040](../../06-modules/01-account-identity/api-specification.md#L75) | `GET /me/activity`  | PERM-ACC-012 | FEAT-ACC-016 |
| [API-ACC-041](../../06-modules/01-account-identity/api-specification.md#L76) | `GET /admin/users/{userId}/activity`  | PERM-ACC-030 | FEAT-ACC-016 |
| [API-ACC-042](../../06-modules/01-account-identity/api-specification.md#L64) | `GET /me/permissions`  | PERM-ACC-025 | FEAT-ACC-014 |
| [API-ACC-043](../../06-modules/01-account-identity/api-specification.md#L65) | `POST /admin/break-glass`  | PERM-ACC-031 | FEAT-ACC-014 |
| [API-ACC-044](../../06-modules/01-account-identity/api-specification.md#L83) | `POST /auth/otp/send`  | PERM-ACC-033 | FEAT-ACC-018 |
| [API-ACC-045](../../06-modules/01-account-identity/api-specification.md#L84) | `POST /auth/otp/verify`  | PERM-ACC-033 | FEAT-ACC-018, FEAT-ACC-023 |
| [API-ACC-046](../../06-modules/01-account-identity/api-specification.md#L85) | `GET /auth/oauth/google/start`  | PERM-ACC-034 | FEAT-ACC-017 |
| [API-ACC-047](../../06-modules/01-account-identity/api-specification.md#L86) | `POST /auth/oauth/google/callback`  | PERM-ACC-034 | FEAT-ACC-017 |
| [API-ACC-048](../../06-modules/01-account-identity/api-specification.md#L87) | `POST /auth/oauth/google/link`  | PERM-ACC-034 | FEAT-ACC-017 |
| [API-ACC-049](../../06-modules/01-account-identity/api-specification.md#L88) | `POST /auth/logout-all`  | PERM-ACC-035 | UNKNOWN |
| [API-ACC-050](../../06-modules/01-account-identity/api-specification.md#L94) | `PUT /me/avatar`  | PERM-ACC-008 | UNKNOWN |
| [API-ACC-051](../../06-modules/01-account-identity/api-specification.md#L95) | `DELETE /me/avatar`  | PERM-ACC-008 | UNKNOWN |
| [API-ACC-052](../../06-modules/01-account-identity/api-specification.md#L96) | `GET /me/preferences`  | PERM-ACC-036 | FEAT-ACC-019 |
| [API-ACC-053](../../06-modules/01-account-identity/api-specification.md#L97) | `PUT /me/preferences`  | PERM-ACC-036 | FEAT-ACC-019 |
| [API-ACC-054](../../06-modules/01-account-identity/api-specification.md#L98) | `GET /me/notification-preferences`  | PERM-ACC-037 | FEAT-ACC-020 |
| [API-ACC-055](../../06-modules/01-account-identity/api-specification.md#L99) | `PUT /me/notification-preferences`  | PERM-ACC-037 | FEAT-ACC-020 |
| [API-ACC-056](../../06-modules/01-account-identity/api-specification.md#L100) | `POST /me/account-closure`  | PERM-ACC-038 | FEAT-ACC-021 |
| [API-ACC-057](../../06-modules/01-account-identity/api-specification.md#L101) | `POST /me/account-closure/{requestId}/cancel`  | PERM-ACC-038 | FEAT-ACC-021 |
| [API-ACC-058](../../06-modules/01-account-identity/api-specification.md#L102) | `POST /auth/account/reactivate`  | PERM-ACC-038 | FEAT-ACC-021 |
| [API-ACC-059](../../06-modules/01-account-identity/api-specification.md#L103) | `GET /me/login-history`  | PERM-ACC-039 | FEAT-ACC-022 |
| [API-ACC-060](../../06-modules/01-account-identity/api-specification.md#L104) | `GET /admin/users/{userId}/login-history`  | PERM-ACC-040 | FEAT-ACC-022 |
| [API-ACC-061](../../06-modules/01-account-identity/api-specification.md#L105) | `POST /me/login-history/{entryId}/confirm`  | PERM-ACC-010 | FEAT-ACC-023 |
| [API-ACC-062](../../06-modules/01-account-identity/api-specification.md#L106) | `PUT /admin/roles/{roleCode}/session-policy`  | PERM-ACC-041 | FEAT-ACC-025 |
| [API-ACC-063](../../06-modules/01-account-identity/api-specification.md#L112) | `POST /organizations/{orgId}/ownership-transfers`  | PERM-ACC-042 | FEAT-ACC-024 |
| [API-ACC-064](../../06-modules/01-account-identity/api-specification.md#L113) | `POST /ownership-transfers/{transferId}/respond`  | PERM-ACC-043 | FEAT-ACC-024 |
| [API-ACC-065](../../06-modules/01-account-identity/api-specification.md#L114) | `POST /organizations/{orgId}/ownership-transfers/{transferId}/cancel`  | PERM-ACC-042 | FEAT-ACC-024 |
| [API-ACC-066](../../06-modules/01-account-identity/api-specification.md#L115) | `PATCH /organizations/{orgId}/members/{userId}`  | PERM-ACC-044 | UNKNOWN |
| [API-ACC-067](../../06-modules/01-account-identity/api-specification.md#L116) | `GET /roles`  | PERM-ACC-045 | FEAT-ACC-025 |
| [API-ACC-068](../../06-modules/01-account-identity/api-specification.md#L117) | `GET /permissions`  | PERM-ACC-045 | FEAT-ACC-025 |
| [API-ACC-069](../../06-modules/01-account-identity/api-specification.md#L118) | `POST /admin/role-permission-changes`  | PERM-ACC-032 | FEAT-ACC-025 |
| [API-ACC-070](../../06-modules/01-account-identity/api-specification.md#L119) | `GET /permission-history`  | PERM-ACC-046 | FEAT-ACC-026 |
| [API-ACC-071](../../06-modules/01-account-identity/api-specification.md#L120) | `GET /admin/violations`  | PERM-ACC-048 | FEAT-ACC-027 |
| [API-ACC-072](../../06-modules/01-account-identity/api-specification.md#L121) | `POST /violations`  | PERM-ACC-049 | FEAT-ACC-027 |
| [API-ACC-073](../../06-modules/01-account-identity/api-specification.md#L122) | `POST /admin/violations/{violationId}/resolve`  | PERM-ACC-050 | FEAT-ACC-027 |
| [API-ACC-074](../../06-modules/01-account-identity/api-specification.md#L128) | `POST /approvals`  | PERM-ACC-053 | FEAT-ACC-028 |
| [API-ACC-075](../../06-modules/01-account-identity/api-specification.md#L129) | `GET /approvals`  | PERM-ACC-051 | FEAT-ACC-029 |
| [API-ACC-076](../../06-modules/01-account-identity/api-specification.md#L130) | `GET /approvals/{approvalRequestId}`  | PERM-ACC-051 | FEAT-ACC-029 |
| [API-ACC-077](../../06-modules/01-account-identity/api-specification.md#L131) | `POST /approvals/{approvalRequestId}/decisions`  | PERM-ACC-052 | FEAT-ACC-029 |
| [API-ACC-078](../../06-modules/01-account-identity/api-specification.md#L132) | `POST /approvals/{approvalRequestId}/cancel`  | PERM-ACC-054 | FEAT-ACC-029 |
| [API-ACC-079](../../06-modules/01-account-identity/api-specification.md#L133) | `GET /admin/approval-policies`  | PERM-ACC-055 | FEAT-ACC-028 |
| [API-ACC-080](../../06-modules/01-account-identity/api-specification.md#L134) | `PUT /admin/approval-policies/{subjectType}`  | PERM-ACC-056 | FEAT-ACC-028 |
| [API-AIM-001](../../06-modules/11-ai-machine-learning/api-specification.md#L10) | POST `/analytics/ml/datasets` | PERM-AIM-001 | FEAT-AIM-001, FEAT-AIM-002 |
| [API-AIM-002](../../06-modules/11-ai-machine-learning/api-specification.md#L11) | GET `/analytics/ml/datasets` | PERM-AIM-002 | FEAT-AIM-001 |
| [API-AIM-003](../../06-modules/11-ai-machine-learning/api-specification.md#L12) | GET `/analytics/ml/datasets/{datasetId}` | PERM-AIM-002 | FEAT-AIM-001, FEAT-AIM-002 |
| [API-AIM-004](../../06-modules/11-ai-machine-learning/api-specification.md#L13) | POST `/analytics/ml/datasets/{datasetId}/features` | PERM-AIM-003 | FEAT-AIM-003 |
| [API-AIM-005](../../06-modules/11-ai-machine-learning/api-specification.md#L14) | GET `/analytics/ml/feature-specs` | PERM-AIM-003 | FEAT-AIM-003 |
| [API-AIM-006](../../06-modules/11-ai-machine-learning/api-specification.md#L15) | POST `/analytics/ml/models/{modelId}/versions` | PERM-AIM-004 | FEAT-AIM-004 |
| [API-AIM-007](../../06-modules/11-ai-machine-learning/api-specification.md#L16) | GET `/analytics/ml/models` | PERM-AIM-016 | FEAT-AIM-013 |
| [API-AIM-008](../../06-modules/11-ai-machine-learning/api-specification.md#L17) | GET `/analytics/ml/models/{modelId}/versions/{versionId}` | PERM-AIM-016 | FEAT-AIM-012, FEAT-AIM-013 |
| [API-AIM-009](../../06-modules/11-ai-machine-learning/api-specification.md#L18) | POST `/internal/ml/jobs/claim` | PERM-AIM-017 | FEAT-AIM-001, FEAT-AIM-004 |
| [API-AIM-010](../../06-modules/11-ai-machine-learning/api-specification.md#L19) | POST `/internal/ml/jobs/{jobId}/result` | PERM-AIM-017 | FEAT-AIM-001, FEAT-AIM-004, FEAT-AIM-012 |
| [API-AIM-011](../../06-modules/11-ai-machine-learning/api-specification.md#L20) | POST `/analytics/ml/models/{modelId}/versions/{versionId}/evaluations` | PERM-AIM-005 | FEAT-AIM-012 |
| [API-AIM-012](../../06-modules/11-ai-machine-learning/api-specification.md#L21) | POST `/analytics/ml/models/{modelId}/versions/{versionId}/promotion-request` | PERM-AIM-006 | FEAT-AIM-013 |
| [API-AIM-013](../../06-modules/11-ai-machine-learning/api-specification.md#L22) | POST `/admin/ml/model-versions/{versionId}/decision` — **Deprecated (ADR-014) → engine phê duyệt MOD-01** | PERM-AIM-007 | FEAT-AIM-013 |
| [API-AIM-014](../../06-modules/11-ai-machine-learning/api-specification.md#L23) | POST `/admin/ml/models/{modelId}/rollback` | PERM-AIM-008 | FEAT-AIM-013 |
| [API-AIM-015](../../06-modules/11-ai-machine-learning/api-specification.md#L24) | POST `/internal/ml/predictions/batch` | PERM-AIM-017 | FEAT-AIM-005, FEAT-AIM-006, FEAT-AIM-007, FEAT-AIM-008, FEAT-AIM-009, FEAT-AIM-010, FEAT-AIM-011, FEAT-AIM-014, FEAT-AIM-016, FEAT-AIM-019, FEAT-AIM-020 |
| [API-AIM-016](../../06-modules/11-ai-machine-learning/api-specification.md#L25) | GET `/organizer/events/{eventId}/forecasts` | PERM-AIM-009 | FEAT-AIM-005, FEAT-AIM-006, FEAT-AIM-007, FEAT-AIM-014, FEAT-AIM-019 |
| [API-AIM-017](../../06-modules/11-ai-machine-learning/api-specification.md#L26) | GET `/ops/anomalies` | PERM-AIM-020, PERM-AIM-010 | FEAT-AIM-008, FEAT-AIM-020, FEAT-AIM-021 |
| [API-AIM-018](../../06-modules/11-ai-machine-learning/api-specification.md#L27) | POST `/ops/anomalies/{alertId}/acknowledge` | PERM-AIM-011 | FEAT-AIM-008, FEAT-AIM-021 |
| [API-AIM-019](../../06-modules/11-ai-machine-learning/api-specification.md#L28) | GET `/me/recommendations/events` | PERM-AIM-012 | FEAT-AIM-009 |
| [API-AIM-020](../../06-modules/11-ai-machine-learning/api-specification.md#L29) | GET `/recommendations/events/popular` | PERM-AIM-013 | FEAT-AIM-009 |
| [API-AIM-021](../../06-modules/11-ai-machine-learning/api-specification.md#L30) | GET `/analytics/ml/segments` | PERM-AIM-014 | FEAT-AIM-010 |
| [API-AIM-022](../../06-modules/11-ai-machine-learning/api-specification.md#L31) | GET `/ops/queue-rooms/{roomId}/abandonment-forecast` | PERM-AIM-009 | FEAT-AIM-011 |
| [API-AIM-023](../../06-modules/11-ai-machine-learning/api-specification.md#L32) | PUT `/admin/ml/policy` | PERM-AIM-015 | FEAT-AIM-013, FEAT-AIM-020, FEAT-AIM-023 |
| [API-AIM-024](../../06-modules/11-ai-machine-learning/api-specification.md#L33) | GET `/analytics/ml/predictions` | PERM-AIM-010 | FEAT-AIM-012, FEAT-AIM-022 |
| [API-AIM-025](../../06-modules/11-ai-machine-learning/api-specification.md#L34) | GET `/ops/analytics/traffic-forecasts` | PERM-AIM-010 | FEAT-AIM-014 |
| [API-AIM-026](../../06-modules/11-ai-machine-learning/api-specification.md#L35) | GET `/events/{eventId}/similar` | PERM-AIM-013 | FEAT-AIM-009 |
| [API-AIM-027](../../06-modules/11-ai-machine-learning/api-specification.md#L36) | GET `/performances/{performanceId}/zone-recommendations` | PERM-AIM-018 | FEAT-AIM-015 |
| [API-AIM-028](../../06-modules/11-ai-machine-learning/api-specification.md#L37) | Interface `SeatPreferenceProvider.getSignal(userId, performanceId)` | UNKNOWN | FEAT-AIM-016 |
| [API-AIM-029](../../06-modules/11-ai-machine-learning/api-specification.md#L38) | POST `/organizer/events/{eventId}/promotion-impact` | PERM-AIM-019 | FEAT-AIM-017 |
| [API-AIM-030](../../06-modules/11-ai-machine-learning/api-specification.md#L39) | GET `/organizer/events/{eventId}/price-effectiveness` | PERM-AIM-009 | FEAT-AIM-018 |
| [API-AIM-031](../../06-modules/11-ai-machine-learning/api-specification.md#L40) | POST `/ops/anomalies/{alertId}/resolve` | PERM-AIM-021 | FEAT-AIM-021 |
| [API-AIM-032](../../06-modules/11-ai-machine-learning/api-specification.md#L41) | POST `/ops/anomalies/{alertId}/assign` | PERM-AIM-021 | FEAT-AIM-021 |
| [API-AIM-033](../../06-modules/11-ai-machine-learning/api-specification.md#L42) | GET `/analytics/ml/models/{modelId}/monitoring` | PERM-AIM-016 | FEAT-AIM-022 |
| [API-AIM-034](../../06-modules/11-ai-machine-learning/api-specification.md#L43) | GET `/analytics/ml/fallback-rules` | PERM-AIM-016 | FEAT-AIM-023 |
| [API-AIM-035](../../06-modules/11-ai-machine-learning/api-specification.md#L44) | GET `/reports/definitions` | PERM-AIM-022 | FEAT-AIM-024 |
| [API-AIM-036](../../06-modules/11-ai-machine-learning/api-specification.md#L45) | POST `/reports/definitions` | PERM-AIM-023 | FEAT-AIM-024 |
| [API-AIM-037](../../06-modules/11-ai-machine-learning/api-specification.md#L46) | PATCH `/reports/definitions/{definitionId}` | PERM-AIM-023 | FEAT-AIM-024 |
| [API-AIM-038](../../06-modules/11-ai-machine-learning/api-specification.md#L47) | POST `/reports/runs` | PERM-AIM-023 | FEAT-AIM-024 |
| [API-AIM-039](../../06-modules/11-ai-machine-learning/api-specification.md#L48) | GET `/reports/runs`, `/reports/runs/{runId}` | PERM-AIM-022 | FEAT-AIM-024 |
| [API-AIM-040](../../06-modules/11-ai-machine-learning/api-specification.md#L49) | POST `/reports/runs/{runId}/exports` | PERM-AIM-024 | FEAT-AIM-025 |
| [API-AIM-041](../../06-modules/11-ai-machine-learning/api-specification.md#L50) | GET `/reports/exports/{exportId}/download` | PERM-AIM-024 | FEAT-AIM-025 |
| [API-AIM-042](../../06-modules/11-ai-machine-learning/api-specification.md#L51) | GET `/organizer/analytics/dashboard` | PERM-AIM-025 | FEAT-AIM-026 |
| [API-AIM-043](../../06-modules/11-ai-machine-learning/api-specification.md#L52) | GET `/organizer/analytics/events/{eventId}` | PERM-AIM-025 | FEAT-AIM-026 |
| [API-AIM-044](../../06-modules/11-ai-machine-learning/api-specification.md#L53) | GET `/finance/analytics/revenue` | PERM-AIM-025 | FEAT-AIM-026 |
| [API-AIM-045](../../06-modules/11-ai-machine-learning/api-specification.md#L54) | GET `/ops/analytics/overview` | PERM-AIM-025 | FEAT-AIM-026 |
| [API-AIM-046](../../06-modules/11-ai-machine-learning/api-specification.md#L55) | Interface (port)  | UNKNOWN | FEAT-AIM-024 |
| [API-BKG-001](../../06-modules/04-booking-engine/api-specification.md#L10) | GET `/performances/{performanceId}/seats` | PERM-BKG-001 | FEAT-BKG-001, FEAT-BKG-006, FEAT-BKG-021 |
| [API-BKG-002](../../06-modules/04-booking-engine/api-specification.md#L11) | GET `/performances/{performanceId}/seats/changes` | PERM-BKG-001 | FEAT-BKG-006, FEAT-BKG-013 |
| [API-BKG-003](../../06-modules/04-booking-engine/api-specification.md#L12) | POST `/holds` | PERM-BKG-002 | FEAT-BKG-002, FEAT-BKG-011, FEAT-BKG-012, FEAT-BKG-019, FEAT-BKG-021, FEAT-BKG-022 |
| [API-BKG-004](../../06-modules/04-booking-engine/api-specification.md#L13) | GET `/holds/{holdId}` | PERM-BKG-006 | FEAT-BKG-004, FEAT-BKG-005, FEAT-BKG-009 |
| [API-BKG-005](../../06-modules/04-booking-engine/api-specification.md#L14) | GET `/me/holds/active` | PERM-BKG-006 | FEAT-BKG-004, FEAT-BKG-009, FEAT-BKG-010, FEAT-BKG-013 |
| [API-BKG-006](../../06-modules/04-booking-engine/api-specification.md#L15) | POST `/holds/{holdId}/items` | PERM-BKG-002 | FEAT-BKG-002, FEAT-BKG-011, FEAT-BKG-012 |
| [API-BKG-007](../../06-modules/04-booking-engine/api-specification.md#L16) | DELETE `/holds/{holdId}/items/{performanceSeatId}` | PERM-BKG-003 | FEAT-BKG-003, FEAT-BKG-022 |
| [API-BKG-008](../../06-modules/04-booking-engine/api-specification.md#L17) | DELETE `/holds/{holdId}` | PERM-BKG-003 | FEAT-BKG-003, FEAT-BKG-022 |
| [API-BKG-009](../../06-modules/04-booking-engine/api-specification.md#L18) | POST `/orders` | PERM-BKG-004 | FEAT-BKG-007, FEAT-BKG-012 |
| [API-BKG-010](../../06-modules/04-booking-engine/api-specification.md#L19) | GET `/orders/{orderId}` | PERM-BKG-006 | FEAT-BKG-009 |
| [API-BKG-011](../../06-modules/04-booking-engine/api-specification.md#L20) | POST `/orders/{orderId}/cancel` | PERM-BKG-005 | FEAT-BKG-008 |
| [API-BKG-012](../../06-modules/04-booking-engine/api-specification.md#L21) | GET `/me/orders` | PERM-BKG-006 | FEAT-BKG-009, FEAT-BKG-027 |
| [API-BKG-013](../../06-modules/04-booking-engine/api-specification.md#L22) | GET `/organizer/performances/{performanceId}/orders` | PERM-BKG-007 | FEAT-BKG-009, FEAT-BKG-027 |
| [API-BKG-014](../../06-modules/04-booking-engine/api-specification.md#L23) | GET `/performances/{performanceId}/inventory-summary` | PERM-BKG-016 | FEAT-BKG-009, FEAT-BKG-019, FEAT-BKG-020 |
| [API-BKG-015](../../06-modules/04-booking-engine/api-specification.md#L24) | POST `/performances/{performanceId}/seat-blocks` | PERM-BKG-009 | FEAT-BKG-016, FEAT-BKG-021 |
| [API-BKG-016](../../06-modules/04-booking-engine/api-specification.md#L25) | POST `/performances/{performanceId}/seat-blocks/release` | PERM-BKG-010 | FEAT-BKG-016, FEAT-BKG-021 |
| [API-BKG-017](../../06-modules/04-booking-engine/api-specification.md#L26) | GET `/ops/booking/anomalies` | PERM-BKG-008 | FEAT-BKG-015, FEAT-BKG-020, FEAT-BKG-028 |
| [API-BKG-018](../../06-modules/04-booking-engine/api-specification.md#L27) | POST `/ops/booking/reconciliations` | PERM-BKG-012 | FEAT-BKG-015, FEAT-BKG-020, FEAT-BKG-028 |
| [API-BKG-019](../../06-modules/04-booking-engine/api-specification.md#L28) | POST `/ops/holds/{holdId}/force-release` | PERM-BKG-011 | FEAT-BKG-015 |
| [API-BKG-020](../../06-modules/04-booking-engine/api-specification.md#L29) | Internal `SeatHoldService.createSystemHold / convertRecoveryHold / handoverAllocationHold / releaseSystemHold` | PERM-BKG-013 | FEAT-BKG-017 |
| [API-BKG-021](../../06-modules/04-booking-engine/api-specification.md#L30) | Internal `InventoryService.prepareInventory(performanceId)` | PERM-BKG-015 | FEAT-BKG-018, FEAT-BKG-019, FEAT-BKG-020 |
| [API-BKG-022](../../06-modules/04-booking-engine/api-specification.md#L31) | Internal `BookingPaymentPort.beginPayment(orderId, paymentId)` | UNKNOWN | FEAT-BKG-014, FEAT-BKG-026 |
| [API-BKG-023](../../06-modules/04-booking-engine/api-specification.md#L32) | GET `/performances/{performanceId}/zones` | PERM-BKG-001 | FEAT-BKG-019 |
| [API-BKG-024](../../06-modules/04-booking-engine/api-specification.md#L33) | PUT `/holds/{holdId}/zone-items/{zoneInventoryId}` | PERM-BKG-002 | FEAT-BKG-019 |
| [API-BKG-025](../../06-modules/04-booking-engine/api-specification.md#L34) | POST `/holds/{holdId}/swap` | PERM-BKG-002 | FEAT-BKG-012, FEAT-BKG-023 |
| [API-BKG-026](../../06-modules/04-booking-engine/api-specification.md#L35) | PUT `/orders/{orderId}/attendees` | PERM-BKG-021 | FEAT-BKG-024 |
| [API-BKG-027](../../06-modules/04-booking-engine/api-specification.md#L36) | POST `/orders/{orderId}/vouchers` | PERM-BKG-021 | FEAT-BKG-012, FEAT-BKG-025 |
| [API-BKG-028](../../06-modules/04-booking-engine/api-specification.md#L37) | DELETE `/orders/{orderId}/vouchers/{code}` | PERM-BKG-021 | FEAT-BKG-025 |
| [API-BKG-029](../../06-modules/04-booking-engine/api-specification.md#L38) | POST `/orders/{orderId}/checkout` | PERM-BKG-021 | FEAT-BKG-012, FEAT-BKG-026 |
| [API-BKG-030](../../06-modules/04-booking-engine/api-specification.md#L39) | GET `/ops/orders` | PERM-BKG-008 | FEAT-BKG-027 |
| [API-BKG-031](../../06-modules/04-booking-engine/api-specification.md#L40) | POST `/ops/booking/anomalies/{anomalyId}/actions` | PERM-BKG-020 | FEAT-BKG-012, FEAT-BKG-028 |
| [API-BKG-032](../../06-modules/04-booking-engine/api-specification.md#L41) | POST `/organizer/performances/{performanceId}/invitations` | PERM-BKG-019 | FEAT-BKG-012, FEAT-BKG-029 |
| [API-EVT-001](../../06-modules/02-event-management/api-specification.md#L14) | `POST /events`  | PERM-EVT-002 | FEAT-EVT-001 |
| [API-EVT-002](../../06-modules/02-event-management/api-specification.md#L15) | `GET /events/{eventId}`  | PERM-EVT-012 | FEAT-EVT-002, FEAT-EVT-011 |
| [API-EVT-003](../../06-modules/02-event-management/api-specification.md#L16) | `PATCH /events/{eventId}`  | PERM-EVT-003 | FEAT-EVT-002, FEAT-EVT-021 |
| [API-EVT-004](../../06-modules/02-event-management/api-specification.md#L17) | `POST /events/{eventId}/copy`  | PERM-EVT-004 | FEAT-EVT-003 |
| [API-EVT-005](../../06-modules/02-event-management/api-specification.md#L18) | `POST /events/{eventId}/submit`  | PERM-EVT-005 | FEAT-EVT-011 |
| [API-EVT-006](../../06-modules/02-event-management/api-specification.md#L19) | `GET /admin/events/review-queue`  | PERM-EVT-006 | FEAT-EVT-011 |
| [API-EVT-007](../../06-modules/02-event-management/api-specification.md#L20) | `POST /admin/events/{eventId}/decision`  | PERM-EVT-006 | FEAT-EVT-011 |
| [API-EVT-008](../../06-modules/02-event-management/api-specification.md#L21) | `POST /events/{eventId}/publish`  | PERM-EVT-007 | FEAT-EVT-012 |
| [API-EVT-009](../../06-modules/02-event-management/api-specification.md#L22) | `POST /events/{eventId}/postpone`  | PERM-EVT-008 | FEAT-EVT-013 |
| [API-EVT-010](../../06-modules/02-event-management/api-specification.md#L23) | `POST /events/{eventId}/reschedule`  | PERM-EVT-008 | FEAT-EVT-013 |
| [API-EVT-011](../../06-modules/02-event-management/api-specification.md#L24) | `POST /events/{eventId}/cancellation-requests`  | PERM-EVT-009 | FEAT-EVT-014 |
| [API-EVT-012](../../06-modules/02-event-management/api-specification.md#L25) | `POST /admin/event-cancellation-requests/{requestId}/decision`  | PERM-EVT-010 | FEAT-EVT-014 |
| [API-EVT-013](../../06-modules/02-event-management/api-specification.md#L26) | `POST /performances/{performanceId}/complete`  | PERM-EVT-011 | FEAT-EVT-015 |
| [API-EVT-014](../../06-modules/02-event-management/api-specification.md#L33) | `GET /catalog/events`  | PERM-EVT-001 | FEAT-EVT-012, FEAT-EVT-018 |
| [API-EVT-015](../../06-modules/02-event-management/api-specification.md#L34) | `GET /catalog/events/{slug}`  | PERM-EVT-001 | FEAT-EVT-012 |
| [API-EVT-016](../../06-modules/02-event-management/api-specification.md#L40) | `POST /venues`  | PERM-EVT-014 | FEAT-EVT-004 |
| [API-EVT-017](../../06-modules/02-event-management/api-specification.md#L41) | `GET /venues`  | PERM-EVT-015 | FEAT-EVT-004 |
| [API-EVT-018](../../06-modules/02-event-management/api-specification.md#L42) | `PATCH /venues/{venueId}`  | PERM-EVT-014 | FEAT-EVT-004 |
| [API-EVT-019](../../06-modules/02-event-management/api-specification.md#L43) | `POST /venues/{venueId}/archive`  | PERM-EVT-014 | FEAT-EVT-004 |
| [API-EVT-020](../../06-modules/02-event-management/api-specification.md#L49) | `POST /events/{eventId}/performances`  | PERM-EVT-016 | FEAT-EVT-005 |
| [API-EVT-021](../../06-modules/02-event-management/api-specification.md#L50) | `PATCH /performances/{performanceId}`  | PERM-EVT-016 | FEAT-EVT-005 |
| [API-EVT-022](../../06-modules/02-event-management/api-specification.md#L51) | `DELETE /performances/{performanceId}`  | PERM-EVT-016 | FEAT-EVT-005 |
| [API-EVT-023](../../06-modules/02-event-management/api-specification.md#L52) | `POST /performances/{performanceId}/postpone`  | PERM-EVT-008 | FEAT-EVT-013 |
| [API-EVT-024](../../06-modules/02-event-management/api-specification.md#L53) | `POST /performances/{performanceId}/cancellation-requests`  | PERM-EVT-009 | FEAT-EVT-014 |
| [API-EVT-025](../../06-modules/02-event-management/api-specification.md#L54) | `POST /performances/{performanceId}/sales/pause`  | PERM-EVT-018 | FEAT-EVT-010 |
| [API-EVT-026](../../06-modules/02-event-management/api-specification.md#L55) | `POST /performances/{performanceId}/sales/resume`  | PERM-EVT-018 | FEAT-EVT-010 |
| [API-EVT-027](../../06-modules/02-event-management/api-specification.md#L56) | `POST /performances/{performanceId}/sales/close`  | PERM-EVT-018 | FEAT-EVT-010 |
| [API-EVT-028](../../06-modules/02-event-management/api-specification.md#L62) | `POST /events/{eventId}/ticket-tiers`  | PERM-EVT-020 | FEAT-EVT-006, FEAT-EVT-028, FEAT-EVT-030 |
| [API-EVT-029](../../06-modules/02-event-management/api-specification.md#L63) | `PATCH /ticket-tiers/{tierId}`  | PERM-EVT-020 | FEAT-EVT-006, FEAT-EVT-028, FEAT-EVT-030 |
| [API-EVT-030](../../06-modules/02-event-management/api-specification.md#L64) | `DELETE /ticket-tiers/{tierId}`  | PERM-EVT-020 | FEAT-EVT-006 |
| [API-EVT-031](../../06-modules/02-event-management/api-specification.md#L65) | `PUT /performances/{performanceId}/tier-allocations`  | PERM-EVT-020, PERM-EVT-021 | FEAT-EVT-006, FEAT-EVT-007 |
| [API-EVT-032](../../06-modules/02-event-management/api-specification.md#L66) | `GET /performances/{performanceId}/inventory-summary`  | PERM-EVT-017 | FEAT-EVT-007 |
| [API-EVT-033](../../06-modules/02-event-management/api-specification.md#L67) | `PUT /events/{eventId}/policies/sales`  | PERM-EVT-022 | FEAT-EVT-008 |
| [API-EVT-034](../../06-modules/02-event-management/api-specification.md#L68) | `PUT /events/{eventId}/policies/refund`  | PERM-EVT-022 | FEAT-EVT-009 |
| [API-EVT-035](../../06-modules/02-event-management/api-specification.md#L69) | `GET /events/{eventId}/policies`  | PERM-EVT-023 | FEAT-EVT-008, FEAT-EVT-009, FEAT-EVT-024 |
| [API-EVT-036](../../06-modules/02-event-management/api-specification.md#L70) | `POST /performances/{performanceId}/sales-phases`  | PERM-EVT-024 | FEAT-EVT-010, FEAT-EVT-031 |
| [API-EVT-037](../../06-modules/02-event-management/api-specification.md#L71) | `PATCH /sales-phases/{phaseId}`  | PERM-EVT-024 | FEAT-EVT-010, FEAT-EVT-031 |
| [API-EVT-038](../../06-modules/02-event-management/api-specification.md#L72) | `DELETE /sales-phases/{phaseId}`  | PERM-EVT-024 | FEAT-EVT-010 |
| [API-EVT-039](../../06-modules/02-event-management/api-specification.md#L78) | `GET /events/{eventId}/reports/summary`  | PERM-EVT-025 | FEAT-EVT-016 |
| [API-EVT-040](../../06-modules/02-event-management/api-specification.md#L79) | `POST /events/{eventId}/reports/exports`  | PERM-EVT-025 | FEAT-EVT-016 |
| [API-EVT-041](../../06-modules/02-event-management/api-specification.md#L27) | `GET /events`  | PERM-EVT-012 | FEAT-EVT-001 |
| [API-EVT-042](../../06-modules/02-event-management/api-specification.md#L85) | `GET /catalog/home`  | PERM-EVT-001 | FEAT-EVT-017 |
| [API-EVT-043](../../06-modules/02-event-management/api-specification.md#L86) | `PUT /admin/events/{eventId}/featured`  | PERM-EVT-027 | FEAT-EVT-017 |
| [API-EVT-044](../../06-modules/02-event-management/api-specification.md#L87) | `PUT /me/event-favorites/{eventId}`  | PERM-EVT-028 | FEAT-EVT-019 |
| [API-EVT-045](../../06-modules/02-event-management/api-specification.md#L88) | `DELETE /me/event-favorites/{eventId}`  | PERM-EVT-028 | FEAT-EVT-019 |
| [API-EVT-046](../../06-modules/02-event-management/api-specification.md#L89) | `GET /me/event-favorites`  | PERM-EVT-028 | FEAT-EVT-019 |
| [API-EVT-047](../../06-modules/02-event-management/api-specification.md#L90) | `PUT /me/organizer-follows/{organizationId}`  | PERM-EVT-029 | FEAT-EVT-019 |
| [API-EVT-048](../../06-modules/02-event-management/api-specification.md#L91) | `DELETE /me/organizer-follows/{organizationId}`  | PERM-EVT-029 | FEAT-EVT-019 |
| [API-EVT-049](../../06-modules/02-event-management/api-specification.md#L92) | `GET /me/organizer-follows`  | PERM-EVT-029 | FEAT-EVT-019 |
| [API-EVT-050](../../06-modules/02-event-management/api-specification.md#L93) | `POST /me/sale-subscriptions`  | PERM-EVT-030 | FEAT-EVT-020 |
| [API-EVT-051](../../06-modules/02-event-management/api-specification.md#L94) | `DELETE /me/sale-subscriptions/{subscriptionId}`  | PERM-EVT-030 | FEAT-EVT-020 |
| [API-EVT-052](../../06-modules/02-event-management/api-specification.md#L95) | `GET /me/sale-subscriptions`  | PERM-EVT-030 | FEAT-EVT-020 |
| [API-EVT-053](../../06-modules/02-event-management/api-specification.md#L101) | `POST /events/{eventId}/media`  | PERM-EVT-031 | FEAT-EVT-021 |
| [API-EVT-054](../../06-modules/02-event-management/api-specification.md#L102) | `PATCH /event-media/{mediaId}`  | PERM-EVT-031 | FEAT-EVT-021 |
| [API-EVT-055](../../06-modules/02-event-management/api-specification.md#L103) | `DELETE /event-media/{mediaId}`  | PERM-EVT-031 | FEAT-EVT-021 |
| [API-EVT-056](../../06-modules/02-event-management/api-specification.md#L104) | `GET /catalog/categories`  | PERM-EVT-001 | FEAT-EVT-018, FEAT-EVT-022 |
| [API-EVT-057](../../06-modules/02-event-management/api-specification.md#L105) | `POST /admin/event-categories`  | PERM-EVT-032 | FEAT-EVT-022 |
| [API-EVT-058](../../06-modules/02-event-management/api-specification.md#L106) | `PATCH /admin/event-categories/{categoryId}`  | PERM-EVT-032 | FEAT-EVT-022 |
| [API-EVT-059](../../06-modules/02-event-management/api-specification.md#L107) | `PUT /events/{eventId}/artists`  | PERM-EVT-031 | FEAT-EVT-023 |
| [API-EVT-060](../../06-modules/02-event-management/api-specification.md#L108) | `PUT /events/{eventId}/sponsors`  | PERM-EVT-031 | FEAT-EVT-023 |
| [API-EVT-061](../../06-modules/02-event-management/api-specification.md#L109) | `PUT /events/{eventId}/policies/terms`  | PERM-EVT-022 | FEAT-EVT-024 |
| [API-EVT-062](../../06-modules/02-event-management/api-specification.md#L115) | `PUT /venues/{venueId}/zones`  | PERM-EVT-014 | FEAT-EVT-025 |
| [API-EVT-063](../../06-modules/02-event-management/api-specification.md#L116) | `PUT /venues/{venueId}/gates`  | PERM-EVT-014 | FEAT-EVT-025 |
| [API-EVT-064](../../06-modules/02-event-management/api-specification.md#L117) | `PUT /venues/{venueId}/amenities`  | PERM-EVT-014 | FEAT-EVT-025 |
| [API-EVT-065](../../06-modules/02-event-management/api-specification.md#L118) | `GET /venues/{venueId}/schedule`  | PERM-EVT-015 | FEAT-EVT-026 |
| [API-EVT-066](../../06-modules/02-event-management/api-specification.md#L119) | `POST /venues/{venueId}/schedule-entries`  | PERM-EVT-033 | FEAT-EVT-026 |
| [API-EVT-067](../../06-modules/02-event-management/api-specification.md#L120) | `DELETE /venue-schedule-entries/{entryId}`  | PERM-EVT-033 | FEAT-EVT-026 |
| [API-EVT-068](../../06-modules/02-event-management/api-specification.md#L121) | `GET /venues/{venueId}/availability`  | PERM-EVT-015 | FEAT-EVT-026 |
| [API-EVT-069](../../06-modules/02-event-management/api-specification.md#L127) | `POST /events/{eventId}/performances/bulk`  | PERM-EVT-016 | FEAT-EVT-005 |
| [API-EVT-070](../../06-modules/02-event-management/api-specification.md#L128) | `GET /performances/{performanceId}/impact`  | PERM-EVT-025 | FEAT-EVT-027 |
| [API-EVT-071](../../06-modules/02-event-management/api-specification.md#L129) | `PUT /performances/{performanceId}/change-options`  | PERM-EVT-008 | FEAT-EVT-027 |
| [API-EVT-072](../../06-modules/02-event-management/api-specification.md#L130) | `PUT /performances/{performanceId}/invitation-pool`  | PERM-EVT-034 | FEAT-EVT-029 |
| [API-EVT-073](../../06-modules/02-event-management/api-specification.md#L131) | `POST /performances/{performanceId}/invitations`  | PERM-EVT-034 | FEAT-EVT-029 |
| [API-EVT-074](../../06-modules/02-event-management/api-specification.md#L132) | `GET /performances/{performanceId}/invitations`  | PERM-EVT-034 | FEAT-EVT-029 |
| [API-EVT-075](../../06-modules/02-event-management/api-specification.md#L133) | `POST /invitations/{invitationId}/revoke`  | PERM-EVT-034 | FEAT-EVT-029 |
| [API-EVT-076](../../06-modules/02-event-management/api-specification.md#L134) | `POST /events/{eventId}/sales/pause`  | PERM-EVT-018 | FEAT-EVT-010 |
| [API-EVT-077](../../06-modules/02-event-management/api-specification.md#L135) | `POST /events/{eventId}/sales/resume`  | PERM-EVT-018 | FEAT-EVT-010 |
| [API-EVT-078](../../06-modules/02-event-management/api-specification.md#L136) | `POST /sales-phases/{phaseId}/close`  | PERM-EVT-024 | FEAT-EVT-031 |
| [API-EVT-079](../../06-modules/02-event-management/api-specification.md#L144) | `POST /events/{eventId}/promotions`  | PERM-EVT-035 | FEAT-EVT-032, FEAT-EVT-033, FEAT-EVT-034 |
| [API-EVT-080](../../06-modules/02-event-management/api-specification.md#L145) | `GET /events/{eventId}/promotions`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-081](../../06-modules/02-event-management/api-specification.md#L146) | `GET /promotions/{promotionId}`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-082](../../06-modules/02-event-management/api-specification.md#L147) | `PATCH /promotions/{promotionId}`  | PERM-EVT-035 | FEAT-EVT-032, FEAT-EVT-033, FEAT-EVT-034 |
| [API-EVT-083](../../06-modules/02-event-management/api-specification.md#L148) | `POST /promotions/{promotionId}/submit`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-084](../../06-modules/02-event-management/api-specification.md#L149) | `POST /promotions/{promotionId}/status`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-085](../../06-modules/02-event-management/api-specification.md#L150) | `POST /promotions/{promotionId}/vouchers`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-086](../../06-modules/02-event-management/api-specification.md#L151) | `GET /promotions/{promotionId}/vouchers`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-087](../../06-modules/02-event-management/api-specification.md#L152) | `POST /vouchers/{voucherId}/disable`  | PERM-EVT-035 | FEAT-EVT-032 |
| [API-EVT-088](../../06-modules/02-event-management/api-specification.md#L153) | `GET /promotions/{promotionId}/stats`  | PERM-EVT-037 | FEAT-EVT-035 |
| [API-EVT-089](../../06-modules/02-event-management/api-specification.md#L154) | `GET /events/{eventId}/promotion-stats`  | PERM-EVT-037 | FEAT-EVT-035 |
| [API-EVT-090](../../06-modules/02-event-management/api-specification.md#L138) | `POST /events/{eventId}/archive`  | PERM-EVT-011 | FEAT-EVT-015 |
| [API-EVT-091](../../06-modules/02-event-management/api-specification.md#L137) | `POST /performances/{performanceId}/seat-map-rebind`  | PERM-EVT-016 | FEAT-EVT-005 |
| [API-FAE-001](../../06-modules/16-fair-access-engine/api-specification.md#L11) | POST `/access-policies` | PERM-FAE-002 | FEAT-FAE-003, FEAT-FAE-007, FEAT-FAE-008 |
| [API-FAE-002](../../06-modules/16-fair-access-engine/api-specification.md#L12) | GET `/access-policies/{policyId}` | PERM-FAE-006 | FEAT-FAE-008 |
| [API-FAE-003](../../06-modules/16-fair-access-engine/api-specification.md#L13) | PATCH `/access-policies/{policyId}` | PERM-FAE-003, PERM-FAE-016 | FEAT-FAE-003, FEAT-FAE-006, FEAT-FAE-007, FEAT-FAE-008 |
| [API-FAE-004](../../06-modules/16-fair-access-engine/api-specification.md#L14) | POST `/access-policies/{policyId}/activate` | PERM-FAE-004 | FEAT-FAE-008 |
| [API-FAE-005](../../06-modules/16-fair-access-engine/api-specification.md#L15) | POST `/access-policies/{policyId}/deactivate` | PERM-FAE-004 | FEAT-FAE-008 |
| [API-FAE-006](../../06-modules/16-fair-access-engine/api-specification.md#L16) | POST `/access-policies/{policyId}/emergency-pause` | PERM-FAE-005 | FEAT-FAE-008 |
| [API-FAE-007](../../06-modules/16-fair-access-engine/api-specification.md#L17) | POST `/access-policies/{policyId}/resume` | PERM-FAE-005 | FEAT-FAE-008 |
| [API-FAE-008](../../06-modules/16-fair-access-engine/api-specification.md#L18) | GET `/sales-phases/{salesPhaseId}/access-policy` | PERM-FAE-001 | FEAT-FAE-001, FEAT-FAE-002, FEAT-FAE-003, FEAT-FAE-004, FEAT-FAE-005, FEAT-FAE-006, FEAT-FAE-007, FEAT-FAE-008 |
| [API-FAE-009](../../06-modules/16-fair-access-engine/api-specification.md#L19) | POST `/lottery-draws/{drawId}/entries` | PERM-FAE-007 | FEAT-FAE-002 |
| [API-FAE-010](../../06-modules/16-fair-access-engine/api-specification.md#L20) | GET `/me/lottery-entries` | PERM-FAE-008 | FEAT-FAE-002 |
| [API-FAE-011](../../06-modules/16-fair-access-engine/api-specification.md#L21) | DELETE `/lottery-draws/{drawId}/entries/me` | PERM-FAE-007 | FEAT-FAE-002 |
| [API-FAE-012](../../06-modules/16-fair-access-engine/api-specification.md#L22) | POST `/lottery-draws/{drawId}/close-registration` | PERM-FAE-009 | FEAT-FAE-002 |
| [API-FAE-013](../../06-modules/16-fair-access-engine/api-specification.md#L23) | POST `/lottery-draws/{drawId}/execute` | PERM-FAE-009 | FEAT-FAE-002, FEAT-FAE-003 |
| [API-FAE-014](../../06-modules/16-fair-access-engine/api-specification.md#L24) | POST `/lottery-draws/{drawId}/publish` | PERM-FAE-010 | FEAT-FAE-002 |
| [API-FAE-015](../../06-modules/16-fair-access-engine/api-specification.md#L25) | GET `/lottery-draws/{drawId}/verification` | PERM-FAE-011 | FEAT-FAE-002, FEAT-FAE-004, FEAT-FAE-011 |
| [API-FAE-016](../../06-modules/16-fair-access-engine/api-specification.md#L26) | POST `/lottery-draws/{drawId}/entries/{entryId}/exclusion` | PERM-FAE-015 | FEAT-FAE-011 |
| [API-FAE-017](../../06-modules/16-fair-access-engine/api-specification.md#L27) | POST `/access-policies/simulations` | PERM-FAE-012 | FEAT-FAE-003, FEAT-FAE-009 |
| [API-FAE-018](../../06-modules/16-fair-access-engine/api-specification.md#L28) | GET `/access-policies/{policyId}/fairness-report` | PERM-FAE-013 | FEAT-FAE-009, FEAT-FAE-010 |
| [API-FAE-019](../../06-modules/16-fair-access-engine/api-specification.md#L29) | GET `/access-policies/{policyId}/audit-trail` | PERM-FAE-014 | FEAT-FAE-011 |
| [API-FAE-020](../../06-modules/16-fair-access-engine/api-specification.md#L30) | internal `FairAccessService.getOrderingKey` | UNKNOWN | FEAT-WRM-016, FEAT-FAE-001, FEAT-FAE-004, FEAT-FAE-005, FEAT-FAE-007, FEAT-FAE-019 |
| [API-FAE-021](../../06-modules/16-fair-access-engine/api-specification.md#L31) | internal `FairAccessService.checkEligibility` | UNKNOWN | FEAT-WRM-017, FEAT-FAE-002, FEAT-FAE-006, FEAT-FAE-014 |
| [API-FAE-022](../../06-modules/16-fair-access-engine/api-specification.md#L32) | internal `FairAccessService.planAdmissionBatch` | UNKNOWN | FEAT-WRM-016, FEAT-FAE-001, FEAT-FAE-005, FEAT-FAE-008 |
| [API-FAE-023](../../06-modules/16-fair-access-engine/api-specification.md#L33) | internal `FairAccessService.reserveQuota` / `releaseQuota` | UNKNOWN | FEAT-FAE-006 |
| [API-FAE-024](../../06-modules/16-fair-access-engine/api-specification.md#L34) | PUT `/events/{eventId}/purchase-limit-policy` | PERM-FAE-018 | FEAT-FAE-012, FEAT-FAE-013 |
| [API-FAE-025](../../06-modules/16-fair-access-engine/api-specification.md#L35) | GET `/events/{eventId}/purchase-limit-policy` | PERM-FAE-018, PERM-FAE-006 | FEAT-FAE-012, FEAT-FAE-013 |
| [API-FAE-026](../../06-modules/16-fair-access-engine/api-specification.md#L36) | GET `/me/purchase-allowance?eventId=` | PERM-FAE-019 | FEAT-FAE-012 |
| [API-FAE-027](../../06-modules/16-fair-access-engine/api-specification.md#L37) | internal `FairAccessService.reservePurchaseAllowance` / `releasePurchaseAllowance` | UNKNOWN | FEAT-FAE-012, FEAT-FAE-013, FEAT-FAE-017, FEAT-FAE-019 |
| [API-FAE-028](../../06-modules/16-fair-access-engine/api-specification.md#L38) | internal `FairAccessService.checkSessionAdmission` | UNKNOWN | FEAT-FAE-013, FEAT-FAE-017 |
| [API-FAE-029](../../06-modules/16-fair-access-engine/api-specification.md#L39) | POST `/sales-phases/{salesPhaseId}/entitlements` | PERM-FAE-020 | FEAT-FAE-014 |
| [API-FAE-030](../../06-modules/16-fair-access-engine/api-specification.md#L40) | GET `/sales-phases/{salesPhaseId}/entitlements` | PERM-FAE-020 | FEAT-FAE-014 |
| [API-FAE-031](../../06-modules/16-fair-access-engine/api-specification.md#L41) | POST `/entitlements/{entitlementId}/revoke` | PERM-FAE-020 | FEAT-FAE-014 |
| [API-FAE-032](../../06-modules/16-fair-access-engine/api-specification.md#L42) | internal `FairAccessService.reportRiskSignal` | UNKNOWN | FEAT-FAE-015 |
| [API-FAE-033](../../06-modules/16-fair-access-engine/api-specification.md#L43) | GET `/risk-assessments` | PERM-FAE-021 | FEAT-FAE-015, FEAT-FAE-016 |
| [API-FAE-034](../../06-modules/16-fair-access-engine/api-specification.md#L44) | GET `/risk-assessments/{assessmentId}` | PERM-FAE-021 | FEAT-FAE-016 |
| [API-FAE-035](../../06-modules/16-fair-access-engine/api-specification.md#L45) | POST `/risk-assessments/{assessmentId}/decisions` | PERM-FAE-022 | FEAT-FAE-016, FEAT-FAE-017 |
| [API-FAE-036](../../06-modules/16-fair-access-engine/api-specification.md#L46) | POST `/access-restrictions/{restrictionId}/lift` | PERM-FAE-023 | FEAT-FAE-017 |
| [API-FAE-037](../../06-modules/16-fair-access-engine/api-specification.md#L47) | GET `/me/access-status` | PERM-FAE-024 | FEAT-FAE-012, FEAT-FAE-017 |
| [API-FAE-038](../../06-modules/16-fair-access-engine/api-specification.md#L48) | POST `/me/verification-challenges/{challengeId}/responses` | PERM-FAE-025 | FEAT-FAE-017 |
| [API-FAE-039](../../06-modules/16-fair-access-engine/api-specification.md#L49) | POST `/me/appeals` | PERM-FAE-026 | FEAT-FAE-018 |
| [API-FAE-040](../../06-modules/16-fair-access-engine/api-specification.md#L50) | GET `/me/appeals` | PERM-FAE-027 | FEAT-FAE-018 |
| [API-FAE-041](../../06-modules/16-fair-access-engine/api-specification.md#L51) | GET `/appeals` | PERM-FAE-028 | FEAT-FAE-018 |
| [API-FAE-042](../../06-modules/16-fair-access-engine/api-specification.md#L52) | POST `/appeals/{appealId}/decisions` | PERM-FAE-028 | FEAT-FAE-018 |
| [API-FAE-043](../../06-modules/16-fair-access-engine/api-specification.md#L53) | GET `/risk-rule-sets` | PERM-FAE-029, PERM-FAE-021 | FEAT-FAE-015, FEAT-FAE-016 |
| [API-FAE-044](../../06-modules/16-fair-access-engine/api-specification.md#L54) | POST `/risk-rule-sets` | PERM-FAE-029 | FEAT-FAE-015, FEAT-FAE-016 |
| [API-FAE-045](../../06-modules/16-fair-access-engine/api-specification.md#L55) | POST `/risk-rule-sets/{ruleSetId}/activate` | PERM-FAE-029 | FEAT-FAE-015, FEAT-FAE-016 |
| [API-FAE-046](../../06-modules/16-fair-access-engine/api-specification.md#L56) | GET `/fairness-analytics/policy-comparisons` | PERM-FAE-030 | FEAT-FAE-020 |
| [API-FAE-047](../../06-modules/16-fair-access-engine/api-specification.md#L57) | GET `/events/{eventId}/fair-access-rules` | PERM-FAE-001 | FEAT-FAE-004, FEAT-FAE-008 |
| [API-FAE-048](../../06-modules/16-fair-access-engine/api-specification.md#L58) | POST `/me/appeals/{appealId}/escalation` | PERM-FAE-026 | FEAT-FAE-018 |
| [API-FRG-001](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L10) | POST `/performances/{performanceId}/fragmentation/snapshots` | PERM-FRG-002 | FEAT-FRG-001 |
| [API-FRG-002](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L11) | GET `/performances/{performanceId}/fragmentation/snapshots` | PERM-FRG-001 | FEAT-FRG-001 |
| [API-FRG-003](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L12) | GET `/fragmentation/snapshots/{snapshotId}` | PERM-FRG-001 | FEAT-FRG-001, FEAT-FRG-002 |
| [API-FRG-004](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L13) | GET `/performances/{performanceId}/fragmentation/latest` | PERM-FRG-001 | FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-007, FEAT-FRG-009 |
| [API-FRG-005](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L14) | GET `/fragmentation/snapshots/{snapshotId}/segments` | PERM-FRG-001 | FEAT-FRG-001, FEAT-FRG-002 |
| [API-FRG-006](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L15) | GET `/performances/{performanceId}/fragmentation/group-size-distribution` | PERM-FRG-005 | FEAT-FRG-003 |
| [API-FRG-007](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L16) | GET `/fragmentation/snapshots/{snapshotId}/forecast` | PERM-FRG-005 | FEAT-FRG-004, FEAT-FRG-005 |
| [API-FRG-008](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L17) | POST `/performances/{performanceId}/fragmentation/impact-evaluations` | PERM-FRG-004 | FEAT-FRG-006 |
| [API-FRG-009](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L18) | GET `/fragmentation/snapshots/{snapshotId}/heatmap` | PERM-FRG-003 | FEAT-FRG-007 |
| [API-FRG-010](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L19) | GET `/performances/{performanceId}/fragmentation/recommendations` | PERM-FRG-006 | FEAT-FRG-008 |
| [API-FRG-011](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L20) | POST `/fragmentation/recommendations/{recommendationId}/decisions` | PERM-FRG-007 | FEAT-FRG-008 |
| [API-FRG-012](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L21) | GET `/fragmentation/policies?scopeType=&scopeId=` | PERM-FRG-001 | FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-007 |
| [API-FRG-013](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L22) | PUT `/fragmentation/policies/{scopeType}/{scopeId}` | PERM-FRG-008 | FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-007, FEAT-FRG-008 |
| [API-FRG-014](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L23) | GET `/fragmentation/snapshots/{snapshotId}/export?format=csv` | PERM-FRG-009 | FEAT-FRG-005 |
| [API-FRG-015](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L24) | GET `/fragmentation/snapshots/{snapshotId}/zones?zoneType=SECTION\\|TIER` | PERM-FRG-001 | FEAT-FRG-001, FEAT-FRG-009 |
| [API-FRG-016](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L25) | GET `/fragmentation/snapshots/{snapshotId}/rows?split=true` | PERM-FRG-001 | FEAT-FRG-001 |
| [API-FRG-017](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L26) | GET `/performances/{performanceId}/fragmentation/group-demand-forecast` | PERM-FRG-005 | FEAT-FRG-003 |
| [API-FRG-018](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L27) | POST `/performances/{performanceId}/fragmentation/option-comparisons` | PERM-FRG-004 | FEAT-FRG-006 |
| [API-FRG-019](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L28) | POST `/performances/{performanceId}/fragmentation/alternatives` | PERM-FRG-004 | FEAT-FRG-011 |
| [API-FRG-020](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L29) | GET `/fragmentation/alerts?performanceId=&eventId=&status=` | PERM-FRG-010 | FEAT-FRG-010 |
| [API-FRG-021](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L30) | POST `/fragmentation/alerts/{alertId}/acknowledgements` | PERM-FRG-011 | FEAT-FRG-010 |
| [API-FRG-022](../../06-modules/17-predictive-seat-fragmentation/api-specification.md#L31) | GET `/fragmentation/comparisons?baseSnapshotId=&targetSnapshotId=&zoneType=` | PERM-FRG-001, PERM-FRG-005 | FEAT-FRG-012 |
| [API-GSO-001](../../06-modules/15-global-seat-optimization/api-specification.md#L11) | POST `/performances/{performanceId}/allocation-requests` | PERM-GSO-001 | FEAT-GSO-001, FEAT-GSO-006, FEAT-GSO-008 |
| [API-GSO-002](../../06-modules/15-global-seat-optimization/api-specification.md#L12) | DELETE `/me/allocation-requests/{itemId}` | PERM-GSO-002 | FEAT-GSO-001 |
| [API-GSO-003](../../06-modules/15-global-seat-optimization/api-specification.md#L13) | GET `/me/allocation-requests/{itemId}` | PERM-GSO-003 | FEAT-GSO-013 |
| [API-GSO-004](../../06-modules/15-global-seat-optimization/api-specification.md#L14) | POST `/me/allocation-requests/{itemId}/accept` | PERM-GSO-004 | FEAT-GSO-013 |
| [API-GSO-005](../../06-modules/15-global-seat-optimization/api-specification.md#L15) | POST `/me/allocation-requests/{itemId}/decline` | PERM-GSO-004 | FEAT-GSO-013 |
| [API-GSO-006](../../06-modules/15-global-seat-optimization/api-specification.md#L16) | POST `/allocation-batches` | PERM-GSO-005 | FEAT-GSO-001, FEAT-GSO-016 |
| [API-GSO-007](../../06-modules/15-global-seat-optimization/api-specification.md#L17) | PATCH `/allocation-batches/{batchId}` | PERM-GSO-006 | FEAT-GSO-001, FEAT-GSO-004, FEAT-GSO-005, FEAT-GSO-006, FEAT-GSO-007, FEAT-GSO-009, FEAT-GSO-011, FEAT-GSO-016 |
| [API-GSO-008](../../06-modules/15-global-seat-optimization/api-specification.md#L18) | POST `/allocation-batches/{batchId}/open` | PERM-GSO-007 | FEAT-GSO-001 |
| [API-GSO-009](../../06-modules/15-global-seat-optimization/api-specification.md#L19) | POST `/allocation-batches/{batchId}/close` | PERM-GSO-008 | FEAT-GSO-001 |
| [API-GSO-010](../../06-modules/15-global-seat-optimization/api-specification.md#L20) | GET `/allocation-batches/{batchId}` | PERM-GSO-009 | FEAT-GSO-003, FEAT-GSO-004, FEAT-GSO-005, FEAT-GSO-007, FEAT-GSO-009, FEAT-GSO-016 |
| [API-GSO-011](../../06-modules/15-global-seat-optimization/api-specification.md#L21) | GET `/allocation-batches?performanceId=&status=&type=&cursor=&limit=` | PERM-GSO-009 | FEAT-GSO-003 |
| [API-GSO-012](../../06-modules/15-global-seat-optimization/api-specification.md#L22) | GET `/allocation-batches/{batchId}/items?status=&cursor=&limit=` | PERM-GSO-009 | FEAT-GSO-003 |
| [API-GSO-013](../../06-modules/15-global-seat-optimization/api-specification.md#L23) | POST `/allocation-batches/{batchId}/approve` | PERM-GSO-010 | FEAT-GSO-008, FEAT-GSO-012 |
| [API-GSO-014](../../06-modules/15-global-seat-optimization/api-specification.md#L24) | POST `/allocation-batches/{batchId}/cancel` | PERM-GSO-011 | FEAT-GSO-012 |
| [API-GSO-015](../../06-modules/15-global-seat-optimization/api-specification.md#L25) | POST `/allocation-batches/{batchId}/force-fallback` | PERM-GSO-012 | FEAT-GSO-011 |
| [API-GSO-016](../../06-modules/15-global-seat-optimization/api-specification.md#L26) | GET `/allocation-batches/{batchId}/runs` | PERM-GSO-009 | FEAT-GSO-002, FEAT-GSO-003 |
| [API-GSO-017](../../06-modules/15-global-seat-optimization/api-specification.md#L27) | POST `/allocation-dry-runs` | PERM-GSO-013 | FEAT-GSO-010, FEAT-GSO-018 |
| [API-GSO-018](../../06-modules/15-global-seat-optimization/api-specification.md#L28) | GET `/allocation-dry-runs/{dryRunId}/comparison` | PERM-GSO-014 | FEAT-GSO-010, FEAT-GSO-018 |
| [API-GSO-019](../../06-modules/15-global-seat-optimization/api-specification.md#L29) | GET `/admin/allocation-solver-limits` | PERM-GSO-015 | FEAT-GSO-011 |
| [API-GSO-020](../../06-modules/15-global-seat-optimization/api-specification.md#L30) | PUT `/admin/allocation-solver-limits` | PERM-GSO-015 | FEAT-GSO-011 |
| [API-GSO-021](../../06-modules/15-global-seat-optimization/api-specification.md#L31) | GET `/performances/{performanceId}/allocation-analysis/inventory?tierIds=&groupBy=` | PERM-GSO-016 | FEAT-GSO-014 |
| [API-GSO-022](../../06-modules/15-global-seat-optimization/api-specification.md#L32) | GET `/performances/{performanceId}/allocation-analysis/demand?sources=&historyScope=&tierIds=` | PERM-GSO-016 | FEAT-GSO-015 |
| [API-GSO-023](../../06-modules/15-global-seat-optimization/api-specification.md#L33) | GET `/allocation-objective-profiles?eventId=&status=&cursor=&limit=` | PERM-GSO-018 | FEAT-GSO-017 |
| [API-GSO-024](../../06-modules/15-global-seat-optimization/api-specification.md#L34) | POST `/allocation-objective-profiles` | PERM-GSO-017 | FEAT-GSO-005, FEAT-GSO-016, FEAT-GSO-017 |
| [API-GSO-025](../../06-modules/15-global-seat-optimization/api-specification.md#L35) | PUT `/allocation-objective-profiles/{profileId}` | PERM-GSO-017 | FEAT-GSO-017 |
| [API-GSO-026](../../06-modules/15-global-seat-optimization/api-specification.md#L36) | POST `/allocation-dry-runs/{dryRunId}/apply` | PERM-GSO-005 | FEAT-GSO-018 |
| [API-GSO-027](../../06-modules/15-global-seat-optimization/api-specification.md#L37) | GET `/allocation-batches/{batchId}/evaluation` | PERM-GSO-019 | FEAT-GSO-019 |
| [API-LAB-001](../../06-modules/13-performance-laboratory/api-specification.md#L11) | POST `/api/v1/lab/scenarios` | PERM-LAB-001 | FEAT-LAB-001, FEAT-LAB-013 |
| [API-LAB-002](../../06-modules/13-performance-laboratory/api-specification.md#L12) | GET `/api/v1/lab/scenarios` | PERM-LAB-002 | FEAT-LAB-001 |
| [API-LAB-003](../../06-modules/13-performance-laboratory/api-specification.md#L13) | GET `/api/v1/lab/scenarios/{scenarioId}` | PERM-LAB-002 | FEAT-LAB-001 |
| [API-LAB-004](../../06-modules/13-performance-laboratory/api-specification.md#L14) | PATCH `/api/v1/lab/scenarios/{scenarioId}` | PERM-LAB-003 | FEAT-LAB-001, FEAT-LAB-013 |
| [API-LAB-005](../../06-modules/13-performance-laboratory/api-specification.md#L15) | POST `/api/v1/lab/scenarios/{scenarioId}/archive` | PERM-LAB-004 | FEAT-LAB-001 |
| [API-LAB-006](../../06-modules/13-performance-laboratory/api-specification.md#L16) | POST `/api/v1/lab/datasets` | PERM-LAB-005 | FEAT-LAB-002 |
| [API-LAB-007](../../06-modules/13-performance-laboratory/api-specification.md#L17) | GET `/api/v1/lab/datasets`, `/api/v1/lab/datasets/{datasetId}` | PERM-LAB-002 | FEAT-LAB-002 |
| [API-LAB-008](../../06-modules/13-performance-laboratory/api-specification.md#L18) | POST `/api/v1/lab/datasets/{datasetId}/purge` | PERM-LAB-006 | FEAT-LAB-002 |
| [API-LAB-009](../../06-modules/13-performance-laboratory/api-specification.md#L19) | POST `/api/v1/lab/runs` | PERM-LAB-007 | FEAT-LAB-003, FEAT-LAB-004, FEAT-LAB-005, FEAT-LAB-006, FEAT-LAB-007, FEAT-LAB-008, FEAT-LAB-009, FEAT-LAB-014, FEAT-LAB-015 |
| [API-LAB-010](../../06-modules/13-performance-laboratory/api-specification.md#L20) | GET `/api/v1/lab/runs` | PERM-LAB-010 | FEAT-LAB-003, FEAT-LAB-010 |
| [API-LAB-011](../../06-modules/13-performance-laboratory/api-specification.md#L21) | GET `/api/v1/lab/runs/{runId}` | PERM-LAB-010 | FEAT-LAB-003, FEAT-LAB-010 |
| [API-LAB-012](../../06-modules/13-performance-laboratory/api-specification.md#L22) | POST `/api/v1/lab/runs/{runId}/abort` | PERM-LAB-009 | FEAT-LAB-003 |
| [API-LAB-013](../../06-modules/13-performance-laboratory/api-specification.md#L23) | POST `/api/v1/lab/runs/{runId}/approval` | PERM-LAB-008 | FEAT-LAB-004, FEAT-LAB-006, FEAT-LAB-008 |
| [API-LAB-014](../../06-modules/13-performance-laboratory/api-specification.md#L24) | GET `/api/v1/lab/runs/{runId}/metrics` | PERM-LAB-010 | FEAT-LAB-005, FEAT-LAB-006, FEAT-LAB-010 |
| [API-LAB-015](../../06-modules/13-performance-laboratory/api-specification.md#L25) | POST `/api/v1/lab/runs/{runId}/runner-events` | PERM-LAB-015 | FEAT-LAB-003, FEAT-LAB-007, FEAT-LAB-008, FEAT-LAB-009, FEAT-LAB-010, FEAT-LAB-016 |
| [API-LAB-016](../../06-modules/13-performance-laboratory/api-specification.md#L26) | POST `/api/v1/lab/comparisons` | PERM-LAB-011 | FEAT-LAB-011 |
| [API-LAB-017](../../06-modules/13-performance-laboratory/api-specification.md#L27) | GET `/api/v1/lab/runs/{runId}/report?format=md\\|json\\|csv` | PERM-LAB-012 | FEAT-LAB-012 |
| [API-LAB-018](../../06-modules/13-performance-laboratory/api-specification.md#L28) | POST `/api/v1/lab/runs/{runId}/baseline` | PERM-LAB-013 | FEAT-LAB-011 |
| [API-LAB-019](../../06-modules/13-performance-laboratory/api-specification.md#L29) | GET `/api/v1/lab/environments` | PERM-LAB-002 | FEAT-LAB-003 |
| [API-LAB-020](../../06-modules/13-performance-laboratory/api-specification.md#L30) | GET `/api/v1/lab/settings` | PERM-LAB-014 | FEAT-LAB-001 |
| [API-LAB-021](../../06-modules/13-performance-laboratory/api-specification.md#L31) | PUT `/api/v1/lab/settings` | PERM-LAB-014 | FEAT-LAB-001 |
| [API-LAB-022](../../06-modules/13-performance-laboratory/api-specification.md#L32) | GET `/api/v1/lab/personas` | PERM-LAB-002 | FEAT-LAB-013 |
| [API-LAB-023](../../06-modules/13-performance-laboratory/api-specification.md#L33) | GET `/api/v1/lab/runs/{runId}/correctness` | PERM-LAB-010 | FEAT-LAB-016 |
| [API-LAB-024](../../06-modules/13-performance-laboratory/api-specification.md#L34) | GET `/api/v1/lab/correctness-summary` | PERM-LAB-010 | FEAT-LAB-016 |
| [API-LAB-025](../../06-modules/13-performance-laboratory/api-specification.md#L35) | GET `/api/v1/lab/runs/{runId}/scalability` | PERM-LAB-010 | FEAT-LAB-014 |
| [API-LAB-026](../../06-modules/13-performance-laboratory/api-specification.md#L36) | POST `/api/v1/lab/comparisons/export` | PERM-LAB-011, PERM-LAB-012 | FEAT-LAB-011 |
| [API-LAB-027](../../06-modules/13-performance-laboratory/api-specification.md#L37) | GET `/api/v1/lab/faults` | PERM-LAB-002 | FEAT-LAB-008, FEAT-LAB-015 |
| [API-MAP-001](../../06-modules/03-seat-map-engine/api-specification.md#L10) | POST `/venues/{venueId}/seat-maps` (trống / từ mẫu / nhân bản) | PERM-MAP-001 | FEAT-MAP-001, FEAT-MAP-002, FEAT-MAP-026 |
| [API-MAP-002](../../06-modules/03-seat-map-engine/api-specification.md#L11) | GET `/venues/{venueId}/seat-maps` | PERM-MAP-002 | FEAT-MAP-019 |
| [API-MAP-003](../../06-modules/03-seat-map-engine/api-specification.md#L12) | GET `/seat-maps/{seatMapId}` (kèm lịch sử version) | PERM-MAP-002 | FEAT-MAP-019 |
| [API-MAP-004](../../06-modules/03-seat-map-engine/api-specification.md#L13) | POST `/seat-maps/{seatMapId}/versions` (clone hoặc khôi phục thành draft) | PERM-MAP-003 | FEAT-MAP-019, FEAT-MAP-034 |
| [API-MAP-005](../../06-modules/03-seat-map-engine/api-specification.md#L14) | GET `/seat-map-versions/{versionId}` (layout đầy đủ) | PERM-MAP-002 | FEAT-MAP-021 |
| [API-MAP-006](../../06-modules/03-seat-map-engine/api-specification.md#L15) | POST `/seat-map-versions/{versionId}/commands` | PERM-MAP-003 | FEAT-MAP-001, FEAT-MAP-002, FEAT-MAP-003, FEAT-MAP-004, FEAT-MAP-005, FEAT-MAP-007, FEAT-MAP-008, FEAT-MAP-009, FEAT-MAP-010, FEAT-MAP-011, FEAT-MAP-012, FEAT-MAP-014, FEAT-MAP-015, FEAT-MAP-016, FEAT-MAP-017, FEAT-MAP-026, FEAT-MAP-027, FEAT-MAP-028, FEAT-MAP-029, FEAT-MAP-030, FEAT-MAP-031, FEAT-MAP-032 |
| [API-MAP-007](../../06-modules/03-seat-map-engine/api-specification.md#L16) | POST `/seat-map-versions/{versionId}/rows:generate` | PERM-MAP-003 | FEAT-MAP-003, FEAT-MAP-004, FEAT-MAP-006, FEAT-MAP-011 |
| [API-MAP-008](../../06-modules/03-seat-map-engine/api-specification.md#L17) | POST `/seat-map-versions/{versionId}/renumber` | PERM-MAP-003 | FEAT-MAP-005 |
| [API-MAP-009](../../06-modules/03-seat-map-engine/api-specification.md#L18) | POST `/seat-map-versions/{versionId}/validate` | PERM-MAP-002 | FEAT-MAP-010, FEAT-MAP-018, FEAT-MAP-033, FEAT-MAP-038 |
| [API-MAP-010](../../06-modules/03-seat-map-engine/api-specification.md#L19) | POST `/seat-map-versions/{versionId}/publish` | PERM-MAP-005 | FEAT-MAP-023 |
| [API-MAP-011](../../06-modules/03-seat-map-engine/api-specification.md#L20) | POST `/seat-map-versions/{versionId}/archive` | PERM-MAP-006 | FEAT-MAP-019 |
| [API-MAP-012](../../06-modules/03-seat-map-engine/api-specification.md#L21) | DELETE `/seat-map-versions/{versionId}` | PERM-MAP-004 | FEAT-MAP-019 |
| [API-MAP-013](../../06-modules/03-seat-map-engine/api-specification.md#L22) | POST `/seat-maps/{seatMapId}/imports` | PERM-MAP-007 | FEAT-MAP-020 |
| [API-MAP-014](../../06-modules/03-seat-map-engine/api-specification.md#L23) | GET `/seat-map-versions/{versionId}/export` | PERM-MAP-008 | FEAT-MAP-020 |
| [API-MAP-015](../../06-modules/03-seat-map-engine/api-specification.md#L24) | GET `/seat-map-versions/{versionId}/diff?baseVersionId=` | PERM-MAP-002 | FEAT-MAP-019, FEAT-MAP-034 |
| [API-MAP-016](../../06-modules/03-seat-map-engine/api-specification.md#L25) | GET `/performances/{performanceId}/seat-map` | PERM-MAP-009 | FEAT-MAP-024, FEAT-MAP-036, FEAT-MAP-037, FEAT-MAP-038, FEAT-MAP-039 |
| [API-MAP-017](../../06-modules/03-seat-map-engine/api-specification.md#L26) | GET `/performances/{performanceId}/seat-map/heatmap?metric=` | PERM-MAP-010 | FEAT-MAP-022 |
| [API-MAP-018](../../06-modules/03-seat-map-engine/api-specification.md#L27) | POST `/seat-map-versions/{versionId}/impact-assessments` | PERM-MAP-011 | FEAT-MAP-025 |
| [API-MAP-019](../../06-modules/03-seat-map-engine/api-specification.md#L28) | — Port nội bộ `SeatMapQueryPort` (in-process) | UNKNOWN | FEAT-MAP-024, FEAT-MAP-025, FEAT-MAP-031, FEAT-MAP-032, FEAT-MAP-033 |
| [API-MAP-020](../../06-modules/03-seat-map-engine/api-specification.md#L29) | GET/PUT `/admin/seat-map-policies` | PERM-MAP-012 | UNKNOWN |
| [API-MAP-021](../../06-modules/03-seat-map-engine/api-specification.md#L30) | GET `/seat-map-templates?venueId=` | PERM-MAP-001 | FEAT-MAP-026 |
| [API-MAP-022](../../06-modules/03-seat-map-engine/api-specification.md#L31) | PATCH `/seat-maps/{seatMapId}` (tên, mô tả, `isTemplate`) | PERM-MAP-013 | FEAT-MAP-026 |
| [API-MAP-023](../../06-modules/03-seat-map-engine/api-specification.md#L32) | GET `/performances/{performanceId}/seat-map/readiness` | PERM-MAP-002 | FEAT-MAP-033 |
| [API-MAP-024](../../06-modules/03-seat-map-engine/api-specification.md#L33) | GET `/seat-map-versions/{versionId}/revisions` | PERM-MAP-014 | FEAT-MAP-035 |
| [API-MAP-025](../../06-modules/03-seat-map-engine/api-specification.md#L34) | POST `/seat-map-versions/{versionId}/change-requests` | PERM-MAP-015 | FEAT-MAP-025 |
| [API-MAP-026](../../06-modules/03-seat-map-engine/api-specification.md#L35) | GET `/seat-map-change-requests/{changeRequestId}`, `/seat-maps/{seatMapId}/change-requests` | PERM-MAP-002 | FEAT-MAP-025 |
| [API-MAP-027](../../06-modules/03-seat-map-engine/api-specification.md#L36) | POST `/seat-map-change-requests/{changeRequestId}/cancel` | PERM-MAP-016 | FEAT-MAP-025 |
| [API-OPS-001](../../06-modules/14-infrastructure-devops/api-specification.md#L10) | GET `/api/v1/health/live` | UNKNOWN | FEAT-OPS-011 |
| [API-OPS-002](../../06-modules/14-infrastructure-devops/api-specification.md#L11) | GET `/api/v1/health/ready` | UNKNOWN | FEAT-OPS-004, FEAT-OPS-011 |
| [API-OPS-003](../../06-modules/14-infrastructure-devops/api-specification.md#L12) | GET `/api/v1/ops/health` | PERM-OPS-001 | FEAT-OPS-009, FEAT-OPS-011, FEAT-OPS-020 |
| [API-OPS-004](../../06-modules/14-infrastructure-devops/api-specification.md#L13) | GET `/metrics` (cổng nội bộ 9464) | UNKNOWN | FEAT-OPS-009 |
| [API-OPS-005](../../06-modules/14-infrastructure-devops/api-specification.md#L14) | GET `/api/v1/ops/jobs` | PERM-OPS-002 | FEAT-OPS-007, FEAT-OPS-020 |
| [API-OPS-006](../../06-modules/14-infrastructure-devops/api-specification.md#L15) | GET `/api/v1/ops/jobs/{jobId}` | PERM-OPS-002 | FEAT-OPS-007, FEAT-OPS-020 |
| [API-OPS-007](../../06-modules/14-infrastructure-devops/api-specification.md#L16) | POST `/api/v1/ops/jobs/{jobId}/retry` | PERM-OPS-003 | FEAT-OPS-007, FEAT-OPS-020 |
| [API-OPS-008](../../06-modules/14-infrastructure-devops/api-specification.md#L17) | GET `/api/v1/ops/queues` | PERM-OPS-002 | FEAT-OPS-006, FEAT-OPS-007, FEAT-OPS-020 |
| [API-OPS-009](../../06-modules/14-infrastructure-devops/api-specification.md#L18) | GET `/api/v1/ops/system/dashboard` | PERM-OPS-001 | FEAT-OPS-018, FEAT-OPS-020 |
| [API-OPS-010](../../06-modules/14-infrastructure-devops/api-specification.md#L19) | GET `/api/v1/admin/feature-flags` | PERM-OPS-004 | FEAT-OPS-020, FEAT-OPS-022 |
| [API-OPS-011](../../06-modules/14-infrastructure-devops/api-specification.md#L20) | PATCH `/api/v1/admin/feature-flags/{flagKey}` | PERM-OPS-005 | FEAT-OPS-020, FEAT-OPS-022 |
| [API-OPS-012](../../06-modules/14-infrastructure-devops/api-specification.md#L21) | GET `/api/v1/feature-flags/public` | UNKNOWN | FEAT-OPS-022 |
| [API-OPS-013](../../06-modules/14-infrastructure-devops/api-specification.md#L22) | GET `/api/v1/admin/maintenance-windows` | PERM-OPS-004 | FEAT-OPS-020, FEAT-OPS-023 |
| [API-OPS-014](../../06-modules/14-infrastructure-devops/api-specification.md#L23) | POST `/api/v1/admin/maintenance-windows` | PERM-OPS-006 | FEAT-OPS-020, FEAT-OPS-023 |
| [API-OPS-015](../../06-modules/14-infrastructure-devops/api-specification.md#L24) | POST `/api/v1/admin/maintenance-windows/{windowId}/cancel` | PERM-OPS-006 | FEAT-OPS-020, FEAT-OPS-023 |
| [API-OPS-016](../../06-modules/14-infrastructure-devops/api-specification.md#L25) | POST `/api/v1/admin/maintenance-windows/{windowId}/complete` | PERM-OPS-006 | FEAT-OPS-020, FEAT-OPS-023 |
| [API-OPS-017](../../06-modules/14-infrastructure-devops/api-specification.md#L26) | GET `/api/v1/system/status` | UNKNOWN | FEAT-OPS-023 |
| [API-OPS-018](../../06-modules/14-infrastructure-devops/api-specification.md#L27) | GET `/api/v1/admin/system-limits` | PERM-OPS-004 | FEAT-OPS-019, FEAT-OPS-020, FEAT-OPS-024 |
| [API-OPS-019](../../06-modules/14-infrastructure-devops/api-specification.md#L28) | PATCH `/api/v1/admin/system-limits/{limitKey}` | PERM-OPS-007 | FEAT-OPS-019, FEAT-OPS-020, FEAT-OPS-024 |
| [API-OPS-020](../../06-modules/14-infrastructure-devops/api-specification.md#L29) | GET `/api/v1/admin/notification-templates` | PERM-OPS-008 | FEAT-OPS-020, FEAT-OPS-028 |
| [API-OPS-021](../../06-modules/14-infrastructure-devops/api-specification.md#L30) | POST `/api/v1/admin/notification-templates/{templateCode}/versions` | PERM-OPS-009 | FEAT-OPS-020, FEAT-OPS-028 |
| [API-OPS-022](../../06-modules/14-infrastructure-devops/api-specification.md#L31) | POST `/api/v1/admin/notification-templates/{templateCode}/versions/{versionId}/activate` | PERM-OPS-009 | FEAT-OPS-020, FEAT-OPS-028 |
| [API-OPS-023](../../06-modules/14-infrastructure-devops/api-specification.md#L32) | POST `/api/v1/admin/notification-templates/{templateCode}/preview` | PERM-OPS-008 | FEAT-OPS-020, FEAT-OPS-028 |
| [API-OPS-024](../../06-modules/14-infrastructure-devops/api-specification.md#L33) | GET `/api/v1/me/notifications` | PERM-OPS-010 | FEAT-OPS-029 |
| [API-OPS-025](../../06-modules/14-infrastructure-devops/api-specification.md#L34) | POST `/api/v1/me/notifications/{notificationId}/read` | PERM-OPS-011 | FEAT-OPS-029 |
| [API-OPS-026](../../06-modules/14-infrastructure-devops/api-specification.md#L35) | POST `/api/v1/me/notifications/read-all` | PERM-OPS-011 | FEAT-OPS-029 |
| [API-OPS-027](../../06-modules/14-infrastructure-devops/api-specification.md#L36) | GET `/api/v1/ops/notifications/deliveries` | PERM-OPS-012 | FEAT-OPS-020, FEAT-OPS-026 |
| [API-OPS-028](../../06-modules/14-infrastructure-devops/api-specification.md#L37) | POST `/api/v1/ops/notifications/deliveries/{deliveryId}/resend` | PERM-OPS-013 | FEAT-OPS-020, FEAT-OPS-026 |
| [API-OPS-029](../../06-modules/14-infrastructure-devops/api-specification.md#L38) | GET `/api/v1/ops/system/recovery-runs` | PERM-OPS-014 | FEAT-OPS-020, FEAT-OPS-025 |
| [API-PAY-001](../../06-modules/08-wallet-payment/api-specification.md#L12) | GET `/wallets/me` | PERM-PAY-001 | FEAT-PAY-001, FEAT-PAY-014 |
| [API-PAY-002](../../06-modules/08-wallet-payment/api-specification.md#L13) | POST `/wallets/me/topups` | PERM-PAY-002 | FEAT-PAY-001, FEAT-PAY-019 |
| [API-PAY-003](../../06-modules/08-wallet-payment/api-specification.md#L14) | GET `/wallets/me/transactions` | PERM-PAY-001 | FEAT-PAY-012 |
| [API-PAY-004](../../06-modules/08-wallet-payment/api-specification.md#L15) | POST `/orders/{orderId}/payments` | PERM-PAY-003 | FEAT-PAY-002, FEAT-PAY-016, FEAT-PAY-017 |
| [API-PAY-005](../../06-modules/08-wallet-payment/api-specification.md#L16) | GET `/payments/{paymentId}` | PERM-PAY-004 | FEAT-PAY-002, FEAT-PAY-017, FEAT-PAY-018 |
| [API-PAY-006](../../06-modules/08-wallet-payment/api-specification.md#L17) | POST `/payments/simulator/callbacks` | UNKNOWN | FEAT-PAY-001, FEAT-PAY-002 |
| [API-PAY-007](../../06-modules/08-wallet-payment/api-specification.md#L18) | GET `/payments` | PERM-PAY-005 | FEAT-PAY-012 |
| [API-PAY-008](../../06-modules/08-wallet-payment/api-specification.md#L19) | POST `/orders/{orderId}/refund-requests` | PERM-PAY-008 | FEAT-PAY-005, FEAT-PAY-006, FEAT-TKT-017 |
| [API-PAY-009](../../06-modules/08-wallet-payment/api-specification.md#L20) | POST `/refunds` | PERM-PAY-009 | FEAT-PAY-005, FEAT-PAY-006 |
| [API-PAY-010](../../06-modules/08-wallet-payment/api-specification.md#L21) | POST `/refunds/{refundId}/approve` | PERM-PAY-010 | FEAT-PAY-005, FEAT-PAY-006 |
| [API-PAY-011](../../06-modules/08-wallet-payment/api-specification.md#L22) | POST `/refunds/{refundId}/reject` | PERM-PAY-010 | FEAT-PAY-005 |
| [API-PAY-012](../../06-modules/08-wallet-payment/api-specification.md#L23) | GET `/refunds` | PERM-PAY-011 | FEAT-PAY-005, FEAT-PAY-012 |
| [API-PAY-013](../../06-modules/08-wallet-payment/api-specification.md#L24) | GET `/refunds/{refundId}` | PERM-PAY-011 | FEAT-PAY-005, FEAT-PAY-021 |
| [API-PAY-014](../../06-modules/08-wallet-payment/api-specification.md#L25) | POST `/refund-batches` | PERM-PAY-013 | FEAT-PAY-007 |
| [API-PAY-015](../../06-modules/08-wallet-payment/api-specification.md#L26) | POST `/refund-batches/{batchId}/approve` | PERM-PAY-014 | FEAT-PAY-007 |
| [API-PAY-016](../../06-modules/08-wallet-payment/api-specification.md#L27) | POST `/refund-batches/{batchId}/pause` | PERM-PAY-015 | FEAT-PAY-007 |
| [API-PAY-017](../../06-modules/08-wallet-payment/api-specification.md#L28) | POST `/refund-batches/{batchId}/resume` | PERM-PAY-015 | FEAT-PAY-007 |
| [API-PAY-018](../../06-modules/08-wallet-payment/api-specification.md#L29) | GET `/refund-batches/{batchId}` | PERM-PAY-012 | FEAT-PAY-007 |
| [API-PAY-019](../../06-modules/08-wallet-payment/api-specification.md#L30) | GET `/fee-policies/quote` | UNKNOWN | FEAT-PAY-008 |
| [API-PAY-020](../../06-modules/08-wallet-payment/api-specification.md#L31) | PUT `/admin/fee-policies/{feeType}` | PERM-PAY-019 | FEAT-PAY-008 |
| [API-PAY-021](../../06-modules/08-wallet-payment/api-specification.md#L32) | Internal `TransferFeeService.hold / capture / release / refund` | UNKNOWN | FEAT-PAY-009 |
| [API-PAY-022](../../06-modules/08-wallet-payment/api-specification.md#L33) | GET `/ledger/accounts` | PERM-PAY-020 | FEAT-PAY-010, FEAT-PAY-022 |
| [API-PAY-023](../../06-modules/08-wallet-payment/api-specification.md#L34) | GET `/ledger/journal-entries` | PERM-PAY-020 | FEAT-PAY-010 |
| [API-PAY-024](../../06-modules/08-wallet-payment/api-specification.md#L35) | GET `/ledger/trial-balance` | PERM-PAY-020 | FEAT-PAY-010 |
| [API-PAY-025](../../06-modules/08-wallet-payment/api-specification.md#L36) | POST `/reconciliation-runs` | PERM-PAY-021 | FEAT-PAY-011 |
| [API-PAY-026](../../06-modules/08-wallet-payment/api-specification.md#L37) | GET `/reconciliation-runs/{runId}` | PERM-PAY-022 | FEAT-PAY-011 |
| [API-PAY-027](../../06-modules/08-wallet-payment/api-specification.md#L38) | POST `/reconciliation-items/{itemId}/resolution` | PERM-PAY-023 | FEAT-PAY-011 |
| [API-PAY-028](../../06-modules/08-wallet-payment/api-specification.md#L39) | POST `/reconciliation-items/{itemId}/resolution/approve` | PERM-PAY-024 | FEAT-PAY-011 |
| [API-PAY-029](../../06-modules/08-wallet-payment/api-specification.md#L40) | GET `/escrows` | PERM-PAY-016 | FEAT-PAY-003, FEAT-PAY-004 |
| [API-PAY-030](../../06-modules/08-wallet-payment/api-specification.md#L41) | POST `/escrows/{performanceId}/freeze` | PERM-PAY-017 | FEAT-PAY-003 |
| [API-PAY-031](../../06-modules/08-wallet-payment/api-specification.md#L42) | POST `/escrows/{performanceId}/unfreeze` | PERM-PAY-017 | FEAT-PAY-003 |
| [API-PAY-032](../../06-modules/08-wallet-payment/api-specification.md#L43) | GET `/ops/payments/stuck` | PERM-PAY-007 | FEAT-PAY-013 |
| [API-PAY-033](../../06-modules/08-wallet-payment/api-specification.md#L44) | POST `/ops/payments/{paymentId}/recover` | PERM-PAY-007 | FEAT-PAY-013 |
| [API-PAY-034](../../06-modules/08-wallet-payment/api-specification.md#L45) | POST `/ops/refunds/{refundId}/retry` | PERM-PAY-007 | FEAT-PAY-013 |
| [API-PAY-035](../../06-modules/08-wallet-payment/api-specification.md#L46) | GET `/refund-batches` | PERM-PAY-012 | FEAT-PAY-007 |
| [API-PAY-036](../../06-modules/08-wallet-payment/api-specification.md#L47) | POST `/wallets/me` | PERM-PAY-001 | FEAT-PAY-014 |
| [API-PAY-037](../../06-modules/08-wallet-payment/api-specification.md#L48) | GET `/wallets/me/holds` | PERM-PAY-001 | FEAT-PAY-014 |
| [API-PAY-038](../../06-modules/08-wallet-payment/api-specification.md#L49) | GET `/wallets` | PERM-PAY-025 | FEAT-PAY-015 |
| [API-PAY-039](../../06-modules/08-wallet-payment/api-specification.md#L50) | POST `/wallets/{walletId}/lock` | PERM-PAY-026 | FEAT-PAY-015 |
| [API-PAY-040](../../06-modules/08-wallet-payment/api-specification.md#L51) | POST `/wallets/{walletId}/unlock` | PERM-PAY-026 | FEAT-PAY-015 |
| [API-PAY-041](../../06-modules/08-wallet-payment/api-specification.md#L52) | POST `/payments/{paymentId}/confirm` | PERM-PAY-003 | FEAT-PAY-017 |
| [API-PAY-042](../../06-modules/08-wallet-payment/api-specification.md#L53) | POST `/payments/{paymentId}/cancel` | PERM-PAY-003 | FEAT-PAY-017 |
| [API-PAY-043](../../06-modules/08-wallet-payment/api-specification.md#L54) | GET `/receipts` | PERM-PAY-004 | FEAT-PAY-019 |
| [API-PAY-044](../../06-modules/08-wallet-payment/api-specification.md#L55) | GET `/receipts/{receiptNo}` | PERM-PAY-004 | FEAT-PAY-019 |
| [API-PAY-045](../../06-modules/08-wallet-payment/api-specification.md#L56) | GET `/orders/{orderId}/refund-eligibility` | PERM-PAY-008 | FEAT-PAY-020 |
| [API-PAY-046](../../06-modules/08-wallet-payment/api-specification.md#L57) | GET `/events/{eventId}/cancellation-fee-policy` | UNKNOWN | FEAT-PAY-020 |
| [API-PAY-047](../../06-modules/08-wallet-payment/api-specification.md#L58) | PUT `/events/{eventId}/cancellation-fee-policy` | PERM-PAY-027 | FEAT-PAY-020 |
| [API-PAY-048](../../06-modules/08-wallet-payment/api-specification.md#L59) | GET `/finance/dashboards/refunds` | PERM-PAY-012 | FEAT-PAY-021 |
| [API-PAY-049](../../06-modules/08-wallet-payment/api-specification.md#L60) | POST `/ledger/rebuild-runs` | PERM-PAY-028 | FEAT-PAY-022 |
| [API-PAY-050](../../06-modules/08-wallet-payment/api-specification.md#L61) | GET `/ledger/rebuild-runs/{runId}` | PERM-PAY-020 | FEAT-PAY-022 |
| [API-PAY-051](../../06-modules/08-wallet-payment/api-specification.md#L62) | GET `/ledger/accounts/{accountId}` | PERM-PAY-020 | FEAT-PAY-010 |
| [API-PAY-052](../../06-modules/08-wallet-payment/api-specification.md#L63) | Internal `CompensationService.post` | UNKNOWN | FEAT-PAY-010 |
| [API-PAY-053](../../06-modules/08-wallet-payment/api-specification.md#L64) | GET `/finance/revenue/events/{eventId}` | PERM-PAY-029 | FEAT-PAY-023 |
| [API-PAY-054](../../06-modules/08-wallet-payment/api-specification.md#L65) | POST `/settlements` | PERM-PAY-030 | FEAT-PAY-024 |
| [API-PAY-055](../../06-modules/08-wallet-payment/api-specification.md#L66) | GET `/settlements` | PERM-PAY-031 | FEAT-PAY-024 |
| [API-PAY-056](../../06-modules/08-wallet-payment/api-specification.md#L67) | GET `/settlements/{settlementId}` | PERM-PAY-031 | FEAT-PAY-024 |
| [API-PAY-057](../../06-modules/08-wallet-payment/api-specification.md#L68) | POST `/settlements/{settlementId}/submit` | PERM-PAY-030 | FEAT-PAY-024 |
| [API-PAY-058](../../06-modules/08-wallet-payment/api-specification.md#L69) | POST `/settlements/{settlementId}/payout` | PERM-PAY-033 | FEAT-PAY-024 |
| [API-PAY-059](../../06-modules/08-wallet-payment/api-specification.md#L70) | POST `/finance/exports` | PERM-PAY-034 | FEAT-PAY-025 |
| [API-PAY-060](../../06-modules/08-wallet-payment/api-specification.md#L71) | GET `/finance/exports/{exportId}` | UNKNOWN | FEAT-PAY-025 |
| [API-PAY-061](../../06-modules/08-wallet-payment/api-specification.md#L72) | GET `/ops/payments/orphaned` | PERM-PAY-035 | FEAT-PAY-018 |
| [API-PAY-062](../../06-modules/08-wallet-payment/api-specification.md#L73) | POST `/ops/payments/{paymentId}/orphan-resolution` | PERM-PAY-035 | FEAT-PAY-018 |
| [API-PAY-063](../../06-modules/08-wallet-payment/api-specification.md#L74) | POST `/ledger/accounts/{accountId}/close` | PERM-PAY-028 | FEAT-PAY-010 |
| [API-PRC-001](../../06-modules/07-dynamic-pricing/api-specification.md#L11) | POST `/performances/{performanceId}/price-tables` | PERM-PRC-002 | FEAT-PRC-001 |
| [API-PRC-002](../../06-modules/07-dynamic-pricing/api-specification.md#L12) | GET `/price-tables/{priceTableId}` | PERM-PRC-008 | FEAT-PRC-001 |
| [API-PRC-003](../../06-modules/07-dynamic-pricing/api-specification.md#L13) | PATCH `/price-tables/{priceTableId}` | PERM-PRC-003 | FEAT-PRC-001 |
| [API-PRC-004](../../06-modules/07-dynamic-pricing/api-specification.md#L14) | POST `/price-tables/{priceTableId}/publish` | PERM-PRC-004 | FEAT-PRC-001, FEAT-PRC-005 |
| [API-PRC-005](../../06-modules/07-dynamic-pricing/api-specification.md#L15) | POST `/price-tables/{priceTableId}/approval` | PERM-PRC-005 | FEAT-PRC-005 |
| [API-PRC-006](../../06-modules/07-dynamic-pricing/api-specification.md#L16) | POST `/price-tables/{priceTableId}/rules` | PERM-PRC-006 | FEAT-PRC-002, FEAT-PRC-009, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-015, FEAT-PRC-016 |
| [API-PRC-007](../../06-modules/07-dynamic-pricing/api-specification.md#L17) | PATCH `/price-rules/{ruleId}` | PERM-PRC-006 | FEAT-PRC-002, FEAT-PRC-009, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-015, FEAT-PRC-016 |
| [API-PRC-008](../../06-modules/07-dynamic-pricing/api-specification.md#L18) | GET `/performances/{performanceId}/prices` | PERM-PRC-001 | FEAT-PRC-001, FEAT-PRC-007, FEAT-PRC-009, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-015, FEAT-PRC-016 |
| [API-PRC-009](../../06-modules/07-dynamic-pricing/api-specification.md#L19) | GET `/performances/{performanceId}/price-history` | PERM-PRC-008, PERM-PRC-009 | FEAT-PRC-007 |
| [API-PRC-010](../../06-modules/07-dynamic-pricing/api-specification.md#L20) | POST `/price-quotes` | PERM-PRC-010 | FEAT-PRC-006, FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-013, FEAT-PRC-014, FEAT-PRC-021 |
| [API-PRC-011](../../06-modules/07-dynamic-pricing/api-specification.md#L21) | POST `/performances/{performanceId}/pricing-freeze` | PERM-PRC-007 | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004 |
| [API-PRC-012](../../06-modules/07-dynamic-pricing/api-specification.md#L22) | DELETE `/performances/{performanceId}/pricing-freeze` | PERM-PRC-007 | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004 |
| [API-PRC-013](../../06-modules/07-dynamic-pricing/api-specification.md#L23) | POST `/promotions` | PERM-PRC-011 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-013 |
| [API-PRC-014](../../06-modules/07-dynamic-pricing/api-specification.md#L24) | GET `/promotions/{promotionId}` | PERM-PRC-019 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-013 |
| [API-PRC-015](../../06-modules/07-dynamic-pricing/api-specification.md#L25) | PATCH `/promotions/{promotionId}` | PERM-PRC-012 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-013 |
| [API-PRC-016](../../06-modules/07-dynamic-pricing/api-specification.md#L26) | POST `/promotions/{promotionId}/submit` | PERM-PRC-012 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012 |
| [API-PRC-017](../../06-modules/07-dynamic-pricing/api-specification.md#L27) | POST `/promotions/{promotionId}/approval` | PERM-PRC-013 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012 |
| [API-PRC-018](../../06-modules/07-dynamic-pricing/api-specification.md#L28) | POST `/promotions/{promotionId}/suspend` | PERM-PRC-014 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012 |
| [API-PRC-019](../../06-modules/07-dynamic-pricing/api-specification.md#L29) | POST `/promotions/{promotionId}/resume` | PERM-PRC-014 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012 |
| [API-PRC-020](../../06-modules/07-dynamic-pricing/api-specification.md#L30) | POST `/promotions/{promotionId}/vouchers` | PERM-PRC-015 | FEAT-PRC-008 |
| [API-PRC-021](../../06-modules/07-dynamic-pricing/api-specification.md#L31) | GET `/me/vouchers` | PERM-PRC-017 | FEAT-PRC-008 |
| [API-PRC-022](../../06-modules/07-dynamic-pricing/api-specification.md#L32) | GET `/promotions/{promotionId}/report` | PERM-PRC-018 | FEAT-PRC-008, FEAT-PRC-009, FEAT-PRC-010, FEAT-PRC-011, FEAT-PRC-012 |
| [API-PRC-023](../../06-modules/07-dynamic-pricing/api-specification.md#L33) | internal `PricingService.lockPrices` / `attachOrderSnapshot` / `consumeLocks` / `releaseLocks` | UNKNOWN | FEAT-PRC-006, FEAT-PRC-009, FEAT-PRC-011, FEAT-PRC-012, FEAT-PRC-016, FEAT-PRC-020 |
| [API-PRC-024](../../06-modules/07-dynamic-pricing/api-specification.md#L34) | internal `PricingService.applyOffers` | UNKNOWN | FEAT-PRC-008, FEAT-PRC-010, FEAT-PRC-013, FEAT-PRC-014, FEAT-PRC-020 |
| [API-PRC-025](../../06-modules/07-dynamic-pricing/api-specification.md#L35) | internal `PricingService.commitOffers` / `releaseOffers` | UNKNOWN | FEAT-PRC-008 |
| [API-PRC-026](../../06-modules/07-dynamic-pricing/api-specification.md#L36) | POST `/performances/{performanceId}/pricing-policies` | PERM-PRC-021 | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004, FEAT-PRC-017, FEAT-PRC-018, FEAT-PRC-019 |
| [API-PRC-027](../../06-modules/07-dynamic-pricing/api-specification.md#L37) | GET `/pricing-policies/{policyId}` | PERM-PRC-025 | FEAT-PRC-017 |
| [API-PRC-028](../../06-modules/07-dynamic-pricing/api-specification.md#L38) | PATCH `/pricing-policies/{policyId}` | PERM-PRC-021 | FEAT-PRC-002, FEAT-PRC-003, FEAT-PRC-004, FEAT-PRC-017, FEAT-PRC-018, FEAT-PRC-019 |
| [API-PRC-029](../../06-modules/07-dynamic-pricing/api-specification.md#L39) | POST `/pricing-policies/{policyId}/submit` (và `DELETE …/submit` để rút) | PERM-PRC-022 | FEAT-PRC-017, FEAT-PRC-026 |
| [API-PRC-030](../../06-modules/07-dynamic-pricing/api-specification.md#L40) | POST `/pricing-policies/{policyId}/retire` | PERM-PRC-024 | FEAT-PRC-017 |
| [API-PRC-031](../../06-modules/07-dynamic-pricing/api-specification.md#L41) | GET `/performances/{performanceId}/price-adjustments` | PERM-PRC-026 | FEAT-PRC-002, FEAT-PRC-007, FEAT-PRC-017, FEAT-PRC-018, FEAT-PRC-019 |
| [API-PRC-032](../../06-modules/07-dynamic-pricing/api-specification.md#L42) | GET `/pricing-analytics/policy-comparison` | PERM-PRC-027 | FEAT-PRC-022 |
| [API-PRC-033](../../06-modules/07-dynamic-pricing/api-specification.md#L43) | POST `/performances/{performanceId}/revenue-forecasts` | PERM-PRC-028 | FEAT-PRC-023 |
| [API-PRC-034](../../06-modules/07-dynamic-pricing/api-specification.md#L44) | POST `/performances/{performanceId}/price-simulations` | PERM-PRC-029 | FEAT-PRC-024 |
| [API-PRC-035](../../06-modules/07-dynamic-pricing/api-specification.md#L45) | GET `/performances/{performanceId}/pricing-analytics/conversion` | PERM-PRC-027 | FEAT-PRC-025 |
| [API-PRC-036](../../06-modules/07-dynamic-pricing/api-specification.md#L46) | GET `/orders/{orderId}/price-snapshot` | PERM-PRC-030 | FEAT-PRC-020 |
| [API-PRC-037](../../06-modules/07-dynamic-pricing/api-specification.md#L47) | internal `PricingApprovalConsumer.onApprovalDecided` | UNKNOWN | FEAT-PRC-005, FEAT-PRC-026 |
| [API-RCV-001](../../06-modules/12-adaptive-recovery/api-specification.md#L11) | POST `/recovery/incidents` | PERM-RCV-001 | FEAT-RCV-001, FEAT-RCV-022, FEAT-RCV-023, FEAT-RCV-025 |
| [API-RCV-002](../../06-modules/12-adaptive-recovery/api-specification.md#L12) | GET `/recovery/incidents` | PERM-RCV-002 | FEAT-RCV-001 |
| [API-RCV-003](../../06-modules/12-adaptive-recovery/api-specification.md#L13) | GET `/recovery/incidents/{incidentId}` | PERM-RCV-002 | FEAT-RCV-001, FEAT-RCV-002, FEAT-RCV-027 |
| [API-RCV-004](../../06-modules/12-adaptive-recovery/api-specification.md#L14) | POST `/recovery/incidents/{incidentId}/confirm` | PERM-RCV-003 | FEAT-RCV-001, FEAT-RCV-022, FEAT-RCV-023 |
| [API-RCV-005](../../06-modules/12-adaptive-recovery/api-specification.md#L15) | POST `/recovery/incidents/{incidentId}/dismiss` | PERM-RCV-004 | FEAT-RCV-001 |
| [API-RCV-006](../../06-modules/12-adaptive-recovery/api-specification.md#L16) | POST `/recovery/incidents/{incidentId}/assessments` | PERM-RCV-003 | FEAT-RCV-002 |
| [API-RCV-007](../../06-modules/12-adaptive-recovery/api-specification.md#L17) | GET `/recovery/incidents/{incidentId}/affected-bookings` | PERM-RCV-005 | FEAT-RCV-003 |
| [API-RCV-008](../../06-modules/12-adaptive-recovery/api-specification.md#L18) | POST `/recovery/incidents/{incidentId}/plans` | PERM-RCV-006 | FEAT-RCV-005, FEAT-RCV-006, FEAT-RCV-007, FEAT-RCV-010, FEAT-RCV-023, FEAT-RCV-025 |
| [API-RCV-009](../../06-modules/12-adaptive-recovery/api-specification.md#L19) | GET `/recovery/plans/{planId}` | PERM-RCV-009 | FEAT-RCV-008, FEAT-RCV-009, FEAT-RCV-011, FEAT-RCV-012 |
| [API-RCV-010](../../06-modules/12-adaptive-recovery/api-specification.md#L20) | GET `/recovery/plans/{planId}/options/{optionId}/candidates` | PERM-RCV-009 | FEAT-RCV-004 |
| [API-RCV-011](../../06-modules/12-adaptive-recovery/api-specification.md#L21) | POST `/recovery/plans/{planId}/dry-run` | PERM-RCV-007 | FEAT-RCV-011 |
| [API-RCV-012](../../06-modules/12-adaptive-recovery/api-specification.md#L22) | POST `/recovery/plans/{planId}/submit` | PERM-RCV-008 | FEAT-RCV-011 |
| [API-RCV-013](../../06-modules/12-adaptive-recovery/api-specification.md#L23) | POST `/recovery/plans/{planId}/approvals` | PERM-RCV-010 | FEAT-RCV-012 |
| [API-RCV-014](../../06-modules/12-adaptive-recovery/api-specification.md#L24) | POST `/recovery/plans/{planId}/execute` | PERM-RCV-013 | FEAT-RCV-013, FEAT-RCV-017 |
| [API-RCV-015](../../06-modules/12-adaptive-recovery/api-specification.md#L25) | POST `/recovery/plans/{planId}/supersede` | PERM-RCV-014 | FEAT-RCV-010 |
| [API-RCV-016](../../06-modules/12-adaptive-recovery/api-specification.md#L26) | POST `/recovery/plans/{planId}/recompute` | PERM-RCV-015 | FEAT-RCV-015 |
| [API-RCV-017](../../06-modules/12-adaptive-recovery/api-specification.md#L27) | GET `/me/recovery-offers` | PERM-RCV-016 | FEAT-RCV-014 |
| [API-RCV-018](../../06-modules/12-adaptive-recovery/api-specification.md#L28) | GET `/me/recovery-offers/{offerId}` | PERM-RCV-016 | FEAT-RCV-014 |
| [API-RCV-019](../../06-modules/12-adaptive-recovery/api-specification.md#L29) | POST `/me/recovery-offers/{offerId}/responses` | PERM-RCV-017 | FEAT-RCV-014, FEAT-RCV-016, FEAT-RCV-017, FEAT-RCV-025, FEAT-RCV-026, FEAT-RCV-027 |
| [API-RCV-020](../../06-modules/12-adaptive-recovery/api-specification.md#L30) | POST `/recovery/offers/{offerId}/resend` | PERM-RCV-018 | FEAT-RCV-013 |
| [API-RCV-021](../../06-modules/12-adaptive-recovery/api-specification.md#L31) | POST `/recovery/incidents/{incidentId}/report` | PERM-RCV-019 | FEAT-RCV-018 |
| [API-RCV-022](../../06-modules/12-adaptive-recovery/api-specification.md#L32) | GET `/recovery/incidents/{incidentId}/report` | PERM-RCV-020 | FEAT-RCV-018 |
| [API-RCV-023](../../06-modules/12-adaptive-recovery/api-specification.md#L33) | POST `/recovery/incidents/{incidentId}/close` | PERM-RCV-022 | FEAT-RCV-018 |
| [API-RCV-024](../../06-modules/12-adaptive-recovery/api-specification.md#L34) | GET `/recovery/plans/{planId}/offers` | PERM-RCV-009 | FEAT-RCV-013 |
| [API-RCV-025](../../06-modules/12-adaptive-recovery/api-specification.md#L35) | PUT `/recovery/policies/{scopeType}/{scopeId}` | PERM-RCV-021 | FEAT-RCV-009 |
| [API-RCV-026](../../06-modules/12-adaptive-recovery/api-specification.md#L36) | PATCH `/recovery/incidents/{incidentId}/classification` | PERM-RCV-023 | FEAT-RCV-019 |
| [API-RCV-027](../../06-modules/12-adaptive-recovery/api-specification.md#L37) | PUT `/recovery/incidents/{incidentId}/assignee` | PERM-RCV-024 | FEAT-RCV-020 |
| [API-RCV-028](../../06-modules/12-adaptive-recovery/api-specification.md#L38) | POST `/recovery/incidents/{incidentId}/activities` | PERM-RCV-025 | FEAT-RCV-020 |
| [API-RCV-029](../../06-modules/12-adaptive-recovery/api-specification.md#L39) | GET `/recovery/incidents/{incidentId}/activities` | PERM-RCV-002 | FEAT-RCV-020 |
| [API-RCV-030](../../06-modules/12-adaptive-recovery/api-specification.md#L40) | GET `/recovery/dashboard` | PERM-RCV-026 | FEAT-RCV-020 |
| [API-RCV-031](../../06-modules/12-adaptive-recovery/api-specification.md#L41) | POST `/recovery/incidents/{incidentId}/sales-pause` | PERM-RCV-027 | FEAT-RCV-021 |
| [API-RCV-032](../../06-modules/12-adaptive-recovery/api-specification.md#L42) | POST `/recovery/incidents/{incidentId}/maintenance-handover` | PERM-RCV-028 | FEAT-RCV-022 |
| [API-RCV-033](../../06-modules/12-adaptive-recovery/api-specification.md#L43) | GET `/recovery/seat-map-change-impacts/{changeRequestId}` | PERM-RCV-029 | FEAT-RCV-024 |
| [API-RCV-034](../../06-modules/12-adaptive-recovery/api-specification.md#L44) | POST `/recovery/incidents/{incidentId}/refund-batches` | PERM-RCV-030 | FEAT-RCV-026 |
| [API-RCV-035](../../06-modules/12-adaptive-recovery/api-specification.md#L45) | GET `/recovery/incidents/{incidentId}/refund-progress` | PERM-RCV-031 | FEAT-RCV-026 |
| [API-RCV-036](../../06-modules/12-adaptive-recovery/api-specification.md#L46) | POST `/recovery/affected-bookings/{affectedBookingId}/corrective-actions` | PERM-RCV-032 | FEAT-RCV-028 |
| [API-REC-001](../../06-modules/18-explainable-recommendation/api-specification.md#L10) | GET `/me/recommendation-profile` | PERM-REC-001 | FEAT-REC-001 |
| [API-REC-002](../../06-modules/18-explainable-recommendation/api-specification.md#L11) | PUT `/me/recommendation-profile` | PERM-REC-002 | FEAT-REC-001, FEAT-REC-002 |
| [API-REC-003](../../06-modules/18-explainable-recommendation/api-specification.md#L12) | DELETE `/me/recommendation-profile` | PERM-REC-003 | FEAT-REC-001 |
| [API-REC-004](../../06-modules/18-explainable-recommendation/api-specification.md#L13) | POST `/performances/{performanceId}/recommendations` | PERM-REC-004 | FEAT-REC-002, FEAT-REC-003, FEAT-REC-004, FEAT-REC-005, FEAT-REC-006, FEAT-REC-009 |
| [API-REC-005](../../06-modules/18-explainable-recommendation/api-specification.md#L14) | GET `/recommendations/{recommendationId}?sinceVersion=` | PERM-REC-004 | FEAT-REC-004, FEAT-REC-008 |
| [API-REC-006](../../06-modules/18-explainable-recommendation/api-specification.md#L15) | GET `/recommendations/{recommendationId}/ranking` | PERM-REC-004 | FEAT-REC-003 |
| [API-REC-007](../../06-modules/18-explainable-recommendation/api-specification.md#L16) | GET `/recommendations/{recommendationId}/options/{optionId}/explanation` | PERM-REC-005 | FEAT-REC-005, FEAT-REC-006 |
| [API-REC-008](../../06-modules/18-explainable-recommendation/api-specification.md#L17) | POST `/recommendations/{recommendationId}/comparisons` | PERM-REC-006 | FEAT-REC-007 |
| [API-REC-009](../../06-modules/18-explainable-recommendation/api-specification.md#L18) | POST `/recommendations/{recommendationId}/options/{optionId}/selection` | PERM-REC-004 | FEAT-REC-004 |
| [API-REC-010](../../06-modules/18-explainable-recommendation/api-specification.md#L19) | GET `/recommendation-presets` | PERM-REC-004, PERM-REC-008, PERM-REC-009 | FEAT-REC-002 |
| [API-REC-011](../../06-modules/18-explainable-recommendation/api-specification.md#L20) | POST `/recommendation-presets` | PERM-REC-008 | FEAT-REC-002 |
| [API-REC-012](../../06-modules/18-explainable-recommendation/api-specification.md#L21) | PUT `/recommendation-presets/{presetId}` | PERM-REC-008 | FEAT-REC-002 |
| [API-REC-013](../../06-modules/18-explainable-recommendation/api-specification.md#L22) | POST `/recommendation-presets/{presetId}/transitions` | PERM-REC-008, PERM-REC-009 | FEAT-REC-002 |
| [API-REC-014](../../06-modules/18-explainable-recommendation/api-specification.md#L23) | GET `/analytics/recommendations/summary` | PERM-REC-010 | FEAT-REC-005 |
| [API-REC-015](../../06-modules/18-explainable-recommendation/api-specification.md#L24) | POST `/analytics/recommendations/offline-evaluations` | PERM-REC-011 | FEAT-REC-005 |
| [API-REC-016](../../06-modules/18-explainable-recommendation/api-specification.md#L25) | GET `/analytics/recommendations/offline-evaluations/{evaluationId}` | PERM-REC-011 | FEAT-REC-005 |
| [API-REC-017](../../06-modules/18-explainable-recommendation/api-specification.md#L26) | PUT `/performances/{performanceId}/recommendation-settings` | PERM-REC-012 | FEAT-REC-004 |
| [API-REC-018](../../06-modules/18-explainable-recommendation/api-specification.md#L27) | GET `/me/recommendation-logs` | PERM-REC-007 | FEAT-REC-006 |
| [API-REC-019](../../06-modules/18-explainable-recommendation/api-specification.md#L28) | POST `/recommendations/{recommendationId}/rescoring` | PERM-REC-004 | FEAT-REC-002, FEAT-REC-010 |
| [API-REC-020](../../06-modules/18-explainable-recommendation/api-specification.md#L29) | POST `/recommendations/{recommendationId}/what-if` | PERM-REC-013 | FEAT-REC-011 |
| [API-REC-021](../../06-modules/18-explainable-recommendation/api-specification.md#L30) | GET `/analytics/recommendations/explanation-logs` | PERM-REC-014 | FEAT-REC-005 |
| [API-RSL-001](../../06-modules/10-resale-marketplace/api-specification.md#L10) | POST `/resale/listings` | PERM-RSL-001 | FEAT-RSL-001, FEAT-RSL-004 |
| [API-RSL-002](../../06-modules/10-resale-marketplace/api-specification.md#L11) | GET `/resale/listings` | PERM-RSL-004 | FEAT-RSL-002 |
| [API-RSL-003](../../06-modules/10-resale-marketplace/api-specification.md#L12) | GET `/resale/listings/{listingId}` | PERM-RSL-004 | FEAT-RSL-002 |
| [API-RSL-004](../../06-modules/10-resale-marketplace/api-specification.md#L13) | PATCH `/resale/listings/{listingId}` | PERM-RSL-003 | FEAT-RSL-001 |
| [API-RSL-005](../../06-modules/10-resale-marketplace/api-specification.md#L14) | POST `/resale/listings/{listingId}/cancel` | PERM-RSL-002 | FEAT-RSL-004, FEAT-RSL-010 |
| [API-RSL-006](../../06-modules/10-resale-marketplace/api-specification.md#L15) | GET `/me/resale/listings` | PERM-RSL-005 | FEAT-RSL-001, FEAT-RSL-014 |
| [API-RSL-007](../../06-modules/10-resale-marketplace/api-specification.md#L16) | GET `/organizer/events/{eventId}/resale-policy` | PERM-RSL-007 | FEAT-RSL-003, FEAT-RSL-015 |
| [API-RSL-008](../../06-modules/10-resale-marketplace/api-specification.md#L17) | PUT `/organizer/events/{eventId}/resale-policy` | PERM-RSL-007 | FEAT-RSL-003, FEAT-RSL-015 |
| [API-RSL-009](../../06-modules/10-resale-marketplace/api-specification.md#L18) | PUT `/admin/resale/platform-policy` | PERM-RSL-008 | FEAT-RSL-003, FEAT-RSL-015 |
| [API-RSL-010](../../06-modules/10-resale-marketplace/api-specification.md#L19) | POST `/resale/listings/{listingId}/purchase` | PERM-RSL-009 | FEAT-RSL-006 |
| [API-RSL-011](../../06-modules/10-resale-marketplace/api-specification.md#L20) | POST `/resale/transactions/{transactionId}/payment` | PERM-RSL-009 | FEAT-RSL-005, FEAT-RSL-006 |
| [API-RSL-012](../../06-modules/10-resale-marketplace/api-specification.md#L21) | GET `/resale/transactions/{transactionId}` | PERM-RSL-010 | FEAT-RSL-006, FEAT-RSL-007, FEAT-RSL-014 |
| [API-RSL-013](../../06-modules/10-resale-marketplace/api-specification.md#L22) | GET `/me/resale/transactions` | PERM-RSL-010 | FEAT-RSL-006, FEAT-RSL-014 |
| [API-RSL-014](../../06-modules/10-resale-marketplace/api-specification.md#L23) | POST `/resale/transactions/{transactionId}/cancel` | PERM-RSL-011 | FEAT-RSL-010 |
| [API-RSL-015](../../06-modules/10-resale-marketplace/api-specification.md#L24) | GET `/finance/resale/escrow` | PERM-RSL-013 | FEAT-RSL-005 |
| [API-RSL-016](../../06-modules/10-resale-marketplace/api-specification.md#L25) | POST `/resale/transactions/{transactionId}/disputes` | PERM-RSL-014 | FEAT-RSL-011 |
| [API-RSL-017](../../06-modules/10-resale-marketplace/api-specification.md#L26) | GET `/admin/resale/disputes` | PERM-RSL-015 | FEAT-RSL-011 |
| [API-RSL-018](../../06-modules/10-resale-marketplace/api-specification.md#L27) | GET `/resale/disputes/{disputeId}` | PERM-RSL-015 | FEAT-RSL-011 |
| [API-RSL-019](../../06-modules/10-resale-marketplace/api-specification.md#L28) | POST `/admin/resale/disputes/{disputeId}/resolve` | PERM-RSL-016 | FEAT-RSL-011 |
| [API-RSL-020](../../06-modules/10-resale-marketplace/api-specification.md#L29) | POST `/finance/resale/disputes/{disputeId}/approval` — **Deprecated (ADR-014) → engine phê duyệt MOD-01** (BR-RSL-046) | PERM-RSL-017 | FEAT-RSL-011 |
| [API-RSL-021](../../06-modules/10-resale-marketplace/api-specification.md#L30) | GET `/ops/resale/transactions` | PERM-RSL-018 | FEAT-RSL-012 |
| [API-RSL-022](../../06-modules/10-resale-marketplace/api-specification.md#L31) | POST `/ops/resale/transactions/{transactionId}/recover` | PERM-RSL-019 | FEAT-RSL-012 |
| [API-RSL-023](../../06-modules/10-resale-marketplace/api-specification.md#L32) | GET `/organizer/events/{eventId}/resale/summary` | PERM-RSL-020 | FEAT-RSL-003, FEAT-RSL-018 |
| [API-RSL-024](../../06-modules/10-resale-marketplace/api-specification.md#L33) | POST `/admin/resale/disputes/{disputeId}/assign` | PERM-RSL-016 | FEAT-RSL-011 |
| [API-RSL-025](../../06-modules/10-resale-marketplace/api-specification.md#L34) | POST `/resale/disputes/{disputeId}/withdraw` | PERM-RSL-014 | FEAT-RSL-011 |
| [API-RSL-026](../../06-modules/10-resale-marketplace/api-specification.md#L35) | GET `/resale/eligibility?ticketId=&action=` | PERM-RSL-021 | FEAT-RSL-013 |
| [API-RSL-027](../../06-modules/10-resale-marketplace/api-specification.md#L36) | GET `/admin/resale/risk-cases` | PERM-RSL-022 | FEAT-RSL-016 |
| [API-RSL-028](../../06-modules/10-resale-marketplace/api-specification.md#L37) | GET `/admin/resale/risk-cases/{caseId}` | PERM-RSL-022 | FEAT-RSL-016 |
| [API-RSL-029](../../06-modules/10-resale-marketplace/api-specification.md#L38) | POST `/admin/resale/risk-cases/{caseId}/actions` | PERM-RSL-023 | FEAT-RSL-017 |
| [API-RSL-030](../../06-modules/10-resale-marketplace/api-specification.md#L39) | POST `/admin/resale/risk-cases` | PERM-RSL-023 | FEAT-RSL-016, FEAT-RSL-017 |
| [API-RSL-031](../../06-modules/10-resale-marketplace/api-specification.md#L40) | GET `/admin/resale/dashboard` | PERM-RSL-020 | FEAT-RSL-018 |
| [API-SSA-001](../../06-modules/06-smart-seat-allocation/api-specification.md#L11) | POST `/api/v1/performances/{performanceId}/seat-suggestions` | PERM-SSA-001 | FEAT-SSA-001, FEAT-SSA-002, FEAT-SSA-003, FEAT-SSA-004, FEAT-SSA-005, FEAT-SSA-006, FEAT-SSA-007, FEAT-SSA-008, FEAT-SSA-009, FEAT-SSA-014, FEAT-SSA-015, FEAT-SSA-016 |
| [API-SSA-002](../../06-modules/06-smart-seat-allocation/api-specification.md#L12) | POST `/api/v1/performances/{performanceId}/seat-evaluations` | PERM-SSA-002 | FEAT-SSA-005, FEAT-SSA-007, FEAT-SSA-010 |
| [API-SSA-003](../../06-modules/06-smart-seat-allocation/api-specification.md#L13) | GET `/api/v1/seat-suggestions/{requestId}` | PERM-SSA-003 | FEAT-SSA-009 |
| [API-SSA-004](../../06-modules/06-smart-seat-allocation/api-specification.md#L14) | GET `/api/v1/seat-suggestions/{requestId}/comparison` | PERM-SSA-003 | FEAT-SSA-010 |
| [API-SSA-005](../../06-modules/06-smart-seat-allocation/api-specification.md#L15) | GET `/api/v1/events/{eventId}/allocation-policy` | PERM-SSA-004 | FEAT-SSA-011 |
| [API-SSA-006](../../06-modules/06-smart-seat-allocation/api-specification.md#L16) | PUT `/api/v1/events/{eventId}/allocation-policy` · biến thể `/api/v1/platform/allocation-policy` | PERM-SSA-005, PERM-SSA-007 | FEAT-SSA-008, FEAT-SSA-011, FEAT-SSA-015 |
| [API-SSA-007](../../06-modules/06-smart-seat-allocation/api-specification.md#L17) | PATCH `/api/v1/performances/{performanceId}/allocation-status` | PERM-SSA-008 | FEAT-SSA-012 |
| [API-SSA-008](../../06-modules/06-smart-seat-allocation/api-specification.md#L18) | GET `/api/v1/performances/{performanceId}/allocation-requests` | PERM-SSA-009 | FEAT-SSA-013 |
| [API-SSA-009](../../06-modules/06-smart-seat-allocation/api-specification.md#L19) | GET `/api/v1/performances/{performanceId}/allocation-metrics` | PERM-SSA-010 | FEAT-SSA-013 |
| [API-SSA-010](../../06-modules/06-smart-seat-allocation/api-specification.md#L20) | GET `/api/v1/allocation/selection-modes` (endpoint cũ `/allocation/preference-profiles`: Deprecated (ADR-014)) | PERM-SSA-001 | FEAT-SSA-003, FEAT-SSA-015 |
| [API-SSA-011](../../06-modules/06-smart-seat-allocation/api-specification.md#L21) | POST `/api/v1/events/{eventId}/allocation-policy/preview` | PERM-SSA-006 | FEAT-SSA-011 |
| [API-SSA-012](../../06-modules/06-smart-seat-allocation/api-specification.md#L22) | POST `/api/v1/seat-suggestions/{requestId}/alternatives` | PERM-SSA-001, PERM-SSA-003 | FEAT-SSA-017 |
| [API-SSA-013](../../06-modules/06-smart-seat-allocation/api-specification.md#L23) | POST `/api/v1/seat-suggestions/{requestId}/options/{optionId}/availability-check` | PERM-SSA-003 | FEAT-SSA-018 |
| [API-TKT-001](../../06-modules/09-ticket-checkin/api-specification.md#L10) | GET `/me/tickets` | PERM-TKT-001 | FEAT-TKT-001, FEAT-TKT-004, FEAT-TKT-015 |
| [API-TKT-002](../../06-modules/09-ticket-checkin/api-specification.md#L11) | GET `/me/tickets/{ticketId}` | PERM-TKT-001 | FEAT-TKT-001, FEAT-TKT-004, FEAT-TKT-016 |
| [API-TKT-003](../../06-modules/09-ticket-checkin/api-specification.md#L12) | GET `/me/tickets/{ticketId}/qr-tokens` | PERM-TKT-004 | FEAT-TKT-002 |
| [API-TKT-004](../../06-modules/09-ticket-checkin/api-specification.md#L13) | GET `/me/tickets/{ticketId}/pdf` | PERM-TKT-005 | FEAT-TKT-003 |
| [API-TKT-005](../../06-modules/09-ticket-checkin/api-specification.md#L14) | POST `/me/tickets/{ticketId}/transfers` (tạo yêu cầu, chờ người nhận chấp nhận) | PERM-TKT-006 | FEAT-TKT-010 |
| [API-TKT-006](../../06-modules/09-ticket-checkin/api-specification.md#L15) | POST `/me/tickets/{ticketId}/reissue` | PERM-TKT-007 | FEAT-TKT-009 |
| [API-TKT-007](../../06-modules/09-ticket-checkin/api-specification.md#L16) | POST `/tickets/{ticketId}/reissue` | PERM-TKT-008 | FEAT-TKT-009 |
| [API-TKT-008](../../06-modules/09-ticket-checkin/api-specification.md#L17) | POST `/tickets/{ticketId}/revoke` | PERM-TKT-009 | FEAT-TKT-008 |
| [API-TKT-009](../../06-modules/09-ticket-checkin/api-specification.md#L18) | GET `/tickets/{ticketId}/ownerships` | PERM-TKT-010 | FEAT-TKT-004 |
| [API-TKT-010](../../06-modules/09-ticket-checkin/api-specification.md#L19) | GET `/organizer/performances/{performanceId}/tickets` | PERM-TKT-002 | FEAT-TKT-004 |
| [API-TKT-011](../../06-modules/09-ticket-checkin/api-specification.md#L20) | POST `/staff/scans/verify` | PERM-TKT-011 | FEAT-TKT-005 |
| [API-TKT-012](../../06-modules/09-ticket-checkin/api-specification.md#L21) | POST `/staff/checkins` | PERM-TKT-012 | FEAT-TKT-006, FEAT-TKT-007 |
| [API-TKT-013](../../06-modules/09-ticket-checkin/api-specification.md#L22) | GET `/staff/assignments/me` | PERM-TKT-011 | FEAT-TKT-006, FEAT-TKT-012 |
| [API-TKT-014](../../06-modules/09-ticket-checkin/api-specification.md#L23) | POST ~~`/venues/{venueId}/gates`~~ | PERM-TKT-014 | FEAT-TKT-012 |
| [API-TKT-015](../../06-modules/09-ticket-checkin/api-specification.md#L24) | GET ~~`/venues/{venueId}/gates`~~ | PERM-TKT-014 | FEAT-TKT-012 |
| [API-TKT-016](../../06-modules/09-ticket-checkin/api-specification.md#L25) | PATCH `/gates/{gateId}` | PERM-TKT-014, PERM-TKT-016 | FEAT-TKT-007, FEAT-TKT-012 |
| [API-TKT-017](../../06-modules/09-ticket-checkin/api-specification.md#L26) | POST `/performances/{performanceId}/staff-assignments` | PERM-TKT-015 | FEAT-TKT-012 |
| [API-TKT-018](../../06-modules/09-ticket-checkin/api-specification.md#L27) | DELETE `/staff-assignments/{assignmentId}` | PERM-TKT-015 | FEAT-TKT-012 |
| [API-TKT-019](../../06-modules/09-ticket-checkin/api-specification.md#L28) | GET `/performances/{performanceId}/staff-assignments` | PERM-TKT-015 | FEAT-TKT-012 |
| [API-TKT-020](../../06-modules/09-ticket-checkin/api-specification.md#L29) | GET `/performances/{performanceId}/checkin-stats` | PERM-TKT-013 | FEAT-TKT-011 |
| [API-TKT-021](../../06-modules/09-ticket-checkin/api-specification.md#L30) | POST `/staff/checkins/offline-sync` | PERM-TKT-012 | FEAT-TKT-007 |
| [API-TKT-022](../../06-modules/09-ticket-checkin/api-specification.md#L31) | GET `/staff/performances/{performanceId}/offline-bundle` | PERM-TKT-012 | FEAT-TKT-007 |
| [API-TKT-023](../../06-modules/09-ticket-checkin/api-specification.md#L32) | POST `/admin/ticket-signing-keys/rotate` | PERM-TKT-017 | FEAT-TKT-002 |
| [API-TKT-024](../../06-modules/09-ticket-checkin/api-specification.md#L33) | GET `/tickets/{ticketId}` | PERM-TKT-002, PERM-TKT-003 | FEAT-TKT-004 |
| [API-TKT-025](../../06-modules/09-ticket-checkin/api-specification.md#L34) | PUT `/me/tickets/{ticketId}/attendee` | PERM-TKT-019 | FEAT-TKT-013 |
| [API-TKT-026](../../06-modules/09-ticket-checkin/api-specification.md#L35) | POST `/me/tickets/{ticketId}/email-resend` | PERM-TKT-020 | FEAT-TKT-014 |
| [API-TKT-027](../../06-modules/09-ticket-checkin/api-specification.md#L36) | GET `/me/tickets/{ticketId}/entry-guide` | PERM-TKT-001 | FEAT-TKT-016 |
| [API-TKT-028](../../06-modules/09-ticket-checkin/api-specification.md#L37) | GET `/me/tickets/{ticketId}/refund-eligibility` | PERM-TKT-001 | FEAT-TKT-017 |
| [API-TKT-029](../../06-modules/09-ticket-checkin/api-specification.md#L38) | GET `/me/ticket-transfers` | PERM-TKT-001, PERM-TKT-021 | FEAT-TKT-010, FEAT-TKT-015 |
| [API-TKT-030](../../06-modules/09-ticket-checkin/api-specification.md#L39) | POST `/me/ticket-transfers/{transferId}/accept` | PERM-TKT-021 | FEAT-TKT-010 |
| [API-TKT-031](../../06-modules/09-ticket-checkin/api-specification.md#L40) | POST `/me/ticket-transfers/{transferId}/decline` | PERM-TKT-021 | FEAT-TKT-010 |
| [API-TKT-032](../../06-modules/09-ticket-checkin/api-specification.md#L41) | POST `/me/ticket-transfers/{transferId}/cancel` | PERM-TKT-006 | FEAT-TKT-010 |
| [API-TKT-033](../../06-modules/09-ticket-checkin/api-specification.md#L42) | POST `/staff/checkins/manual` | PERM-TKT-022 | FEAT-TKT-018 |
| [API-TKT-034](../../06-modules/09-ticket-checkin/api-specification.md#L43) | POST `/staff/checkin-exceptions` | PERM-TKT-023 | FEAT-TKT-019 |
| [API-TKT-035](../../06-modules/09-ticket-checkin/api-specification.md#L44) | GET `/staff/checkin-exceptions/{exceptionId}` | PERM-TKT-023 | FEAT-TKT-019 |
| [API-TKT-036](../../06-modules/09-ticket-checkin/api-specification.md#L45) | GET `/performances/{performanceId}/checkin-exceptions` | PERM-TKT-024 | FEAT-TKT-019 |
| [API-TKT-037](../../06-modules/09-ticket-checkin/api-specification.md#L46) | POST `/performances/{performanceId}/gates/sync` | PERM-TKT-014 | FEAT-TKT-012 |
| [API-TKT-038](../../06-modules/09-ticket-checkin/api-specification.md#L47) | GET `/performances/{performanceId}/gates` | PERM-TKT-014, PERM-TKT-013 | FEAT-TKT-012 |
| [API-TKT-039](../../06-modules/09-ticket-checkin/api-specification.md#L48) | GET `/performances/{performanceId}/gates/load` | PERM-TKT-013 | FEAT-TKT-011, FEAT-TKT-020 |
| [API-TKT-040](../../06-modules/09-ticket-checkin/api-specification.md#L49) | POST `/performances/{performanceId}/gate-dispatches` | PERM-TKT-025 | FEAT-TKT-020 |
| [API-TKT-041](../../06-modules/09-ticket-checkin/api-specification.md#L50) | POST `/gate-dispatches/{dispatchId}/cancel` | PERM-TKT-025 | FEAT-TKT-020 |
| [API-TKT-042](../../06-modules/09-ticket-checkin/api-specification.md#L51) | POST `/staff/gates/{gateId}/overload-reports` | PERM-TKT-012 | FEAT-TKT-020 |
| [API-TKT-043](../../06-modules/09-ticket-checkin/api-specification.md#L52) | GET `/tickets/{ticketId}/verifications` | PERM-TKT-018 | FEAT-TKT-021 |
| [API-TKT-044](../../06-modules/09-ticket-checkin/api-specification.md#L53) | GET `/performances/{performanceId}/scan-anomalies` | PERM-TKT-026 | FEAT-TKT-021 |
| [API-TKT-045](../../06-modules/09-ticket-checkin/api-specification.md#L54) | POST `/me/support-cases` | PERM-TKT-027, PERM-TKT-029 | FEAT-TKT-022, FEAT-TKT-025 |
| [API-TKT-046](../../06-modules/09-ticket-checkin/api-specification.md#L55) | GET `/me/support-cases` | PERM-TKT-027 | FEAT-TKT-026 |
| [API-TKT-047](../../06-modules/09-ticket-checkin/api-specification.md#L56) | GET `/support-cases/{caseId}` | PERM-TKT-027, PERM-TKT-028 | FEAT-TKT-024, FEAT-TKT-025, FEAT-TKT-026 |
| [API-TKT-048](../../06-modules/09-ticket-checkin/api-specification.md#L57) | POST `/support-cases/{caseId}/messages` | PERM-TKT-027, PERM-TKT-029 | FEAT-TKT-024 |
| [API-TKT-049](../../06-modules/09-ticket-checkin/api-specification.md#L58) | POST `/support-cases/{caseId}/attachments` | PERM-TKT-027, PERM-TKT-029 | FEAT-TKT-022, FEAT-TKT-024 |
| [API-TKT-050](../../06-modules/09-ticket-checkin/api-specification.md#L59) | GET `/support-cases` (hàng đợi người xử lý) | PERM-TKT-028 | FEAT-TKT-023 |
| [API-TKT-051](../../06-modules/09-ticket-checkin/api-specification.md#L60) | POST `/support-cases/{caseId}/assignment` | PERM-TKT-030, PERM-TKT-029 | FEAT-TKT-023 |
| [API-TKT-052](../../06-modules/09-ticket-checkin/api-specification.md#L61) | POST `/support-cases/{caseId}/escalations` | PERM-TKT-031 | FEAT-TKT-026 |
| [API-TKT-053](../../06-modules/09-ticket-checkin/api-specification.md#L62) | POST `/support-cases/{caseId}/transitions` | PERM-TKT-029, PERM-TKT-027 | FEAT-TKT-025, FEAT-TKT-026, FEAT-TKT-027 |
| [API-TKT-054](../../06-modules/09-ticket-checkin/api-specification.md#L63) | POST `/me/support-cases/{caseId}/rating` | PERM-TKT-027 | FEAT-TKT-027 |
| [API-TKT-055](../../06-modules/09-ticket-checkin/api-specification.md#L64) | GET `/support-cases/satisfaction-stats` | PERM-TKT-032 | FEAT-TKT-027 |
| [API-TKT-056](../../06-modules/09-ticket-checkin/api-specification.md#L65) | PATCH `/scan-anomalies/{anomalyId}` | PERM-TKT-026 | FEAT-TKT-021 |
| [API-TTM-001](../../06-modules/20-transaction-time-machine/api-specification.md#L11) | GET `/ttm/timeline` | PERM-TTM-001 | FEAT-TKT-025, FEAT-TTM-001, FEAT-TTM-013 |
| [API-TTM-002](../../06-modules/20-transaction-time-machine/api-specification.md#L12) | GET `/ttm/transactions/search` | PERM-TTM-002 | FEAT-TTM-002 |
| [API-TTM-003](../../06-modules/20-transaction-time-machine/api-specification.md#L13) | POST `/ttm/snapshots` | PERM-TTM-003 | FEAT-TTM-003 |
| [API-TTM-004](../../06-modules/20-transaction-time-machine/api-specification.md#L14) | GET `/ttm/snapshots/{snapshotId}` | PERM-TTM-004 | FEAT-TTM-003 |
| [API-TTM-005](../../06-modules/20-transaction-time-machine/api-specification.md#L15) | POST `/ttm/reconstructions` | PERM-TTM-005 | FEAT-TTM-004 |
| [API-TTM-006](../../06-modules/20-transaction-time-machine/api-specification.md#L16) | POST `/ttm/comparisons` | PERM-TTM-006 | FEAT-TTM-005 |
| [API-TTM-007](../../06-modules/20-transaction-time-machine/api-specification.md#L17) | POST `/ttm/replay-sessions` | PERM-TTM-007 | FEAT-TTM-006, FEAT-TTM-016 |
| [API-TTM-008](../../06-modules/20-transaction-time-machine/api-specification.md#L18) | GET `/ttm/replay-sessions/{sessionId}` | PERM-TTM-008 | FEAT-TTM-006, FEAT-TTM-016 |
| [API-TTM-009](../../06-modules/20-transaction-time-machine/api-specification.md#L19) | POST `/ttm/replay-sessions/{sessionId}/cancel` | PERM-TTM-007 | FEAT-TTM-006 |
| [API-TTM-010](../../06-modules/20-transaction-time-machine/api-specification.md#L20) | PUT `/ttm/replay-sessions/{sessionId}/findings` | PERM-TTM-009 | FEAT-TTM-007 |
| [API-TTM-011](../../06-modules/20-transaction-time-machine/api-specification.md#L21) | GET `/ttm/traces/{traceId}` | PERM-TTM-010 | FEAT-TTM-008 |
| [API-TTM-012](../../06-modules/20-transaction-time-machine/api-specification.md#L22) | POST `/ttm/replay-sessions/{sessionId}/what-if` | PERM-TTM-011 | FEAT-TTM-009 |
| [API-TTM-013](../../06-modules/20-transaction-time-machine/api-specification.md#L23) | POST `/ttm/compensations` | PERM-TTM-012 | FEAT-TTM-010 |
| [API-TTM-014](../../06-modules/20-transaction-time-machine/api-specification.md#L24) | POST `/ttm/compensations/{compensationId}/submit` | PERM-TTM-012 | FEAT-TTM-010 |
| [API-TTM-015](../../06-modules/20-transaction-time-machine/api-specification.md#L25) | POST `/ttm/compensations/{compensationId}/approvals` | PERM-TTM-013 | FEAT-TTM-010 |
| [API-TTM-016](../../06-modules/20-transaction-time-machine/api-specification.md#L26) | POST `/ttm/compensations/{compensationId}/execute` | PERM-TTM-014 | FEAT-TTM-010 |
| [API-TTM-017](../../06-modules/20-transaction-time-machine/api-specification.md#L27) | POST `/ttm/compensations/{compensationId}/cancel` | PERM-TTM-015 | FEAT-TTM-010 |
| [API-TTM-018](../../06-modules/20-transaction-time-machine/api-specification.md#L28) | GET `/ttm/recovery-history` | PERM-TTM-016 | FEAT-TTM-011 |
| [API-TTM-019](../../06-modules/20-transaction-time-machine/api-specification.md#L29) | GET `/ttm/audit-trail` | PERM-TTM-017 | FEAT-TTM-012 |
| [API-TTM-020](../../06-modules/20-transaction-time-machine/api-specification.md#L30) | POST `/ttm/audit-trail/exports` | PERM-TTM-018 | FEAT-TTM-012 |
| [API-TTM-021](../../06-modules/20-transaction-time-machine/api-specification.md#L31) | POST `/ttm/pii-reveals` | PERM-TTM-019 | FEAT-TTM-012 |
| [API-TTM-022](../../06-modules/20-transaction-time-machine/api-specification.md#L32) | GET `/ttm/compensations/{compensationId}` | PERM-TTM-012 | FEAT-TTM-010 |
| [API-TTM-023](../../06-modules/20-transaction-time-machine/api-specification.md#L33) | GET `/ttm/compensations` | PERM-TTM-012 | FEAT-TTM-010 |
| [API-TTM-024](../../06-modules/20-transaction-time-machine/api-specification.md#L34) | GET `/ttm/history-catalog` | PERM-TTM-020 | FEAT-TTM-013 |
| [API-TTM-025](../../06-modules/20-transaction-time-machine/api-specification.md#L35) | GET `/ttm/context` | PERM-TTM-005 | FEAT-TTM-014 |
| [API-TTM-026](../../06-modules/20-transaction-time-machine/api-specification.md#L36) | POST `/ttm/consistency-checks` | PERM-TTM-021 | FEAT-TTM-015 |
| [API-TTM-027](../../06-modules/20-transaction-time-machine/api-specification.md#L37) | GET `/ttm/consistency-checks/{checkId}` | PERM-TTM-022 | FEAT-TTM-015 |
| [API-TTM-028](../../06-modules/20-transaction-time-machine/api-specification.md#L38) | POST `/ttm/investigations` | PERM-TTM-023 | FEAT-TTM-019 |
| [API-TTM-029](../../06-modules/20-transaction-time-machine/api-specification.md#L39) | GET `/ttm/investigations` | PERM-TTM-024 | FEAT-TTM-019 |
| [API-TTM-030](../../06-modules/20-transaction-time-machine/api-specification.md#L40) | GET `/ttm/investigations/{investigationId}` | PERM-TTM-024 | FEAT-TTM-019 |
| [API-TTM-031](../../06-modules/20-transaction-time-machine/api-specification.md#L41) | POST `/ttm/investigations/{investigationId}/failing-step-analyses` | PERM-TTM-023 | FEAT-TTM-017 |
| [API-TTM-032](../../06-modules/20-transaction-time-machine/api-specification.md#L42) | POST `/ttm/investigations/{investigationId}/impact-analyses` | PERM-TTM-023 | FEAT-TTM-018 |
| [API-TTM-033](../../06-modules/20-transaction-time-machine/api-specification.md#L43) | PUT `/ttm/investigations/{investigationId}/findings` | PERM-TTM-009 | FEAT-TTM-007, FEAT-TTM-019 |
| [API-TTM-034](../../06-modules/20-transaction-time-machine/api-specification.md#L44) | POST `/ttm/investigations/{investigationId}/conclude` | PERM-TTM-023 | FEAT-TTM-019 |
| [API-TTM-035](../../06-modules/20-transaction-time-machine/api-specification.md#L45) | POST `/ttm/investigations/{investigationId}/reports` | PERM-TTM-025 | FEAT-TTM-019 |
| [API-TTM-036](../../06-modules/20-transaction-time-machine/api-specification.md#L46) | POST `/ttm/investigations/{investigationId}/transitions` | PERM-TTM-023 | FEAT-TTM-019 |
| [API-TTM-037](../../06-modules/20-transaction-time-machine/api-specification.md#L47) | GET `/ttm/audit-trail/{auditLogId}` | PERM-TTM-017 | FEAT-TTM-012 |
| [API-TWN-001](../../06-modules/19-event-digital-twin/api-specification.md#L11) | POST `/api/v1/simulation/scenarios` | PERM-TWN-001 | FEAT-TWN-001 |
| [API-TWN-002](../../06-modules/19-event-digital-twin/api-specification.md#L12) | GET `/api/v1/simulation/scenarios` | PERM-TWN-002 | FEAT-TWN-001 |
| [API-TWN-003](../../06-modules/19-event-digital-twin/api-specification.md#L13) | GET `/api/v1/simulation/scenarios/{scenarioId}` | PERM-TWN-002 | FEAT-TWN-001 |
| [API-TWN-004](../../06-modules/19-event-digital-twin/api-specification.md#L14) | PATCH `/api/v1/simulation/scenarios/{scenarioId}` | PERM-TWN-003 | FEAT-TWN-001, FEAT-TWN-004, FEAT-TWN-006, FEAT-TWN-008, FEAT-TWN-015, FEAT-TWN-016, FEAT-TWN-017 |
| [API-TWN-005](../../06-modules/19-event-digital-twin/api-specification.md#L15) | POST `/api/v1/simulation/scenarios/{scenarioId}/versions` | PERM-TWN-001 | FEAT-TWN-001, FEAT-TWN-008 |
| [API-TWN-006](../../06-modules/19-event-digital-twin/api-specification.md#L16) | POST `/api/v1/simulation/scenarios/{scenarioId}/archive` | PERM-TWN-004 | FEAT-TWN-001 |
| [API-TWN-007](../../06-modules/19-event-digital-twin/api-specification.md#L17) | PUT `/api/v1/simulation/scenarios/{scenarioId}/behavior-profiles` | PERM-TWN-003 | FEAT-TWN-002 |
| [API-TWN-008](../../06-modules/19-event-digital-twin/api-specification.md#L18) | PUT `/api/v1/simulation/scenarios/{scenarioId}/incidents` | PERM-TWN-010 | FEAT-TWN-007 |
| [API-TWN-009](../../06-modules/19-event-digital-twin/api-specification.md#L19) | POST `/api/v1/simulation/runs` | PERM-TWN-005 | FEAT-TWN-003, FEAT-TWN-004, FEAT-TWN-011 |
| [API-TWN-010](../../06-modules/19-event-digital-twin/api-specification.md#L20) | GET `/api/v1/simulation/runs` | PERM-TWN-007 | FEAT-TWN-003, FEAT-TWN-019 |
| [API-TWN-011](../../06-modules/19-event-digital-twin/api-specification.md#L21) | GET `/api/v1/simulation/runs/{runId}` | PERM-TWN-007 | FEAT-TWN-003, FEAT-TWN-005, FEAT-TWN-011 |
| [API-TWN-012](../../06-modules/19-event-digital-twin/api-specification.md#L22) | POST `/api/v1/simulation/runs/{runId}/pause` | PERM-TWN-006 | FEAT-TWN-010 |
| [API-TWN-013](../../06-modules/19-event-digital-twin/api-specification.md#L23) | POST `/api/v1/simulation/runs/{runId}/resume` | PERM-TWN-006 | FEAT-TWN-010 |
| [API-TWN-014](../../06-modules/19-event-digital-twin/api-specification.md#L24) | PATCH `/api/v1/simulation/runs/{runId}/speed` | PERM-TWN-006 | FEAT-TWN-009 |
| [API-TWN-015](../../06-modules/19-event-digital-twin/api-specification.md#L25) | POST `/api/v1/simulation/runs/{runId}/cancel` | PERM-TWN-006 | FEAT-TWN-010 |
| [API-TWN-016](../../06-modules/19-event-digital-twin/api-specification.md#L26) | GET `/api/v1/simulation/runs/{runId}/events` | PERM-TWN-007 | FEAT-TWN-003 |
| [API-TWN-017](../../06-modules/19-event-digital-twin/api-specification.md#L27) | GET `/api/v1/simulation/runs/{runId}/metrics` | PERM-TWN-007 | FEAT-TWN-003, FEAT-TWN-005 |
| [API-TWN-018](../../06-modules/19-event-digital-twin/api-specification.md#L28) | POST `/api/v1/simulation/comparisons` | PERM-TWN-008 | FEAT-TWN-012 |
| [API-TWN-019](../../06-modules/19-event-digital-twin/api-specification.md#L29) | POST `/api/v1/simulation/what-if` | PERM-TWN-005, PERM-TWN-008 | FEAT-TWN-013, FEAT-TWN-017 |
| [API-TWN-020](../../06-modules/19-event-digital-twin/api-specification.md#L30) | GET `/api/v1/simulation/runs/{runId}/report?format=pdf\\|csv\\|json` | PERM-TWN-009 | FEAT-TWN-014 |
| [API-TWN-021](../../06-modules/19-event-digital-twin/api-specification.md#L31) | POST `/api/v1/simulation/comparisons/report` | PERM-TWN-009 | FEAT-TWN-014 |
| [API-TWN-022](../../06-modules/19-event-digital-twin/api-specification.md#L32) | Internal `SimulationFacade.requestRecoveryDryRun(cmd)` (service interface trong monolith, không public REST) | PERM-TWN-011 | FEAT-TWN-007 |
| [API-TWN-023](../../06-modules/19-event-digital-twin/api-specification.md#L33) | GET `/api/v1/simulation/scenarios/{scenarioId}/population-preview` | PERM-TWN-002 | FEAT-TWN-015 |
| [API-TWN-024](../../06-modules/19-event-digital-twin/api-specification.md#L34) | POST `/api/v1/simulation/replications` | PERM-TWN-005 | FEAT-TWN-019 |
| [API-TWN-025](../../06-modules/19-event-digital-twin/api-specification.md#L35) | POST `/api/v1/simulation/decision-analyses` | PERM-TWN-012 | FEAT-TWN-018, FEAT-TWN-019, FEAT-TWN-020 |
| [API-TWN-026](../../06-modules/19-event-digital-twin/api-specification.md#L36) | GET `/api/v1/simulation/decision-analyses` | PERM-TWN-013 | FEAT-TWN-018, FEAT-TWN-021 |
| [API-TWN-027](../../06-modules/19-event-digital-twin/api-specification.md#L37) | GET `/api/v1/simulation/decision-analyses/{analysisId}` | PERM-TWN-013 | FEAT-TWN-018, FEAT-TWN-019, FEAT-TWN-020 |
| [API-TWN-028](../../06-modules/19-event-digital-twin/api-specification.md#L38) | GET `/api/v1/simulation/history` | PERM-TWN-013 | FEAT-TWN-021 |
| [API-TWN-029](../../06-modules/19-event-digital-twin/api-specification.md#L39) | POST `/api/v1/simulation/config-promotions` | PERM-TWN-014 | FEAT-TWN-022 |
| [API-TWN-030](../../06-modules/19-event-digital-twin/api-specification.md#L40) | GET `/api/v1/simulation/config-promotions` | PERM-TWN-015 | FEAT-TWN-022 |
| [API-TWN-031](../../06-modules/19-event-digital-twin/api-specification.md#L41) | GET `/api/v1/simulation/config-promotions/{promotionId}` | PERM-TWN-015 | FEAT-TWN-022 |
| [API-TWN-032](../../06-modules/19-event-digital-twin/api-specification.md#L42) | POST `/api/v1/simulation/config-promotions/{promotionId}/cancel` | PERM-TWN-014 | FEAT-TWN-022 |
| [API-TWN-033](../../06-modules/19-event-digital-twin/api-specification.md#L43) | GET `/api/v1/simulation/decision-analyses/{analysisId}/report?format=pdf\\|csv\\|xlsx\\|json` | PERM-TWN-009, PERM-TWN-013 | FEAT-TWN-014, FEAT-TWN-018 |
| [API-TWN-034](../../06-modules/19-event-digital-twin/api-specification.md#L44) | Internal `SimulationFacade.reportPromotionResult(cmd)` (module đích gọi sau khi áp dụng/từ chối) | UNKNOWN | FEAT-TWN-022 |
| [API-WRM-001](../../06-modules/05-virtual-waiting-room/api-specification.md#L11) | POST `/performances/{performanceId}/queue/entries` | PERM-WRM-001 | FEAT-WRM-001, FEAT-WRM-002, FEAT-WRM-006, FEAT-WRM-007, FEAT-WRM-008, FEAT-WRM-016, FEAT-WRM-017, FEAT-WRM-018 |
| [API-WRM-002](../../06-modules/05-virtual-waiting-room/api-specification.md#L12) | GET `/queue/entries/{entryId}` | PERM-WRM-002 | FEAT-WRM-003, FEAT-WRM-004, FEAT-WRM-006, FEAT-WRM-007, FEAT-WRM-014, FEAT-WRM-016, FEAT-WRM-018 |
| [API-WRM-003](../../06-modules/05-virtual-waiting-room/api-specification.md#L13) | DELETE `/queue/entries/{entryId}` | PERM-WRM-003 | FEAT-WRM-001, FEAT-WRM-006 |
| [API-WRM-004](../../06-modules/05-virtual-waiting-room/api-specification.md#L14) | POST `/queue/entries/{entryId}/heartbeat` | PERM-WRM-002 | FEAT-WRM-006, FEAT-WRM-007 |
| [API-WRM-005](../../06-modules/05-virtual-waiting-room/api-specification.md#L15) | POST `/queue/entries/{entryId}/claim` | PERM-WRM-004 | FEAT-WRM-005, FEAT-WRM-006, FEAT-WRM-008 |
| [API-WRM-006](../../06-modules/05-virtual-waiting-room/api-specification.md#L16) | GET `/performances/{performanceId}/queue` | UNKNOWN | FEAT-WRM-001, FEAT-WRM-006, FEAT-WRM-017 |
| [API-WRM-007](../../06-modules/05-virtual-waiting-room/api-specification.md#L17) | POST `/queue-rooms` | PERM-WRM-006 | FEAT-WRM-011, FEAT-WRM-016, FEAT-WRM-017, FEAT-WRM-018 |
| [API-WRM-008](../../06-modules/05-virtual-waiting-room/api-specification.md#L18) | PATCH `/queue-rooms/{roomId}` | PERM-WRM-006 | FEAT-WRM-009, FEAT-WRM-011, FEAT-WRM-015, FEAT-WRM-016, FEAT-WRM-018 |
| [API-WRM-009](../../06-modules/05-virtual-waiting-room/api-specification.md#L19) | POST `/queue-rooms/{roomId}/transitions` | PERM-WRM-007 | FEAT-WRM-011 |
| [API-WRM-010](../../06-modules/05-virtual-waiting-room/api-specification.md#L20) | PUT `/queue-rooms/{roomId}/admission-rate` | PERM-WRM-008 | FEAT-WRM-009, FEAT-WRM-015 |
| [API-WRM-011](../../06-modules/05-virtual-waiting-room/api-specification.md#L21) | GET `/queue-rooms/{roomId}/metrics` | PERM-WRM-009 | FEAT-WRM-004, FEAT-WRM-010, FEAT-WRM-015 |
| [API-WRM-012](../../06-modules/05-virtual-waiting-room/api-specification.md#L22) | GET `/queue-rooms/{roomId}/entries` | PERM-WRM-010 | FEAT-WRM-002, FEAT-WRM-008, FEAT-WRM-010 |
| [API-WRM-013](../../06-modules/05-virtual-waiting-room/api-specification.md#L23) | POST `/queue-rooms/{roomId}/entries/{entryId}/reject` | PERM-WRM-011 | FEAT-WRM-008 |
| [API-WRM-014](../../06-modules/05-virtual-waiting-room/api-specification.md#L24) | — (in-process)  | UNKNOWN | FEAT-WRM-012 |
| [API-WRM-015](../../06-modules/05-virtual-waiting-room/api-specification.md#L25) | PUT `/admin/queue-policies` | PERM-WRM-012 | FEAT-WRM-009, FEAT-WRM-011 |
| [API-WRM-016](../../06-modules/05-virtual-waiting-room/api-specification.md#L26) | POST `/queue/entries/{entryId}/recall` | PERM-WRM-013 | FEAT-WRM-014 |
| [API-WRM-017](../../06-modules/05-virtual-waiting-room/api-specification.md#L27) | GET `/performances/{performanceId}/queue-rooms` | PERM-WRM-005 | FEAT-WRM-010, FEAT-WRM-017 |

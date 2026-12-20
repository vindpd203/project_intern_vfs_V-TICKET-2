# Business Rules — V-TICKET 2.0 (tổng hợp)

> File này (1) phân biệt các loại ràng buộc, (2) **định nghĩa** các quy tắc xuyên module `BR-GEN-NNN`,
> (3) chỉ mục tới `business-rules.md` của 20 module — nơi định nghĩa `BR-<CODE>-NNN`.
> Invariant `INV-NNN` được định nghĩa tại [business-invariants.md](business-invariants.md), không lặp lại ở đây.
> Trạng thái: **Đề xuất** — chưa có quy tắc nào được hiện thực trong code.

## 1. Business Rule vs Invariant vs Technical Constraint vs Configurable Policy

Định nghĩa gốc: [business-invariants.md §1](business-invariants.md#1-phân-biệt-các-loại-ràng-buộc). Áp dụng trong V-TICKET:

| Loại | Câu hỏi nhận diện | Ai được thay đổi | Vi phạm nghĩa là | Ví dụ V-TICKET |
|---|---|---|---|---|
| **Business Invariant** (`INV-NNN`) | "Nếu sai thì dữ liệu có hỏng không?" | Không ai — kể cả Super Admin | Lỗi hệ thống, phải chặn ở DB/domain | INV-001 một ghế không thuộc hai hold/đơn |
| **Business Rule** (`BR-<CODE>-NNN`) | "Đây là cách doanh nghiệp muốn vận hành, có thể có ngoại lệ được duyệt?" | Qua quy trình phê duyệt, `booking.override` có audit | Hành động bị từ chối với mã lỗi nghiệp vụ | Hoàn tiền vượt ngưỡng cần Accountant duyệt |
| **Configurable Policy** (gắn `Type = Configurable Policy`) | "Đây có phải một con số/tham số có mặc định?" | Organizer/Super Admin trong giới hạn cho phép | Không phải vi phạm — chỉ là giá trị khác | `hold.ttl_seconds = 300`, `order.max_tickets = 6` |
| **Technical Constraint** (gắn `Type = Technical Constraint`) | "Giới hạn này đến từ kiến trúc/hạ tầng?" | Đổi qua ADR | Request bị chặn ở tầng hạ tầng/API | Idempotency-Key bắt buộc, tiền là BIGINT VND |

```mermaid
flowchart TD
    Q1{"Nếu vi phạm, dữ liệu có sai vĩnh viễn?"} -->|"Có"| INV["Business Invariant (INV)"]
    Q1 -->|"Không"| Q2{"Là tham số có giá trị mặc định?"}
    Q2 -->|"Có"| POL["Configurable Policy"]
    Q2 -->|"Không"| Q3{"Xuất phát từ kiến trúc hoặc hạ tầng?"}
    Q3 -->|"Có"| TEC["Technical Constraint"]
    Q3 -->|"Không"| BR["Business Rule"]
```

**Quy ước mã:** mọi loại trừ invariant đều dùng mã `BR-<CODE>-NNN` và phân biệt bằng trường `Type`. Quy tắc dùng chung cho nhiều module dùng `BR-GEN-NNN` (định nghĩa tại file này).

## 2. Quy tắc xuyên module (BR-GEN)

### BR-GEN-001 — Thao tác tài chính/giữ chỗ phải idempotent

| Trường | Nội dung |
|---|---|
| Description | Request tạo hold, tạo đơn, thanh toán, hoàn tiền bắt buộc có header `Idempotency-Key`. Cùng key + cùng người dùng + cùng payload trả lại **đúng kết quả đã lưu**; cùng key nhưng payload khác bị từ chối |
| Reason | Khách bấm lại/mạng chập chờn khi mở bán; rủi ro R03 thanh toán trùng |
| Trigger | Mọi request `POST` tới endpoint hold, order, payment, refund |
| Conditions | Key là UUID; lưu trong `idempotency_records` tối thiểu 24 giờ (đề xuất) |
| Expected Result | Không tạo hai hold/đơn/payment/refund cho một lần thao tác của khách |
| Exception | Thiếu key → `400` `GEN_IDEMPOTENCY_KEY_REQUIRED`; key trùng khác payload → `422` `GEN_IDEMPOTENCY_KEY_REUSED`; request đầu đang xử lý → `409` `GEN_IDEMPOTENCY_IN_PROGRESS` (mã chung do middleware idempotency sinh, module không tự định nghĩa) |
| Enforcement Layer | API (middleware) + Database (unique key) |
| Related Features | Giữ ghế, tạo đơn (MOD-04); thanh toán, hoàn tiền (MOD-08) |
| Related Test Cases | Nhóm TC idempotency trong `test-cases.md` của MOD-04, MOD-08; PoC-02 |
| Type | Technical Constraint |

### BR-GEN-002 — Server là nơi duy nhất tính tiền

| Trường | Nội dung |
|---|---|
| Description | Giá vé, giảm giá, phí, tổng tiền luôn được tính lại phía server từ `price_tables`/`price_locks`; mọi giá trị tiền do client gửi lên bị bỏ qua |
| Reason | Chống sửa giá phía client; bảo đảm INV-010 |
| Trigger | Tạo đơn, áp voucher, thanh toán, hoàn tiền |
| Conditions | Mọi đơn |
| Expected Result | `orders.total_amount` = công thức INV-010, đơn vị VND nguyên |
| Exception | Giá thay đổi sau khi giữ ghế: áp dụng giá đã khóa trong thời gian hold |
| Enforcement Layer | Domain service (BKG, PRC) |
| Related Features | Tạo đơn (MOD-04), khóa giá, voucher (MOD-07) |
| Related Test Cases | Xem `test-cases.md` MOD-04, MOD-07 (nhóm business rule về tổng tiền) |
| Type | Business Rule |

### BR-GEN-003 — Ghi audit log cho hành động nhạy cảm

| Trường | Nội dung |
|---|---|
| Description | Các hành động: duyệt/từ chối (sự kiện, hoàn tiền, phương án phục hồi, giao dịch bù trừ), khóa/mở khóa ghế, đổi role/permission, thay đổi policy, override, break-glass, xem PII không che — phải ghi `audit_logs` gồm actor, role, scope, hành động, đối tượng, trước/sau, lý do, correlation id, thời điểm |
| Reason | Truy vết, giải quyết tranh chấp, kiểm toán (BRQ-028) |
| Trigger | Hoàn tất (thành công hoặc bị từ chối do quyền) một hành động thuộc danh sách |
| Conditions | Danh sách hành động nhạy cảm do từng module khai báo trong `roles-permissions.md` (cột Audit) |
| Expected Result | Audit ghi trong cùng transaction với thay đổi nghiệp vụ; không sửa/xóa được (INV-013) |
| Exception | Không có — nếu ghi audit thất bại thì hành động bị rollback |
| Enforcement Layer | Application (interceptor) + Database (append-only) |
| Related Features | Mọi module có hành động nhạy cảm; đặc tả tại [audit-logging.md](../15-security/audit-logging.md) |
| Related Test Cases | Xem module (nhóm TC permission/audit) |
| Type | Business Rule |

### BR-GEN-004 — Hành động nhạy cảm bắt buộc nhập lý do

| Trường | Nội dung |
|---|---|
| Description | Từ chối duyệt, hủy sự kiện/suất diễn, khóa ghế thủ công, override, break-glass, giao dịch bù trừ phải có trường `reason` (10–500 ký tự) |
| Reason | Ngữ cảnh cho kiểm toán và thông báo cho khách |
| Trigger | Gọi API của các hành động trên |
| Conditions | Người dùng có quyền thực hiện hành động |
| Expected Result | Lý do lưu vào audit log và (khi liên quan khách) hiển thị trong thông báo |
| Exception | Thiếu/ngắn hơn 10 ký tự → `422` mã `<CODE>_REASON_REQUIRED` |
| Enforcement Layer | Frontend + API validation |
| Related Features | Duyệt sự kiện (MOD-02), khóa ghế (MOD-04), duyệt hoàn tiền (MOD-08), phương án phục hồi (MOD-12), bù trừ (MOD-20) |
| Related Test Cases | Xem `validations.md`/`test-cases.md` các module trên |
| Type | Business Rule |

### BR-GEN-005 — Maker-checker: không tự duyệt

| Trường | Nội dung |
|---|---|
| Description | Người khởi tạo một yêu cầu cần phê duyệt (hoàn tiền thủ công, phương án phục hồi, giao dịch bù trừ, gán role nền tảng) không được là người phê duyệt chính yêu cầu đó |
| Reason | Hiện thực SOD-01, SOD-02, SOD-04, SOD-06 |
| Trigger | Gọi API approve |
| Conditions | `approver_id = requester_id` hoặc approver không có permission duyệt trong scope |
| Expected Result | Từ chối `403` mã `<CODE>_SELF_APPROVAL_FORBIDDEN`; ghi audit lần thử |
| Exception | Không có ngoại lệ, kể cả Super Admin |
| Enforcement Layer | Domain service |
| Related Features | Duyệt hoàn tiền (MOD-08), duyệt phương án (MOD-12), bù trừ (MOD-20), gán role (MOD-01) |
| Related Test Cases | Xem module (nhóm TC SoD) |
| Type | Business Rule |

### BR-GEN-006 — Truy cập theo phạm vi (scope)

| Trường | Nội dung |
|---|---|
| Description | Role scope `ORGANIZATION`/`VENUE`/`EVENT`/`PERFORMANCE` chỉ đọc/ghi tài nguyên thuộc scope; truy cập tài nguyên ngoài scope trả `404` (không tiết lộ sự tồn tại) |
| Reason | Cách ly dữ liệu giữa các ban tổ chức |
| Trigger | Mọi request có xác thực tới tài nguyên có chủ sở hữu |
| Conditions | Thứ tự kiểm tra theo [role-overview.md §2.4](../05-roles-permissions/role-overview.md#24-thứ-tự-kiểm-tra-truy-cập) |
| Expected Result | Không rò rỉ dữ liệu chéo tổ chức |
| Exception | Role `PLATFORM` (Operator, Admin, Super Admin) đọc chéo theo permission, PII vẫn che (BR-GEN-007) |
| Enforcement Layer | API (guard) + Repository (lọc theo scope) |
| Related Features | Mọi module |
| Related Test Cases | Xem module (nhóm TC permission) |
| Type | Business Rule |

### BR-GEN-007 — Che dữ liệu cá nhân mặc định

| Trường | Nội dung |
|---|---|
| Description | Staff, Operator, Analyst, Admin thấy PII khách (tên, email, SĐT) ở dạng che (ví dụ `Ng*** V** A`, `a***@gmail.com`); Analyst chỉ dùng dữ liệu ẩn danh/tổng hợp |
| Reason | Least Privilege; bảo vệ dữ liệu cá nhân (BRQ-030) |
| Trigger | Trả dữ liệu chứa PII cho role không phải chủ sở hữu |
| Conditions | Không có support case/incident được ghi nhận |
| Expected Result | Response chứa giá trị đã che |
| Exception | Mở PII đầy đủ khi gắn với incident/support case, có lý do (BR-GEN-004) và audit (BR-GEN-003) |
| Enforcement Layer | Application (serializer theo role) |
| Related Features | Check-in (MOD-09), Operations (MOD-14), phân tích (MOD-11, MOD-19), quản trị (MOD-01) |
| Related Test Cases | Xem module (nhóm TC permission) |
| Type | Business Rule |

### BR-GEN-008 — Thời gian tính theo đồng hồ server, lưu UTC

| Trường | Nội dung |
|---|---|
| Description | Mọi hạn (hold TTL, grace period, offer deadline, giờ mở bán) tính theo đồng hồ server, lưu `timestamptz` UTC, hiển thị `Asia/Ho_Chi_Minh` |
| Reason | Tránh khách sửa giờ máy để kéo dài giữ ghế hoặc vào bán sớm |
| Trigger | Tạo/kiểm tra mọi mốc thời gian nghiệp vụ |
| Conditions | — |
| Expected Result | Đồng hồ đếm ngược phía client chỉ để hiển thị; server quyết định hết hạn |
| Exception | Không có |
| Enforcement Layer | Domain + Database |
| Related Features | Giữ ghế (MOD-04), phòng chờ (MOD-05), mở bán (MOD-02), recovery offer (MOD-12) |
| Related Test Cases | Xem module (nhóm TC boundary về thời gian) |
| Type | Technical Constraint |

### BR-GEN-009 — Tiền tệ VND số nguyên

| Trường | Nội dung |
|---|---|
| Description | Mọi số tiền lưu `BIGINT` đơn vị VND, không dùng số thực; V-TICKET 2.0 chỉ hỗ trợ VND |
| Reason | Tránh sai số làm tròn; sổ cái cân bằng (INV-003) |
| Trigger | Mọi phép tính và lưu trữ tiền |
| Conditions | — |
| Expected Result | Không có giá trị tiền lẻ thập phân |
| Exception | Đa tiền tệ là ngoài phạm vi đề tài (mọi phase) |
| Enforcement Layer | Database (kiểu cột) + Domain (value object Money) |
| Related Features | MOD-04, MOD-07, MOD-08, MOD-10 |
| Related Test Cases | Xem `test-cases.md` MOD-07, MOD-08 |
| Type | Technical Constraint |

### BR-GEN-010 — Thay đổi trạng thái phát domain event qua outbox

| Trường | Nội dung |
|---|---|
| Description | Mỗi thay đổi trạng thái aggregate ghi bản ghi `outbox_messages` và `domain_events` **cùng transaction** với thay đổi; tên event theo danh sách chuẩn (`booking.hold.created`…) |
| Reason | Module khác phản ứng tin cậy; truy vết bằng TTM (BRQ-025) |
| Trigger | Commit thay đổi trạng thái của aggregate |
| Conditions | — |
| Expected Result | Giao hàng at-least-once; consumer xử lý idempotent theo `eventId` |
| Exception | Không có — không phát event ngoài transaction |
| Enforcement Layer | Application (unit of work) + Database |
| Related Features | Mọi module có aggregate; [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Related Test Cases | Xem module (nhóm TC integration) |
| Type | Technical Constraint |

### BR-GEN-011 — Thay đổi policy không hồi tố

| Trường | Nội dung |
|---|---|
| Description | Thay đổi `event_policies` hoặc cấu hình nền tảng chỉ áp dụng cho hold/đơn/yêu cầu **tạo sau** thời điểm thay đổi; hold/đơn đang tồn tại giữ giá trị đã chụp (snapshot) lúc tạo |
| Reason | Công bằng với khách đang giao dịch; tránh hold bị rút ngắn đột ngột |
| Trigger | Cập nhật policy |
| Conditions | — |
| Expected Result | Hold tạo trước vẫn hết hạn theo `expires_at` ban đầu |
| Exception | Chính sách phân phối (MOD-16) bị khóa khi đợt bán đang diễn ra; chỉ Operator tạm dừng khẩn cấp có audit (SOD-07) |
| Enforcement Layer | Domain |
| Related Features | Event policy (MOD-02), giữ ghế (MOD-04), access policy (MOD-16) |
| Related Test Cases | Xem `test-cases.md` MOD-02, MOD-16 |
| Type | Business Rule |

### BR-GEN-012 — Policy có mặc định và giới hạn nền tảng

| Trường | Nội dung |
|---|---|
| Description | Policy cấu hình theo sự kiện có giá trị mặc định tại [domain-model.md §5](../08-system-design/domain-model.md#5-chính-sách-cấu-hình-mặc-định-configurable-policy) (`hold.ttl_seconds = 300`, `order.max_tickets = 6`, `hold.max_active_per_user_per_performance = 1`…); Organizer chỉ đặt giá trị trong khoảng min–max do Super Admin cấu hình ở cấp nền tảng |
| Reason | Linh hoạt theo sự kiện nhưng không phá vỡ năng lực hệ thống |
| Trigger | Tạo/cập nhật `event_policies` |
| Conditions | Sự kiện chưa ở trạng thái kết thúc |
| Expected Result | Giá trị ngoài khoảng bị từ chối `422` mã `EVT_POLICY_OUT_OF_BOUNDS` |
| Exception | Override cho đặt đoàn vượt `order.max_tickets` theo BR-GEN-015 |
| Enforcement Layer | Domain (MOD-02) |
| Related Features | Event policy (MOD-02) |
| Related Test Cases | Xem `test-cases.md` MOD-02 (boundary) |
| Type | Configurable Policy |

### BR-GEN-013 — Dữ liệu mô phỏng và benchmark được gắn nhãn, tách biệt

| Trường | Nội dung |
|---|---|
| Description | Dữ liệu mô phỏng/kiểm thử chỉ nằm trong schema `sim`/`lab`; mọi báo cáo benchmark ghi rõ cấu hình máy, dữ liệu, seed, phiên bản code và phương pháp quy đổi quy mô; không trình bày như số liệu vận hành thật |
| Reason | INV-012; rủi ro R07 benchmark trên một máy; tính trung thực báo cáo |
| Trigger | Tạo run mô phỏng/benchmark; xuất báo cáo |
| Conditions | — |
| Expected Result | Báo cáo thiếu metadata bị đánh dấu "không hợp lệ để so sánh" |
| Exception | Không có |
| Enforcement Layer | Database (schema, DB role) + Application (MOD-19, MOD-13) |
| Related Features | MOD-19, MOD-13 |
| Related Test Cases | Xem `test-cases.md` MOD-19, MOD-13 |
| Type | Business Rule |

### BR-GEN-014 — Thông báo thay đổi ảnh hưởng quyền lợi khách

| Trường | Nội dung |
|---|---|
| Description | Hoãn/hủy sự kiện hoặc suất diễn, đóng khu vực ghế, recovery offer, kết quả hoàn tiền phải được thông báo cho khách qua **in-app và email**, nêu lý do, lựa chọn, hạn phản hồi |
| Reason | Minh bạch; điều kiện để áp dụng hành động mặc định (INV-011) |
| Trigger | Các domain event `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.performance.cancelled`, `recovery.offer.sent`, `payment.refund.succeeded`, `payment.refund.failed` |
| Conditions | Khách là chủ sở hữu hiện tại của vé/đơn liên quan |
| Expected Result | Mỗi khách nhận đúng một thông báo cho mỗi sự kiện (khử trùng theo `eventId`) |
| Exception | Gửi email thất bại → retry; vẫn hiển thị in-app |
| Enforcement Layer | Application (notification consumer) |
| Related Features | MOD-02, MOD-08, MOD-12 |
| Related Test Cases | Xem `test-cases.md` MOD-12 (integration) |
| Type | Business Rule |

### BR-GEN-015 — Override chỉ vượt business rule, không vượt invariant

| Trường | Nội dung |
|---|---|
| Description | Quyền override (ví dụ `booking.override`) cho phép vượt **business rule/policy cấu hình được** (vượt 6 vé/đơn cho đoàn, giữ ghế `BLOCKED(QUOTA)`), không bao giờ vượt INV-001..INV-015 |
| Reason | [business-invariants.md §3](business-invariants.md#3-nguyên-tắc-với-admin--super-admin) |
| Trigger | Request có cờ override |
| Conditions | Người dùng có permission override trong scope; có lý do (BR-GEN-004) |
| Expected Result | Hành động thực hiện + audit (BR-GEN-003) |
| Exception | Override vi phạm invariant → từ chối như request thường |
| Enforcement Layer | Domain |
| Related Features | Đặt đoàn (MOD-04, MOD-15) |
| Related Test Cases | Xem `test-cases.md` MOD-04 (permission, business rule) |
| Type | Business Rule |

### BR-GEN-016 — Giới hạn tần suất request

| Trường | Nội dung |
|---|---|
| Description | Endpoint đăng nhập, giữ ghế, tham gia hàng đợi, thanh toán áp dụng rate limit theo người dùng và IP; vượt giới hạn trả `429` kèm `Retry-After` |
| Reason | Chống bot, brute-force, bảo vệ hệ thống giờ mở bán |
| Trigger | Request vượt ngưỡng trong cửa sổ thời gian |
| Conditions | Ngưỡng cụ thể là Configurable Policy cấp nền tảng (giá trị đề xuất tại module) |
| Expected Result | Request vượt ngưỡng không chạm tới tầng booking |
| Exception | Tài khoản dịch vụ của Performance Lab trong môi trường lab |
| Enforcement Layer | API gateway / middleware |
| Related Features | MOD-01, MOD-04, MOD-05, MOD-08 |
| Related Test Cases | Xem `test-cases.md` MOD-05 (performance), MOD-01 (security) |
| Type | Technical Constraint |

### BR-GEN-017 — PostgreSQL là nguồn sự thật cuối cùng của trạng thái ghế

| Trường | Nội dung |
|---|---|
| Description | Trạng thái ghế hiển thị (cache, WebSocket, Redis nếu được dùng) chỉ mang tính tham khảo; quyết định giữ/bán chỉ dựa trên cập nhật có điều kiện trong PostgreSQL |
| Reason | D-002 → [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md); INV-001 |
| Trigger | Mọi thao tác giữ, chuyển, bán, khóa ghế |
| Conditions | — |
| Expected Result | Khách thấy ghế "trống" nhưng đã bị giữ → nhận `409` `BKG_SEAT_UNAVAILABLE`, không bán trùng |
| Exception | Không có |
| Enforcement Layer | Database + Domain |
| Related Features | Giữ ghế (MOD-04), sơ đồ realtime (MOD-03), phân bổ (MOD-06, MOD-15), phục hồi (MOD-12) |
| Related Test Cases | Xem `test-cases.md` MOD-04 (concurrency); PoC-01 |
| Type | Technical Constraint |

### Tổng hợp BR-GEN

| Type | Số lượng | ID |
|---|---|---|
| Business Rule | 10 | 002, 003, 004, 005, 006, 007, 011, 013, 014, 015 |
| Technical Constraint | 6 | 001, 008, 009, 010, 016, 017 |
| Configurable Policy | 1 | 012 |
| **Tổng** | **17** | |

## 3. Chỉ mục business rules theo module

Mỗi module **định nghĩa** `BR-<CODE>-NNN` trong file riêng; bảng dưới chỉ là chỉ mục.

| Module | Mã | File | Chủ đề quy tắc chính |
|---|---|---|---|
| MOD-01 | ACC | [business-rules.md](../06-modules/01-account-identity/business-rules.md) | Đăng ký, khóa tài khoản, refresh token xoay vòng, gán role, two-person rule |
| MOD-02 | EVT | [business-rules.md](../06-modules/02-event-management/business-rules.md) | Vòng đời event/performance, duyệt, hoãn/hủy, event policy |
| MOD-03 | MAP | [business-rules.md](../06-modules/03-seat-map-engine/business-rules.md) | Sinh ghế, phiên bản bất biến, ghế tiếp cận/che khuất |
| MOD-04 | BKG | [business-rules.md](../06-modules/04-booking-engine/business-rules.md) | Giữ ghế nguyên tử, TTL, max vé/đơn, hết hạn, khóa ghế |
| MOD-05 | WRM | [business-rules.md](../06-modules/05-virtual-waiting-room/business-rules.md) | Xếp hàng, admission token, chống nhiều tab |
| MOD-06 | SSA | [business-rules.md](../06-modules/06-smart-seat-allocation/business-rules.md) | Ràng buộc cứng/mềm, chấm điểm, timeout + fallback |
| MOD-15 | GSO | [business-rules.md](../06-modules/15-global-seat-optimization/business-rules.md) | Phân bổ lô, giảm ghế lẻ, hold `ALLOCATION` |
| MOD-16 | FAE | [business-rules.md](../06-modules/16-fair-access-engine/business-rules.md) | Lottery, quota, khóa chính sách khi đang bán |
| MOD-07 | PRC | [business-rules.md](../06-modules/07-dynamic-pricing/business-rules.md) | Khóa giá, voucher, giới hạn biến động giá |
| MOD-08 | PAY | [business-rules.md](../06-modules/08-wallet-payment/business-rules.md) | Thanh toán, grace period, hoàn tiền, ngưỡng duyệt, sổ cái |
| MOD-09 | TKT | [business-rules.md](../06-modules/09-ticket-checkin/business-rules.md) | Phát hành, chuyển nhượng, check-in, re-entry |
| MOD-10 | RSL | [business-rules.md](../06-modules/10-resale-marketplace/business-rules.md) | Trần giá, listing, tranh chấp |
| MOD-11 | AIM | [business-rules.md](../06-modules/11-ai-machine-learning/business-rules.md) | Dữ liệu ẩn danh, promote mô hình |
| MOD-17 | FRG | [business-rules.md](../06-modules/17-predictive-seat-fragmentation/business-rules.md) | Snapshot phân mảnh, ngưỡng cảnh báo |
| MOD-18 | REC | [business-rules.md](../06-modules/18-explainable-recommendation/business-rules.md) | Giải thích gợi ý, trọng số sở thích |
| MOD-19 | TWN | [business-rules.md](../06-modules/19-event-digital-twin/business-rules.md) | Seed, tách dữ liệu, dry-run |
| MOD-12 | RCV | [business-rules.md](../06-modules/12-adaptive-recovery/business-rules.md) | Phương án, duyệt, offer, hành động mặc định |
| MOD-20 | TTM | [business-rules.md](../06-modules/20-transaction-time-machine/business-rules.md) | Replay, snapshot, giao dịch bù trừ |
| MOD-13 | LAB | [business-rules.md](../06-modules/13-performance-laboratory/business-rules.md) | Kịch bản đo, metadata benchmark |
| MOD-14 | OPS | [business-rules.md](../06-modules/14-infrastructure-devops/business-rules.md) | Job, cảnh báo, backup |

## 4. Liên kết

- [Business Invariants](business-invariants.md) · [Business Requirements](business-requirements.md) · [Role Overview](../05-roles-permissions/role-overview.md)
- [Consistency Strategy](../08-system-design/consistency-strategy.md) · [Concurrency Strategy](../08-system-design/concurrency-strategy.md)

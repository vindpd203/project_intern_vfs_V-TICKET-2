# Integration Testing — V-TICKET 2.0

> Identity, health, migration runner và `withTransaction` (deadlock thật, lock/statement timeout) có Jest trên PostgreSQL; `setup()` áp migration trước khi chạy. CI dùng PostgreSQL service container thay Testcontainers (D-VS-12, PO duyệt 21/12/2026). Các chỗ còn ghi Testcontainers trong tài liệu test đọc là PostgreSQL thật. Xem [test đang có](../../Backend/test/identity/).
> Lý do không dùng SQLite/mock DB: invariant của V-TICKET nằm ở partial unique index, trigger, quyền DB role — chỉ PostgreSQL thật chứng minh được.

## 1. Thiết lập

| Hạng mục | Đề xuất |
|---|---|
| Container | Một container PostgreSQL mỗi lần chạy suite (global setup), phiên bản trùng phiên bản dùng ở Docker Compose — chốt khi khởi tạo |
| Schema | Khởi tạo schema trên DB sạch; thêm schema `sim`, `lab` và DB role theo ADR-010 |
| Cô lập giữa test | Mỗi file test một database tạo từ template (`CREATE DATABASE … TEMPLATE`) **hoặc** `TRUNCATE` các bảng nghiệp vụ trước mỗi test. Không dùng "rollback transaction bao ngoài" cho test có nhiều kết nối/transaction riêng (outbox, concurrency) |
| Redis | Container Redis chỉ khi ADR-008 được chấp nhận |
| Thời gian | Clock inject được; job expire hold gọi trực tiếp thay vì chờ cron |
| Payment | `SimulatedPaymentAdapter` cấu hình kết quả theo test (thành công, thất bại, timeout, callback trễ) |
| Dữ liệu | Seed tối thiểu: 1 organization, 1 venue, 1 seat map version `PUBLISHED`, 1 event `PUBLISHED`, 1 performance `ON_SALE` ~100 ghế |

## 2. Nhóm kịch bản

| Nhóm | Kịch bản | Kỳ vọng | INV / ADR |
|---|---|---|---|
| Constraint DB | Ghi trực tiếp hai vé hợp lệ cho cùng `performance_seat_id` | DB từ chối (unique violation) | INV-002 |
| | Hai `payments` `SUCCEEDED` cho một đơn | DB từ chối | INV-004 |
| | Hai `checkins` `ACCEPTED` cho một vé | DB từ chối | INV-006 |
| | `UPDATE seat_map_versions` khi `PUBLISHED` | Trigger từ chối | INV-008 |
| | `journal_entries` lệch Nợ/Có | Từ chối | INV-003 |
| Append-only | DB role ứng dụng chạy `UPDATE`/`DELETE` trên `audit_logs`, `domain_events` | Permission denied | INV-013 |
| Cách ly mô phỏng | DB role `sim` ghi vào `public.performance_seats` | Permission denied | INV-012 |
| Giữ ghế | `POST /api/v1/holds` cho ghế `AVAILABLE` → 201; cho ghế `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED` hoặc `RECOVERY_HOLD` → 409 `BKG_SEAT_UNAVAILABLE`, không ghế nào trong yêu cầu bị giữ một phần | Tất cả hoặc không | INV-001, ADR-012 |
| Hết hạn | Tạo hold, tiến clock 301 giây, chạy job expire | Hold `EXPIRED`, ghế `AVAILABLE`, `booking.hold.expired` trong outbox | BR hold TTL |
| Outbox nguyên tử | Lỗi giả lập sau khi ghi outbox, trước commit | Không có cả thay đổi trạng thái lẫn outbox message | ADR-007 |
| Checkout | Hold → đơn → thanh toán thành công | Đơn `PAID`, ghế `SOLD`, hold `CONVERTED`, sau relay: vé `ISSUED` | INV-002, INV-010 |
| Hold đang thanh toán | Hold `PAYMENT_PENDING` quá `expires_at` nhưng còn trong `payment.grace_seconds`; chạy job expire | Ghế vẫn `PAYMENT_PENDING`; hết TTL + grace → hold `EXPIRED`, ghế `AVAILABLE` (TC-BKG-095) | domain-model §3.4 |
| Thanh toán trễ (WF-GEN-014) | Payment `SUCCEEDED` sau khi hold đã `EXPIRED` | Refund `LATE_PAYMENT` tự duyệt, không có vé, đơn giữ `EXPIRED`, ghế không bị giành lại từ người khác | R03, INV-001 |
| Đã trả tiền chưa có vé (WF-GEN-015) | Đơn `PAID`, consumer phát vé tắt quá ngưỡng | `payment.payment.orphaned` phát đúng 1 lần; tự khép khi vé được phát (TC-PAY-079) | INV-002 |
| Đơn 0 đồng | Vé mời từ ghế `RESERVED` / đơn giảm toàn bộ | Đơn `PENDING_PAYMENT → PAID` không tạo payment; ghế `SOLD` | INV-004 |
| Engine phê duyệt | Module tạo `approval_requests`; người duyệt quyết định | Module nhận `identity.approval.approved`/`rejected` qua outbox, consumer idempotent; ACC không ghi bảng module khác (BR-ACC-056) | BR-ACC-052…056 |
| Notification Center | Adapter email mô phỏng lỗi tạm thời | Delivery `FAILED` → retry có backoff → `SENT`; không gửi trùng khi relay giao lại event (`processed_events`) | FEAT-OPS-026 |
| Idempotency | Gửi lại cùng `Idempotency-Key` + body | Cùng response, không tạo bản ghi mới; body khác → 422 | [error-handling §5](../13-engineering/error-handling.md) |
| Phân quyền | Customer A đọc đơn của B; Organizer tổ chức X sửa sự kiện tổ chức Y; Staff check-in cổng không được phân công | 404 khi tài nguyên ngoài scope (Customer A/B, Organizer X/Y); 403 khi Staff không có assignment cổng (thiếu quyền), có audit với hành động bị từ chối thuộc danh mục audit | [authorization-security](../15-security/authorization-security.md) |
| SoD | Người tạo refund thủ công tự duyệt | 403 | SOD-01 |
| Event handler | Relay giao cùng `booking.order.paid` hai lần | Chỉ phát một bộ vé | INV-002 |

Mỗi kịch bản sẽ trở thành `TC-<CODE>-NNN` loại `integration` trong `test-cases.md` của module sở hữu.

## 3. Quy tắc assert

- Assert **trạng thái DB cuối** (đếm dòng, trạng thái) và **outbox**, không chỉ HTTP status.
- Với lỗi: assert `code` trong problem+json, không assert chuỗi `detail` tiếng Việt (thay đổi theo copywriting).

## 4. Chạy trong CI

Gate G5 ([code-quality §1](../13-engineering/code-quality.md)). Runner GitHub Actions cần Docker; thời gian mục tiêu < 10 phút. Service container được dọn khi job kết thúc.

## 5. Liên kết

[test-strategy](test-strategy.md) · [concurrency-testing](concurrency-testing.md) · [constraints](../09-database/constraints.md) · [transaction-strategy](../09-database/transaction-strategy.md)

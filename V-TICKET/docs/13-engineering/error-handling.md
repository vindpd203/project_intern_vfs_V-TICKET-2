# Error Handling — V-TICKET 2.0

> Chiến lược phân loại, ánh xạ, retry và hiển thị lỗi. **Đề xuất**.
> Danh mục mã lỗi chính thức: [10-api/error-codes.md](../10-api/error-codes.md). Mã trong file này là **ví dụ minh họa**; nếu khác, `error-codes.md` thắng.
> Nguyên tắc nền: checklist Error Handling trong báo cáo [Day 1 §4.2](../../../report/Day1_18_12_2026.md).

## 1. Phân loại lỗi

| Tầng | Nguồn | Ví dụ V-TICKET | Retry? | HTTP |
|---|---|---|---|---|
| **Domain** | Vi phạm business rule, state guard, invariant | Ghế không còn `AVAILABLE`; hold hết hạn; vượt 6 vé/đơn; vé đã check-in; hoàn vượt số đã trả (INV-005) | Không (trừ khi người dùng đổi input) | 409 / 422 |
| **Application** | Input, xác thực, quyền, idempotency, rate limit | Body sai định dạng; token hết hạn; không có `refund.approve`; `Idempotency-Key` dùng lại với payload khác | Chỉ 401 (sau refresh) và 429 (sau `Retry-After`) | 400 / 401 / 403 / 404 / 409 / 422 / 429 |
| **Infrastructure** | DB, Redis, provider thanh toán mô phỏng, mạng | Deadlock/serialization failure; PostgreSQL không kết nối; provider timeout | Có, theo §4 | 503 / 504 (500 nếu không phân loại được) |

## 2. Ánh xạ sang problem+json (RFC 9457)

Error middleware cuối chuỗi Express là **nơi duy nhất** tạo response lỗi — **Current:** `problemHandler` trong `Backend/src/shared/presentation/http/problem-handler.ts` (map `DomainError`, `ZodError`, JSON hỏng; còn lại `GEN_INTERNAL_ERROR` 500 và `console.error`). Khoảng trống so với định dạng đích dưới đây: chưa sinh `traceId` (cần middleware request-id/OTel trước module thứ hai), `type` dùng `https://docs.v-ticket.local/errors/<code>`, `title` hiện là `code`. Định dạng đích:

```json
{
  "type": "https://docs.v-ticket.local/errors/BKG_SEAT_UNAVAILABLE",
  "title": "Ghế không còn trống",
  "status": 409,
  "detail": "Một hoặc nhiều ghế bạn chọn vừa được người khác giữ. Vui lòng chọn ghế khác.",
  "instance": "/api/v1/holds",
  "code": "BKG_SEAT_UNAVAILABLE",
  "traceId": "01J…",
  "unavailableSeatIds": ["…"]
}
```

| Lỗi | `code` (ví dụ) | HTTP | `detail` hiển thị cho người dùng (tiếng Việt) |
|---|---|---|---|
| Ghế đã bị giữ/bán | `BKG_SEAT_UNAVAILABLE` | 409 | Ghế vừa được người khác giữ. Vui lòng chọn ghế khác. |
| Hold hết hạn | `BKG_HOLD_EXPIRED` | 409 | Thời gian giữ ghế đã hết. Vui lòng chọn lại ghế. |
| Vượt số vé/đơn | `BKG_MAX_TICKETS_EXCEEDED` | 422 | Mỗi đơn hàng tối đa {max} vé. |
| Chuyển trạng thái sai | `BKG_INVALID_STATE_TRANSITION` | 409 | Đơn hàng không ở trạng thái cho phép thao tác này. |
| Vé đã check-in | `TKT_ALREADY_CHECKED_IN` | 409 | Vé đã được sử dụng lúc {time} tại cổng {gate}. |
| Sai thông tin đăng nhập | `ACC_INVALID_CREDENTIALS` | 401 | Email hoặc mật khẩu không đúng. |
| Thiếu quyền | `GEN_FORBIDDEN` | 403 | Bạn không có quyền thực hiện thao tác này. |
| Tài nguyên ngoài phạm vi | `GEN_NOT_FOUND` | 404 | Không tìm thấy dữ liệu. (cố ý không phân biệt "không tồn tại" và "không thuộc phạm vi" — chống IDOR dò ID) |
| Validation | `GEN_VALIDATION_FAILED` | 400 | Dữ liệu chưa hợp lệ. (+ mảng `errors[]` theo field) |
| Thiếu `Idempotency-Key` | `GEN_IDEMPOTENCY_KEY_REQUIRED` | 400 | — (lỗi tích hợp, FE luôn gửi) |
| Key dùng lại, payload khác | `GEN_IDEMPOTENCY_KEY_REUSED` | 422 | Yêu cầu trùng mã với một yêu cầu khác. |
| Request cùng key đang xử lý | `GEN_IDEMPOTENCY_IN_PROGRESS` | 409 | Yêu cầu đang được xử lý, vui lòng đợi. |
| Rate limit | `GEN_RATE_LIMITED` | 429 + `Retry-After` | Bạn thao tác quá nhanh, vui lòng thử lại sau {n} giây. |
| DB/hạ tầng tạm thời | `GEN_SERVICE_UNAVAILABLE` | 503 + `Retry-After` | Hệ thống đang bận, vui lòng thử lại. |
| Không phân loại | `GEN_INTERNAL_ERROR` | 500 | Đã có lỗi xảy ra. Mã tra cứu: {traceId}. |

Quy tắc:
- `title`/`detail` tiếng Việt, **không** chứa stack trace, câu SQL, tên bảng, ID nội bộ của người khác.
- FE hiển thị theo `code` (bảng thông điệp phía FE); `detail` là fallback.
- `traceId` luôn có để hỗ trợ tra log; người dùng đọc mã này cho bộ phận hỗ trợ.
- Lỗi 5xx log mức `error` kèm `traceId`, `userId`, `code`; lỗi 4xx nghiệp vụ log mức `info`/`warn` (không làm nhiễu cảnh báo khi 10.000 người tranh một ghế sinh 9.999 lỗi 409 — đó là hành vi đúng).

## 3. Không bao giờ nuốt lỗi

| Cấm | Thay bằng |
|---|---|
| `catch {}` hoặc `catch (e) { return null }` | Rethrow có ngữ cảnh, hoặc map sang lỗi có mã |
| Promise không `await` (`publish(event)` thả nổi) | `await` hoặc ghi outbox trong transaction |
| Handler event lỗi rồi đánh dấu "đã xử lý" | Không ack; relay retry; quá ngưỡng → dead-letter + cảnh báo |
| Job expire hold lỗi một hold làm dừng cả lô | Xử lý từng hold, ghi lỗi từng item, tiếp tục lô |
| Trả 200 với `{ success: false }` | HTTP status đúng + problem+json |

Kiểm bằng lint: `no-empty`, `@typescript-eslint/no-floating-promises`, `@typescript-eslint/no-misused-promises` ([code-quality §2](code-quality.md)).

## 4. Retry

| Tình huống | Ai retry | Chính sách đề xuất | Điều kiện an toàn |
|---|---|---|---|
| PostgreSQL serialization failure / deadlock trong transaction giữ ghế | Backend (use case) | Tối đa 3 lần, backoff 20–100 ms có jitter | Toàn bộ transaction chạy lại từ đầu; không retry từng câu lệnh. **Current:** `withTransaction` chưa retry — thêm một lần ở `shared/infrastructure/database/postgres.ts` (SQLSTATE `40001`, `40P01`), không thêm ở từng module |
| `lock_timeout` / `statement_timeout` (`55P03`, `57014`) | Backend | Không retry trong request; trả 503 `GEN_SERVICE_UNAVAILABLE` + `Retry-After` | Đặt bằng `SET LOCAL` trong TX hot path (BKG T1: 2 s / 5 s) |
| Mất kết nối DB, 503 | Client | Exponential backoff + jitter, tối đa 3 lần, tôn trọng `Retry-After` | Chỉ với GET hoặc request có `Idempotency-Key` |
| Tạo hold / đơn / thanh toán / hoàn tiền | Client | Retry **cùng** `Idempotency-Key` | Server trả lại kết quả đã lưu trong `idempotency_records` thay vì thực hiện lại |
| Provider thanh toán timeout | Payment (backend) | **Hỏi trạng thái** (`getStatus`) trước; chỉ gửi lại `charge` với cùng khóa idempotent của provider | Không bao giờ tạo `payment_attempt` mới khi chưa biết attempt cũ thất bại (INV-004) |
| Outbox relay giao event lỗi | Relay | Backoff tăng dần, tối đa N lần (đề xuất 10) → dead-letter | Handler idempotent theo `event_id` |
| Refund `FAILED` | Job refund | Tối đa 5 lần, backoff theo phút → hàng xử lý thủ công cho Accountant | INV-005 kiểm lại mỗi lần |
| 409 `BKG_SEAT_UNAVAILABLE` | **Không retry** | Hiển thị ghế thay thế (gợi ý MOD-06/15) | Retry chỉ làm tăng tải tranh chấp |

## 5. Idempotent retry — luồng xử lý `Idempotency-Key`

| Trạng thái bản ghi `idempotency_records` (key + user + endpoint) | Hành vi |
|---|---|
| Không tồn tại | Tạo bản ghi `IN_PROGRESS` (unique), thực hiện nghiệp vụ, lưu status + body response |
| `IN_PROGRESS` | 409 `GEN_IDEMPOTENCY_IN_PROGRESS` |
| `COMPLETED`, hash payload trùng | Trả lại đúng response đã lưu (kể cả response lỗi nghiệp vụ 4xx) |
| `COMPLETED`, hash payload khác | 422 `GEN_IDEMPOTENCY_KEY_REUSED` |
| Lỗi 5xx giữa chừng | Bản ghi bị rollback cùng transaction → request sau được xử lý lại |

**Use case nhiều transaction hoặc gọi hệ thống ngoài** (API-PAY-004 với `SIM_CARD`, API-PAY-002): không thể rollback bản ghi cùng toàn bộ luồng. Quy tắc (Proposed): TX đầu ghi `IN_PROGRESS` (`locked_until` 30 s) **cùng** bản ghi nghiệp vụ có khóa unique (`payments` partial unique theo đơn); gọi provider ngoài TX; TX cuối ghi `COMPLETED` + response. Crash giữa chừng → sau `locked_until` request lặp lại được xử lý tiếp **từ bản ghi nghiệp vụ đã có** (đọc payment/attempt, `getStatus`), không tạo payment/attempt mới. An toàn nằm ở unique nghiệp vụ, không ở bảng idempotency.

Thời hạn lưu bản ghi: đề xuất 24 giờ (quyết định mở, ghi tại [transaction-strategy](../09-database/transaction-strategy.md)). Kiểm chứng: [concurrency-testing](../14-testing/concurrency-testing.md).

## 6. Frontend

| Lỗi | Hành vi UI |
|---|---|
| 409 ghế | Bỏ ghế khỏi lựa chọn, tô màu theo trạng thái mới, toast tiếng Việt |
| Hold hết hạn | Modal "Hết thời gian giữ ghế", quay lại sơ đồ |
| 401 | Gọi refresh một lần (ADR-011); thất bại → về đăng nhập, giữ `returnUrl` |
| 429 / 503 | Nút thử lại có đếm ngược theo `Retry-After`; không tự spam retry |
| Lỗi render canvas | Error boundary cho vùng sơ đồ; fallback danh sách ghế dạng bảng |

## 7. Liên kết

[error-codes](../10-api/error-codes.md) · [api-conventions](../10-api/api-conventions.md) · [failure-handling](../08-system-design/failure-handling.md) · [failure-simulation](../14-testing/failure-simulation.md)

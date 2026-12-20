# Validations — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Frontend dùng Zod (cùng schema chia sẻ với backend khi có thể); backend là tầng quyết định — không tin client.

## 1. Trường dữ liệu

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `performanceId` | uuid | Có | — | — | UUID hợp lệ, performance tồn tại | "Suất diễn không tồn tại" (`WRM_PERFORMANCE_NOT_FOUND`) |
| `clientSessionId` | uuid | Có | — | — | UUID v4 do client sinh mỗi tab | "Phiên không hợp lệ" (400) |
| cookie `vt_visitor` | string | Không | — | 256 ký tự | HMAC hợp lệ; sai → cấp mới, không lỗi | — |
| `X-Queue-Entry-Secret` | string | Guest: Có | 32 | 128 | So khớp `access_secret_hash` (constant-time) | "Không tìm thấy lượt chờ" (`WRM_ENTRY_NOT_FOUND`) |
| `opensAt` | timestamptz | Không | `now + 5 phút` | `salesOpenAt` (loại trừ) | `salesOpenAt − 120 phút ≤ opensAt < salesOpenAt` | "Giờ mở phòng phải trước giờ mở bán tối đa 120 phút" |
| `requireLoginToJoin` | boolean | Không | — | — | — | — |
| `admissionRatePerMinute` | int | Có (API-WRM-010) | 0 | hard cap | Organizer: `[rateMin, rateMax]` | "Tốc độ phải trong khoảng {min}–{max}/phút" (`WRM_RATE_OUT_OF_BOUNDS`) |
| `rateMinPerMinute`, `rateMaxPerMinute` | int | Không | 0 | hard cap | `rateMin ≤ rateMax`; chỉ Operator | "Biên tốc độ không hợp lệ" |
| `maxConcurrentAdmitted` | int | Không | 1 | 50.000 | — | "Số phiên đồng thời không hợp lệ" |
| `tokenTtlSeconds` | int | Không | 300 | 1800 | Khóa khi room `OPEN/PAUSED` | "TTL phải từ 5 đến 30 phút" |
| `disconnectGraceSeconds` | int | Không | 30 | 600 | Chỉ được tăng khi room đang chạy | "Thời gian ân hạn không hợp lệ" |
| `orderingPolicy` | enum | Không | — | — | `FIFO` (mặc định), `PRIORITY`, `RANDOMIZED_PRE_OPEN`, `FAE_POLICY` (ba giá trị sau cần MOD-16 — Phase 4); khóa khi chạy | "Không thể đổi chính sách khi phòng đang mở" (`WRM_CONFIG_LOCKED`); "Chế độ chưa khả dụng" (`WRM_MODE_NOT_AVAILABLE`) |
| `accessPolicyId` | uuid | Khi `orderingPolicy ≠ FIFO` | — | — | Policy MOD-16 tồn tại, cùng performance, loại khớp chế độ | "Cần chọn chính sách phân phối phù hợp" (`WRM_INVALID_CONFIG`) |
| `salesPhaseId` | uuid | Không | — | — | Đợt thuộc `performanceId`, `queue_enabled = true`, chưa `ENDED/CANCELLED`; mỗi đợt một room chưa đóng | "Đợt mở bán không hợp lệ" (`WRM_INVALID_CONFIG`) / `WRM_ROOM_ALREADY_EXISTS` |
| `presaleCode` | string | Khi room `eligibility = PRESALE_CODE` | 4 | 32 | So hash constant-time với mã của đợt; ≤ 5 lần sai/10 phút/user | "Mã mời không đúng" (`WRM_NOT_ELIGIBLE`) |
| `maxWaitMinutes` | int \| null | Không | 30 | 720 | Khi room `OPEN/PAUSED` chỉ được tăng hoặc đặt null | "Thời gian chờ tối đa từ 30 phút đến 12 giờ" (`WRM_INVALID_CONFIG`) / `WRM_CONFIG_LOCKED` |
| `overloadGuardEnabled` | boolean | Không | — | — | Chỉ Operator; tắt cần `reason` | "Vui lòng nhập lý do" (`WRM_REASON_REQUIRED`) |
| `queueCode` (query API-WRM-012) | string | Không | 8 | 9 | `^[0-9A-HJKMNP-TV-Z]{4}-?[0-9A-HJKMNP-TV-Z]{4}$` (Crockford Base32, không phân biệt hoa thường, bỏ gạch nối khi so) | "Mã hàng đợi không hợp lệ" (422) |
| `action` | enum | Có | — | — | `schedule/unschedule/open/pause/resume/close` theo bảng chuyển [state-machine.md](state-machine.md) | "Không thể {action} khi phòng {status}" (`WRM_INVALID_TRANSITION`) |
| `reason` | string | Operator: Có; `pause/close`: Có | 10 | 500 | Không chỉ khoảng trắng | "Vui lòng nhập lý do (≥ 10 ký tự)" (`WRM_REASON_REQUIRED`) |
| `caseRef` | string | Có (API-WRM-012/013) | 3 | 64 | `^[A-Z]{2,5}-\d{1,10}$` (ví dụ `INC-1024`, `SUP-77`) | "Cần mã sự cố/hỗ trợ" (`WRM_CASE_REF_REQUIRED`) |
| `reasonCode` | enum | Có (API-WRM-013) | — | — | `DUPLICATE`, `ABUSE` | "Lý do loại không hợp lệ" |
| `limit` | int | Không | 1 | 200 | Mặc định 50 | "limit phải từ 1 đến 200" |
| `from`, `to` | timestamptz | Không | — | — | `to − from ≤ 24h`, `from < to` | "Khoảng thời gian tối đa 24 giờ" (`WRM_INVALID_RANGE`) |
| `X-Admission-Token` | string (JWS) | Có khi tạo hold ở performance có room | — | 2 KB | 3 phần base64url; `alg` thuộc danh sách cho phép (không `none`) | Xem API-WRM-014 |

## 2. Phân tầng

| Tầng | Kiểm tra |
|---|---|
| Frontend | Định dạng, biên số, `opensAt` so với `salesOpenAt`, bắt buộc lý do; khóa trường theo trạng thái room; không cho poll nhanh hơn `pollAfterSeconds` |
| Backend (API) | Schema request, xác thực, permission + scope (role-overview §2.4), rate limit BR-WRM-012, chữ ký cookie/secret |
| Business (domain) | Trạng thái room cho phép (BR-WRM-001), 1 entry hiệu lực (BR-WRM-002), biên tốc độ (BR-WRM-020), khóa cấu hình (BR-WRM-019, BR-WRM-033), guard chuyển trạng thái, xác minh token (BR-WRM-006, BR-WRM-013), tư cách đợt bán (BR-WRM-029), điều kiện recall (BR-WRM-024) |
| Database | CHECK enum/biên, UNIQUE (`room_id`,`queue_number`), UNIQUE (`room_id`,`queue_code`), partial UNIQUE cho entry hiệu lực (gồm `SKIPPED`), partial UNIQUE một room `OPEN/PAUSED` mỗi performance, FK, optimistic lock `version` |

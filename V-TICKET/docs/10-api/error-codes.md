# Error Codes — V-TICKET 2.0

> Danh mục **toàn bộ** mã lỗi `<CODE>_<UPPER_SNAKE>` được định nghĩa trong `06-modules/*/api-specification.md` của 20 module (đánh số mới theo đặc tả v2, [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)) cộng nhóm mã chung `GEN_*`. Trạng thái: `⬜ Not Started (Planned)` — chưa có exception filter chạy thật.
> Danh mục được **sinh lại bằng script** quét bảng lỗi, cột "Lỗi" và câu mô tả lỗi trong 20 file `api-specification.md` (đợt đồng bộ wave-3, 20/12/2026); không thêm mã ngoài nguồn. HTTP status lấy từ nơi mã xuất hiện kèm status; ý nghĩa lấy từ bảng lỗi của module, nếu module chưa mô tả thì giữ mô tả của bản trước. Định dạng response: RFC 9457 problem+json + `code` + `traceId` ([api-conventions §5](api-conventions.md#5-định-dạng-lỗi-rfc-9457)).

## 1. Cách đọc

| Ký hiệu | Ý nghĩa |
|---|---|
| `409` | HTTP status thống nhất ở mọi nơi mã xuất hiện kèm status trong `api-specification.md` |
| `409 *` | File `api-specification.md` không ghi status cho mã này; status lấy từ bản danh mục trước (cần module xác nhận) |
| `— (nội bộ)` | Mã chỉ dùng làm `failure_reason` của job hoặc lỗi domain của service interface nội bộ — không trả qua HTTP |
| `⚠` | Mã xuất hiện với **nhiều** HTTP status — vi phạm quy tắc "mỗi mã đúng một status", liệt kê ở §4.7 |
| **Deprecated (ADR-014)** | Mã giữ trong danh mục để truy vết, không phát sinh từ endpoint đang hiệu lực, không tái sử dụng tên |
| *Ý nghĩa in nghiêng* | Module chỉ liệt kê mã, chưa mô tả |

## 2. Thống kê

| Chỉ số | Giá trị |
|---|---|
| Tổng số mã module phân biệt (không gồm `GEN_*`) | 821 |
| Mã chung `GEN_*` | 9 |
| Mã không ghi status trong api-specification (`*`) | 3 |
| Mã nội bộ không trả qua HTTP | 8 |
| Mã có nhiều HTTP status mâu thuẫn (⚠) | 3 |
| Mã Deprecated (ADR-014) | 8 |
| Mã chỉ xuất hiện ngoài api-specification (§4.10, không tính vào tổng) | 15 |

| Module | Số mã | Status `*` | Nội bộ | ⚠ | Deprecated |
|---|---|---|---|---|---|
| [MOD-01 ACC](../06-modules/01-account-identity/api-specification.md) | 74 | 0 | 0 | 2 | 0 |
| [MOD-02 EVT](../06-modules/02-event-management/api-specification.md) | 51 | 0 | 0 | 0 | 0 |
| [MOD-03 MAP](../06-modules/03-seat-map-engine/api-specification.md) | 43 | 0 | 0 | 0 | 0 |
| [MOD-04 BKG](../06-modules/04-booking-engine/api-specification.md) | 61 | 0 | 3 | 0 | 0 |
| [MOD-05 WRM](../06-modules/05-virtual-waiting-room/api-specification.md) | 29 | 0 | 0 | 1 | 0 |
| [MOD-06 SSA](../06-modules/06-smart-seat-allocation/api-specification.md) | 30 | 0 | 0 | 0 | 1 |
| [MOD-07 PRC](../06-modules/07-dynamic-pricing/api-specification.md) | 31 | 0 | 0 | 0 | 3 |
| [MOD-08 PAY](../06-modules/08-wallet-payment/api-specification.md) | 51 | 0 | 2 | 0 | 0 |
| [MOD-09 TKT](../06-modules/09-ticket-checkin/api-specification.md) | 48 | 0 | 0 | 0 | 0 |
| [MOD-10 RSL](../06-modules/10-resale-marketplace/api-specification.md) | 40 | 0 | 0 | 0 | 0 |
| [MOD-11 AIM](../06-modules/11-ai-machine-learning/api-specification.md) | 46 | 0 | 3 | 0 | 0 |
| [MOD-12 RCV](../06-modules/12-adaptive-recovery/api-specification.md) | 41 | 1 | 0 | 0 | 2 |
| [MOD-13 LAB](../06-modules/13-performance-laboratory/api-specification.md) | 35 | 2 | 0 | 0 | 2 |
| [MOD-14 OPS](../06-modules/14-infrastructure-devops/api-specification.md) | 30 | 0 | 0 | 0 | 0 |
| [MOD-15 GSO](../06-modules/15-global-seat-optimization/api-specification.md) | 30 | 0 | 0 | 0 | 0 |
| [MOD-16 FAE](../06-modules/16-fair-access-engine/api-specification.md) | 51 | 0 | 0 | 0 | 0 |
| [MOD-17 FRG](../06-modules/17-predictive-seat-fragmentation/api-specification.md) | 19 | 0 | 0 | 0 | 0 |
| [MOD-18 REC](../06-modules/18-explainable-recommendation/api-specification.md) | 25 | 0 | 0 | 0 | 0 |
| [MOD-19 TWN](../06-modules/19-event-digital-twin/api-specification.md) | 47 | 0 | 0 | 0 | 0 |
| [MOD-20 TTM](../06-modules/20-transaction-time-machine/api-specification.md) | 39 | 0 | 0 | 0 | 0 |
| **Tổng** | **821** | 3 | 8 | 3 | 8 |

## 3. Mã chung `GEN_*`

Do middleware/error middleware dùng chung sinh ra; mọi module dùng lại thay vì tạo mã riêng cùng nghĩa. **Current (21/12/2026):** `Backend/src/shared/presentation/http/problem-handler.ts` sinh `GEN_NOT_FOUND`, `GEN_VALIDATION_FAILED`, `GEN_INTERNAL_ERROR`; `GEN_FORBIDDEN` dùng ở API-ACC-006 (thiếu `X-Requested-With`); `requirePermission` (`shared/presentation/http/authorization.ts`) sinh `GEN_NOT_FOUND` khi ngoài scope và `GEN_FORBIDDEN` khi trong scope thiếu quyền. Các mã `GEN_*` còn lại chưa có nơi sinh. Status của `GEN_*` là chuẩn — module ghi khác status là mâu thuẫn (§4.7).

| Mã | HTTP | Ý nghĩa | Thông điệp tiếng Việt | Module đang tham chiếu trong api-specification |
|---|---|---|---|---|
| `GEN_FORBIDDEN` | 403 | Thiếu permission cho thao tác (đối tượng trong scope) | Bạn không có quyền thực hiện thao tác này. | — (quy ước chung, [api-conventions](api-conventions.md)) |
| `GEN_IDEMPOTENCY_IN_PROGRESS` | 409 | Request khác cùng `Idempotency-Key` đang xử lý, kèm `Retry-After` | Yêu cầu đang được xử lý, vui lòng đợi. | BKG, PAY |
| `GEN_IDEMPOTENCY_KEY_REQUIRED` | 400 | Thiếu header `Idempotency-Key` trên endpoint bắt buộc | Thiếu header Idempotency-Key. | AIM, BKG, RSL |
| `GEN_IDEMPOTENCY_KEY_REUSED` | 422 | `Idempotency-Key` đã dùng với payload khác (hash khác) | Yêu cầu trùng mã với một yêu cầu khác. | BKG, GSO, LAB, PAY, RCV, RSL, TWN |
| `GEN_INTERNAL_ERROR` | 500 | Lỗi không lường trước (exception chưa ánh xạ) | Đã có lỗi xảy ra. Mã tra cứu: {traceId}. | — (quy ước chung, [api-conventions](api-conventions.md)) |
| `GEN_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope (chống IDOR) | Không tìm thấy dữ liệu. | FAE, PRC |
| `GEN_RATE_LIMITED` | 429 | Vượt rate limit chung, kèm `Retry-After` | Bạn thao tác quá nhanh, vui lòng thử lại sau {n} giây. | — (quy ước chung, [api-conventions](api-conventions.md)) |
| `GEN_SERVICE_UNAVAILABLE` | 503 | DB/hạ tầng quá tải tạm thời, kèm `Retry-After` | Hệ thống đang bận, vui lòng thử lại. | PRC |
| `GEN_VALIDATION_FAILED` | 400 | Sai định dạng input, kèm `errors[]` | Dữ liệu chưa hợp lệ. | FAE |

## 4. Quy tắc chuẩn hóa, mâu thuẫn và trùng lặp

Các quyết định chuẩn hóa từ đợt trước (20/12/2026) vẫn hiệu lực; bảng dưới được tính lại từ module sau đặc tả v2.

### 4.1. Optimistic lock (VERSION_CONFLICT)

Theo [concurrency-strategy](../08-system-design/concurrency-strategy.md) và [api-conventions §7](api-conventions.md#7-đồng-thời-optimistic-lock-etag--if-match): version lệch trả **409** với mã `<CODE>_VERSION_CONFLICT`; **412 không dùng**; thiếu `If-Match` trên endpoint bắt buộc trả 428 `<CODE>_PRECONDITION_REQUIRED`. Ngoại lệ có chủ đích: MOD-03 `MAP_REVISION_CONFLICT` (revision bản nháp nhiều người sửa), MOD-04 `BKG_ORDER_VERSION_CONFLICT` (đặc tả v2, `If-Match` khi sửa thông tin người tham dự — API-BKG-026).

| Mã | HTTP |
|---|---|
| `ACC_PRECONDITION_REQUIRED` | 428 |
| `ACC_VERSION_CONFLICT` | 409 |
| `AIM_VERSION_CONFLICT` | 409 |
| `BKG_ORDER_VERSION_CONFLICT` | 409 |
| `BKG_PRECONDITION_REQUIRED` | 428 |
| `EVT_PRECONDITION_REQUIRED` | 428 |
| `EVT_VERSION_CONFLICT` | 409 |
| `FAE_VERSION_CONFLICT` | 409 |
| `FRG_VERSION_CONFLICT` | 409 |
| `GSO_VERSION_CONFLICT` | 409 |
| `LAB_VERSION_CONFLICT` | 409 |
| `MAP_REVISION_CONFLICT` | 409 |
| `OPS_VERSION_CONFLICT` | 409 |
| `PAY_VERSION_CONFLICT` | 409 |
| `PRC_VERSION_CONFLICT` | 409 |
| `RCV_VERSION_CONFLICT` | 409 |
| `REC_VERSION_CONFLICT` | 409 |
| `RSL_VERSION_CONFLICT` | 409 |
| `SSA_VERSION_CONFLICT` | 409 |
| `TKT_VERSION_CONFLICT` | 409 |
| `TTM_PRECONDITION_FAILED` | 409 |
| `TTM_VERSION_CONFLICT` | 409 |
| `TWN_VERSION_CONFLICT` | 409 |
| `WRM_VERSION_CONFLICT` | 409 |

`TTM_PRECONDITION_FAILED` (409) là lỗi điều kiện nghiệp vụ của MOD-20, không phải thiếu `If-Match`.

### 4.2. Idempotency

Một bộ mã chung do `IdempotencyService`/middleware dùng chung sinh ra ([api-conventions §6.3](api-conventions.md#63-hành-vi)); bảng lưu `kernel.idempotency_records`. Module **không** tự định nghĩa mã idempotency.

| Tình huống | Mã | HTTP |
|---|---|---|
| Thiếu header | `GEN_IDEMPOTENCY_KEY_REQUIRED` | 400 |
| Request cùng key đang xử lý | `GEN_IDEMPOTENCY_IN_PROGRESS` | 409 |
| Cùng key, payload khác | `GEN_IDEMPOTENCY_KEY_REUSED` | 422 |

**ERR-01 (đã xử lý, vòng 2):** MOD-01 API-ACC-074 dùng 422 `GEN_IDEMPOTENCY_KEY_REUSED`; mã `ACC_IDEMPOTENCY_KEY_MISMATCH` đã bỏ.

### 4.3. Thiếu quyền (FORBIDDEN) — quy tắc 404/403

Quy tắc MT-11 ([authorization §2.1](authorization.md#21-quy-tắc-404--403-mt-11)): **đối tượng ngoài scope → 404** (`GEN_NOT_FOUND` hoặc `<CODE>_<RESOURCE>_NOT_FOUND`), **403 chỉ khi đối tượng trong scope nhưng role thiếu quyền hành động**. Các mã dưới đây chỉ mang nghĩa 403 đó.

| Mã | HTTP |
|---|---|
| `ACC_FORBIDDEN` | 403 |
| `AIM_FORBIDDEN` | 403 |
| `BKG_FORBIDDEN_SCOPE` | 403 |
| `FAE_FORBIDDEN` | 403 |
| `FAE_FORBIDDEN_SCOPE` | 403 |
| `FRG_FORBIDDEN_SCOPE` | 403 |
| `LAB_PERMISSION_DENIED` | 403 |
| `MAP_FORBIDDEN` | 403 |
| `PAY_FORBIDDEN` | 403 |
| `PRC_FORBIDDEN_SCOPE` | 403 |
| `RCV_FORBIDDEN_SCOPE` | 403 |
| `REC_FORBIDDEN_SCOPE` | 403 |
| `RSL_FORBIDDEN` | 403 |
| `TKT_FORBIDDEN` | 403 |
| `TTM_FORBIDDEN_SCOPE` | 403 |
| `TWN_PERMISSION_DENIED` | 403 |
| `WRM_FORBIDDEN` | 403 |

Giữ riêng (lỗi nghiệp vụ cụ thể, không phải thiếu permission): `ACC_OWNER_ACTION_FORBIDDEN`, `ACC_SELF_ACTION_FORBIDDEN`, `ACC_SELF_ESCALATION_FORBIDDEN`, `EVT_SELF_APPROVAL_FORBIDDEN`, `LAB_SCENARIO_TYPE_FORBIDDEN`, `LAB_SELF_APPROVAL_FORBIDDEN`, `PRC_SELF_APPROVAL_FORBIDDEN`, `TWN_INCIDENT_TYPE_FORBIDDEN`. Gộp các mã "thiếu quyền" của module về `GEN_FORBIDDEN` vẫn là quyết định mở (AUTHZ-02, [authorization §9](authorization.md#9-điểm-chưa-thống-nhất)), không đổi HTTP.

### 4.4. Validation

| Mã | HTTP | Ghi chú |
|---|---|---|
| `ACC_VALIDATION_FAILED` | 422 | Validation nghiệp vụ của module — khác `GEN_VALIDATION_FAILED` (sai định dạng) |
| `AIM_VALIDATION_FAILED` | 422 | Validation nghiệp vụ của module — khác `GEN_VALIDATION_FAILED` (sai định dạng) |
| `BKG_VALIDATION_FAILED` | 400 | Sai định dạng input của module |
| `EVT_VALIDATION_FAILED` | 422 | Validation nghiệp vụ của module — khác `GEN_VALIDATION_FAILED` (sai định dạng) |
| `LAB_VALIDATION_FAILED` | 400 | Sai định dạng input của module |
| `MAP_VALIDATION_FAILED` | 422 | Validation nghiệp vụ của module — khác `GEN_VALIDATION_FAILED` (sai định dạng) |
| `PAY_VALIDATION_FAILED` | 400 | Sai định dạng input của module |
| `TKT_VALIDATION_FAILED` | 400 | Sai định dạng input của module |
| `TWN_VALIDATION_FAILED` | 400 | Sai định dạng input của module |
| `GEN_VALIDATION_FAILED` | 400 | Mã chuẩn sai định dạng |

**ERR-02 (đã xử lý, vòng 2):** MOD-16 kháng nghị trả 400 `GEN_VALIDATION_FAILED` theo status chuẩn.

### 4.5. Rate limit

Mọi mã `*_RATE_LIMITED` đều 429 và kèm `Retry-After`: `ACC_RATE_LIMITED`, `BKG_RATE_LIMITED`, `FAE_RATE_LIMITED`, `OPS_RATE_LIMITED`, `PAY_RATE_LIMITED`, `PRC_RATE_LIMITED`, `REC_RATE_LIMITED`, `SSA_RATE_LIMITED`, `TKT_RATE_LIMITED`, `WRM_RATE_LIMITED`, `GEN_RATE_LIMITED`. `FAE_HOLD_ATTEMPT_LIMIT` (429) là giới hạn nghiệp vụ số lần giữ ghế của MOD-16, cũng kèm `Retry-After`. Ngưỡng đăng nhập chỉ định nghĩa ở MOD-01 (BR-ACC-006/BR-ACC-029).

### 4.6. Separation of Duties và engine phê duyệt

Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt MOD-01 ([authorization §4](authorization.md#4-engine-phê-duyệt-và-separation-of-duties)); lỗi "người yêu cầu tự duyệt" chuẩn là `ACC_APPROVAL_SELF_DECISION`. Mã SoD của module còn lại cho thao tác không qua engine hoặc đã Deprecated.

| Mã | HTTP | Ghi chú |
|---|---|---|
| `ACC_APPROVAL_SELF_DECISION` | 403 |  |
| `ACC_CONFLICT_OF_INTEREST` | 403 |  |
| `ACC_PERMISSION_REQUIRED_BY_SOD` | 409 |  |
| `AIM_SOD_VIOLATION` | 403 |  |
| `EVT_CONFLICT_OF_INTEREST` | 403 |  |
| `EVT_SELF_APPROVAL_FORBIDDEN` | 403 |  |
| `FAE_REVIEWER_CONFLICT` | 403 |  |
| `LAB_SELF_APPROVAL_FORBIDDEN` | 403 * | Deprecated (ADR-014) → lỗi của engine phê duyệt MOD-01 (API-LAB-013 ) |
| `PAY_SOD_VIOLATION` | 403 |  |
| `PRC_SELF_APPROVAL_FORBIDDEN` | 403 | Deprecated (ADR-014) chỉ xuất hiện ở API-PRC-005 () |
| `RCV_SOD_VIOLATION` | 403 |  |
| `RSL_SOD_VIOLATION` | 403 |  |
| `TTM_SOD_VIOLATION` | 403 |  |

### 4.7. Mã có nhiều HTTP status

Mỗi mã chỉ được có **một** HTTP status. Script phát hiện các mâu thuẫn sau trong `api-specification.md` (chưa sửa — ngoài phạm vi file này, chuyển module sở hữu):

| # | Mã | Status gặp | Nơi | Đề xuất |
|---|---|---|---|---|
| ERR-03 | `ACC_ACCOUNT_LOCKED` | 403 / 423 | bảng mã lỗi + API đăng nhập/refresh/Google callback: 423; API-ACC-058 (kích hoạt lại): 403 (khóa bởi Admin) | Thống nhất 423 (tài khoản LOCKED) ở API-ACC-058 — **đã xử lý (vòng 2)** |
| ERR-04 | `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` | 403 / 409 | bảng mã lỗi MOD-01 ghi `403/409` | Thống nhất 403 như quyết định của đợt trước — **đã xử lý (vòng 2)** |
| ERR-05 | `WRM_TOKEN_EXPIRED` | 403 / 410 | API phòng chờ: 410; ánh xạ khi MOD-04 kiểm admission token: 403 | Giữ 410 ở MOD-05; MOD-04 trả 403 `BKG_ADMISSION_REQUIRED` (kèm lý do) thay vì dùng lại mã WRM — **đã xử lý (vòng 2)** |
| ERR-02 | `GEN_VALIDATION_FAILED` | 400 (chuẩn) / 422 | FAE | Xem §4.4 — **đã xử lý (vòng 2)** |

### 4.8. Mã đã bỏ (cùng nghĩa, khác tên)

Các mã dưới đây đã bỏ ở đợt chuẩn hóa trước và **không** xuất hiện trở lại trong `api-specification.md` (đã kiểm tra bằng script). Không dùng lại.

| Mã đã bỏ | Dùng mã |
|---|---|
| `ACC_REFRESH_TOKEN_REUSED` | `ACC_REFRESH_REUSED` |
| `AIM_IDEMPOTENCY_KEY_REQUIRED` | `GEN_IDEMPOTENCY_KEY_REQUIRED` |
| `BKG_IDEMPOTENCY_IN_PROGRESS` | `GEN_IDEMPOTENCY_IN_PROGRESS` |
| `BKG_IDEMPOTENCY_KEY_REQUIRED` | `GEN_IDEMPOTENCY_KEY_REQUIRED` |
| `BKG_IDEMPOTENCY_KEY_REUSED` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `BKG_TICKET_LIMIT_EXCEEDED` | `BKG_MAX_TICKETS_EXCEEDED` |
| `EVT_POLICY_OUT_OF_RANGE` | `EVT_POLICY_OUT_OF_BOUNDS` |
| `FAE_IDEMPOTENCY_KEY_REQUIRED` | `GEN_IDEMPOTENCY_KEY_REQUIRED` |
| `FRG_POLICY_VERSION_CONFLICT` | `FRG_VERSION_CONFLICT` |
| `GEN_IDEMPOTENCY_KEY_MISMATCH` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `GSO_IDEMPOTENCY_KEY_REUSED` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `LAB_IDEMPOTENCY_KEY_REUSED` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `PAY_IDEMPOTENCY_KEY_REUSED` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `PAY_REQUEST_IN_PROGRESS` | `GEN_IDEMPOTENCY_IN_PROGRESS` |
| `RCV_IDEMPOTENCY_MISMATCH` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `RSL_IDEMPOTENCY_CONFLICT` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `RSL_IDEMPOTENCY_KEY_REQUIRED` | `GEN_IDEMPOTENCY_KEY_REQUIRED` |
| `SSA_POLICY_VERSION_CONFLICT` | `SSA_VERSION_CONFLICT` |
| `TWN_IDEMPOTENCY_KEY_REUSED` | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `TWN_RUN_VERSION_CONFLICT` | `TWN_VERSION_CONFLICT` |
| `TWN_SCENARIO_VERSION_CONFLICT` | `TWN_VERSION_CONFLICT` |
| `WRM_CONCURRENT_UPDATE` | `WRM_VERSION_CONFLICT` |

### 4.9. Chuỗi viết hoa không phải mã lỗi

Script bỏ qua các chuỗi có dạng `<CODE>_*` nhưng là giá trị enum, action audit, loại subject phê duyệt, mã template thông báo hoặc tên bảng: `AIM_MODEL` (giá trị `source` của forecast), `FAE_POLICY` (enum/scope), `FRG_ALERT_ACKNOWLEDGED`, `FRG_RECOMMENDATION_DECIDED`, `FRG_REPORT_EXPORTED`, `REC_EXPLANATION_LOG_QUERIED`, `REC_SETTING_CHANGED` (action audit), `GSO_BATCH` (giá trị `source` của allocation_requests), `LAB_RUN`, `TTM_COMPENSATION`, `PAY_REFUND`, `PAY_REFUND_BATCH`, `PAY_SETTLEMENT` (loại subject phê duyệt — tên chuẩn theo registry D9 ở [authorization §4.1](authorization.md#41-registry-loại-subject-phê-duyệt-d9)), `SSA_PREVIEW`, `SSA_RECOMMEND`, `SSA_SUGGEST`, `SSA_EVALUATE` (enum), `WRM_TURN_ARRIVED`, `WRM_TURN_MISSED`, `WRM_MAX_WAIT_WARNING`, `FRG_ZONE_ALERT`, `FRG_RECOMMENDATION_PROPOSED`, `RCV_INCIDENT_NOTICE`, `RCV_OFFER`, `RCV_OFFER_REMINDER`, `RCV_RESOLUTION_RESULT` (mã template thông báo MOD-14), `MAP_EVALUATION`, `MAP_DIFF`, `MAP_VERSION` (giá trị enum), `MAP_SEATS`, `MAP_SECTIONS`, `MAP_ROWS`, `MAP_LAYERS`, `MAP_ELEMENTS`, `LAB_TEST_RUNS`, `LAB_TEST_SCENARIOS`, `LAB_DATASETS`, `LAB_BENCHMARK_RESULTS` (tên bảng viết hoa trong sơ đồ), `AIM_ANOMALY`, `FAE_RISK`, `OPS_PLATFORM_OVERVIEW`, `FRG_SNAPSHOT_REQUESTED` (nhóm/enum/action).

### 4.10. Mã lỗi chỉ xuất hiện ngoài api-specification

Các mã dưới đây được nhắc trong file khác của module (business-rules, features, validations, technical-design…) nhưng **không** có trong `api-specification.md` của module sở hữu nên không tính vào danh mục §5. Module cần bổ sung vào bảng lỗi hoặc đổi tham chiếu sang mã hiện hành (ERR-06).

| Mã | Status bản trước | Xuất hiện ở | Gợi ý |
|---|---|---|---|
| `FAE_QUOTA_EXCEEDED` | — (nội bộ) | [business-rules](../06-modules/16-fair-access-engine/business-rules.md), [features](../06-modules/16-fair-access-engine/features.md), [use-cases](../06-modules/16-fair-access-engine/use-cases.md), +1 | API dùng `BKG_QUOTA_EXCEEDED` (409) khi bucket quota hết |
| `FAE_RESULT_IMMUTABLE` | — (nội bộ) | [business-rules](../06-modules/16-fair-access-engine/business-rules.md), [test-cases](../06-modules/16-fair-access-engine/test-cases.md) | Bổ sung vào bảng lỗi của module |
| `LAB_SCALING_METHOD_REQUIRED` | 422 | [validations](../06-modules/13-performance-laboratory/validations.md) | Bổ sung vào bảng lỗi của module |
| `PAY_INTERNAL_INVARIANT_VIOLATION` | 500 | [technical-design](../06-modules/08-wallet-payment/technical-design.md) | Lỗi nội bộ (DB trigger INV) — ghi là mã nội bộ |
| `PRC_OFFER_CONFLICT` | 409 * | [features](../06-modules/07-dynamic-pricing/features.md) | Khuyến mãi chuyển sang MOD-02 (ADR-014); kiểm tra lại với `BKG_VOUCHER_REJECTED` |
| `PRC_PRICE_CHANGED` | 409 | [business-rules](../06-modules/07-dynamic-pricing/business-rules.md), [edge-cases](../06-modules/07-dynamic-pricing/edge-cases.md), [features](../06-modules/07-dynamic-pricing/features.md), +6 | Đặc tả v2 dùng `BKG_PRICE_CHANGED` (409) ở MOD-04 cho checkout |
| `PRC_VOUCHER_ALREADY_APPLIED` | 409 * | [business-rules](../06-modules/07-dynamic-pricing/business-rules.md), [test-cases](../06-modules/07-dynamic-pricing/test-cases.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `PRC_VOUCHER_EXHAUSTED` | 409 * | [edge-cases](../06-modules/07-dynamic-pricing/edge-cases.md), [features](../06-modules/07-dynamic-pricing/features.md), [validations](../06-modules/07-dynamic-pricing/validations.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `PRC_VOUCHER_EXPIRED` | 409 * | [features](../06-modules/07-dynamic-pricing/features.md), [test-cases](../06-modules/07-dynamic-pricing/test-cases.md), [validations](../06-modules/07-dynamic-pricing/validations.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `PRC_VOUCHER_NOT_ELIGIBLE` | 409 * | [features](../06-modules/07-dynamic-pricing/features.md), [validations](../06-modules/07-dynamic-pricing/validations.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `PRC_VOUCHER_NOT_FOUND` | 404 * | [validations](../06-modules/07-dynamic-pricing/validations.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `PRC_VOUCHER_USER_LIMIT` | 409 * | [features](../06-modules/07-dynamic-pricing/features.md), [test-cases](../06-modules/07-dynamic-pricing/test-cases.md), [validations](../06-modules/07-dynamic-pricing/validations.md) | Voucher chuyển sang MOD-02/MOD-04 (ADR-014): dùng `BKG_VOUCHER_REJECTED` kèm lý do |
| `TKT_GATE_CODE_EXISTS` | 409 | [features](../06-modules/09-ticket-checkin/features.md) | Bổ sung vào bảng lỗi của module |
| `TKT_INVARIANT_VIOLATION` | 409 * | [features](../06-modules/09-ticket-checkin/features.md), [technical-design](../06-modules/09-ticket-checkin/technical-design.md), [use-cases](../06-modules/09-ticket-checkin/use-cases.md), +1 | Lỗi nội bộ (DB trigger INV) — ghi là mã nội bộ |
| `TKT_SIGNING_UNAVAILABLE` | 503 | [technical-design](../06-modules/09-ticket-checkin/technical-design.md) | Lỗi hạ tầng ký QR — bổ sung vào bảng lỗi MOD-09 |

### 4.11. Mã Deprecated (ADR-014)

| Mã | Lý do |
|---|---|
| `LAB_APPROVAL_NOT_PENDING` | → lỗi của engine phê duyệt MOD-01 (API-LAB-013 ) |
| `LAB_SELF_APPROVAL_FORBIDDEN` | → lỗi của engine phê duyệt MOD-01 (API-LAB-013 ) |
| `PRC_LIMIT_BELOW_USAGE` | chỉ xuất hiện ở API-PRC-014 () |
| `PRC_PROMOTION_INVALID` | chỉ xuất hiện ở API-PRC-013 () |
| `PRC_SELF_APPROVAL_FORBIDDEN` | chỉ xuất hiện ở API-PRC-005 () |
| `RCV_APPROVAL_ALREADY_RECORDED` | chỉ thuộc API-RCV-013 () |
| `RCV_PERFORMANCE_STARTED` | → `RCV_PERFORMANCE_NOT_ACTIVE` |
| `SSA_INVALID_PREFERENCE` | → `SSA_INVALID_MODE` |


## 5. Danh mục theo module

### 5.1. MOD-01 ACC — Account & Identity (74 mã)

Nguồn: [api-specification](../06-modules/01-account-identity/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `ACC_ACCESS_TOKEN_EXPIRED` | 401 | Thiếu / hết hạn access token (FE gọi refresh một lần). `ACC_TOKEN_EXPIRED` 410 chỉ dùng cho token một lần (email, reset, mfaToken) |  |
| `ACC_ACCOUNT_DELETION_BLOCKED` | 409 | Đóng tài khoản (BR-ACC-042) |  |
| `ACC_ACCOUNT_LOCKED` | 403 / 423 ⚠ | Tài khoản LOCKED | Mâu thuẫn status (§4.7) |
| `ACC_ACCOUNT_REQUEST_EXISTS` | 409 | Đóng tài khoản (BR-ACC-042) |  |
| `ACC_APPROVAL_ALREADY_PENDING` | 409 | Trạng thái request/đối tượng |  |
| `ACC_APPROVAL_DUPLICATE_APPROVER` | 403 | SoD phê duyệt (BR-ACC-053) |  |
| `ACC_APPROVAL_EXPIRED` | 410 | Request quá hạn (BR-ACC-055) |  |
| `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED` | 403 | SoD phê duyệt (BR-ACC-053) |  |
| `ACC_APPROVAL_NOT_PENDING` | 409 | Trạng thái request/đối tượng |  |
| `ACC_APPROVAL_POLICY_INVALID` | 422 | Policy phê duyệt (BR-ACC-052, BR-ACC-054) |  |
| `ACC_APPROVAL_POLICY_NOT_FOUND` | 422 | Policy phê duyệt (BR-ACC-052, BR-ACC-054) |  |
| `ACC_APPROVAL_SELF_DECISION` | 403 | SoD phê duyệt (BR-ACC-053) |  |
| `ACC_APPROVAL_SUBJECT_INVALID_STATE` | 409 | Trạng thái request/đối tượng |  |
| `ACC_ASSIGNMENT_EXISTS` | 409 | Phân quyền |  |
| `ACC_AVATAR_INVALID` | 422 | Ảnh đại diện (BR-ACC-038) |  |
| `ACC_BREAK_GLASS_ACTIVE` | 409 | Đã có phiên break-glass |  |
| `ACC_CONFLICT_OF_INTEREST` | 403 | SOD-03 mở rộng |  |
| `ACC_CONSENT_REQUIRED` | 422 | Thiếu đồng ý dữ liệu tiếp cận (BR-ACC-039) |  |
| `ACC_DEVICE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope (không phân biệt) |  |
| `ACC_EMAIL_NOT_VERIFIED` | 403 | BR-ACC-004 (trả bởi guard dùng chung ở mọi module) |  |
| `ACC_FORBIDDEN` | 403 | Thiếu permission hành động trên đối tượng trong scope (ngoài scope trả 404) |  |
| `ACC_INSUFFICIENT_AUTHORITY` | 403 | Khóa tài khoản |  |
| `ACC_INVALID_CREDENTIALS` | 401 | Sai email/mật khẩu (thông điệp chung) |  |
| `ACC_INVALID_STATE_TRANSITION` | 409 | Sai state machine |  |
| `ACC_INVITATION_EMAIL_MISMATCH` | 403 | Lời mời |  |
| `ACC_INVITATION_EXISTS` | 409 | Lời mời |  |
| `ACC_INVITATION_EXPIRED` | 410 | Lời mời |  |
| `ACC_LAST_ORGANIZER` | 409 | BR-ACC-020 |  |
| `ACC_MFA_ALREADY_ENABLED` | 409 | 2FA |  |
| `ACC_MFA_ENROLLMENT_REQUIRED` | 403 | 2FA |  |
| `ACC_MFA_INVALID_CODE` | 401 | 2FA |  |
| `ACC_MFA_REQUIRED_FOR_ROLE` | 403 | 2FA |  |
| `ACC_MIN_SUPER_ADMIN` | 409 | BR-ACC-025 |  |
| `ACC_NOTIFICATION_CHANNEL_REQUIRED` | 422 | Tùy chọn thông báo (BR-ACC-040) |  |
| `ACC_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope (không phân biệt) |  |
| `ACC_OAUTH_EMAIL_UNVERIFIED` | 403 | Đăng nhập Google (BR-ACC-036) |  |
| `ACC_OAUTH_LINK_REQUIRED` | 409 | Đăng nhập Google (BR-ACC-036) |  |
| `ACC_OAUTH_PROVIDER_ERROR` | 502 | Đăng nhập Google (BR-ACC-036) |  |
| `ACC_OAUTH_STATE_INVALID` | 400 | Đăng nhập Google (BR-ACC-036) |  |
| `ACC_ORGANIZATION_DUPLICATE` | 409 | Tổ chức |  |
| `ACC_OTP_EXPIRED` | 410 | OTP (BR-ACC-035) — spec v2 |  |
| `ACC_OTP_INVALID` | 401 | OTP (BR-ACC-035) — spec v2 |  |
| `ACC_OTP_RESEND_TOO_SOON` | 429 | OTP (BR-ACC-035) — spec v2 |  |
| `ACC_OTP_TOO_MANY_ATTEMPTS` | 429 | OTP (BR-ACC-035) — spec v2 |  |
| `ACC_OWNER_ACTION_FORBIDDEN` | 403 | Chuyển quyền sở hữu, thao tác lên owner (BR-ACC-046, BR-ACC-047) |  |
| `ACC_PENDING_LIMIT` | 409 | Tổ chức |  |
| `ACC_PERMISSION_REQUIRED_BY_SOD` | 409 | Gỡ permission bắt buộc cho SoD (BR-ACC-049) |  |
| `ACC_PHONE_NOT_VERIFIED` | 422 | Tùy chọn thông báo (BR-ACC-040) |  |
| `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` | 403 / 409 ⚠ | BR-ACC-019 | Mâu thuẫn status (§4.7) |
| `ACC_PRECONDITION_REQUIRED` | 428 | Optimistic lock |  |
| `ACC_RANGE_TOO_LARGE` | 422 | Lịch sử > 180 ngày |  |
| `ACC_RATE_LIMITED` | 429 | Vượt BR-ACC-029 |  |
| `ACC_REFRESH_CONFLICT` | 409 | Refresh |  |
| `ACC_REFRESH_REUSED` | 401 | Refresh |  |
| `ACC_REQUEST_EXPIRED` | 410 | Yêu cầu SOD-04 hết hạn |  |
| `ACC_SCOPE_VIOLATION` | 403 | Phân quyền |  |
| `ACC_SELF_ACTION_FORBIDDEN` | 403 | Khóa tài khoản |  |
| `ACC_SELF_ESCALATION_FORBIDDEN` | 403 | Phân quyền |  |
| `ACC_SERVICE_UNAVAILABLE` | 503 | DB/hạ tầng tạm thời lỗi |  |
| `ACC_SESSION_EXPIRED` | 401 | Refresh |  |
| `ACC_SESSION_LIMIT_REACHED` | 409 | Giới hạn phiên `DENY_NEW` (BR-ACC-045) |  |
| `ACC_SESSION_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope (không phân biệt) |  |
| `ACC_STEP_UP_REQUIRED` | 403 | Thiếu/hết hạn `stepUpToken` |  |
| `ACC_TEMPORARILY_LOCKED` | 423 | Khóa tạm BR-ACC-006 |  |
| `ACC_TOKEN_EXPIRED` | 410 | Token một lần (email, đặt lại mật khẩu) đã hết hạn |  |
| `ACC_TOKEN_INVALID` | 400 | Token một lần không tồn tại hoặc đã được dùng |  |
| `ACC_TRANSFER_PENDING_EXISTS` | 409 | Chuyển quyền sở hữu, thao tác lên owner (BR-ACC-046, BR-ACC-047) |  |
| `ACC_TRANSFER_TARGET_INVALID` | 422 | Chuyển quyền sở hữu, thao tác lên owner (BR-ACC-046, BR-ACC-047) |  |
| `ACC_UNAUTHENTICATED` | 401 | Thiếu / hết hạn access token (FE gọi refresh một lần). `ACC_TOKEN_EXPIRED` 410 chỉ dùng cho token một lần (email, reset, mfaToken) |  |
| `ACC_VALIDATION_FAILED` | 422 | Validation nghiệp vụ (SĐT không chuẩn E.164, permission không tồn tại, từ chối thiếu lý do…); sai định dạng/schema trả 400 `GEN_VALIDATION_FAILED` kèm `errors[]` |  |
| `ACC_VERSION_CONFLICT` | 409 | Optimistic lock |  |
| `ACC_VIOLATION_ALREADY_RESOLVED` | 409 | Vi phạm đã xử lý |  |
| `ACC_WEAK_PASSWORD` | 422 | Vi phạm BR-ACC-002 |  |

### 5.2. MOD-02 EVT — Event Management (51 mã)

Nguồn: [api-specification](../06-modules/02-event-management/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `EVT_BULK_SCHEDULE_CONFLICT` | 409 | BR-EVT-046 (+`conflicts[]`) |  |
| `EVT_CANCELLATION_PENDING` | 409 | BR-EVT-018 |  |
| `EVT_CAPACITY_BELOW_COMMITTED` | 409 | BR-EVT-010 |  |
| `EVT_CATEGORY_CODE_TAKEN` | 409 | BR-EVT-041 |  |
| `EVT_CATEGORY_INACTIVE` | 422 | BR-EVT-041 |  |
| `EVT_CHANGE_OPTION_INVALID` | 422 | BR-EVT-047 |  |
| `EVT_CONFIRMATION_MISMATCH` | 422 | BR-EVT-018 |  |
| `EVT_CONFLICT_OF_INTEREST` | 403 | BR-EVT-003 (từ đặc tả v2 do engine MOD-01 kiểm tra; giữ mã cho trường hợp EVT kiểm tra lại khi nhận kết quả) |  |
| `EVT_DELETE_NOT_ALLOWED` | 409 | BR-EVT-029 |  |
| `EVT_EDIT_RESTRICTED` | 409 | BR-EVT-004 (+`restrictedFields`) |  |
| `EVT_FAVORITE_LIMIT_EXCEEDED` | 422 | BR-EVT-038 |  |
| `EVT_FEATURED_LIMIT_EXCEEDED` | 422 | BR-EVT-036 |  |
| `EVT_FEATURE_NOT_ALLOWED` | 409 | BR-EVT-036 |  |
| `EVT_INVALID_STATE_TRANSITION` | 409 | BR-EVT-025 |  |
| `EVT_INVENTORY_SERVICE_UNAVAILABLE` | 503 | BKG không phản hồi |  |
| `EVT_INVITATION_QUOTA_EXCEEDED` | 422 | BR-EVT-049 |  |
| `EVT_INVITATION_SEAT_UNAVAILABLE` | 409 | BR-EVT-049 |  |
| `EVT_LIMIT_EXCEEDED` | 422 | BR-EVT-026 |  |
| `EVT_MEDIA_INVALID_SOURCE` | 422 | BR-EVT-040 |  |
| `EVT_MEDIA_LIMIT_EXCEEDED` | 422 | BR-EVT-040 |  |
| `EVT_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `EVT_ORGANIZATION_NOT_ACTIVE` | 403 | BR-EVT-001 |  |
| `EVT_PHASE_NOT_ACTIVE` | 409 | BR-EVT-053 |  |
| `EVT_PHASE_OUT_OF_RANGE` | 422 | BR-EVT-013 |  |
| `EVT_PHASE_OVERLAP` | 422 | BR-EVT-013 |  |
| `EVT_PHASE_QUOTA_INVALID` | 422 | BR-EVT-053 |  |
| `EVT_POLICY_FROZEN` | 409 | BR-EVT-011, BR-EVT-015 |  |
| `EVT_POLICY_OUT_OF_BOUNDS` | 422 | BR-EVT-011, BR-EVT-015 |  |
| `EVT_PRECONDITION_REQUIRED` | 428 | Optimistic lock |  |
| `EVT_PROMOTION_BUDGET_BELOW_USED` | 409 | BR-EVT-057 |  |
| `EVT_PROMOTION_INVALID` | 422 | BR-EVT-055, BR-EVT-056 |  |
| `EVT_PROMOTION_LIMIT_EXCEEDED` | 422 | BR-EVT-055, BR-EVT-056 |  |
| `EVT_PROMOTION_LOCKED` | 409 | BR-EVT-055 |  |
| `EVT_REASON_REQUIRED` | 422 | Thiếu/ngắn lý do |  |
| `EVT_RESCHEDULE_VENUE_CHANGE` | 422 | BR-EVT-016 |  |
| `EVT_SEAT_MAP_LOCKED` | 409 | BR-EVT-008, BR-EVT-062 |  |
| `EVT_SEAT_MAP_NOT_PUBLISHED` | 422 | BR-EVT-008, BR-EVT-062 |  |
| `EVT_SEAT_MAP_REBIND_NOT_READY` | 409 | BR-EVT-062 (phương án MOD-12 chưa thực thi) |  |
| `EVT_SELF_APPROVAL_FORBIDDEN` | 403 | BR-EVT-018 |  |
| `EVT_SUBMISSION_INCOMPLETE` | 422 | BR-EVT-002 (+`checklist`) |  |
| `EVT_SUBSCRIPTION_NOT_ALLOWED` | 409 | BR-EVT-039 |  |
| `EVT_TIER_CONFLICT` | 422 | BR-EVT-009, BR-EVT-004 |  |
| `EVT_TIER_IN_USE` | 409 | BR-EVT-009, BR-EVT-004 |  |
| `EVT_TIER_KIND_INVALID` | 422 | BR-EVT-048 |  |
| `EVT_VALIDATION_FAILED` | 422 | Sai định dạng (kèm `errors[]`) |  |
| `EVT_VENUE_IN_USE` | 409 | BR-EVT-024 |  |
| `EVT_VENUE_MAINTENANCE_CONFLICT` | 409 | BR-EVT-045 |  |
| `EVT_VENUE_SCHEDULE_CONFLICT` | 409 | BR-EVT-007 |  |
| `EVT_VERSION_CONFLICT` | 409 | Optimistic lock |  |
| `EVT_VOUCHER_CODE_TAKEN` | 409 | BR-EVT-055 |  |
| `EVT_ZONE_IN_USE` | 409 | BR-EVT-044 |  |

### 5.3. MOD-03 MAP — Seat Map Engine (43 mã)

Nguồn: [api-specification](../06-modules/03-seat-map-engine/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `MAP_BATCH_TOO_LARGE` | 422 | BR-MAP-005, BR-MAP-016 |  |
| `MAP_CHANGE_REQUEST_EXISTS` | 409 | BR-MAP-038 — đã có yêu cầu mở |  |
| `MAP_CHANGE_REQUEST_NOT_FOUND` | 404 | Yêu cầu thay đổi không tồn tại/ngoài scope |  |
| `MAP_CROSS_ORGANIZATION_PASTE` | 403 | BR-MAP-023 |  |
| `MAP_DEPENDENCY_UNAVAILABLE` | 503 | Thử lại sau |  |
| `MAP_DRAFT_ALREADY_EXISTS` | 409 | BR-MAP-002 |  |
| `MAP_FORBIDDEN` | 403 | Đối tượng trong scope nhưng thiếu permission hành động; ngoài scope trả 404 (`MAP_*_NOT_FOUND`) |  |
| `MAP_GATE_NOT_FOUND` | 422 | BR-MAP-028 |  |
| `MAP_GROUP_INVALID` | 422 | BR-MAP-029 |  |
| `MAP_HEATMAP_SOURCE_UNAVAILABLE` | 503 | Thử lại sau |  |
| `MAP_IMPORT_SCHEMA_INVALID` | 422 | BR-MAP-015 |  |
| `MAP_IMPORT_TOO_LARGE` | 413 | BR-MAP-015 |  |
| `MAP_IMPORT_UNSUPPORTED_VERSION` | 422 | BR-MAP-015 |  |
| `MAP_INVALID_CAPACITY` | 422 | Dữ liệu sai |  |
| `MAP_INVALID_CATEGORY` | 422 | Dữ liệu sai |  |
| `MAP_INVALID_DEFAULT_STATUS` | 422 | BR-MAP-031 |  |
| `MAP_INVALID_GEOMETRY` | 422 | Dữ liệu sai |  |
| `MAP_INVALID_LABEL` | 422 | Dữ liệu sai |  |
| `MAP_INVALID_PRICE_ZONE` | 422 | BR-MAP-030 |  |
| `MAP_INVALID_SEAT_TYPE` | 422 | Dữ liệu sai |  |
| `MAP_INVALID_STATE` | 409 | Chuyển trạng thái không hợp lệ |  |
| `MAP_NAME_DUPLICATE` | 409 | Trùng định danh |  |
| `MAP_OBJECT_LOCKED` | 409 | BR-MAP-029 — batch chứa đối tượng/layer bị khóa |  |
| `MAP_OUT_OF_BOUNDS` | 422 | Dữ liệu sai |  |
| `MAP_PERFORMANCE_NOT_ACTIVE` | 409 | Performance đã kết thúc |  |
| `MAP_PERFORMANCE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `MAP_POLICY_OUT_OF_RANGE` | 422 | API-MAP-020 |  |
| `MAP_REVISION_CONFLICT` | 409 | BR-MAP-017 |  |
| `MAP_ROW_LABEL_DUPLICATE` | 409 | Trùng định danh |  |
| `MAP_SEAT_LABEL_DUPLICATE` | 409 | Trùng định danh |  |
| `MAP_SEAT_LIMIT_EXCEEDED` | 422 | BR-MAP-005, BR-MAP-016 |  |
| `MAP_SEAT_MAP_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `MAP_SECTION_CODE_DUPLICATE` | 409 | Trùng định danh |  |
| `MAP_SECTION_KIND_MISMATCH` | 422 | Dữ liệu sai |  |
| `MAP_TEMPLATE_NOT_FOUND` | 404 | Mẫu nền tảng không tồn tại |  |
| `MAP_VALIDATION_FAILED` | 422 | BR-MAP-018 |  |
| `MAP_VALIDATION_TIMEOUT` | 503 | Thử lại sau |  |
| `MAP_VENUE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `MAP_VERSION_IMMUTABLE` | 409 | BR-MAP-001 |  |
| `MAP_VERSION_IN_USE` | 409 | BR-MAP-014 |  |
| `MAP_VERSION_MISMATCH` | 422 | Hai version khác seat map |  |
| `MAP_VERSION_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `MAP_WARNINGS_NOT_ACKNOWLEDGED` | 422 | BR-MAP-018 |  |

### 5.4. MOD-04 BKG — Booking Engine (61 mã)

Nguồn: [api-specification](../06-modules/04-booking-engine/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `BKG_ACTIVE_HOLD_EXISTS` | 409 | *Đang hiệu lực hold đã tồn tại* |  |
| `BKG_ADMISSION_REQUIRED` | 403 | *Bắt buộc admission token* |  |
| `BKG_ANOMALY_ACTION_NOT_ALLOWED` | 409 | Hành động không hợp lệ với loại anomaly |  |
| `BKG_ANOMALY_CLOSED` | 409 | Anomaly đã `RESOLVED`/`ESCALATED` |  |
| `BKG_ANOMALY_NOT_FOUND` | 404 | Anomaly không tồn tại |  |
| `BKG_ATTENDEE_INFO_REQUIRED` | 422 | Thiếu thông tin người tham dự |  |
| `BKG_BLOCK_REASON_NOT_ALLOWED` | 403 | *Khóa ghế lý do không được phép* |  |
| `BKG_DOWNSTREAM_REJECTED` | 502 | Module đích (MOD-08/09/20) từ chối hành động |  |
| `BKG_EPOCH_CHANGED` | 410 | Luồng delta đã khởi động lại |  |
| `BKG_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `BKG_PERFORMANCE_NOT_FOUND` |  |
| `BKG_GROUP_NOT_ADJACENT` | 422 | Nhóm yêu cầu liền kề nhưng không liền kề |  |
| `BKG_GROUP_SPLIT_NOT_ALLOWED` | 409 | Bỏ/đổi lẻ ghế trong nhóm `keepTogether` |  |
| `BKG_HOLD_EXPIRED` | 409 | Thời gian giữ ghế đã hết. Vui lòng chọn lại ghế. |  |
| `BKG_HOLD_HAS_ORDER` | 409 | *Hold đã có đơn hàng* |  |
| `BKG_HOLD_NOT_ACTIVE` | 409 | *Hold không đang hiệu lực* |  |
| `BKG_HOLD_NOT_FOUND` | 404 | *Không tìm thấy hold* |  |
| `BKG_HOLD_PAYMENT_IN_PROGRESS` | 409 | *Hold thanh toán đang được xử lý* |  |
| `BKG_HOLD_TOO_CLOSE_TO_EXPIRY` | 409 | *Hold quá sát tới hạn* |  |
| `BKG_INCIDENT_NOT_RESOLVED` | 409 | *Sự cố không đã xử lý xong* |  |
| `BKG_INVALID_SEAT_TRANSITION` | 409 | Chuyển trạng thái ghế ngoài bảng hợp lệ |  |
| `BKG_INVENTORY_NOT_READY` | 409 | *Tồn kho chưa sẵn sàng* |  |
| `BKG_MAX_TICKETS_EXCEEDED` | 422 | *Vượt tối đa vé* |  |
| `BKG_MIXED_PERFORMANCE` | 422 | *Trộn suất diễn* |  |
| `BKG_ORDER_ALREADY_EXISTS` | 409 | *Đơn hàng đã tồn tại* |  |
| `BKG_ORDER_CONFIRMED` | 409 | Đơn đã xác nhận, không sửa được |  |
| `BKG_ORDER_NOT_CANCELLABLE` | 409 | *Đơn hàng không thể hủy* |  |
| `BKG_ORDER_NOT_CONFIRMED` | 409 | `beginPayment` cho đơn chưa xác nhận |  |
| `BKG_ORDER_NOT_FOUND` | 404 | *Không tìm thấy đơn hàng* |  |
| `BKG_ORDER_NOT_PAYABLE` | — (nội bộ) | *Đơn hàng không thể thanh toán* — lỗi domain của API-BKG-022 `BookingPaymentPort` |  |
| `BKG_ORDER_VERSION_CONFLICT` | 409 | `If-Match` lệch version |  |
| `BKG_PERFORMANCE_NOT_FOUND` | 404 | *Không tìm thấy suất diễn* |  |
| `BKG_PHASE_LIMIT_EXCEEDED` | 422 | Vượt `per_user_limit` của đợt |  |
| `BKG_PRECONDITION_REQUIRED` | 428 | Thiếu `If-Match` |  |
| `BKG_PRESALE_CODE_INVALID` | 403 | Sai/thiếu mã presale |  |
| `BKG_PRICE_CHANGED` | 409 | Giá đổi so với `pricingVersion` khách đã xem |  |
| `BKG_PRICING_UNAVAILABLE` | 503 | *Định giá không khả dụng* |  |
| `BKG_QUOTA_EXCEEDED` | 409 | Bucket quota MOD-16 hết suất |  |
| `BKG_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `BKG_REASON_REQUIRED` | 400 | *Bắt buộc lý do* |  |
| `BKG_RECIPIENT_NOT_FOUND` | 422 | Người nhận vé mời không có tài khoản hợp lệ |  |
| `BKG_RECONCILIATION_RUNNING` | 409 | *Đối soát đang chạy* |  |
| `BKG_RESERVED_FOR_REQUIRED` | 400 | Để dành ghế thiếu `reservedFor` |  |
| `BKG_SALES_NOT_OPEN` | 409 | *Mở bán không đang mở* |  |
| `BKG_SALES_PHASE_NOT_ELIGIBLE` | 422 | Hạng vé/người dùng không thuộc đợt bán hiện hành |  |
| `BKG_SEARCH_CRITERIA_INVALID` | 422 | Tiêu chí tìm kiếm không hợp lệ (mẫu PII, khoảng ngày quá dài) |  |
| `BKG_SEAT_MAP_NOT_PUBLISHED` | — (nội bộ) | *Ghế sơ đồ không công bố* — lỗi domain của API-BKG-021 `InventoryService` |  |
| `BKG_SEAT_NOT_BLOCKABLE` | 409 | *Ghế không thể khóa* |  |
| `BKG_SEAT_NOT_BLOCKED` | 409 | *Ghế không đang bị khóa* |  |
| `BKG_SEAT_NOT_FOUND` | 422 | *Không tìm thấy ghế* |  |
| `BKG_SEAT_NOT_IN_HOLD` | 422 | Ghế trả không thuộc hold |  |
| `BKG_SEAT_NOT_RESERVED` | 409 | Phát hành vé mời từ ghế không `RESERVED` |  |
| `BKG_SEAT_UNAVAILABLE` | 409 | Ghế vừa được người khác giữ. Vui lòng chọn ghế khác. |  |
| `BKG_SEQUENCE_TOO_OLD` | 410 | *Sequence quá cũ* |  |
| `BKG_SWAP_LIMIT_EXCEEDED` | 409 | Vượt `hold.max_swaps` |  |
| `BKG_TEMPORARILY_UNAVAILABLE` | 503 | *Tạm thời không khả dụng* |  |
| `BKG_TTL_OUT_OF_RANGE` | — (nội bộ) | *Ttl ngoài khoảng* — lỗi domain của service nội bộ API-BKG-020, không trả qua HTTP — lỗi domain của API-BKG-020 `SeatHoldService` |  |
| `BKG_VALIDATION_FAILED` | 400 | *Dữ liệu đầu vào không hợp lệ* |  |
| `BKG_VOUCHER_LIMIT_EXCEEDED` | 409 | Vượt `order.max_vouchers` |  |
| `BKG_VOUCHER_REJECTED` | 422 | MOD-07 từ chối voucher |  |
| `BKG_ZONE_NOT_FOUND` | 422 | Khu không thuộc suất diễn |  |
| `BKG_ZONE_SOLD_OUT` | 409 | Khu đứng không đủ chỗ |  |

### 5.5. MOD-05 WRM — Virtual Waiting Room (29 mã)

Nguồn: [api-specification](../06-modules/05-virtual-waiting-room/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `WRM_CASE_REF_REQUIRED` | 422 | Thiếu mã case |  |
| `WRM_CONFIG_LOCKED` | 409 | Tham số khóa khi phòng chạy |  |
| `WRM_ENTRY_ALREADY_TERMINAL` | 409 | Entry đã kết thúc |  |
| `WRM_ENTRY_NOT_ADMITTED` | 409 | Chưa đến lượt |  |
| `WRM_ENTRY_NOT_FOUND` | 404 | Không có hoặc không sở hữu |  |
| `WRM_ENTRY_REJECTED_DUPLICATE` | 409 | Entry bị loại do trùng |  |
| `WRM_FORBIDDEN` | 403 | Đối tượng trong scope nhưng role thiếu quyền hành động; ngoài scope trả 404 (`WRM_ROOM_NOT_FOUND`/`WRM_ENTRY_NOT_FOUND`) |  |
| `WRM_INVALID_CONFIG` | 422 | Cấu hình sai |  |
| `WRM_INVALID_RANGE` | 422 | Khoảng thời gian sai |  |
| `WRM_INVALID_TRANSITION` | 409 | Chuyển trạng thái không hợp lệ |  |
| `WRM_LOGIN_REQUIRED` | 401 | Cần đăng nhập |  |
| `WRM_MODE_NOT_AVAILABLE` | 501 | Chế độ thứ tự cần MOD-16 FAE chưa triển khai (`PRIORITY`, `RANDOMIZED_PRE_OPEN`, `FAE_POLICY` trước Phase 4). Nghĩa cũ "ADAPTIVE trước P1" bỏ — `ADAPTIVE` thuộc Phase 2 |  |
| `WRM_NOT_ELIGIBLE` | 403 | Khách không đủ tư cách vào phòng của đợt bán (mã mời sai, không phải thành viên, bị policy loại) |  |
| `WRM_PERFORMANCE_NOT_ELIGIBLE` | 422 | Performance đã kết thúc/hủy |  |
| `WRM_PERFORMANCE_NOT_FOUND` | 404 | Không có performance |  |
| `WRM_RATE_LIMITED` | 429 | Vượt ngưỡng |  |
| `WRM_RATE_OUT_OF_BOUNDS` | 422 | Tốc độ ngoài biên |  |
| `WRM_REASON_REQUIRED` | 422 | Thiếu lý do |  |
| `WRM_RECALL_NOT_ALLOWED` | 409 | Không thể quay lại hàng (entry không `SKIPPED`, quá cửa sổ, hết lượt, phòng đóng) |  |
| `WRM_ROOM_ALREADY_EXISTS` | 409 | Performance đã có room chưa đóng |  |
| `WRM_ROOM_CLOSED` | 409 | Phòng đã đóng |  |
| `WRM_ROOM_NOT_FOUND` | 404 | Performance không bật phòng chờ |  |
| `WRM_ROOM_NOT_OPEN` | 409 | Phòng chưa mở |  |
| `WRM_TEMPORARILY_UNAVAILABLE` | 503 | Bộ đếm/DB lỗi, join fail-closed |  |
| `WRM_TOKEN_EXPIRED` | 403 / 410 ⚠ | Token hết hạn | Mâu thuẫn status (§4.7) |
| `WRM_TOKEN_INVALID` | 403 | Chữ ký/claims sai |  |
| `WRM_TOKEN_REVOKED` | 403 | Token bị thu hồi |  |
| `WRM_TOKEN_SUBJECT_MISMATCH` | 403 | Token không thuộc người gọi |  |
| `WRM_VERSION_CONFLICT` | 409 | Xung đột `version` |  |

### 5.6. MOD-06 SSA — Smart Seat Allocation (30 mã)

Nguồn: [api-specification](../06-modules/06-smart-seat-allocation/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY` | 422 | Số ghế hỗ trợ tiếp cận không được vượt số vé |  |
| `SSA_ADMISSION_REQUIRED` | 403 | Bạn cần đến lượt trong phòng chờ trước |  |
| `SSA_ALREADY_SUSPENDED` | 409 | Gợi ý đã đang tạm dừng |  |
| `SSA_ALTERNATIVE_LIMIT_REACHED` | 409 | Bạn đã xem đủ số lượt phương án thay thế, vui lòng tìm lại với nhu cầu mới |  |
| `SSA_COMPARE_INVALID_OPTIONS` | 422 | Chọn 2–3 phương án thuộc cùng một lần gợi ý |  |
| `SSA_EVENT_CLOSED` | 409 | Sự kiện đã kết thúc hoặc bị hủy |  |
| `SSA_EVENT_NOT_FOUND` | 404 | Không tìm thấy sự kiện |  |
| `SSA_INVALID_BUDGET` | 422 | Ngân sách phải là số nguyên VND không âm |  |
| `SSA_INVALID_DISTANCE` | 422 | Khoảng cách tới sân khấu phải trong (0, 1000] mét |  |
| `SSA_INVALID_MODE` | 422 | Chế độ chọn ghế không hợp lệ hoặc không được bật cho sự kiện |  |
| `SSA_INVALID_PREFERENCE` | 422 | Deprecated (ADR-014) → `SSA_INVALID_MODE` | **Deprecated (ADR-014)** → `SSA_INVALID_MODE` |
| `SSA_INVALID_QUANTITY` | 422 | Số vé phải từ 1 đến {maxTickets} |  |
| `SSA_INVALID_RANGE` | 422 | Khoảng thời gian không hợp lệ (tối đa 31 ngày) |  |
| `SSA_INVALID_REQUEST` | 422 | Yêu cầu chứa trường không được hỗ trợ |  |
| `SSA_INVALID_SEAT_SELECTION` | 422 | Lựa chọn ghế không hợp lệ |  |
| `SSA_INVALID_SECTION` | 422 | Khu vực không thuộc sơ đồ của suất diễn |  |
| `SSA_INVALID_TIER` | 422 | Hạng vé không thuộc suất diễn hoặc chưa mở bán |  |
| `SSA_INVENTORY_NOT_READY` | 409 | Suất diễn chưa khởi tạo tồn kho ghế |  |
| `SSA_MODE_CONSTRAINT_VIOLATION` | 422 | Chế độ {mode} yêu cầu {condition} |  |
| `SSA_NOT_SUSPENDED` | 409 | Gợi ý không ở trạng thái tạm dừng |  |
| `SSA_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án trong lần gợi ý này |  |
| `SSA_PERFORMANCE_NOT_FOUND` | 404 | Không tìm thấy suất diễn |  |
| `SSA_PERFORMANCE_NOT_ON_SALE` | 409 | Suất diễn hiện không mở bán |  |
| `SSA_POLICY_INVALID_WEIGHTS` | 422 | Trọng số phải trong [0,1] và tổng bằng 1 |  |
| `SSA_POLICY_REASON_REQUIRED` | 422 | Cần nhập lý do khi đổi chính sách trong lúc mở bán |  |
| `SSA_RATE_LIMITED` | 429 | Bạn đã yêu cầu quá nhiều lần, thử lại sau {retryAfter} giây |  |
| `SSA_REQUEST_NOT_FOUND` | 404 | Không tìm thấy lần gợi ý hoặc đã hết hạn lưu |  |
| `SSA_SNAPSHOT_UNAVAILABLE` | 503 | Không tải được trạng thái ghế, vui lòng thử lại |  |
| `SSA_SUGGESTION_SUSPENDED` | 503 | Gợi ý tạm thời không khả dụng, bạn vẫn có thể chọn ghế trên sơ đồ |  |
| `SSA_VERSION_CONFLICT` | 409 | Chính sách đã bị người khác thay đổi, vui lòng tải lại |  |

### 5.7. MOD-07 PRC — Dynamic Pricing (31 mã)

Nguồn: [api-specification](../06-modules/07-dynamic-pricing/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `PRC_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `GEN_NOT_FOUND` |  |
| `PRC_FORECAST_UNAVAILABLE` | 503 | Dịch vụ dự báo MOD-11 lỗi |  |
| `PRC_INCREASE_CAP_EXCEEDED` | 422 | Giới hạn tăng vượt mức nền tảng |  |
| `PRC_INTERVAL_TOO_SHORT` | 422 | Khoảng cách tối thiểu dưới mức nền tảng |  |
| `PRC_INVALID_BOUNDS` | 422 | *Giới hạn không hợp lệ* |  |
| `PRC_INVALID_STATE` | 409 | *Trạng thái không cho phép thao tác* |  |
| `PRC_LIMIT_BELOW_USAGE` | 422 | *Giới hạn dưới mức đã dùng* | **Deprecated (ADR-014)** chỉ xuất hiện ở API-PRC-014 () |
| `PRC_ORDER_PRICE_IMMUTABLE` | 409 | Cố thay đổi giá đơn đã xác nhận |  |
| `PRC_POLICY_INVALID` | 422 | Cấu hình chính sách/strategy sai |  |
| `PRC_POLICY_NOT_APPROVED` | 409 | Kích hoạt chính sách chưa được duyệt |  |
| `PRC_POLICY_NOT_EDITABLE` | 409 | Sửa/gửi chính sách không ở `DRAFT` |  |
| `PRC_PRICE_OUT_OF_BOUNDS` | 422 | *Giá ngoài giới hạn* |  |
| `PRC_PRICE_POINT_INVALID` | 422 | Khu/hàng/ghế không thuộc phiên bản sơ đồ của suất |  |
| `PRC_PRICE_TABLE_IMMUTABLE` | 409 | *Giá bảng bất biến, không được sửa* |  |
| `PRC_PRICE_TABLE_NOT_FOUND` | 404 | *Không tìm thấy giá bảng* |  |
| `PRC_PROMOTION_INVALID` | 422 | *Khuyến mãi không hợp lệ* | **Deprecated (ADR-014)** chỉ xuất hiện ở API-PRC-013 () |
| `PRC_QUOTE_INVALID` | 422 | *Báo giá không hợp lệ* |  |
| `PRC_QUOTE_STALE` | 409 | Breakdown khi tạo đơn khác báo giá khách đã xác nhận |  |
| `PRC_RANGE_TOO_LARGE` | 422 | *Khoảng vượt kích thước cho phép* |  |
| `PRC_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `PRC_REASON_REQUIRED` | 422 | *Bắt buộc lý do* |  |
| `PRC_RULE_DUPLICATE` | 409 | *Quy tắc bị trùng* |  |
| `PRC_RULE_INVALID` | 422 | *Quy tắc không hợp lệ* |  |
| `PRC_RULE_OVERLAP` | 422 | *Quy tắc chồng lấn* |  |
| `PRC_SALES_PHASE_INVALID` | 422 | Đợt mở bán không thuộc sự kiện |  |
| `PRC_SEAT_OVERRIDE_LIMIT` | 422 | Vượt `pricing.max_seat_overrides` |  |
| `PRC_SELF_APPROVAL_FORBIDDEN` | 403 | *Không được tự phê duyệt* | **Deprecated (ADR-014)** chỉ xuất hiện ở API-PRC-005 () |
| `PRC_SIMULATION_TOO_LARGE` | 422 | Kịch bản mô phỏng vượt giới hạn mô phỏng nhanh |  |
| `PRC_SNAPSHOT_NOT_FOUND` | 404 | Đơn chưa có ảnh chụp giá |  |
| `PRC_VARIANT_INVALID` | 422 | Cấu hình biến thể giá sai |  |
| `PRC_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |

### 5.8. MOD-08 PAY — Wallet & Payment (51 mã)

Nguồn: [api-specification](../06-modules/08-wallet-payment/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `PAY_ACCOUNT_NOT_CLOSABLE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_ACCOUNT_NOT_EMPTY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_ALREADY_REFUNDED` | 409 | *Đã đã hoàn tiền* |  |
| `PAY_AMOUNT_MISMATCH` | 422 | *Số tiền không khớp* | Với API-PAY-006 (callback): đề xuất **không** trả 422 cho provider (provider sẽ gửi lại vô hạn) — lưu event `FAILED`, mở item đối soát `AMOUNT_MISMATCH`, trả 204; giữ 422 cho API khác. Chờ chốt ([PAY state-machine §12](../06-modules/08-wallet-payment/state-machine.md#12-ma-trận-15-tình-huống-thanh-toán-phase-3)) |
| `PAY_BATCH_ALREADY_ACTIVE` | 409 | *Lô đã đang hiệu lực* |  |
| `PAY_BATCH_SOURCE_INVALID` | 422 | *Lô nguồn không hợp lệ* |  |
| `PAY_BATCH_TOO_LARGE` | 422 | *Lô vượt kích thước cho phép* |  |
| `PAY_CANCELLATION_FEE_POLICY_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_COMPENSATION_NOT_APPROVED` | — (nội bộ) | lỗi domain của API-PAY-052 `CompensationService` |  |
| `PAY_DEPENDENCY_UNAVAILABLE` | 503 | *Phụ thuộc không khả dụng* |  |
| `PAY_ESCROW_CLOSED` | 409 | *Escrow đã đóng* |  |
| `PAY_EXPORT_EXPIRED` | 410 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_EXPORT_TOO_LARGE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_FEE_POLICY_INVALID` | 422 | *Phí chính sách không hợp lệ* |  |
| `PAY_FEE_POLICY_RETROACTIVE` | 422 | *Phí chính sách hồi tố* |  |
| `PAY_FORBIDDEN` | 403 | Đối tượng trong scope nhưng role thiếu permission hành động (cùng nghĩa `GEN_FORBIDDEN`, MT-11); ngoài scope trả 404 |  |
| `PAY_HOLD_TOO_CLOSE_TO_EXPIRY` | 409 | *Hold quá sát tới hạn* — không phát nữa theo Proposed ADR-017; biên 15 s trả `BKG_HOLD_TOO_CLOSE_TO_EXPIRY` ở checkout |  |
| `PAY_INSUFFICIENT_FUNDS` | 402 | *Không đủ số dư* |  |
| `PAY_INVALID_ORDER_ITEM` | 422 | *Đơn hàng mục không hợp lệ* |  |
| `PAY_INVALID_SIGNATURE` | 401 | *Chữ ký không hợp lệ* |  |
| `PAY_INVALID_STATE` | 409 | *Trạng thái không cho phép thao tác* |  |
| `PAY_ITEM_ALREADY_REFUNDED` | 409 | *Mục đã đã hoàn tiền* |  |
| `PAY_LEDGER_UNBALANCED` | — (nội bộ) | *Sổ cái mất cân bằng* — lỗi domain của API-PAY-052 `CompensationService` |  |
| `PAY_MAX_ATTEMPTS_EXCEEDED` | 422 | *Vượt tối đa lượt thử* |  |
| `PAY_NOT_FOUND` | 404 | *Không tìm thấy* |  |
| `PAY_ORDER_ALREADY_PAID` | 409 | *Đơn hàng đã đã thanh toán* |  |
| `PAY_ORDER_NOT_PAYABLE` | 409 | *Đơn hàng không thể thanh toán* |  |
| `PAY_PAYMENT_IN_PROGRESS` | 409 | *Thanh toán đang được xử lý* |  |
| `PAY_PAYMENT_METHOD_NOT_ALLOWED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_PAYMENT_REQUEST_EXPIRED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_PROVIDER_DECLINED` | 402 | *Provider từ chối* |  |
| `PAY_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `PAY_REBUILD_RUNNING` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_RECEIPT_NOT_AVAILABLE` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_RECONCILIATION_ALREADY_CLOSED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_RECONCILIATION_RUNNING` | 409 | *Đối soát đang chạy* |  |
| `PAY_REFUND_ALREADY_OPEN` | 409 | *Hoàn tiền đã đang mở* |  |
| `PAY_REFUND_EXCEEDS_PAID` | 422 | *Hoàn tiền vượt đã thanh toán* |  |
| `PAY_REFUND_WINDOW_CLOSED` | 422 | *Hoàn tiền cửa sổ đã đóng* |  |
| `PAY_SETTLEMENT_ALREADY_EXISTS` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_SETTLEMENT_NOT_READY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_SETTLEMENT_STALE` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_SOD_VIOLATION` | 403 | *Vi phạm tách biệt nhiệm vụ (SoD)* |  |
| `PAY_SUPPORT_CASE_REQUIRED` | 422 | *Bắt buộc support case* |  |
| `PAY_TICKET_ALREADY_USED` | 422 | *Vé đã đã sử dụng* |  |
| `PAY_TICKET_TRANSFERRED` | 422 | *Vé đã chuyển nhượng* |  |
| `PAY_TOPUP_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn nạp ví* |  |
| `PAY_VALIDATION_FAILED` | 400 | *Dữ liệu đầu vào không hợp lệ* |  |
| `PAY_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |
| `PAY_WALLET_LOCKED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `PAY_WALLET_LOCK_SOURCE_IDENTITY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |

### 5.9. MOD-09 TKT — Ticket & Check-in (48 mã)

Nguồn: [api-specification](../06-modules/09-ticket-checkin/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `TKT_ASSIGNEE_OUT_OF_SCOPE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_ASSIGNMENT_EXISTS` | 409 | *Phân công role đã tồn tại* |  |
| `TKT_ASSIGNMENT_INACTIVE` | 403 | *Phân công role không hiệu lực* |  |
| `TKT_ATTACHMENT_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_ATTENDEE_EDIT_CLOSED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_BUNDLE_EXPIRED` | 422 | *Gói offline đã hết hạn* |  |
| `TKT_CASE_REQUIRED` | 403 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_DISPATCH_CONFLICT` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_DISPATCH_NOT_ACTIVE` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_EMAIL_NOT_VERIFIED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_ESCALATION_MAX_LEVEL` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_EXCEPTION_EXISTS` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_EXCEPTION_NOT_ALLOWED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_FORBIDDEN` | 403 | Đối tượng trong scope nhưng role thiếu permission hành động (cùng nghĩa `GEN_FORBIDDEN`, MT-11); ngoài scope trả 404 |  |
| `TKT_GATE_INACTIVE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_INVALID_TRANSITION` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_MANUAL_ENTRY_LOCKED` | 429 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_NOT_FOUND` | 404 | *Không tìm thấy* |  |
| `TKT_OFFLINE_NOT_ENABLED` | 403 | *Offline không bật* |  |
| `TKT_PERFORMANCE_ENDED` | 422 | *Suất diễn đã kết thúc* |  |
| `TKT_PERFORMANCE_STARTED` | 422 | *Suất diễn đã bắt đầu* |  |
| `TKT_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `TKT_RECIPIENT_INVALID` | 422 | *Người nhận không hợp lệ* |  |
| `TKT_REISSUE_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn cấp lại* |  |
| `TKT_ROTATION_IN_PROGRESS` | 409 | *Xoay khóa đang được xử lý* |  |
| `TKT_SEAT_CHANGE_NOT_CONSENTED` | 422 | *Ghế thay đổi không được khách đồng ý* |  |
| `TKT_SECTION_INVALID` | 422 | *Khu không hợp lệ* |  |
| `TKT_STAFF_NOT_MEMBER` | 422 | *Nhân viên không thành viên* |  |
| `TKT_SUPPORT_ALREADY_RATED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_SUPPORT_CASE_CLOSED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_SUPPORT_CASE_EXISTS` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_SUPPORT_LINK_REQUIRED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_SUPPORT_NOT_RESOLVED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_SUPPORT_REOPEN_EXPIRED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_TICKET_ALREADY_USED` | 409 | *Vé đã đã sử dụng* |  |
| `TKT_TICKET_LOCKED` | 409 | *Vé đang bị khóa* |  |
| `TKT_TICKET_NOT_ACTIVE` | 409 | *Vé không đang hiệu lực* |  |
| `TKT_TRANSFER_CUTOFF_PASSED` | 422 | *Chuyển nhượng hạn chót đã qua* |  |
| `TKT_TRANSFER_DISABLED` | 422 | *Chuyển nhượng đã tắt* |  |
| `TKT_TRANSFER_FAILED_FEE_REFUNDED` | 409 | *Chuyển nhượng thất bại phí đã hoàn tiền* |  |
| `TKT_TRANSFER_FEE_FAILED` | 402 | *Chuyển nhượng phí thất bại* |  |
| `TKT_TRANSFER_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn chuyển nhượng* |  |
| `TKT_TRANSFER_NOT_ALLOWED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_TRANSFER_NOT_PENDING` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_TRANSFER_PENDING_EXISTS` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_VALIDATION_FAILED` | 400 | *Dữ liệu đầu vào không hợp lệ* |  |
| `TKT_VENUE_GATES_MISSING` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `TKT_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |

### 5.10. MOD-10 RSL — Resale Marketplace (40 mã)

Nguồn: [api-specification](../06-modules/10-resale-marketplace/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `RSL_ACCOUNT_RESTRICTED` | 403 | Tài khoản đang bị hạn chế bán/mua lại (BR-RSL-042) |  |
| `RSL_BUYER_IS_SELLER` | 422 | *Người mua là người bán* |  |
| `RSL_DISPUTE_ALREADY_OPEN` | 409 | *Tranh chấp đã đang mở* |  |
| `RSL_DISPUTE_INVALID_STATE` | 409 | *Trạng thái tranh chấp không cho phép thao tác* |  |
| `RSL_DISPUTE_WINDOW_CLOSED` | 409 | *Tranh chấp cửa sổ đã đóng* |  |
| `RSL_FORBIDDEN` | 403 | Trong scope nhưng thiếu quyền hành động (tài nguyên ngoài scope trả 404) |  |
| `RSL_INVALID_QUERY` | 422 | Tham số tìm kiếm sai |  |
| `RSL_INVALID_RESTRICTION` | 422 | `restriction`/`restrictedUntil` thiếu hoặc ngoài khoảng |  |
| `RSL_LISTING_CUTOFF_PASSED` | 409 | Quá cutoff |  |
| `RSL_LISTING_LIMIT_EXCEEDED` | 422 | > 20 listing hoạt động |  |
| `RSL_LISTING_NOT_AVAILABLE` | 409 | Listing không còn `ACTIVE` |  |
| `RSL_LISTING_NOT_CANCELLABLE` | 409 | Listing không `ACTIVE` |  |
| `RSL_LISTING_NOT_FOUND` | 404 | *Không tìm thấy tin bán lại* |  |
| `RSL_NOT_A_PARTY` | 403 | *Không bên liên quan* |  |
| `RSL_PAYMENT_FAILED` | 402 | *Thanh toán thất bại* |  |
| `RSL_PERFORMANCE_NOT_ELIGIBLE` | 404 | Tìm kiếm trên suất diễn hủy/hoãn/không công khai (không lộ tồn tại); tạo niêm yết cho vé của suất diễn đó trả 409 `RSL_TICKET_NOT_ELIGIBLE` |  |
| `RSL_POLICY_UNAVAILABLE` | 503 | Không đọc được chính sách chuyển nhượng (fail-closed, BR-RSL-036) |  |
| `RSL_PRICE_ABOVE_CAP` | 422 | Giá ngoài khoảng |  |
| `RSL_PRICE_BELOW_MIN` | 422 | Giá ngoài khoảng |  |
| `RSL_PURCHASE_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn lượt mua* |  |
| `RSL_RATIO_ABOVE_PLATFORM_MAX` | 422 | *Tỉ lệ giá trên nền tảng tối đa* |  |
| `RSL_RATIO_INVALID` | 422 | *Tỉ lệ giá không hợp lệ* |  |
| `RSL_RECOVERY_ACTION_NOT_ALLOWED` | 409 | Bù trừ sau SWAP |  |
| `RSL_REFUND_EXCEEDS_CAPTURED` | 422 | *Hoàn tiền vượt đã thu* |  |
| `RSL_RESALE_DISABLED` | 409 | Sự kiện tắt resale |  |
| `RSL_RESERVATION_EXPIRED` | 409 | *Giữ chỗ đã hết hạn* |  |
| `RSL_RISK_CASE_ALREADY_OPEN` | 409 | Người dùng đã có hồ sơ chưa kết thúc |  |
| `RSL_RISK_CASE_INVALID_STATE` | 409 | Hành động không hợp lệ với trạng thái hồ sơ |  |
| `RSL_RISK_CASE_NOT_FOUND` | 404 | *(module chưa mô tả — suy từ tên mã)* |  |
| `RSL_SOD_VIOLATION` | 403 | Vi phạm tách nhiệm |  |
| `RSL_TICKET_ALREADY_LISTED` | 409 | Vé đang `LOCKED` |  |
| `RSL_TICKET_NOT_ELIGIBLE` | 409 | Vé không ở `ISSUED`/đơn không `PAID`/hoàn tiền đang chờ/suất diễn đã hoãn hoặc hủy |  |
| `RSL_TICKET_NOT_FOUND` | 404 | Vé không tồn tại hoặc không thuộc người gọi |  |
| `RSL_TICKET_TYPE_NOT_TRANSFERABLE` | 409 | Hạng vé bị cấm hoặc vé mời/nội bộ (BR-RSL-039) |  |
| `RSL_TRANSACTION_NOT_CANCELLABLE` | 409 | *Giao dịch không thể hủy* |  |
| `RSL_TRANSACTION_NOT_FOUND` | 404 | *Không tìm thấy giao dịch* |  |
| `RSL_TRANSACTION_UNDER_REVIEW` | 409 | Giao dịch đang bị giữ xét duyệt — không hủy/không mở tranh chấp được đến khi hồ sơ kết thúc |  |
| `RSL_TRANSFER_LIMIT_REACHED` | 409 | Chuỗi vé đã đạt số lần đổi chủ tối đa (BR-RSL-037) |  |
| `RSL_TRANSFER_POLICY_INVALID` | 422 | Cấu hình chuyển nhượng ngoài giới hạn hoặc hạng vé không thuộc sự kiện |  |
| `RSL_VERSION_CONFLICT` | 409 | `If-Match` lệch |  |

### 5.11. MOD-11 AIM — AI & Machine Learning (46 mã)

Nguồn: [api-specification](../06-modules/11-ai-machine-learning/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `AIM_ALERT_ALREADY_CLOSED` | 409 | *Cảnh báo đã đã đóng* |  |
| `AIM_ALERT_ASSIGNEE_INVALID` | 422 | Người được phân công thiếu PERM-AIM-021 |  |
| `AIM_ALERT_INVALID_STATE` | 409 | Chuyển trạng thái cảnh báo không hợp lệ |  |
| `AIM_ALGORITHM_NOT_ALLOWED` | 422 | *Thuật toán không được phép* |  |
| `AIM_APPROVAL_ENGINE_UNAVAILABLE` | 503 | Engine phê duyệt MOD-01 không nhận request (API-AIM-012) |  |
| `AIM_ARTIFACT_INTEGRITY` | — (nội bộ) | — (failure_reason) — `failure_reason` của job, không trả qua HTTP |  |
| `AIM_BASELINE_NOT_BEATEN` | 422 | *Baseline không vượt qua* |  |
| `AIM_BATCH_TOO_LARGE` | 413 | *Lô vượt kích thước cho phép* |  |
| `AIM_DATASET_EMPTY` | — (nội bộ) | — (failure_reason) — `failure_reason` của job dataset, không trả qua HTTP |  |
| `AIM_DATASET_NOT_READY` | 409 | *Dataset chưa sẵn sàng* |  |
| `AIM_EVENT_NOT_FOUND` | 404 | *(module chưa mô tả — suy từ tên mã)* |  |
| `AIM_EXPORT_EXPIRED` | 410 | File quá `report.export_retention_days` |  |
| `AIM_EXPORT_FORMAT_NOT_SUPPORTED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `AIM_FEATURE_SPEC_INVALID` | 422 | *Feature spec không hợp lệ* |  |
| `AIM_FEATURE_SPEC_MISMATCH` | 422 | *Feature spec không khớp* |  |
| `AIM_FORBIDDEN` | 403 | Thiếu quyền hành động (tài nguyên ngoài scope trả 404) |  |
| `AIM_INSUFFICIENT_TRAINING_DATA` | 422 | *Không đủ huấn luyện dữ liệu* |  |
| `AIM_INVALID_HYPERPARAMS` | 422 | *Siêu tham số không hợp lệ* |  |
| `AIM_INVALID_PREDICTION` | 422 | Thiếu quantile/không đơn điệu |  |
| `AIM_INVALID_QUANTITY` | 422 | `quantity` ngoài 1..6 |  |
| `AIM_INVALID_TIME_RANGE` | 422 | *Thời gian khoảng không hợp lệ* |  |
| `AIM_INVALID_VERSION_STATE` | 409 | *Phiên bản trạng thái không hợp lệ* |  |
| `AIM_LEAKAGE_CHECK_FAILED` | 422 | *Rò rỉ dữ liệu kiểm tra thất bại* |  |
| `AIM_LEASE_EXPIRED` | 409 | *Lease đã hết hạn* |  |
| `AIM_MODEL_DISABLED` | 409 | Kill switch |  |
| `AIM_PERFORMANCE_NOT_FOUND` | 404 | *(module chưa mô tả — suy từ tên mã)* |  |
| `AIM_PERFORMANCE_NOT_ON_SALE` | 409 | Gợi ý khu vực khi suất không `ON_SALE` |  |
| `AIM_PROMOTION_CONFIG_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `AIM_REPORT_DEFINITION_ARCHIVED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `AIM_REPORT_PARAMS_INVALID` | 422 | Tham số không khớp schema của mẫu |  |
| `AIM_REPORT_RECIPIENT_OUT_OF_SCOPE` | 422 | Người nhận khác scope |  |
| `AIM_REPORT_RUN_NOT_READY` | 409 | Run chưa `SUCCEEDED` |  |
| `AIM_REPORT_TOO_LARGE` | 422 | Vượt giới hạn dòng (BR-AIM-049) |  |
| `AIM_ROLLBACK_TARGET_INVALID` | 409 | *Rollback mục tiêu không hợp lệ* |  |
| `AIM_SCHEDULE_LIMIT_EXCEEDED` | 422 | > 20 định nghĩa có lịch/người |  |
| `AIM_SIM_RUN_NOT_COMPLETED` | 409 | *Mô phỏng lượt chạy không đã hoàn tất* |  |
| `AIM_SOD_VIOLATION` | 403 | Người duyệt trùng người huấn luyện/đề xuất |  |
| `AIM_SYNTHETIC_NOT_ALLOWED` | 422 | BR-AIM-007 |  |
| `AIM_TEMPORAL_LEAKAGE` | 422 | *Theo thời gian rò rỉ dữ liệu* |  |
| `AIM_TOO_MANY_JOBS` | 429 | *Quá nhiều job* |  |
| `AIM_TOO_MANY_PROMOTIONS` | 422 | > 15 chương trình/what-if |  |
| `AIM_TOO_MANY_REPORT_RUNS` | 429 | > 5 run đang chạy/người |  |
| `AIM_TRAINING_TIMEOUT` | — (nội bộ) | — (failure_reason) — `failure_reason` của job huấn luyện, không trả qua HTTP |  |
| `AIM_UNKNOWN_EVENT_TYPE` | 422 | *Unknown sự kiện loại* |  |
| `AIM_VALIDATION_FAILED` | 422 | Lỗi field chung (chi tiết trong `errors[]`) |  |
| `AIM_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |

### 5.12. MOD-12 RCV — Adaptive Recovery (41 mã)

Nguồn: [api-specification](../06-modules/12-adaptive-recovery/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `RCV_ACTIVE_PLAN_EXISTS` | 409 | *Đang hiệu lực phương án đã tồn tại* |  |
| `RCV_ALTERNATIVE_LIMIT` | 409 | Hết lượt yêu cầu phương án khác |  |
| `RCV_APPROVAL_ALREADY_RECORDED` | 409 | *Phê duyệt đã đã ghi nhận* | **Deprecated (ADR-014)** chỉ thuộc API-RCV-013 () |
| `RCV_APPROVAL_MISSING` | 409 | *Phê duyệt còn thiếu* |  |
| `RCV_ASSIGNEE_NOT_ELIGIBLE` | 422 | Người được gán thiếu quyền xử lý trong scope |  |
| `RCV_CANDIDATE_UNAVAILABLE` | 409 | *Ứng viên không khả dụng* |  |
| `RCV_CHANGE_REQUEST_NOT_FOUND` | 404 | Không có change request sơ đồ tương ứng trong scope |  |
| `RCV_CLASSIFICATION_LOCKED` | 409 | Đổi loại/phạm vi sau khi plan đã trình duyệt |  |
| `RCV_CORRECTIVE_ACTION_NOT_ALLOWED` | 422 | Hành động khắc phục không áp dụng cho loại sai lệch |  |
| `RCV_DEPENDENCY_UNAVAILABLE` | 503 | *Phụ thuộc không khả dụng* |  |
| `RCV_DRY_RUN_REQUIRED` | 409 | *Bắt buộc dry lượt chạy* |  |
| `RCV_DRY_RUN_STALE` | 409 | *Dry lượt chạy đã cũ* |  |
| `RCV_DUPLICATE_INCIDENT` | 409 | *Sự cố bị trùng* |  |
| `RCV_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `RCV_INCIDENT_NOT_FOUND` |  |
| `RCV_INCIDENT_INVALID_STATE` | 409 | *Trạng thái sự cố không cho phép thao tác* |  |
| `RCV_INCIDENT_NOT_CLOSABLE` | 409 | *Sự cố không thể đóng* |  |
| `RCV_INCIDENT_NOT_FOUND` | 404 | *Không tìm thấy sự cố* |  |
| `RCV_INVALID_DECISION` | 422 | Quyết định không hợp lệ với loại offer |  |
| `RCV_INVALID_QUERY` | 400 | *Truy vấn không hợp lệ* |  |
| `RCV_INVALID_SCOPE` | 422 | *Phạm vi không hợp lệ* |  |
| `RCV_LEAD_TIME_TOO_SHORT` | 422 | *Lead thời gian quá ngắn* |  |
| `RCV_OFFER_ALREADY_RESPONDED` | 409 | *Đề nghị phục hồi đã đã phản hồi* |  |
| `RCV_OFFER_EXPIRED` | 409 | *Đề nghị phục hồi đã hết hạn* |  |
| `RCV_OFFER_NOT_FOUND` | 404 | *Không tìm thấy đề nghị phục hồi* |  |
| `RCV_OPTION_INFEASIBLE` | 422 | *Phương án con không khả thi* |  |
| `RCV_OPTION_NOT_FOUND` | 404 | *Không tìm thấy phương án con* |  |
| `RCV_PERFORMANCE_NOT_ACTIVE` | 422 | Suất `COMPLETED`/`CANCELLED` (thay `RCV_PERFORMANCE_STARTED`; suất `IN_PROGRESS` được nhận ở chế độ tại chỗ — BR-RCV-044) |  |
| `RCV_PERFORMANCE_STARTED` | 422 * | *Suất diễn đã bắt đầu* | **Deprecated (ADR-014)** → `RCV_PERFORMANCE_NOT_ACTIVE` |
| `RCV_PLAN_INVALID_STATE` | 409 | *Trạng thái phương án không cho phép thao tác* |  |
| `RCV_PLAN_NOT_FOUND` | 404 | *Không tìm thấy phương án* |  |
| `RCV_POLICY_OUT_OF_BOUNDS` | 422 | *Chính sách ngoài giới hạn* |  |
| `RCV_RECOMPUTE_LIMIT` | 409 | *Recompute giới hạn* |  |
| `RCV_REFUND_BATCH_EXISTS` | 409 | Plan/incident đã có lô hoàn tiền |  |
| `RCV_REPORT_NOT_READY` | 404 | *Báo cáo chưa sẵn sàng* |  |
| `RCV_RESEND_LIMIT` | 409 | *Resend giới hạn* |  |
| `RCV_SALES_PAUSE_NOT_APPLICABLE` | 409 | Trạng thái suất không cho tạm dừng/mở lại, hoặc còn incident khác giữ yêu cầu dừng |  |
| `RCV_SEAT_NOT_RELEASABLE` | 409 | Bàn giao bảo trì khi booking của ghế chưa xử lý xong |  |
| `RCV_SOD_VIOLATION` | 403 | *Vi phạm tách biệt nhiệm vụ (SoD)* |  |
| `RCV_SPLIT_CONSENT_REQUIRED` | 422 | *Bắt buộc tách nhóm đồng ý* |  |
| `RCV_TARGET_PERFORMANCE_INVALID` | 422 | Suất đích khác sự kiện, đã bắt đầu hoặc chưa có sơ đồ |  |
| `RCV_VERSION_CONFLICT` | 409 | `If-Match` lệch khi cập nhật policy recovery (optimistic lock) |  |

### 5.13. MOD-13 LAB — Performance Laboratory (35 mã)

Nguồn: [api-specification](../06-modules/13-performance-laboratory/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `LAB_APPROVAL_NOT_PENDING` | 409 * | *Phê duyệt không chờ xử lý* | **Deprecated (ADR-014)** → lỗi của engine phê duyệt MOD-01 (API-LAB-013 ) |
| `LAB_ARTIFACT_EXPIRED` | 410 | *Artifact đã hết hạn* |  |
| `LAB_BASELINE_NOT_ELIGIBLE` | 422 | *Baseline không đủ điều kiện* |  |
| `LAB_COMPARE_LABELS_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_COMPARE_RUN_COUNT_INVALID` | 422 | *So sánh lượt chạy số lượng không hợp lệ* |  |
| `LAB_COMPARE_RUN_NOT_COMPLETED` | 422 | *So sánh lượt chạy không đã hoàn tất* |  |
| `LAB_DATASET_IN_USE` | 409 | *Dataset đang được sử dụng* |  |
| `LAB_DATASET_NOT_FOUND` | 404 | *Không tìm thấy dataset* |  |
| `LAB_DATASET_NOT_READY` | 409 | *Dataset chưa sẵn sàng* |  |
| `LAB_DATASET_PARAMS_INVALID` | 422 | *Dataset tham số không hợp lệ* |  |
| `LAB_DURATION_EXCEEDED` | 422 | *Vượt thời lượng* |  |
| `LAB_ENVIRONMENT_BUSY` | 409 | *Môi trường đang bận* |  |
| `LAB_FAULT_NOT_SUPPORTED` | 422 | *Lỗi giả lập không được hỗ trợ* |  |
| `LAB_FAULT_TARGET_NOT_IN_DATASET` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_GROUP_SIZE_EXCEEDED` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_PAYLOAD_TOO_LARGE` | 413 | *Payload vượt kích thước cho phép* |  |
| `LAB_PERMISSION_DENIED` | 403 | Đối tượng trong scope nhưng role thiếu permission hành động (cùng nghĩa `GEN_FORBIDDEN`, MT-11); ngoài scope trả 404 |  |
| `LAB_PERSONA_MIX_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_PROVIDER_CONTROL_UNAVAILABLE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_REPORT_METADATA_INCOMPLETE` | 422 | *Báo cáo metadata chưa đầy đủ* |  |
| `LAB_RUNNER_SCOPE_MISMATCH` | 403 | *Runner phạm vi không khớp* |  |
| `LAB_RUN_INVALID_STATE` | 409 | *Trạng thái lượt chạy không cho phép thao tác* |  |
| `LAB_RUN_NOT_FOUND` | 404 | *Không tìm thấy lượt chạy* |  |
| `LAB_SCALE_POINTS_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_SCENARIO_CODE_EXISTS` | 409 | *Kịch bản mã đã tồn tại* |  |
| `LAB_SCENARIO_HAS_ACTIVE_RUN` | 409 | *Kịch bản đã có đang hiệu lực lượt chạy* |  |
| `LAB_SCENARIO_LOCKED` | 409 | *Kịch bản đang bị khóa* |  |
| `LAB_SCENARIO_NOT_FOUND` | 404 | *Không tìm thấy kịch bản* |  |
| `LAB_SCENARIO_TYPE_FORBIDDEN` | 403 | *Không có quyền kịch bản loại* |  |
| `LAB_SEAT_STATE_MIX_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `LAB_SELF_APPROVAL_FORBIDDEN` | 403 * | *Không được tự phê duyệt* | **Deprecated (ADR-014)** → lỗi của engine phê duyệt MOD-01 (API-LAB-013 ) |
| `LAB_SETTINGS_INVALID` | 422 | *Thiết lập không hợp lệ* |  |
| `LAB_TARGET_NOT_ALLOWED` | 422 | *Mục tiêu không được phép* |  |
| `LAB_VALIDATION_FAILED` | 400 | *Dữ liệu đầu vào không hợp lệ* |  |
| `LAB_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |

### 5.14. MOD-14 OPS — Infrastructure & DevOps (30 mã)

Nguồn: [api-specification](../06-modules/14-infrastructure-devops/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `OPS_ADMIN_MFA_REQUIRED` | 403 | API quản trị cần token đã xác thực hai lớp |  |
| `OPS_ADMIN_NETWORK_DENIED` | 403 | IP ngoài `ADMIN_IP_ALLOWLIST` |  |
| `OPS_DELIVERY_NOT_FOUND` | 404 | Không có delivery |  |
| `OPS_DELIVERY_NOT_RESENDABLE` | 409 | Delivery không ở `FAILED` |  |
| `OPS_DEPENDENCY_UNAVAILABLE` | 503 | Dependency bắt buộc không sẵn sàng (readiness) |  |
| `OPS_FLAG_NOT_FOUND` | 404 | Feature flag không có trong registry |  |
| `OPS_INVALID_QUERY` | 400 | Tham số lọc/phân trang sai |  |
| `OPS_INVALID_TEMPLATE` | 400 | Subject/body sai độ dài hoặc cú pháp biến |  |
| `OPS_JOB_NOT_FOUND` | 404 | Không có job |  |
| `OPS_JOB_NOT_RETRYABLE` | 409 | Job không ở `FAILED`/`DEAD` |  |
| `OPS_JOB_RETRY_NOT_ALLOWED` | 422 | Queue không cho phép retry thủ công |  |
| `OPS_LIMIT_NOT_FOUND` | 404 | Khóa giới hạn không có trong registry |  |
| `OPS_LIMIT_OUT_OF_RANGE` | 422 | Giá trị ngoài khoảng an toàn |  |
| `OPS_MAINTENANCE_CONFLICTS_SALES` | 409 | Chồng lấn sales phase đang/sắp mở |  |
| `OPS_MAINTENANCE_INVALID_STATE` | 409 | Hủy cửa sổ không ở `SCHEDULED` / kết thúc cửa sổ không ở `ACTIVE` |  |
| `OPS_MAINTENANCE_INVALID_WINDOW` | 400 | `endsAt ≤ startsAt`, báo trước không đủ, chồng lấn cửa sổ khác |  |
| `OPS_MAINTENANCE_MODE` | 503 | Hệ thống đang bảo trì, kèm `Retry-After` |  |
| `OPS_MAINTENANCE_NOT_FOUND` | 404 | Không có cửa sổ |  |
| `OPS_METRICS_BACKEND_UNAVAILABLE` | 503 | Prometheus không phản hồi (API-OPS-009) |  |
| `OPS_NOTIFICATION_NOT_FOUND` | 404 | Không tồn tại hoặc không thuộc người gọi |  |
| `OPS_RATE_LIMITED` | 429 | Vượt giới hạn tần suất (FEAT-OPS-019), kèm `Retry-After` |  |
| `OPS_REASON_INVALID` | 400 | Lý do 10–500 ký tự cho thay đổi cấu hình, bảo trì, gửi lại |  |
| `OPS_RESEND_LIMIT_REACHED` | 422 | Đã gửi lại thủ công 3 lần |  |
| `OPS_RETRY_REASON_INVALID` | 400 | Lý do thiếu hoặc sai độ dài |  |
| `OPS_STORAGE_UNAVAILABLE` | 503 | Object storage không sẵn sàng (module trả khi xin presigned URL) |  |
| `OPS_TEMPLATE_NOT_FOUND` | 404 | Template code/phiên bản không tồn tại (cũng ghi log khi dispatcher không tìm thấy template `ACTIVE`) |  |
| `OPS_TEMPLATE_RENDER_FAILED` | 422 | Render thất bại (preview); với delivery thật ghi vào `last_error_code` |  |
| `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED` | 422 | Biến ngoài danh sách cho phép |  |
| `OPS_TEMPLATE_VERSION_NOT_DRAFT` | 409 | Kích hoạt phiên bản không ở `DRAFT` |  |
| `OPS_VERSION_CONFLICT` | 409 | `version` không khớp (optimistic lock) hoặc kích hoạt đồng thời |  |

### 5.15. MOD-15 GSO — Global Seat Optimization (30 mã)

Nguồn: [api-specification](../06-modules/15-global-seat-optimization/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `GSO_ACTIVE_HOLD_EXISTS` | 409 | *Đang hiệu lực hold đã tồn tại* |  |
| `GSO_ADMISSION_REQUIRED` | 403 | *Bắt buộc admission token* |  |
| `GSO_APPROVAL_EXPIRED` | 409 | *Phê duyệt đã hết hạn* |  |
| `GSO_BATCH_NOT_OPEN` | 409 | *Lô không đang mở* |  |
| `GSO_BATCH_STATE_INVALID` | 409 | *Trạng thái lô không cho phép thao tác* |  |
| `GSO_BUDGET_INVALID` | 422 | *Ngân sách không hợp lệ* |  |
| `GSO_CONFIG_INVALID` | 422 | *Cấu hình không hợp lệ* |  |
| `GSO_CONFIG_LOCKED` | 409 | *Cấu hình đang bị khóa* |  |
| `GSO_DRY_RUN_EXPIRED` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_DRY_RUN_NOT_READY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_DRY_RUN_TOO_LARGE` | 422 | *Dry lượt chạy vượt kích thước cho phép* |  |
| `GSO_DUPLICATE_REQUEST` | 409 | *Yêu cầu bị trùng* |  |
| `GSO_EVALUATION_NOT_READY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_HOLD_EXPIRED` | 409 | *Hold đã hết hạn* |  |
| `GSO_ITEM_NOT_HELD` | 409 | *Mục không đang giữ* |  |
| `GSO_ITEM_NOT_WITHDRAWABLE` | 409 | *Mục không thể rút* |  |
| `GSO_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn* |  |
| `GSO_LIMIT_INVALID` | 422 | *Giới hạn không hợp lệ* |  |
| `GSO_NOT_FOUND` | 404 | *Không tìm thấy* |  |
| `GSO_OPEN_BATCH_EXISTS` | 409 | *Đang mở lô đã tồn tại* |  |
| `GSO_PERFORMANCE_NOT_ON_SALE` | 409 | *Suất diễn không đang mở bán* |  |
| `GSO_PROFILE_NAME_TAKEN` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_PROFILE_READ_ONLY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_QUANTITY_OUT_OF_RANGE` | 422 | *Số lượng ngoài khoảng* |  |
| `GSO_SEAT_MAP_NOT_READY` | 409 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_STRATEGY_NOT_ALLOWED_LIVE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `GSO_TIER_NOT_IN_BATCH` | 422 | *Hạng vé không trong lô* |  |
| `GSO_VERSION_CONFLICT` | 409 | `If-Match` lệch khi sửa cấu hình batch hoặc giới hạn solver (optimistic lock) |  |
| `GSO_WEIGHTS_INVALID` | 422 | *Trọng số không hợp lệ* |  |
| `GSO_ZONE_TARGETS_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |

### 5.16. MOD-16 FAE — Fair Access Engine (51 mã)

Nguồn: [api-specification](../06-modules/16-fair-access-engine/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `FAE_ACCESS_RESTRICTED` | 403 | Đang bị hạn chế (kèm `restrictionId`, `expiresAt`) |  |
| `FAE_ACCESS_REUSE_DETECTED` | 403 | Quyền truy cập dùng bởi tài khoản không sở hữu |  |
| `FAE_ACTIVE_HOLD_LIMIT` | 409 | Vượt số hold đồng thời |  |
| `FAE_APPEAL_ALREADY_OPEN` | 409 | Quy tắc khiếu nại (BR-FAE-033) |  |
| `FAE_APPEAL_NOT_ESCALATABLE` | 409 | Quy tắc khiếu nại (BR-FAE-033) |  |
| `FAE_APPEAL_WINDOW_CLOSED` | 409 | Quy tắc khiếu nại (BR-FAE-033) |  |
| `FAE_ASSESSMENT_NOT_FOUND` | 404 | Hồ sơ rủi ro không tồn tại hoặc ngoài quyền |  |
| `FAE_CHALLENGE_EXPIRED` | 409 | Thử thách không tồn tại / hết hạn / hết lượt |  |
| `FAE_CHALLENGE_FAILED` | 409 | Thử thách không tồn tại / hết hạn / hết lượt |  |
| `FAE_CHALLENGE_NOT_FOUND` | 404 | Thử thách không tồn tại / hết hạn / hết lượt |  |
| `FAE_COMPARISON_INVALID` | 422 | Ít hơn 2 hoặc nhiều hơn 6 mục so sánh hợp lệ |  |
| `FAE_DRAW_ALREADY_EXECUTED` | 409 | *Lượt bốc thăm đã đã thực thi* |  |
| `FAE_DRAW_NOT_READY` | 409 | *Lượt bốc thăm chưa sẵn sàng* |  |
| `FAE_DUPLICATE_ENTRY` | 409 | *Lượt xếp hàng bị trùng* |  |
| `FAE_DUPLICATE_POSITION` | 409 | Cụm danh tính đã có vị trí trong đợt (`clusterPolicy=REJECT`) |  |
| `FAE_EARLY_CLOSE_NOT_ANNOUNCED` | 409 | *Sớm sát không công bố trước* |  |
| `FAE_ENTITLEMENT_REQUIRED` | 403 | Không có quyền mua cho đợt giới hạn |  |
| `FAE_ENTRY_NOT_FOUND` | 404 | *Không tìm thấy lượt xếp hàng* |  |
| `FAE_FORBIDDEN` | 403 | Đối tượng trong scope nhưng role thiếu permission hành động (cùng nghĩa `GEN_FORBIDDEN`, MT-11); ngoài scope trả 404 |  |
| `FAE_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `GEN_NOT_FOUND` |  |
| `FAE_HOLD_ATTEMPT_LIMIT` | 429 | Vượt số lần giữ ghế trong cửa sổ (kèm `Retry-After`) |  |
| `FAE_INVALID_QUANTITY` | 422 | *Số lượng không hợp lệ* |  |
| `FAE_INVALID_STATE` | 409 | *Trạng thái không cho phép thao tác* |  |
| `FAE_LIMITS_LOCKED` | 409 | Giới hạn/quyền mua không sửa được vì đợt đã mở bán |  |
| `FAE_NOT_ELIGIBLE` | 403 | *Không đủ điều kiện* |  |
| `FAE_ORDER_COUNT_LIMIT_EXCEEDED` | 409 | Vượt số đơn mỗi sự kiện |  |
| `FAE_POLICY_CONFLICT` | 409 | *Chính sách xung đột* |  |
| `FAE_POLICY_INVALID` | 422 | *Chính sách không hợp lệ* |  |
| `FAE_POLICY_LOCKED` | 409 | *Chính sách đang bị khóa* |  |
| `FAE_POLICY_NOT_FOUND` | 404 | *Không tìm thấy chính sách* |  |
| `FAE_PURCHASE_LIMIT_EXCEEDED` | 409 | Vượt giới hạn vé theo suất/sự kiện (kèm `limitType`, `limit`, `used`) |  |
| `FAE_QUOTA_CAPACITY_EXCEEDED` | 422 | *Vượt hạn ngạch sức chứa* |  |
| `FAE_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `FAE_REASON_REQUIRED` | 422 | *Bắt buộc lý do* |  |
| `FAE_REGISTRATION_CLOSED` | 409 | *Đăng ký đã đóng* |  |
| `FAE_REPORT_NOT_READY` | 409 | *Báo cáo chưa sẵn sàng* |  |
| `FAE_RESTRICTION_DURATION_EXCEEDED` | 422 | Thời hạn hạn chế vượt tối đa |  |
| `FAE_RESULT_NOT_PUBLISHED` | 409 | *Kết quả không công bố* |  |
| `FAE_REVIEWER_CONFLICT` | 403 | Vi phạm tách nhiệm vụ (BR-FAE-034, PERM-FAE-029) |  |
| `FAE_RULES_LEAD_TIME_VIOLATED` | 409 | Thay đổi quy tắc sau mốc công khai trước giờ mở bán |  |
| `FAE_RULES_NOT_PUBLISHED` | 404 | Sự kiện chưa có quy tắc công khai |  |
| `FAE_RULE_SET_INVALID` | 422 | Bộ luật rủi ro không hợp lệ |  |
| `FAE_SEED_UNAVAILABLE` | 503 | *Seed không khả dụng* |  |
| `FAE_SESSION_LIMIT_EXCEEDED` | 409 | Vượt số phiên mua đồng thời |  |
| `FAE_SIMULATION_INVALID` | 422 | *Mô phỏng không hợp lệ* |  |
| `FAE_SIMULATION_QUOTA_EXCEEDED` | 429 | *Vượt mô phỏng hạn ngạch* |  |
| `FAE_SIMULATION_REQUIRED` | 409 | *Bắt buộc mô phỏng* |  |
| `FAE_STAGE_LIMIT_EXCEEDED` | 422 | *Vượt giới hạn giai đoạn* |  |
| `FAE_VERIFICATION_REQUIRED` | 403 | Cần xác minh bổ sung (kèm `challengeId`) |  |
| `FAE_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |
| `FAE_WIN_LIMIT_REACHED` | 409 | *Trúng giới hạn đã đạt* |  |

### 5.17. MOD-17 FRG — Predictive Seat Fragmentation (19 mã)

Nguồn: [api-specification](../06-modules/17-predictive-seat-fragmentation/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `FRG_ALERT_ALREADY_CLOSED` | 409 | Cảnh báo đã `RESOLVED`/`EXPIRED` |  |
| `FRG_ALERT_NOT_FOUND` | 404 | Không có cảnh báo hoặc ngoài scope |  |
| `FRG_CANDIDATE_INVALID` | 422 | Ứng viên không hợp lệ |  |
| `FRG_COMPARISON_INCOMPATIBLE` | 409 | Hai snapshot khác performance hoặc khác schema (vận hành/`sim`) |  |
| `FRG_EXPORT_TOO_LARGE` | 413 | Vượt giới hạn dòng |  |
| `FRG_FORBIDDEN_SCOPE` | 403 | Trong scope nhưng thiếu quyền hành động/trường (ví dụ projection Accountant); performance ngoài scope tổ chức/venue trả 404 `FRG_PERFORMANCE_NOT_FOUND` |  |
| `FRG_INVALID_QUERY` | 400 | Tham số truy vấn sai (enum `zoneType`, `metric`, `status`, `minSeverity` ngoài [0,1]) |  |
| `FRG_OPTIONS_INVALID` | 422 | Danh sách phương án/tham số phương án thay thế không hợp lệ (số phương án ngoài 2–10, khác số ghế, `maxAlternatives` ngoài 1–10) |  |
| `FRG_PERFORMANCE_NOT_ANALYZABLE` | 409 | Trạng thái performance không cho phép |  |
| `FRG_PERFORMANCE_NOT_FOUND` | 404 | Không có performance |  |
| `FRG_POLICY_INVALID` | 422 | Giá trị policy sai |  |
| `FRG_REASON_REQUIRED` | 422 | Thiếu lý do khi DISMISS |  |
| `FRG_RECOMMENDATION_ALREADY_DECIDED` | 409 | Đã quyết định |  |
| `FRG_RECOMMENDATION_EXPIRED` | 409 | Đề xuất hết hạn |  |
| `FRG_SNAPSHOT_NOT_FOUND` | 404 | Chưa có snapshot |  |
| `FRG_SNAPSHOT_NOT_READY` | 409 | Snapshot chưa `COMPLETED` |  |
| `FRG_SNAPSHOT_PURGED` | 410 | Đã xóa nội dung theo retention |  |
| `FRG_SNAPSHOT_THROTTLED` | 429 | < 60 s từ lần on-demand trước |  |
| `FRG_VERSION_CONFLICT` | 409 | `version` cũ (đề xuất hoặc policy đã bị người khác sửa) |  |

### 5.18. MOD-18 REC — Explainable Recommendation (25 mã)

Nguồn: [api-specification](../06-modules/18-explainable-recommendation/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `REC_ADMISSION_REQUIRED` | 403 | *Bắt buộc admission token* |  |
| `REC_COMPARE_INVALID` | 422 | *So sánh không hợp lệ* |  |
| `REC_DISABLED` | 503 | *Đã tắt* |  |
| `REC_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `REC_NOT_FOUND` |  |
| `REC_INVALID_K` | 422 | *K không hợp lệ* |  |
| `REC_INVALID_PROFILE` | 422 | *Hồ sơ không hợp lệ* |  |
| `REC_INVALID_QUANTITY` | 422 | *Số lượng không hợp lệ* |  |
| `REC_INVALID_RANGE` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |
| `REC_INVALID_TIER` | 422 | *Hạng vé không hợp lệ* |  |
| `REC_INVALID_TRANSITION` | 409 | *Chuyển trạng thái không hợp lệ* |  |
| `REC_INVALID_WEIGHTS` | 422 | *Trọng số không hợp lệ* |  |
| `REC_LAST_DEFAULT_PRESET` | 409 | *Cuối cùng mặc định preset* |  |
| `REC_NOT_FOUND` | 404 | *Không tìm thấy* |  |
| `REC_OPTION_STALE` | 409 | *Phương án con đã cũ* |  |
| `REC_PERFORMANCE_NOT_ON_SALE` | 409 | *Suất diễn không đang mở bán* |  |
| `REC_PRESET_NOT_ACTIVE` | 422 | *Preset không đang hiệu lực* |  |
| `REC_PRESET_NOT_EDITABLE` | 409 | *Preset không thể sửa* |  |
| `REC_PRESET_NOT_FOUND` | 404 | *Không tìm thấy preset* |  |
| `REC_PRESET_SELF_ACTIVATION` | 403 | *Preset tự kích hoạt* |  |
| `REC_PROFILE_NOT_FOUND` | 404 | *Không tìm thấy hồ sơ* |  |
| `REC_RATE_LIMITED` | 429 | *Vượt giới hạn tần suất* |  |
| `REC_REASON_REQUIRED` | 422 | *Bắt buộc lý do* |  |
| `REC_RECOMMENDATION_EXPIRED` | 410 | *Gợi ý đã hết hạn* |  |
| `REC_VERSION_CONFLICT` | 409 | *Xung đột phiên bản khi cập nhật (optimistic lock)* |  |
| `REC_WHATIF_INVALID` | 422 | *(module chưa mô tả — suy từ tên mã)* |  |

### 5.19. MOD-19 TWN — Event Digital Twin (47 mã)

Nguồn: [api-specification](../06-modules/19-event-digital-twin/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `TWN_BEHAVIOR_SHARE_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_CAPACITY_CHANGE_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_COMPARE_RUN_COUNT_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_COMPARE_RUN_NOT_COMPLETED` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_COST_MODEL_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_DECISION_ANALYSIS_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `TWN_DECISION_CANDIDATE_COUNT_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_DECISION_WEIGHTS_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_EVENTS_EXPIRED` | 410 | Event log đã xóa theo retention |  |
| `TWN_INCIDENT_OUT_OF_HORIZON` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_INCIDENT_TYPE_FORBIDDEN` | 403 | Loại sự cố không được phép với role |  |
| `TWN_MAP_CHANGE_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_MAP_VERSION_MISMATCH` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_PERMISSION_DENIED` | 403 | Thiếu quyền (ngoài scope trả 404) |  |
| `TWN_POPULATION_CONFIG_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_POPULATION_TOO_LARGE` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_PRICING_CONFIG_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_PROMOTION_ALREADY_PENDING` | 409 | Xung đột khi chuyển cấu hình (mới) |  |
| `TWN_PROMOTION_FIELD_NOT_PROMOTABLE` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_PROMOTION_INVALID_STATE` | 409 | Xung đột khi chuyển cấu hình (mới) |  |
| `TWN_PROMOTION_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `TWN_PROMOTION_NO_CHANGES` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_PROMOTION_RUN_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_PROMOTION_SOURCE_DRIFTED` | 409 | Xung đột khi chuyển cấu hình (mới) |  |
| `TWN_PROMOTION_TARGET_STATE_INVALID` | 409 | Xung đột khi chuyển cấu hình (mới) |  |
| `TWN_QUEUE_CONFIG_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_RECOVERY_PLAN_NOT_DRAFT` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_REFUND_CONFIG_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_REPLICATION_COUNT_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_REPORT_FORMAT_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_REPORT_RUN_NOT_FINISHED` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_RUN_INVALID_STATE` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_RUN_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `TWN_RUN_QUOTA_EXCEEDED` | 429 | Vượt quota run đồng thời |  |
| `TWN_SCENARIO_ARCHIVED` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_SCENARIO_HAS_ACTIVE_RUN` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_SCENARIO_LOCKED` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_SCENARIO_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `TWN_SCENARIO_SOURCE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |  |
| `TWN_SCENARIO_TOO_LARGE` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_SEAT_STRATEGY_INVALID` | 422 | Dữ liệu không hợp lệ (mới) |  |
| `TWN_SEED_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_SNAPSHOT_UNAVAILABLE` | 503 | Không đọc được snapshot nguồn |  |
| `TWN_SPEED_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |
| `TWN_VALIDATION_FAILED` | 400 | Lỗi định dạng chung |  |
| `TWN_VERSION_CONFLICT` | 409 | Xung đột trạng thái (vòng 1) |  |
| `TWN_WHATIF_FIELD_NOT_ALLOWED` | 422 | Dữ liệu không hợp lệ (vòng 1) |  |

### 5.20. MOD-20 TTM — Transaction Time Machine (39 mã)

Nguồn: [api-specification](../06-modules/20-transaction-time-machine/api-specification.md).

| Mã | HTTP | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `TTM_AGGREGATE_NOT_FOUND` | 404 | *Không tìm thấy aggregate* |  |
| `TTM_AGGREGATE_NOT_FOUND_AT_TIME` | 404 | *Không tìm thấy aggregate tại thời gian* |  |
| `TTM_APPROVAL_REQUEST_FAILED` | 503 | Không tạo được approval request ở MOD-01 khi submit; compensation giữ `DRAFT` |  |
| `TTM_AUDIT_RECORD_NOT_FOUND` | 404 | Bản ghi audit không tồn tại hoặc ngoài phạm vi đọc |  |
| `TTM_COMPARISON_TYPE_MISMATCH` | 422 | *So sánh loại không khớp* |  |
| `TTM_COMPENSATION_EXCEEDS_ORIGINAL` | 422 | *Giao dịch bù trừ vượt gốc* |  |
| `TTM_COMPENSATION_INVALID_STATE` | 409 | *Trạng thái giao dịch bù trừ không cho phép thao tác* |  |
| `TTM_COMPENSATION_NOT_FOUND` | 404 | *Không tìm thấy giao dịch bù trừ* |  |
| `TTM_COMPENSATION_TYPE_UNSUPPORTED` | 422 | *Giao dịch bù trừ loại không được hỗ trợ* |  |
| `TTM_CONSISTENCY_CHECK_NOT_FOUND` | 404 | Check không tồn tại/ngoài scope |  |
| `TTM_CONSISTENCY_SCOPE_TOO_LARGE` | 422 | Đối chiếu ngoài phạm vi BR-TTM-023 |  |
| `TTM_EVIDENCE_REQUIRED` | 422 | *Bắt buộc bằng chứng* |  |
| `TTM_EXPORT_RANGE_TOO_LARGE` | 422 | *Xuất dữ liệu khoảng vượt kích thước cho phép* |  |
| `TTM_FLOW_TEMPLATE_NOT_FOUND` | 422 | Không nhận diện được mẫu luồng |  |
| `TTM_FORBIDDEN_SCOPE` | 403 | Đối tượng **trong scope** nhưng role thiếu quyền hành động/trường (MT-11); ngoài scope trả 404 `TTM_*_NOT_FOUND` |  |
| `TTM_IMPACT_RANGE_TOO_LARGE` | 422 | Khoảng phân tích > 7 ngày |  |
| `TTM_INVALID_QUERY` | 400 | *Truy vấn không hợp lệ* |  |
| `TTM_INVESTIGATION_INCOMPLETE` | 422 | Kết luận thiếu RCA hoặc kết quả bước lỗi |  |
| `TTM_INVESTIGATION_INVALID_STATE` | 409 | Thao tác không hợp lệ với trạng thái hồ sơ |  |
| `TTM_INVESTIGATION_NOT_FOUND` | 404 | Hồ sơ không tồn tại/ngoài scope |  |
| `TTM_INVESTIGATION_OPEN_COMPENSATIONS` | 409 | Đóng hồ sơ khi còn compensation chưa kết thúc |  |
| `TTM_PII_REVEAL_REASON_REQUIRED` | 422 | *Bắt buộc PII mở che lý do* |  |
| `TTM_PRECONDITION_FAILED` | 409 | *Điều kiện tiên quyết (If-Match) thất bại* |  |
| `TTM_PROJECTOR_NOT_AVAILABLE` | 422 | *Projector không còn khả dụng* |  |
| `TTM_RECONSTRUCTION_TOO_LARGE` | 422 | *Dựng lại trạng thái vượt kích thước cho phép* |  |
| `TTM_REPLAY_CONCURRENCY_LIMIT` | 409 | *Phiên replay đồng thời giới hạn* |  |
| `TTM_REPLAY_INVALID_STATE` | 409 | *Trạng thái phiên replay không cho phép thao tác* |  |
| `TTM_REPLAY_NOT_FOUND` | 404 | *Không tìm thấy phiên replay* |  |
| `TTM_REPLAY_RANGE_TOO_LARGE` | 422 | *Phiên replay khoảng vượt kích thước cho phép* |  |
| `TTM_RESIMULATION_UNSAFE_PORT` | 422 | Port ra ngoài chưa là stub (BR-TTM-024) |  |
| `TTM_RETRY_LIMIT` | 409 | *Thử lại giới hạn* |  |
| `TTM_SEARCH_TOO_BROAD` | 400 | *Tìm kiếm quá rộng* |  |
| `TTM_SNAPSHOT_NOT_FOUND` | 404 | *Không tìm thấy snapshot* |  |
| `TTM_SOD_VIOLATION` | 403 | *Vi phạm tách biệt nhiệm vụ (SoD)* |  |
| `TTM_TRACE_BACKEND_UNAVAILABLE` | 503 | *Trace backend không khả dụng* |  |
| `TTM_TRACE_NOT_FOUND` | 404 | *Không tìm thấy trace* |  |
| `TTM_UNKNOWN_EVENT_VERSION` | 422 | *Unknown sự kiện phiên bản* |  |
| `TTM_VERSION_CONFLICT` | 409 | `If-Match` lệch khi cập nhật findings phiên replay (optimistic lock) |  |
| `TTM_WHAT_IF_INVALID` | 422 | *What if không hợp lệ* |  |

## 6. Quy tắc thêm mã mới

1. Kiểm tra §3 và §4 — nếu trùng nghĩa với `GEN_*` (idempotency, validation định dạng, not found, rate limit chung), với quy ước `<CODE>_VERSION_CONFLICT` 409 hoặc với lỗi của engine phê duyệt MOD-01 (`ACC_APPROVAL_*`) thì dùng lại; không dùng 412.
2. Đặt tên `<CODE>_<NOUN>_<PROBLEM>` (ví dụ `BKG_SEAT_UNAVAILABLE`), HTTP theo bảng [api-conventions §5](api-conventions.md#5-định-dạng-lỗi-rfc-9457); **mỗi mã đúng một HTTP status**.
3. Ghi vào bảng lỗi của `api-specification.md` module sở hữu kèm mô tả, rồi chạy lại script tổng hợp để cập nhật tài liệu này. Không chỉ nhắc mã trong business-rules/validations mà thiếu ở api-specification (§4.10).
4. Không đổi HTTP status hoặc tên mã đã công bố khi chưa tăng version API ([api-conventions §3](api-conventions.md#3-versioning)); mã bỏ đi đánh dấu `Deprecated (ADR-014)`, không xóa, không tái sử dụng tên.

## 7. Liên kết

[api-conventions](api-conventions.md) · [api-overview](api-overview.md) · [authentication](authentication.md) · [authorization](authorization.md) · [error-handling](../13-engineering/error-handling.md) · [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)

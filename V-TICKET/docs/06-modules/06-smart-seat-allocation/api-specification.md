# API Specification — MOD-06 SSA

> Quy ước: [api-conventions.md](../../10-api/api-conventions.md) — base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` + `code`, cursor pagination. Xác thực: JWT access token (ADR-011).
> **Mọi API: ⬜ Planned** — chưa cài đặt.
> SSA không có API tạo/giữ/nhả ghế. Giữ ghế từ phương án dùng API hold của [MOD-04](../04-booking-engine/api-specification.md) với `allocationRequestId` + `optionId`.

## 1. Danh sách

| API | Method | Endpoint | Permission | Feature | Trạng thái |
|---|---|---|---|---|---|
| API-SSA-001 | POST | `/api/v1/performances/{performanceId}/seat-suggestions` | PERM-SSA-001 | FEAT-SSA-001..009, 014, 015, 016 | ⬜ Planned |
| API-SSA-002 | POST | `/api/v1/performances/{performanceId}/seat-evaluations` | PERM-SSA-002 | FEAT-SSA-007, 010 | ⬜ Planned |
| API-SSA-003 | GET | `/api/v1/seat-suggestions/{requestId}` | PERM-SSA-003 | FEAT-SSA-009 | ⬜ Planned |
| API-SSA-004 | GET | `/api/v1/seat-suggestions/{requestId}/comparison` | PERM-SSA-003 | FEAT-SSA-010 | ⬜ Planned |
| API-SSA-005 | GET | `/api/v1/events/{eventId}/allocation-policy` | PERM-SSA-004 | FEAT-SSA-011 | ⬜ Planned |
| API-SSA-006 | PUT | `/api/v1/events/{eventId}/allocation-policy` · biến thể `/api/v1/platform/allocation-policy` | PERM-SSA-005 · PERM-SSA-007 | FEAT-SSA-008, 011 | ⬜ Planned |
| API-SSA-007 | PATCH | `/api/v1/performances/{performanceId}/allocation-status` | PERM-SSA-008 | FEAT-SSA-012 | ⬜ Planned |
| API-SSA-008 | GET | `/api/v1/performances/{performanceId}/allocation-requests` | PERM-SSA-009 | FEAT-SSA-013 | ⬜ Planned |
| API-SSA-009 | GET | `/api/v1/performances/{performanceId}/allocation-metrics` | PERM-SSA-010 | FEAT-SSA-013 | ⬜ Planned |
| API-SSA-010 | GET | `/api/v1/allocation/selection-modes` (endpoint cũ `/allocation/preference-profiles`: Deprecated (ADR-014)) | PERM-SSA-001 | FEAT-SSA-015 | ⬜ Planned |
| API-SSA-011 | POST | `/api/v1/events/{eventId}/allocation-policy/preview` | PERM-SSA-006 | FEAT-SSA-011 | ⬜ Planned |
| API-SSA-012 | POST | `/api/v1/seat-suggestions/{requestId}/alternatives` | PERM-SSA-001 + PERM-SSA-003 | FEAT-SSA-017 | ⬜ Planned |
| API-SSA-013 | POST | `/api/v1/seat-suggestions/{requestId}/options/{optionId}/availability-check` | PERM-SSA-003 | FEAT-SSA-018 | ⬜ Planned |

## 2. Chi tiết

### API-SSA-001 — Tạo gợi ý ghế cho nhóm

| Trường | Nội dung |
|---|---|
| Auth | Bearer JWT; header `X-Admission-Token` khi performance có phòng chờ (BR-SSA-016) |
| Path params | `performanceId` (uuid) |
| Body | `quantity` (int, bắt buộc), `budgetVnd` (int, tùy chọn), `perTicketBudgetVnd` (int, tùy chọn), `tierIds` (uuid[], tùy chọn), `sectionIds` (uuid[], tùy chọn), `maxStageDistanceM` (number, tùy chọn), `selectionMode` (enum 8 giá trị, mặc định `BALANCED`), `preferCenter`, `preferAisle` (bool, mặc định false), `preferTogether` (bool, mặc định true), `accessibilityCount` (int, mặc định 0), `accessibilityType` (`WHEELCHAIR`/`EASY_ACCESS`, mặc định `WHEELCHAIR`), `allowSplit` (bool, mặc định false), `maxOptions` (int 1–5, tùy chọn), `retryOfRequestId` (uuid, tùy chọn). `preferenceProfile`: Deprecated (ADR-014) → `selectionMode` (trường lạ → 422 `SSA_INVALID_REQUEST`) |
| Response 200 | `requestId`, `status` (`SUGGESTED`/`PARTIAL`/`NO_RESULT`), `partial`, `selectionMode`, `rankingRule`, `modeConstraints[]`, `options[]{optionId, label, rank, seats[], totalPriceVnd, avgPricePerTicketVnd, budgetRemainingVnd, score, displayScore, scoreBreakdown, orphanDelta, fragmentationSource, isSplit, splitShape, reasonCodes[]}`, `relaxationHints` (thêm `minPerTicketBudgetVnd`, `alternativeSectionIds`, `minStageDistanceM`), `appliedWeights`, `degradedCriteria[]`, `ignoredTierIds[]`, `ignoredSectionIds[]`, `ignoredFilters[]`, `activeHoldWarning`, `snapshotAt`, `expiresAt`, `comparable` |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Business rules | BR-SSA-001..008, 011..018, 021, 023..032, 035 |
| Idempotency | Không bắt buộc `Idempotency-Key` (không đổi tồn kho); gửi lại tạo request mới |
| Transaction | T1 ([data-model §6](data-model.md#6-transaction-boundaries)) |
| Rate limit | BR-SSA-017 (header `RateLimit-Remaining`, `Retry-After`) |

Ví dụ request:

```json
{
  "quantity": 4,
  "budgetVnd": 6000000,
  "tierIds": ["0193f1d2-7a10-7c3e-9a51-2b6f0c1e4d01"],
  "sectionIds": ["0193f1d2-7a10-7c3e-9a51-2b6f0c1e4d0b"],
  "selectionMode": "BEST_VIEW",
  "preferAisle": false,
  "preferTogether": true,
  "accessibilityCount": 0,
  "allowSplit": false
}
```

Ví dụ response:

```json
{
  "requestId": "0193f1d3-0001-7000-8000-000000000001",
  "status": "SUGGESTED",
  "partial": false,
  "snapshotAt": "2026-12-20T12:00:00.120Z",
  "expiresAt": "2026-12-20T12:00:30.120Z",
  "selectionMode": "BEST_VIEW",
  "rankingRule": "SCORE",
  "modeConstraints": ["EXCLUDE_VIEW_RESTRICTED"],
  "appliedWeights": { "distance": 0.20, "viewingAngle": 0.45, "adjacency": 0.15, "price": 0.05, "fragmentation": 0.10, "accessibility": 0.05 },
  "degradedCriteria": [],
  "options": [
    {
      "optionId": "0193f1d3-0002-7000-8000-000000000001",
      "label": "A",
      "rank": 1,
      "seats": [
        { "seatId": "…", "section": "B", "row": "F", "number": "11" },
        { "seatId": "…", "section": "B", "row": "F", "number": "12" },
        { "seatId": "…", "section": "B", "row": "F", "number": "13" },
        { "seatId": "…", "section": "B", "row": "F", "number": "14" }
      ],
      "totalPriceVnd": 5600000,
      "avgPricePerTicketVnd": 1400000,
      "budgetRemainingVnd": 400000,
      "score": 0.8758,
      "displayScore": 88,
      "scoreBreakdown": { "distance": 0.78, "viewingAngle": 0.97, "adjacency": 1.0, "price": 0.0667, "fragmentation": 1.0, "accessibility": 0.6 },
      "orphanDelta": 0,
      "fragmentationSource": "FRG",
      "isSplit": false,
      "splitShape": "NONE",
      "reasonCodes": ["WITHIN_BUDGET", "CENTER_VIEW", "ALL_TOGETHER", "NO_ORPHAN_CREATED"]
    }
  ],
  "relaxationHints": null,
  "activeHoldWarning": null,
  "comparable": true
}
```

(Số liệu trong ví dụ là minh họa định dạng, không phải kết quả đo.)

| HTTP | `code` | Khi nào |
|---|---|---|
| 401 | (chung — [error-codes.md](../../10-api/error-codes.md)) | Thiếu/hết hạn token |
| 403 | `SSA_ADMISSION_REQUIRED` | Thiếu/hết hạn admission token |
| 404 | `SSA_PERFORMANCE_NOT_FOUND` | Performance không tồn tại/không công khai |
| 409 | `SSA_PERFORMANCE_NOT_ON_SALE` | Không `ON_SALE` hoặc không thuộc sales phase |
| 422 | `SSA_INVALID_QUANTITY`, `SSA_INVALID_BUDGET`, `SSA_INVALID_MODE`, `SSA_MODE_CONSTRAINT_VIOLATION`, `SSA_INVALID_TIER`, `SSA_INVALID_SECTION`, `SSA_INVALID_DISTANCE`, `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY`, `SSA_INVALID_REQUEST` | Input sai |
| 429 | `SSA_RATE_LIMITED` | Vượt rate limit |
| 503 | `SSA_SUGGESTION_SUSPENDED`, `SSA_SNAPSHOT_UNAVAILABLE` | Tạm dừng / không nạp được snapshot |

### API-SSA-002 — Chấm điểm lựa chọn thủ công

| Trường | Nội dung |
|---|---|
| Auth | Bearer JWT (+ admission token như API-SSA-001) |
| Body | `seatIds` (uuid[] 1..`order.max_tickets`, không trùng), `selectionMode` (tùy chọn, mặc định `BALANCED`), `budgetVnd` (tùy chọn) |
| Response 200 | `evaluationId` (= requestId, status `EVALUATED`), `score`, `scoreBreakdown`, `isContiguous`, `isSplit`, `orphanDelta`, `totalPriceVnd`, `availability[]{seatId, available}` |
| Business rules | BR-SSA-008, 015, 016, 017 |
| Idempotency | Không cần |
| Lỗi | 422 `SSA_INVALID_SEAT_SELECTION` (ghế không thuộc performance, trùng, vượt số lượng); các lỗi guard như API-SSA-001 |

### API-SSA-003 — Đọc request gợi ý

| Trường | Nội dung |
|---|---|
| Response 200 | Như response API-SSA-001 + `status` hiện tại (`HELD`/`STALE`/`ABANDONED` …) |
| Lỗi | 404 `SSA_REQUEST_NOT_FOUND` (không tồn tại, của người khác, hoặc kết quả đã quá retention) |

### API-SSA-004 — So sánh phương án

| Trường | Nội dung |
|---|---|
| Query | `optionIds` (2–3 uuid, phân tách bởi dấu phẩy), `evaluationId` (tùy chọn — tối đa tổng 3 cột) |
| Response 200 | `columns[]{optionId, label, seatsLabel, totalPriceVnd, avgPricePerTicketVnd, budgetRemainingVnd, score, displayScore, scoreBreakdown, distanceMeters, orphanDelta, isSplit, splitShape, reasonCodes[], currentlyAvailable, unavailableSeatIds[]}`, `deltas[]` (so với cột điểm cao nhất), `budgetVnd`, `stale`, `checkedAt` |
| Business rules | BR-SSA-010, BR-SSA-018, BR-SSA-035 |
| Ghi chú | `currentlyAvailable` kiểm tra trên snapshot mới (≤ 1 giây), vẫn có thể thay đổi trước khi hold; bước kiểm tra đọc DB trực tiếp ngay trước khi giữ là API-SSA-013 |

Ví dụ rút gọn theo đặc tả v2 mục 6.4 (4 vé, ngân sách 5.000.000đ; điểm là **minh họa** của đặc tả, không phải số đo):

```json
{
  "budgetVnd": 5000000,
  "columns": [
    { "label": "A", "seatsLabel": "A12–A15", "totalPriceVnd": 4800000, "avgPricePerTicketVnd": 1200000, "budgetRemainingVnd": 200000, "displayScore": 95, "currentlyAvailable": true },
    { "label": "B", "seatsLabel": "B20–B23", "totalPriceVnd": 4400000, "avgPricePerTicketVnd": 1100000, "budgetRemainingVnd": 600000, "displayScore": 91, "currentlyAvailable": true },
    { "label": "C", "seatsLabel": "C08–C11", "totalPriceVnd": 3600000, "avgPricePerTicketVnd": 900000, "budgetRemainingVnd": 1400000, "displayScore": 84, "currentlyAvailable": true }
  ],
  "stale": false
}
```
| Lỗi | 404 `SSA_REQUEST_NOT_FOUND`; 422 `SSA_COMPARE_INVALID_OPTIONS` |

### API-SSA-005 — Đọc chính sách phân bổ

| Trường | Nội dung |
|---|---|
| Response 200 | `eventId`, `inherited` (bool), `weights` (của `BALANCED`), `orphanPolicy`, `orphanAvoidTolerance`, `maxOptions`, `enabledModes`, `focalPoint`, `diversifyEpsilon`, `version`, `updatedAt`, `updatedBy`; header `ETag: "<version>"` |
| Lỗi | 404 `SSA_EVENT_NOT_FOUND` (kể cả sự kiện ngoài phạm vi — không lộ tồn tại) |

### API-SSA-006 — Cập nhật chính sách phân bổ

| Trường | Nội dung |
|---|---|
| Header | `If-Match: "<version>"` bắt buộc (nếu đang kế thừa: `If-Match: "0"`) |
| Body | `weights` (6 khóa — trọng số chế độ `BALANCED`), `orphanPolicy`, `orphanAvoidTolerance`, `maxOptions`, `enabledModes[]` (phải chứa `BEST_AVAILABLE`, `BALANCED`; `enabledProfiles`: Deprecated (ADR-014)), `focalPoint` (nullable), `diversifyEpsilon`, `reason` (bắt buộc khi có performance `ON_SALE`; luôn bắt buộc ở biến thể `/platform`) |
| Response 200 | Policy mới, `version` mới |
| Business rules | BR-SSA-009, 011, 012, 019, 030 |
| Idempotency | Bảo đảm bằng `If-Match` (lặp lại cùng version → 409 `SSA_VERSION_CONFLICT`) |
| Transaction | T4 (UPDATE + audit + outbox) |
| Event | `allocation.policy.updated` |
| Lỗi | 403; 409 `SSA_VERSION_CONFLICT`; 422 `SSA_POLICY_INVALID_WEIGHTS`, `SSA_POLICY_REASON_REQUIRED`, `SSA_INVALID_REQUEST` (trường lạ, ví dụ cố tắt ràng buộc cứng); 409 `SSA_EVENT_CLOSED` (sự kiện `COMPLETED`/`ARCHIVED`/`CANCELLED`/`REFUND_PROCESSING`) |

### API-SSA-007 — Tạm dừng / mở lại gợi ý

| Trường | Nội dung |
|---|---|
| Body | `enabled` (bool), `reason` (10–500 ký tự), `autoResumeAt` (tùy chọn, chỉ khi `enabled=false`, ≤ now + 24h) |
| Response 200 | `performanceId`, `enabled`, `suspension{id, reason, suspendedBy, suspendedAt, autoResumeAt}` |
| Transaction | T5 |
| Event | `allocation.suggestion.suspended` / `allocation.suggestion.resumed` |
| Lỗi | 409 `SSA_ALREADY_SUSPENDED`, `SSA_NOT_SUSPENDED`; 422 `SSA_INVALID_REQUEST` |

### API-SSA-008 — Log yêu cầu phân bổ

| Trường | Nội dung |
|---|---|
| Query | `from`, `to` (≤ 31 ngày), `status`, `source` (mặc định `SSA_SUGGEST`), `cursor`, `limit` (1–200, mặc định 50), `supportCaseId` (bắt buộc với Admin/Super Admin) |
| Response 200 | `items[]{requestId, user (masked/pseudonym), quantity, budgetVnd, perTicketBudgetVnd, selectionMode, status, partial, durationMs, topScore, selectedRank, rechecked, alternativeOfRequestId, createdAt}`, `nextCursor` |
| Business rules | BR-SSA-020 |
| Lỗi | 403; 422 `SSA_INVALID_RANGE` |

### API-SSA-009 — Chỉ số phân bổ

| Trường | Nội dung |
|---|---|
| Query | `from`, `to`, `granularity` (`5m`/`1h`/`1d`) |
| Response 200 | `requests`, `acceptanceRate` (request đã được giữ / request ban đầu trả SUGGESTED hoặc PARTIAL có phương án, đếm ID riêng), `staleRate`, `noResultRate`, `partialRate`, `latencyMs{p50,p95,p99}`, `selectedRankDistribution`, `avgOrphanDelta`, `modeDistribution` (theo `selectionMode`), `recheckFailRate` (SOME_UNAVAILABLE / số lần kiểm tra), `alternativeUsageRate` (request có `alternative_of_request_id` / request gốc), `frgFallbackRate`, `suspension` (trạng thái hiện tại), `series[]` |
| Ghi chú | Tính từ `allocation_requests` (không gồm `SSA_PREVIEW`); chưa có số đo thật |
| Lỗi | 403; 422 `SSA_INVALID_RANGE` |

### API-SSA-010 — Danh sách hồ sơ sở thích

| Trường | Nội dung |
|---|---|
| Query | `eventId` (tùy chọn — lọc theo `enabledModes` của sự kiện) |
| Response 200 | `modes[]{code, label, description, weights, rankingRule, constraints[]}` — 8 chế độ theo [algorithms.md §3.3](algorithms.md#33-chế-độ-lựa-chọn-selection-mode); `weights` của `BALANCED` = policy sự kiện |
| Cache | `Cache-Control: max-age=300` |

### API-SSA-011 — Xem trước chính sách

| Trường | Nội dung |
|---|---|
| Body | `performanceId`, `draftPolicy` (cùng schema body API-SSA-006, không cần `reason`), `quantities` (mảng con của 1..6, mặc định [2, 4]) |
| Response 200 | `results[]{quantity, current: options[], draft: options[]}` — so sánh policy hiện hành và nháp trên cùng snapshot |
| Business rules | BR-SSA-009, 019; không áp dụng BR-SSA-015 (chạy được khi `SCHEDULED`) |
| Side effect | INSERT log source `SSA_PREVIEW`; không hold, không tính vào chỉ số |
| Lỗi | 403; 422 `SSA_POLICY_INVALID_WEIGHTS`; 409 `SSA_INVENTORY_NOT_READY` (performance chưa có `performance_seats`) |

### API-SSA-012 — Phương án thay thế

| Trường | Nội dung |
|---|---|
| Auth | Bearer JWT (+ admission token như API-SSA-001) |
| Path params | `requestId` (uuid — request gốc của chính khách) |
| Body | `kinds[]` (tùy chọn, ⊆ {`NEXT_BEST`, `CHEAPER`, `CLOSER`, `OTHER_SECTION`}, mặc định cả 4), `maxOptions` (tùy chọn, 1–5) |
| Response 200 | Như API-SSA-001 (request mới, `alternativeOfRequestId`, `depth`) + `options[].alternativeKind` |
| Business rules | BR-SSA-033, BR-SSA-015..017, BR-SSA-021 |
| Idempotency | Không cần (không đổi tồn kho); mỗi lần gọi tạo request mới, tính vào rate limit |
| Transaction | T1 |
| Lỗi | 404 `SSA_REQUEST_NOT_FOUND`; 409 `SSA_ALTERNATIVE_LIMIT_REACHED`; 422 `SSA_INVALID_REQUEST` (kind lạ); guard như API-SSA-001 (403 `SSA_ADMISSION_REQUIRED`, 409 `SSA_PERFORMANCE_NOT_ON_SALE`, 429 `SSA_RATE_LIMITED`, 503 `SSA_SUGGESTION_SUSPENDED`) |

### API-SSA-013 — Kiểm tra lại tình trạng ghế trước khi giữ

| Trường | Nội dung |
|---|---|
| Auth | Bearer JWT (+ admission token như API-SSA-001) |
| Path params | `requestId`, `optionId` (uuid; `optionId` = `allocation_results.id`) |
| Body | Không |
| Response 200 | `result` (`ALL_AVAILABLE` / `SOME_UNAVAILABLE`), `unavailableSeatIds[]` (không kèm trạng thái), `checkedAt`, `replacement` (một phương án `alternativeKind=REPLACEMENT` hoặc null), `replacementRequestId` |
| Business rules | BR-SSA-034, BR-SSA-033, BR-SSA-010, BR-SSA-015, BR-SSA-016 |
| Idempotency | Không cần (chỉ đọc tồn kho); gọi lại an toàn. Không thay thế `Idempotency-Key` của hold MOD-04 |
| Transaction | Đọc `performance_seats` trực tiếp (READ COMMITTED, không `FOR UPDATE`); nếu `SOME_UNAVAILABLE`: UPDATE request cũ `STALE` + T1 cho request thay thế |
| Rate limit | `allocation.recheck_rate_limit_per_minute` (20/user/performance) |
| Lỗi | 404 `SSA_REQUEST_NOT_FOUND`, `SSA_OPTION_NOT_FOUND`; 409 `SSA_PERFORMANCE_NOT_ON_SALE`; 403 `SSA_ADMISSION_REQUIRED`; 429 `SSA_RATE_LIMITED`; 503 `SSA_SNAPSHOT_UNAVAILABLE` |
| Ghi chú | Kết quả `ALL_AVAILABLE` không bảo đảm hold thành công; MOD-04 kiểm tra nguyên tử (INV-001). Không bị chặn bởi suspension (BR-SSA-021) nhưng khi đó `replacement=null` |

## 3. Service interface nội bộ (thư viện — không phải REST)

| Hàm | Input | Output | Dùng bởi |
|---|---|---|---|
| `findCandidateBlocks(snapshot, groupRequest, policy, topM, options?)` | Snapshot ghế, `{quantity, budgetVnd, perTicketBudgetVnd, tierIds, sectionIds, maxStageDistanceM, accessibilityCount, accessibilityType, allowSplit, preferTogether, selectionMode, preferenceWeights}`, policy, M, `options{splitShapes (mặc định [TWO_ROWS]), excludedSeatIds, epsilon}` | Top-M khối khả thi đã chấm điểm (tất định, ε = 0 mặc định) | SSA, MOD-15, MOD-12, MOD-19 |
| `scoreBlock(block, ctx, weights)` | Khối ghế, ngữ cảnh (snapshot, B, a, giá hạng), trọng số | `{score, breakdown, orphanDelta, isSplit}` | SSA, MOD-15, MOD-18, MOD-12 |
| `countOrphans(snapshot, block?)` | Snapshot, khối tùy chọn | Số ghế lẻ toàn snapshot, hoặc delta khi lấy khối | SSA, MOD-15. Deprecated (ADR-014) → hàm đếm ghế lẻ của MOD-17 FRG (định nghĩa thuộc FRG theo spec-v2-mapping §2); SSA chuyển tiếp trong giai đoạn chuyển đổi |
| `checkOptionAvailability(seatIds)` | Danh sách ghế của phương án | `{allAvailable, unavailableSeatIds}` | SSA (API-SSA-013) — không thuộc thư viện thuần, nằm ở application service vì đọc DB |
| `buildStaticScores(seatMapVersion, focalPoint)` | Hình học | Mảng s_dist, s_angle | SSA (cache) |

Lỗi thư viện: ném `AllocationInputError` (input sai) hoặc trả `{partial: true}` khi hết thời gian — không ném HTTP error.

## 4. WebSocket

SSA **không** phát WebSocket event. SCR-SSA-002/003 lắng nghe `seat.status_changed` (MOD-04, namespace `/ws`) để gắn nhãn "Không còn khả dụng" cho phương án ngay khi ghế rời trạng thái `AVAILABLE` (sang bất kỳ trạng thái nào trong 7 trạng thái còn lại) — không gọi lại API.

## 5. Domain events

| Hướng | Event | Payload chính | Ghi chú |
|---|---|---|---|
| Publish | `allocation.policy.updated` | `eventId` (null = nền tảng), `version`, `changedFields`, `actorId`, `reason` | Module-internal; MOD-18 vô hiệu cache trọng số |
| Publish | `allocation.suggestion.suspended` | `performanceId`, `suspensionId`, `reason`, `actorId`, `autoResumeAt` | Module-internal; thông báo Organizer |
| Publish | `allocation.suggestion.resumed` | `performanceId`, `suspensionId`, `liftSource` | Module-internal |
| Consume | `booking.hold.created` | cần `allocationRequestId`, `optionId` (tùy chọn) | Chuyển request → `HELD` |
| Consume | `venue.seat_map_version.published` | `seatMapVersionId` | Tính trước static score |
| Consume | `catalog.performance.sales_opened` | `performanceId` | Nạp sẵn snapshot vào cache |
| Consume | `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled` | `performanceId` | Xóa cache snapshot (request sau đó bị BR-SSA-015 chặn) |
| Consume | `identity.user.deleted` (MOD-01) | `userId` | Gán `user_id = null` cho `allocation_requests` của người dùng (giữ dòng cho chỉ số tổng hợp) |

SSA không phát event cho từng gợi ý (khối lượng lớn, không có hệ quả nghiệp vụ); dữ liệu phân tích lấy từ `allocation_requests`.

## 6. Bảng mã lỗi module

| `code` | HTTP | Thông điệp (vi) |
|---|---|---|
| `SSA_INVALID_QUANTITY` | 422 | Số vé phải từ 1 đến {maxTickets} |
| `SSA_INVALID_BUDGET` | 422 | Ngân sách phải là số nguyên VND không âm |
| `SSA_INVALID_PREFERENCE` | 422 | Deprecated (ADR-014) → `SSA_INVALID_MODE` |
| `SSA_INVALID_MODE` | 422 | Chế độ chọn ghế không hợp lệ hoặc không được bật cho sự kiện |
| `SSA_MODE_CONSTRAINT_VIOLATION` | 422 | Chế độ {mode} yêu cầu {condition} |
| `SSA_INVALID_SECTION` | 422 | Khu vực không thuộc sơ đồ của suất diễn |
| `SSA_INVALID_DISTANCE` | 422 | Khoảng cách tới sân khấu phải trong (0, 1000] mét |
| `SSA_INVALID_TIER` | 422 | Hạng vé không thuộc suất diễn hoặc chưa mở bán |
| `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY` | 422 | Số ghế hỗ trợ tiếp cận không được vượt số vé |
| `SSA_INVALID_REQUEST` | 422 | Yêu cầu chứa trường không được hỗ trợ |
| `SSA_INVALID_SEAT_SELECTION` | 422 | Lựa chọn ghế không hợp lệ |
| `SSA_COMPARE_INVALID_OPTIONS` | 422 | Chọn 2–3 phương án thuộc cùng một lần gợi ý |
| `SSA_INVALID_RANGE` | 422 | Khoảng thời gian không hợp lệ (tối đa 31 ngày) |
| `SSA_POLICY_INVALID_WEIGHTS` | 422 | Trọng số phải trong [0,1] và tổng bằng 1 |
| `SSA_POLICY_REASON_REQUIRED` | 422 | Cần nhập lý do khi đổi chính sách trong lúc mở bán |
| `SSA_VERSION_CONFLICT` | 409 | Chính sách đã bị người khác thay đổi, vui lòng tải lại |
| `SSA_PERFORMANCE_NOT_FOUND` | 404 | Không tìm thấy suất diễn |
| `SSA_EVENT_NOT_FOUND` | 404 | Không tìm thấy sự kiện |
| `SSA_REQUEST_NOT_FOUND` | 404 | Không tìm thấy lần gợi ý hoặc đã hết hạn lưu |
| `SSA_OPTION_NOT_FOUND` | 404 | Không tìm thấy phương án trong lần gợi ý này |
| `SSA_ALTERNATIVE_LIMIT_REACHED` | 409 | Bạn đã xem đủ số lượt phương án thay thế, vui lòng tìm lại với nhu cầu mới |
| `SSA_PERFORMANCE_NOT_ON_SALE` | 409 | Suất diễn hiện không mở bán |
| `SSA_EVENT_CLOSED` | 409 | Sự kiện đã kết thúc hoặc bị hủy |
| `SSA_INVENTORY_NOT_READY` | 409 | Suất diễn chưa khởi tạo tồn kho ghế |
| `SSA_ALREADY_SUSPENDED` | 409 | Gợi ý đã đang tạm dừng |
| `SSA_NOT_SUSPENDED` | 409 | Gợi ý không ở trạng thái tạm dừng |
| `SSA_ADMISSION_REQUIRED` | 403 | Bạn cần đến lượt trong phòng chờ trước |
| `SSA_RATE_LIMITED` | 429 | Bạn đã yêu cầu quá nhiều lần, thử lại sau {retryAfter} giây |
| `SSA_SUGGESTION_SUSPENDED` | 503 | Gợi ý tạm thời không khả dụng, bạn vẫn có thể chọn ghế trên sơ đồ |
| `SSA_SNAPSHOT_UNAVAILABLE` | 503 | Không tải được trạng thái ghế, vui lòng thử lại |

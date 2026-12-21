# API Specification — MOD-18 REC

> Quy ước: [api-conventions.md](../../10-api/api-conventions.md) — `/api/v1`, camelCase, RFC 9457 + `code`, cursor pagination, JWT Bearer (Guest: cookie phiên ẩn danh). Trạng thái mọi API: **⬜ Planned**.
> REC không có API giữ ghế. `Idempotency-Key` không bắt buộc cho REC (không tạo hold/đơn/thanh toán); API-REC-009 chấp nhận header này để chống ghi log trùng.

## 1. Danh sách

| API | Method | Endpoint | Permission | FEAT |
|---|---|---|---|---|
| API-REC-001 | GET | `/me/recommendation-profile` | PERM-REC-001 | 001 |
| API-REC-002 | PUT | `/me/recommendation-profile` | PERM-REC-002 | 001, 002 |
| API-REC-003 | DELETE | `/me/recommendation-profile` | PERM-REC-003 | 001 |
| API-REC-004 | POST | `/performances/{performanceId}/recommendations` | PERM-REC-004 | 002, 003, 004, 005 |
| API-REC-005 | GET | `/recommendations/{recommendationId}?sinceVersion=` | PERM-REC-004 | 004, 008 |
| API-REC-006 | GET | `/recommendations/{recommendationId}/ranking` | PERM-REC-004 | 003 |
| API-REC-007 | GET | `/recommendations/{recommendationId}/options/{optionId}/explanation` | PERM-REC-005 | 005, 006 |
| API-REC-008 | POST | `/recommendations/{recommendationId}/comparisons` | PERM-REC-006 | 007 |
| API-REC-009 | POST | `/recommendations/{recommendationId}/options/{optionId}/selection` | PERM-REC-004 | 004 |
| API-REC-010 | GET | `/recommendation-presets` | PERM-REC-004 (ACTIVE) / PERM-REC-008, 009 (mọi trạng thái) | 002 |
| API-REC-011 | POST | `/recommendation-presets` | PERM-REC-008 | 002 |
| API-REC-012 | PUT | `/recommendation-presets/{presetId}` | PERM-REC-008 | 002 |
| API-REC-013 | POST | `/recommendation-presets/{presetId}/transitions` | PERM-REC-008 (submit) / PERM-REC-009 (retire; duyệt/từ chối qua engine phê duyệt MOD-01) | 002 |
| API-REC-014 | GET | `/analytics/recommendations/summary` | PERM-REC-010 | 005 |
| API-REC-015 | POST | `/analytics/recommendations/offline-evaluations` | PERM-REC-011 | 005 |
| API-REC-016 | GET | `/analytics/recommendations/offline-evaluations/{evaluationId}` | PERM-REC-011 | 005 |
| API-REC-017 | PUT | `/performances/{performanceId}/recommendation-settings` | PERM-REC-012 | 004 |
| API-REC-018 | GET | `/me/recommendation-logs` | PERM-REC-007 | 006 |
| API-REC-019 | POST | `/recommendations/{recommendationId}/rescoring` | PERM-REC-004 | 002, 010 |
| API-REC-020 | POST | `/recommendations/{recommendationId}/what-if` | PERM-REC-013 | 011 |
| API-REC-021 | GET | `/analytics/recommendations/explanation-logs` | PERM-REC-014 | 005 |

## 2. Chi tiết

### API-REC-001/002/003 — Hồ sơ sở thích
- GET 200: `{ version, defaultQuantity, budgetMaxPerSeatVnd, allowSplitRows, accessibilityNeeds?, preferredPresetId, weights }`; 404 `REC_PROFILE_NOT_FOUND` khi chưa có.
- PUT body như trên + `version` (bỏ khi tạo mới) + `accessibilityConsent: boolean`. 200 trả hồ sơ mới. Lỗi: 422 `REC_INVALID_PROFILE` / `REC_INVALID_WEIGHTS`; 409 `REC_VERSION_CONFLICT`; 422 `REC_PRESET_NOT_ACTIVE`.
- DELETE 204; log của user được ẩn danh hóa bởi job (BR-REC-014).

### API-REC-004 — Tạo gợi ý (Top-K + phiên)
| Mục | Nội dung |
|---|---|
| Header | `X-Admission-Token` khi phòng chờ bật |
| Body | `{ "quantity": 4, "k": 5, "tierIds": ["…"], "budgetMaxPerSeatVnd": 1500000, "budgetTotalVnd": 5000000, "allowSplitRows": false, "accessibilityNeeds": ["WHEELCHAIR"], "presetId": "…", "weights": { "distance": 0.3, "viewingAngle": 0.2, "adjacency": 0.2, "price": 0.2, "fragmentation": 0.05, "accessibility": 0.05 } }` — `weights` ưu tiên hơn `presetId`; Guest không được gửi `weights` |
| Response 201 | `{ recommendationId, expiresAt, resultVersion: 1, scoringVersion, presetId, presetVersion, weightsApplied, degraded, fragmentationSource, options: [ { optionId, rank, seatIds, seatLabels: ["B-12","B-13",…], sectionId, rowLabel, totalPriceVnd, priceAsOf, score: 0.8213, points: 82, breakdown: [ { criterion: "distance", weight: 0.3, value: 0.91, contribution: 0.273, points: 27 } … ], metrics: { distanceMeters: 18, viewAngleDeg: 8, obstructedSeatCount: 0, orphanDelta: 0, isSplit: false }, budgetFit: { basis: "TOTAL", budgetVnd: 5000000, totalPriceVnd: 4600000, differenceVnd: 400000 }, explanationSummary: ["Ngồi liền nhau đủ 4 người", "Thấp hơn ngân sách 400.000đ", "Cách sân khấu 18m"], origin: "TOP_K" } ], relaxHints: [], noResult: null }` — `metrics` do MOD-06 SSA trả cùng `scoringVersion` (BR-REC-025); `origin` ∈ `TOP_K`, `WHAT_IF` |
| `fragmentationSource` | `FRG` khi đối chiếu thành công, `LOCAL` khi SSA dùng hàm thuần cục bộ, null nếu không có phương án. Cùng `resultVersion` giữ cùng nguồn và `metrics.orphanDelta` khi đọc API-REC-005/007. `LOCAL` tự nó không bật `degraded`. |
| `relaxHints` | Khi 0 phương án: `ALLOW_SPLIT_ROWS`, `INCREASE_BUDGET`, `OTHER_TIER`, `REDUCE_QUANTITY` |
| `noResult` (FEAT-REC-009) | Khi 0 phương án: `{ reasons: [ { code: "NO_CONTIGUOUS_BLOCK", message: "Hạng VIP chỉ còn tối đa 3 ghế liền nhau", facts: { tierId, largestBlockSize: 3 } } ], whatIfSuggestions: ["SPLIT_TWO_GROUPS", "OTHER_PERFORMANCE"] }`; `code` ∈ `NO_AVAILABLE_SEATS`, `TIER_UNAVAILABLE`, `NO_CONTIGUOUS_BLOCK`, `ACCESSIBILITY_UNAVAILABLE`, `OVER_BUDGET` (`facts.cheapestValidTotalVnd`, `facts.overBudgetVnd`) — BR-REC-028 |
| Lỗi | 409 `REC_PERFORMANCE_NOT_ON_SALE`; 403 `REC_ADMISSION_REQUIRED`; 422 `REC_INVALID_QUANTITY`, `REC_INVALID_WEIGHTS`, `REC_INVALID_K`, `REC_INVALID_TIER`; 503 `REC_DISABLED`; 429 `REC_RATE_LIMITED` |
| BR | BR-REC-002–012, 018, 019, 021, 025, 026, 028 |
| Transaction | Không ghi dữ liệu nghiệp vụ; INSERT log `COMPUTED` |

### API-REC-005 — Trạng thái phiên hiện tại
200: như 201 của API-REC-004 với `resultVersion` hiện tại và `status` (`ACTIVE`/`DEGRADED`/`SELECTED`/`EXPIRED`/`CLOSED`). `sinceVersion` = version client đang có → nếu bằng, trả 304. Lỗi 404 `REC_NOT_FOUND` (cũng dùng khi không phải chủ phiên, tránh lộ tồn tại); 410 `REC_RECOMMENDATION_EXPIRED`.

### API-REC-006 — Toàn bộ xếp hạng
Query `cursor`, `limit` (≤ 100). 200: `{ items:[option…], nextCursor, totalCandidates }`. Thứ tự tất định (BR-REC-010).

### API-REC-007 — Giải thích
200:
```json
{
  "optionId": "…",
  "fragmentationSource": "LOCAL",
  "seatLabels": ["B-12", "B-13", "B-14", "B-15"],
  "points": 94,
  "summary": "Ghế B12 – B15 phù hợp 94/100 với ưu tiên của bạn.",
  "strengths": ["Ngồi liền nhau đủ 4 người (+25 điểm)", "Gần sân khấu (+28 điểm)"],
  "tradeOffs": ["Tiêu chí giá đóng góp +12 điểm — chưa phải phương án rẻ nhất"],
  "criteriaExplanations": [
    { "criterion": "adjacency", "points": 25, "metric": { "isSplit": false, "quantity": 4 }, "text": "Ngồi liền nhau đủ 4 người." },
    { "criterion": "price", "points": 12, "metric": { "totalPriceVnd": 4600000 }, "text": "Tổng giá 4.600.000đ." },
    { "criterion": "distance", "points": 28, "metric": { "distanceMeters": 18 }, "text": "Khoảng cách tới sân khấu 18m." },
    { "criterion": "viewingAngle", "points": 19, "metric": { "viewAngleDeg": 8, "obstructedSeatCount": 0 }, "text": "Góc nhìn lệch 8°." },
    { "criterion": "fragmentation", "points": 10, "metric": { "orphanDelta": 0 }, "text": "Không tạo thêm ghế đơn lẻ." },
    { "criterion": "accessibility", "points": 0, "metric": null, "text": "Bạn không yêu cầu hỗ trợ tiếp cận." }
  ],
  "budgetFit": { "basis": "TOTAL", "budgetVnd": 5000000, "totalPriceVnd": 4600000, "differenceVnd": 400000, "text": "Thấp hơn ngân sách 400.000đ." },
  "alternativeNote": { "seatLabels": ["A-12", "A-15"], "text": "Phương án A12 – A15 gần sân khấu hơn 5m nhưng có giá cao hơn 600.000đ (vượt ngân sách 200.000đ).", "deltaDistanceMeters": -5, "deltaPriceVnd": 600000, "overBudgetVnd": 200000 },
  "comparedToTop": null,
  "breakdown": [ … ],
  "disclaimers": ["Giá có thể thay đổi đến khi giữ ghế.", "Gợi ý không giữ chỗ cho bạn."]
}
```
Ví dụ dựng theo phần "Giao diện kết quả minh họa" của spec v2 §18; **mọi con số (điểm, giá, mét, độ, điểm thành phần) là minh họa định dạng, không phải kết quả đo hay tính thật**. Lỗi: 409 `REC_OPTION_STALE` (+ `replacementOptionId`), 410, 404. BR-REC-007, 008, 009, 025, 026, 027.

### API-REC-008 — So sánh
Body `{ "optionIds": ["…","…"] }` (2–4). 200: `{ options:[…], matrix:[{criterion, values:[{optionId, value, points}]}], totals:[{optionId, points, totalPriceVnd}], metrics:[{optionId, sectionLabel, rowLabels, distanceMeters, viewAngleDeg, obstructedSeatCount, orphanDelta, isSplit}], prosCons:[{optionId, pros:["Gần sân khấu nhất (15m)"], cons:["Đắt hơn phương án rẻ nhất 800.000đ"]}], summary: ["A hơn B 6 điểm ở góc nhìn, kém 4 điểm ở giá"] }`. Ưu/nhược điểm sinh bằng cùng template trung thực của API-REC-007 (BR-REC-025). Lỗi 422 `REC_COMPARE_INVALID`.

### API-REC-009 — Ghi nhận lựa chọn
Body rỗng. 200 `{ optionId, seatIds, holdHint: { performanceId, seatIds } }`. Ghi log `SELECTED` với `result = {optionId, confirmed: false}`; phiên chỉ chuyển `SELECTED` khi nhận `seat.status_changed` (HELD) khớp `seatIds` (WF-REC-003). Lỗi 409 `REC_OPTION_STALE`. Không tạo hold.

### API-REC-010..013 — Preset
| API | Nội dung |
|---|---|
| 010 | Query `scope` (`PLATFORM`/`ORGANIZATION`), `status`, `eventId`. Khách/Guest chỉ nhận `ACTIVE`: `{presetId, name, description, isDefault}` (không lộ người tạo) |
| 011 | Body `{ name, description, ownerType, ownerId?, weights }` → 201 `DRAFT` |
| 012 | Chỉ preset `DRAFT`; body như 011 + `version`. Lỗi 409 `REC_PRESET_NOT_EDITABLE` |
| 013 | Body `{ action: "submit"\|"retire", reason?, version }`. `submit` → `PENDING_ACTIVATION` và tạo approval request (`subject_type = RECOMMENDATION_PRESET`) qua engine phê duyệt của MOD-01; kết quả duyệt đến qua `identity.approval.approved`/`rejected`. Action `approve`/`reject` của bản trước: **Deprecated (ADR-014) → engine phê duyệt MOD-01** (không triển khai trên endpoint này; gửi `approve`/`reject` → 409 `REC_INVALID_TRANSITION`). Lỗi 403 `REC_PRESET_SELF_ACTIVATION`; 409 `REC_INVALID_TRANSITION`, `REC_LAST_DEFAULT_PRESET`, `REC_VERSION_CONFLICT`; 422 `REC_REASON_REQUIRED` |

### API-REC-014 — Tổng hợp
Query `from`, `to` (≤ 90 ngày), `eventId?`, `performanceId?`, `presetId?`. 200: `{ sessions, selectionRate, selectionRateByRank:[…], avgContributionByCriterion:{…}, degradedRate, p95LatencyMs, accessibilityRequestedCount, noResultRate, noResultReasonDistribution:{…}, whatIfUsageByScenario:{…}, whatIfSelectionRate, rescoreRate }`. Nhóm < 50 phiên → trường chi tiết `null` + `suppressed: true`.

### API-REC-015/016 — Đánh giá offline
015 body `{ from, to, eventId?, candidateWeights | candidatePresetId, baselinePresetId }` → 202 `{ evaluationId }` (tạo run trong LAB). 016 → `{ status, metrics: { hitRateAtK, meanRankOfSelected, avgAdjacency, avgFragmentationCriterion }, labRunId }`. Không trả dữ liệu từng phiên.

### API-REC-017 — Kill switch
Body `{ mode: "ENABLED"|"DEGRADED_ONLY"|"DISABLED", reason, version }`. 200. Lỗi 403 (Organizer khi `ON_SALE`), 422 `REC_REASON_REQUIRED`, 409 `REC_VERSION_CONFLICT`. Audit `REC_SETTING_CHANGED`.

### API-REC-018 — Lịch sử của tôi
Cursor; 200 `{ items:[{recommendationId, performanceId, eventName, createdAt, selectedOption?, topOptionsSummary}] }` trong 90 ngày.

### API-REC-019 — Tính lại theo ưu tiên mới (FEAT-REC-010)
| Mục | Nội dung |
|---|---|
| Auth | JWT Customer hoặc cookie Guest; chỉ chủ phiên (người khác → 404 `REC_NOT_FOUND`) |
| Body | `{ "weights": { … } \| null, "presetId": "…" \| null, "pinnedOptionIds": ["…"], "resultVersion": 3 }` — đúng một trong `weights`/`presetId`; Guest chỉ `presetId` |
| Response 200 | Như API-REC-005 + `rankChanges:[{optionId, fromRank, toRank}]`, `pinnedOptions:[{…option, rank \| null, stale}]`, `weightsApplied`, `presetVersion` |
| Lỗi | 422 `REC_INVALID_WEIGHTS`, `REC_PRESET_NOT_ACTIVE`; 409 `REC_VERSION_CONFLICT` (kèm phiên hiện tại); 410 `REC_RECOMMENDATION_EXPIRED`; 429 `REC_RATE_LIMITED`; 503 `REC_DISABLED` |
| BR | BR-REC-004, 017, 018, 029 |
| Idempotency | Không bắt buộc (không tạo hold/đơn/thanh toán); gửi lại cùng body cho cùng kết quả vì tính trên cùng tồn kho |
| Transaction | Không ghi dữ liệu nghiệp vụ; INSERT log `RESCORED`; WS `recommendation.updated` không phát cho thay đổi do chính khách yêu cầu |

### API-REC-020 — What-if (FEAT-REC-011)
| Mục | Nội dung |
|---|---|
| Auth | JWT Customer hoặc cookie Guest; chỉ chủ phiên |
| Body | `{ "scenario": "INCREASE_BUDGET", "params": { "budgetSteps": 1 } }` — các kịch bản và tham số: [validations.md §2a](validations.md#2a-what-if-api-rec-020) |
| Response 200 (cùng suất) | `{ scenario, baseline: { optionId, points: 94, totalPriceVnd: 4600000, distanceMeters: 18 }, results: [ { label: "+500.000đ", available: true, optionId, seatLabels, points: 96, deltaPoints: 2, totalPriceVnd: 5000000, deltaPriceVnd: 400000, distanceMeters: 14, explanation: "Thêm 400.000đ: A13 – A16 gần sân khấu hơn 4m, 96/100." } ], note: null }` (số liệu minh họa) |
| Response 200 (`OTHER_PERFORMANCE`) | `results: [ { performanceId, startsAt, status: "EVALUATED" \| "NOT_EVALUATED" \| "NO_OPTION", points, deltaPoints, totalPriceVnd, deltaPriceVnd, sectionLabel, rowLabels, explanation } ]` — **không** có `seatIds`/`optionId` (BR-REC-032) |
| Lỗi | 422 `REC_WHATIF_INVALID`; 410 `REC_RECOMMENDATION_EXPIRED`; 404 `REC_NOT_FOUND`; 429 `REC_RATE_LIMITED`; 503 `REC_DISABLED` (REC `DEGRADED_ONLY`/`DISABLED`) |
| BR | BR-REC-002, 008, 009, 018, 025, 030, 031, 032 |
| Idempotency | Không bắt buộc (chỉ đọc; phương án `WHAT_IF` thêm vào phiên có `optionId` tất định theo tập ghế nên gọi lại không nhân bản) |
| Transaction | Không ghi bảng nghiệp vụ; INSERT log `WHATIF` (`request.whatIf`, `reason_codes`) |

### API-REC-021 — Nhật ký giải thích bút danh hóa (FEAT-REC-005, mở rộng v2)
| Mục | Nội dung |
|---|---|
| Auth | JWT Analyst (scope tổ chức/nền tảng) hoặc Organizer (scope tổ chức) |
| Query | `from`, `to` (≤ 90 ngày), `eventId?`, `performanceId?`, `eventTypes?` (`COMPUTED`, `EXPLAINED`, `COMPARED`, `RESCORED`, `WHATIF`, `SELECTED`), `reasonCode?`, `cursor`, `limit` (≤ 100) |
| Response 200 | `{ suppressed: false, sessionCount, items: [ { logId, recommendationId, subjectRef, eventType, createdAt, presetId, presetVersion, scoringVersion, points?, reasonCodes[], whatIfScenario?, selected: boolean, degraded } ], reasonDistribution: { … }, nextCursor }`; `sessionCount < 50` → `{ suppressed: true, items: [] }` |
| Không trả | `user_id`, IP, cookie id, chi tiết nhu cầu tiếp cận (chỉ cờ `accessibilityRequired` trong thống kê) — BR-REC-033 |
| Lỗi | 404 `REC_NOT_FOUND` (sự kiện ngoài scope); 422 khoảng thời gian > 90 ngày (`REC_INVALID_RANGE`); 403 `REC_FORBIDDEN_SCOPE` |
| Audit | Mỗi truy vấn ghi `audit_logs` qua `AuditService` (`REC_EXPLANATION_LOG_QUERIED`) |

## 3. Mã lỗi

| Code | HTTP |
|---|---|
| `REC_PROFILE_NOT_FOUND`, `REC_NOT_FOUND`, `REC_PRESET_NOT_FOUND` | 404 |
| `REC_INVALID_PROFILE`, `REC_INVALID_WEIGHTS`, `REC_INVALID_QUANTITY`, `REC_INVALID_K`, `REC_INVALID_TIER`, `REC_COMPARE_INVALID`, `REC_PRESET_NOT_ACTIVE`, `REC_REASON_REQUIRED`, `REC_WHATIF_INVALID`, `REC_INVALID_RANGE` | 422 |
| `REC_ADMISSION_REQUIRED`, `REC_PRESET_SELF_ACTIVATION`, `REC_FORBIDDEN_SCOPE` | 403 |
| `REC_PERFORMANCE_NOT_ON_SALE`, `REC_OPTION_STALE`, `REC_VERSION_CONFLICT`, `REC_PRESET_NOT_EDITABLE`, `REC_INVALID_TRANSITION`, `REC_LAST_DEFAULT_PRESET` | 409 |
| `REC_RECOMMENDATION_EXPIRED` | 410 |
| `REC_RATE_LIMITED` | 429 |
| `REC_DISABLED` | 503 |

Quy tắc 404/403 ([access-control §4.1](../../05-roles-permissions/access-control.md#41-theo-giá-trị-ô)): đối tượng ngoài scope → 404 (`REC_NOT_FOUND`, `REC_PRESET_NOT_FOUND`, `REC_PROFILE_NOT_FOUND`); `REC_FORBIDDEN_SCOPE` 403 chỉ khi đối tượng trong scope nhưng role thiếu quyền hành động. `REC_INVALID_RANGE` cũng dùng cho API-REC-014 (khoảng thời gian > 90 ngày).

## 4. WebSocket (`/ws`)

| Event | Hướng | Room | Payload |
|---|---|---|---|
| `seat.status_changed` | Server → REC consumer (nội bộ) | `performance:{id}` | Schema duy nhất do BKG sở hữu: `{ performanceId, fromSeq, toSeq, changes: [{ seq, seatId, status, version }] }` — [MOD-04 api-specification §3](../04-booking-engine/api-specification.md#3-websocket-namespace-ws); REC dùng `changes[].version` làm phiên bản ghế, `seq` để phát hiện thiếu delta |
| `recommendation.updated` | Server → client | `recommendation:{recommendationId}` (chỉ chủ phiên) | `{ recommendationId, resultVersion, removedOptionIds, addedOptions, reorderedOptionIds, degraded, alternativeNoteInvalidated? }` — cũng loại phương án `WHAT_IF` mất ghế |
| `recommendation.closed` | Server → client | như trên | `{ recommendationId, reason: "SALES_PAUSED"\|"SALES_CLOSED"\|"POSTPONED"\|"STARTED"\|"CANCELLED"\|"DISABLED"\|"EXPIRED" }` |

## 5. Domain events

| Event | Vai trò | Ghi chú |
|---|---|---|
| `recommendation.preset.activated` | Publish (outbox) | Nội bộ module; consumer: cache preset, audit |
| `recommendation.setting.changed` | Publish | Consumer: đóng phiên, Ops dashboard |
| `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.seat.blocked`, `booking.seat.unblocked`, `booking.order.cancelled`, `booking.seat.status_changed` | Consume | Nguồn của cập nhật ghế (nếu không dùng kênh `seat.status_changed`) và khớp `SELECTED`; `booking.seat.status_changed` mang các chuyển sang/từ `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` |
| `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.performance.started` | Consume | Đóng phiên; loại suất khỏi What-if `OTHER_PERFORMANCE` |
| `catalog.performance.sales_opened` | Consume | Thêm suất vào danh sách ứng viên What-if `OTHER_PERFORMANCE` |
| `identity.approval.approved`, `identity.approval.rejected` | Consume | Kích hoạt/trả về `DRAFT` preset có `subject_type = RECOMMENDATION_PRESET` |
| `identity.user.deleted` | Consume | Xóa `recommendation_profiles`, ẩn danh hóa log (BR-REC-014) |
| `pricing.price.changed` | Consume | Làm mới tiêu chí Price trong cache ứng viên |
| `venue.seat_map_version.published` | Consume | Làm mới cache tiêu chí tĩnh |
| `identity.user.locked` | Consume | Đóng phiên của user bị khóa |

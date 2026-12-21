# Đặc tả API — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Quy ước: base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code` dạng `WRM_*` ([api-conventions.md](../../10-api/api-conventions.md)). Mọi API: **Planned**.

## 1. Danh mục

| API | Method | Endpoint | Auth | Permission | Feature |
|---|---|---|---|---|---|
| API-WRM-001 | POST | `/performances/{performanceId}/queue/entries` | JWT tùy chọn / cookie `vt_visitor` | PERM-WRM-001 | FEAT-WRM-001, 002, 007, 008, 016, 017, 018 |
| API-WRM-002 | GET | `/queue/entries/{entryId}` | JWT hoặc `X-Queue-Entry-Secret` | PERM-WRM-002 | FEAT-WRM-003, 004, 007 |
| API-WRM-003 | DELETE | `/queue/entries/{entryId}` | JWT hoặc `X-Queue-Entry-Secret` | PERM-WRM-003 | FEAT-WRM-001 |
| API-WRM-004 | POST | `/queue/entries/{entryId}/heartbeat` | JWT hoặc `X-Queue-Entry-Secret` | PERM-WRM-002 | FEAT-WRM-007 |
| API-WRM-005 | POST | `/queue/entries/{entryId}/claim` | JWT bắt buộc (+ secret nếu entry tạo khi là guest) | PERM-WRM-004 | FEAT-WRM-005, 008 |
| API-WRM-006 | GET | `/performances/{performanceId}/queue` | Không | Công khai | FEAT-WRM-001, 006 |
| API-WRM-007 | POST | `/queue-rooms` | JWT | PERM-WRM-006 | FEAT-WRM-011, 016, 017, 018 |
| API-WRM-008 | PATCH | `/queue-rooms/{roomId}` | JWT | PERM-WRM-006 | FEAT-WRM-009, 011, 015, 016, 018 |
| API-WRM-009 | POST | `/queue-rooms/{roomId}/transitions` | JWT | PERM-WRM-007 | FEAT-WRM-011 |
| API-WRM-010 | PUT | `/queue-rooms/{roomId}/admission-rate` | JWT | PERM-WRM-008 | FEAT-WRM-009 |
| API-WRM-011 | GET | `/queue-rooms/{roomId}/metrics` | JWT | PERM-WRM-009 | FEAT-WRM-010, 004, 015 |
| API-WRM-012 | GET | `/queue-rooms/{roomId}/entries` | JWT | PERM-WRM-010 | FEAT-WRM-010, 008, 002 |
| API-WRM-013 | POST | `/queue-rooms/{roomId}/entries/{entryId}/reject` | JWT | PERM-WRM-011 | FEAT-WRM-008 |
| API-WRM-014 | — (in-process) | `AdmissionTokenVerifier.verify(token, performanceId, userId)` | Service nội bộ | — | FEAT-WRM-012 |
| API-WRM-015 | PUT | `/admin/queue-policies` | JWT | PERM-WRM-012 | FEAT-WRM-009, 011 |
| API-WRM-016 | POST | `/queue/entries/{entryId}/recall` | JWT hoặc `X-Queue-Entry-Secret` | PERM-WRM-013 | FEAT-WRM-014 |
| API-WRM-017 | GET | `/performances/{performanceId}/queue-rooms` | JWT | PERM-WRM-005 | FEAT-WRM-017, 010 |

## 2. Chi tiết

### API-WRM-001 — Tham gia hàng đợi

| Mục | Nội dung |
|---|---|
| Params | `performanceId` (path, uuid) |
| Headers | `Idempotency-Key` (tùy chọn — join tự idempotent theo danh tính) |
| Body | `{ "clientSessionId": "uuid" }` |
| Response 201/200 | `{ "entryId", "queueNumber", "status": "WAITING", "positionEstimate", "etaRange": {"minMinutes","maxMinutes"} \| null, "roomStatus", "admissionHaltedReason", "entryAccessToken"? , "pollAfterSeconds", "wsTopic": "queue.entry.{entryId}" }` — 201 tạo mới, 200 trả entry cũ |
| Validation | `clientSessionId` uuid; cookie `vt_visitor` ký hợp lệ (thiếu → server cấp mới) |
| BR | BR-WRM-001, 002, 003, 012, 022 |
| Errors | 401 `WRM_LOGIN_REQUIRED`; 404 `WRM_ROOM_NOT_FOUND`; 409 `WRM_ROOM_NOT_OPEN` (kèm `opensAt`), `WRM_ROOM_CLOSED`; 429 `WRM_RATE_LIMITED`; 503 `WRM_TEMPORARILY_UNAVAILABLE` |
| Transaction | INSERT entry + outbox `queue.entry.joined` |
| Mở rộng v2 | Body thêm `presaleCode?` (đợt `PRESALE_CODE`, BR-WRM-029). Response thêm `queueCode`, `orderingPending`, `accessClass?`, `salesPhaseId?`, `likelyExceedsMaxWait`. Join lại cùng danh tính trả 200 entry cũ; guest được cấp `entryAccessToken` mới, secret cũ vô hiệu (FEAT-WRM-007). Lỗi thêm: 403 `WRM_NOT_ELIGIBLE` (`reason` ∈ `INVALID_PRESALE_CODE`, `NOT_MEMBER`, `POLICY_EXCLUDED`); 503 `WRM_TEMPORARILY_UNAVAILABLE` khi không kiểm được tư cách. Với `orderingPolicy ≠ FIFO`, gọi API-FAE-020 trong transaction join (timeout 50 ms, BR-WRM-026) |

Ví dụ:

```http
POST /api/v1/performances/0193f1c2-.../queue/entries
Content-Type: application/json

{ "clientSessionId": "6b1d4c1e-2f0a-4b8e-9a51-1c7f2d9e0a11" }
```

```json
{ "entryId": "0193f1d0-...", "queueNumber": 18452, "status": "WAITING",
  "positionEstimate": 17900, "etaRange": { "minMinutes": 24, "maxMinutes": 39 },
  "roomStatus": "OPEN", "admissionHaltedReason": null,
  "entryAccessToken": "q1_8f...", "pollAfterSeconds": 10, "wsTopic": "queue.entry.0193f1d0-...",
  "queueCode": "7K3D-9QXA", "orderingPending": false, "likelyExceedsMaxWait": false }
```

### API-WRM-002 — Xem trạng thái entry

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "entryId", "status", "queueNumber", "positionEstimate", "etaRange", "roomStatus", "admissionHaltedReason", "admittedAt"?, "tokenExpiresAt"?, "endReason"?, "pollAfterSeconds" }` |
| BR | BR-WRM-017, 018 |
| Errors | 404 `WRM_ENTRY_NOT_FOUND` (cả khi không sở hữu); 429 `WRM_RATE_LIMITED` |
| Side effect | Cập nhật `last_seen_at` (gộp ghi) |
| Cache | Không cache theo entry; phần số liệu phòng lấy từ snapshot tick |
| Mở rộng v2 | Response thêm `queueCode`, `orderingPending`, `recallDeadline?`, `recallsRemaining`, `maxWaitDeadlineEstimate?`; `status` có thể là `SKIPPED`; `admissionHaltedReason` thêm `OVERLOAD`, `ORDERING_PENDING`, `POLICY_PAUSED` |

### API-WRM-003 — Rời hàng đợi

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "entryId", "status": "ABANDONED", "endReason": "LEFT" }` |
| Errors | 404 `WRM_ENTRY_NOT_FOUND`; 409 `WRM_ENTRY_ALREADY_TERMINAL` |
| Transaction | UPDATE entry (+ `admission_tokens.revoked_at` nếu `ADMITTED`) |
| Idempotency | Gọi lặp trên entry `ABANDONED/LEFT` trả 200 cùng kết quả |

### API-WRM-004 — Heartbeat (khi không dùng WebSocket)

| Mục | Nội dung |
|---|---|
| Body | `{ "clientSessionId": "uuid" }` |
| Response 204 | — |
| Validation | Gọi < 10 giây sau lần trước → 204 nhưng không ghi DB |
| Errors | 404 `WRM_ENTRY_NOT_FOUND`; 409 `WRM_ENTRY_ALREADY_TERMINAL` |

### API-WRM-005 — Claim admission token

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "admissionToken": "<JWS>", "expiresAt", "bookingUrl": "/events/{eventSlug}/performances/{performanceId}/seats" }` |
| JWS claims | `iss=vticket-wrm`, `aud=vticket-bkg`, `sub`=userId, `pid`, `rid`, `eid`, `jti`, `iat`, `exp`; header `kid` |
| BR | BR-WRM-005, 006, 010, 013, 022 |
| Errors | 401 `WRM_LOGIN_REQUIRED`; 404 `WRM_ENTRY_NOT_FOUND`; 409 `WRM_ENTRY_NOT_ADMITTED`, `WRM_ENTRY_REJECTED_DUPLICATE` (kèm `survivingEntryId`); 410 `WRM_TOKEN_EXPIRED` |
| Idempotency | Claim lặp trả token cùng `jti`, `exp` |
| Transaction | UPDATE `admission_tokens.user_id, claimed_at`; gộp trùng (WF-WRM-004) trong cùng transaction |

### API-WRM-006 — Trạng thái phòng công khai

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "enabled": true, "roomStatus", "opensAt", "admissionHaltedReason", "waitingCountApprox" }`; `enabled=false` nếu không có room |
| Cache | `Cache-Control: public, max-age=2` (CDN/edge) |
| Errors | 404 `WRM_PERFORMANCE_NOT_FOUND` |

### API-WRM-007 — Tạo phòng chờ

| Mục | Nội dung |
|---|---|
| Body | `{ "performanceId", "opensAt"?, "requireLoginToJoin"?, "rateMinPerMinute"?, "rateMaxPerMinute"?, "admissionRatePerMinute"?, "maxConcurrentAdmitted"?, "tokenTtlSeconds"?, "disconnectGraceSeconds"? }` (thiếu → mặc định nền tảng). **Mở rộng v2:** `salesPhaseId?`, `orderingPolicy?` (`FIFO` \| `PRIORITY` \| `RANDOMIZED_PRE_OPEN` \| `FAE_POLICY`), `accessPolicyId?`, `maxWaitMinutes?` (null/30–720) — `eligibility` sao chép từ đợt bán |
| Response 201 | `queueRoom` (status `DRAFT`) |
| Errors | 403 `WRM_FORBIDDEN`; 409 `WRM_ROOM_ALREADY_EXISTS` (performance/đợt đã có room chưa đóng); 422 `WRM_INVALID_CONFIG` (gồm đợt không thuộc performance, đợt `queue_enabled=false`, thiếu `accessPolicyId`); 422 `WRM_PERFORMANCE_NOT_ELIGIBLE` (performance `COMPLETED/CANCELLED`); 501 `WRM_MODE_NOT_AVAILABLE` (chế độ cần MOD-16 chưa triển khai) |
| Audit | Có |

### API-WRM-008 — Cập nhật cấu hình

| Mục | Nội dung |
|---|---|
| Headers | `If-Match: <version>` |
| Body | Tập con của API-WRM-007 + `orderingPolicy`, `accessPolicyId`, `overloadGuardEnabled` (chỉ Operator), `reason` (bắt buộc với Operator). Khi room `OPEN/PAUSED` chỉ nhận trường theo BR-WRM-033 |
| Errors | 409 `WRM_CONFIG_LOCKED` (BR-WRM-019, BR-WRM-033); 409 `WRM_VERSION_CONFLICT`; 422 `WRM_INVALID_CONFIG`; 422 `WRM_REASON_REQUIRED`; 501 `WRM_MODE_NOT_AVAILABLE` |
| Audit | Giá trị cũ/mới |

### API-WRM-009 — Chuyển trạng thái phòng

| Mục | Nội dung |
|---|---|
| Body | `{ "action": "schedule" \| "unschedule" \| "open" \| "pause" \| "resume" \| "close", "reason": "string" }` (`reason` bắt buộc với Operator và với `pause`/`close`). `pause` = tạm dừng cấp lượt (vẫn nhận join), `resume` = tiếp tục cấp lượt |
| Response 200 | `queueRoom` |
| Errors | 409 `WRM_INVALID_TRANSITION` (gồm mở room khi performance đã có room `OPEN/PAUSED` — BR-WRM-028); 422 `WRM_REASON_REQUIRED`; 403 `WRM_FORBIDDEN` |
| Events | `queue.room.opened/paused/closed` (nội bộ); WS `queue.room_status_changed` |

### API-WRM-010 — Đặt tốc độ tiếp nhận

| Mục | Nội dung |
|---|---|
| Headers | `If-Match: <version>` |
| Body | `{ "mode": "MANUAL" \| "ADAPTIVE", "admissionRatePerMinute", "maxConcurrentAdmitted"?, "rateMinPerMinute"?, "rateMaxPerMinute"?, "reason" }` (`rateMin/Max` chỉ Operator) |
| Response 200 | `{ "admissionRatePerMinute", "effectiveFromTick", "version" }` |
| Errors | 422 `WRM_RATE_OUT_OF_BOUNDS`; 422 `WRM_REASON_REQUIRED`; 409 `WRM_VERSION_CONFLICT` |
| Ghi chú | Tốc độ hiệu lực = `admissionRatePerMinute × overloadFactor` (FEAT-WRM-015); `ADAPTIVE` khả dụng trong Phase 2 (đặc tả v2 §5.2) |
| Events | `queue.room.rate_changed` (nội bộ); audit |

### API-WRM-011 — Số liệu phòng

| Mục | Nội dung |
|---|---|
| Query | `from`, `to` (≤ 24 giờ), `resolution` = `1s` \| `10s` \| `1m` |
| Response 200 | `{ "waiting", "admittedActive", "admittedPerMinute", "abandonRatio", "tokenExpiredRatio", "holdConversionRatio", "etaP50Minutes", "rateLimitedPerMinute", "flaggedEntries", "series": [...] }` |
| Mở rộng v2 | Thêm `admittedTotal`, `avgWaitMinutes`, `abnormalSessions`, `skippedCount`, `recalledCount`, `maxWaitExpiredCount`, `orderingFallbackCount`, `overloadFactor`, `overloadReasons[]`, `effectiveRatePerMinute`; `traffic`: `[{ "bucketStart", "joins", "polls", "wsConnections", "rateLimited", "admitted" }]` theo bucket 10 giây/1 phút từ `queue_room_metrics`. Định nghĩa chỉ số: BR-WRM-034. Organizer chỉ gọi được cho phòng của tổ chức (ngoài scope → 404) |
| Errors | 403 `WRM_FORBIDDEN`; 422 `WRM_INVALID_RANGE` |

### API-WRM-012 — Danh sách entry (đã che)

| Mục | Nội dung |
|---|---|
| Query | `caseRef` (bắt buộc), `status`, `riskFlag`, `queueCode` (tra theo mã khách cung cấp — BR-WRM-031), `cursor`, `limit` (≤ 200) |
| Response 200 | `{ "items": [{ "entryId", "queueNumber", "queueCode", "status", "endReason", "recallCount", "userRef": "u_…a91f", "ipHashPrefix", "riskFlags", "joinedAt", "admittedAt" }], "nextCursor" }` |
| Errors | 422 `WRM_CASE_REF_REQUIRED`; 403 `WRM_FORBIDDEN` |
| Audit | Mỗi truy vấn |

### API-WRM-013 — Loại entry

| Mục | Nội dung |
|---|---|
| Body | `{ "reasonCode": "DUPLICATE" \| "ABUSE", "description", "caseRef" }` |
| Response 200 | `{ "entryId", "status": "REJECTED" }` |
| Errors | 409 `WRM_ENTRY_ALREADY_TERMINAL`; 422 `WRM_CASE_REF_REQUIRED`; 403 `WRM_FORBIDDEN` |
| Events | `queue.entry.rejected` (nội bộ); audit |

### API-WRM-014 — Xác minh admission token (nội bộ)

| Mục | Nội dung |
|---|---|
| Interface | `verify(token: string, performanceId: UUID, userId: UUID): VerifyResult` — gọi trong cùng process (modular monolith); không expose HTTP |
| Kết quả | `VALID {entryId, expiresAt}` \| `INVALID` \| `EXPIRED` \| `REVOKED` \| `SUBJECT_MISMATCH` \| `PERFORMANCE_MISMATCH` |
| Mã lỗi ánh xạ (MOD-04 trả cho client) | 403 `BKG_ADMISSION_REQUIRED` với `reason` ∈ `TOKEN_INVALID`, `TOKEN_EXPIRED`, `TOKEN_REVOKED`, `TOKEN_SUBJECT_MISMATCH` (mã `WRM_*` chỉ dùng trong API của MOD-05) |
| Hiệu năng | Chữ ký + claims trong bộ nhớ; tra `revoked_at` theo PK `jti` |

### API-WRM-015 — Chính sách mặc định nền tảng

| Mục | Nội dung |
|---|---|
| Body | `{ "admissionRateHardCap", "defaultTokenTtlSeconds", "defaultDisconnectGraceSeconds", "defaultPreOpenMinutes", "defaultRequireLoginToJoin", "reason" }` |
| Response 200 | Chính sách hiệu lực + `appliesToRoomsCreatedAfter` |
| Errors | 403 `WRM_FORBIDDEN`; 422 `WRM_INVALID_CONFIG` |
| Audit | Có |

### API-WRM-016 — Quay lại hàng sau khi bỏ lượt

| Mục | Nội dung |
|---|---|
| Params | `entryId` (path, uuid) |
| Body | `{ "clientSessionId": "uuid" }` |
| Response 200 | `{ "entryId", "status": "WAITING", "queueNumber", "queueCode", "positionEstimate", "etaRange", "recallsRemaining" }` |
| Validation | Chủ entry (JWT hoặc secret); entry `SKIPPED`; `now < recall_deadline`; room `OPEN/PAUSED` |
| BR | BR-WRM-024 |
| Errors | 404 `WRM_ENTRY_NOT_FOUND`; 409 `WRM_RECALL_NOT_ALLOWED` (`reason` ∈ `NOT_SKIPPED`, `WINDOW_EXPIRED`, `NO_RECALLS_LEFT`, `ROOM_CLOSED`); 429 `WRM_RATE_LIMITED` |
| Idempotency | Gọi lặp khi entry đã `WAITING` do chính lần recall trước → 200 cùng kết quả (nhận biết qua `recall_count` và `clientSessionId`) |
| Transaction | UPDATE entry `WHERE status='SKIPPED' AND recall_deadline > now()` + outbox `queue.entry.recalled` |

### API-WRM-017 — Danh sách phòng chờ của suất diễn

| Mục | Nội dung |
|---|---|
| Params | `performanceId` (path, uuid) |
| Response 200 | `{ "items": [{ "roomId", "salesPhaseId", "salesPhaseName", "eligibility", "status", "orderingPolicy", "opensAt", "admissionHaltedReason", "waitingCountApprox" }] }` — mỗi đợt có `queue_enabled` một dòng (đợt chưa có room trả `roomId=null`) |
| BR | BR-WRM-028 |
| Errors | 403 `WRM_FORBIDDEN`; 404 `WRM_PERFORMANCE_NOT_FOUND` (cả khi ngoài scope tổ chức) |
| Cache | Không |

## 3. Bảng mã lỗi

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `WRM_ROOM_NOT_FOUND` | 404 | Performance không bật phòng chờ |
| `WRM_PERFORMANCE_NOT_FOUND` | 404 | Không có performance |
| `WRM_ROOM_NOT_OPEN` | 409 | Phòng chưa mở |
| `WRM_ROOM_CLOSED` | 409 | Phòng đã đóng |
| `WRM_ROOM_ALREADY_EXISTS` | 409 | Performance đã có room chưa đóng |
| `WRM_LOGIN_REQUIRED` | 401 | Cần đăng nhập |
| `WRM_FORBIDDEN` | 403 | Đối tượng trong scope nhưng role thiếu quyền hành động; ngoài scope trả 404 (`WRM_ROOM_NOT_FOUND`/`WRM_ENTRY_NOT_FOUND`) |
| `WRM_ENTRY_NOT_FOUND` | 404 | Không có hoặc không sở hữu |
| `WRM_ENTRY_NOT_ADMITTED` | 409 | Chưa đến lượt |
| `WRM_ENTRY_ALREADY_TERMINAL` | 409 | Entry đã kết thúc |
| `WRM_ENTRY_REJECTED_DUPLICATE` | 409 | Entry bị loại do trùng |
| `WRM_TOKEN_EXPIRED` | 410 | Token hết hạn |
| `WRM_TOKEN_INVALID` | 403 | Chữ ký/claims sai |
| `WRM_TOKEN_REVOKED` | 403 | Token bị thu hồi |
| `WRM_TOKEN_SUBJECT_MISMATCH` | 403 | Token không thuộc người gọi |
| `WRM_RATE_LIMITED` | 429 | Vượt ngưỡng |
| `WRM_TEMPORARILY_UNAVAILABLE` | 503 | Bộ đếm/DB lỗi, join fail-closed |
| `WRM_RATE_OUT_OF_BOUNDS` | 422 | Tốc độ ngoài biên |
| `WRM_MODE_NOT_AVAILABLE` | 501 | Chế độ thứ tự cần MOD-16 FAE chưa triển khai (`PRIORITY`, `RANDOMIZED_PRE_OPEN`, `FAE_POLICY` trước Phase 4). Nghĩa cũ "ADAPTIVE trước P1" bỏ — `ADAPTIVE` thuộc Phase 2 |
| `WRM_CONFIG_LOCKED` | 409 | Tham số khóa khi phòng chạy |
| `WRM_INVALID_CONFIG` | 422 | Cấu hình sai |
| `WRM_INVALID_TRANSITION` | 409 | Chuyển trạng thái không hợp lệ |
| `WRM_VERSION_CONFLICT` | 409 | Xung đột `version` |
| `WRM_REASON_REQUIRED` | 422 | Thiếu lý do |
| `WRM_CASE_REF_REQUIRED` | 422 | Thiếu mã case |
| `WRM_INVALID_RANGE` | 422 | Khoảng thời gian sai |
| `WRM_PERFORMANCE_NOT_ELIGIBLE` | 422 | Performance đã kết thúc/hủy |
| `WRM_NOT_ELIGIBLE` | 403 | Khách không đủ tư cách vào phòng của đợt bán (mã mời sai, không phải thành viên, bị policy loại) |
| `WRM_RECALL_NOT_ALLOWED` | 409 | Không thể quay lại hàng (entry không `SKIPPED`, quá cửa sổ, hết lượt, phòng đóng) |

## 4. WebSocket (`/ws`)

| Event | Hướng | Payload | Tần suất |
|---|---|---|---|
| `queue.position_updated` | Server → khách | `{entryId, positionEstimate, etaRange, roomStatus, admissionHaltedReason, orderingPending}` | ≤ 1/5 giây/client |
| `queue.admitted` | Server → khách | `{entryId, tokenExpiresAt}` | 1 lần |
| `queue.entry_expired` | Server → khách | `{entryId, endReason}` | 1 lần |
| `queue.session_replaced` | Server → phiên cũ | `{entryId}` | Khi có phiên mới |
| `queue.room_status_changed` | Server → mọi khách trong room | `{roomStatus, admissionHaltedReason}` | Khi đổi |
| `queue.metrics_updated` | Server → Ops/Organizer | Snapshot API-WRM-011 (gồm `overloadFactor`) | 5 giây |
| `queue.turn_missed` | Server → khách | `{entryId, recallDeadline, recallsRemaining}` | 1 lần mỗi lần bỏ lượt |
| `queue.max_wait_warning` | Server → khách | `{entryId, expiresAtEstimate}` | 1 lần |

Kết nối WS của guest xác thực bằng `entryAccessToken`; của khách đăng nhập bằng JWT. Client gửi ping 30 giây/lần.

## 5. Domain events

| Event | Loại | Phát/Tiêu thụ | Payload chính |
|---|---|---|---|
| `queue.entry.joined` | Canonical | Phát | `roomId, performanceId, entryId, queueNumber, isGuest` |
| `queue.entry.admitted` | Canonical | Phát | `entryId, admittedAt, expiresAt` |
| `queue.entry.expired` | Canonical | Phát | `entryId, endReason` |
| `queue.entry.used`, `queue.entry.abandoned`, `queue.entry.rejected` | Nội bộ module | Phát | `entryId, endReason` |
| `queue.room.opened`, `queue.room.paused`, `queue.room.closed`, `queue.room.rate_changed` | Nội bộ module | Phát | `roomId, actor, reason, values` |
| `queue.entry.skipped`, `queue.entry.recalled` | Nội bộ module (MOD-14 tiêu thụ `skipped` để gửi `WRM_TURN_MISSED`) | Phát | `entryId, userId?, performanceId, recallDeadline, recallCount` |
| `queue.entry.max_wait_warned` | Nội bộ module (MOD-14 tiêu thụ để gửi `WRM_MAX_WAIT_WARNING`) | Phát | `entryId, userId?, performanceId, expiresAtEstimate` |
| `queue.room.overload_changed` | Nội bộ module (MOD-14 cảnh báo) | Phát | `roomId, overloadFactor, reasons` |
| `catalog.performance.sales_opened/sales_paused/sales_closed/cancelled` | Canonical | Tiêu thụ | Đổi trạng thái room |
| `catalog.performance.postponed` | Canonical (v2) | Tiêu thụ | Room `CLOSED` (BR-WRM-016) |
| `catalog.sales_phase.opened`, `catalog.sales_phase.closed` | Canonical (v2) | Tiêu thụ | Mở/đóng room theo đợt (BR-WRM-028) |
| `booking.order.paid` | Canonical | Tiêu thụ | Thu hồi token `ORDER_PAID` (BR-WRM-032) |
| `booking.hold.created` | Canonical | Tiêu thụ | `admissionEntryId` → entry `USED` |
| `booking.hold.converted/expired/released` | Canonical | Tiêu thụ | Số phiên đang mở, ghế trả về, tỉ lệ chuyển đổi |
| `access.draw.completed` | Canonical (MOD-16, Phase 4) | Tiêu thụ | Khóa thứ tự của người trúng; người không trúng `REJECTED` (`NOT_SELECTED`) |

Phát qua Transactional Outbox ([event-driven-design.md](../../08-system-design/event-driven-design.md)); tiêu thụ idempotent theo `eventId`.

Notification Center MOD-14 tiêu thụ `queue.entry.admitted` (template `WRM_TURN_ARRIVED`), `queue.entry.skipped` (`WRM_TURN_MISSED`) và `queue.entry.max_wait_warned` (`WRM_MAX_WAIT_WARNING`); WRM cung cấp nội dung template, MOD-14 sở hữu việc gửi ([spec-v2-mapping.md §4](../../04-requirements/spec-v2-mapping.md)).

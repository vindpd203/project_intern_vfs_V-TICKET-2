# API Specification — MOD-10 Resale Marketplace (RSL)

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code`. Auth: JWT access token (ADR-011). Cursor pagination `?cursor=&limit=`.
> Mọi API: **Status = Planned** (chưa implement).

## 1. Danh mục

| API | Method | Endpoint | Permission | Idempotency | FEAT |
|---|---|---|---|---|---|
| API-RSL-001 | POST | `/resale/listings` | PERM-RSL-001 | Bắt buộc | 001, 004 |
| API-RSL-002 | GET | `/resale/listings` | PERM-RSL-004 (public) | — | 002 |
| API-RSL-003 | GET | `/resale/listings/{listingId}` | PERM-RSL-004 | — | 002 |
| API-RSL-004 | PATCH | `/resale/listings/{listingId}` | PERM-RSL-003 | `If-Match` version | 001 |
| API-RSL-005 | POST | `/resale/listings/{listingId}/cancel` | PERM-RSL-002 | Tự nhiên (trạng thái) | 010, 004 |
| API-RSL-006 | GET | `/me/resale/listings` | PERM-RSL-005 | — | 001 |
| API-RSL-007 | GET | `/organizer/events/{eventId}/resale-policy` | PERM-RSL-007 | — | 003 |
| API-RSL-008 | PUT | `/organizer/events/{eventId}/resale-policy` | PERM-RSL-007 | `If-Match` | 003 |
| API-RSL-009 | PUT | `/admin/resale/platform-policy` | PERM-RSL-008 | `If-Match` | 003 |
| API-RSL-010 | POST | `/resale/listings/{listingId}/purchase` | PERM-RSL-009 | Bắt buộc | 006 |
| API-RSL-011 | POST | `/resale/transactions/{transactionId}/payment` | PERM-RSL-009 (chỉ buyer của giao dịch) | Bắt buộc | 006, 005 |
| API-RSL-012 | GET | `/resale/transactions/{transactionId}` | PERM-RSL-010 / 012 | — | 006, 007 |
| API-RSL-013 | GET | `/me/resale/transactions` | PERM-RSL-010 | — | 006 |
| API-RSL-014 | POST | `/resale/transactions/{transactionId}/cancel` | PERM-RSL-011 | Tự nhiên | 010 |
| API-RSL-015 | GET | `/finance/resale/escrow` | PERM-RSL-013 | — | 005 |
| API-RSL-016 | POST | `/resale/transactions/{transactionId}/disputes` | PERM-RSL-014 | Bắt buộc | 011 |
| API-RSL-017 | GET | `/admin/resale/disputes` | PERM-RSL-015 | — | 011 |
| API-RSL-018 | GET | `/resale/disputes/{disputeId}` | PERM-RSL-015 | — | 011 |
| API-RSL-019 | POST | `/admin/resale/disputes/{disputeId}/resolve` | PERM-RSL-016 | Bắt buộc | 011 |
| API-RSL-020 | POST | `/finance/resale/disputes/{disputeId}/approval` — **Deprecated (ADR-014) → engine phê duyệt MOD-01** (BR-RSL-046) | PERM-RSL-017 | Bắt buộc | 011 |
| API-RSL-021 | GET | `/ops/resale/transactions` | PERM-RSL-018 | — | 012 |
| API-RSL-022 | POST | `/ops/resale/transactions/{transactionId}/recover` | PERM-RSL-019 | Bắt buộc | 012 |
| API-RSL-023 | GET | `/organizer/events/{eventId}/resale/summary` | PERM-RSL-020 | — | 003 |
| API-RSL-024 | POST | `/admin/resale/disputes/{disputeId}/assign` | PERM-RSL-016 | Tự nhiên | 011 |
| API-RSL-025 | POST | `/resale/disputes/{disputeId}/withdraw` | PERM-RSL-014 | Tự nhiên | 011 |
| API-RSL-026 | GET | `/resale/eligibility?ticketId=&action=` | PERM-RSL-021 | — | 013 |
| API-RSL-027 | GET | `/admin/resale/risk-cases` | PERM-RSL-022 | — | 016 |
| API-RSL-028 | GET | `/admin/resale/risk-cases/{caseId}` | PERM-RSL-022 | — | 016 |
| API-RSL-029 | POST | `/admin/resale/risk-cases/{caseId}/actions` | PERM-RSL-023 | Bắt buộc + `If-Match` | 017 |
| API-RSL-030 | POST | `/admin/resale/risk-cases` | PERM-RSL-023 | Bắt buộc | 016, 017 |
| API-RSL-031 | GET | `/admin/resale/dashboard` | PERM-RSL-020 (Platform) | — | 018 |

Mở rộng theo đặc tả v2 (không đổi mã): API-RSL-002 (tìm toàn sàn), API-RSL-007/008/009 (khối chính sách chuyển nhượng), API-RSL-012/013 (timeline, lọc `side`), API-RSL-016 (`supportCaseId`), API-RSL-023 (chỉ số dashboard). Tất cả vẫn **Planned**.

## 2. Chi tiết

### API-RSL-001 — Tạo listing
| Mục | Nội dung |
|---|---|
| Auth | Bearer, role CUSTOMER |
| Query | `dryRun` (bool, mặc định false) |
| Body | `{ "ticketId": "uuid", "priceVnd": 1050000 }` (`priceVnd` không bắt buộc khi `dryRun=true`) |
| Response 201 | `{ "listingId", "status": "ACTIVE", "priceVnd", "priceCapVnd", "feeVnd", "estimatedPayoutVnd", "expiresAt" }`; dry-run 200 không có `listingId` |
| Validation / BR | BR-RSL-001..007, 027, 031, 032 |
| Errors | 400 `GEN_IDEMPOTENCY_KEY_REQUIRED`; 404 `RSL_TICKET_NOT_FOUND`; 409 `RSL_TICKET_NOT_ELIGIBLE`, `RSL_TICKET_ALREADY_LISTED`, `RSL_LISTING_CUTOFF_PASSED`, `RSL_RESALE_DISABLED`; 422 `RSL_PRICE_ABOVE_CAP`, `RSL_PRICE_BELOW_MIN`, `RSL_LISTING_LIMIT_EXCEEDED`, `GEN_IDEMPOTENCY_KEY_REUSED` |
| Transaction | Listing + TKT lock + outbox trong 1 transaction |

Ví dụ lỗi:
```json
{ "type": "https://vticket.example/problems/price-above-cap", "title": "Giá vượt trần", "status": 422,
  "code": "RSL_PRICE_ABOVE_CAP", "detail": "Giá tối đa cho vé này là 1.100.000 VND", "priceCapVnd": 1100000 }
```

### API-RSL-002 — Tìm kiếm listing
| Mục | Nội dung |
|---|---|
| Auth | Không bắt buộc |
| Query | `performanceId` (không bắt buộc từ đặc tả v2), `eventId`, `q` (2..100 ký tự, tên sự kiện/địa điểm), `dateFrom`, `dateTo`, `sectionId`, `tierId`, `minPrice`, `maxPrice`, `sort` (`price_asc` mặc định, `price_desc`, `listed_at_desc`), `cursor`, `limit` (1..50, mặc định 20) |
| Response 200 | `{ "items": [{ "listingId", "seat": {"sectionName","rowLabel","seatNumber","x","y"}, "tierName", "priceVnd", "faceValueVnd", "status", "listedAt" }], "nextCursor" }` |
| BR | BR-RSL-033 — không có `sellerUserId`, `ticketId`, QR; BR-RSL-047 — chỉ sự kiện đủ điều kiện |
| Chế độ toàn sàn | Không có `performanceId`: `group=event` trả `{ items: [{ eventId, eventName, venueName, nextPerformanceAt, activeListings, minPriceVnd }], nextCursor }` cho SCR-RSL-016; có `performanceId` hoặc `eventId` + `group=listing` trả danh sách listing như cũ (thêm `performanceId`, `eventName`, `priceRatio`) |
| Errors | 404 `RSL_PERFORMANCE_NOT_ELIGIBLE`; 422 `RSL_INVALID_QUERY` |
| Cache | Không cache trong baseline (Redis chờ PoC — ADR-008) |

### API-RSL-003 — Chi tiết listing
Response 200: như item của API-RSL-002 + `reservable` (bool), `reservedUntil` (nếu `RESERVED`, không lộ người giữ). 404 `RSL_LISTING_NOT_FOUND`.

### API-RSL-004 — Sửa giá
Body `{ "priceVnd" }`, header `If-Match: <version>`. Guard listing `ACTIVE`, giá ≤ trần hiện hành (BR-RSL-004). Errors: 409 `RSL_LISTING_NOT_AVAILABLE`, `RSL_VERSION_CONFLICT`; 422 `RSL_PRICE_ABOVE_CAP`, `RSL_PRICE_BELOW_MIN`. Audit.

### API-RSL-005 — Hủy listing
Body `{ "reason": "SELLER" }`. Guard `ACTIVE`. 200 `{ "status": "CANCELLED" }`. Errors: 404 `RSL_LISTING_NOT_FOUND` (không phải chủ cũng trả 404), 409 `RSL_LISTING_NOT_CANCELLABLE`. Gọi lại khi đã `CANCELLED` → 200 cùng kết quả.

### API-RSL-006 — Listing của tôi
Query `status`, `cursor`, `limit`. Response gồm `buyerMasked` (ví dụ `N***n`) khi `SOLD`, `payoutStatus`.

### API-RSL-007 / API-RSL-008 — Policy sự kiện
GET trả `{ "enabled", "maxPriceRatio", "effectiveMaxPriceRatio", "platformMaxPriceRatio", "listingCutoffMinutes", "maxPurchasesPerBuyer", "version" }`.
PUT body `{ "enabled", "maxPriceRatio", "listingCutoffMinutes", "maxPurchasesPerBuyer", "transfer": { "enabled", "maxCount", "cutoffHours", "blockedTierIds", "blockComplimentary" } }` (khối `transfer` — FEAT-RSL-015; GET trả thêm `transfer` và `effectiveMaxTransferCount`, `affectedActiveListings`). Lỗi thêm 422 `RSL_TRANSFER_POLICY_INVALID`. Errors 403 `RSL_FORBIDDEN`; 422 `RSL_RATIO_ABOVE_PLATFORM_MAX`, `RSL_RATIO_INVALID`; 409 `RSL_VERSION_CONFLICT`. Ghi qua MOD-02, audit, outbox `resale.policy.updated`.

### API-RSL-009 — Policy nền tảng
Body `{ "platformMaxPriceRatio", "minPriceVnd", "transferFeeBps", "payoutReleaseHours", "reservationTtlSeconds", "maxActiveListingsPerUser", "platformMaxTransferCount", "speculationScoreThreshold", "autoSuspendEnabled", "autoSuspendScore", "restrictionDefaultDays" }`. Chỉ Super Admin; audit + cảnh báo Super Admin khác. 200 trả danh sách sự kiện có ratio > trần mới (`affectedEventIds`).

### API-RSL-010 — Mua (reserve)
| Mục | Nội dung |
|---|---|
| Body | `{}` (không nhận giá từ client) |
| Response 201 | `{ "transactionId", "status": "PAYMENT_PENDING", "amountVnd", "reservationExpiresAt" }` |
| BR | BR-RSL-008, 009, 010, 011, 026 |
| Errors | 401; 404 `RSL_LISTING_NOT_FOUND`; 409 `RSL_LISTING_NOT_AVAILABLE`; 422 `RSL_BUYER_IS_SELLER`, `RSL_PURCHASE_LIMIT_EXCEEDED` |
| Concurrency | `UPDATE … WHERE id=$1 AND status='ACTIVE'` — 1 người thắng |

### API-RSL-011 — Thanh toán
Body `{ "method": "WALLET" | "SIMULATED_CARD", "simulatedOutcome"?: "SUCCESS" | "FAIL" | "TIMEOUT" }` (`simulatedOutcome` chỉ ở môi trường non-production, theo ADR-013). Response 202 `{ "paymentId", "paymentStatus": "PENDING" }`; kết quả cuối qua WebSocket `resale.transaction_updated` hoặc polling API-RSL-012. Errors: 409 `RSL_RESERVATION_EXPIRED`, `RSL_TRANSACTION_NOT_CANCELLABLE`; 402 `RSL_PAYMENT_FAILED` (ví không đủ số dư — INV-015).

### API-RSL-012 / API-RSL-013 — Xem giao dịch
Response `{ "transactionId", "status", "amountVnd", "feeVnd", "payoutVnd", "refundedVnd", "payoutReleaseAt", "newTicketId" (chỉ buyer), "dispute": {...} | null }`. Seller không thấy `newTicketId`. Role nền tảng xem masked (PERM-RSL-012). Mở rộng (FEAT-RSL-014): thêm `side`, `holdReason` (`DISPUTE`, `UNDER_REVIEW`, `SELLER_LOCKED` — không nêu tín hiệu đầu cơ), `timeline: [{ milestone, at }]` với `milestone` ∈ `RESERVED`, `PAID`, `ESCROWED`, `TRANSFERRED`, `ON_REVIEW`, `DISPUTE_OPENED`, `DISPUTE_RESOLVED`, `SETTLED`, `REFUNDED`, `CANCELLED`, `EXPIRED`; API-RSL-013 nhận `side`, `status`, `from`, `to` (≤ 366 ngày).

### API-RSL-014 — Hủy giao dịch
Guard `PAYMENT_PENDING` và payment chưa `SUCCEEDED`. 409 `RSL_TRANSACTION_NOT_CANCELLABLE`.

### API-RSL-015 — Escrow
Query `organizationId?`, `from`, `to`. Response `{ "escrowBalanceVnd", "byStatus": {"ESCROWED": n, "TRANSFERRED": n}, "pendingPayoutVnd", "heldByDisputeVnd", "items": [...] }`. Số dư lấy từ ledger PAY, đối chiếu với tổng giao dịch chưa kết thúc tiền; lệch → cờ `mismatch=true`.

### API-RSL-016 — Mở tranh chấp
Body `{ "reasonCode", "description", "evidenceRefs": [], "supportCaseId"? }` (`supportCaseId` khi khách mở từ yêu cầu hỗ trợ MOD-09 của chính mình; chuyển cấp bởi Staff/Operator đi qua service `ResaleDisputeService.openFromSupportCase`). 201 `{ "disputeId", "status": "OPEN" }`. Errors: 403 `RSL_NOT_A_PARTY`; 409 `RSL_DISPUTE_WINDOW_CLOSED`, `RSL_DISPUTE_ALREADY_OPEN`.

### API-RSL-017 / API-RSL-018 — Danh sách / chi tiết tranh chấp
Lọc `status`, `assignedToMe`. Chi tiết gồm timeline giao dịch, kết quả quét vé (từ TKT), bằng chứng.

### API-RSL-019 — Quyết định tranh chấp
Body `{ "outcome", "refundAmountVnd"?, "resolutionNote" }`. 200 `{ "status": "RESOLVED" | "PENDING_APPROVAL" }`. Errors: 403 `RSL_SOD_VIOLATION`; 409 `RSL_DISPUTE_INVALID_STATE`; 422 `RSL_REFUND_EXCEEDS_CAPTURED`.

### API-RSL-020 — Duyệt hoàn tiền tranh chấp
**Deprecated (ADR-014) → engine phê duyệt MOD-01.** Từ đặc tả v2, khi tranh chấp sang `PENDING_APPROVAL` RSL tạo approval request (`subject_type=RESALE_DISPUTE_REFUND`, `subject_id=disputeId`) ở MOD-01; Accountant duyệt trên hộp phê duyệt chung; RSL tiêu thụ `identity.approval.approved`/`rejected` (BR-RSL-046). Mô tả cũ giữ để truy vết:
Body `{ "decision": "APPROVE" | "REJECT", "note" }`. Errors 403 `RSL_SOD_VIOLATION` (approver = resolver); 409 `RSL_DISPUTE_INVALID_STATE`.

### API-RSL-021 — Giám sát saga
Query `stuck=true`, `status`, `sagaStep`, `olderThanMinutes`. Response gồm `sagaStep`, `retryCount`, `lastError`, `nextRetryAt`, liên kết event log (MOD-20).

### API-RSL-022 — Phục hồi saga
Body `{ "action": "RETRY_STEP" | "COMPENSATE" | "MARK_REVIEWED", "reason" }`, `If-Match`. Errors 409 `RSL_RECOVERY_ACTION_NOT_ALLOWED`, `RSL_VERSION_CONFLICT`. Audit bắt buộc.

### API-RSL-023 — Báo cáo tổng hợp
Response `{ "activeListings", "soldCount", "avgPriceRatio", "medianPriceVnd", "feeRevenueVnd", "cancelledByReason": {...} }` — không có danh tính. Mở rộng (FEAT-RSL-018): query `performanceId?`, `from`, `to`, `granularity`; thêm `p90PriceRatio`, `series: [{ period, listed, sold, feeRevenueVnd }]`, `transfersCount`, `giftsCount` (đọc từ MOD-09), `openDisputes`, `openRiskCases`.

### API-RSL-024 / API-RSL-025 — Nhận xử lý / rút tranh chấp
Assign: guard `OPEN`, SoD (BR-RSL-021) → `UNDER_REVIEW`. Withdraw: chỉ người mở, guard `OPEN` → `WITHDRAWN`.

### API-RSL-026 — Kiểm tra điều kiện chuyển nhượng
| Mục | Nội dung |
|---|---|
| Auth | Bearer, role CUSTOMER |
| Query | `ticketId` (UUID, bắt buộc), `action` ∈ `RESALE`, `TRANSFER`, `GIFT` |
| Response 200 | `{ "action": "TRANSFER", "eligible": false, "reasons": [{ "code": "TRANSFER_LIMIT_REACHED", "message": "Vé đã đổi chủ 2/2 lần" }, { "code": "CUTOFF_PASSED", "message": "Đã quá hạn chuyển nhượng (24 giờ trước giờ diễn)" }], "policy": { "transferCount": 2, "maxTransfers": 2, "cutoffAt": "2027-03-01T13:00:00Z", "blockedByTicketType": false } }`; `action=RESALE` và đạt → thêm `resale: { priceCapVnd, minPriceVnd, feeBps, estimatedPayoutAtCapVnd }` |
| Mã lý do | `TICKET_STATUS`, `REFUND_PENDING`, `PERFORMANCE_NOT_ELIGIBLE`, `RESALE_DISABLED`, `TRANSFER_DISABLED`, `TRANSFER_LIMIT_REACHED`, `CUTOFF_PASSED`, `TICKET_TYPE_RESTRICTED`, `ACCOUNT_RESTRICTED`, `LISTING_LIMIT_REACHED` |
| BR | BR-RSL-036..039, 042 |
| Errors | 404 `RSL_TICKET_NOT_FOUND`; 422 `RSL_INVALID_QUERY`; 503 `RSL_POLICY_UNAVAILABLE` |
| Service in-process | `TransferPolicyService.evaluate(ticketId, action, actorUserId)` cho MOD-09 — cùng kết quả, không qua HTTP |

### API-RSL-027 / API-RSL-028 — Danh sách / chi tiết hồ sơ rủi ro
Lọc `status`, `minScore`, `eventId`, `createdFrom`, `createdTo`, cursor. Chi tiết: `{ caseId, subjectUserMasked, status, score, signals: [{ code, weight, evidence: { type, id }, observedAt }], restriction, restrictedUntil, affected: { activeListings, pendingTransactions, onReview, payoutsHeld }, history: [...], version }`. Tín hiệu `ML_ANOMALY`/`ACCESS_RISK` chỉ có mã cảnh báo nguồn và điểm, không có feature thô. Errors: 404 `RSL_RISK_CASE_NOT_FOUND`.

### API-RSL-029 — Hành động trên hồ sơ rủi ro
| Mục | Nội dung |
|---|---|
| Header | `Idempotency-Key` (bắt buộc), `If-Match: <version>` |
| Body | `{ "action": "SUSPEND" \| "CLEAR" \| "CONFIRM", "restriction"?: "BLOCK_LISTING" \| "BLOCK_PURCHASE" \| "BLOCK_ALL", "restrictedUntil"?: "ISO-8601", "note": "≥ 20 ký tự" }` |
| Response 200 | `{ "caseId", "status", "affected": { "listingsCancelled", "transactionsCancelled", "transactionsOnReview", "payoutsHeld", "transactionsCompensating" } }` |
| BR | BR-RSL-042, 043, 016, 030, 031 |
| Errors | 403 `RSL_SOD_VIOLATION`; 404 `RSL_RISK_CASE_NOT_FOUND`; 409 `RSL_RISK_CASE_INVALID_STATE`, `RSL_VERSION_CONFLICT`; 422 `RSL_INVALID_RESTRICTION` |
| Transaction | Một transaction RSL theo lô ≤ 500 bản ghi (listing, giao dịch, hồ sơ, outbox); mở khóa vé qua `TicketService.unlock` trong cùng transaction (in-process); hoàn tiền đi qua saga `COMPENSATE` |

### API-RSL-030 — Tạo hồ sơ rủi ro thủ công
Body `{ "subjectUserId", "reason": "COMPLAINT" \| "MANUAL_REVIEW", "supportCaseId"?, "note" }`. 201 `{ "caseId", "status": "OPEN" }`. Đã có hồ sơ chưa kết thúc cho người dùng → 409 `RSL_RISK_CASE_ALREADY_OPEN` kèm `caseId`. Audit.

### API-RSL-031 — Dashboard chuyển nhượng nền tảng
Query `from`, `to`, `granularity` (`DAY`/`WEEK`/`MONTH`), `organizationId?`. Response như API-RSL-023 cộng `byEvent: [{ eventId, eventName, activeListings, soldCount, medianPriceRatio, openRiskCases }]` (top 50 theo `soldCount`). Không có danh tính. Errors 422 `RSL_INVALID_QUERY`.

## 3. Error codes

| Code | HTTP | Ý nghĩa |
|---|---|---|
| RSL_TICKET_NOT_FOUND | 404 | Vé không tồn tại hoặc không thuộc người gọi |
| RSL_TICKET_NOT_ELIGIBLE | 409 | Vé không ở `ISSUED`/đơn không `PAID`/hoàn tiền đang chờ/suất diễn đã hoãn hoặc hủy |
| RSL_TICKET_ALREADY_LISTED | 409 | Vé đang `LOCKED` |
| RSL_RESALE_DISABLED | 409 | Sự kiện tắt resale |
| RSL_LISTING_CUTOFF_PASSED | 409 | Quá cutoff |
| RSL_PERFORMANCE_NOT_ELIGIBLE | 404 | Tìm kiếm trên suất diễn hủy/hoãn/không công khai (không lộ tồn tại); tạo niêm yết cho vé của suất diễn đó trả 409 `RSL_TICKET_NOT_ELIGIBLE` |
| RSL_PRICE_ABOVE_CAP / RSL_PRICE_BELOW_MIN | 422 | Giá ngoài khoảng |
| RSL_LISTING_LIMIT_EXCEEDED | 422 | > 20 listing hoạt động |
| RSL_LISTING_NOT_FOUND | 404 | |
| RSL_LISTING_NOT_AVAILABLE | 409 | Listing không còn `ACTIVE` |
| RSL_LISTING_NOT_CANCELLABLE | 409 | Listing không `ACTIVE` |
| RSL_BUYER_IS_SELLER | 422 | |
| RSL_PURCHASE_LIMIT_EXCEEDED | 422 | |
| RSL_RESERVATION_EXPIRED | 409 | |
| RSL_TRANSACTION_NOT_FOUND | 404 | |
| RSL_TRANSACTION_NOT_CANCELLABLE | 409 | |
| RSL_PAYMENT_FAILED | 402 | |
| RSL_RATIO_ABOVE_PLATFORM_MAX / RSL_RATIO_INVALID | 422 | |
| RSL_DISPUTE_WINDOW_CLOSED / RSL_DISPUTE_ALREADY_OPEN / RSL_DISPUTE_INVALID_STATE | 409 | |
| RSL_NOT_A_PARTY | 403 | |
| RSL_SOD_VIOLATION | 403 | Vi phạm tách nhiệm |
| RSL_REFUND_EXCEEDS_CAPTURED | 422 | |
| RSL_RECOVERY_ACTION_NOT_ALLOWED | 409 | Bù trừ sau SWAP |
| GEN_IDEMPOTENCY_KEY_REQUIRED | 400 | |
| GEN_IDEMPOTENCY_KEY_REUSED | 422 | Cùng key khác payload |
| RSL_VERSION_CONFLICT | 409 | `If-Match` lệch |
| RSL_FORBIDDEN | 403 | Trong scope nhưng thiếu quyền hành động (tài nguyên ngoài scope trả 404) |
| RSL_INVALID_QUERY | 422 | Tham số tìm kiếm sai |
| RSL_TRANSFER_LIMIT_REACHED | 409 | Chuỗi vé đã đạt số lần đổi chủ tối đa (BR-RSL-037) |
| RSL_TICKET_TYPE_NOT_TRANSFERABLE | 409 | Hạng vé bị cấm hoặc vé mời/nội bộ (BR-RSL-039) |
| RSL_ACCOUNT_RESTRICTED | 403 | Tài khoản đang bị hạn chế bán/mua lại (BR-RSL-042) |
| RSL_POLICY_UNAVAILABLE | 503 | Không đọc được chính sách chuyển nhượng (fail-closed, BR-RSL-036) |
| RSL_TRANSFER_POLICY_INVALID | 422 | Cấu hình chuyển nhượng ngoài giới hạn hoặc hạng vé không thuộc sự kiện |
| RSL_RISK_CASE_NOT_FOUND | 404 | |
| RSL_RISK_CASE_INVALID_STATE | 409 | Hành động không hợp lệ với trạng thái hồ sơ |
| RSL_RISK_CASE_ALREADY_OPEN | 409 | Người dùng đã có hồ sơ chưa kết thúc |
| RSL_INVALID_RESTRICTION | 422 | `restriction`/`restrictedUntil` thiếu hoặc ngoài khoảng |
| RSL_TRANSACTION_UNDER_REVIEW | 409 | Giao dịch đang bị giữ xét duyệt — không hủy/không mở tranh chấp được đến khi hồ sơ kết thúc |

## 4. WebSocket (`/ws`)

| Event | Kênh | Payload | Người nhận |
|---|---|---|---|
| `resale.listing_updated` | `performance:{id}:resale` | `{ listingId, status, priceVnd }` | Người đang xem marketplace suất diễn |
| `resale.transaction_updated` | `user:{id}` | `{ transactionId, status, newTicketId? }` | Buyer/seller |
| `resale.saga_stuck` | `ops:resale` | `{ transactionId, sagaStep, lastErrorCode }` | Operator |
| `resale.risk_case_opened` | `admin:resale` | `{ caseId, score, status }` | Admin đang mở SCR-RSL-013 |

## 5. Domain events

| Event | Loại | Payload chính | Consumer |
|---|---|---|---|
| `resale.listing.created` | Canonical, publish | listingId, ticketId, performanceId, priceVnd | AIM (dữ liệu), báo cáo |
| `resale.listing.sold` | Canonical, publish | listingId, transactionId, oldTicketId, newTicketId | Notification, AIM, TTM |
| `resale.listing.cancelled` | Canonical, publish | listingId, reason | Notification |
| `resale.listing.reserved` | Canonical (đặc tả v2), publish | listingId, transactionId, performanceId, reservedUntil | Notification (người bán), AIM |
| `resale.transaction.completed` | Canonical (đặc tả v2), publish khi `TRANSFERRED` | transactionId, listingId, oldTicketId, newTicketId, amountVnd, performanceId | Notification, AIM, TTM, MOD-09 (thống kê chuyển nhượng) |
| `resale.listing.expired`, `resale.transaction.escrowed`, `resale.transaction.settled`, `resale.transaction.refunded`, `resale.transaction.compensated`, `resale.transaction.failed`, `resale.transaction.expired`, `resale.dispute.opened`, `resale.dispute.resolved`, `resale.policy.updated`, `resale.saga.stuck`, `resale.risk_case.opened`, `resale.risk_case.resolved`, `resale.transaction.review_held` | Nội bộ module | id, trạng thái, lý do | TTM (truy vết), OPS (cảnh báo) |
| Consumed | `payment.payment.succeeded`, `payment.payment.failed`, `payment.refund.succeeded`, `payment.refund.failed`, `ticket.ticket.revoked`, `ticket.ticket.checked_in`, `catalog.performance.cancelled`, `catalog.event.cancelled`, `catalog.event.postponed`, `catalog.performance.postponed`, `identity.user.locked`, `identity.approval.approved`, `identity.approval.rejected` (subject `RESALE_DISPUTE_REFUND`), `ml.anomaly.detected`, `access.risk.flagged`, `ticket.ticket.issued` (tín hiệu `FAST_RELIST`) | | |

## 6. Service interface nội bộ (không phải REST)

| Interface | Chiều | Mục đích |
|---|---|---|
| `TicketService.lock(ticketId, reason, ref)` / `unlock(ticketId, ref)` / `reissueForResale(oldTicketId, buyerId, txId)` | RSL → TKT | FEAT-RSL-004, 007..009 |
| `PaymentService.create(referenceType, referenceId, amount, method, key)` | RSL → PAY | FEAT-RSL-006 |
| `LedgerService.post(entry, key)`, `RefundService.refundFromEscrow(txId, amount, key)` | RSL → PAY | FEAT-RSL-005, 011, 012 |
| `ResaleService.suspendForIncident(ticketIds, incidentId)` | RCV → RSL | BR-RSL-028 |
| `EventPolicyService.get/update(eventId, keys)` | RSL → EVT | FEAT-RSL-003, 015 |
| `TransferPolicyService.evaluate(ticketId, action, actorUserId)` | TKT → RSL | FEAT-RSL-013, 015 — MOD-09 gọi trước chuyển nhượng/tặng (WF17, WF18) |
| `ResaleDisputeService.openFromSupportCase(supportCaseId, transactionId, side)` | TKT (Customer Support) → RSL | FEAT-RSL-011, BR-RSL-045 |
| `SupportCaseService.linkResolution(supportCaseId, disputeId, outcome)` | RSL → TKT | Báo kết quả tranh chấp về yêu cầu hỗ trợ |
| `ApprovalService.request(subjectType, subjectId, payload)` | RSL → ACC | BR-RSL-046 |

# API Specification — MOD-07 Dynamic Pricing Engine (PRC)

> Quy ước: [api-conventions.md](../../10-api/api-conventions.md), [error-codes.md](../../10-api/error-codes.md). Base `/api/v1`, camelCase, RFC 9457 + `code` `PRC_*`, tiền là số nguyên VND, tỉ lệ là basis point.
> **Mọi API: `Planned` — ⬜ Not Started.** API-PRC-023…025 là service interface nội bộ (in-process, gọi trong transaction của BKG); API-PRC-037 là consumer nội bộ.
> **ADR-014:** API-PRC-005 (duyệt bảng giá) → engine phê duyệt MOD-01; API-PRC-013…022 (cấu hình khuyến mãi, phát mã, voucher của tôi, báo cáo khuyến mãi) → MOD-02 §2.7 Promotion Management. Các mã được giữ, đánh dấu `Deprecated`, không tái sử dụng.

## 1. Danh sách

| API | Method | Endpoint | Auth | Permission | Feature |
|---|---|---|---|---|---|
| API-PRC-001 | POST | `/performances/{performanceId}/price-tables` | JWT | PERM-PRC-002 | FEAT-PRC-001 |
| API-PRC-002 | GET | `/price-tables/{priceTableId}` | JWT | PERM-PRC-008 | FEAT-PRC-001 |
| API-PRC-003 | PATCH | `/price-tables/{priceTableId}` | JWT | PERM-PRC-003 | FEAT-PRC-001 |
| API-PRC-004 | POST | `/price-tables/{priceTableId}/publish` | JWT | PERM-PRC-004 | FEAT-PRC-001, 005 |
| API-PRC-005 | POST | `/price-tables/{priceTableId}/approval` | JWT | PERM-PRC-005 | FEAT-PRC-005 — **Deprecated (ADR-014) → engine phê duyệt MOD-01** (PRC phản ứng qua API-PRC-037) |
| API-PRC-006 | POST | `/price-tables/{priceTableId}/rules` | JWT | PERM-PRC-006 | FEAT-PRC-009, 011, 012, 015, 016 (loại `TIME`/`INVENTORY`/`DEMAND`: Deprecated → API-PRC-026) |
| API-PRC-007 | PATCH | `/price-rules/{ruleId}` | JWT | PERM-PRC-006 | FEAT-PRC-009, 011, 012, 015, 016 |
| API-PRC-008 | GET | `/performances/{performanceId}/prices` | Không | PERM-PRC-001 | FEAT-PRC-001, 007, 009, 011, 012, 015, 016 |
| API-PRC-009 | GET | `/performances/{performanceId}/price-history` | Tùy chọn | PERM-PRC-008 / PERM-PRC-009 | FEAT-PRC-007 |
| API-PRC-010 | POST | `/price-quotes` | JWT | PERM-PRC-010 | FEAT-PRC-006, 008, 013, 014, 021 |
| API-PRC-011 | POST | `/performances/{performanceId}/pricing-freeze` | JWT | PERM-PRC-007 | FEAT-PRC-002…004 |
| API-PRC-012 | DELETE | `/performances/{performanceId}/pricing-freeze` | JWT | PERM-PRC-007 | FEAT-PRC-002…004 |
| API-PRC-013 | POST | `/promotions` | JWT | PERM-PRC-011 | FEAT-PRC-008…013 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-014 | GET | `/promotions/{promotionId}` | JWT | PERM-PRC-019 | FEAT-PRC-008…013 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-015 | PATCH | `/promotions/{promotionId}` | JWT | PERM-PRC-012 | FEAT-PRC-008…013 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-016 | POST | `/promotions/{promotionId}/submit` | JWT | PERM-PRC-012 | FEAT-PRC-008…012 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-017 | POST | `/promotions/{promotionId}/approval` | JWT | PERM-PRC-013 | FEAT-PRC-008…012 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-018 | POST | `/promotions/{promotionId}/suspend` | JWT | PERM-PRC-014 | FEAT-PRC-008…012 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-019 | POST | `/promotions/{promotionId}/resume` | JWT | PERM-PRC-014 | FEAT-PRC-008…012 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-020 | POST | `/promotions/{promotionId}/vouchers` | JWT | PERM-PRC-015 | FEAT-PRC-008 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-021 | GET | `/me/vouchers` | JWT | PERM-PRC-017 | FEAT-PRC-008 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-022 | GET | `/promotions/{promotionId}/report` | JWT | PERM-PRC-018 | FEAT-PRC-008…012 — **Deprecated (ADR-014) → MOD-02 §2.7** |
| API-PRC-023 | internal | `PricingService.lockPrices` / `attachOrderSnapshot` / `consumeLocks` / `releaseLocks` | Service | — | FEAT-PRC-006, 009, 011, 012, 016, 020 |
| API-PRC-024 | internal | `PricingService.applyOffers` | Service | — | FEAT-PRC-008, 013, 014 |
| API-PRC-025 | internal | `PricingService.commitOffers` / `releaseOffers` | Service (event consumer) | — | FEAT-PRC-008 |
| API-PRC-026 | POST | `/performances/{performanceId}/pricing-policies` | JWT | PERM-PRC-021 | FEAT-PRC-002…004, 017…019 |
| API-PRC-027 | GET | `/pricing-policies/{policyId}` | JWT | PERM-PRC-025 | FEAT-PRC-017 |
| API-PRC-028 | PATCH | `/pricing-policies/{policyId}` | JWT | PERM-PRC-021 | FEAT-PRC-002…004, 017…019 |
| API-PRC-029 | POST | `/pricing-policies/{policyId}/submit` (và `DELETE …/submit` để rút) | JWT | PERM-PRC-022 | FEAT-PRC-026 |
| API-PRC-030 | POST | `/pricing-policies/{policyId}/retire` | JWT | PERM-PRC-024 | FEAT-PRC-017 |
| API-PRC-031 | GET | `/performances/{performanceId}/price-adjustments` | JWT | PERM-PRC-026 | FEAT-PRC-007, 017…019 |
| API-PRC-032 | GET | `/pricing-analytics/policy-comparison` | JWT | PERM-PRC-027 | FEAT-PRC-022 |
| API-PRC-033 | POST | `/performances/{performanceId}/revenue-forecasts` | JWT | PERM-PRC-028 | FEAT-PRC-023 |
| API-PRC-034 | POST | `/performances/{performanceId}/price-simulations` | JWT | PERM-PRC-029 | FEAT-PRC-024 |
| API-PRC-035 | GET | `/performances/{performanceId}/pricing-analytics/conversion` | JWT | PERM-PRC-027 | FEAT-PRC-025 |
| API-PRC-036 | GET | `/orders/{orderId}/price-snapshot` | JWT | PERM-PRC-030 | FEAT-PRC-020 |
| API-PRC-037 | internal | `PricingApprovalConsumer.onApprovalDecided` | Service (event consumer) | — | FEAT-PRC-005, 026 |

## 2. Chi tiết REST

### API-PRC-001 — Tạo phiên bản bảng giá (DRAFT)
| Mục | Nội dung |
|---|---|
| Body | `{ ticketTierId, basePriceVnd, floorPriceVnd, ceilingPriceVnd, pricingMode: "STATIC"|"DYNAMIC", copyFromPriceTableId? }` hoặc sao chép cả suất: `{ copyFromPerformanceId }` → tạo DRAFT cho mọi hạng, trả `warnings[]` (rule tham chiếu khu/hàng/ghế không có trong sơ đồ đích) |
| Response | `201` `{ id, tableVersion, status: "DRAFT" }` |
| Validation | [validations.md](validations.md) §1 |
| BR | BR-PRC-002, BR-PRC-028 |
| Lỗi | 404 `GEN_NOT_FOUND` (suất diễn/hạng vé ngoài scope tổ chức); 403 `PRC_FORBIDDEN_SCOPE` (trong scope nhưng role thiếu quyền ghi bảng giá); 422 `PRC_PRICE_OUT_OF_BOUNDS`, `PRC_INVALID_BOUNDS`, `PRC_PRICE_POINT_INVALID` (khi sao chép, nếu không còn hạng nào hợp lệ) |
| Transaction | INSERT `price_tables` |

### API-PRC-002 — Xem phiên bản
`200` đầy đủ + rules. 404 `PRC_PRICE_TABLE_NOT_FOUND`.

### API-PRC-003 — Sửa DRAFT
`If-Match: <version>`. `200`. Lỗi 409 `PRC_PRICE_TABLE_IMMUTABLE`; 409 `PRC_VERSION_CONFLICT`; 422 như API-PRC-001.

### API-PRC-004 — Publish
| Mục | Nội dung |
|---|---|
| Body | `{ changeReason?: string(20..500) }` — bắt buộc khi thay phiên bản `PUBLISHED` của suất đang bán (BR-PRC-042) |
| Response | `200` `{ status: "PUBLISHED"|"PENDING_APPROVAL", priceVersion? }` |
| BR | BR-PRC-003, BR-PRC-013, BR-PRC-027, BR-PRC-042 |
| Lỗi | 409 `PRC_INVALID_STATE`; 422 `PRC_REASON_REQUIRED`; 429 `PRC_RATE_LIMITED` (`Retry-After`) |
| Phê duyệt | `PENDING_APPROVAL` → PRC gọi engine phê duyệt MOD-01 tạo request (subject `PRICE_TABLE`), lưu `approval_request_id`; kết quả qua API-PRC-037 |
| Idempotency | Publish lại phiên bản đã PUBLISHED → `200` trạng thái hiện tại |
| Transaction | status + bản cũ SUPERSEDED + `price_history` + outbox `pricing.price.changed` |

### API-PRC-005 — Duyệt bảng giá (Deprecated)
**Deprecated (ADR-014) → engine phê duyệt MOD-01.** Bản trước: body `{ decision: "APPROVE"|"REJECT", comment: string(≤ 1000; bắt buộc khi REJECT) }`. `200` `{ status }`. Lỗi 403 `PRC_SELF_APPROVAL_FORBIDDEN`; 409 `PRC_INVALID_STATE`.

### API-PRC-006 — Thêm rule
Body `{ ruleType, config }` với `ruleType` ∈ `ZONE`, `ROW`, `SEAT`, `SALES_PHASE`, `MEMBER`, `GROUP`, `EARLY_BIRD` (validation [validations.md](validations.md) §6). `TIME`/`INVENTORY`/`DEMAND`: Deprecated (ADR-014) → strategy trong chính sách (API-PRC-026). `201`. Lỗi 409 `PRC_PRICE_TABLE_IMMUTABLE`, `PRC_RULE_DUPLICATE`; 422 `PRC_RULE_OVERLAP`, `PRC_RULE_INVALID`, `PRC_PRICE_POINT_INVALID`, `PRC_SEAT_OVERRIDE_LIMIT`, `PRC_SALES_PHASE_INVALID`, `PRC_VARIANT_INVALID`.

Ví dụ:
`POST /api/v1/price-tables/0193.../rules`

```json
{"ruleType": "ROW",
  "config": { "rows": [ { "rowId": "0193...a1", "deltaBp": 500 },
                        { "rowId": "0193...a2", "deltaVnd": 50000 } ] } }
```

### API-PRC-007 — Sửa/tắt rule
Body `{ config?, enabled? }`. Như API-PRC-006.

### API-PRC-008 — Giá hiện hành công khai
`200`:
```json
{ "performanceId": "0193...",
  "tiers": [ { "ticketTierId": "0193...", "listPriceVnd": 1500000, "priceVersion": "0193...ph",
               "dynamic": true, "lastChangedAt": "2027-01-10T03:05:00Z", "frozen": false,
               "salesPhaseId": "0193...sp", "zones": [ { "zoneId": "0193...z1", "listPriceVnd": 1800000, "priceVersion": "0193...pz" } ],
               "variants": [ { "variant": "EARLY_BIRD", "listPriceVnd": 1350000, "remaining": 42, "validUntil": "2027-01-15T00:00:00Z" },
                             { "variant": "GROUP", "minQuantity": 4, "listPriceVnd": 1425000 } ] } ],
  "seatPricesUrl": "/api/v1/performances/0193.../prices?view=seats" }
```
`?view=seats` trả giá phân giải theo ghế (nén theo khu/hàng) cho tô màu sơ đồ (FEAT-PRC-015). Cache-Control `public, max-age=5`; cập nhật realtime qua WebSocket `price.changed`.

### API-PRC-009 — Lịch sử giá
Query `?ticketTierId=&from=&to=&cursor=&limit=`. Không có quyền nội bộ → bản công khai `{ at, ticketTierId, priceVnd, reasonGroup }`; có PERM-PRC-008 → thêm `oldPriceVnd`, `factors`, `actor`. Lỗi 422 `PRC_RANGE_TOO_LARGE`.

### API-PRC-010 — Báo giá
| Mục | Nội dung |
|---|---|
| Body | `{ performanceId, holdId?, seats?: [performanceSeatId], codes?: [string(≤ 3)] }` (holdId → dùng giá đã khóa) |
| Response | `200` `{ items:[{performanceSeatId?, zoneInventoryId?, listPriceVnd, priceSource:{pricePointKey, rowAdjusted, seatAdjusted}, variant?, salesPhaseId?, discountVnd, appliedPromotionId?}], applied:[{promotionId, name, discountVnd}], rejected:[{code?, promotionId?, reason}], fees:[{feeType, amountVnd, feePolicyVersion}], subtotalVnd, totalDiscountVnd, totalFeeVnd, totalVnd, searchMode, priceVersions, quoteHash }` — **không reserve** |
| BR | BR-PRC-001, BR-PRC-021…024, BR-PRC-041 |
| Lỗi | 422 `PRC_QUOTE_INVALID` (ghế khác performance); 429 `PRC_RATE_LIMITED`; 503 `GEN_SERVICE_UNAVAILABLE` (không tính được phí — không trả tổng thiếu phí) |
| Ghi chú | Phí do MOD-08 tính (port `FeeCalculator`, `fee_policies`); PRC chỉ ghép vào breakdown (FEAT-PRC-021). `quoteHash` = hash của breakdown, BKG so khi tạo đơn → `PRC_QUOTE_STALE` (409) nếu lệch |

### API-PRC-011 / API-PRC-012 — Đóng băng / gỡ đóng băng
011 body `{ reason: string(20..500), incidentRef? }` → `200` `{ frozen: true, frozenAt }`. 012 → `200` `{ frozen: false }`. Lỗi 422 `PRC_REASON_REQUIRED`; idempotent.

> **API-PRC-013 … API-PRC-022: Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Nội dung dưới giữ để truy vết, không triển khai ở PRC.

### API-PRC-013 — Tạo khuyến mãi
Body (ví dụ GROUP):
```json
{ "eventId": "0193...", "type": "GROUP", "name": "Đi nhóm tiết kiệm", "publicDescription": "Mua 4–6 vé giảm 5–8%",
  "scope": "ITEM", "benefitType": "PERCENT", "benefitValue": 500,
  "groupTiers": [ { "minQuantity": 4, "benefitValue": 500 }, { "minQuantity": 6, "benefitValue": 800 } ],
  "stackable": false, "exclusivityGroup": "VOLUME", "validFrom": "2027-01-05T00:00:00Z",
  "validUntil": "2027-02-01T00:00:00Z", "budgetVnd": 200000000, "maxPerUser": 2 }
```
`201` `{ id, status: "DRAFT" }`. Lỗi 422 `PRC_PROMOTION_INVALID`.

### API-PRC-014 / 015 — Xem / sửa
015: `If-Match`; DRAFT sửa tự do; ACTIVE chỉ `validUntil` sớm hơn, `quantityLimit`/`budgetVnd` nhỏ hơn nhưng ≥ đã dùng. Lỗi 409 `PRC_INVALID_STATE`, `PRC_VERSION_CONFLICT`; 422 `PRC_LIMIT_BELOW_USAGE`.

### API-PRC-016 — Submit
`200` `{ status: "SCHEDULED"|"PENDING_APPROVAL" }` (BR-PRC-026).

### API-PRC-017 — Duyệt khuyến mãi
Như API-PRC-005 cho promotion.

### API-PRC-018 / 019 — Đình chỉ / tiếp tục
018 body `{ reason: string(20..500) }`. Lỗi 403 (ngoài điều kiện role), 409 `PRC_INVALID_STATE`, 422 `PRC_REASON_REQUIRED`.

### API-PRC-020 — Phát mã voucher
Header `Idempotency-Key`. Body `{ count: 1..100000, prefix?: string(≤ 8), maxRedemptionsPerCode: ≥ 1, assignedUserIds?: uuid[] }`. `202` `{ jobId }` khi count > 1.000, `201` `{ codes[] }` khi nhỏ. Mã sinh ngẫu nhiên CSPRNG, bảng chữ không gây nhầm (bỏ O/0/I/1).

### API-PRC-021 — Voucher của tôi
`200` `{ items:[{ code, promotionName, validUntil, remaining, eventId }] }`.

### API-PRC-022 — Báo cáo khuyến mãi
`200` `{ reservedCount, committedCount, releasedCount, discountCommittedVnd, budgetUsedVnd, ordersWithPromotion, revenueAfterDiscountVnd, byPerformance[] }` (tổng hợp, không PII).

### API-PRC-026 — Tạo chính sách định giá (DRAFT)
| Mục | Nội dung |
|---|---|
| Body | `{ scope: { performanceId } | { eventId }, strategies:[{ type, config, enabled }], maxIncreaseRatioBp, maxStepRatioBp, minChangeIntervalSeconds, evaluationIntervalSeconds, effectiveFrom, effectiveUntil?, changeReason, copyFromPolicyId? }` |
| Response | `201` `{ id, policyVersion, status: "DRAFT" }` |
| Validation | [validations.md](validations.md) §7 |
| BR | BR-PRC-035, BR-PRC-036, BR-PRC-044 |
| Lỗi | 404 `GEN_NOT_FOUND`; 422 `PRC_POLICY_INVALID`, `PRC_INCREASE_CAP_EXCEEDED`, `PRC_INTERVAL_TOO_SHORT`, `PRC_RULE_OVERLAP` |
| Transaction | INSERT `pricing_policies`; audit |

Ví dụ:
`POST /api/v1/performances/0193.../pricing-policies`

```json
{"strategies": [
    { "type": "OCCUPANCY", "enabled": true, "config": { "occupancySteps": [ { "occupancyAtLeastBp": 5000, "multiplierBp": 10500 }, { "occupancyAtLeastBp": 8000, "multiplierBp": 11500 } ] } },
    { "type": "SLOW_ZONE_DISCOUNT", "enabled": true, "config": { "thresholdBp": 6000, "minHoursOnSale": 48, "stepBp": 500, "maxDiscountBp": 2000, "recoveryMarginBp": 500 } } ],
  "maxIncreaseRatioBp": 2000, "maxStepRatioBp": 1000, "minChangeIntervalSeconds": 1800, "evaluationIntervalSeconds": 300,
  "effectiveFrom": "2027-01-10T00:00:00Z", "changeReason": "Áp giá theo lấp đầy cho đợt bán công khai" }
```

### API-PRC-027 / API-PRC-028 — Xem / sửa chính sách
027: `200` đầy đủ + `approvalRequestId`, `lastSimulation?`. 028: `If-Match: <version>`; chỉ khi `DRAFT`. Lỗi 409 `PRC_POLICY_NOT_EDITABLE`, `PRC_VERSION_CONFLICT`; 422 như API-PRC-026.

### API-PRC-029 — Gửi duyệt / rút chính sách
`POST` body `{ submitNote?: string(≤ 1000) }` → `200` `{ status: "PENDING_APPROVAL", approvalRequestId }`; PRC tạo approval request ở engine MOD-01 (subject `PRICING_POLICY`) trong cùng transaction outbox. `DELETE …/submit` → `200` `{ status: "DRAFT" }` (hủy request). Idempotent: gửi lại khi đã `PENDING_APPROVAL` → `200` trạng thái hiện tại. Lỗi 409 `PRC_POLICY_NOT_EDITABLE`; 422 `PRC_POLICY_INVALID`. Kích hoạt trực tiếp không có API — chỉ qua phê duyệt (`PRC_POLICY_NOT_APPROVED` nếu nội bộ cố kích hoạt chính sách chưa `APPROVED`).

### API-PRC-030 — Ngừng chính sách
Body `{ reason: string(20..500) }` → `200` `{ status: "RETIRED" }`; giá giữ ở mức hiện hành, ghi `price_adjustments` lý do. Lỗi 409 `PRC_INVALID_STATE`; 422 `PRC_REASON_REQUIRED`. Idempotent.

### API-PRC-031 — Điều chỉnh giá và lý do
Query `?ticketTierId=&zoneId=&outcome=&from=&to=&cursor=&limit=`. `200` `{ items:[{ id, at, pricePointKey, oldPriceVnd, proposedPriceVnd, appliedPriceVnd?, outcome, reasonCode, changeReason?, policyId?, factors, actor? }], nextCursor }`. Lỗi 422 `PRC_RANGE_TOO_LARGE`.

### API-PRC-032 — So sánh chính sách
Query `?policyIds=a,b[,c,d]&metrics=&from=&to=`. `200` `{ policies:[{ policyId, activeFrom, activeTo, revenueVnd, tickets, avgPriceVnd, velocityPerHour, occupancyBp, holdToPaidBp, priceChanges, maxStepObservedBp, insufficientData }], deltas[] }`. Lỗi 404 `GEN_NOT_FOUND`; 422 `PRC_RANGE_TOO_LARGE`.

### API-PRC-033 — Dự báo doanh thu
Body `{ policyId?, horizon?, method?: "MODEL"|"BASELINE_EWMA" }` → `200` `{ method, modelVersion?, revenueP10Vnd, revenueP50Vnd, revenueP90Vnd, ticketsP50, assumptions[] }`. Lỗi 503 `PRC_FORECAST_UNAVAILABLE` (MOD-11 lỗi khi `method = MODEL`); 429 `PRC_RATE_LIMITED`. Không ghi dữ liệu giá.

### API-PRC-034 — Mô phỏng thay đổi giá
Body `{ policyId? | policyDraft?, baselinePolicyId?, signalSource: "HISTORICAL"|"SYNTHETIC", seed, from?, to? }` → `200` `{ pricePaths:[{ pricePointKey, points:[{at, priceVnd}] }], changesCount, maxStepObservedBp, estRevenueVnd, elasticityUsed?, seed }`. Lỗi 422 `PRC_SIMULATION_TOO_LARGE`, `PRC_POLICY_INVALID`. Tất định theo `seed`; không ghi bảng vận hành (BR-PRC-043).

### API-PRC-035 — Chuyển đổi theo giá
Query `?ticketTierId=&zoneId=&from=&to=&bandBp=`. `200` `{ bands:[{ priceFromVnd, priceToVnd, holds, paidOrders, conversionBp, insufficientData }], elasticity?, confidence? }`. Chỉ số tổng hợp, không PII.

### API-PRC-036 — Ảnh chụp giá của đơn
`200` `{ orderId, items:[{ orderItemId, performanceSeatId?, zoneInventoryId?, priceSource, priceTableVersion, salesPhaseId?, variant?, pricingPolicyId?, factors?, listPriceVnd, discounts:[{promotionId, name, amountVnd}], feeShares:[{feeType, amountVnd, feePolicyVersion}], paidAmountVnd }], capturedAt }`. Lỗi 404 `PRC_SNAPSHOT_NOT_FOUND` (đơn chưa có ảnh chụp) / `GEN_NOT_FOUND` (ngoài scope). Đọc bởi người không phải chủ đơn → audit.

## 3. Service interface nội bộ

| API | Chữ ký (TypeScript) | Ràng buộc |
|---|---|---|
| API-PRC-023 | `lockPrices(tx, { holdId, items: {holdItemId, quantity, performanceSeatId?, zoneInventoryId?, ticketTierId}[], salesPhaseId?, eligibility?: { membershipTier? }, expectedPriceVersions: Record<pricePointKey, priceHistoryId> }): { locks: {holdItemId, unitIndex, listPriceVnd, priceHistoryId, variant}[] }` — ném `PriceChangedError{ newPrices }`; `attachOrderSnapshot(tx, holdId, orderId, breakdown)` ghi ảnh chụp khi tạo đơn (FEAT-PRC-020); `consumeLocks(tx, holdId)` khi hold CONVERTED; `releaseLocks(tx, holdId)` trả suất Early Bird | Chạy trong transaction BKG; không I/O ngoài DB; `eligibility` là dữ kiện tư cách, không phải `userId` (BR-PRC-033) |
| API-PRC-024 | `applyOffers(tx, { orderId, holdId, userId, codes: string[], quoteHash? }): { items: {holdItemId, unitIndex, listPriceVnd, discountVnd, promotionId?}[], applied, rejected, totalDiscountVnd, searchMode }` — ném `QuoteStaleError` khi `quoteHash` lệch | Idempotent theo `orderId`; đọc khuyến mãi qua port đọc MOD-02 (`PromotionReadPort`); reserve `pricing_usage_counters`; ≤ 50 ms tìm kiếm |
| API-PRC-025 | `commitOffers(orderId, eventId)`; `releaseOffers(orderId, eventId)`; `reverseOffers(orderId, eventId)` | Consumer event; chuyển trạng thái có điều kiện |
| API-PRC-037 | `onApprovalDecided({ eventId, approvalRequestId, subjectType: "PRICE_TABLE"|"PRICING_POLICY", subjectId, decision, approverId, reason? })` | Consumer `identity.approval.approved/rejected`; inbox `processed_events`; chuyển có điều kiện `WHERE status='PENDING_APPROVAL' AND approval_request_id=$1`; kiểm tra `approverId ≠ submitted_by`; phát `pricing.policy.approved` qua outbox |

## 4. Domain events

| Event | Hướng | Payload |
|---|---|---|
| `pricing.price.changed` | Publish (canonical) | performanceId, ticketTierId, zoneId?, pricePointKey, oldPriceVnd, newPriceVnd, priceVersion, reason, policyId? |
| `pricing.policy.approved` | Publish (canonical, mới ở đặc tả v2) | policyId, policyVersion, performanceId?, eventId, approvalRequestId, approvedBy, effectiveFrom |
| `pricing.voucher.redeemed` | Publish (canonical) | promotionId, voucherId?, orderId, discountVnd |
| `pricing.price_table.published`, `pricing.pricing.frozen`, `pricing.pricing.unfrozen`, `pricing.policy.submitted`, `pricing.policy.rejected`, `pricing.policy.activated`, `pricing.policy.retired` | Publish (nội bộ module) | id, reason? |
| `pricing.promotion.activated`, `pricing.promotion.suspended`, `pricing.promotion.ended` | **Deprecated (ADR-014)** → MOD-02 phát `catalog.promotion.activated` (và các event khuyến mãi khác do MOD-02 định nghĩa) | — |
| `identity.approval.approved`, `identity.approval.rejected` | Consume (API-PRC-037) | approvalRequestId, subjectType, subjectId, decision, approverId, reason? |
| `catalog.sales_phase.opened`, `catalog.sales_phase.closed` | Consume | eventId, salesPhaseId — đổi giá theo đợt (FEAT-PRC-016) |
| `catalog.promotion.activated` | Consume | promotionId — làm mới cache ứng viên khuyến mãi |
| `catalog.performance.sales_opened` | Consume | performanceId — bắt đầu job đánh giá chính sách `ACTIVE` (WF-PRC-009) |
| `catalog.performance.postponed`, `catalog.performance.started` | Consume | Dịch đoạn `TIME_TO_EVENT`; dừng job khi suất bắt đầu |
| `venue.seat_map_version.published` | Consume | Kiểm tra rule ZONE/ROW/SEAT của phiên bản bảng giá DRAFT (EC-PRC-017) |
| `booking.hold.created/released/expired/converted` | Không consume (lock xử lý đồng bộ trong tx) | — |
| `booking.order.paid`, `booking.order.cancelled`, `booking.order.expired` | Consume | orderId |
| `payment.refund.succeeded` | Consume | orderId, refundType (để REVERSED khi `restore_on_refund`) |
| `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.event.completed`, `catalog.event.cancelled` | Consume | Dừng job; ARCHIVED |

## 5. WebSocket

| Event | Room | Payload |
|---|---|---|
| `price.changed` | `performance:{id}` | `{ ticketTierId, zoneId?, pricePointKey, listPriceVnd, priceVersion, earlyBirdRemaining? }` |
| `promotion.status_changed` | — | **Deprecated (ADR-014) → MOD-02** (trạng thái khuyến mãi). PRC chỉ phát số suất Early Bird còn lại qua `price.changed` |
| `price.adjustment_recorded` | `org:{organizationId}:pricing:{performanceId}` (Organizer/Operations Center) | `{ pricePointKey, outcome, oldPriceVnd, proposedPriceVnd, appliedPriceVnd?, reasonCode }` |

## 6. Mã lỗi `PRC_*` bổ sung ở đặc tả v2

| Mã | HTTP | Khi nào |
|---|---|---|
| `PRC_PRICE_POINT_INVALID` | 422 | Khu/hàng/ghế không thuộc phiên bản sơ đồ của suất |
| `PRC_SEAT_OVERRIDE_LIMIT` | 422 | Vượt `pricing.max_seat_overrides` |
| `PRC_SALES_PHASE_INVALID` | 422 | Đợt mở bán không thuộc sự kiện |
| `PRC_VARIANT_INVALID` | 422 | Cấu hình biến thể giá sai |
| `PRC_POLICY_INVALID` | 422 | Cấu hình chính sách/strategy sai |
| `PRC_INCREASE_CAP_EXCEEDED` | 422 | Giới hạn tăng vượt mức nền tảng |
| `PRC_INTERVAL_TOO_SHORT` | 422 | Khoảng cách tối thiểu dưới mức nền tảng |
| `PRC_POLICY_NOT_EDITABLE` | 409 | Sửa/gửi chính sách không ở `DRAFT` |
| `PRC_POLICY_NOT_APPROVED` | 409 | Kích hoạt chính sách chưa được duyệt |
| `PRC_ORDER_PRICE_IMMUTABLE` | 409 | Cố thay đổi giá đơn đã xác nhận |
| `PRC_QUOTE_STALE` | 409 | Breakdown khi tạo đơn khác báo giá khách đã xác nhận |
| `PRC_SNAPSHOT_NOT_FOUND` | 404 | Đơn chưa có ảnh chụp giá |
| `PRC_FORECAST_UNAVAILABLE` | 503 | Dịch vụ dự báo MOD-11 lỗi |
| `PRC_SIMULATION_TOO_LARGE` | 422 | Kịch bản mô phỏng vượt giới hạn mô phỏng nhanh |

### Đối soát API-PRC-023/024/036

Mỗi holdItemId trỏ tới một ghế hoặc một khu đứng (XOR). BKG truyền quantity đã kiểm tra. PRC mở rộng thành quantity khóa theo unitIndex từ 1 đến quantity, với ghế đánh số chỉ có 1. attachOrderSnapshot ghép từng cặp (holdItemId, unitIndex) với đúng một orderItemId trong breakdown, không ghép theo zoneInventoryId hoặc thứ tự response. Lấy giá theo khu và hạng, không áp phụ phí theo hàng hoặc ghế cho vé đứng. Mọi item cần lock ACTIVE, kể cả khi tắt giá động. Không gửi giá client làm căn cứ thu.

Ví dụ một item 100.000 VND giảm 15.000, phí được phân bổ 3.000. Breakdown trước phí là 85.000, BKG ghi final_amount 88.000. Khi mua hai item như vậy PAY thu 176.000 đúng một lần. Nếu lý do không hoàn phí, cơ sở trước phí hủy của một item là 85.000, nếu hoàn cả phí là 88.000. Áp BR-PAY-020 và kiểm phần đã hoàn trước khi tạo yêu cầu. Kiểm thử thêm phân bổ lẻ 1 VND, tổng sau phân bổ phải khớp đơn theo BR-PRC-029.

Với khóa FREE của BR-EVT-048, API-PRC-023 lấy hạng từ EVT qua dữ liệu server, không yêu cầu expectedPriceVersions cho điểm FREE. Trả variant FREE, listPriceVnd 0 và priceHistoryId null. Snapshot API-PRC-036 có priceTableVersion null trong nhánh này. Với mọi loại, paidAmountVnd tương ứng final_amount của BKG đã gồm phí.

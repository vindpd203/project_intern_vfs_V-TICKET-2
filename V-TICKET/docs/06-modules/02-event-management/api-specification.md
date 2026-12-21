# API Specification — MOD-02 EVT

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `code` `EVT_*`. Tất cả API: **⬜ Planned**.
> Tất cả API thuộc Phase 1 (đặc tả v2); màn hình gọi API thuộc Customer Portal, Organizer Portal hoặc Admin Portal (xem [ui-ux.md](ui-ux.md)).
> Auth: `Bearer` (JWT, MOD-01) hoặc `None` (công khai). Thời gian ISO 8601 có offset; lưu UTC.
> `Idempotency-Key` bắt buộc cho API-EVT-011 (khởi tạo hủy — kích hoạt hoàn tiền hàng loạt), API-EVT-024, API-EVT-073 (phát hành vé mời — tạo đơn 0 đồng) và API-EVT-085 (phát hành mã voucher); các API đổi trạng thái khác idempotent nhờ update có điều kiện. Sửa tài nguyên dùng `If-Match: <version>` (428 nếu thiếu).

## 1. Danh mục API

### 1.1. Sự kiện & vòng đời

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-001 | `POST /events` | Bearer | PERM-EVT-002 | `{title, slug?, category, description, coverImageUrl?, venueId, ageRestriction?}` | 201 `{id, slug, status, version}` | BR-EVT-001, BR-EVT-011, BR-EVT-026 | 403 `EVT_ORGANIZATION_NOT_ACTIVE`, 404, 422 | 1 TX | ⬜ Planned |
| API-EVT-002 | `GET /events/{eventId}` | Bearer | PERM-EVT-012 / 013 | — | 200 sự kiện đầy đủ + `editability{field: allowed}` + `checklist` | BR-EVT-004 | 404 (cả khi ngoài scope) | Read | ⬜ Planned |
| API-EVT-003 | `PATCH /events/{eventId}` | Bearer | PERM-EVT-003 | `If-Match`; trường cần sửa | 200 + `changeImpact` | BR-EVT-004, BR-EVT-025, BR-EVT-027 | 409 `EVT_VERSION_CONFLICT`, 409 `EVT_EDIT_RESTRICTED` | 1 TX + outbox | ⬜ Planned |
| API-EVT-004 | `POST /events/{eventId}/copy` | Bearer | PERM-EVT-004 | `{title, venueId?, includeTiers, includePolicies, includePhaseTemplates}` | 201 `{id, warnings[]}` | BR-EVT-021 | 404, 422 | 1 TX | ⬜ Planned |
| API-EVT-005 | `POST /events/{eventId}/submit` | Bearer | PERM-EVT-005 | `{note?}` | 200 `{status:"PENDING_REVIEW"}` | BR-EVT-001, BR-EVT-002 | 422 `EVT_SUBMISSION_INCOMPLETE` (+`checklist`), 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-006 | `GET /admin/events/review-queue` | Bearer | PERM-EVT-006 | `?cursor&limit&sort=salesStart` | 200 `{items:[{eventId, title, organizationName, firstSalesAt, submittedAt}], nextCursor}` | — | 403 | Read | ⬜ Planned |
| API-EVT-007 | `POST /admin/events/{eventId}/decision` | Bearer | PERM-EVT-006 | `{decision:"APPROVE"\|"REJECT", reason?, reviewedVersion}` | 200 `{status}` | BR-EVT-003, BR-EVT-020 | 403 `EVT_CONFLICT_OF_INTEREST`, 409 `EVT_INVALID_STATE_TRANSITION`, 422 `EVT_REASON_REQUIRED` | 1 TX + outbox | ⬜ Planned |
| API-EVT-008 | `POST /events/{eventId}/publish` | Bearer | PERM-EVT-007 | `{publishAt?}` | 200 `{status, publicUrl}` / 202 (hẹn giờ) | BR-EVT-001, BR-EVT-014 | 409, 403 | 1 TX + outbox | ⬜ Planned |
| API-EVT-009 | `POST /events/{eventId}/postpone` | Bearer | PERM-EVT-008 | `{reason, performanceIds?}` | 200 `{status:"POSTPONED"}` | BR-EVT-016, BR-EVT-030 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-010 | `POST /events/{eventId}/reschedule` | Bearer | PERM-EVT-008 | `{performances:[{performanceId, startAt, endAt, doorsOpenAt?}]}` | 200 `{status, refundDeadline}` | BR-EVT-006, BR-EVT-007, BR-EVT-016 | 422 `EVT_RESCHEDULE_VENUE_CHANGE`, 409 `EVT_VENUE_SCHEDULE_CONFLICT` | 1 TX + outbox | ⬜ Planned |
| API-EVT-011 | `POST /events/{eventId}/cancellation-requests` | Bearer | PERM-EVT-009 | header `Idempotency-Key`; `{reason, confirmationText, performanceIds?}` | 200 `{status:"CANCELLED"}` hoặc 202 `{requestId, status:"PENDING_APPROVAL", paidOrderCount, expectedRefundVnd}` | BR-EVT-017, BR-EVT-018 | 422 `EVT_CONFIRMATION_MISMATCH`, 409 `EVT_CANCELLATION_PENDING`, 400 thiếu key | 1 TX + outbox | ⬜ Planned |
| API-EVT-012 | `POST /admin/event-cancellation-requests/{requestId}/decision` | Bearer | PERM-EVT-010 | `{decision:"APPROVE"\|"REJECT", reason?}` | 200 `{status}` | BR-EVT-003, BR-EVT-017, BR-EVT-018 | 403 `EVT_SELF_APPROVAL_FORBIDDEN`, 403 `EVT_CONFLICT_OF_INTEREST`, 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-013 | `POST /performances/{performanceId}/complete` | Bearer | PERM-EVT-011 | — | 200 `{status:"COMPLETED", eventStatus}` | BR-EVT-019, BR-EVT-030 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-041 | `GET /events` | Bearer | PERM-EVT-012 / 013 | `?organizationId&status&from&to&cursor&limit` | 200 danh sách | — | 403 | Read | ⬜ Planned |

### 1.2. Danh mục công khai

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-014 | `GET /catalog/events` | None | PERM-EVT-001 | `?province&category&from&to&q&cursor&limit≤50` | 200 `{items:[{slug, title, coverImageUrl, venueName, province, firstStartAt, minPriceVnd, salesState}], nextCursor}`; `Cache-Control: public, max-age=30` | BR-EVT-014 | 422 | Read (cache) | ⬜ Planned |
| API-EVT-015 | `GET /catalog/events/{slug}` | None | PERM-EVT-001 | — | 200 `{event, performances:[{id, startAt, status, salesState, nextPhaseStartsAt, soldOut}], tiers:[{code, name, priceVnd, color}], refundPolicyText, postponement?}` | BR-EVT-014 | 404 `EVT_NOT_FOUND` | Read (cache 10s) | ⬜ Planned |

### 1.3. Địa điểm

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-016 | `POST /venues` | Bearer | PERM-EVT-014 | `{organizationId, name, address, geo?, referenceCapacity, accessibilityFeatures[], gates[]}` | 201 venue | BR-EVT-001, BR-EVT-024 | 403, 422 | 1 TX | ⬜ Planned |
| API-EVT-017 | `GET /venues` | Bearer | PERM-EVT-015 | `?organizationId&status&cursor&limit` | 200 danh sách | — | 403 | Read | ⬜ Planned |
| API-EVT-018 | `PATCH /venues/{venueId}` | Bearer | PERM-EVT-014 | `If-Match`; trường cần sửa | 200 | BR-EVT-024 | 409 | 1 TX | ⬜ Planned |
| API-EVT-019 | `POST /venues/{venueId}/archive` | Bearer | PERM-EVT-014 | — | 200 `{status:"ARCHIVED"}` | BR-EVT-024 | 409 `EVT_VENUE_IN_USE` | 1 TX | ⬜ Planned |

### 1.4. Suất diễn & điều khiển bán

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-020 | `POST /events/{eventId}/performances` | Bearer | PERM-EVT-016 | `{label?, startAt, endAt, doorsOpenAt?, seatMapVersionId}` | 201 performance | BR-EVT-006, BR-EVT-007, BR-EVT-008, BR-EVT-026 | 409 `EVT_VENUE_SCHEDULE_CONFLICT`, 422 `EVT_SEAT_MAP_NOT_PUBLISHED`, 422 `EVT_LIMIT_EXCEEDED` | 1 TX, advisory lock venue | ⬜ Planned |
| API-EVT-021 | `PATCH /performances/{performanceId}` | Bearer | PERM-EVT-016 | `If-Match`; `{label?, startAt?, endAt?, doorsOpenAt?, seatMapVersionId?}` | 200 | BR-EVT-004, BR-EVT-008 | 409 `EVT_SEAT_MAP_LOCKED`, 409 `EVT_EDIT_RESTRICTED` | 1 TX | ⬜ Planned |
| API-EVT-022 | `DELETE /performances/{performanceId}` | Bearer | PERM-EVT-016 | — | 204 | BR-EVT-029 | 409 `EVT_DELETE_NOT_ALLOWED` | 1 TX | ⬜ Planned |
| API-EVT-023 | `POST /performances/{performanceId}/postpone` | Bearer | PERM-EVT-008 | `{reason}` | 200 | BR-EVT-016 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-024 | `POST /performances/{performanceId}/cancellation-requests` | Bearer | PERM-EVT-009 | header `Idempotency-Key`; `{reason, confirmationText}` | 200 / 202 như API-EVT-011 | BR-EVT-017, BR-EVT-018, BR-EVT-030 | như API-EVT-011 | 1 TX + outbox | ⬜ Planned |
| API-EVT-025 | `POST /performances/{performanceId}/sales/pause` | Bearer | PERM-EVT-018 / 019 | `{reason, emergency:boolean, incidentId?}` | 200 `{status:"SALES_PAUSED", pauseReason}` | BR-EVT-023 | 422 `EVT_REASON_REQUIRED`, 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-026 | `POST /performances/{performanceId}/sales/resume` | Bearer | PERM-EVT-018 | `{note?}` | 200 `{status:"ON_SALE"}` | BR-EVT-014, BR-EVT-023 | 409 (không có phase ACTIVE / có yêu cầu hủy PENDING) | 1 TX + outbox | ⬜ Planned |
| API-EVT-027 | `POST /performances/{performanceId}/sales/close` | Bearer | PERM-EVT-018 | `{reason}` | 200 `{status:"SALES_CLOSED"}` | BR-EVT-025 | 409 | 1 TX + outbox | ⬜ Planned |

### 1.5. Hạng vé, số lượng, chính sách, đợt mở bán

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-028 | `POST /events/{eventId}/ticket-tiers` | Bearer | PERM-EVT-020 | `{code, name, priceVnd, color, description?, sortOrder}` | 201 tier | BR-EVT-026, BR-EVT-027 | 409 trùng `code`, 422 | 1 TX | ⬜ Planned |
| API-EVT-029 | `PATCH /ticket-tiers/{tierId}` | Bearer | PERM-EVT-020 | `If-Match`; `{name?, priceVnd?, color?, description?}` | 200 + `priceAppliesFrom` | BR-EVT-004, BR-EVT-027 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-030 | `DELETE /ticket-tiers/{tierId}` | Bearer | PERM-EVT-020 | — | 204 hoặc 200 ARCHIVED | BR-EVT-004 | 409 `EVT_TIER_IN_USE` | 1 TX | ⬜ Planned |
| API-EVT-031 | `PUT /performances/{performanceId}/tier-allocations` | Bearer | PERM-EVT-020, PERM-EVT-021 | `If-Match`; `{allocations:[{targetType, targetId, ticketTierId, gaCapacity?}], quotas:[{ticketTierId, saleCap?}], holdback:{add[], remove[], reason}}` | 200 `{resolved:{tierId: seatCount}, unassignedSeatCount, inventorySummary}` | BR-EVT-009, BR-EVT-010 | 422 `EVT_TIER_CONFLICT`, 409 `EVT_CAPACITY_BELOW_COMMITTED` (+`conflictingSeatIds`), 503 `EVT_INVENTORY_SERVICE_UNAVAILABLE` | Gọi BKG + 1 TX EVT (mâu thuẫn đã biết với [module-dependencies §6](../module-dependencies.md): EVT không phụ thuộc trực tiếp BKG; đổi sang port tồn kho do BKG cung cấp khi làm đổi hạng sau mở bán, TASK-039c; không ảnh hưởng lát cắt dọc) | ⬜ Planned |
| API-EVT-032 | `GET /performances/{performanceId}/inventory-summary` | Bearer | PERM-EVT-017 / 025 | — | 200 `{tiers:[{tierId, capacity, saleCap, available, held, sold, blocked}], asOf}` | BR-EVT-022 | 404 | Read (BKG) | ⬜ Planned |
| API-EVT-033 | `PUT /events/{eventId}/policies/sales` | Bearer | PERM-EVT-022 | `{holdTtlSeconds, orderMaxTickets, holdMaxActivePerUserPerPerformance, queueEnabled, allocationMode, orphanSeatPrevention}` | 200 `{policyVersionId, version}` | BR-EVT-005, BR-EVT-011, BR-EVT-015 | 422 `EVT_POLICY_OUT_OF_BOUNDS`, 409 `EVT_POLICY_FROZEN` | 1 TX + outbox | ⬜ Planned |
| API-EVT-034 | `PUT /events/{eventId}/policies/refund` | Bearer | PERM-EVT-022 | `{type, refundableUntilHours?, feePercent, refundReturnsInventory, appliesToExistingOrders}` | 200 `{policyVersionId, version}` | BR-EVT-005, BR-EVT-012 | 422 | 1 TX + outbox | ⬜ Planned |
| API-EVT-035 | `GET /events/{eventId}/policies` | Bearer | PERM-EVT-023 | `?kind&includeHistory` | 200 danh sách phiên bản | — | 404 | Read | ⬜ Planned |
| API-EVT-036 | `POST /performances/{performanceId}/sales-phases` | Bearer | PERM-EVT-024 | `{name, startsAt, endsAt, tierIds[], eligibility, presaleCode?, accessPolicyId?, perUserLimit, queueEnabled}` | 201 phase | BR-EVT-013, BR-EVT-026 | 422 `EVT_PHASE_OVERLAP`, 422 `EVT_PHASE_OUT_OF_RANGE` | 1 TX | ⬜ Planned |
| API-EVT-037 | `PATCH /sales-phases/{phaseId}` | Bearer | PERM-EVT-024 | `If-Match`; trường cần sửa | 200 | BR-EVT-013 | 409 (ACTIVE chỉ kéo dài) | 1 TX | ⬜ Planned |
| API-EVT-038 | `DELETE /sales-phases/{phaseId}` | Bearer | PERM-EVT-024 | — | 204 | BR-EVT-013 | 409 (không SCHEDULED) | 1 TX | ⬜ Planned |

### 1.6. Báo cáo

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-039 | `GET /events/{eventId}/reports/summary` | Bearer | PERM-EVT-025 / 026 | `?performanceId&groupBy=tier\|performance\|day` | 200 `{asOf, stale:boolean, rows:[...], refundProgress?:{total, succeeded, failed, pending}}` | BR-EVT-022 | 404 | Read (projection) | ⬜ Planned |
| API-EVT-040 | `POST /events/{eventId}/reports/exports` | Bearer | PERM-EVT-025 / 026 | `{format:"CSV", groupBy}` | 202 `{exportId}`; tải qua link ký hạn 24h | BR-EVT-022 | 429 (≤ 5 export/giờ) | Job | ⬜ Planned |

### 1.7. Khám phá, yêu thích, theo dõi, đăng ký mở bán (đặc tả v2)

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-042 | `GET /catalog/home` | None | PERM-EVT-001 | `?province` | 200 `{sections:[{code:"FEATURED"\|"ON_SALE"\|"SALE_SOON"\|"UPCOMING"\|"BY_PROVINCE", items:[thẻ sự kiện như API-EVT-014]}], asOf}`; `Cache-Control: public, max-age=30` | BR-EVT-036 | 422 | Read (cache) | ⬜ Planned |
| API-EVT-043 | `PUT /admin/events/{eventId}/featured` | Bearer | PERM-EVT-027 | `{featured:boolean, rank?:1..12, featuredUntil?}` | 200 `{eventId, featuredRank, featuredUntil}` | BR-EVT-036 | 409 `EVT_FEATURE_NOT_ALLOWED`, 422 `EVT_FEATURED_LIMIT_EXCEEDED` | 1 TX + audit | ⬜ Planned |
| API-EVT-044 | `PUT /me/event-favorites/{eventId}` | Bearer | PERM-EVT-028 | — | 200 `{eventId, createdAt}` (idempotent) | BR-EVT-038 | 404, 422 `EVT_FAVORITE_LIMIT_EXCEEDED` | 1 TX | ⬜ Planned |
| API-EVT-045 | `DELETE /me/event-favorites/{eventId}` | Bearer | PERM-EVT-028 | — | 204 (idempotent) | BR-EVT-038 | — | 1 TX | ⬜ Planned |
| API-EVT-046 | `GET /me/event-favorites` | Bearer | PERM-EVT-028 | `?cursor&limit≤50` | 200 `{items:[thẻ sự kiện], nextCursor}` | BR-EVT-036 | — | Read | ⬜ Planned |
| API-EVT-047 | `PUT /me/organizer-follows/{organizationId}` | Bearer | PERM-EVT-029 | — | 200 (idempotent) | BR-EVT-038 | 404, 422 `EVT_FAVORITE_LIMIT_EXCEEDED` | 1 TX | ⬜ Planned |
| API-EVT-048 | `DELETE /me/organizer-follows/{organizationId}` | Bearer | PERM-EVT-029 | — | 204 (idempotent) | BR-EVT-038 | — | 1 TX | ⬜ Planned |
| API-EVT-049 | `GET /me/organizer-follows` | Bearer | PERM-EVT-029 | `?cursor&limit≤50` | 200 `{items:[{organizationId, name, upcomingEventCount}], nextCursor}` | — | — | Read | ⬜ Planned |
| API-EVT-050 | `POST /me/sale-subscriptions` | Bearer | PERM-EVT-030 | `{eventId, performanceId?}` | 201 `{id, status:"ACTIVE", nextPhaseStartsAt}`; 200 nếu đã có bản ghi ACTIVE | BR-EVT-039 | 404, 409 `EVT_SUBSCRIPTION_NOT_ALLOWED` | 1 TX | ⬜ Planned |
| API-EVT-051 | `DELETE /me/sale-subscriptions/{subscriptionId}` | Bearer | PERM-EVT-030 | — | 204 | BR-EVT-039 | 404 | 1 TX | ⬜ Planned |
| API-EVT-052 | `GET /me/sale-subscriptions` | Bearer | PERM-EVT-030 | `?status&cursor&limit≤50` | 200 danh sách | — | — | Read | ⬜ Planned |

### 1.8. Nội dung và danh mục sự kiện

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-053 | `POST /events/{eventId}/media` | Bearer | PERM-EVT-031 | `{type:"BANNER"\|"POSTER"\|"VIDEO"\|"GALLERY", url, altText?, isPrimary?, sortOrder}` | 201 media | BR-EVT-040 | 422 `EVT_MEDIA_LIMIT_EXCEEDED`, 422 `EVT_MEDIA_INVALID_SOURCE` | 1 TX + outbox `catalog.event.updated` | ⬜ Planned |
| API-EVT-054 | `PATCH /event-media/{mediaId}` | Bearer | PERM-EVT-031 | `{altText?, isPrimary?, sortOrder?}` | 200 | BR-EVT-040 | 404, 422 | 1 TX | ⬜ Planned |
| API-EVT-055 | `DELETE /event-media/{mediaId}` | Bearer | PERM-EVT-031 | — | 204 | BR-EVT-002, BR-EVT-040 | 409 `EVT_EDIT_RESTRICTED` (banner chính duy nhất của sự kiện đã công khai) | 1 TX | ⬜ Planned |
| API-EVT-056 | `GET /catalog/categories` | None | PERM-EVT-001 | — | 200 cây danh mục `ACTIVE` | BR-EVT-041 | — | Read (cache) | ⬜ Planned |
| API-EVT-057 | `POST /admin/event-categories` | Bearer | PERM-EVT-032 | `{code, name, parentId?, sortOrder}` | 201 category | BR-EVT-041 | 409 `EVT_CATEGORY_CODE_TAKEN`, 422 | 1 TX + audit | ⬜ Planned |
| API-EVT-058 | `PATCH /admin/event-categories/{categoryId}` | Bearer | PERM-EVT-032 | `If-Match`; `{name?, sortOrder?, status?}` | 200 + `usageCount` | BR-EVT-041 | 409 | 1 TX + audit | ⬜ Planned |
| API-EVT-059 | `PUT /events/{eventId}/artists` | Bearer | PERM-EVT-031 | `If-Match`; `{items:[{name, role:"ARTIST"\|"SPEAKER"\|"GUEST", bio?, imageUrl?, performanceIds[]?, sortOrder}]}` (thay toàn bộ) | 200 danh sách | BR-EVT-042 | 422 `EVT_LIMIT_EXCEEDED`, 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-060 | `PUT /events/{eventId}/sponsors` | Bearer | PERM-EVT-031 | `If-Match`; `{items:[{name, tier:"TITLE"\|"GOLD"\|"SILVER"\|"PARTNER", logoUrl, websiteUrl?, sortOrder}]}` | 200 danh sách | BR-EVT-042 | 422 `EVT_LIMIT_EXCEEDED` | 1 TX | ⬜ Planned |
| API-EVT-061 | `PUT /events/{eventId}/policies/terms` | Bearer | PERM-EVT-022 | `{termsMarkdown, minAge:0..21, ageVerification:"NONE"\|"SELF_DECLARE"\|"ID_AT_GATE", requireAcceptance:true}` | 200 `{policyVersionId, version}` | BR-EVT-005, BR-EVT-043 | 409 `EVT_EDIT_RESTRICTED`, 422 | 1 TX + outbox `catalog.policy.changed` | ⬜ Planned |

### 1.9. Cơ sở vật chất và lịch địa điểm

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-062 | `PUT /venues/{venueId}/zones` | Bearer | PERM-EVT-014 | `If-Match`; `{items:[{code, name, capacity, accessibleCapacity, status}]}` | 200 + `warnings[]` | BR-EVT-044 | 409 `EVT_ZONE_IN_USE`, 422 | 1 TX | ⬜ Planned |
| API-EVT-063 | `PUT /venues/{venueId}/gates` | Bearer | PERM-EVT-014 | `If-Match`; `{items:[{code, name, type:"ENTRY"\|"EXIT"\|"BOTH", zoneCodes[], accessible, status}]}` | 200 | BR-EVT-044 | 422 | 1 TX + outbox `catalog.venue.updated` | ⬜ Planned |
| API-EVT-064 | `PUT /venues/{venueId}/amenities` | Bearer | PERM-EVT-014 | `{items:[{type, name, zoneCode?, description?}]}` | 200 | BR-EVT-044 | 422 | 1 TX | ⬜ Planned |
| API-EVT-065 | `GET /venues/{venueId}/schedule` | Bearer | PERM-EVT-015 | `?from&to` (≤ 366 ngày) | 200 `{items:[{kind:"PERFORMANCE"\|"SETUP"\|"MAINTENANCE"\|"EXTERNAL_BOOKING"\|"HOLD", startAt, endAt, zoneCodes[], refId}]}` | BR-EVT-045 | 422 | Read | ⬜ Planned |
| API-EVT-066 | `POST /venues/{venueId}/schedule-entries` | Bearer | PERM-EVT-033 | `{type, startAt, endAt, zoneCodes[]?, note, acknowledgeImpact?}` | 201 entry + `impact{performances[], seatCount}` | BR-EVT-045 | 409 `EVT_VENUE_SCHEDULE_CONFLICT`, 409 `EVT_VENUE_MAINTENANCE_CONFLICT` | 1 TX, advisory lock venue | ⬜ Planned |
| API-EVT-067 | `DELETE /venue-schedule-entries/{entryId}` | Bearer | PERM-EVT-033 | — | 204 (chuyển `CANCELLED`) | BR-EVT-045 | 409 (mục đã kết thúc) | 1 TX | ⬜ Planned |
| API-EVT-068 | `GET /venues/{venueId}/availability` | Bearer | PERM-EVT-015 | `?startAt&endAt` | 200 `{available:boolean, conflicts[]}` | BR-EVT-007, BR-EVT-045 | 422 | Read | ⬜ Planned |

### 1.10. Suất diễn mở rộng, vé mời, tạm dừng cấp sự kiện, lưu trữ

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-069 | `POST /events/{eventId}/performances/bulk` | Bearer | PERM-EVT-016 | `{dateFrom, dateTo, weekdays[], startTimes[], durationMinutes, doorsOpenOffsetMinutes?, seatMapVersionId, dryRun?}` | 201 `{created:[performance]}` hoặc 200 `{preview:[...], conflicts[]}` khi `dryRun` | BR-EVT-006, BR-EVT-007, BR-EVT-026, BR-EVT-046 | 409 `EVT_BULK_SCHEDULE_CONFLICT` (+`conflicts[]`), 422 `EVT_LIMIT_EXCEEDED` | 1 TX all-or-nothing, advisory lock venue | ⬜ Planned |
| API-EVT-070 | `GET /performances/{performanceId}/impact` | Bearer | PERM-EVT-025 | — | 200 `{paidOrderCount, ticketCount, transferredTicketCount, checkedInCount, expectedRefundVnd, responses:{keep, refund, exchange, pending}, asOf}` (không PII) | BR-EVT-047 | 404 | Read (projection + BKG/TKT query) | ⬜ Planned |
| API-EVT-071 | `PUT /performances/{performanceId}/change-options` | Bearer | PERM-EVT-008 | `{options:["KEEP"\|"REFUND"\|"EXCHANGE"], exchangeTargetPerformanceIds[]?, responseDeadline}` | 200 | BR-EVT-012, BR-EVT-016, BR-EVT-047 | 422 `EVT_CHANGE_OPTION_INVALID`, 409 | 1 TX + outbox `catalog.performance.postponed` (cập nhật lựa chọn) | ⬜ Planned |
| API-EVT-072 | `PUT /performances/{performanceId}/invitation-pool` | Bearer | PERM-EVT-034 | `If-Match`; `{tierId, seatIds[]?, gaQuantity?}` | 200 `{reservedSeatCount, invitationQuota}` | BR-EVT-049 | 409 `EVT_INVITATION_SEAT_UNAVAILABLE` (+`conflictingSeatIds`), 422 `EVT_INVITATION_QUOTA_EXCEEDED`, 503 `EVT_INVENTORY_SERVICE_UNAVAILABLE` | Gọi BKG `reserveSeats` + 1 TX EVT | ⬜ Planned |
| API-EVT-073 | `POST /performances/{performanceId}/invitations` | Bearer | PERM-EVT-034 | header `Idempotency-Key`; `{items:[{recipientEmail, recipientName?, seatId?, tierId}] (≤ 200), message?}` | 202 `{batchId, invitations:[{id, status:"PENDING_ISSUE"}]}` | BR-EVT-049 | 422 `EVT_INVITATION_QUOTA_EXCEEDED`, 400 thiếu key | 1 TX + outbox `catalog.invitation.requested` | ⬜ Planned |
| API-EVT-074 | `GET /performances/{performanceId}/invitations` | Bearer | PERM-EVT-034 | `?status&cursor&limit≤50` | 200 danh sách (email che một phần) | — | 404 | Read | ⬜ Planned |
| API-EVT-075 | `POST /invitations/{invitationId}/revoke` | Bearer | PERM-EVT-034 | `{reason}` | 200 `{status:"REVOKED"}` | BR-EVT-049 | 409 `EVT_INVALID_STATE_TRANSITION` (sau `startAt` hoặc đã check-in) | 1 TX + outbox | ⬜ Planned |
| API-EVT-076 | `POST /events/{eventId}/sales/pause` | Bearer | PERM-EVT-018 / 019 | `{reason, emergency:boolean, incidentId?}` | 200 `{status:"SALES_PAUSED", pausedPerformanceIds[]}` | BR-EVT-031, BR-EVT-054 | 422 `EVT_REASON_REQUIRED`, 409 `EVT_INVALID_STATE_TRANSITION` | 1 TX + outbox | ⬜ Planned |
| API-EVT-077 | `POST /events/{eventId}/sales/resume` | Bearer | PERM-EVT-018 | `{note?}` | 200 `{status:"ON_SALE", resumedPerformanceIds[], skippedPerformanceIds[]}` | BR-EVT-054 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-078 | `POST /sales-phases/{phaseId}/close` | Bearer | PERM-EVT-024 | `{reason}` | 200 `{status:"ENDED", remainingByTier, rolledToPhaseId?}` | BR-EVT-053 | 409 `EVT_PHASE_NOT_ACTIVE`, 422 `EVT_REASON_REQUIRED` | 1 TX + outbox `catalog.sales_phase.closed` | ⬜ Planned |
| API-EVT-091 | `POST /performances/{performanceId}/seat-map-rebind` | Bearer | PERM-EVT-016 | `If-Match`; `{changeRequestId, newSeatMapVersionId}` | 200 `{status:"SALES_PAUSED", seatMapVersionId, seatMapReboundAt}` | BR-EVT-008, BR-EVT-062 | 409 `EVT_SEAT_MAP_LOCKED`, 409 `EVT_SEAT_MAP_REBIND_NOT_READY`, 503 `EVT_INVENTORY_SERVICE_UNAVAILABLE` | 1 TX + outbox `catalog.performance.seat_map_rebound`, sau đó gọi MOD-03 `confirmChangeApplied` | ⬜ Planned |
| API-EVT-090 | `POST /events/{eventId}/archive` | Bearer | PERM-EVT-011 | — | 200 `{status:"ARCHIVED"}` | BR-EVT-033 | 409 `EVT_INVALID_STATE_TRANSITION` | 1 TX + outbox `catalog.event.archived` | ⬜ Planned |

### 1.11. Chương trình khuyến mãi và voucher (cấu hình — thay thế cấu hình của FEAT-PRC-008)

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-EVT-079 | `POST /events/{eventId}/promotions` | Bearer | PERM-EVT-035 | `{name, description?, benefit:{type, value?, maxDiscountVnd?, tiers[]?}, audience:{type:"ALL"\|"GROUP"\|"MEMBER", minQuantity?, membershipTiers[]?}, scope:{performanceIds[]?, tierIds[]?}, validFrom, validUntil, usageLimitTotal?, usageLimitPerUser, budgetVnd?, stackable, exclusivityGroup?, codeMode:"NONE"\|"SHARED"\|"UNIQUE"}` | 201 `{id, status:"DRAFT", version}` | BR-EVT-055, BR-EVT-056, BR-EVT-057 | 422 `EVT_PROMOTION_INVALID`, 422 `EVT_PROMOTION_LIMIT_EXCEEDED` | 1 TX | ⬜ Planned |
| API-EVT-080 | `GET /events/{eventId}/promotions` | Bearer | PERM-EVT-035 / 037 | `?status&cursor&limit≤50` | 200 danh sách | — | 404 | Read | ⬜ Planned |
| API-EVT-081 | `GET /promotions/{promotionId}` | Bearer | PERM-EVT-035 / 036 / 037 | — | 200 chi tiết + `editability` + `usageSnapshot{redeemed, reserved, discountVnd}` (đọc PRC) | BR-EVT-055 | 404 | Read | ⬜ Planned |
| API-EVT-082 | `PATCH /promotions/{promotionId}` | Bearer | PERM-EVT-035 | `If-Match`; trường cần sửa | 200 | BR-EVT-055, BR-EVT-057 | 409 `EVT_PROMOTION_LOCKED`, 409 `EVT_PROMOTION_BUDGET_BELOW_USED`, 409 `EVT_VERSION_CONFLICT` | 1 TX + outbox `catalog.promotion.updated` | ⬜ Planned |
| API-EVT-083 | `POST /promotions/{promotionId}/submit` | Bearer | PERM-EVT-035 | — | 200 `{status:"SCHEDULED"\|"ACTIVE"}` hoặc 202 `{status:"PENDING_APPROVAL", approvalRequestId}` | BR-EVT-035, BR-EVT-059 | 422 `EVT_PROMOTION_INVALID`, 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-084 | `POST /promotions/{promotionId}/status` | Bearer | PERM-EVT-035 | `{action:"SUSPEND"\|"RESUME"\|"END"\|"CANCEL", reason}` | 200 `{status}` | BR-EVT-055 | 409 `EVT_INVALID_STATE_TRANSITION`, 422 `EVT_REASON_REQUIRED` | 1 TX + outbox | ⬜ Planned |
| API-EVT-085 | `POST /promotions/{promotionId}/vouchers` | Bearer | PERM-EVT-035 | header `Idempotency-Key`; `{mode:"SHARED", code}` hoặc `{mode:"UNIQUE", quantity≤10000, prefix?}` | 201 `{createdCount, sampleCodes[], exportId?}` | BR-EVT-055 | 409 `EVT_VOUCHER_CODE_TAKEN`, 400 thiếu key | 1 TX (lô > 1.000 mã: job) | ⬜ Planned |
| API-EVT-086 | `GET /promotions/{promotionId}/vouchers` | Bearer | PERM-EVT-035 | `?status&q&cursor&limit≤50` | 200 danh sách mã + lượt dùng (đọc PRC) | — | 404 | Read | ⬜ Planned |
| API-EVT-087 | `POST /vouchers/{voucherId}/disable` | Bearer | PERM-EVT-035 | `{reason}` | 200 `{status:"DISABLED"}` | BR-EVT-055 | 409 | 1 TX + outbox | ⬜ Planned |
| API-EVT-088 | `GET /promotions/{promotionId}/stats` | Bearer | PERM-EVT-037 | `?groupBy=day\|tier\|code` | 200 `{asOf, stale, redemptions, orders, discountVnd, revenueVnd, budgetUsedRatio, rows[]}` | BR-EVT-058 | 404 | Read (projection) | ⬜ Planned |
| API-EVT-089 | `GET /events/{eventId}/promotion-stats` | Bearer | PERM-EVT-037 | — | 200 `{asOf, stale, items:[{promotionId, name, status, redemptions, discountVnd, revenueVnd}]}` | BR-EVT-058 | 404 | Read (projection) | ⬜ Planned |

### 1.12. Mở rộng API hiện có theo đặc tả v2

| API | Thay đổi |
|---|---|
| Mở rộng API-EVT-001 / 003 | Bỏ `category`, `coverImageUrl`, `ageRestriction` (Deprecated (ADR-014) → `primaryCategoryId` + `secondaryCategoryIds[]` (BR-EVT-041), media API-EVT-053, điều khoản API-EVT-061); thêm `contentSections[]` (BR-EVT-040) |
| Mở rộng API-EVT-014 | Thêm `categoryIds`, `venueId`, `priceMin`, `priceMax`, `salesState`, `sort=relevance\|startAt\|priceAsc\|priceDesc\|newest` (BR-EVT-037); thẻ trả thêm `isFavorite` khi có Bearer |
| Mở rộng API-EVT-015 | Trả thêm `media[]`, `artists[]`, `sponsors[]`, `contentSections[]`, `terms{version, minAge, ageVerification}`, `venue{zones[], gates[], amenities[]}`, `share{url, ogImage}` (BR-EVT-060), `tiers[].kind`, `tiers[].rights` |
| Mở rộng API-EVT-028 / 029 | Thêm `kind`, `groupSize`, `eligibleMembershipTiers[]`, `availableFrom`, `availableUntil`, `quantityLimit`, `fallbackTierId`, `maxPerUser`, `rights{transferable, transferCutoffHours, resaleAllowed, refundOverride, validityType, validFrom?, validUntil?, maxEntries}` (BR-EVT-048, BR-EVT-050); lỗi 422 `EVT_TIER_KIND_INVALID` |
| Mở rộng API-EVT-031 | `quotas[]` thêm `listPriceVnd?` (BR-EVT-061) và `invitationQuota?` (BR-EVT-049) |
| Mở rộng API-EVT-033 | Thêm `maxTicketsPerUserPerPerformance` (mặc định 6), `maxTicketsPerUserPerEvent?` (BR-EVT-051) |
| Mở rộng API-EVT-036 / 037 | `eligibility` Deprecated (ADR-014) → `phaseType:"PRESALE"\|"PUBLIC"\|"MEMBER"\|"INVITE_CODE"`; `presaleCode` → `inviteCode`; thêm `tierQuotas:[{tierId, quantity}]`, `rolloverPolicy:"ROLL_TO_NEXT"\|"NONE"`, `eligibleMembershipTiers[]` (BR-EVT-052, BR-EVT-053); lỗi 422 `EVT_PHASE_QUOTA_INVALID` |
| Mở rộng API-EVT-006 | Deprecated (ADR-014) → hàng đợi duyệt của engine phê duyệt MOD-01 (lọc `subjectType=EVENT_REVIEW`); EVT cung cấp dữ liệu chi tiết qua API-EVT-002 |
| Mở rộng API-EVT-007 | Deprecated (ADR-014) → quyết định qua engine phê duyệt MOD-01; EVT tiêu thụ `identity.approval.approved` / `identity.approval.rejected` (BR-EVT-035) |
| Mở rộng API-EVT-012 | Deprecated (ADR-014) → quyết định qua engine phê duyệt MOD-01 (`subjectType=EVENT_CANCELLATION`) |

## 2. Ví dụ

### API-EVT-031 — Holdback xung đột với ghế đang giữ

`PUT /api/v1/performances/0190e7c4-.../tier-allocations`
`If-Match: "7"`

```json
{"allocations":[],"quotas":[],"holdback":{"add":["0190aa01-...","0190aa02-..."],"remove":[],"reason":"PRODUCTION"}}
```

```http
HTTP/1.1 409 Conflict
Content-Type: application/problem+json

{"type":"https://docs.vticket.local/errors/EVT_CAPACITY_BELOW_COMMITTED","title":"Không thể giữ lại ghế đã có người giữ/mua",
 "status":409,"code":"EVT_CAPACITY_BELOW_COMMITTED","conflictingSeatIds":["0190aa02-..."],
 "detail":"1 ghế đang ở trạng thái HELD hoặc SOLD. Không ghế nào bị khóa."}
```

### API-EVT-011 — Khởi tạo hủy khi đã có đơn thanh toán

`POST /api/v1/events/0190d001-.../cancellation-requests`
`Idempotency-Key: 7c1e2a4f-3b7d-4f61-9a0e-5d2b8c9e1f00`

```json
{"reason":"Nghệ sĩ hủy toàn bộ lịch diễn tại Việt Nam do lý do sức khỏe.","confirmationText":"Đêm nhạc Mùa Đông 2026"}
```

`202 Accepted`

```json
{"requestId":"0190d0ff-...","status":"PENDING_APPROVAL","paidOrderCount":1840,"expectedRefundVnd":2915400000}
```

## 3. Mã lỗi của module

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `EVT_VALIDATION_FAILED` | 422 | Sai định dạng (kèm `errors[]`) |
| `EVT_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |
| `EVT_ORGANIZATION_NOT_ACTIVE` | 403 | BR-EVT-001 |
| `EVT_VERSION_CONFLICT` / `EVT_PRECONDITION_REQUIRED` | 409 / 428 | Optimistic lock |
| `EVT_EDIT_RESTRICTED` | 409 | BR-EVT-004 (+`restrictedFields`) |
| `EVT_INVALID_STATE_TRANSITION` | 409 | BR-EVT-025 |
| `EVT_SUBMISSION_INCOMPLETE` | 422 | BR-EVT-002 (+`checklist`) |
| `EVT_CONFLICT_OF_INTEREST` | 403 | BR-EVT-003 (từ đặc tả v2 do engine MOD-01 kiểm tra; giữ mã cho trường hợp EVT kiểm tra lại khi nhận kết quả) |
| `EVT_REASON_REQUIRED` | 422 | Thiếu/ngắn lý do |
| `EVT_VENUE_SCHEDULE_CONFLICT` | 409 | BR-EVT-007 |
| `EVT_SEAT_MAP_NOT_PUBLISHED` / `EVT_SEAT_MAP_LOCKED` | 422 / 409 | BR-EVT-008, BR-EVT-062 |
| `EVT_SEAT_MAP_REBIND_NOT_READY` | 409 | BR-EVT-062 (phương án MOD-12 chưa thực thi) |
| `EVT_TIER_CONFLICT` / `EVT_TIER_IN_USE` | 422 / 409 | BR-EVT-009, BR-EVT-004 |
| `EVT_CAPACITY_BELOW_COMMITTED` | 409 | BR-EVT-010 |
| `EVT_INVENTORY_SERVICE_UNAVAILABLE` | 503 | BKG không phản hồi |
| `EVT_POLICY_OUT_OF_BOUNDS` / `EVT_POLICY_FROZEN` | 422 / 409 | BR-EVT-011, BR-EVT-015 |
| `EVT_PHASE_OVERLAP` / `EVT_PHASE_OUT_OF_RANGE` | 422 | BR-EVT-013 |
| `EVT_RESCHEDULE_VENUE_CHANGE` | 422 | BR-EVT-016 |
| `EVT_CONFIRMATION_MISMATCH` / `EVT_CANCELLATION_PENDING` / `EVT_SELF_APPROVAL_FORBIDDEN` | 422 / 409 / 403 | BR-EVT-018 |
| `EVT_VENUE_IN_USE` | 409 | BR-EVT-024 |
| `EVT_DELETE_NOT_ALLOWED` | 409 | BR-EVT-029 |
| `EVT_LIMIT_EXCEEDED` | 422 | BR-EVT-026 |
| `EVT_FEATURE_NOT_ALLOWED` / `EVT_FEATURED_LIMIT_EXCEEDED` | 409 / 422 | BR-EVT-036 |
| `EVT_FAVORITE_LIMIT_EXCEEDED` | 422 | BR-EVT-038 |
| `EVT_SUBSCRIPTION_NOT_ALLOWED` | 409 | BR-EVT-039 |
| `EVT_MEDIA_LIMIT_EXCEEDED` / `EVT_MEDIA_INVALID_SOURCE` | 422 | BR-EVT-040 |
| `EVT_CATEGORY_CODE_TAKEN` / `EVT_CATEGORY_INACTIVE` | 409 / 422 | BR-EVT-041 |
| `EVT_ZONE_IN_USE` | 409 | BR-EVT-044 |
| `EVT_VENUE_MAINTENANCE_CONFLICT` | 409 | BR-EVT-045 |
| `EVT_BULK_SCHEDULE_CONFLICT` | 409 | BR-EVT-046 (+`conflicts[]`) |
| `EVT_CHANGE_OPTION_INVALID` | 422 | BR-EVT-047 |
| `EVT_TIER_KIND_INVALID` | 422 | BR-EVT-048 |
| `EVT_INVITATION_SEAT_UNAVAILABLE` / `EVT_INVITATION_QUOTA_EXCEEDED` | 409 / 422 | BR-EVT-049 |
| `EVT_PHASE_QUOTA_INVALID` / `EVT_PHASE_NOT_ACTIVE` | 422 / 409 | BR-EVT-053 |
| `EVT_PROMOTION_LIMIT_EXCEEDED` / `EVT_PROMOTION_INVALID` | 422 | BR-EVT-055, BR-EVT-056 |
| `EVT_PROMOTION_LOCKED` / `EVT_VOUCHER_CODE_TAKEN` | 409 | BR-EVT-055 |
| `EVT_PROMOTION_BUDGET_BELOW_USED` | 409 | BR-EVT-057 |

Danh mục tổng hợp: [error-codes.md](../../10-api/error-codes.md).

## 4. WebSocket & Domain events

| Loại | Tên | Payload chính | Bên tiêu thụ |
|---|---|---|---|
| Publish (canonical) | `catalog.event.submitted` | `{eventId, organizationId, version}` | Thông báo Admin |
| Publish (canonical) | `catalog.event.approved` | `{eventId, reviewedVersion, reviewerId}` | Thông báo Organizer |
| Publish (canonical) | `catalog.event.published` | `{eventId, slug, publishedAt}` | Cache danh mục, MOD-11/15 |
| Publish (canonical) | `catalog.event.postponed` | `{eventId, performanceIds, reason, newSchedule?, refundDeadline?}` | BKG, WRM, PAY, TKT, ACC |
| Publish (canonical) | `catalog.event.cancelled` | `{eventId, performanceIds, reason, cancellationRequestId}` | BKG, PAY, TKT, WRM, ACC |
| Publish (canonical) | `catalog.event.completed` | `{eventId, completedAt}` | PAY (đối soát), ACC, MOD-11 |
| Publish (canonical) | `catalog.performance.sales_opened` | `{performanceId, phaseId, seatMapVersionId, salesPolicyVersionId, firstOpen}` | BKG (pre-materialize khi `firstOpen`), WRM |
| Publish (canonical) | `catalog.performance.sales_paused` | `{performanceId, pauseReason, incidentId?}` | BKG, WRM, MOD-12 |
| Publish (canonical) | `catalog.performance.sales_closed` | `{performanceId}` | BKG, WRM |
| Publish (canonical) | `catalog.performance.cancelled` | `{performanceId, eventId}` | BKG, PAY, TKT, ACC |
| Publish (liên module, bổ sung) | `catalog.performance.postponed` | `{performanceId, eventId, reason, newStartAt?, refundDeadline?}` | TKT (chặn/tính lại cửa sổ check-in), RCV (mở incident). Phát cho **mỗi** suất chuyển `POSTPONED` hoặc được dời lịch — qua API-EVT-023 (hoãn một suất) và API-EVT-009/010 (hoãn/dời cả sự kiện, phát kèm `catalog.event.postponed` cấp sự kiện) |
| Publish (canonical, đặc tả v2) | `catalog.event.rejected` | `{eventId, version, reason, approvalRequestId}` | MOD-14 (thông báo Organizer) — trước đây là sự kiện nội bộ |
| Publish (canonical, đặc tả v2) | `catalog.event.archived` | `{eventId, archivedAt, fromStatus}` | MOD-11, MOD-20 (gỡ khỏi chỉ mục tìm kiếm) |
| Publish (canonical, đặc tả v2) | `catalog.event.refund_processing_started` | `{eventId, paidOrderCount, expectedRefundVnd}` | PAY (theo dõi tiến độ), MOD-11, MOD-14 |
| Publish (canonical, đặc tả v2) | `catalog.performance.started` | `{performanceId, eventId, startedAt, onsiteSales}` | TKT (check-in), MOD-12, MOD-11 |
| Publish (canonical, đặc tả v2) | `catalog.performance.completed` | `{performanceId, eventId, completedAt}` | TKT, PAY (đối soát), MOD-11 |
| Publish (canonical, đặc tả v2) | `catalog.sales_phase.opened` | `{phaseId, performanceId, phaseType, tierQuotas, startsAt, endsAt}` | BKG (quota đợt), WRM, MOD-14 (gửi thông báo mở bán qua đăng ký) |
| Publish (canonical, đặc tả v2) | `catalog.sales_phase.closed` | `{phaseId, performanceId, closedReason, remainingByTier, rolledToPhaseId?}` | BKG, MOD-11 |
| Publish (canonical, đặc tả v2) | `catalog.promotion.activated` | `{promotionId, eventId, benefit, audience, scope, validFrom, validUntil, usageLimitTotal?, usageLimitPerUser, budgetVnd?, stackable, exclusivityGroup?, version}` | PRC (nạp cấu hình áp dụng ưu đãi), MOD-14 |
| Publish (nội bộ, đặc tả v2) | `catalog.performance.seat_map_rebound` | `{performanceId, eventId, oldVersionId, newVersionId, changeRequestId, reboundAt}` | BKG (tái tạo `performance_seats`), MOD-12, MOD-03 (đối chiếu `APPLIED`) |
| Publish (nội bộ, đặc tả v2) | `catalog.promotion.updated`, `catalog.promotion.suspended`, `catalog.promotion.ended`, `catalog.voucher.disabled`, `catalog.invitation.requested`, `catalog.invitation.revoked`, `catalog.venue.updated` | id liên quan + version | PRC (đồng bộ cấu hình), BKG (vé mời), TKT (cổng) |
| Publish (nội bộ module) | `catalog.event.updated`, `catalog.ticket_tier.changed`, `catalog.policy.changed`, `catalog.event.cancellation_requested` | id liên quan | Thông báo, cache |
| Consume | `identity.organization.suspended`, `identity.organization.reactivated` | — | Chặn/mở tạo-nộp-công khai |
| Consume (đặc tả v2) | `identity.approval.approved`, `identity.approval.rejected` | `{approvalRequestId, subjectType, subjectId, subjectVersion, decidedBy, reason?}` | Chuyển trạng thái sự kiện / yêu cầu hủy / khuyến mãi (BR-EVT-035) |
| Consume (đặc tả v2) | `venue.seat_map_version.change_requested` | `{changeRequestId, seatMapId, oldVersionId, newVersionId, performanceIds, decision, approvalRequestId}` | Khóa đổi hạng/holdback của các suất liên quan tới khi yêu cầu kết thúc (BR-EVT-062) |
| Consume (đặc tả v2) | `identity.user.deleted` | `{userId}` | Xóa yêu thích, theo dõi, đăng ký mở bán (BR-EVT-038) |
| Consume (đặc tả v2) | `pricing.voucher.redeemed`, `booking.order.paid`, `booking.order.cancelled` | — | Projection `promotion_stats` (BR-EVT-058) |
| Consume (đặc tả v2) | `ticket.ticket.issued` | `{ticketId, orderId, invitationId?}` | Vé mời `PENDING_ISSUE → ISSUED` |
| Consume (đặc tả v2) | `payment.refund.succeeded`, `payment.refund.failed` | — | Theo dõi `REFUND_PROCESSING → ARCHIVED` (BR-EVT-034) |
| Consume | `venue.seat_map_version.published` | — | Danh sách seat map chọn được |
| Consume | `booking.hold.*`, `booking.order.paid`, `booking.seat.blocked/unblocked`, `payment.refund.succeeded/failed`, `ticket.ticket.checked_in` | — | Projection báo cáo (WF-EVT-008) |
| WebSocket (server → client) | `catalog.sales_state_changed` | `{level:"EVENT"\|"PERFORMANCE", eventId, performanceId?, status, nextPhaseStartsAt?}` (đặc tả v2 thêm `level`, `eventId`; không thêm WebSocket event mới) | Trang sự kiện, phòng chờ (namespace `/ws`) |

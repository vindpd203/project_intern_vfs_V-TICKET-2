# API Specification — MOD-12 Adaptive Recovery Engine (RCV)

> Trạng thái mọi API: **⬜ Planned** (chưa implement). Quy ước: [api-conventions.md](../../10-api/api-conventions.md), lỗi [error-codes.md](../../10-api/error-codes.md).
> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code`. Auth: Bearer JWT (ADR-011) cho mọi endpoint. Danh sách dùng cursor `?cursor=&limit=` (limit 1–100, mặc định 20).
> Header `Idempotency-Key` (UUID) **bắt buộc** cho mọi POST thay đổi trạng thái của RCV (ghi chú `IK` dưới đây); lặp lại cùng key + cùng body trả lại response cũ, khác body → `422 GEN_IDEMPOTENCY_KEY_REUSED`.

## 1. Tổng hợp endpoint

| API | Method | Path | Permission | HTTP thành công | Idempotency | Feature |
|---|---|---|---|---|---|---|
| API-RCV-001 | POST | `/recovery/incidents` | PERM-RCV-001 | 201 | IK | FEAT-RCV-001 |
| API-RCV-002 | GET | `/recovery/incidents` | PERM-RCV-002 | 200 | — | FEAT-RCV-001 |
| API-RCV-003 | GET | `/recovery/incidents/{incidentId}` | PERM-RCV-002 | 200 | — | FEAT-RCV-001, 002 |
| API-RCV-004 | POST | `/recovery/incidents/{incidentId}/confirm` | PERM-RCV-003 | 200 | IK | FEAT-RCV-001 |
| API-RCV-005 | POST | `/recovery/incidents/{incidentId}/dismiss` | PERM-RCV-004 | 200 | IK | FEAT-RCV-001 |
| API-RCV-006 | POST | `/recovery/incidents/{incidentId}/assessments` | PERM-RCV-003 | 201 | IK | FEAT-RCV-002 |
| API-RCV-007 | GET | `/recovery/incidents/{incidentId}/affected-bookings` | PERM-RCV-005 | 200 | — | FEAT-RCV-003 |
| API-RCV-008 | POST | `/recovery/incidents/{incidentId}/plans` | PERM-RCV-006 | 201 | IK | FEAT-RCV-005, 006, 007, 010 |
| API-RCV-009 | GET | `/recovery/plans/{planId}` | PERM-RCV-009 | 200 | — | FEAT-RCV-008, 009, 011 |
| API-RCV-010 | GET | `/recovery/plans/{planId}/options/{optionId}/candidates` | PERM-RCV-009 | 200 | — | FEAT-RCV-004 |
| API-RCV-011 | POST | `/recovery/plans/{planId}/dry-run` | PERM-RCV-007 | 202 | IK | FEAT-RCV-011 |
| API-RCV-012 | POST | `/recovery/plans/{planId}/submit` | PERM-RCV-008 | 200 | IK | FEAT-RCV-011 |
| API-RCV-013 | POST | `/recovery/plans/{planId}/approvals` | PERM-RCV-010 / 011 / 012 | 201 | IK | FEAT-RCV-012 — **Deprecated (ADR-014) → API-ACC-077** (`POST /approvals/{approvalRequestId}/decisions`, engine phê duyệt MOD-01) |
| API-RCV-014 | POST | `/recovery/plans/{planId}/execute` | PERM-RCV-013 | 202 | IK | FEAT-RCV-013, 017 |
| API-RCV-015 | POST | `/recovery/plans/{planId}/supersede` | PERM-RCV-014 | 200 | IK | FEAT-RCV-010 |
| API-RCV-016 | POST | `/recovery/plans/{planId}/recompute` | PERM-RCV-015 | 201 | IK | FEAT-RCV-015 |
| API-RCV-017 | GET | `/me/recovery-offers` | PERM-RCV-016 | 200 | — | FEAT-RCV-014 |
| API-RCV-018 | GET | `/me/recovery-offers/{offerId}` | PERM-RCV-016 | 200 | — | FEAT-RCV-014 |
| API-RCV-019 | POST | `/me/recovery-offers/{offerId}/responses` | PERM-RCV-017 | 200 | IK | FEAT-RCV-014, 016, 017 |
| API-RCV-020 | POST | `/recovery/offers/{offerId}/resend` | PERM-RCV-018 | 202 | IK | FEAT-RCV-013 |
| API-RCV-021 | POST | `/recovery/incidents/{incidentId}/report` | PERM-RCV-019 | 201 | IK | FEAT-RCV-018 |
| API-RCV-022 | GET | `/recovery/incidents/{incidentId}/report` | PERM-RCV-020 | 200 | — | FEAT-RCV-018 |
| API-RCV-023 | POST | `/recovery/incidents/{incidentId}/close` | PERM-RCV-022 | 200 | IK | FEAT-RCV-018 |
| API-RCV-024 | GET | `/recovery/plans/{planId}/offers` | PERM-RCV-009 | 200 | — | FEAT-RCV-013 |
| API-RCV-025 | PUT | `/recovery/policies/{scopeType}/{scopeId}` | PERM-RCV-021 | 200 | `If-Match` (ETag) | FEAT-RCV-009 |
| API-RCV-026 | PATCH | `/recovery/incidents/{incidentId}/classification` | PERM-RCV-023 | 200 | `If-Match` (ETag) | FEAT-RCV-019 |
| API-RCV-027 | PUT | `/recovery/incidents/{incidentId}/assignee` | PERM-RCV-024 | 200 | `If-Match` (ETag) | FEAT-RCV-020 |
| API-RCV-028 | POST | `/recovery/incidents/{incidentId}/activities` | PERM-RCV-025 | 201 | IK | FEAT-RCV-020 |
| API-RCV-029 | GET | `/recovery/incidents/{incidentId}/activities` | PERM-RCV-002 | 200 | — | FEAT-RCV-020 |
| API-RCV-030 | GET | `/recovery/dashboard` | PERM-RCV-026 | 200 | — | FEAT-RCV-020 |
| API-RCV-031 | POST | `/recovery/incidents/{incidentId}/sales-pause` | PERM-RCV-027 | 202 | IK | FEAT-RCV-021 |
| API-RCV-032 | POST | `/recovery/incidents/{incidentId}/maintenance-handover` | PERM-RCV-028 | 200 | IK | FEAT-RCV-022 |
| API-RCV-033 | GET | `/recovery/seat-map-change-impacts/{changeRequestId}` | PERM-RCV-029 | 200 | — | FEAT-RCV-024 |
| API-RCV-034 | POST | `/recovery/incidents/{incidentId}/refund-batches` | PERM-RCV-030 | 202 | IK | FEAT-RCV-026 |
| API-RCV-035 | GET | `/recovery/incidents/{incidentId}/refund-progress` | PERM-RCV-031 | 200 | — | FEAT-RCV-026 |
| API-RCV-036 | POST | `/recovery/affected-bookings/{affectedBookingId}/corrective-actions` | PERM-RCV-032 | 202 | IK | FEAT-RCV-028 |

> Đặc tả v2: phê duyệt plan, nâng hạng miễn phí, hoàn tiền hàng loạt và bồi hoàn vượt ngưỡng đi qua engine phê duyệt MOD-01 (API-ACC-074 tạo request, API-ACC-077 quyết định; `subjectType` `RECOVERY_PLAN` (gồm nâng hạng miễn phí)/`REFUND_BATCH`). RCV chỉ tạo request khi trình plan (API-RCV-012) và nhận kết quả qua `identity.approval.approved`/`rejected`.

## 2. Chi tiết

| API | Params / Body | Response | Validation | BR | Error codes (HTTP) | Transaction |
|---|---|---|---|---|---|---|
| API-RCV-001 | Body: `performanceId?` (bắt buộc trừ `scopeType=EVENT`), `eventId?`, `type` (11 loại — BR-RCV-026), `scopeType` (`SECTIONS`/`SEATS`/`PERFORMANCE`/`EVENT`), `sectionIds[]?`, `seatIds[]?`, `severity?` (bỏ trống → gợi ý theo BR-RCV-027), `description`, `detectedAt`, `evidenceUrls[]?`, `acknowledgeDuplicate?`; theo loại: `targetPerformanceId` + `tierMapping[]` (`VENUE_CHANGE`), `newCapacity` (`CAPACITY_REDUCTION`), `viewImpactSeatIds[]` (`STAGE_CHANGE`) | `{incidentId, referenceCode, status:"REPORTED", suggestedSeverity, onsite, duplicateOf?}` | [validations.md §1, §7](validations.md) | BR-RCV-003, 004, 026, 027, 044 | `RCV_PERFORMANCE_NOT_ACTIVE` (422; thay `RCV_PERFORMANCE_STARTED` — không còn trả về), `RCV_TARGET_PERFORMANCE_INVALID` (422), `RCV_INVALID_SCOPE` (422), `RCV_DUPLICATE_INCIDENT` (409), `RCV_FORBIDDEN_SCOPE` (403) | INSERT incident + outbox |
| API-RCV-002 | Query: `status?`, `performanceId?`, `organizationId?`, `from?`, `to?`, `cursor`, `limit` | `{items[], nextCursor}` | `to − from ≤ 366 ngày` | — | `RCV_INVALID_QUERY` (400) | Read |
| API-RCV-003 | Path `incidentId` | Incident + assessment mới nhất + plan hiện hành (tóm tắt) | UUID | — | `RCV_INCIDENT_NOT_FOUND` (404) | Read |
| API-RCV-004 | Body: `note?` | `{status:"ASSESSING", containment:{blockedSeats, lockedTickets, releasedHolds}}` | Incident `REPORTED` | BR-RCV-002 | `RCV_INCIDENT_INVALID_STATE` (409), `RCV_DEPENDENCY_UNAVAILABLE` (503) | UPDATE + outbox; BKG/TKT idempotent trước đó |
| API-RCV-005 | Body: `reason` (10–1000) | `{status:"DISMISSED"}` | `REPORTED/ASSESSING`, không có plan từ `PENDING_APPROVAL` | BR-RCV-002 | `RCV_INCIDENT_INVALID_STATE` (409) | UPDATE + outbox; gỡ phong tỏa qua saga |
| API-RCV-006 | — | `ImpactAssessment` (các chỉ số FEAT-RCV-002) | `ASSESSING/PLANNING` | BR-RCV-002, 005 | `RCV_INCIDENT_INVALID_STATE` (409) | INSERT assessment + affected bookings |
| API-RCV-007 | Query: `resolutionStatus?`, `cursor`, `limit` | `{items:[{affectedBookingId, orderId, ownerMasked, groupSize, tiers, paidAmountVnd, needsAccessibility, resolutionStatus}]}` | — | BR-RCV-005, 024 | `RCV_INCIDENT_NOT_FOUND` (404, incident ngoài scope), `RCV_FORBIDDEN_SCOPE` (403, incident trong scope nhưng role thiếu quyền xem danh sách khách bị ảnh hưởng) | Read + audit |
| API-RCV-008 | Body: `strategies[]`, `seed?`, `maxUpgradeTiers?`, `allowDowngrade?`, `defaultActionOnExpiry?`, `supersedePlanId?`, `closureSeatIds[]?` (chỉ `CAPACITY_REDUCTION`/`STAGE_CHANGE`: tập ghế đóng đã chốt từ đề xuất A4) | `{planId, status:"DRAFT", options:[{optionId, strategy, feasibility, metrics}]}` | 1–5 chiến lược | BR-RCV-004, 006, 007, 013, 022, 025 | `RCV_ACTIVE_PLAN_EXISTS` (409), `RCV_LEAD_TIME_TOO_SHORT` (422), `RCV_INCIDENT_INVALID_STATE` (409) | Solver ngoài tx; INSERT plan + options |
| API-RCV-009 | — | Plan + options + `costBreakdown` + approvals + dry-run | — | BR-RCV-008, 009, 010 | `RCV_PLAN_NOT_FOUND` (404) | Read |
| API-RCV-010 | Query: `affectedBookingId?`, `limit` (≤ 50) | `{items:[{affectedBookingId, candidates:[{seatIds, tierId, qualityScore, adjacencyScore, tierDelta, split}]}]}` | — | BR-RCV-007 | `RCV_OPTION_NOT_FOUND` (404) | Read |
| API-RCV-011 | Body: `optionId`, `acceptanceRateAssumption?` (0–1), `seed?` | `202 {simulationRunId}`; kết quả qua WebSocket/GET plan | Plan `DRAFT`, option `FEASIBLE` | BR-RCV-011 | `RCV_PLAN_INVALID_STATE` (409), `RCV_OPTION_INFEASIBLE` (422) | Phase 4: dry-run nội bộ (`dryRunEngine=INTERNAL`, không ghi bảng vận hành); Phase 5: ghi `sim` schema (TWN) |
| API-RCV-012 | Body: `optionId`, `notificationTemplateId?` | `{status:"PENDING_APPROVAL", approvalRequestId, levelCount}` (request MOD-01 `subjectType=RECOVERY_PLAN`, 2 cấp khi vượt ngưỡng; nâng hạng miễn phí nằm trong snapshot request `RECOVERY_PLAN`; kèm request `REFUND_BATCH` nếu có) | Plan `SIMULATED` | BR-RCV-011, 014, 039 | `RCV_DRY_RUN_REQUIRED` (409), `RCV_DRY_RUN_STALE` (409), `RCV_CANDIDATE_UNAVAILABLE` (409) | Hold BKG (đồng bộ) → UPDATE plan |
| API-RCV-013 — **Deprecated (ADR-014) → API-ACC-077** | Body: `approvalType` (`BUSINESS`/`FINANCIAL`), `decision`, `comment?` | `{planStatus, missingApprovals[]}` | Comment bắt buộc khi REJECT | BR-RCV-010, 012 | `RCV_SOD_VIOLATION` (403), `RCV_PLAN_INVALID_STATE` (409), `RCV_APPROVAL_ALREADY_RECORDED` (409) | `SELECT … FOR UPDATE` plan; INSERT approval |
| API-RCV-014 | — | `202 {offersCreated, refundOnlyCount}` | Plan `APPROVED`; người gọi không là approver | BR-RCV-012, 015, 016, 020 | `RCV_APPROVAL_MISSING` (409), `RCV_SOD_VIOLATION` (403) | Batch 500 offer/tx |
| API-RCV-015 | Body: `reason` | `{status:"SUPERSEDED"}` | Plan chưa `EXECUTING` | BR-RCV-013, 014 | `RCV_PLAN_INVALID_STATE` (409) | UPDATE + release hold (saga) |
| API-RCV-016 | Body: `affectedBookingIds[]?` | `{childPlanId, round}` | `round < max` | BR-RCV-017, 004 | `RCV_RECOMPUTE_LIMIT` (409), `RCV_LEAD_TIME_TOO_SHORT` (422) | INSERT plan con |
| API-RCV-017 | Query: `status?`, `cursor`, `limit` | `{items:[{offerId, eventName, performanceStartAt, status, deadlineAt}]}` | — | — | — | Read |
| API-RCV-018 | — | Chi tiết offer: ghế cũ/mới (tọa độ để vẽ), hạng, `priceDiffRefundVnd`, `compensationCreditVnd`, `deadlineAt`, `defaultAction`, `split` | Owner | — | `RCV_OFFER_NOT_FOUND` (404 — cả khi không phải owner) | Read |
| API-RCV-019 | Body: `decision` (`ACCEPT`/`DECLINE`/`REQUEST_ALTERNATIVE`; offer `POSTPONEMENT_CHOICE`: `KEEP_TICKET`/`REFUND`), `splitConsent?`, `reason?` | `{status, newTicketIds?, refundId?, alternativeRequestsRemaining?}` (có thể `resolutionPending:true`) | Owner, `OFFERED`, trước hạn; [validations.md §7](validations.md) | BR-RCV-001, 021, 034, 038 | `RCV_OFFER_EXPIRED` (409), `RCV_OFFER_ALREADY_RESPONDED` (409), `RCV_SPLIT_CONSENT_REQUIRED` (422), `RCV_ALTERNATIVE_LIMIT` (409), `RCV_INVALID_DECISION` (422, quyết định không thuộc loại offer) | Conditional UPDATE + outbox; saga sau |
| API-RCV-020 | — | `202 {resendCount}` | `OFFERED`, `resendCount < 3` | BR-RCV-020 | `RCV_RESEND_LIMIT` (409) | INSERT outbox |
| API-RCV-021 | Body: `rootCause`, `lessonsLearned?` | `{reportId: incidentId, generatedAt}` | Incident `RESOLVED` | BR-RCV-023 | `RCV_INCIDENT_INVALID_STATE` (409) | UPDATE incident |
| API-RCV-022 | Query: `format` (`json`/`pdf`) | Báo cáo (Analyst: bản ẩn danh) | — | BR-RCV-024 | `RCV_REPORT_NOT_READY` (404) | Read |
| API-RCV-023 | — | `{status:"CLOSED"}` | BR-RCV-023 | BR-RCV-023 | `RCV_INCIDENT_NOT_CLOSABLE` (409) | UPDATE + outbox |
| API-RCV-024 | Query: `status?`, `deliveryStatus?`, `cursor`, `limit` | `{items[], counters:{offered, accepted, declined, expired, failedDelivery}}` | — | — | — | Read |
| API-RCV-025 | Body: các policy `recovery.*` | Policy sau cập nhật + ETag | Trong biên nền tảng; không có incident mở (scope EVENT) | BR-RCV-009, 010, 015, 017, 025 | `RCV_POLICY_OUT_OF_BOUNDS` (422), `RCV_INCIDENT_INVALID_STATE` (409), `RCV_VERSION_CONFLICT` (409) | UPDATE (optimistic) |
| API-RCV-026 | Body: `type?`, `severity?`, `scopeType?`, `sectionIds[]?`, `seatIds[]?`, `reason` (10–1000) | Incident sau cập nhật + ETag | Incident `REPORTED/ASSESSING`, chưa có plan từ `PENDING_APPROVAL`; [validations.md §7](validations.md) | BR-RCV-026, 027 | `RCV_CLASSIFICATION_LOCKED` (409), `RCV_INVALID_SCOPE` (422), `RCV_VERSION_CONFLICT` (409) | UPDATE + activity `RECLASSIFIED`/`SEVERITY_CHANGED` + outbox `recovery.incident.reclassified`; đổi phạm vi → assessment mới |
| API-RCV-027 | Body: `assigneeUserId`, `collaboratorUserIds[]?` (≤ 5) | `{assigneeUserId, assignedAt}` | Người được gán có PERM-RCV-003 trong scope | BR-RCV-028 | `RCV_ASSIGNEE_NOT_ELIGIBLE` (422), `RCV_INCIDENT_INVALID_STATE` (409, incident `CLOSED/DISMISSED`) | UPDATE + activity `ASSIGNED` + outbox `recovery.incident.assigned` |
| API-RCV-028 | Body: `activityType` (`NOTE`/`MILESTONE`/`LINK`), `content` (1–4000), `linkRef?` | `{activityId, createdAt}` | Incident chưa `CLOSED` | BR-RCV-028 | `RCV_INCIDENT_INVALID_STATE` (409) | INSERT append-only |
| API-RCV-029 | Query: `activityType?`, `cursor`, `limit` | `{items:[{activityId, activityType, content, linkRef, actor, createdAt}], nextCursor}` | — | BR-RCV-024, 028 | `RCV_INCIDENT_NOT_FOUND` (404) | Read |
| API-RCV-030 | Query: `organizationId?`, `eventId?`, `status?`, `severity?`, `from?`, `to?` | `{counters:{open, bySeverity, byType, byStatus, unassigned, overdueOffers}, items:[{incidentId, referenceCode, type, severity, status, assignee, affectedSeatCount, openOfferCount, ageMinutes}]}` (Analyst: chỉ `counters`) | `to − from ≤ 366 ngày` | BR-RCV-024, 028 | `RCV_INVALID_QUERY` (400) | Read (read model) |
| API-RCV-031 | Body: `action` (`PAUSE`/`RESUME`), `reason` | `202 {salesPauseState}` | Incident mở; performance `ON_SALE`/`SALES_PAUSED` | BR-RCV-029 | `RCV_SALES_PAUSE_NOT_APPLICABLE` (409), `RCV_DEPENDENCY_UNAVAILABLE` (503) | UPDATE `sales_pause_state` + activity; gọi API-EVT-025/026 (MOD-02) với `incidentId`; xác nhận qua `catalog.performance.sales_paused`/`sales_opened` |
| API-RCV-032 | Body: `seatIds[]`, `note?` | `{handedOverSeatIds[], maintenanceSeatCount}` | Incident `SEAT_DAMAGE`; mọi booking của ghế đã `REISSUED`/`REFUNDED`/`NO_ACTION` | BR-RCV-030 | `RCV_SEAT_NOT_RELEASABLE` (409), `RCV_INVALID_SCOPE` (422) | Lệnh BKG `BLOCKED → MAINTENANCE` (idempotent theo `incidentId`+`seatId`) + activity |
| API-RCV-033 | Path `changeRequestId` | `{changeRequestId, incidentId?, diff:{removed, tierChanged, moved, added}, affectedBookingCount, affectedTicketCount, estimatedCostVnd, compensationEstimateVnd}` | — | BR-RCV-032 | `RCV_CHANGE_REQUEST_NOT_FOUND` (404) | Read (assessment của incident `SEAT_MAP_CHANGE`) |
| API-RCV-034 | Body: `planId`, `reasonCode` | `202 {refundBatchId}` | Plan `EXECUTING`; số refund ≥ `recovery.bulk_refund_batch_min_count`; chưa có lô cho plan | BR-RCV-035, 043 | `RCV_REFUND_BATCH_EXISTS` (409), `RCV_PLAN_INVALID_STATE` (409) | Gọi API-PAY-014 (`source=RECOVERY`, `sourceRef=planId`); lưu `refund_batch_id` |
| API-RCV-035 | — | `{refundBatchId?, source:"RECOVERY"\|"CANCELLATION", counters:{requested, succeeded, failed, skipped}, perBooking?[]}` | — | BR-RCV-035, 043 | `RCV_INCIDENT_NOT_FOUND` (404) | Read (từ lô MOD-08 + `affected_bookings`) |
| API-RCV-036 | Body: `action` (`REISSUE_TICKET`/`REQUEST_REFUND`/`OFFER_REPLACEMENT_SEAT`/`VOID_DUPLICATE_TICKET`/`MARK_NO_ACTION`), `reason` (10–1000), `ticketId?` | `202 {correctiveActionId, approvalRequestId?}` | Affected booking `case_kind=DATA_MISMATCH`/`PAID_NO_TICKET`; [validations.md §7](validations.md) | BR-RCV-036, 037 | `RCV_CORRECTIVE_ACTION_NOT_ALLOWED` (422), `RCV_INCIDENT_INVALID_STATE` (409) | Gọi API module sở hữu (TKT/BKG/PAY); hành động tiền → approval request MOD-01; activity + audit |

### 2.1. Mã lỗi mới (đặc tả v2)

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `RCV_PERFORMANCE_NOT_ACTIVE` | 422 | Suất `COMPLETED`/`CANCELLED` (thay `RCV_PERFORMANCE_STARTED`; suất `IN_PROGRESS` được nhận ở chế độ tại chỗ — BR-RCV-044) |
| `RCV_CLASSIFICATION_LOCKED` | 409 | Đổi loại/phạm vi sau khi plan đã trình duyệt |
| `RCV_ASSIGNEE_NOT_ELIGIBLE` | 422 | Người được gán thiếu quyền xử lý trong scope |
| `RCV_SALES_PAUSE_NOT_APPLICABLE` | 409 | Trạng thái suất không cho tạm dừng/mở lại, hoặc còn incident khác giữ yêu cầu dừng |
| `RCV_SEAT_NOT_RELEASABLE` | 409 | Bàn giao bảo trì khi booking của ghế chưa xử lý xong |
| `RCV_CHANGE_REQUEST_NOT_FOUND` | 404 | Không có change request sơ đồ tương ứng trong scope |
| `RCV_TARGET_PERFORMANCE_INVALID` | 422 | Suất đích khác sự kiện, đã bắt đầu hoặc chưa có sơ đồ |
| `RCV_REFUND_BATCH_EXISTS` | 409 | Plan/incident đã có lô hoàn tiền |
| `RCV_ALTERNATIVE_LIMIT` | 409 | Hết lượt yêu cầu phương án khác |
| `RCV_INVALID_DECISION` | 422 | Quyết định không hợp lệ với loại offer |
| `RCV_CORRECTIVE_ACTION_NOT_ALLOWED` | 422 | Hành động khắc phục không áp dụng cho loại sai lệch |

`RCV_PERFORMANCE_STARTED` được giữ trong danh mục để tương thích ngược nhưng không còn endpoint nào trả về. `RCV_APPROVAL_ALREADY_RECORDED` chỉ thuộc API-RCV-013 (Deprecated).

## 3. Ví dụ

### API-RCV-001

```http
POST /api/v1/recovery/incidents
Idempotency-Key: 6f1c2a1e-9a0b-4e0e-8a51-1d2b9a4c7f10
```

```json
{
  "performanceId": "0193f0a2-7c1e-7d22-9a1b-5c2d3e4f5a6b",
  "type": "SECTION_CLOSURE",
  "sectionIds": ["0193f0a2-8000-7000-8000-00000000000b"],
  "severity": "HIGH",
  "description": "Khán đài B nứt dầm, đơn vị an toàn yêu cầu đóng khu B",
  "detectedAt": "2026-12-20T02:15:00Z"
}
```

```json
{ "incidentId": "0193f0b1-…", "referenceCode": "INC-20261220-0007", "status": "REPORTED" }
```

### API-RCV-019 — lỗi hết hạn

```json
{
  "type": "https://docs.v-ticket.local/errors/RCV_OFFER_EXPIRED",
  "title": "Đề xuất đã hết hạn phản hồi",
  "status": 409,
  "code": "RCV_OFFER_EXPIRED",
  "detail": "Hạn phản hồi là 20/12/2026 18:00 (GMT+7). Hành động mặc định: hoàn tiền.",
  "instance": "/api/v1/me/recovery-offers/0193f0c4-…/responses"
}
```

## 4. WebSocket (namespace `/ws`)

| Event | Kênh / người nhận | Payload | Kích hoạt |
|---|---|---|---|
| `recovery.incident_updated` | Operator, Organizer của tổ chức | `{incidentId, status}` | Mọi chuyển trạng thái incident |
| `recovery.plan_updated` | Operator, Organizer, Accountant liên quan | `{planId, status, dryRun?}` | Dry-run xong, trình, duyệt, thực thi |
| `recovery.offer_updated` | Customer (owner) | `{offerId, status, deadlineAt}` | Gửi, nhắc, kết quả |
| `recovery.execution_progress` | Operator | `{planId, counters}` | Mỗi 5 giây khi `EXECUTING` |
| `recovery.incident_assigned` | Người được gán, Operator của scope | `{incidentId, assigneeUserId, severity}` | Gán/đổi người xử lý (API-RCV-027) |
| `recovery.dashboard_updated` | Người đang xem SCR-RCV-011/012 trong scope | `{incidentId, counters}` | Thay đổi trạng thái/mức độ/offer (gộp tối đa 1 lần/5 giây) |

## 5. Domain events

| Event | Phát / Nhận | Payload chính |
|---|---|---|
| `recovery.incident.reported` | Phát | incidentId, performanceId, sectionIds, type |
| `recovery.incident.closed` | Phát (canonical, đặc tả v2) | incidentId, incidentType, performanceId?, eventId?, closedAt, reportRef — MOD-20, MOD-14, Analytics |
| `recovery.incident.confirmed`, `.dismissed`, `.resolved` | Phát (nội bộ module) | incidentId, status |
| `recovery.incident.assigned`, `.reclassified` | Phát (nội bộ module) | incidentId, assigneeUserId / type, severity |
| `recovery.offer.alternative_requested` | Phát (canonical, đặc tả v2) | offerId, affectedBookingId, planId, requestCount |
| `recovery.plan.revised` | Phát (nội bộ module) | planId, revision, changedBookingIds |
| `recovery.plan.submitted`, `.approved`, `.rejected`, `.executed` | Phát | planId, incidentId, optionId, totalCostVnd |
| `recovery.plan.simulated`, `.superseded`, `.failed`, `.completed` | Phát (nội bộ module) | planId |
| `recovery.offer.sent`, `.accepted`, `.declined`, `.expired` | Phát | offerId, affectedBookingId, ownerUserId, action |
| `booking.hold.expired`, `booking.hold.released` | Nhận | Phát hiện mất hold RECOVERY |
| `booking.seat.blocked`, `booking.seat.unblocked` | Nhận | Làm stale dry-run |
| `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.postponed`, `catalog.event.cancelled` | Nhận | WF-RCV-006; từ đặc tả v2 tạo incident hệ thống `EVENT_POSTPONEMENT`/`EVENT_CANCELLATION`/`PERFORMANCE_CANCELLATION` (WF-RCV-009) |
| `catalog.performance.sales_paused`, `catalog.performance.sales_opened`, `catalog.performance.started` | Nhận | Xác nhận tạm dừng/mở lại bán (FEAT-RCV-021); bật chế độ tại chỗ (BR-RCV-044) |
| `identity.approval.approved`, `identity.approval.rejected` | Nhận | Kết quả phê duyệt `RECOVERY_PLAN` (gồm nâng hạng miễn phí)/`REFUND_BATCH`; với approval `SEAT_MAP_CHANGE` (MOD-03) quyết định số phận incident `SEAT_MAP_CHANGE` |
| `venue.seat_map_version.change_requested` | Nhận | Tạo incident `SEAT_MAP_CHANGE` + phân tích tác động (WF-RCV-008) |
| `payment.payment.orphaned` | Nhận | Tạo/ghép incident `PAID_NO_TICKET` (WF-RCV-010) |
| `payment.reconciliation.discrepancy_found` | Nhận | Gợi ý incident `BOOKING_DATA_MISMATCH` (WF-RCV-011) |
| `payment.refund_batch.completed` | Nhận | Cập nhật tiến độ hoàn tiền, điều kiện `RESOLVED` (FEAT-RCV-026) |
| `booking.seat.status_changed` | Nhận | Ghế `PAYMENT_PENDING` trong vùng có kết quả (EC-RCV-019) |
| `ttm.investigation.completed` | Nhận | Gắn kết quả truy vết vào incident sai lệch (FEAT-RCV-028) |
| `simulation.run.completed` | Nhận | Kết quả dry-run (Phase 5, `dryRunEngine=TWIN`) |
| `ticket.ticket.issued`, `ticket.ticket.voided`, `ticket.ticket.revoked` | Nhận | Xác nhận bước saga |
| `payment.refund.succeeded`, `payment.refund.failed` | Nhận | Cập nhật resolution |

Đặc tả chung: [domain-events.md](../../10-api/domain-events.md), [websocket-events.md](../../10-api/websocket-events.md).

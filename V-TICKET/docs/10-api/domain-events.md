# Domain Events — V-TICKET 2.0

> Danh mục domain event của 20 module (đánh số mới theo đặc tả v2, [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)): tên, module phát (publisher), module tiêu thụ (consumer), payload tóm tắt, quy tắc thứ tự và idempotency. Trạng thái: toàn bộ `⬜ Not Started (Planned)` — chưa có outbox/relay chạy thật.
> Thiết kế nền: [event-driven-design](../08-system-design/event-driven-design.md), [ADR-007 Transactional Outbox](../18-decisions/ADR-007-transactional-outbox-event-log.md) (Proposed), [consistency-strategy](../08-system-design/consistency-strategy.md). Bảng lưu trữ: `domain_events`, `outbox_messages`, `processed_events` ([data-dictionary](../09-database/data-dictionary.md)).
> Dữ liệu được **trích bằng script** từ `api-specification.md`, `dependencies.md`, `workflows.md` của 20 module (đợt đồng bộ wave-3, 20/12/2026); khi module sửa event phải chạy lại và cập nhật tài liệu này.

## 1. Thống kê

| Chỉ số | Giá trị |
|---|---|
| Tổng số event phân biệt (phát hoặc tiêu thụ, gồm Deprecated) | 286 |
| Event canonical — danh sách gốc ([event-driven-design §7](../08-system-design/event-driven-design.md#7-event-chính-theo-luồng)) | 59 |
| Event canonical bổ sung ở đặc tả v2 (§4.2) | 43 |
| Event module-internal (§5) | 178 |
| Event Deprecated (ADR-014, D1/D2 — §6.4) | 6 |
| Event được tiêu thụ nhưng **không** module nào phát | 0 |
| Event canonical không có module tiêu thụ nào ghi nhận trong file của mình (§6.2) | 19 (trong đó 7 event cả publisher cũng không khai báo consumer) |
| Event module-internal đang được module khác tiêu thụ (§6.3) | 4 |

Cách đếm: script quét `api-specification.md`, `dependencies.md`, `workflows.md` của 20 module (đánh số mới), nhận tên dạng `<context>.<aggregate>.<past_verb>` (kể cả dạng rút gọn `a.b.x` / `y`). **Publisher** = module sở hữu context (bảng §2) có khai báo event; **consumer** = module khác nhắc event trong ba file trên; cột "chỉ publisher khai báo" là module được publisher ghi là consumer nhưng module đó chưa ghi nhận event trong file của mình (cần bổ sung `dependencies.md` của module đó).

| Module | Phát canonical | Phát nội bộ | Tiêu thụ (event phân biệt) |
|---|---|---|---|
| MOD-01 ACC | 10 | 16 | 5 |
| MOD-02 EVT | 19 | 12 | 20 |
| MOD-03 MAP | 2 | 8 | 8 |
| MOD-04 BKG | 12 | 6 | 17 |
| MOD-05 WRM | 3 | 11 | 13 |
| MOD-06 SSA | 0 | 3 | 7 |
| MOD-07 PRC | 3 | 7 | 20 |
| MOD-08 PAY | 11 | 10 | 14 |
| MOD-09 TKT | 12 | 10 | 11 |
| MOD-10 RSL | 5 | 14 | 19 |
| MOD-11 AIM | 3 | 14 | 46 |
| MOD-12 RCV | 11 | 10 | 26 |
| MOD-13 LAB | 1 | 7 | 10 |
| MOD-14 OPS | 1 | 6 | 24 |
| MOD-15 GSO | 1 | 7 | 11 |
| MOD-16 FAE | 3 | 14 | 26 |
| MOD-17 FRG | 1 | 4 | 22 |
| MOD-18 REC | 0 | 2 | 19 |
| MOD-19 TWN | 2 | 11 | 10 |
| MOD-20 TTM | 2 | 6 | 6 |

## 2. Envelope chuẩn

Mọi event (canonical và nội bộ) dùng chung envelope ([event-driven-design §4](../08-system-design/event-driven-design.md#4-event-envelope-schema)):

```json
{
  "eventId": "0193f0a2-7c1e-7b3a-9a51-2f4d8e0c1a77",
  "eventType": "booking.hold.created",
  "schemaVersion": 1,
  "aggregateType": "seat_hold",
  "aggregateId": "0193f0a2-7c1d-7000-8000-000000000001",
  "aggregateVersion": 1,
  "partitionKey": "performance:0193f0a1-0000-7000-8000-00000000abcd",
  "occurredAt": "2026-12-20T12:00:00.000Z",
  "correlationId": "req-…",
  "causationId": null,
  "actor": { "userId": "…", "role": "CUSTOMER" },
  "environment": "LIVE",
  "payload": { "holdId": "…", "performanceId": "…", "userId": "…", "holdType": "CUSTOMER", "seatIds": ["…"], "expiresAt": "2026-12-20T12:05:00.000Z" }
}
```

| Field | Quy tắc |
|---|---|
| `eventType` | `<context>.<aggregate>.<past_verb>`; context là bounded context (bảng context → module ở cuối mục này), **không** phải mã module |
| `schemaVersion` | Tăng khi đổi/xóa field; thêm field tùy chọn không tăng ([event-driven-design §6](../08-system-design/event-driven-design.md#6-versioning)) |
| `partitionKey` | `performance:<id>` cho event booking/ticket/allocation/recovery gắn suất diễn; `user:<id>` cho identity; `organization:<id>` cho catalog cấp tổ chức |
| `environment` | `LIVE` hoặc `SIMULATION`; event `SIMULATION` không vào outbox vận hành (INV-012) |
| `payload` | Chỉ ID + dữ liệu cần để consumer quyết định; không mật khẩu, token, email/điện thoại (ví dụ `identity.user.registered` cố ý không chứa email) |

Context → module sở hữu (publisher duy nhất của context đó):

| Context | Module | Context | Module |
|---|---|---|---|
| `identity` | MOD-01 ACC | `ticket`, `support` | MOD-09 TKT |
| `catalog` | MOD-02 EVT | `resale` | MOD-10 RSL |
| `venue` | MOD-03 MAP | `ml`, `report` | MOD-11 AIM |
| `booking` | MOD-04 BKG | `recovery` | MOD-12 RCV (trừ `recovery.replay_session.completed` của MOD-20 — DEV-01) |
| `queue` | MOD-05 WRM | `lab` | MOD-13 LAB |
| `allocation` (`policy`, `suggestion`) | MOD-06 SSA | `notification`, `ops` | MOD-14 OPS |
| `allocation` (`batch`, `item`) | MOD-15 GSO | `access` | MOD-16 FAE |
| `pricing` | MOD-07 PRC | `fragmentation` | MOD-17 FRG |
| `payment` | MOD-08 PAY | `recommendation` | MOD-18 REC |
| `simulation`, `twin` | MOD-19 TWN | `ttm` | MOD-20 TTM |

## 3. Giao nhận, thứ tự, idempotency

| Chủ đề | Quy tắc |
|---|---|
| Ghi | Domain event và `outbox_messages` ghi **cùng transaction** nghiệp vụ; không publish trước commit |
| Giao | At-least-once; relay một instance ở Phase 1–2, lấy lô theo `id` với `FOR UPDATE SKIP LOCKED`, `NOTIFY` đánh thức sớm |
| Idempotent consumer | Consumer ghi `processed_events(consumer, event_id)` trong cùng transaction với tác động; trùng khóa → bỏ qua. Ví dụ `booking.order.paid` giao hai lần → TKT chỉ phát hành vé một lần (thêm partial unique index INV-002) |
| Thứ tự bảo đảm | Trong một aggregate theo `aggregateVersion` |
| Thứ tự không bảo đảm | Giữa aggregate khác nhau: `payment.payment.succeeded` có thể tới sau `booking.hold.expired` → BKG xử lý theo trạng thái hiện tại (ghi lệnh RefundLatePayment qua outbox cho PAY sau commit → `payment.refund.requested`) |
| `aggregateVersion` nhảy cóc | Không xử lý, retry backoff tối đa 10 lần rồi `dead_letter` + cảnh báo Operator (`ops.job.dead_lettered`) |
| Replay | MOD-20 Time Machine đọc `domain_events` (append-only, giữ vĩnh viễn — INV-013); cần upcaster cho mọi `schemaVersion` cũ |
| Đường dẫn tới client | Event không gửi thẳng ra trình duyệt; WebSocket gateway chuyển thành WS event rút gọn ([websocket-events](websocket-events.md)) |

## 4. Danh mục event canonical

Payload tóm tắt lấy từ bảng event của module phát; chi tiết schema ở `api-specification.md` của module đó. Cột **Consumer (module ghi nhận)** = module tiêu thụ có nhắc event trong `api-specification`/`dependencies`/`workflows` của mình.

### 4.1. Danh sách canonical gốc

| # | Event | Publisher | Payload tóm tắt | Consumer (module ghi nhận) | Consumer chỉ publisher khai báo |
|---|---|---|---|---|---|
| EV-001 | `identity.user.registered` | ACC | `{userId, occurredAt}` (không chứa email) | OPS | AIM |
| EV-002 | `identity.user.locked` | ACC | `{userId, reasonCode, lockedBy}` | BKG, FAE, GSO, PAY, REC, RSL, TKT | WRM |
| EV-003 | `identity.role.assigned` | ACC | `{assignmentId, userId, role, scopeType, scopeId, expiresAt}` | TKT | — |
| EV-004 | `identity.organization.created` | ACC | `{organizationId, type}` | **Chưa có consumer** | — |
| EV-005 | `catalog.event.submitted` | EVT | `{eventId, organizationId, version}` | **Chưa có consumer** | OPS |
| EV-006 | `catalog.event.approved` | EVT | `{eventId, reviewedVersion, reviewerId}` | **Chưa có consumer** | OPS |
| EV-007 | `catalog.event.published` | EVT | `{eventId, slug, publishedAt}` | AIM | — |
| EV-008 | `catalog.event.postponed` | EVT | `{eventId, performanceIds, reason, newSchedule?, refundDeadline?}` | ACC, AIM, OPS, RCV, RSL, TWN | BKG, PAY, TKT, WRM |
| EV-009 | `catalog.event.cancelled` | EVT | `{eventId, performanceIds, reason, cancellationRequestId}` | AIM, LAB, OPS, PAY, PRC, RCV, RSL, TWN | ACC, BKG, TKT, WRM |
| EV-010 | `catalog.event.completed` | EVT | `{eventId, completedAt}` | ACC, AIM, FAE, MAP, PAY, PRC | — |
| EV-011 | `catalog.performance.sales_opened` | EVT | `{performanceId, phaseId, seatMapVersionId, salesPolicyVersionId, firstOpen}` | AIM, BKG, FAE, FRG, MAP, OPS, PRC, RCV, REC, SSA, TWN, WRM | — |
| EV-012 | `catalog.performance.sales_paused` | EVT | `{performanceId, pauseReason, incidentId?}` | BKG, FAE, FRG, GSO, PRC, RCV, REC, SSA, WRM | — |
| EV-013 | `catalog.performance.sales_closed` | EVT | `{performanceId}` | BKG, FAE, FRG, GSO, PRC, REC, SSA, TWN, WRM | — |
| EV-014 | `catalog.performance.cancelled` | EVT | `{performanceId, eventId}` | ACC, AIM, BKG, FAE, FRG, GSO, MAP, OPS, PAY, PRC, RCV, REC, RSL, SSA, TKT, TWN, WRM | — |
| EV-015 | `venue.seat_map_version.published` | MAP | `{ eventId, seatMapId, versionId, versionNo, venueId, organizationId, checksum, seatCount, standingCapacity, occurredAt }` | AIM, EVT, FRG, PRC, REC, SSA, TWN | TTM |
| EV-016 | `booking.hold.created` | BKG | `holdId, performanceId, userId?, holdType, seatIds, expiresAt` | AIM, EVT, FAE, FRG, GSO, LAB, OPS, PRC, REC, SSA, WRM | TTM |
| EV-017 | `booking.hold.released` | BKG | `holdId, endReason, seatIds` | AIM, EVT, FAE, FRG, GSO, RCV, REC, WRM | TTM |
| EV-018 | `booking.hold.expired` | BKG | `holdId, endReason, seatIds` | AIM, EVT, FAE, FRG, GSO, RCV, REC, WRM | TTM |
| EV-019 | `booking.hold.converted` | BKG | `holdId, orderId` | AIM, EVT, FAE, FRG, GSO, WRM | TTM |
| EV-020 | `booking.order.created` | BKG | `orderId, userId, performanceId, orderType, totalAmount, expiresAt` | FAE, PRC | PAY |
| EV-021 | `booking.order.paid` | BKG | `orderId, orderType, userId, performanceId, paymentId?` (null với đơn 0 đồng), `items[{orderItemId, performanceSeatId?, zoneInventoryId?, attendeeName?}]` | AIM, EVT, FAE, OPS, PAY, PRC, TKT, WRM | — |
| EV-022 | `booking.order.cancelled` | BKG | `orderId, reason` | AIM, EVT, FAE, FRG, PAY, PRC, REC | — |
| EV-023 | `booking.order.expired` | BKG | `orderId` | FAE, PAY, PRC | — |
| EV-024 | `booking.seat.blocked` | BKG | `performanceId, seatIds, reason, actorId` | EVT, FRG, RCV, REC | TTM |
| EV-025 | `booking.seat.unblocked` | BKG | `{ performanceId, seatIds, reason, actorId }` | EVT, FRG, RCV, REC | TTM |
| EV-026 | `queue.entry.joined` | WRM | `roomId, performanceId, entryId, queueNumber, isGuest` | AIM, FAE | — |
| EV-027 | `queue.entry.admitted` | WRM | `entryId, admittedAt, expiresAt` | AIM, FAE, OPS | — |
| EV-028 | `queue.entry.expired` | WRM | `entryId, endReason` | AIM | — |
| EV-029 | `access.draw.completed` | FAE | `drawId, policyId, performanceId, resultHash, winners` | AIM, GSO, WRM | — |
| EV-030 | `allocation.batch.completed` | GSO | `{ batchId, performanceId, type, selectedAlgorithm, fallbackUsed, metrics, itemCounts, snapshotHash }` | FRG | LAB, OPS, TWN |
| EV-031 | `pricing.price.changed` | PRC | `performanceId, ticketTierId, zoneId?, pricePointKey, oldPriceVnd, newPriceVnd, priceVersion, reason, policyId?` | AIM, FRG, REC | — |
| EV-032 | `pricing.voucher.redeemed` | PRC | `promotionId, voucherId?, orderId, discountVnd` | AIM, EVT | — |
| EV-033 | `payment.payment.succeeded` | PAY | `paymentId, orderId, amount, method, succeededAt` | AIM, BKG, OPS, RSL | TTM |
| EV-034 | `payment.payment.failed` | PAY | `paymentId, orderId, failureCode` | AIM, BKG, RSL | — |
| EV-035 | `payment.refund.requested` | PAY | `refundId, orderId, amount, reason` | AIM, BKG, LAB | TTM |
| EV-036 | `payment.refund.approved` | PAY | `refundId, orderId, orderItemIds[], reason` | OPS, TKT | BKG |
| EV-037 | `payment.refund.succeeded` | PAY | `refundId, orderId, orderItemIds[], amount, reason, restoreVoucher` | AIM, BKG, EVT, FAE, LAB, OPS, PRC, RCV, RSL | — |
| EV-038 | `payment.refund.failed` | PAY | `refundId, attemptCount` | EVT, OPS, RCV, RSL | — |
| EV-039 | `ticket.ticket.issued` | TKT | `ticketId, orderItemId, performanceSeatId?, zoneInventoryId?, ownerUserId` | AIM, BKG, EVT, OPS, PAY, RCV, RSL, TTM | — |
| EV-040 | `ticket.ticket.checked_in` | TKT | `ticketId, performanceId, gateId, at` | AIM, EVT, RSL | TTM, TWN |
| EV-041 | `ticket.ticket.locked` | TKT | `ticketId, lockReason` | RSL | RCV |
| EV-042 | `ticket.ticket.voided` | TKT | `ticketId, voidReason, replacedBy` | RCV, RSL | TTM |
| EV-043 | `ticket.ticket.revoked` | TKT | `ticketId, revokeReason, orderItemId` | LAB, RCV, RSL | PAY, TTM |
| EV-044 | `ticket.ticket.transferred` | TKT | `transferId, oldTicketId, newTicketId, fromUserId, toUserId` | AIM, OPS, RSL | PAY, TTM |
| EV-045 | `resale.listing.created` | RSL | `listingId, ticketId, performanceId, priceVnd` | AIM, FAE | — |
| EV-046 | `resale.listing.sold` | RSL | `listingId, transactionId, oldTicketId, newTicketId` | AIM | OPS, TTM |
| EV-047 | `resale.listing.cancelled` | RSL | `listingId, reason` | RCV | OPS |
| EV-048 | `recovery.incident.reported` | RCV | `incidentId, performanceId, sectionIds, type` | AIM, MAP, PAY | — |
| EV-049 | `recovery.plan.submitted` | RCV | `planId, incidentId, optionId, totalCostVnd` | TWN | — |
| EV-050 | `recovery.plan.approved` | RCV | `{ planId, incidentId, optionId, totalCostVnd }` | **Chưa có consumer** | — |
| EV-051 | `recovery.plan.rejected` | RCV | `{ planId, incidentId, optionId, totalCostVnd }` | **Chưa có consumer** | — |
| EV-052 | `recovery.plan.executed` | RCV | `{ planId, incidentId, optionId, totalCostVnd }` | FRG, PAY | — |
| EV-053 | `recovery.offer.sent` | RCV | `offerId, affectedBookingId, ownerUserId, action` | OPS | — |
| EV-054 | `recovery.offer.accepted` | RCV | `{ offerId, affectedBookingId, ownerUserId, action }` | BKG, TKT | — |
| EV-055 | `recovery.offer.declined` | RCV | `{ offerId, affectedBookingId, ownerUserId, action }` | BKG | — |
| EV-056 | `recovery.offer.expired` | RCV | `{ offerId, affectedBookingId, ownerUserId, action }` | BKG | — |
| EV-057 | `simulation.run.completed` | TWN | `runId`, `scenarioId`, `organizationId`, `purpose`, `recoveryPlanId?`, `replicationGroupId?`, `stale`, `seed`, `resultHash`, `kpiSummary` | AIM, FAE, LAB, RCV | — |
| EV-058 | `ml.model.promoted` | AIM | `{ modelId, family, versionId, previousVersionId, reason: PROMOTION/ROLLBACK, syntheticRatio }` | FRG | EVT, PRC, WRM |
| EV-059 | `lab.run.completed` | LAB | `runId`, `scenarioCode`, `scenarioVersion`, `type`, `environmentId`, `commitSha`, `verdict`, `regressions[]`, `metadataComplete` | AIM | OPS |

### 4.2. Canonical bổ sung ở đặc tả v2

Danh sách chốt ở [spec-v2-mapping](../04-requirements/spec-v2-mapping.md) và quyết định D1/D2 của đợt đồng bộ: `ttm.compensation.proposed` là event bồi thường canonical (thay `recovery.compensation.*`), `payment.reconciliation.discrepancy_found` thay `payment.reconciliation.mismatch_detected`, `payment.settlement.completed` (không phải `.posted`). Ba event `identity.approval.*` là hợp đồng của engine phê duyệt MOD-01 ([authorization §4](authorization.md#4-engine-phê-duyệt-và-separation-of-duties)).

| # | Event | Publisher | Payload tóm tắt | Consumer (module ghi nhận) | Consumer chỉ publisher khai báo |
|---|---|---|---|---|---|
| EV-060 | `identity.organization.verified` | ACC | `{organizationId, approvalRequestId, verifiedAt}` | OPS | EVT |
| EV-061 | `identity.approval.requested` | ACC | `{approvalRequestId, subjectType, subjectId, subjectModule, organizationId?, eventId?, levelCount, currentLevel, requestedBy, expiresAt}` | LAB | OPS |
| EV-062 | `identity.approval.approved` | ACC | `{approvalRequestId, subjectType, subjectId, subjectVersion, approvedBy[], decidedAt}` | AIM, BKG, EVT, LAB, MAP, OPS, PAY, PRC, RCV, REC, RSL, TKT, TTM, TWN | — |
| EV-063 | `identity.approval.rejected` | ACC | `{approvalRequestId, subjectType, subjectId, rejectedBy, level, reason, decidedAt}` | AIM, BKG, EVT, LAB, MAP, OPS, PAY, PRC, RCV, REC, RSL, TKT, TTM, TWN | — |
| EV-064 | `identity.user.deleted` | ACC | `{userId, anonymizedAt}` (không chứa PII) | AIM, EVT, FAE, OPS, REC, SSA | — |
| EV-065 | `identity.session.suspicious_login_detected` | ACC | `{userId, loginHistoryId, sessionId?, riskLevel, signals[], occurredAt}` (không chứa IP đầy đủ) | FAE | OPS |
| EV-066 | `catalog.event.rejected` | EVT | `{eventId, version, reason, approvalRequestId}` | **Chưa có consumer** | OPS |
| EV-067 | `catalog.event.archived` | EVT | `{eventId, archivedAt, fromStatus}` | **Chưa có consumer** | AIM, TTM |
| EV-068 | `catalog.event.refund_processing_started` | EVT | `{eventId, paidOrderCount, expectedRefundVnd}` | LAB, PAY | AIM, OPS |
| EV-069 | `catalog.performance.postponed` | EVT | `{performanceId, eventId, reason, newStartAt?, refundDeadline?}` | AIM, FAE, FRG, GSO, OPS, PRC, RCV, REC, RSL, TKT, TWN, WRM | — |
| EV-070 | `catalog.performance.started` | EVT | `{performanceId, eventId, startedAt, onsiteSales}` | FRG, MAP, PRC, RCV, REC | AIM, TKT |
| EV-071 | `catalog.performance.completed` | EVT | `{performanceId, eventId, completedAt}` | AIM, FRG, PAY, TKT | — |
| EV-072 | `catalog.sales_phase.opened` | EVT | `{phaseId, performanceId, phaseType, tierQuotas, startsAt, endsAt}` | AIM, BKG, FAE, OPS, PRC, WRM | — |
| EV-073 | `catalog.sales_phase.closed` | EVT | `{phaseId, performanceId, closedReason, remainingByTier, rolledToPhaseId?}` | BKG, FAE, PRC, WRM | AIM |
| EV-074 | `catalog.promotion.activated` | EVT | `{promotionId, eventId, benefit, audience, scope, validFrom, validUntil, usageLimitTotal?, usageLimitPerUser, budgetVnd?, stackable, exclusivityGroup?, v | AIM, PRC | — |
| EV-075 | `venue.seat_map_version.change_requested` | MAP | `{ eventId, changeRequestId, seatMapId, oldVersionId, newVersionId, performanceIds, decision, affectedCounts, affectedSeatKeys: { SOLD, HELD, | EVT, GSO, RCV | ACC, BKG, TTM |
| EV-076 | `booking.seat.status_changed` | BKG | `performanceId, seatIds, fromStatus, toStatus, reason?, reservedFor?, actorId?, sourceRef?` — phát cho chuyển đổi khóa/bảo trì/để dành/phục hồi (`BLOCKED | AIM, FRG, RCV, REC | — |
| EV-077 | `booking.hold.payment_started` | BKG | `holdId, orderId, paymentId, seatIds, zoneItems, paymentDeadlineAt` | FRG | AIM, TTM |
| EV-078 | `pricing.policy.approved` | PRC | `policyId, policyVersion, performanceId?, eventId, approvalRequestId, approvedBy, effectiveFrom` | **Chưa có consumer** | — |
| EV-079 | `payment.wallet.topped_up` | PAY | `walletId, userId, amount, topupId` | AIM | OPS, TTM |
| EV-080 | `payment.reconciliation.completed` | PAY | `runId, runType, businessDate?, itemsByType, criticalCount` | **Chưa có consumer** | AIM, OPS, TTM |
| EV-081 | `payment.reconciliation.discrepancy_found` | PAY | `runId, itemId, itemType, severity, paymentId?, orderId?` | RCV, TTM | OPS |
| EV-082 | `payment.settlement.completed` | PAY | `settlementId, organizationId, eventId, netPayable, payoutEntryId` | AIM | EVT, OPS, TTM |
| EV-083 | `payment.payment.orphaned` | PAY | `paymentId, orderId, missingOrderItemIds[], paidAt, detectedAt` | AIM, RCV, TTM | TKT |
| EV-084 | `ticket.ticket.reissued` | TKT | `oldTicketId, newTicketId, reason, actorType, supportCaseId?, recoveryOfferId?` | OPS | RCV, TTM |
| EV-085 | `ticket.transfer.requested` | TKT | `transferId, ticketId, fromUserId, toUserId, expiresAt, feeAmount` | AIM, OPS | TTM |
| EV-086 | `ticket.transfer.accepted` | TKT | `transferId, oldTicketId, newTicketId, fromUserId, toUserId` | AIM, OPS | TTM |
| EV-087 | `ticket.checkin.rejected` | TKT | `checkinId, ticketId?, eventId, performanceId, gateId, result, inputMethod, exceptionId?` — không PII | **Chưa có consumer** | AIM, TTM |
| EV-088 | `support.case.created` | TKT | `caseId, caseNumber, category, priority, queue, requesterUserId, links[]` | **Chưa có consumer** | OPS, TTM |
| EV-089 | `support.case.resolved` | TKT | `caseId, resolutionCode, resolutionRefs[], resolvedBy` | **Chưa có consumer** | AIM, OPS, TTM |
| EV-090 | `resale.listing.reserved` | RSL | `listingId, transactionId, performanceId, reservedUntil` | **Chưa có consumer** | AIM, OPS |
| EV-091 | `resale.transaction.completed` | RSL | `transactionId, listingId, oldTicketId, newTicketId, amountVnd, performanceId` | AIM | OPS, TKT, TTM |
| EV-092 | `ml.anomaly.detected` | AIM | `{ alertId, anomalyType, detector, ruleCode?, severity, score, subjectType, subjectUserId?, subjectPseudoId, organizationId? | ACC, FAE, RSL | — |
| EV-093 | `report.run.completed` | AIM | `{ runId, definitionId?, templateCode, status, periodStart, periodEnd, dataAsOf, requestedBy, recipients[] }` | **Chưa có consumer** | OPS |
| EV-094 | `recovery.incident.closed` | RCV | `incidentId, incidentType, performanceId?, eventId?, closedAt, reportRef — MOD-20, MOD-14, Analytics` | AIM, TTM | OPS |
| EV-095 | `recovery.offer.alternative_requested` | RCV | `offerId, affectedBookingId, planId, requestCount` | **Chưa có consumer** | — |
| EV-096 | `access.risk.flagged` | FAE | `assessmentId, userId, eventId, score, level, topReasons[], ruleSetVersion` | ACC, RSL | AIM, OPS, TTM |
| EV-097 | `access.restriction.applied` | FAE | `restrictionId, userId, type, scope, eventId?, expiresAt, reasonCategory, automatic` | **Chưa có consumer** | OPS, WRM |
| EV-098 | `fragmentation.alert.raised` | FRG | Payload `{alertId, performanceId, eventId, organizationId, zoneType, zoneId, severity, metrics, snapshotId}`; consumer: Notification Center MOD-1 | **Chưa có consumer** | OPS |
| EV-099 | `twin.config.promotion_requested` | TWN | `promotionId`, `approvalRequestId`, `organizationId`, `eventId`, `performanceId`, `category`, `targetModule`, `changes[]` {`field`, `current | **Chưa có consumer** | — |
| EV-100 | `ttm.investigation.completed` | TTM | investigationId, source {type, ref}, supportCaseId?, incidentId?, rootCauseCategory, failingStep, affectedTransactions, compensationIds[] | RCV | — |
| EV-101 | `ttm.compensation.proposed` | TTM | `compensationId, type, amountVnd, targets, approvalRequestId, investigationId?` | **Chưa có consumer** | — |
| EV-102 | `notification.delivery.failed` | OPS | Payload `{ deliveryId, notificationId, type, channel, recipientUserId, lastErrorCode, attempts, sourceEventId }`; phát đúng một lần khi delivery chuy | FAE, FRG, TKT | TTM |

## 5. Event module-internal

Event phát qua outbox nhưng chỉ phục vụ chính module (cache, audit, thông báo qua MOD-14, MOD-20 replay). Module khác **không** nên subscribe; trường hợp đang bị tiêu thụ liệt kê ở §6.3.

### 5.1. MOD-01 ACC (18 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `identity.approval.cancelled` | — | — |
| `identity.approval.expired` | MAP | — |
| `identity.approval.step_approved` | — | — |
| `identity.break_glass.activated` | — | — |
| `identity.member.reactivated` | — | — |
| `identity.member.suspended` | — | — |
| `identity.notification_preferences.updated` | — | — |
| `identity.organization.ownership_transferred` | — | — |
| `identity.organization.reactivated` | EVT | — |
| `identity.organization.suspended` | EVT | — |
| `identity.profile.preferences_updated` | — | — |
| `identity.role.revoked` | — | — |
| `identity.role_permission.changed` | — | — |
| `identity.session.revoked` | — | — |
| `identity.user.email_changed` | — | — |
| `identity.user.email_verified` | — | — |
| `identity.user.unlocked` | — | — |
| `identity.violation.resolved` | — | — |

### 5.2. MOD-02 EVT (12 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `catalog.event.cancellation_requested` | — | OPS |
| `catalog.event.updated` | — | OPS |
| `catalog.invitation.requested` | — | — |
| `catalog.invitation.revoked` | — | — |
| `catalog.performance.seat_map_rebound` | — | BKG, MAP, RCV |
| `catalog.policy.changed` | — | OPS |
| `catalog.promotion.ended` | — | — |
| `catalog.promotion.suspended` | — | — |
| `catalog.promotion.updated` | — | — |
| `catalog.ticket_tier.changed` | — | OPS |
| `catalog.venue.updated` | — | — |
| `catalog.voucher.disabled` | — | — |

### 5.3. MOD-03 MAP (8 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `venue.seat_map.created` | — | — |
| `venue.seat_map_change_request.applied` | — | EVT, OPS, RCV |
| `venue.seat_map_change_request.approved` | — | EVT, OPS, RCV |
| `venue.seat_map_change_request.cancelled` | — | EVT, OPS, RCV |
| `venue.seat_map_change_request.rejected` | — | EVT, OPS, RCV |
| `venue.seat_map_version.archived` | — | EVT |
| `venue.seat_map_version.impact_assessed` | — | EVT, RCV |
| `venue.seat_map_version.restored` | — | TTM |

### 5.4. MOD-04 BKG (6 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `booking.hold.expiring` | — | OPS |
| `booking.hold.items_swapped` | — | FRG, TTM |
| `booking.inventory.materialized` | — | EVT |
| `booking.order.anomaly_detected` | — | OPS, TTM |
| `booking.order.anomaly_resolved` | — | OPS, TTM |
| `booking.order.checkout_confirmed` | — | PAY |

### 5.5. MOD-05 WRM (11 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `queue.entry.abandoned` | — | — |
| `queue.entry.max_wait_warned` | — | OPS |
| `queue.entry.recalled` | — | OPS |
| `queue.entry.rejected` | — | — |
| `queue.entry.skipped` | — | OPS |
| `queue.entry.used` | — | — |
| `queue.room.closed` | — | — |
| `queue.room.opened` | — | — |
| `queue.room.overload_changed` | — | OPS |
| `queue.room.paused` | — | — |
| `queue.room.rate_changed` | — | — |

### 5.6. MOD-06 SSA (3 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `allocation.policy.updated` | — | GSO, REC |
| `allocation.suggestion.resumed` | — | OPS |
| `allocation.suggestion.suspended` | — | OPS |

### 5.7. MOD-07 PRC (7 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `pricing.policy.activated` | — | — |
| `pricing.policy.rejected` | — | — |
| `pricing.policy.retired` | — | — |
| `pricing.policy.submitted` | — | — |
| `pricing.price_table.published` | — | — |
| `pricing.pricing.frozen` | — | — |
| `pricing.pricing.unfrozen` | — | — |

### 5.8. MOD-08 PAY (10 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `payment.escrow.settled` | — | EVT |
| `payment.export.ready` | — | OPS |
| `payment.payment.cancelled` | — | TTM |
| `payment.payment.orphan_resolved` | — | OPS, TTM |
| `payment.receipt.issued` | — | OPS |
| `payment.refund.rejected` | — | OPS |
| `payment.refund_batch.completed` | RCV | OPS |
| `payment.transfer_fee.charged` | — | TKT |
| `payment.wallet.locked` | — | OPS, TTM |
| `payment.wallet.unlocked` | — | OPS, TTM |

### 5.9. MOD-09 TKT (10 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `support.case.closed` | — | OPS |
| `support.case.escalated` | — | OPS |
| `ticket.checkin.duplicate_detected` | — | OPS |
| `ticket.gate.overloaded` | — | AIM, OPS |
| `ticket.scan.anomaly_detected` | — | AIM, OPS |
| `ticket.ticket.revoke_skipped` | — | PAY |
| `ticket.ticket.unlocked` | — | RCV, RSL |
| `ticket.transfer.cancelled` | — | OPS, PAY |
| `ticket.transfer.declined` | — | OPS, PAY |
| `ticket.transfer.expired` | — | OPS, PAY |

### 5.10. MOD-10 RSL (14 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `resale.dispute.opened` | — | — |
| `resale.dispute.resolved` | — | — |
| `resale.listing.expired` | — | — |
| `resale.policy.updated` | — | — |
| `resale.risk_case.opened` | — | — |
| `resale.risk_case.resolved` | — | — |
| `resale.saga.stuck` | — | — |
| `resale.transaction.compensated` | — | — |
| `resale.transaction.escrowed` | — | — |
| `resale.transaction.expired` | — | — |
| `resale.transaction.failed` | — | — |
| `resale.transaction.refunded` | — | — |
| `resale.transaction.review_held` | — | — |
| `resale.transaction.settled` | — | — |

### 5.11. MOD-11 AIM (14 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `ml.alert.status_changed` | — | OPS, TTM |
| `ml.dataset.built` | — | — |
| `ml.dataset.failed` | — | — |
| `ml.model.degraded` | — | OPS, TTM |
| `ml.model.disabled` | — | — |
| `ml.model.serving_mode_changed` | — | OPS, TTM |
| `ml.model_version.evaluated` | — | — |
| `ml.model_version.promotion_requested` | — | — |
| `ml.model_version.rejected` | — | — |
| `ml.model_version.trained` | — | — |
| `ml.model_version.training_failed` | — | — |
| `ml.prediction.batch_completed` | — | — |
| `report.export.expired` | — | OPS, TTM |
| `report.export.ready` | — | OPS, TTM |

### 5.12. MOD-12 RCV (10 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `recovery.incident.assigned` | — | — |
| `recovery.incident.confirmed` | — | — |
| `recovery.incident.dismissed` | — | — |
| `recovery.incident.reclassified` | — | — |
| `recovery.incident.resolved` | — | — |
| `recovery.plan.completed` | — | — |
| `recovery.plan.failed` | — | — |
| `recovery.plan.revised` | — | — |
| `recovery.plan.simulated` | — | — |
| `recovery.plan.superseded` | — | — |

### 5.13. MOD-13 LAB (7 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `lab.run.approved` | — | OPS |
| `lab.run.cancelled` | — | OPS |
| `lab.run.correctness_violated` | — | OPS |
| `lab.run.created` | — | OPS |
| `lab.run.failed` | — | OPS |
| `lab.run.rejected` | — | OPS |
| `lab.run.started` | — | OPS |

### 5.14. MOD-14 OPS (6 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `ops.feature_flag.changed` | — | — |
| `ops.job.dead_lettered` | — | — |
| `ops.maintenance_window.ended` | — | BKG, PAY, WRM |
| `ops.maintenance_window.scheduled` | — | BKG, PAY, WRM |
| `ops.maintenance_window.started` | — | BKG, PAY, WRM |
| `ops.system_limit.changed` | — | — |

### 5.15. MOD-15 GSO (7 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `allocation.batch.cancelled` | — | AIM, OPS |
| `allocation.batch.closed` | — | AIM, OPS |
| `allocation.batch.committed` | — | AIM, OPS |
| `allocation.batch.failed` | — | AIM, OPS |
| `allocation.batch.finalized` | — | AIM, OPS |
| `allocation.batch.opened` | — | AIM, OPS |
| `allocation.item.resolved` | — | OPS |

### 5.16. MOD-16 FAE (14 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `access.appeal.resolved` | — | OPS, TKT |
| `access.appeal.submitted` | — | OPS, TKT |
| `access.draw.registration_closed` | — | — |
| `access.entry.excluded` | — | OPS |
| `access.entry.promoted` | — | OPS |
| `access.policy.activated` | — | WRM |
| `access.policy.closed` | — | WRM |
| `access.policy.deactivated` | — | WRM |
| `access.policy.paused` | — | WRM |
| `access.policy.resumed` | — | WRM |
| `access.policy.stage_advanced` | — | WRM |
| `access.quota.released` | — | — |
| `access.restriction.lifted` | — | OPS, WRM |
| `access.rules.published` | — | OPS |

### 5.17. MOD-17 FRG (4 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `fragmentation.alert.resolved` | — | OPS |
| `fragmentation.recommendation.decided` | — | — |
| `fragmentation.recommendation.proposed` | — | OPS |
| `fragmentation.snapshot.completed` | — | LAB |

### 5.18. MOD-18 REC (2 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `recommendation.preset.activated` | — | — |
| `recommendation.setting.changed` | — | — |

### 5.19. MOD-19 TWN (11 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `simulation.run.cancelled` | — | — |
| `simulation.run.failed` | — | RCV |
| `simulation.run.paused` | — | — |
| `simulation.run.resumed` | — | — |
| `simulation.run.started` | — | — |
| `simulation.scenario.created` | — | — |
| `twin.config.promotion_applied` | — | — |
| `twin.config.promotion_cancelled` | — | ACC |
| `twin.config.promotion_expired` | — | — |
| `twin.config.promotion_failed` | — | — |
| `twin.config.promotion_rejected` | — | — |

### 5.20. MOD-20 TTM (6 event)

| Event | Module khác đang tiêu thụ | Publisher ghi consumer |
|---|---|---|
| `recovery.replay_session.completed` | — | — |
| `ttm.compensation.approved` | — | — |
| `ttm.compensation.cancelled` | — | — |
| `ttm.compensation.executed` | — | — |
| `ttm.compensation.failed` | — | — |
| `ttm.compensation.rejected` | — | — |

## 6. Phân tích nhất quán

### 6.1. Được tiêu thụ nhưng không có publisher

Không có event nào: mọi event được module khác nhắc tới đều có module sở hữu context khai báo phát. Lưu ý cách viết rút gọn `catalog.performance.sales_paused` / `sales_closed` / `cancelled` / `postponed` (MOD-06, MOD-15, MOD-18) được hiểu là `catalog.performance.cancelled` và `catalog.performance.postponed` (không tồn tại `catalog.performance.sales_cancelled`) — nên viết đầy đủ tên (DEV-02).

### 6.2. Canonical có publisher nhưng chưa có consumer khai báo

Event vẫn được ghi `domain_events` cho audit, MOD-20 TTM (replay/điều tra) và analytics. Cột "Publisher ghi consumer" cho biết module nào **cần bổ sung** khai báo tiêu thụ nếu thực sự subscribe.

| Event | Publisher | Publisher ghi consumer | Nhận định |
|---|---|---|---|
| `identity.organization.created` | ACC | — | Audit/TTM/analytics |
| `catalog.event.submitted` | EVT | OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `catalog.event.approved` | EVT | OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `recovery.plan.approved` | RCV | — | Quyết định qua engine MOD-01 (`identity.approval.approved`); event giữ cho audit/TTM |
| `recovery.plan.rejected` | RCV | — | Như trên |
| `catalog.event.rejected` | EVT | OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `catalog.event.archived` | EVT | AIM, TTM | Consumer do publisher ghi chưa khai báo ngược lại |
| `pricing.policy.approved` | PRC | — | PRC tự kích hoạt; MOD-11/MOD-19 chưa khai báo dùng |
| `payment.reconciliation.completed` | PAY | AIM, OPS, TTM | Consumer do publisher ghi chưa khai báo ngược lại |
| `ticket.checkin.rejected` | TKT | AIM, TTM | Consumer do publisher ghi chưa khai báo ngược lại |
| `support.case.created` | TKT | OPS, TTM | Consumer do publisher ghi chưa khai báo ngược lại |
| `support.case.resolved` | TKT | AIM, OPS, TTM | Consumer do publisher ghi chưa khai báo ngược lại |
| `resale.listing.reserved` | RSL | AIM, OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `report.run.completed` | AIM | OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `recovery.offer.alternative_requested` | RCV | — | RCV xử lý nội bộ; MOD-14 thông báo Operator chưa khai báo |
| `access.restriction.applied` | FAE | OPS, WRM | Consumer do publisher ghi chưa khai báo ngược lại |
| `fragmentation.alert.raised` | FRG | OPS | Consumer do publisher ghi chưa khai báo ngược lại |
| `twin.config.promotion_requested` | TWN | — | Đặc tả v2 yêu cầu module đích (BKG/WRM/FAE/PRC/GSO) áp cấu hình sau khi duyệt — chưa module đích nào khai báo; hiện TWN tự áp qua port nội bộ (API-TWN-034). Cần chốt |
| `ttm.compensation.proposed` | TTM | — | Canonical theo D1; MOD-01 nhận yêu cầu duyệt đồng bộ, PAY thực thi qua `CompensationService` (API-PAY-052) — không subscribe. Thông báo/analytics chưa khai báo |

### 6.3. Event nội bộ đang bị module khác tiêu thụ

| Event | Publisher | Consumer | Đề xuất |
|---|---|---|---|
| `identity.approval.expired` | ACC | MAP | Nâng thành canonical (hợp đồng ổn định, `schemaVersion`) hoặc consumer chuyển sang canonical tương ứng |
| `identity.organization.reactivated` | ACC | EVT | Nâng thành canonical (hợp đồng ổn định, `schemaVersion`) hoặc consumer chuyển sang canonical tương ứng |
| `identity.organization.suspended` | ACC | EVT | Nâng thành canonical (hợp đồng ổn định, `schemaVersion`) hoặc consumer chuyển sang canonical tương ứng |
| `payment.refund_batch.completed` | PAY | RCV | Nâng thành canonical (hợp đồng ổn định, `schemaVersion`) hoặc consumer chuyển sang canonical tương ứng |

### 6.4. Event Deprecated

| Event | Publisher cũ | Thay bằng | Còn được nhắc ở |
|---|---|---|---|
| `payment.reconciliation.mismatch_detected` | PAY | D2 → `payment.reconciliation.discrepancy_found` | PAY (đều ghi chú Deprecated) |
| `payment.settlement.posted` | PAY | D2 → `payment.settlement.completed` | PAY (đều ghi chú Deprecated) |
| `pricing.promotion.activated` | PRC | ADR-014 → `catalog.promotion.*` (MOD-02) | PRC (đều ghi chú Deprecated) |
| `pricing.promotion.ended` | PRC | ADR-014 → `catalog.promotion.*` (MOD-02) | PRC (đều ghi chú Deprecated) |
| `pricing.promotion.suspended` | PRC | ADR-014 → `catalog.promotion.*` (MOD-02) | PRC (đều ghi chú Deprecated) |
| `recovery.compensation.requested` | TTM | D1 → `ttm.compensation.*` (`ttm.compensation.proposed` canonical) | TTM (đều ghi chú Deprecated) |

### 6.5. Đặt tên, payload và khai báo chưa thống nhất

| # | Vấn đề | Chi tiết | Đề xuất / trạng thái |
|---|---|---|---|
| DEV-01 | MOD-20 phát event dưới context `recovery` | Đã xử lý phần bồi thường theo D1: TTM phát `ttm.compensation.*`, `recovery.compensation.*` Deprecated. Còn `recovery.replay_session.completed` do TTM phát trong context của MOD-12 | Đề xuất đổi thành `ttm.replay_session.completed` (giữ tên cũ Deprecated) — chờ MOD-20 |
| DEV-02 | Wildcard / rút gọn trong tài liệu | Ví dụ `ml.model_version.*` (MOD-11), `catalog.performance.*` (MOD-19 workflows), `support.case.created/resolved` (MOD-09), `sales_paused` / `cancelled` (MOD-06, 15, 18) | Liệt kê tên đầy đủ trong `dependencies.md` để kiểm được bằng script |
| DEV-03 | Payload `access.draw.completed` | FAE phát `drawId, policyId, performanceId, resultHash, winners`; GSO mô tả `winners: [{userId, rank, request}]` | FAE chốt schema `winners[]` gồm `userId, rank, requestedQuantity` |
| DEV-04 | GSO giả định `type: "ALLOCATION"` trong `booking.hold.*` | BKG phát `holdType` (không phải `type`) | GSO đọc `holdType` |
| DEV-05 | `payment.payment.succeeded` thiếu khóa liên kết resale | RSL cần liên kết resale transaction; PAY phát `paymentId, orderId, amount, method, succeededAt` | PAY thêm `purpose`/`referenceId` (order hoặc resale transaction) |
| DEV-06 | Tên WS khác domain event | WS `resale.saga_stuck` ↔ domain `resale.saga.stuck`; WS `fragmentation.alert_raised` ↔ domain `fragmentation.alert.raised` | Chấp nhận (quy ước WS `<context>.<topic>`), ánh xạ ở [websocket-events](websocket-events.md) |
| DEV-07 | Consumer thông báo chưa ghi nhận ở MOD-14 | Từ đặc tả v2 Notification Center thuộc **MOD-14 OPS** ([integration-events §5](integration-events.md#5-notification-center-mod-14--tiêu-thụ-event)); nhiều publisher ghi "Notification"/MOD-14 là consumer nhưng `dependencies.md` của MOD-14 chưa liệt kê đủ (cột "Consumer chỉ publisher khai báo" có `OPS` ở §4, §5) | MOD-14 bổ sung danh sách event → template trong `dependencies.md` |
| DEV-08 | MOD-20 được ghi là consumer | Nhiều publisher ghi MOD-20 là consumer; MOD-20 đọc thẳng `domain_events` (append-only, INV-013) để dựng timeline/replay, không subscribe từng event | Hợp lệ — không cần khai báo subscribe; giữ cột để truy vết |
| DEV-09 | Consumer ngầm của event nội bộ FAE | MOD-16 ghi WRM tiêu thụ `access.policy.paused/resumed/stage_advanced` nhưng MOD-05 không khai báo | Nâng 3 event thành canonical và bổ sung `dependencies.md` MOD-05, hoặc WRM gọi đồng bộ FAE |
| DEV-10 | `booking.order.late_payment_detected` (nội bộ BKG) | Trước đây BKG phát event này để MOD-08 hoàn tiền, nhưng MOD-08 không khai báo tiêu thụ | **Đã xử lý:** BKG ghi lệnh RefundLatePayment trong TX, relay chuyển PAY sau commit (WF-GEN-014, WF-PAY-003); event bị bỏ, không còn trong danh mục |
| DEV-11 | `twin.config.promotion_requested` không có module đích tiêu thụ | Đặc tả v2: cấu hình kịch bản được duyệt sẽ áp lên sự kiện thật; chưa module đích (WRM/FAE/PRC/GSO/BKG) nào khai báo | Chốt cơ chế áp (event vs port API-TWN-034) — mở |
| DEV-12 | Tên Deprecated còn dùng ngoài phần ghi chú | `07-dynamic-pricing/state-machine.md` vẫn ghi `pricing.promotion.activated` là event chuyển trạng thái | MOD-07 sửa sang ghi chú Deprecated → `catalog.promotion.activated` |

## 7. Chuỗi event theo luồng nghiệp vụ

Mã luồng WF-GEN-NNN theo [07-workflows](../07-workflows/README.md) (WF01–WF30 của đặc tả v2).

| Luồng | Chuỗi |
|---|---|
| [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md) Onboarding tổ chức | `identity.organization.created` → `identity.approval.requested` → `identity.approval.approved` → `identity.organization.verified` |
| [WF-GEN-003](../07-workflows/wf03-event-creation-review.md) Tạo & duyệt sự kiện | `catalog.event.submitted` → `identity.approval.requested` → `identity.approval.approved`/`rejected` → `catalog.event.approved`/`catalog.event.rejected` → `catalog.event.published` |
| [WF-GEN-005](../07-workflows/wf05-sales-configuration.md) Cấu hình bán | `catalog.sales_phase.opened` → `catalog.performance.sales_opened` → … → `catalog.sales_phase.closed` |
| [WF-GEN-007](../07-workflows/wf07-waiting-room.md) Phòng chờ | `queue.entry.joined` → `queue.entry.admitted` → `booking.hold.created` (hoặc `queue.entry.expired`) |
| [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) Tối ưu toàn cục | `access.draw.completed` → `allocation.batch.completed` → `booking.hold.created` (hold `ALLOCATION`) |
| [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md)–[013](../07-workflows/wf13-payment-ticket-issuance.md) Giữ ghế → mua | `booking.hold.created` → `booking.order.created` → `booking.hold.payment_started` → `payment.payment.succeeded` → `booking.order.paid` → `booking.hold.converted` → `pricing.voucher.redeemed` + `ticket.ticket.issued` |
| [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) Thanh toán trễ | `booking.hold.expired` → `payment.payment.succeeded` (trễ) → ghi lệnh RefundLatePayment qua outbox cho PAY sau commit (BKG → PAY, DEV-10) → `payment.refund.requested` → `payment.refund.succeeded` |
| [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) Đã trả tiền chưa có vé | `payment.payment.orphaned` → `ttm.investigation.completed` → `ticket.ticket.reissued`/`ticket.ticket.issued` hoặc `payment.refund.requested` |
| [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md) Hủy đơn & hoàn tiền | `payment.refund.requested` → `identity.approval.approved` → `payment.refund.approved` → `ticket.ticket.revoked` → `payment.refund.succeeded` |
| [WF-GEN-017](../07-workflows/wf17-ticket-transfer.md)/[018](../07-workflows/wf18-ticket-gift.md) Chuyển nhượng/tặng vé | `ticket.transfer.requested` → `ticket.transfer.accepted` → `ticket.ticket.transferred` (phí giữ bằng wallet hold khi yêu cầu, thu khi chấp nhận — D6) |
| [WF-GEN-019](../07-workflows/wf19-checkin.md) Check-in | `ticket.ticket.checked_in` hoặc `ticket.checkin.rejected` |
| [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) Đổi sơ đồ sau mở bán | `venue.seat_map_version.change_requested` → `identity.approval.approved` → `catalog.performance.seat_map_rebound` (nội bộ EVT, D13) → `recovery.incident.reported` (nếu ghế bị ảnh hưởng) |
| [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) Tái phân bổ hàng loạt | `recovery.incident.reported` → `booking.seat.status_changed` (`RECOVERY_HOLD`) → `recovery.plan.submitted` → `identity.approval.approved` → `recovery.plan.executed` → `recovery.offer.sent` → `recovery.offer.accepted`/`declined`/`expired`/`alternative_requested` → `ticket.ticket.reissued` hoặc `payment.refund.requested` → `recovery.incident.closed` |
| [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md)/[024](../07-workflows/wf24-bulk-refund.md) Hoãn/hủy & hoàn tiền hàng loạt | `catalog.event.postponed`/`catalog.performance.postponed` hoặc `catalog.event.cancelled` → `catalog.event.refund_processing_started` → `payment.refund.succeeded` (×N, mục tiêu 10.000 giao dịch — chưa đo) → `ticket.ticket.revoked` → `payment.refund_batch.completed` (nội bộ PAY) → `catalog.event.archived` |
| [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) Đối soát & quyết toán | `payment.reconciliation.completed` / `payment.reconciliation.discrepancy_found` → `identity.approval.approved` (`SETTLEMENT`) → `payment.settlement.completed` |
| [WF-GEN-026](../07-workflows/wf26-anomaly-detection.md) Phát hiện bất thường | `ml.anomaly.detected` → `access.risk.flagged` → `access.restriction.applied` |
| [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) Mô phỏng chiến lược bán | `simulation.run.completed` → `twin.config.promotion_requested` → `identity.approval.approved` → `twin.config.promotion_applied` (nội bộ TWN, Phase 5) |
| [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) Truy vết khiếu nại | `support.case.created` → `ttm.investigation.completed` → `ttm.compensation.proposed` → `identity.approval.approved` → `ttm.compensation.executed` (nội bộ) → `support.case.resolved` |
| [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) Phân tích sau sự kiện | `catalog.performance.completed` → `catalog.event.completed` → `report.run.completed` |

Chi tiết saga: [consistency-strategy](../08-system-design/consistency-strategy.md); tổng quan luồng: [overall-flows](../07-workflows/overall-flows.md).

## 8. Liên kết

[api-overview](api-overview.md) · [api-conventions](api-conventions.md) · [websocket-events](websocket-events.md) · [integration-events](integration-events.md) · [error-codes](error-codes.md) · [event-driven-design](../08-system-design/event-driven-design.md) · [domain-model](../08-system-design/domain-model.md)

### EV-021 → EV-039 và xử lý thu muộn

Mỗi item phải có đúng một định danh inventory. TKT đối chiếu theo orderItemId qua cổng đọc BKG trong cùng suất, lấy tier và section của lần mua. Với khu đứng, dùng zoneInventoryId, không unique theo khu. Giữ nguyên nhánh performanceSeatId cho consumer cũ, kiểm thử consumer hiểu null trước khi bật bán khu đứng. Một EV-039 cho mỗi vé được tạo, tác vụ đếm theo item phải chống lặp kể cả khi cấp lại.

`RefundLatePayment` là lệnh nội bộ một đích, không phải broadcast của EV-021. BKG ghi outbox cùng quyết định đơn hết hạn, PAY nhận qua inbox và đối chiếu paymentId, orderId, trạng thái thu cùng quyết định bồi hoàn hiện có. Retry không tạo khoản hoàn thứ hai. Xem [WF14](../07-workflows/wf14-late-payment-after-hold-expiry.md).

Với EV-036/037, kiểm reason và đối chiếu danh sách orderItemIds trước khi thay đổi tồn. DUPLICATE_CHARGE không có item bán bị hủy, mảng rỗng, tra surplus_attempt_id qua refundId tại PAY. Không tính lại danh sách từ toàn bộ đơn, không thu hồi vé đã cấp đúng. Với hoàn item, dedupe theo refundId và từng orderItemId kể cả khu đứng.

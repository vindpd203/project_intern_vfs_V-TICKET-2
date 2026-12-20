# API Specification — MOD-20 Transaction Time Machine (TTM)

> Trạng thái mọi API: **⬜ Planned**. Quy ước: [api-conventions.md](../../10-api/api-conventions.md), [error-codes.md](../../10-api/error-codes.md).
> Base `/api/v1`, Bearer JWT, problem+json với `code`. `IK` = header `Idempotency-Key` bắt buộc. Mọi response chứa PII đã che (BR-TTM-009) trừ khi kèm header `X-PII-Reveal-Token` hợp lệ cho đúng target.
> **Không tồn tại** endpoint ghi `domain_events`, `audit_logs` hay bảng module khác.

## 1. Tổng hợp endpoint

| API | Method | Path | Permission | HTTP | Idempotency | Feature |
|---|---|---|---|---|---|---|
| API-TTM-001 | GET | `/ttm/timeline` | PERM-TTM-001 | 200 | — | FEAT-TTM-001 |
| API-TTM-002 | GET | `/ttm/transactions/search` | PERM-TTM-002 | 200 | — | FEAT-TTM-002 |
| API-TTM-003 | POST | `/ttm/snapshots` | PERM-TTM-003 | 201 / 200 (đã có) | IK | FEAT-TTM-003 |
| API-TTM-004 | GET | `/ttm/snapshots/{snapshotId}` | PERM-TTM-004 | 200 | — | FEAT-TTM-003 |
| API-TTM-005 | POST | `/ttm/reconstructions` | PERM-TTM-005 | 200 | — (không thay đổi trạng thái) | FEAT-TTM-004 |
| API-TTM-006 | POST | `/ttm/comparisons` | PERM-TTM-006 | 200 | — | FEAT-TTM-005 |
| API-TTM-007 | POST | `/ttm/replay-sessions` | PERM-TTM-007 | 201 | IK | FEAT-TTM-006 |
| API-TTM-008 | GET | `/ttm/replay-sessions/{sessionId}` | PERM-TTM-008 | 200 | — | FEAT-TTM-006 |
| API-TTM-009 | POST | `/ttm/replay-sessions/{sessionId}/cancel` | PERM-TTM-007 | 200 | IK | FEAT-TTM-006 |
| API-TTM-010 | PUT | `/ttm/replay-sessions/{sessionId}/findings` | PERM-TTM-009 | 200 | `If-Match` | FEAT-TTM-007 — `Deprecated (ADR-014) → API-TTM-033` |
| API-TTM-011 | GET | `/ttm/traces/{traceId}` | PERM-TTM-010 | 200 | — | FEAT-TTM-008 |
| API-TTM-012 | POST | `/ttm/replay-sessions/{sessionId}/what-if` | PERM-TTM-011 | 202 | IK | FEAT-TTM-009 |
| API-TTM-013 | POST | `/ttm/compensations` | PERM-TTM-012 | 201 | IK | FEAT-TTM-010 |
| API-TTM-014 | POST | `/ttm/compensations/{compensationId}/submit` | PERM-TTM-012 | 200 | IK | FEAT-TTM-010 |
| API-TTM-015 | POST | `/ttm/compensations/{compensationId}/approvals` | PERM-TTM-013 | 201 | IK | FEAT-TTM-010 — `Deprecated (ADR-014) → quyết định duyệt tại engine phê duyệt MOD-01` |
| API-TTM-016 | POST | `/ttm/compensations/{compensationId}/execute` | PERM-TTM-014 | 202 | IK | FEAT-TTM-010 |
| API-TTM-017 | POST | `/ttm/compensations/{compensationId}/cancel` | PERM-TTM-015 | 200 | IK | FEAT-TTM-010 |
| API-TTM-018 | GET | `/ttm/recovery-history` | PERM-TTM-016 | 200 | — | FEAT-TTM-011 |
| API-TTM-019 | GET | `/ttm/audit-trail` | PERM-TTM-017 | 200 | — | FEAT-TTM-012 |
| API-TTM-020 | POST | `/ttm/audit-trail/exports` | PERM-TTM-018 | 202 | IK | FEAT-TTM-012 |
| API-TTM-021 | POST | `/ttm/pii-reveals` | PERM-TTM-019 | 201 | IK | FEAT-TTM-012 |
| API-TTM-022 | GET | `/ttm/compensations/{compensationId}` | PERM-TTM-012 / 013 / 014 | 200 | — | FEAT-TTM-010 |
| API-TTM-023 | GET | `/ttm/compensations` | PERM-TTM-012 / 013 | 200 | — | FEAT-TTM-010 |
| API-TTM-024 | GET | `/ttm/history-catalog` | PERM-TTM-020 | 200 | — | FEAT-TTM-013 |
| API-TTM-025 | GET | `/ttm/context` | PERM-TTM-005 | 200 | — | FEAT-TTM-014 |
| API-TTM-026 | POST | `/ttm/consistency-checks` | PERM-TTM-021 | 202 | IK | FEAT-TTM-015 |
| API-TTM-027 | GET | `/ttm/consistency-checks/{checkId}` | PERM-TTM-022 | 200 | — | FEAT-TTM-015 |
| API-TTM-028 | POST | `/ttm/investigations` | PERM-TTM-023 | 201 | IK | FEAT-TTM-019 |
| API-TTM-029 | GET | `/ttm/investigations` | PERM-TTM-024 | 200 | — | FEAT-TTM-019 |
| API-TTM-030 | GET | `/ttm/investigations/{investigationId}` | PERM-TTM-024 | 200 | — | FEAT-TTM-019 |
| API-TTM-031 | POST | `/ttm/investigations/{investigationId}/failing-step-analyses` | PERM-TTM-023 | 200 | IK | FEAT-TTM-017 |
| API-TTM-032 | POST | `/ttm/investigations/{investigationId}/impact-analyses` | PERM-TTM-023 | 202 | IK | FEAT-TTM-018 |
| API-TTM-033 | PUT | `/ttm/investigations/{investigationId}/findings` | PERM-TTM-009 | 200 | `If-Match` | FEAT-TTM-007 |
| API-TTM-034 | POST | `/ttm/investigations/{investigationId}/conclude` | PERM-TTM-023 | 200 | IK | FEAT-TTM-019 |
| API-TTM-035 | POST | `/ttm/investigations/{investigationId}/reports` | PERM-TTM-025 | 202 | IK | FEAT-TTM-019 |
| API-TTM-036 | POST | `/ttm/investigations/{investigationId}/transitions` | PERM-TTM-023 | 200 | IK | FEAT-TTM-019 |
| API-TTM-037 | GET | `/ttm/audit-trail/{auditLogId}` | PERM-TTM-017 | 200 | — | FEAT-TTM-012 |

## 2. Chi tiết

| API | Params / Body | Response | Validation | BR | Error codes (HTTP) | Transaction |
|---|---|---|---|---|---|---|
| API-TTM-001 | Query: `aggregateType` + `aggregateId` **hoặc** (bổ sung v2) `keyType` (`EVENT`/`PERFORMANCE`/`PERFORMANCE_SEAT`/`USER`) + `keyId`; `from?`, `to?` (bắt buộc ≤ 7 ngày với EVENT/PERFORMANCE/USER), `includeCorrelated?`, `eventTypes?`, `categories?` (FEAT-TTM-013), `cursor`, `limit` (≤ 500) | `{items:[event \| audit], gaps:[{aggregateId, missingVersions}], nextCursor}` | aggregateType hỗ trợ | BR-TTM-001, 009, 010, 018 | `TTM_AGGREGATE_NOT_FOUND` (404), `TTM_FORBIDDEN_SCOPE` (403) | Read (replica được phép) + audit |
| API-TTM-002 | Query: một trong `orderId`, `paymentId`, `refundId`, `ticketId`, `holdId` (Booking ID), `userId`, `correlationId`, `traceId`, `idempotencyKey`, `performanceSeatId` (Seat ID; hoặc `performanceId` + `seatLabel`); hoặc `performanceId` (Session ID) / `eventId` + `from` + `to` (≤ 7 ngày) — bổ sung v2; `cursor`, `limit` | `{items:[{aggregateType, aggregateId, currentStatus, lastEventType, lastSequence, anomalies[]}]}` | BR-TTM-016 | BR-TTM-009, 016, 018 | `TTM_SEARCH_TOO_BROAD` (400), `TTM_FORBIDDEN_SCOPE` (403) | Read + audit |
| API-TTM-003 | Body: `aggregateType`, `aggregateId`, `atSequence?` | `{snapshotId, status, atSequence, stateHash?}` | Projector tồn tại | BR-TTM-012 | `TTM_PROJECTOR_NOT_AVAILABLE` (422) | INSERT snapshot (job fold) |
| API-TTM-004 | — | Snapshot (state che PII) | — | BR-TTM-009 | `TTM_SNAPSHOT_NOT_FOUND` (404) | Read |
| API-TTM-005 | Body: `aggregateType`, `aggregateId`, `at` \| `sequence` | `{state, atSequence, eventsApplied, fromSnapshotId, stateHash, completeness, gaps[]}` | Đúng một trong `at`/`sequence`; ≤ 50.000 event cần fold (lớn hơn → dùng replay) | BR-TTM-010, 011, 017 | `TTM_AGGREGATE_NOT_FOUND_AT_TIME` (404), `TTM_UNKNOWN_EVENT_VERSION` (422), `TTM_PROJECTOR_NOT_AVAILABLE` (422), `TTM_RECONSTRUCTION_TOO_LARGE` (422) | Read |
| API-TTM-006 | Body: `left {aggregateType, aggregateId, at\|sequence}`, `right {… \| current:true}` **hoặc** (bổ sung v2) `around {eventSequence \| auditLogId}` (BR-TTM-030) | `{equal, diff:[{path, left, right, kind}]}` | Cùng aggregateType | BR-TTM-011 | `TTM_COMPARISON_TYPE_MISMATCH` (422) | Read |
| API-TTM-007 | Body: `scope`, `from`/`fromSequence`, `to`/`toSequence`, `piiMode`, `purpose` (`INVESTIGATION`/`WHAT_IF`/`RESIMULATION` — v2), `incidentId?`, `investigationId?`; với `RESIMULATION`: `correlationId`, `overrides?` (FEAT-TTM-016) | `{sessionId, status:"CREATED", estimatedEvents}` | BR-TTM-013 | BR-TTM-002, 013 | `TTM_REPLAY_RANGE_TOO_LARGE` (422), `TTM_REPLAY_CONCURRENCY_LIMIT` (409), `TTM_RESIMULATION_UNSAFE_PORT` (422) | INSERT session + job |
| API-TTM-008 | — | Session + progress + findings (dữ liệu cũ) + whatIfResults + `resimulationResult` (v2) | — | — | `TTM_REPLAY_NOT_FOUND` (404) | Read |
| API-TTM-009 | — | `{status:"CANCELLED"}` | `CREATED/RUNNING` | — | `TTM_REPLAY_INVALID_STATE` (409) | UPDATE |
| API-TTM-010 | Body: `rootCauseCategory`, `summary`, `evidence[]`, `affectedAggregates[]`, `recommendations[]` | Findings (version) + ETag | ≥ 1 evidence tồn tại | BR-TTM-005 | `TTM_EVIDENCE_REQUIRED` (422), `TTM_VERSION_CONFLICT` (409) | UPDATE (optimistic) |
| API-TTM-011 | — | `{spans[], linkedEvents[], expired:boolean}` | traceId 32 hex | BR-TTM-019 | `TTM_TRACE_NOT_FOUND` (404), `TTM_TRACE_BACKEND_UNAVAILABLE` (503) | Read (gọi telemetry backend) |
| API-TTM-012 | Body: `mutations[]` (≤ 50) | `202 {runId}`; kết quả qua GET session / WebSocket | Phiên `COMPLETED` | BR-TTM-002, 015 | `TTM_WHAT_IF_INVALID` (422), `TTM_REPLAY_INVALID_STATE` (409) | Ghi sandbox |
| API-TTM-013 | Body: `targets[]`, `steps[]`, `reason`, `evidenceRefs[]`, `replaySessionId?` | `{compensationId, status:"DRAFT", type, amountVnd}` | [validations.md §3](validations.md) | BR-TTM-003, 005, 006 | `TTM_COMPENSATION_TYPE_UNSUPPORTED` (422), `TTM_COMPENSATION_EXCEEDS_ORIGINAL` (422), `TTM_EVIDENCE_REQUIRED` (422) | INSERT |
| API-TTM-014 | — | `{status:"PENDING_APPROVAL", requiredApprovals[], approvalRequestId}` | `DRAFT`; target `expectedVersion` còn khớp | BR-TTM-007, BR-TTM-028 | `TTM_PRECONDITION_FAILED` (409), `TTM_COMPENSATION_INVALID_STATE` (409), `TTM_APPROVAL_REQUEST_FAILED` (503) | UPDATE + tạo approval request MOD-01 + outbox `ttm.compensation.proposed` |
| API-TTM-015 | Body: `decision` (`APPROVE`/`REJECT`), `comment?` | `{status, missingApprovals[]}` | Comment bắt buộc khi REJECT | BR-TTM-004, 007 | `TTM_SOD_VIOLATION` (403), `TTM_COMPENSATION_INVALID_STATE` (409) | `FOR UPDATE` + UPDATE + outbox |
| API-TTM-016 | — | `202 {status:"EXECUTING"}`; tiến độ qua WebSocket | `APPROVED` hoặc `FAILED` (retry) | BR-TTM-003, 004, 006, 008 | `TTM_SOD_VIOLATION` (403), `TTM_RETRY_LIMIT` (409), `TTM_COMPENSATION_INVALID_STATE` (409) | Saga theo bước |
| API-TTM-017 | Body: `reason` | `{status:"CANCELLED"}` | Người tạo; trước `EXECUTING` | — | `TTM_COMPENSATION_INVALID_STATE` (409), `TTM_COMPENSATION_NOT_FOUND` (404, ngoài scope), `TTM_FORBIDDEN_SCOPE` (403, không phải người tạo) | UPDATE + outbox |
| API-TTM-018 | Query: `organizationId?`, `eventId?`, `kind?`, `from`, `to`, `cursor`, `limit` | `{items[], summary, partial}` | `to − from ≤ 366 ngày` | BR-TTM-018 | `TTM_INVALID_QUERY` (400) | Read (RCV query API + TTM) |
| API-TTM-019 | Query: `actorId?`, `resourceType?`, `resourceId?`, `action?`, `module?`, `result?` (v2), `from`, `to`, `cursor`, `limit` | `{items[], nextCursor}` | — | BR-TTM-001, 009, 018 | `TTM_FORBIDDEN_SCOPE` (403) | Read + audit |
| API-TTM-020 | Body: bộ lọc như API-TTM-019, `format:"csv"` | `202 {exportId}`; link tải ký hạn 1 giờ | ≤ 90 ngày, ≤ 100.000 dòng | BR-TTM-009, 018 | `TTM_EXPORT_RANGE_TOO_LARGE` (422) | Job + audit |
| API-TTM-021 | Body: `targetRef {kind, id}`, `reason` (20–500), `caseRef?` (bắt buộc trừ SA), `breakGlass?` | `{revealToken, expiresAt}` | BR-TTM-009 | BR-TTM-009, 018 | `TTM_PII_REVEAL_REASON_REQUIRED` (422), 403 | INSERT audit (shared kernel) |
| API-TTM-022 | — | Compensation đầy đủ (steps, approvals, evidence) | — | — | `TTM_COMPENSATION_NOT_FOUND` (404) | Read |
| API-TTM-023 | Query: `status?`, `type?`, `awaitingMyApproval?`, `cursor`, `limit` | `{items[], nextCursor}` | — | — | — | Read |
| API-TTM-024 | Query: `performanceId?`, `from?`, `to?` | `{categories:[{code, sources[], aggregateTypes[], ownerModules[], entryCount?, gapCount?, status}]}` | `to − from ≤ 7 ngày` | BR-TTM-020 | `TTM_INVALID_QUERY` (400) | Read |
| API-TTM-025 | Query: một trong `performanceSeatId`, `orderId`, `performanceId`; `at`; `facets` | `{at, asOfSequence, facets{…, source}, evidence[]}` | Đúng một khóa; `at` ≤ now | BR-TTM-022, BR-TTM-021, BR-TTM-009 | `TTM_AGGREGATE_NOT_FOUND_AT_TIME` (404), `TTM_FORBIDDEN_SCOPE` (403), `TTM_PROJECTOR_NOT_AVAILABLE` (422) | Read + audit |
| API-TTM-026 | Body: `scope {performanceId? , from?, to?, paymentReconciliationItemId?}`, `rules?` | `202 {checkId, status:"QUEUED"}` | BR-TTM-023 | BR-TTM-023 | `TTM_CONSISTENCY_SCOPE_TOO_LARGE` (422), `TTM_FORBIDDEN_SCOPE` (403) | INSERT `consistency_checks` + job |
| API-TTM-027 | — | `{checkId, status, partial, discrepancies[], summary}` | — | BR-TTM-009 | `TTM_CONSISTENCY_CHECK_NOT_FOUND` (404) | Read |
| API-TTM-028 | Body: `source {type, ref?}`, `subjectKeys[]`, `title`, `assigneeId?` | `{investigationId, code, status:"OPEN"}` | [validations.md §6](validations.md) | BR-TTM-027 | `TTM_INVALID_QUERY` (400), `TTM_FORBIDDEN_SCOPE` (403) | INSERT + audit |
| API-TTM-029 | Query: `status?`, `source?`, `assigneeId?`, `from?`, `to?`, `cursor`, `limit` | `{items[], nextCursor}` | — | BR-TTM-018 | — | Read |
| API-TTM-030 | — | Hồ sơ đầy đủ: subjectKeys, failingStep, impactScope, findings (version), contextSnapshots, replaySessionIds, compensationIds, reports | — | BR-TTM-009 | `TTM_INVESTIGATION_NOT_FOUND` (404) | Read |
| API-TTM-031 | Body: `correlationId?`, `template?` | `{template, templateVersion, steps[], failingStep, seatOwnershipCheck, asOfSequence}` | Hồ sơ `OPEN` | BR-TTM-025 | `TTM_FLOW_TEMPLATE_NOT_FOUND` (422), `TTM_INVESTIGATION_INVALID_STATE` (409) | Read event + UPDATE `investigations` |
| API-TTM-032 | Body: `signature {template, failingStep, errorCode?, performanceId?, providerCode?}`, `from`, `to` | `202 {analysisId}`; kết quả qua API-TTM-030 / WebSocket | ≤ 7 ngày | BR-TTM-026 | `TTM_IMPACT_RANGE_TOO_LARGE` (422), `TTM_INVESTIGATION_INVALID_STATE` (409) | Job + UPDATE `investigations` |
| API-TTM-033 | Body: `rootCauseCategory`, `summary`, `evidence[]`, `affectedAggregates[]`, `recommendations[]` | Findings (version) + ETag | ≥ 1 evidence tồn tại | BR-TTM-005 | `TTM_EVIDENCE_REQUIRED` (422), `TTM_VERSION_CONFLICT` (409) | UPDATE (optimistic) |
| API-TTM-034 | Body: `conclusion` | `{status:"CONCLUDED"}` | Có findings + failingStep | BR-TTM-027 | `TTM_INVESTIGATION_INCOMPLETE` (422), `TTM_INVESTIGATION_INVALID_STATE` (409) | UPDATE + outbox `ttm.investigation.completed` |
| API-TTM-035 | Body: `formats[]` (`PDF`, `CSV`) | `202 {reportId}`; link tải ký hạn 1 giờ | Hồ sơ `CONCLUDED`/`CLOSED` | BR-TTM-027, BR-TTM-009 | `TTM_INVESTIGATION_INVALID_STATE` (409) | Job + audit |
| API-TTM-036 | Body: `action` (`REOPEN`/`CLOSE`/`CANCEL`), `reason` | `{status}` | Theo [state-machine.md §4](state-machine.md) | BR-TTM-027 | `TTM_INVESTIGATION_OPEN_COMPENSATIONS` (409), `TTM_INVESTIGATION_INVALID_STATE` (409) | UPDATE + audit |
| API-TTM-037 | — | `{id, occurredAt, actor (masked), actorRole, scope, action, module, resourceType, resourceId, result, reason, beforeState, afterState, diff[], approvalHistory[]}` | — | BR-TTM-029 | `TTM_AUDIT_RECORD_NOT_FOUND` (404) | Read (audit + query API engine phê duyệt MOD-01) + audit `audit.read` |

## 3. Ví dụ

### API-TTM-013

```http
POST /api/v1/ttm/compensations
Idempotency-Key: 1a8f6c3e-2b7d-4c1e-9f0a-7e5d4c3b2a19
```

```json
{
  "targets": [{ "aggregateType": "Payment", "aggregateId": "0193f2aa-…", "expectedVersion": 4 }],
  "steps": [
    { "action": "PAYMENT_REVERSAL", "params": { "paymentId": "0193f2aa-…", "amountVnd": 2000000 } }
  ],
  "reason": "Thanh toán thứ hai cho cùng order do client retry khi provider mô phỏng timeout",
  "evidenceRefs": [
    { "type": "REPLAY_SESSION", "id": "0193f2b0-…" },
    { "type": "TRACE", "id": "4bf92f3577b34da6a3ce929d0e0e4736" }
  ]
}
```

```json
{ "compensationId": "0193f2c1-…", "status": "DRAFT", "type": "FINANCIAL", "amountVnd": 2000000 }
```

### API-TTM-015 — vi phạm SOD-06

```json
{
  "type": "https://docs.v-ticket.local/errors/TTM_SOD_VIOLATION",
  "title": "Không thể duyệt giao dịch bù trừ do chính bạn tạo",
  "status": 403,
  "code": "TTM_SOD_VIOLATION"
}
```

## 4. WebSocket (namespace `/ws`)

| Event | Người nhận | Payload |
|---|---|---|
| `ttm.replay_progress` | Người tạo phiên | `{sessionId, status, appliedEvents, estimatedEvents}` |
| `ttm.compensation_updated` | Người tạo, người duyệt, người thực thi | `{compensationId, status, step?}` |
| `ttm.investigation_updated` (v2) | Người phụ trách và người tạo hồ sơ | `{investigationId, status, analysis?: "FAILING_STEP" \| "IMPACT", completed}` |

## 5. Domain events

| Event | Hướng | Payload chính |
|---|---|---|
| `ttm.compensation.proposed` (v2, thay `recovery.compensation.requested` — `Deprecated (ADR-014)`) | Phát khi submit | compensationId, type, amountVnd, targets, approvalRequestId, investigationId? |
| `ttm.compensation.approved`, `.rejected`, `.cancelled`, `.executed`, `.failed` | Phát (context `ttm` theo quyết định D1; tên `recovery.compensation.*` — Deprecated (ADR-014)) | compensationId, type, amountVnd, targets |
| `ttm.investigation.completed` (v2) | Phát khi hồ sơ `CONCLUDED` | investigationId, source {type, ref}, supportCaseId?, incidentId?, rootCauseCategory, failingStep, affectedTransactions, compensationIds[] |
| `identity.approval.approved`, `identity.approval.rejected` (v2) | Nhận (`subject_type = TTM_COMPENSATION`) | Chuyển compensation `APPROVED`/`REJECTED` (BR-TTM-028) |
| `payment.payment.orphaned` (v2) | Nhận | Tự mở hồ sơ điều tra nguồn `ALERT` (idempotent theo paymentId) |
| `recovery.replay_session.completed` | Phát | sessionId, purpose, incidentId? |
| `recovery.incident.closed` | Nhận | Liên kết phiên điều tra với incident trong Recovery History |
| Mọi event trong `domain_events` | Đọc (không subscribe) | Nguồn dữ liệu timeline/replay |

Đặc tả chung: [domain-events.md](../../10-api/domain-events.md), [websocket-events.md](../../10-api/websocket-events.md).

## 6. Mã lỗi bổ sung (đặc tả v2)

| Code | HTTP | Khi nào |
|---|---|---|
| `TTM_CONSISTENCY_SCOPE_TOO_LARGE` | 422 | Đối chiếu ngoài phạm vi BR-TTM-023 |
| `TTM_CONSISTENCY_CHECK_NOT_FOUND` | 404 | Check không tồn tại/ngoài scope |
| `TTM_RESIMULATION_UNSAFE_PORT` | 422 | Port ra ngoài chưa là stub (BR-TTM-024) |
| `TTM_FLOW_TEMPLATE_NOT_FOUND` | 422 | Không nhận diện được mẫu luồng |
| `TTM_IMPACT_RANGE_TOO_LARGE` | 422 | Khoảng phân tích > 7 ngày |
| `TTM_INVESTIGATION_NOT_FOUND` | 404 | Hồ sơ không tồn tại/ngoài scope |
| `TTM_INVESTIGATION_INVALID_STATE` | 409 | Thao tác không hợp lệ với trạng thái hồ sơ |
| `TTM_INVESTIGATION_INCOMPLETE` | 422 | Kết luận thiếu RCA hoặc kết quả bước lỗi |
| `TTM_INVESTIGATION_OPEN_COMPENSATIONS` | 409 | Đóng hồ sơ khi còn compensation chưa kết thúc |
| `TTM_APPROVAL_REQUEST_FAILED` | 503 | Không tạo được approval request ở MOD-01 khi submit; compensation giữ `DRAFT` |
| `TTM_AUDIT_RECORD_NOT_FOUND` | 404 | Bản ghi audit không tồn tại hoặc ngoài phạm vi đọc |

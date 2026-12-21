# API Specification — MOD-16 Fair Access Engine (FAE)

> Quy ước: [api-conventions.md](../../10-api/api-conventions.md), lỗi RFC 9457 + `code` `FAE_*` ([error-codes.md](../../10-api/error-codes.md)). Base `/api/v1`, JSON camelCase, cursor pagination.
> **Mọi API: trạng thái `Planned` — ⬜ Not Started.** API-FAE-020…023, 027, 028, 032 là **service interface nội bộ** (in-process, Modular Monolith), không expose HTTP.
> Đường dẫn trong bảng là tương đối với `/api/v1`. API-FAE-024…048 bổ sung khi đồng bộ đặc tả v2 §16.1–16.4.

## 1. Danh sách

| API | Method | Endpoint | Auth | Permission | Feature |
|---|---|---|---|---|---|
| API-FAE-001 | POST | `/access-policies` | JWT | PERM-FAE-002 | FEAT-FAE-008 |
| API-FAE-002 | GET | `/access-policies/{policyId}` | JWT | PERM-FAE-006 | FEAT-FAE-008 |
| API-FAE-003 | PATCH | `/access-policies/{policyId}` | JWT | PERM-FAE-003, PERM-FAE-016 | FEAT-FAE-008 |
| API-FAE-004 | POST | `/access-policies/{policyId}/activate` | JWT | PERM-FAE-004 | FEAT-FAE-008 |
| API-FAE-005 | POST | `/access-policies/{policyId}/deactivate` | JWT | PERM-FAE-004 | FEAT-FAE-008 |
| API-FAE-006 | POST | `/access-policies/{policyId}/emergency-pause` | JWT | PERM-FAE-005 | FEAT-FAE-008 |
| API-FAE-007 | POST | `/access-policies/{policyId}/resume` | JWT | PERM-FAE-005 | FEAT-FAE-008 |
| API-FAE-008 | GET | `/sales-phases/{salesPhaseId}/access-policy` | Không | PERM-FAE-001 | FEAT-FAE-001…007 |
| API-FAE-009 | POST | `/lottery-draws/{drawId}/entries` | JWT | PERM-FAE-007 | FEAT-FAE-002 |
| API-FAE-010 | GET | `/me/lottery-entries` | JWT | PERM-FAE-008 | FEAT-FAE-002 |
| API-FAE-011 | DELETE | `/lottery-draws/{drawId}/entries/me` | JWT | PERM-FAE-007 | FEAT-FAE-002 |
| API-FAE-012 | POST | `/lottery-draws/{drawId}/close-registration` | JWT | PERM-FAE-009 | FEAT-FAE-002 |
| API-FAE-013 | POST | `/lottery-draws/{drawId}/execute` | JWT | PERM-FAE-009 | FEAT-FAE-002, 003 |
| API-FAE-014 | POST | `/lottery-draws/{drawId}/publish` | JWT | PERM-FAE-010 | FEAT-FAE-002 |
| API-FAE-015 | GET | `/lottery-draws/{drawId}/verification` | Không | PERM-FAE-011 | FEAT-FAE-011 |
| API-FAE-016 | POST | `/lottery-draws/{drawId}/entries/{entryId}/exclusion` | JWT | PERM-FAE-015 | FEAT-FAE-011 |
| API-FAE-017 | POST | `/access-policies/simulations` | JWT | PERM-FAE-012 | FEAT-FAE-009 |
| API-FAE-018 | GET | `/access-policies/{policyId}/fairness-report` | JWT | PERM-FAE-013 | FEAT-FAE-010 |
| API-FAE-019 | GET | `/access-policies/{policyId}/audit-trail` | JWT | PERM-FAE-014 | FEAT-FAE-011 |
| API-FAE-020 | internal | `FairAccessService.getOrderingKey` | Service | — | FEAT-FAE-001, 004, 005, 007 |
| API-FAE-021 | internal | `FairAccessService.checkEligibility` | Service | — | FEAT-FAE-002 |
| API-FAE-022 | internal | `FairAccessService.planAdmissionBatch` | Service | — | FEAT-FAE-005, 008 |
| API-FAE-023 | internal | `FairAccessService.reserveQuota` / `releaseQuota` | Service | — | FEAT-FAE-006 |
| API-FAE-024 | PUT | `/events/{eventId}/purchase-limit-policy` | JWT | PERM-FAE-018 | FEAT-FAE-012, 013 |
| API-FAE-025 | GET | `/events/{eventId}/purchase-limit-policy` | JWT | PERM-FAE-018, PERM-FAE-006 | FEAT-FAE-012, 013 |
| API-FAE-026 | GET | `/me/purchase-allowance?eventId=` | JWT | PERM-FAE-019 | FEAT-FAE-012 |
| API-FAE-027 | internal | `FairAccessService.reservePurchaseAllowance` / `releasePurchaseAllowance` | Service | — | FEAT-FAE-012, 013, 017, 019 |
| API-FAE-028 | internal | `FairAccessService.checkSessionAdmission` | Service | — | FEAT-FAE-013, 017 |
| API-FAE-029 | POST | `/sales-phases/{salesPhaseId}/entitlements` | JWT | PERM-FAE-020 | FEAT-FAE-014 |
| API-FAE-030 | GET | `/sales-phases/{salesPhaseId}/entitlements` | JWT | PERM-FAE-020 | FEAT-FAE-014 |
| API-FAE-031 | POST | `/entitlements/{entitlementId}/revoke` | JWT | PERM-FAE-020 | FEAT-FAE-014 |
| API-FAE-032 | internal | `FairAccessService.reportRiskSignal` | Service | — | FEAT-FAE-015 |
| API-FAE-033 | GET | `/risk-assessments` | JWT | PERM-FAE-021 | FEAT-FAE-015, 016 |
| API-FAE-034 | GET | `/risk-assessments/{assessmentId}` | JWT | PERM-FAE-021 | FEAT-FAE-016 |
| API-FAE-035 | POST | `/risk-assessments/{assessmentId}/decisions` | JWT | PERM-FAE-022 | FEAT-FAE-016, 017 |
| API-FAE-036 | POST | `/access-restrictions/{restrictionId}/lift` | JWT | PERM-FAE-023 | FEAT-FAE-017 |
| API-FAE-037 | GET | `/me/access-status` | JWT | PERM-FAE-024 | FEAT-FAE-017, 012 |
| API-FAE-038 | POST | `/me/verification-challenges/{challengeId}/responses` | JWT | PERM-FAE-025 | FEAT-FAE-017 |
| API-FAE-039 | POST | `/me/appeals` | JWT | PERM-FAE-026 | FEAT-FAE-018 |
| API-FAE-040 | GET | `/me/appeals` | JWT | PERM-FAE-027 | FEAT-FAE-018 |
| API-FAE-041 | GET | `/appeals` | JWT | PERM-FAE-028 | FEAT-FAE-018 |
| API-FAE-042 | POST | `/appeals/{appealId}/decisions` | JWT | PERM-FAE-028 | FEAT-FAE-018 |
| API-FAE-043 | GET | `/risk-rule-sets` | JWT | PERM-FAE-029, PERM-FAE-021 | FEAT-FAE-015, 016 |
| API-FAE-044 | POST | `/risk-rule-sets` | JWT | PERM-FAE-029 | FEAT-FAE-015, 016 |
| API-FAE-045 | POST | `/risk-rule-sets/{ruleSetId}/activate` | JWT | PERM-FAE-029 | FEAT-FAE-015, 016 |
| API-FAE-046 | GET | `/fairness-analytics/policy-comparisons` | JWT | PERM-FAE-030 | FEAT-FAE-020 |
| API-FAE-047 | GET | `/events/{eventId}/fair-access-rules` | Không | PERM-FAE-001 | FEAT-FAE-008, 004 |
| API-FAE-048 | POST | `/me/appeals/{appealId}/escalation` | JWT | PERM-FAE-026 | FEAT-FAE-018 |

## 2. Chi tiết REST

### API-FAE-001 — Tạo policy DRAFT
| Mục | Nội dung |
|---|---|
| Body | `{ salesPhaseId, strategy, config, quotaBuckets?: [{ticketTierId, cohort, mode, capacity, fallbackToGeneral, releaseAt}] }` |
| Response | `201` `{ id, status: "DRAFT", version: 1, ... }` |
| Validation | Zod theo `strategy` ([validations.md](validations.md)); phase thuộc tổ chức |
| BR | BR-FAE-003, BR-FAE-011, BR-FAE-012 |
| Lỗi | 404 `GEN_NOT_FOUND` (sales phase ngoài scope tổ chức); 403 `FAE_FORBIDDEN_SCOPE` (phase trong scope nhưng role thiếu quyền tạo policy); 409 `FAE_POLICY_LOCKED` (phase đã bắt đầu); 422 `FAE_POLICY_INVALID`, `FAE_QUOTA_CAPACITY_EXCEEDED`, `FAE_STAGE_LIMIT_EXCEEDED` |
| Idempotency | Không bắt buộc — tạo trùng chỉ sinh thêm DRAFT không hiệu lực; chỉ một policy được kích hoạt (BR-FAE-002) |
| Transaction | `access_policies` + `quota_buckets` |

Ví dụ:
`POST /api/v1/access-policies`

```json
{"salesPhaseId": "0193f1c2-...",
  "strategy": "TIME_WINDOW",
  "config": { "windowSeconds": 900 },
  "quotaBuckets": [
    { "ticketTierId": "0193...vip", "cohort": "MEMBER_GOLD", "mode": "COUNT", "capacity": 300, "fallbackToGeneral": true, "releaseAt": "2027-01-10T03:00:00Z" },
    { "ticketTierId": "0193...vip", "cohort": "GENERAL", "mode": "COUNT", "capacity": 700 }
  ]
}
```

### API-FAE-002 — Xem policy
`200` policy đầy đủ trừ seed chưa reveal. Lỗi 404 `FAE_POLICY_NOT_FOUND` (cả khi ngoài scope, tránh lộ tồn tại).

### API-FAE-003 — Sửa policy
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` bắt buộc |
| Body | JSON Merge Patch của `config`, `quotaBuckets` |
| Response | `200` + `version` mới |
| BR | BR-FAE-003 |
| Lỗi | 409 `FAE_POLICY_LOCKED` (status ≠ DRAFT, mọi role); 409 `FAE_VERSION_CONFLICT`; 422 như API-FAE-001 |
| Transaction | Một transaction, ghi audit diff |

### API-FAE-004 — Kích hoạt
| Mục | Nội dung |
|---|---|
| Response | `200` `{ status: "SCHEDULED", seedCommitment?, windowSeedCommitment?, drawId? }` |
| BR | BR-FAE-002, BR-FAE-004, BR-FAE-016 |
| Lỗi | 409 `FAE_POLICY_CONFLICT`, `FAE_SIMULATION_REQUIRED`, `FAE_POLICY_LOCKED`; 422 `FAE_POLICY_INVALID` |
| Idempotency | Gọi lại khi đã `SCHEDULED` cùng `version` → `200` trả kết quả cũ, không sinh seed mới |
| Transaction | policy + draw + outbox `access.policy.activated` |

### API-FAE-005 — Hủy kích hoạt
`200` `{ status: "DRAFT", revokedCommitment }`. Lỗi 409 `FAE_POLICY_LOCKED` nếu đã qua giờ mở bán. Outbox `access.policy.deactivated`.

### API-FAE-006 — Tạm dừng khẩn cấp
| Mục | Nội dung |
|---|---|
| Body | `{ reason: string(20..500), incidentRef?: uuid }` |
| Response | `200` `{ status: "PAUSED", pausedAt }` |
| BR | BR-FAE-019, BR-FAE-018 |
| Lỗi | 403 `FAE_FORBIDDEN` (Organizer, Admin); 409 `FAE_INVALID_STATE` (không ACTIVE); 422 `FAE_REASON_REQUIRED` |
| Idempotency | Đã `PAUSED` → `200` không đổi |
| Transaction | policy + outbox `access.policy.paused` |

### API-FAE-007 — Tiếp tục
Body `{ note?: string }`. `200` `{ status: "ACTIVE" }`. Lỗi 409 `FAE_INVALID_STATE`. Outbox `access.policy.resumed`.

### API-FAE-008 — Policy công khai
`200` `{ strategy, publicConfig (cửa sổ, lớp + tỉ lệ, nguồn trọng số, quota theo cohort), seedCommitment?, windowSeedCommitment?, revokedCommitments[], status }`. Cache-Control `public, max-age=30`. 404 nếu chưa có policy kích hoạt.

### API-FAE-009 — Đăng ký lottery
| Mục | Nội dung |
|---|---|
| Header | `Idempotency-Key` bắt buộc |
| Body | `{ requestedQuantity: 1..6 }` |
| Response | `201` `{ entryId, status: "REGISTERED", pseudonym, requestedQuantity }` |
| BR | BR-FAE-006, BR-FAE-014, BR-FAE-020 |
| Lỗi | 403 `FAE_NOT_ELIGIBLE` (chưa xác minh/khóa); 409 `FAE_DUPLICATE_ENTRY`, `FAE_REGISTRATION_CLOSED`, `FAE_WIN_LIMIT_REACHED`; 422 `FAE_INVALID_QUANTITY`; 429 `FAE_RATE_LIMITED` |
| Transaction | INSERT entry (unique index chặn trùng khi đồng thời) |

### API-FAE-010 — Entry của tôi
Query `?drawId=&cursor=&limit=`. `200` `{ items: [{ entryId, drawId, eventName, status, rank?, claimDeadline?, pseudonym }], nextCursor }`.

### API-FAE-011 — Rút đăng ký
`204`. Lỗi 404 `FAE_ENTRY_NOT_FOUND`; 409 `FAE_REGISTRATION_CLOSED`.

### API-FAE-012 — Đóng đăng ký
`200` `{ status: "REGISTRATION_CLOSED", entriesHash, entriesHashVersion, entryCount }`. Lỗi 409 `FAE_INVALID_STATE`, `FAE_EARLY_CLOSE_NOT_ANNOUNCED`. Outbox `access.draw.registration_closed`.

### API-FAE-013 — Thực thi bốc thăm
| Mục | Nội dung |
|---|---|
| Response | `200` `{ status: "DRAWN", resultHash, winners, waitlisted }` (chưa công khai) |
| BR | BR-FAE-004, BR-FAE-007, BR-FAE-008, BR-FAE-021 |
| Lỗi | 409 `FAE_DRAW_NOT_READY` (chưa đóng/đang chờ loại), `FAE_DRAW_ALREADY_EXECUTED`; 503 `FAE_SEED_UNAVAILABLE` |
| Idempotency | Gọi lại sau `DRAWN` → trả cùng `resultHash` |
| Transaction | Một transaction toàn bộ entry; timeout cấu hình 60 s ở mức target 200.000 entry |

### API-FAE-014 — Công bố
`200` `{ status: "PUBLISHED", seedRevealed, drawSaltRevealed, resultHash }`. Idempotent. Outbox `access.draw.completed` payload `{ drawId, policyId, performanceId, resultHash, winners: [{entryId, userId, rank, requestedQuantity, claimDeadline}] }` (payload nội bộ — có `userId`, không public).

### API-FAE-015 — Gói kiểm chứng công khai
`200`:
```json
{
  "drawId": "0193...",
  "algorithmVersion": "fae-lottery-es/1.0.0",
  "seedCommitment": "9f2c...",
  "seedRevealed": "a1b2...",
  "drawSaltRevealed": "77de...",
  "entriesHash": "c0ff...",
  "entriesHashVersion": 2,
  "ticketSupply": 2000,
  "entries": [{ "entryId": "0193...", "pseudonym": "5e1a...", "requestedQuantity": 2, "weight": 1.0, "rank": 17, "outcome": "WON" }],
  "resultHash": "e3b0..."
}
```
Lỗi 409 `FAE_RESULT_NOT_PUBLISHED`. Danh sách entry phân trang cursor khi > 10.000; có file tải toàn bộ (NDJSON).

### API-FAE-016 — Loại entry
Body `{ reason: "BOT_SUSPECTED"|"DUPLICATE_IDENTITY"|"ACCOUNT_LOCKED"|"TERMS_VIOLATION", evidenceRef?: string }`. `200` `{ entryId, status: "EXCLUDED", entriesHashVersion? }`. Lỗi 409 `FAE_DRAW_ALREADY_EXECUTED`; 422 `FAE_REASON_REQUIRED`. Outbox `access.entry.excluded`.

### API-FAE-017 — Mô phỏng
Body `{ policyIds: uuid[1..4], population: { size, botRatio, arrivalDistribution, cohorts[] }, seed }`. `202` `{ runId }` (theo dõi qua MOD-19). Lỗi 422 `FAE_SIMULATION_INVALID`; 429 `FAE_SIMULATION_QUOTA_EXCEEDED`.

### API-FAE-018 — Báo cáo công bằng
Query `?source=simulation|actual&runId=`. `200` `{ provisional, cohorts: [{ name, participants, successRate }], jainIndex, exclusionRate, duplicateRate, spearmanRho?, chiSquareP?, waitSecondsP50, waitSecondsP95, waitSecondsMean, ticketsPerAccountHistogram: [{ bucket: "1"|…|"6"|"7-10"|">10", accounts }], giniTickets, top1PctShare: { byAccount, byCluster }, hhiClusters, rejectionRate, rejectionsByReason: { PURCHASE_LIMIT, RESTRICTED, EXCLUDED, DUPLICATE_POSITION, ACCESS_REUSE }, confirmedFalseAlarmRate: { value, upheldAppeals, totalAppeals, totalDecisions, isLowerBound: true } }` (mở rộng đặc tả v2 §16.4, BR-FAE-039). Lỗi 409 `FAE_REPORT_NOT_READY`.

### API-FAE-019 — Audit trail
Query `?action=&actorId=&from=&to=&cursor=&limit=`. `200` danh sách `{ at, actorId(masked), role, action, targetId, reason?, diff? }` — là bộ lọc chỉ đọc trên `audit_logs` (shared kernel, ghi qua `AuditService`); tra cứu/xuất nhật ký toàn hệ thống thuộc MOD-20 TTM. Hành động đọc được ghi audit.

### API-FAE-024 — Tạo/cập nhật giới hạn mua của sự kiện
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` bắt buộc khi đã tồn tại |
| Body | `{ maxTicketsPerAccountPerPerformance, maxTicketsPerAccountPerEvent, maxOrdersPerAccountPerEvent, maxActiveHoldsPerAccount, maxHoldAttemptsPerWindow, holdAttemptWindowMinutes, maxConcurrentPurchaseSessions, refundRestoresAllowance, cohortOverrides?: [{ cohort, maxTicketsPerAccountPerEvent }], publish: boolean }` |
| Response | `200` `{ id, status: "DRAFT" \| "PUBLISHED", version, rulesVersion? }` |
| Validation | [validations.md](validations.md) §5 |
| BR | BR-FAE-023, BR-FAE-025, BR-FAE-026, BR-FAE-027, BR-FAE-037 |
| Lỗi | 404 `GEN_NOT_FOUND` (event ngoài scope); 409 `FAE_LIMITS_LOCKED`, `FAE_VERSION_CONFLICT`, `FAE_RULES_LEAD_TIME_VIOLATED`; 422 `FAE_POLICY_INVALID` |
| Idempotency | PUT thay thế toàn bộ, tự nhiên idempotent với cùng `If-Match` |
| Transaction | `purchase_limit_policies` + outbox `access.rules.published` (khi `publish=true`) + audit |

Ví dụ:
`PUT /api/v1/events/0193f2aa-.../purchase-limit-policy`
`If-Match: 2`

```json
{"maxTicketsPerAccountPerPerformance": 4,
  "maxTicketsPerAccountPerEvent": 6,
  "maxOrdersPerAccountPerEvent": 2,
  "maxActiveHoldsPerAccount": 1,
  "maxHoldAttemptsPerWindow": 10,
  "holdAttemptWindowMinutes": 30,
  "maxConcurrentPurchaseSessions": 1,
  "refundRestoresAllowance": false,
  "cohortOverrides": [{ "cohort": "MEMBER_GOLD", "maxTicketsPerAccountPerEvent": 8 }],
  "publish": true
}
```

### API-FAE-025 — Xem giới hạn mua của sự kiện
`200` cấu hình + `status` (`DRAFT`/`PUBLISHED`/`LOCKED`/`ARCHIVED`) + `version` + trần nền tảng. Phần công khai hiển thị qua API-FAE-047. Lỗi 404 `FAE_POLICY_NOT_FOUND` (cả khi ngoài scope).

### API-FAE-026 — Hạn mức còn lại của tôi
Query `?eventId=` (bắt buộc), `performanceId?`. `200` `{ eventId, cohort, limits: { perPerformance, perEvent, orders }, used: { perPerformance, perEvent, orders, activeHolds }, remaining: {...}, holdAttempts: { used, limit, windowResetsAt } }`. Không tiết lộ tín hiệu rủi ro. Lỗi 404 khi sự kiện chưa công bố.

### API-FAE-029 — Cấp quyền mua theo nhóm khách
| Mục | Nội dung |
|---|---|
| Header | `Idempotency-Key` bắt buộc (nhập lô có thể lớn, tránh xử lý hai lần khi client gửi lại) |
| Body | `{ source: "MEMBER_TIER" \| "IMPORTED_LIST" \| "MANUAL", cohort, maxTickets, validFrom?, validUntil?, rule?: "MEMBER_TIER_AT_LEAST:GOLD", emails?: string[] (≤ 50.000), userIds?: uuid[] }` |
| Response | `201` `{ created, duplicates, unmatched }` — chỉ số đếm, không trả lại email không khớp |
| BR | BR-FAE-028, BR-FAE-011 |
| Lỗi | 404 `GEN_NOT_FOUND`; 409 `FAE_LIMITS_LOCKED` (đợt đã mở); 422 `FAE_POLICY_INVALID` (danh sách quá lớn, cohort sai định dạng) |
| Transaction | Chèn theo khối 5.000 trong một transaction; unique `(sales_phase_id, user_id, cohort)` bỏ qua trùng |

### API-FAE-030 — Danh sách quyền mua
Query `?cohort=&status=&cursor=&limit=`. `200` `{ items: [{ entitlementId, userId(masked email), cohort, maxTickets, ticketsUsed, status, source }], nextCursor }`.

### API-FAE-031 — Thu hồi quyền mua
Body `{ reason: string(10..500) }`. `200` `{ status: "REVOKED" }`. Hold đã tạo bằng quyền vẫn hoàn tất (BR-FAE-028). Lỗi 409 `FAE_INVALID_STATE` (đã `EXHAUSTED`/`REVOKED`).

### API-FAE-033 — Danh sách hồ sơ rủi ro
Query `?eventId=&level=&status=&detector=&cursor=&limit=`. `200` `{ items: [{ assessmentId, userRef(masked), eventId, score, level, status, topReasons[], hasActiveRestriction, openedAt }], nextCursor }`, sắp theo `score desc`. Lỗi 403 với ORG/AN (BR-FAE-040).

### API-FAE-034 — Chi tiết hồ sơ rủi ro
`200` `{ assessment, signals: [{ signalId, detector, severity, occurrences, evidenceRef, occurredAt, ruleSetVersion }], cluster: { clusterSize, linkedAccounts(masked) }, restrictions[], appeals[] }`. Đọc được ghi audit. Lỗi 404 `FAE_ASSESSMENT_NOT_FOUND`.

### API-FAE-035 — Quyết định trên hồ sơ rủi ro
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` |
| Body | `{ action: "DISMISS" \| "REQUIRE_VERIFICATION" \| "RESTRICT", restrictionType?: "HOLD_BLOCKED" \| "QUEUE_BLOCKED" \| "LIMIT_REDUCED", scope?: "EVENT" \| "PLATFORM", durationHours?: 1..720, reducedLimit?: int, reason: string(20..1000) }` |
| Response | `200` `{ assessmentId, status: "ACTIONED" \| "DISMISSED", restrictionId?, expiresAt?, challengeId? }` |
| BR | BR-FAE-031, BR-FAE-032, BR-FAE-018 |
| Lỗi | 403 `FAE_FORBIDDEN`; 409 `FAE_INVALID_STATE`, `FAE_VERSION_CONFLICT`; 422 `FAE_REASON_REQUIRED`, `FAE_RESTRICTION_DURATION_EXCEEDED` |
| Transaction | `risk_assessments` + `access_restrictions` + outbox `access.restriction.applied` + audit mức cao |

### API-FAE-036 — Gỡ hạn chế sớm
Body `{ reason: string(20..1000), appealId?: uuid }`. `200` `{ status: "LIFTED" }`. Outbox `access.restriction.lifted`. Lỗi 409 `FAE_INVALID_STATE`; 403 `FAE_FORBIDDEN` (Admin không kèm khiếu nại `ESCALATED`).

### API-FAE-037 — Trạng thái truy cập của tôi
`200` `{ restrictions: [{ restrictionId, type, scope, eventName?, reasonCategory, expiresAt, appealable, appealId? }], pendingChallenges: [{ challengeId, challengeType, expiresAt, attemptsLeft }] }`. Không trả điểm, ngưỡng hay chi tiết bằng chứng (BR-FAE-040).

### API-FAE-038 — Trả lời thử thách xác minh
| Mục | Nội dung |
|---|---|
| Body | `{ response: string(1..64) }` (OTP 6 chữ số hoặc token thử thách tương tác) |
| Response | `200` `{ result: "SATISFIED" }` hoặc `200` `{ result: "INCORRECT", attemptsLeft }` |
| BR | BR-FAE-031 |
| Lỗi | 404 `FAE_CHALLENGE_NOT_FOUND`; 409 `FAE_CHALLENGE_EXPIRED`, `FAE_CHALLENGE_FAILED` (hết lượt); 429 `FAE_RATE_LIMITED` |
| Idempotency | Thử thách đã `SATISFIED` → trả `SATISFIED` |
| Transaction | `access_restrictions` (status, `challenge_attempts`) + outbox `access.restriction.lifted` (cause `SATISFIED`) |

### API-FAE-039 — Gửi khiếu nại
| Mục | Nội dung |
|---|---|
| Header | `Idempotency-Key` bắt buộc |
| Body | `{ subjectType: "RESTRICTION" \| "DRAW_EXCLUSION" \| "POSITION_DEMOTION", subjectId: uuid, statement: string(20..2000), supportCaseId?: uuid }` |
| Response | `201` `{ appealId, status: "SUBMITTED", dueAt }` |
| BR | BR-FAE-033 |
| Lỗi | 404 `GEN_NOT_FOUND` (đối tượng không thuộc khách); 409 `FAE_APPEAL_ALREADY_OPEN`, `FAE_APPEAL_WINDOW_CLOSED`; 400 `GEN_VALIDATION_FAILED` |
| Transaction | `access_appeals` + outbox `access.appeal.submitted` |

### API-FAE-040 — Khiếu nại của tôi
Query `?status=&cursor=&limit=`. `200` `{ items: [{ appealId, subjectType, status, submittedAt, dueAt, decision?, decisionReason?, escalatable }], nextCursor }`.

### API-FAE-041 — Hàng đợi khiếu nại
Query `?status=SUBMITTED|UNDER_REVIEW|ESCALATED&eventId=&overdue=&cursor=&limit=`. Operator thấy `SUBMITTED`/`UNDER_REVIEW`; Admin thấy `ESCALATED`. `200` danh sách sắp theo `dueAt`.

### API-FAE-042 — Quyết định khiếu nại
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` |
| Body | `{ decision: "UPHELD" \| "PARTIALLY_UPHELD" \| "REJECTED", reason: string(20..2000), newExpiresAt?: datetime (PARTIALLY_UPHELD) }` |
| Response | `200` `{ appealId, status, resolvedAt }` |
| BR | BR-FAE-033, BR-FAE-034, BR-FAE-005 |
| Lỗi | 403 `FAE_REVIEWER_CONFLICT`; 409 `FAE_INVALID_STATE`, `FAE_VERSION_CONFLICT`; 422 `FAE_REASON_REQUIRED` |
| Transaction | `access_appeals` + (`UPHELD`) `access_restrictions`/`access_positions`/`draw_entries` chưa chốt + đánh dấu `FALSE_POSITIVE` + outbox `access.appeal.resolved` |

### API-FAE-043 — Danh sách bộ luật rủi ro
`200` `{ items: [{ ruleSetId, version, status, createdBy, activatedBy?, activatedAt?, detectors{}, weights{}, thresholds{}, halfLifeHours }] }`.

### API-FAE-044 — Tạo phiên bản bộ luật rủi ro
Body `{ basedOn?: uuid, detectors: { MULTI_SESSION: { maxReplacements, windowMinutes }, HOLD_CYCLING: { cycles, windowMinutes }, AUTOMATED_BOOKING: { cadenceJitterMs, minRequests, mlWeight }, UNPAID_ORDERS: { orders, windowHours }, SPECULATION: { listingWithinHours, markupRatio, nearLimitEvents } }, weights: { <detector>: 0..100 }, thresholds: { medium, high, critical }, halfLifeHours }`. `201` `{ ruleSetId, status: "DRAFT", version }`. Lỗi 422 `FAE_RULE_SET_INVALID`.

### API-FAE-045 — Kích hoạt bộ luật rủi ro
`200` `{ status: "ACTIVE", retired: <ruleSetId cũ> }`. Lỗi 403 `FAE_REVIEWER_CONFLICT` (Admin tự kích hoạt phiên bản mình tạo); 409 `FAE_INVALID_STATE`. Outbox nội bộ để làm mới cache bộ phát hiện.

### API-FAE-046 — So sánh hiệu quả chính sách
Query `?policyIds=a,b,c&runIds=&normalize=demandRatio`. `200` `{ items: [{ ref, kind: "ACTUAL" \| "SIMULATION", strategy, demandRatio, metrics: { successRateByCohort, jainIndex, giniTickets, top1PctShare, waitSecondsMean, rejectionRate, confirmedFalseAlarmRate, botSuccessShare? } }], excluded: [{ ref, reason }], caveats: ["OBSERVATIONAL_COMPARISON"] }`. Lỗi 422 `FAE_COMPARISON_INVALID`; 404 ngoài scope.

### API-FAE-047 — Quy tắc công khai của sự kiện
`200`:
```json
{
  "eventId": "0193f2aa-...",
  "rulesVersion": 2,
  "publishedAt": "2027-01-08T03:00:00Z",
  "salesPhases": [{
    "salesPhaseId": "0193...",
    "name": "Presale hội viên",
    "strategy": "TIME_WINDOW",
    "preQueueOpensAt": "2027-01-10T01:00:00Z",
    "salesOpensAt": "2027-01-10T03:00:00Z",
    "windowSeconds": 900,
    "eligibleCohorts": ["MEMBER_GOLD"],
    "quotaByCohort": [{ "cohort": "MEMBER_GOLD", "share": 0.3, "releaseAt": "2027-01-10T05:00:00Z" }],
    "seedCommitment": "9f2c..."
  }],
  "purchaseLimits": { "perPerformance": 4, "perEvent": 6, "orders": 2, "activeHolds": 1, "concurrentSessions": 1 },
  "abusePolicy": { "possibleRestrictions": ["VERIFICATION_REQUIRED", "HOLD_BLOCKED", "QUEUE_BLOCKED", "LIMIT_REDUCED"], "maxRestrictionDays": 30, "appealWindowDays": 7, "appealSlaHours": 48 },
  "history": [{ "rulesVersion": 1, "publishedAt": "2027-01-07T03:00:00Z", "changedSections": ["purchaseLimits"] }]
}
```
Cache-Control `public, max-age=30`. Lỗi 404 `FAE_RULES_NOT_PUBLISHED`. Không có danh sách người có quyền, ngưỡng hay trọng số bộ luật rủi ro.

### API-FAE-048 — Yêu cầu xem xét lại khiếu nại
Body `{ statement: string(20..2000) }`. `200` `{ appealId, status: "ESCALATED", dueAt }`. Lỗi 409 `FAE_APPEAL_NOT_ESCALATABLE` (chưa `REJECTED`, đã xem xét lại, quá 7 ngày).

## 3. Service interface nội bộ

| API | Chữ ký (TypeScript) | Ràng buộc |
|---|---|---|
| API-FAE-020 | `getOrderingKey(input: { salesPhaseId; userId; queueEntryId; joinedAt; clusterHints?: { phoneHash?; deviceHash? } }): { class: string; orderingKey: string; positionStatus: 'ACTIVE' \| 'DEMOTED' }` | Thuần + cache policy; p95 mục tiêu ≤ 2 ms (target, chưa đo); WRM timeout 50 ms → fallback FIFO. Mở rộng v2: INSERT `access_positions` (FEAT-FAE-019); `REJECT` → lỗi `FAE_DUPLICATE_POSITION`; hạn chế `QUEUE_BLOCKED` → `FAE_ACCESS_RESTRICTED`; key pre-queue (BR-FAE-038) |
| API-FAE-021 | `checkEligibility(input: { salesPhaseId; userId }): { eligible: boolean; reason?: 'NOT_WINNER' \| 'CLAIM_EXPIRED' \| 'EXCLUDED' \| 'NO_ENTITLEMENT' \| 'RESTRICTED' \| 'VERIFICATION_REQUIRED'; rank?: number; claimDeadline?: Date; cohort: string; entitlementId?: string; challengeId?: string }` | Đọc `draw_entries`, `purchase_entitlements`, `access_restrictions` (index theo `user_id`). Mở rộng v2: trả `cohort` để MOD-04 chọn bucket quota (FEAT-FAE-006/014) |
| API-FAE-022 | `planAdmissionBatch(input: { salesPhaseId; batchSize; backlogByClass: Record<string, number> }): { admissionAllowed: boolean; allocations: Record<string, number> }` | Σ allocations ≤ batchSize; BR-FAE-010 |
| API-FAE-023 | `reserveQuota(tx, { bucketId; quantity }): 'RESERVED' \| 'EXCEEDED'`; `releaseQuota(tx, { bucketId; quantity }): void` | Bắt buộc chạy trong transaction `tx` của BKG |
| API-FAE-027 | `reservePurchaseAllowance(tx, { userId; eventId; performanceId; holdId; holdType; quantity; cohort; queueEntryId?; deviceHash? }): { result: 'RESERVED'; remaining: { perPerformance; perEvent; orders } } \| { result: 'REJECTED'; code: 'FAE_PURCHASE_LIMIT_EXCEEDED' \| 'FAE_ORDER_COUNT_LIMIT_EXCEEDED' \| 'FAE_ACTIVE_HOLD_LIMIT' \| 'FAE_HOLD_ATTEMPT_LIMIT' \| 'FAE_ACCESS_RESTRICTED' \| 'FAE_VERIFICATION_REQUIRED' \| 'FAE_ACCESS_REUSE_DETECTED'; details }`; `releasePurchaseAllowance(tx, { userId; eventId; performanceId; holdId; quantity; reason: 'RELEASED' \| 'EXPIRED' \| 'CONVERTED' }): void` | Bắt buộc trong transaction `tx` của MOD-04 (BR-FAE-024); `holdType` `ALLOCATION`/`RECOVERY` → `RESERVED` không trừ. Không cần bảng phụ: MOD-04 truyền `quantity` từ chính hold và chỉ gọi release trong transaction chuyển trạng thái hold (mỗi hold chuyển đúng một lần) nên không trừ hai lần — cùng cơ chế API-FAE-023. `reserve` tăng `tickets_used` (theo suất và sự kiện), `active_holds` và `orders_used` (+1, mỗi hold khách hàng thành tối đa một đơn); `RELEASED`/`EXPIRED` hoàn lại cả ba; `CONVERTED` chỉ giảm `active_holds`. Lỗi `REJECTED` → MOD-04 rollback và trả mã lỗi cho client |
| API-FAE-028 | `checkSessionAdmission({ userId; eventId; salesPhaseId; activeAdmissionsForUserInEvent }): { allowed: boolean; code?: 'FAE_SESSION_LIMIT_EXCEEDED' \| 'FAE_ACCESS_RESTRICTED' \| 'FAE_VERIFICATION_REQUIRED' \| 'FAE_ENTITLEMENT_REQUIRED'; challengeId? }` | MOD-05 gọi trước khi cấp quyền truy cập; timeout 50 ms → MOD-05 áp mặc định 1 phiên/tài khoản (EC-FAE-026) |
| API-FAE-032 | `reportRiskSignal({ source: 'WRM' \| 'BKG' \| 'FAE'; userId?; visitorId?; eventId; performanceId?; type: 'SESSION_REPLACED' \| 'BOT_FLAG' \| 'REQUEST_CADENCE' \| 'ACCESS_SHARING' \| 'HOLD_ATTEMPT_LIMIT_HIT' \| 'SESSION_LIMIT_HIT'; evidenceRef; occurredAt }): void` | Không chặn caller: ghi vào hàng xử lý nội bộ (outbox nội bộ), xử lý bất đồng bộ bởi bộ phát hiện |

## 4. Domain events

| Event | Hướng | Payload chính | Ghi chú |
|---|---|---|---|
| `access.draw.completed` | Publish (canonical) | drawId, policyId, performanceId, resultHash, winners | Qua outbox |
| `access.policy.activated` / `deactivated` / `paused` / `resumed` / `closed` / `stage_advanced` | Publish (nội bộ module) | policyId, salesPhaseId, status, reason? | WRM tiêu thụ `paused/resumed/stage_advanced` |
| `access.draw.registration_closed` | Publish | drawId, entriesHash, entryCount | |
| `access.entry.excluded` / `promoted` | Publish | entryId, drawId, reason? | Thông báo |
| `access.quota.released` | Publish | bucketId, amount | |
| `access.risk.flagged` | Publish (canonical, đặc tả v2) | assessmentId, userId, eventId, score, level, topReasons[], ruleSetVersion | MOD-14 (cảnh báo Operator), MOD-11 (nhãn cho mô hình), MOD-20 |
| `access.restriction.applied` | Publish (canonical, đặc tả v2) | restrictionId, userId, type, scope, eventId?, expiresAt, reasonCategory, automatic | MOD-14 Notification Center gửi thông báo cho khách; MOD-05 làm mới cache tư cách |
| `access.restriction.lifted` | Publish (nội bộ module) | restrictionId, userId, cause: `EXPIRED` \| `LIFTED` \| `SATISFIED` \| `APPEAL_UPHELD` | MOD-14, MOD-05 |
| `access.appeal.submitted` / `access.appeal.resolved` | Publish (nội bộ module) | appealId, userId, subjectType, status, supportCaseId? | MOD-14 thông báo; MOD-09 đóng yêu cầu hỗ trợ liên kết |
| `access.rules.published` | Publish (nội bộ module) | eventId, rulesVersion, changedSections[] | MOD-14 thông báo người theo dõi/đăng ký |
| `catalog.sales_phase.opened` / `catalog.sales_phase.closed` | Consume | salesPhaseId, eventId | Policy `SCHEDULED→ACTIVE`/`→CLOSED`; giới hạn mua `LOCKED` |
| `catalog.performance.postponed` | Consume | performanceId | EC-FAE-005 |
| `booking.hold.created` / `booking.hold.released` / `booking.hold.expired` / `booking.hold.converted` | Consume | holdId, userId, performanceId, quantity | Bộ phát hiện D2 (bộ đếm hạn mức cập nhật đồng bộ qua API-FAE-027, không qua event) |
| `booking.order.created` / `booking.order.expired` / `booking.order.cancelled` | Consume | orderId, userId, performanceId | D4; `orders_used` |
| `payment.refund.succeeded` | Consume | orderId, quantity | Trả hạn mức khi `refundRestoresAllowance` |
| `resale.listing.created` | Consume | listingId, ticketId, sellerUserId, price | D5 |
| `ml.anomaly.detected` | Consume | alertId, entityType, entityId, score | D3 (nguồn ML, MOD-11 Phase 5) |
| `identity.session.suspicious_login_detected` | Consume | userId | Tín hiệu bổ trợ D3 |
| `identity.user.deleted` | Consume | userId | Ẩn danh hóa (BR-FAE-040) |
| `catalog.performance.sales_opened/sales_paused/sales_closed/cancelled` | Consume | performanceId | Chuyển trạng thái policy |
| `booking.order.paid` | Consume | orderId, userId, performanceId | `WON → CLAIMED` |
| `identity.user.locked` | Consume | userId | Loại entry chưa bốc |
| `simulation.run.completed` | Consume | runId, scenarioRef | Tính chỉ số |

## 5. WebSocket

| Event | Kênh | Payload |
|---|---|---|
| `lottery.result_published` | `/ws` user room | `{ drawId, status, rank?, claimDeadline? }` |
| `lottery.entry_promoted` | `/ws` user room | `{ drawId, claimDeadline }` |
| `access.policy_status_changed` | `/ws` room ops | `{ policyId, status, reason? }` |
| `access.risk_flagged` | `/ws` room `ops:fairness` | `{ assessmentId, eventId, score, level }` (không PII) |
| `access.restriction_changed` | `/ws` user room | `{ restrictionId, type, status, expiresAt? }` |
| `access.verification_required` | `/ws` user room | `{ challengeId, challengeType, expiresAt }` |
| `access.appeal_status_changed` | `/ws` user room | `{ appealId, status }` |

## 6. Mã lỗi bổ sung (đặc tả v2)

| Mã | HTTP | Ý nghĩa |
|---|---|---|
| `FAE_PURCHASE_LIMIT_EXCEEDED` | 409 | Vượt giới hạn vé theo suất/sự kiện (kèm `limitType`, `limit`, `used`) |
| `FAE_ORDER_COUNT_LIMIT_EXCEEDED` | 409 | Vượt số đơn mỗi sự kiện |
| `FAE_ACTIVE_HOLD_LIMIT` | 409 | Vượt số hold đồng thời |
| `FAE_HOLD_ATTEMPT_LIMIT` | 429 | Vượt số lần giữ ghế trong cửa sổ (kèm `Retry-After`) |
| `FAE_SESSION_LIMIT_EXCEEDED` | 409 | Vượt số phiên mua đồng thời |
| `FAE_LIMITS_LOCKED` | 409 | Giới hạn/quyền mua không sửa được vì đợt đã mở bán |
| `FAE_RULES_LEAD_TIME_VIOLATED` | 409 | Thay đổi quy tắc sau mốc công khai trước giờ mở bán |
| `FAE_RULES_NOT_PUBLISHED` | 404 | Sự kiện chưa có quy tắc công khai |
| `FAE_ENTITLEMENT_REQUIRED` | 403 | Không có quyền mua cho đợt giới hạn |
| `FAE_ACCESS_RESTRICTED` | 403 | Đang bị hạn chế (kèm `restrictionId`, `expiresAt`) |
| `FAE_VERIFICATION_REQUIRED` | 403 | Cần xác minh bổ sung (kèm `challengeId`) |
| `FAE_CHALLENGE_NOT_FOUND` / `FAE_CHALLENGE_EXPIRED` / `FAE_CHALLENGE_FAILED` | 404 / 409 / 409 | Thử thách không tồn tại / hết hạn / hết lượt |
| `FAE_RESTRICTION_DURATION_EXCEEDED` | 422 | Thời hạn hạn chế vượt tối đa |
| `FAE_ASSESSMENT_NOT_FOUND` | 404 | Hồ sơ rủi ro không tồn tại hoặc ngoài quyền |
| `FAE_APPEAL_WINDOW_CLOSED` / `FAE_APPEAL_ALREADY_OPEN` / `FAE_APPEAL_NOT_ESCALATABLE` | 409 | Quy tắc khiếu nại (BR-FAE-033) |
| `FAE_REVIEWER_CONFLICT` | 403 | Vi phạm tách nhiệm vụ (BR-FAE-034, PERM-FAE-029) |
| `FAE_DUPLICATE_POSITION` | 409 | Cụm danh tính đã có vị trí trong đợt (`clusterPolicy=REJECT`) |
| `FAE_ACCESS_REUSE_DETECTED` | 403 | Quyền truy cập dùng bởi tài khoản không sở hữu |
| `FAE_RULE_SET_INVALID` | 422 | Bộ luật rủi ro không hợp lệ |
| `FAE_COMPARISON_INVALID` | 422 | Ít hơn 2 hoặc nhiều hơn 6 mục so sánh hợp lệ |

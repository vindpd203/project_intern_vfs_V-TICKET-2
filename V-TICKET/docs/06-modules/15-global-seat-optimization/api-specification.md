# API Specification — MOD-15 GSO

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code` dạng `GSO_*`.
> Auth: JWT access token (Bearer). Phân trang cursor `?cursor=&limit=` (limit mặc định 20, tối đa 100).
> Mọi API: **Planned** (⬜ Not Started). Quy ước chung: [api-conventions.md](../../10-api/api-conventions.md), [error-codes.md](../../10-api/error-codes.md).

## 1. Danh sách

| API | Method | Endpoint | Permission | Idempotency | Feature |
|---|---|---|---|---|---|
| API-GSO-001 | POST | `/performances/{performanceId}/allocation-requests` | PERM-GSO-001 | **Bắt buộc** | FEAT-GSO-001, 006, 008 |
| API-GSO-002 | DELETE | `/me/allocation-requests/{itemId}` | PERM-GSO-002 | Tự nhiên (idempotent) | FEAT-GSO-001 |
| API-GSO-003 | GET | `/me/allocation-requests/{itemId}` | PERM-GSO-003 | — | FEAT-GSO-013 |
| API-GSO-004 | POST | `/me/allocation-requests/{itemId}/accept` | PERM-GSO-004 | **Bắt buộc** (tạo đơn) | FEAT-GSO-013 |
| API-GSO-005 | POST | `/me/allocation-requests/{itemId}/decline` | PERM-GSO-004 | Tự nhiên | FEAT-GSO-013 |
| API-GSO-006 | POST | `/allocation-batches` | PERM-GSO-005 | Khuyến nghị | FEAT-GSO-001 |
| API-GSO-007 | PATCH | `/allocation-batches/{batchId}` | PERM-GSO-006 | `If-Match: version` | FEAT-GSO-001, 004, 005, 006, 007, 009, 011 |
| API-GSO-008 | POST | `/allocation-batches/{batchId}/open` | PERM-GSO-007 | Tự nhiên | FEAT-GSO-001 |
| API-GSO-009 | POST | `/allocation-batches/{batchId}/close` | PERM-GSO-008 | Tự nhiên | FEAT-GSO-001 |
| API-GSO-010 | GET | `/allocation-batches/{batchId}` | PERM-GSO-009 | — | FEAT-GSO-003, 004, 005, 007, 009 |
| API-GSO-011 | GET | `/allocation-batches?performanceId=&status=&type=&cursor=&limit=` | PERM-GSO-009 | — | FEAT-GSO-003 |
| API-GSO-012 | GET | `/allocation-batches/{batchId}/items?status=&cursor=&limit=` | PERM-GSO-009 | — | FEAT-GSO-003 |
| API-GSO-013 | POST | `/allocation-batches/{batchId}/approve` | PERM-GSO-010 | **Bắt buộc** (tạo hold) | FEAT-GSO-012 |
| API-GSO-014 | POST | `/allocation-batches/{batchId}/cancel` | PERM-GSO-011 | Tự nhiên | FEAT-GSO-012 |
| API-GSO-015 | POST | `/allocation-batches/{batchId}/force-fallback` | PERM-GSO-012 | Tự nhiên | FEAT-GSO-011 |
| API-GSO-016 | GET | `/allocation-batches/{batchId}/runs` | PERM-GSO-009 | — | FEAT-GSO-002, 003 |
| API-GSO-017 | POST | `/allocation-dry-runs` | PERM-GSO-013 | Khuyến nghị | FEAT-GSO-010, 018 |
| API-GSO-018 | GET | `/allocation-dry-runs/{dryRunId}/comparison` | PERM-GSO-014 | — | FEAT-GSO-010, 018 |
| API-GSO-019 | GET | `/admin/allocation-solver-limits` | PERM-GSO-015 | — | FEAT-GSO-011 |
| API-GSO-020 | PUT | `/admin/allocation-solver-limits` | PERM-GSO-015 | `If-Match: version` | FEAT-GSO-011 |
| API-GSO-021 | GET | `/performances/{performanceId}/allocation-analysis/inventory?tierIds=&groupBy=` | PERM-GSO-016 | — | FEAT-GSO-014 |
| API-GSO-022 | GET | `/performances/{performanceId}/allocation-analysis/demand?sources=&historyScope=&tierIds=` | PERM-GSO-016 | — | FEAT-GSO-015 |
| API-GSO-023 | GET | `/allocation-objective-profiles?eventId=&status=&cursor=&limit=` | PERM-GSO-018 | — | FEAT-GSO-017 |
| API-GSO-024 | POST | `/allocation-objective-profiles` | PERM-GSO-017 | Khuyến nghị | FEAT-GSO-005, 016, 017 |
| API-GSO-025 | PUT | `/allocation-objective-profiles/{profileId}` | PERM-GSO-017 | `If-Match: version` | FEAT-GSO-017 |
| API-GSO-026 | POST | `/allocation-dry-runs/{dryRunId}/apply` | PERM-GSO-005 | **Bắt buộc** (tạo batch) | FEAT-GSO-018 |
| API-GSO-027 | GET | `/allocation-batches/{batchId}/evaluation` | PERM-GSO-019 | — | FEAT-GSO-019 |

## 2. Chi tiết

### API-GSO-001 — Gửi yêu cầu vào batch đang mở

| Mục | Nội dung |
|---|---|
| Auth | Bearer (CUSTOMER) + header `Idempotency-Key` (UUID) + `X-Admission-Token` (khi WRM bật) |
| Path | `performanceId` uuid |
| Body | `{ "quantity": 4, "tierIds": ["…"], "budgetVnd": 4000000, "preferences": {"preferredSectionIds": ["…"], "preferCenter": true, "maxRowFromStage": 20}, "accessibilityCount": 0, "allowSplit": false }` |
| Response 201 | `{ "itemId": "…", "batchId": "…", "status": "QUEUED", "priorityRank": 137, "estimatedResultAt": "2026-12-20T12:01:06Z" }` |
| Validation | [validations.md](validations.md) §1 |
| BR | BR-GSO-001, 002, 003, 004, 008, 032 |
| Errors | 401; 403 `GSO_ADMISSION_REQUIRED`; 404 `GSO_NOT_FOUND`; 409 `GSO_BATCH_NOT_OPEN`, `GSO_PERFORMANCE_NOT_ON_SALE`, `GSO_DUPLICATE_REQUEST`, `GSO_ACTIVE_HOLD_EXISTS`; 422 `GSO_QUANTITY_OUT_OF_RANGE`, `GSO_TIER_NOT_IN_BATCH`, `GSO_BUDGET_INVALID`; 429 rate limit |
| Transaction | T1 ([data-model.md](data-model.md) §3) |
| Idempotency | Replay cùng key + cùng body → 200 với item cũ; cùng key khác body → 422 `GEN_IDEMPOTENCY_KEY_REUSED` |

Ví dụ lỗi:

```json
{
  "type": "https://vticket.local/problems/gso-batch-not-open",
  "title": "Đợt phân bổ không mở",
  "status": 409,
  "code": "GSO_BATCH_NOT_OPEN",
  "detail": "Đợt phân bổ cho suất diễn này đã đóng. Vui lòng chọn ghế thủ công hoặc chờ đợt tiếp theo.",
  "instance": "/api/v1/performances/0193.../allocation-requests"
}
```

### API-GSO-002 — Rút yêu cầu
| Mục | Nội dung |
|---|---|
| Response | 204 |
| Guard | Item `QUEUED`, batch `OPEN` |
| Errors | 404 `GSO_NOT_FOUND` (không thuộc user); 409 `GSO_ITEM_NOT_WITHDRAWABLE` |

### API-GSO-003 — Xem kết quả của tôi
| Mục | Nội dung |
|---|---|
| Response 200 | `{ "itemId", "batchId", "status", "priorityRank", "unassignedReason", "seats": [{"seatId","sectionName","rowLabel","seatNumber","priceVnd","accessible"}], "totalPriceVnd", "isSplit", "satisfaction", "scoreBreakdown": {"distance":0.82,"viewingAngle":0.75,"adjacency":1,"price":0.6,"fragmentation":0.9,"accessibility":1}, "holdId", "holdExpiresAt", "orderId" }` |
| Errors | 404 khi không thuộc user (BR-GSO-027) |

### API-GSO-004 — Chấp nhận kết quả
| Mục | Nội dung |
|---|---|
| Auth | Bearer + `Idempotency-Key` |
| Hành vi | Gọi service MOD-04 tạo order `PENDING_PAYMENT` từ hold `ALLOCATION`; item `ACCEPTED` |
| Response 201 | `{ "orderId": "…", "checkoutUrl": "/checkout/{orderId}", "holdExpiresAt": "…" }` |
| Errors | 409 `GSO_ITEM_NOT_HELD`, `GSO_HOLD_EXPIRED`; lỗi từ MOD-04 được map lại (ví dụ `BKG_*` giữ nguyên `code`) |

### API-GSO-005 — Từ chối kết quả
| Mục | Nội dung |
|---|---|
| Response | 204; MOD-04 release hold; item `DECLINED` |
| Errors | 409 `GSO_ITEM_NOT_HELD` |

### API-GSO-006 — Tạo batch
| Mục | Nội dung |
|---|---|
| Body | `{ "performanceId", "tierIds": [], "objectiveProfileId": null, "config": { "batchWindowSeconds": 60, "batchMaxRequests": 2000, "candidatesPerGroup": 20, "solverTimeoutMs": 5000, "strategies": ["GREEDY","LOCAL_SEARCH"], "objectiveMode": "WEIGHTED_SUM", "objectiveWeights": {"occupancy":0.30,"satisfaction":0.25,"orphan":0.15,"split":0.10,"fairness":0.10,"revenue":0.10,"balance":0.00}, "zones": null, "zoneTargets": null, "maxSplitParts": 2, "maxOrphansCreatedPerGroup": null, "maxPriorityInversions": 0, "minGroupSatisfaction": 0.5, "commitMode": "AUTO", "approvalTimeoutSeconds": 600 } }` (mọi field config tùy chọn, mặc định theo BR-GSO §3; khi có `objectiveProfileId`, trọng số/chế độ/khu được sao chép từ hồ sơ — BR-GSO-036; `strategies` luôn chứa `GREEDY` làm baseline/fallback, chỉ nhận chiến lược live — BR-GSO-039) |
| Response 201 | Batch `DRAFT` (như API-GSO-010) |
| Errors | 404 `GSO_NOT_FOUND` (ngoài tổ chức, hồ sơ không thuộc tổ chức); 409 `GSO_OPEN_BATCH_EXISTS`; 422 `GSO_CONFIG_INVALID`, `GSO_WEIGHTS_INVALID`, `GSO_LIMIT_EXCEEDED`, `GSO_STRATEGY_NOT_ALLOWED_LIVE`, `GSO_ZONE_TARGETS_INVALID` |

### API-GSO-007 — Cấu hình batch
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` |
| Body | Partial `config`, `tierIds` |
| Errors | 409 `GSO_CONFIG_LOCKED` (không DRAFT), 409 `GSO_VERSION_CONFLICT` (version lệch), 422 như API-GSO-006 |
| Audit | before/after |

### API-GSO-008 / API-GSO-009 — Mở / Đóng
| Mục | Nội dung |
|---|---|
| Body | 008: `{ "windowOpensAt": null }` (null = ngay); 009: `{ "reason": "Tải cao bất thường" }` (bắt buộc với Operator) |
| Response | 200 batch |
| Errors | 409 `GSO_BATCH_STATE_INVALID`, `GSO_PERFORMANCE_NOT_ON_SALE`, `GSO_OPEN_BATCH_EXISTS` |

### API-GSO-010 — Chi tiết batch
| Mục | Nội dung |
|---|---|
| Response 200 | `{ "id","performanceId","type","status","config","commitMode","windowOpensAt","windowClosesAt","closedAt","snapshotHash","itemCounts":{"QUEUED":0,"HELD":812,…},"metrics":{"occupancyRate","customersServed","groupsServed","groupsSeatedTogether","togetherRate","orphanSeats","orphanSeatsBefore","orphanSeatsAfter","orphanRate","splitRate","satisfactionRate","minSatisfaction","priorityInversions","balanceScore","zoneOccupancy","revenuePotentialVnd","revenueRealizedVnd","latencyMs","fallbackUsed"},"selectedRunId","objectiveProfileId","profileVersion","sourceDryRunId","cancelReason","approvalDeadline","version" }` |
| Scope | Organizer: tổ chức; Accountant: chỉ `metrics.revenue*` + counts; Analyst: không PII (không có PII ở endpoint này) |

### API-GSO-011 / API-GSO-012 — Danh sách batch / items
| Mục | Nội dung |
|---|---|
| Response | `{ "data": [...], "nextCursor": "…" }` |
| Item (012) | `{ itemId, userDisplay: "Ng***n A." (masked) hoặc userHash (Analyst), quantity, status, priorityRank, satisfaction, seatsLabel, totalPriceVnd, unassignedReason }` |

### API-GSO-013 — Duyệt và commit
| Mục | Nội dung |
|---|---|
| Auth | ORGANIZER + `Idempotency-Key` |
| Guard | `PENDING_APPROVAL`, trước `approval_deadline`, validator pass |
| Response | 202 `{ "batchId", "status": "COMMITTING" }` — commit chạy bất đồng bộ; theo dõi qua WebSocket/API-GSO-010 |
| Errors | 403 (Operator/Admin/SA); 409 `GSO_BATCH_STATE_INVALID`, `GSO_APPROVAL_EXPIRED` |

### API-GSO-014 — Hủy batch
| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "string 10..500" }` |
| Response | 200 batch `CANCELLED` |
| Errors | 409 `GSO_BATCH_STATE_INVALID` (COMMITTING trở đi) |

### API-GSO-015 — Ép fallback
| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "…" }` |
| Response | 202; worker hủy local search, dùng greedy |
| Errors | 409 `GSO_BATCH_STATE_INVALID` (không SOLVING) |

### API-GSO-016 — Runs của batch
| Response | `[{ runId, algorithm, runner, seed, status, durationMs, iterations, timedOut, validatorPassed, objectiveValue, upperBound, metrics, isSelected }]` (không trả `solution` chi tiết cho role ngoài Organizer/Operator) |
|---|---|

### API-GSO-017 — Tạo dry-run
| Mục | Nội dung |
|---|---|
| Body | `{ "source": {"batchId": "…"} \| {"generator": {"seats": 50000, "groups": 1000, "groupSizeDistribution": {"1":0.2,"2":0.35,"3":0.1,"4":0.25,"5":0.05,"6":0.05}, "allowSplitRatio": 0.3, "seed": 42}} \| {"liveInventory": {"performanceId": "…", "demand": {"kind": "QUEUED_ITEMS" \| "DEMAND_PROFILE" \| "MANUAL", "groups": [{"quantity": 4, "tierIds": ["…"], "budgetVnd": null, "allowSplit": false}], "seed": 7}}}, "strategies": [{"algorithm": "LOCAL_SEARCH", "objectiveProfileId": "…"}, {"algorithm": "DP_SEGMENT_MATCHING", "objectiveWeights": {…}}], "seeds": [1,2,3], "timeoutMs": 60000, "iterationLimit": 200000, "config": {…} }`. Trường `algorithms[]` (bản trước) vẫn nhận: mỗi phần tử = một chiến lược dùng trọng số trong `config` |
| Response | 202 `{ "dryRunId", "expiresAt" }` (= batch DRY_RUN trong schema `lab`; `expiresAt` chỉ có với `liveInventory`) |
| Errors | 422 `GSO_DRY_RUN_TOO_LARGE`, `GSO_CONFIG_INVALID`, `GSO_WEIGHTS_INVALID`; 404 `GSO_NOT_FOUND` batch/performance/hồ sơ nguồn ngoài scope; 409 `GSO_SEAT_MAP_NOT_READY` (liveInventory chưa có sơ đồ) |

### API-GSO-018 — Báo cáo so sánh
| Response | `{ "dryRunId", "status", "sourceKind", "expiresAt", "datasetSummary": {seats, groups, snapshotHash}, "rows": [{ "strategyKey","algorithm","objectiveProfileId","seed","objectiveValue","upperBound","gapToIlpBound","customersServed","groupsSeatedTogether","occupancyRate","orphanRate","satisfactionRate","splitRate","priorityInversions","balanceScore","revenuePotentialVnd","upliftVsGreedy","liveAllowed","durationMs","timedOut","status" }], "paretoFront": ["strategyKey…"], "environment": {"cpu","ramGb","nodeVersion","ortoolsVersion"} }` |
|---|---|

### API-GSO-019 / API-GSO-020 — Giới hạn solver nền tảng
| Mục | Nội dung |
|---|---|
| Body (020) | `{ "maxTimeoutMs": 30000, "maxBatchRequests": 5000, "maxCandidatesPerGroup": 50, "maxDryRunSeats": 100000, "maxDryRunTimeoutMs": 600000, "version": 3 }` → xem ràng buộc [validations.md](validations.md) §5 |
| Errors | 403; 409 `GSO_VERSION_CONFLICT`; 422 `GSO_LIMIT_INVALID` |
| Audit | before/after, bắt buộc |

### API-GSO-021 — Phân tích kho ghế trống và cấu trúc dãy
| Mục | Nội dung |
|---|---|
| Auth | Bearer (ORGANIZER, OPERATOR, ANALYST) |
| Query | `tierIds` (uuid[], tùy chọn), `groupBy` ∈ {`SECTION`, `TIER`, `ZONE`} (mặc định `SECTION`), `profileId` (bắt buộc khi `groupBy=ZONE`) |
| Response 200 | `{ "asOf": "2026-12-20T12:00:00Z", "seatMapVersionId": "…", "totals": {"byStatus": {"AVAILABLE": 12034, "HELD": 210, "PAYMENT_PENDING": 95, "SOLD": 30110, "BLOCKED": 400, "MAINTENANCE": 12, "RESERVED": 300, "RECOVERY_HOLD": 0}}, "zones": [{ "zoneId": "…", "label": "Khu A", "sellableCapacity": 2000, "byStatus": {…}, "occupancyRate": 0.82, "segmentHistogram": {"1": 40, "2": 31, "3": 12, "6+": 9}, "orphanSeats": 40, "blockCapacity": {"1": 360, "2": 150, "4": 60, "6": 30}, "orphanFreeSegments": 55 }], "restrictedViewAvailable": 120 }` (số trong ví dụ là minh họa định dạng) |
| BR | BR-GSO-033, 035 |
| Errors | 401; 403; 404 `GSO_NOT_FOUND`; 409 `GSO_SEAT_MAP_NOT_READY`; 422 `GSO_CONFIG_INVALID` (groupBy/profileId sai); 429 |
| Transaction | Đọc read-only, không khóa dòng |

### API-GSO-022 — Phân tích nhu cầu theo nhóm
| Mục | Nội dung |
|---|---|
| Auth | Bearer (ORGANIZER, OPERATOR, ANALYST) |
| Query | `sources` ⊆ {`QUEUED_ITEMS`, `ORDER_HISTORY`} (mặc định cả hai), `historyScope` ∈ {`PERFORMANCE`, `EVENT`}, `tierIds` |
| Response 200 | `{ "asOf", "sources": [...], "insufficientData": false, "demand": [{"k": 4, "groups": 120, "seats": 480, "byTier": {"…": 80}}], "supplyFit": [{"k": 6, "blockCapacity": 30, "maxServableGroups": 28, "unmetDemandEstimate": 12}] }` |
| BR | BR-GSO-035 |
| Errors | 401; 403; 404 `GSO_NOT_FOUND`; 422 `GSO_CONFIG_INVALID`; 429 |

### API-GSO-023 — Danh sách hồ sơ trọng số
| Mục | Nội dung |
|---|---|
| Response 200 | `{ "data": [{ "id", "name", "scope", "eventId", "isPreset", "status", "objectiveMode", "weights", "zones", "zoneTargets", "version", "updatedAt" }], "nextCursor" }` — luôn gồm 5 hồ sơ mẫu (`isPreset = true`) |
| Scope | Organizer: hồ sơ của tổ chức; Operator: mọi tổ chức; Analyst: theo assignment |

### API-GSO-024 — Tạo hồ sơ trọng số
| Mục | Nội dung |
|---|---|
| Auth | ORGANIZER (+ `Idempotency-Key` khuyến nghị) |
| Body | `{ "name": "Ưu tiên nhóm ngồi cùng", "scope": "EVENT", "eventId": "…", "copyFromProfileId": null, "objectiveMode": "WEIGHTED_SUM", "lexicographicOrder": null, "weights": {"occupancy":0.25,"satisfaction":0.25,"orphan":0.10,"split":0.25,"fairness":0.10,"revenue":0.05,"balance":0.00}, "zones": [{"zoneId":"front","sectionIds":["…"]}], "zoneTargets": {"front": 0.95} }` |
| Response 201 | Hồ sơ, `version = 1`, `status = ACTIVE` |
| BR | BR-GSO-034, 036 |
| Errors | 403; 404 `GSO_NOT_FOUND` (sự kiện ngoài tổ chức); 409 `GSO_PROFILE_NAME_TAKEN`; 422 `GSO_WEIGHTS_INVALID`, `GSO_ZONE_TARGETS_INVALID`, `GSO_CONFIG_INVALID` |
| Audit | Tạo (after) |

### API-GSO-025 — Cập nhật / lưu trữ hồ sơ trọng số
| Mục | Nội dung |
|---|---|
| Header | `If-Match: <version>` |
| Body | Như API-GSO-024 (không đổi `scope`, `eventId`) + `status` ∈ {`ACTIVE`, `ARCHIVED`} |
| Response 200 | Hồ sơ, `version + 1` |
| Errors | 409 `GSO_PROFILE_READ_ONLY` (hồ sơ mẫu), `GSO_VERSION_CONFLICT`, `GSO_PROFILE_NAME_TAKEN`; 422 như API-GSO-024 |
| Audit | before/after |

### API-GSO-026 — Áp dụng chạy thử thành batch
| Mục | Nội dung |
|---|---|
| Auth | ORGANIZER + `Idempotency-Key` (bắt buộc — tạo batch) |
| Body | `{ "strategyKey": "LOCAL_SEARCH#profile-…", "tierIds": [] }` |
| Hành vi | Kiểm tra dry-run `FINALIZED`, `sourceKind = LIVE_INVENTORY`, chưa hết hạn, chiến lược live; tạo batch `BEST_AVAILABLE` `DRAFT` cho cùng performance với `config` + `objectiveProfileId` của chiến lược, `sourceDryRunId`. **Không** sao chép lời giải hay ghế |
| Response 201 | Batch `DRAFT` (như API-GSO-010) + `inventoryDrift` (số ghế đổi trạng thái kể từ snapshot chạy thử — EC-GSO-022) |
| BR | BR-GSO-036, 037, 039 |
| Errors | 403 (Operator, Analyst); 404 `GSO_NOT_FOUND`; 409 `GSO_DRY_RUN_EXPIRED`, `GSO_DRY_RUN_NOT_READY`; 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE`, `GSO_CONFIG_INVALID` (dry-run không phải `LIVE_INVENTORY`) |
| Idempotency | Replay cùng key trả lại batch đã tạo (200) |
| Audit | Có (tạo batch, kèm `sourceDryRunId`) |

### API-GSO-027 — Đánh giá kết quả batch
| Mục | Nội dung |
|---|---|
| Response 200 | `{ "batchId", "stage": "FINAL", "baseline": {"algorithm":"GREEDY","customersServed":4,"groupsSeatedTogether":1,"orphanSeatsAfter":0,"balanceScore":…,"revenuePotentialVnd":…}, "selected": {…cùng khóa…}, "uplift": {"customersServed": 6, …}, "quality": {"minSatisfaction","priorityInversions","splitRate","fallbackUsed","latencyMs": {"candidate","greedy","localSearch","validate"}}, "realized": {"heldItems","acceptedRate","convertedRate","declinedRate","expiredRate","commitConflictRate","revenueRealizedVnd"}, "zones": [{"zoneId","occupancyBefore","occupancyAfter"}], "notes": [] }` (số trong `baseline/uplift` minh họa bằng ví dụ đặc tả) |
| Scope | Accountant: chỉ `baseline.revenuePotentialVnd`, `selected.revenuePotentialVnd`, `realized.revenueRealizedVnd` |
| BR | BR-GSO-038 |
| Errors | 403; 404 `GSO_NOT_FOUND`; 409 `GSO_EVALUATION_NOT_READY` |

## 3. HTTP status tổng hợp

| Status | Khi nào |
|---|---|
| 200/201/202/204 | Thành công (202 cho thao tác bất đồng bộ: approve, force-fallback, dry-run) |
| 401 | Thiếu/hết hạn token |
| 403 | Thiếu permission/scope, thiếu admission |
| 404 | Không tồn tại hoặc ngoài scope Own |
| 409 | Sai trạng thái, trùng lặp; `If-Match` version không khớp → `GSO_VERSION_CONFLICT` |
| 422 | Dữ liệu không hợp lệ |
| 429 | Rate limit (submit: 5 request/phút/user — đề xuất) |

## 4. WebSocket (`/ws`)

| Event | Kênh / người nhận | Payload | Khi nào |
|---|---|---|---|
| `allocation.result_ready` | User sở hữu item | `{ itemId, batchId, status, holdExpiresAt }` | Item `HELD` hoặc `UNASSIGNED` sau commit/fail |
| `allocation.batch_status_changed` | Organizer của tổ chức, Operator | `{ batchId, from, to, at, metricsSummary }` | Mọi chuyển trạng thái batch |
| `allocation.dry_run_status_changed` | User tạo dry-run | `{ dryRunId, status, completedStrategies, totalStrategies }` | Mỗi chiến lược xong và khi `FINALIZED`/`FAILED` |
| `hold.expiring` | (do MOD-04 phát) | — | GSO không phát; client dùng chung |

## 5. Domain events

| Event | Hướng | Payload chính | Ghi chú |
|---|---|---|---|
| `allocation.batch.completed` | Publish (canonical) | `{ batchId, performanceId, type, selectedAlgorithm, fallbackUsed, metrics, itemCounts, snapshotHash }` | Khi `SOLVED` (tối ưu hoàn tất); consumer: MOD-19, MOD-13, analytics |
| `allocation.batch.opened` / `.closed` / `.committed` / `.finalized` / `.failed` / `.cancelled` | Publish (nội bộ module) | `{ batchId, performanceId, reason? }`; `.finalized` kèm `evaluation` tóm tắt (FEAT-GSO-019) | Qua Transactional Outbox; `.finalized` cấp dữ liệu cho báo cáo MOD-11 |
| `allocation.item.resolved` | Publish (nội bộ module) | `{ itemId, batchId, userId, status, unassignedReason?, holdExpiresAt? }` | Khi item thành `HELD`, `UNASSIGNED` hoặc `CANCELLED` sau commit/fail/hủy; Notification Center MOD-14 tiêu thụ để gửi template `gso.result_ready`, `gso.unassigned`, `gso.batch_cancelled` |
| `booking.hold.converted` / `booking.hold.expired` / `booking.hold.released` | Consume | `{ holdId, type: "ALLOCATION", … }` | Cập nhật item |
| `access.draw.completed` | Consume (Phase 4) | `{ drawId, performanceId, winners: [{userId, rank, request}] }` | Tạo batch LOTTERY |
| `catalog.performance.sales_paused` / `sales_closed` / `cancelled` / `postponed` | Consume | `{ performanceId }` | BR-GSO-028 |
| `venue.seat_map_version.change_requested` | Consume | `{ seatMapId, performanceIds[] }` (payload theo MOD-03) | BR-GSO-028: hủy batch chưa commit của suất bị ảnh hưởng (WF21) |
| `identity.user.locked` | Consume | `{ userId }` | Item QUEUED → CANCELLED |

## 6. Service interface nội bộ (không phải REST)

| Interface | Chiều | Mô tả |
|---|---|---|
| `SsaLibrary.findCandidateBlocks(snapshot, groupRequest, policy, topM)` | GSO → thư viện MOD-06 | Sinh ứng viên |
| `SsaLibrary.scoreBlock(block, ctx, weights)`, `countOrphans(snapshot, block)` | GSO → MOD-06 | Điểm, ghế lẻ |
| `BookingService.snapshotAvailableSeats(performanceId, tierIds)` | GSO → MOD-04 | Đọc snapshot read-only |
| `BookingService.createAllocationHold(idempotencyKey, userId, performanceId, seatIds, ttlSeconds, maxTotalVnd)` | GSO → MOD-04 | Tạo hold `ALLOCATION`; trả `holdId` hoặc lỗi `BKG_SEAT_UNAVAILABLE` / vượt `maxTotalVnd` |
| `BookingService.createOrderFromHold(idempotencyKey, holdId)` / `releaseHold(holdId)` | GSO → MOD-04 | Accept / decline |
| `QueueService.verifyAdmission(token, userId, performanceId)` | GSO → MOD-05 | BR-GSO-032 |
| `BookingService.countSeatsByStatus(performanceId, groupBy)` | GSO → MOD-04 | Đếm ghế theo 8 trạng thái theo khu/hạng vé, read-only (FEAT-GSO-014) — yêu cầu bổ sung phía MOD-04 |
| `BookingService.orderQuantityHistogram(performanceId \| eventId)` | GSO → MOD-04 | Phân bố số vé/đơn, tổng hợp, không PII (FEAT-GSO-015) — yêu cầu bổ sung phía MOD-04 |
| `FragmentationLibrary.computeSegments(snapshot)`, `detectOrphans(snapshot)` | GSO → thư viện MOD-17 | Segment và ghế lẻ (FEAT-GSO-007, 014) |
| `GsoLibrary.optimize(instance, strategy, config, deadline, seed)` | MOD-12, MOD-19, MOD-13 → GSO (in-process) | Bộ giải đa nhóm thuần cho tái phân bổ (WF21, WF22) và mô phỏng (WF27); không I/O, không ghi bảng (ADR-009) |
| `GsoProfileReader.get(profileId)` | MOD-19 → GSO | Đọc hồ sơ trọng số cho mô phỏng chiến lược bán (WF27) |

Chi tiết phía MOD-04: [api-specification.md MOD-04](../04-booking-engine/api-specification.md).

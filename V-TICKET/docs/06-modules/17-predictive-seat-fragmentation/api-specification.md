# API Specification — MOD-17 FRG

> Quy ước: [api-conventions.md](../../10-api/api-conventions.md) — base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` có `code`, cursor pagination `?cursor=&limit=` (limit mặc định 50, tối đa 200), JWT Bearer.
> Trạng thái mọi API: **⬜ Planned** (chưa triển khai). FRG không có API ghi vào tồn kho, giá hay chính sách của module khác.

## 1. Danh sách

| API | Method | Endpoint | Permission | FEAT |
|---|---|---|---|---|
| API-FRG-001 | POST | `/performances/{performanceId}/fragmentation/snapshots` | PERM-FRG-002 | 001 |
| API-FRG-002 | GET | `/performances/{performanceId}/fragmentation/snapshots` | PERM-FRG-001 | 001 |
| API-FRG-003 | GET | `/fragmentation/snapshots/{snapshotId}` | PERM-FRG-001 | 001, 002 |
| API-FRG-004 | GET | `/performances/{performanceId}/fragmentation/latest` | PERM-FRG-001 | 001, 002, 007 |
| API-FRG-005 | GET | `/fragmentation/snapshots/{snapshotId}/segments` | PERM-FRG-001 | 001, 002 |
| API-FRG-006 | GET | `/performances/{performanceId}/fragmentation/group-size-distribution` | PERM-FRG-005 | 003 |
| API-FRG-007 | GET | `/fragmentation/snapshots/{snapshotId}/forecast` | PERM-FRG-005 | 004, 005 |
| API-FRG-008 | POST | `/performances/{performanceId}/fragmentation/impact-evaluations` | PERM-FRG-004 | 006 |
| API-FRG-009 | GET | `/fragmentation/snapshots/{snapshotId}/heatmap` | PERM-FRG-003 | 007 |
| API-FRG-010 | GET | `/performances/{performanceId}/fragmentation/recommendations` | PERM-FRG-006 | 008 |
| API-FRG-011 | POST | `/fragmentation/recommendations/{recommendationId}/decisions` | PERM-FRG-007 | 008 |
| API-FRG-012 | GET | `/fragmentation/policies?scopeType=&scopeId=` | PERM-FRG-001 | 001, 002, 007 |
| API-FRG-013 | PUT | `/fragmentation/policies/{scopeType}/{scopeId}` | PERM-FRG-008 | 001, 002, 007, 008 |
| API-FRG-014 | GET | `/fragmentation/snapshots/{snapshotId}/export?format=csv` | PERM-FRG-009 | 005 |
| API-FRG-015 | GET | `/fragmentation/snapshots/{snapshotId}/zones?zoneType=SECTION\|TIER` | PERM-FRG-001 | 001, 009 |
| API-FRG-016 | GET | `/fragmentation/snapshots/{snapshotId}/rows?split=true` | PERM-FRG-001 | 001 |
| API-FRG-017 | GET | `/performances/{performanceId}/fragmentation/group-demand-forecast` | PERM-FRG-005 | 003 |
| API-FRG-018 | POST | `/performances/{performanceId}/fragmentation/option-comparisons` | PERM-FRG-004 | 006 |
| API-FRG-019 | POST | `/performances/{performanceId}/fragmentation/alternatives` | PERM-FRG-004 | 011 |
| API-FRG-020 | GET | `/fragmentation/alerts?performanceId=&eventId=&status=` | PERM-FRG-010 | 010 |
| API-FRG-021 | POST | `/fragmentation/alerts/{alertId}/acknowledgements` | PERM-FRG-011 | 010 |
| API-FRG-022 | GET | `/fragmentation/comparisons?baseSnapshotId=&targetSnapshotId=&zoneType=` | PERM-FRG-001 (+ PERM-FRG-005 cho trường tiền) | 012 |

## 2. Chi tiết

### API-FRG-001 — Yêu cầu chạy snapshot
| Mục | Nội dung |
|---|---|
| Auth | JWT; scope Organization/Platform |
| Header | `Idempotency-Key` (tùy chọn, khuyến nghị — chống double click; không bắt buộc vì không phải thao tác tiền/ghế) |
| Body | `{ "heldAsTaken": true? }` — chỉ Operator được ghi đè cho lần chạy này; mặc định theo policy |
| Response 202 | `{ "snapshotId": "…", "status": "PENDING", "deduplicated": false }` + header `Location` |
| Lỗi | 404 `FRG_PERFORMANCE_NOT_FOUND`; 403 `FRG_FORBIDDEN_SCOPE`; 409 `FRG_PERFORMANCE_NOT_ANALYZABLE`; 429 `FRG_SNAPSHOT_THROTTLED` (+ `Retry-After`) |
| BR | BR-FRG-012, BR-FRG-013 |
| Transaction | INSERT `PENDING` (unique partial index); trùng → trả bản đang chạy với `deduplicated: true` |

### API-FRG-002 — Lịch sử snapshot
Query: `status`, `trigger`, `from`, `to`, `cursor`, `limit`. Response 200: `{ items:[{snapshotId,status,trigger,asOf,summary}], nextCursor }`. Lỗi: 403, 404.

### API-FRG-003 — Chi tiết snapshot
Response 200: `{ snapshotId, performanceId, status, trigger, asOf, policyVersion, algorithmVersion, summary, groupSizeDistribution?, failureReason? }` (không kèm `segments`/`heatmap` lớn). Lỗi 404 `FRG_SNAPSHOT_NOT_FOUND`.

### API-FRG-004 — Snapshot mới nhất
Response 200 như API-FRG-003 cho bản `COMPLETED`; thêm `stale: boolean` (BR-FRG-012). 404 `FRG_SNAPSHOT_NOT_FOUND` nếu chưa có.

### API-FRG-005 — Segment / orphan
| Mục | Nội dung |
|---|---|
| Query | `type=ORPHAN\|ALL` (mặc định ALL), `sectionId`, `minLength`, `maxLength`, `cursor`, `limit` |
| Response 200 | `{ items:[{sectionId,rowId,startSeatId,endSeatId,length,isOrphan,boundaryLeft,boundaryRight,tierId,risk?}], nextCursor }` |
| Lỗi | 404; 409 `FRG_SNAPSHOT_NOT_READY` (chưa `COMPLETED`); 410 `FRG_SNAPSHOT_PURGED` |
| BR | BR-FRG-002, 004, 005 |

### API-FRG-006 — Phân bố quy mô nhóm
Response 200: `{ p:{"1":0.31,"2":0.42,…}, sampleSize, confidence, source, asOf }` (số minh họa định dạng, không phải dữ liệu đo). Không có định danh đơn. BR-FRG-007, 016.

### API-FRG-007 — Dự báo khả năng bán và doanh thu mất
| Mục | Nội dung |
|---|---|
| Query | `groupBy=SECTION\|TIER` |
| Response 200 | `{ label:"FORECAST", confidence, modelVersion, lambda, demandAssumed, priceAsOf, priceFallback, totals:{expectedUnsoldSeats, fragmentationScore, expectedLostRevenueVnd, orphanRevenueAtRiskVnd}, groups:[…], sellabilityTable:[{length,expectedSold,pFull}] }` |
| Projection theo role | Accountant: chỉ `totals.expectedLostRevenueVnd`, `totals.orphanRevenueAtRiskVnd`, `groups[].expectedLostRevenueVnd` |
| BR | BR-FRG-006, 008, 009 |

### API-FRG-008 — What-if đánh giá tác động
| Mục | Nội dung |
|---|---|
| Body | `{ "candidateSeatIds": ["…"], "heldAsTaken": true? }` — 1..`order.max_tickets` phần tử, không trùng |
| Response 200 | `{ orphanPiecesCreated, deltaOrphanSeats, deltaExpectedUnsold, deltaExpectedLostRevenueVnd, fragmentationCriterion, affectedSegments:[…], inventoryReadAt, algorithmVersion }` |
| Lỗi | 422 `FRG_CANDIDATE_INVALID` (ghế không `AVAILABLE`, khác performance, trùng, vượt số lượng); 429 rate limit 60/phút |
| Transaction | Chỉ đọc; không tạo hold, không ghi snapshot |
| BR | BR-FRG-001, 004, 010 |

Interface nội bộ (không HTTP): `FragmentationImpactPort.evaluate(rowStates, candidateSeatIds, policy, sellabilityTable?) → ImpactResult` — dùng bởi SSA/GSO/TWN.

### API-FRG-009 — Heatmap
Query: `granularity=SEAT|SECTION`, `metric=RISK|ORPHAN|ZONE_INDEX` (mặc định `RISK`; `ZONE_INDEX` luôn trả theo khu vực). Response 200: `{ snapshotId, asOf, metric, thresholds:{medium,high}, cells:[{id,value,level,hasOpenAlert?}] }` (trường `risk` của bản trước = `value` khi `metric=RISK`, giữ alias `risk` cho tương thích); header `ETag` = `snapshotId` + `metric` để cache. Lỗi: 400 `FRG_INVALID_QUERY`. BR-FRG-019, BR-FRG-025.

### API-FRG-010 — Danh sách đề xuất
Query: `status` (mặc định `PROPOSED`), `type`, `cursor`, `limit`. Response: `{ items:[{recommendationId,type,targetModule,status,scope,rationale,expectedRecoverableRevenueVnd,expiresAt,deepLink}], nextCursor }`. Operator chỉ thấy loại ALLOCATION_* khi không có scope Organization.

### API-FRG-011 — Quyết định đề xuất
| Mục | Nội dung |
|---|---|
| Body | `{ "decision": "ACCEPT"\|"DISMISS", "reason": "…", "version": 3 }` |
| Response 200 | `{ recommendationId, status, deepLink? }` — `deepLink` ví dụ `/organizer/events/{eventId}/pricing/policies/new?seatIds=…&discountPct=15` (màn hình chính sách giá MOD-07; thay đổi giá phải qua engine phê duyệt MOD-01 — không phải chương trình khuyến mãi/voucher của MOD-02) |
| Lỗi | 409 `FRG_RECOMMENDATION_EXPIRED`; 409 `FRG_RECOMMENDATION_ALREADY_DECIDED`; 409 `FRG_VERSION_CONFLICT`; 422 `FRG_REASON_REQUIRED`; 403 (Operator với loại giá/quota) |
| BR | BR-FRG-014, 015 |
| Audit | `FRG_RECOMMENDATION_DECIDED` |

### API-FRG-012 / API-FRG-013 — Chính sách
- GET trả `{ scopeType, scopeId, version, effective:{…}, overrides:{…} }`.
- PUT body `{ version, settings:{…} }` (chỉ khóa cần đổi; `null` = xóa override). Lỗi 422 `FRG_POLICY_INVALID` (kèm `errors[]` theo field), 409 `FRG_VERSION_CONFLICT`. Audit giá trị cũ/mới. BR-FRG-022.

### API-FRG-014 — Xuất CSV
`text/csv; charset=utf-8`, UTF-8 BOM cho Excel. Cột theo role (Accountant chỉ cột tiền). Giới hạn 200.000 dòng; vượt → 413 `FRG_EXPORT_TOO_LARGE` (lọc theo section). Audit `FRG_REPORT_EXPORTED`.

### API-FRG-015 — Phân mảnh theo khu vực
| Mục | Nội dung |
|---|---|
| Query | `zoneType=SECTION\|TIER` (mặc định `SECTION`), `level=LOW\|MEDIUM\|HIGH` (lọc), `cursor`, `limit` |
| Response 200 | `{ snapshotId, asOf, zoneType, items:[{zoneId, zoneName, availableSeats, segmentCount, meanSegmentLength, longestRun, orphanSeats, singleSeatRatio, splitRowCount, fi, zoneFragmentationScore?, level, servableGroups:{"2":…,"6":…}, segmentsFitting:{…}, hasOpenAlert}], nextCursor }` |
| Lỗi | 400 `FRG_INVALID_QUERY`; 404 `FRG_SNAPSHOT_NOT_FOUND`; 409 `FRG_SNAPSHOT_NOT_READY` |
| BR | BR-FRG-019, BR-FRG-024, BR-FRG-025 |
| Ghi chú | Đọc từ `summary.zones` nên vẫn trả được khi snapshot `PURGED`; `zoneFragmentationScore` vắng khi snapshot không có forecast |

### API-FRG-016 — Hàng bị chia nhỏ
| Mục | Nội dung |
|---|---|
| Query | `split=true\|false` (mặc định `true`), `sectionId`, `minSeverity` (0–1), `cursor`, `limit` |
| Response 200 | `{ items:[{rowId, rowLabel, sectionId, freeInRow, segmentsInRow, longestRun, splitSeverity, runs:[{startSeatId,length}]}], nextCursor }` — sắp theo `splitSeverity` giảm dần |
| Lỗi | 400 `FRG_INVALID_QUERY`; 404; 409 `FRG_SNAPSHOT_NOT_READY`; 410 `FRG_SNAPSHOT_PURGED` (cần `segments`) |
| BR | BR-FRG-002, BR-FRG-025 |

### API-FRG-017 — Dự báo nhu cầu theo nhóm
| Mục | Nội dung |
|---|---|
| Query | `snapshotId` (mặc định snapshot mới nhất) |
| Response 200 | `{ label:"FORECAST", source:"STATISTICAL"\|"ASSUMED"\|"AIM_MODEL", modelVersion?, asOf, horizonEndsAt, expectedRemainingOrders, groups:[{size, p, expectedGroups, servableGroups, shortfall}], confidence }` — `size` 1..`order.max_tickets`; `servableGroups`/`shortfall` chỉ cho size ≥ 2 |
| Lỗi | 404 `FRG_SNAPSHOT_NOT_FOUND`; 403 `FRG_FORBIDDEN_SCOPE` (Accountant) |
| BR | BR-FRG-008, BR-FRG-016, BR-FRG-029 |
| Ghi chú | Không có định danh đơn/khách; mô hình MOD-11 lỗi → fallback `STATISTICAL`, không trả 5xx |

### API-FRG-018 — So sánh phương án (dự báo phân mảnh sau mỗi lựa chọn)
| Mục | Nội dung |
|---|---|
| Body | `{ "options": [{ "optionId": "A", "seatIds": ["…"] }, …], "targetGroupSize": 4?, "heldAsTaken": true? }` — 2..10 phương án, cùng số ghế 1..`order.max_tickets`; `targetGroupSize` mặc định = số ghế (BR-FRG-023) |
| Response 200 | `{ inventoryReadAt, algorithmVersion, options:[{optionId, metricsBefore:{segments, longestRun, orphanSeats, singleSeats, servableGroups}, metricsAfter:{…}, orphanPiecesCreated, fragmentationCriterion, deltaExpectedUnsold?, tieBreakKey:[…]}], preferredOptionId, preferenceReason }` — `preferenceReason` ví dụ `"SERVABLE_GROUPS_4"` |
| Ví dụ | Hàng 8 ghế trống, options A = ghế 3–6, B = ghế 1–4 → A `metricsAfter {segments:2, longestRun:2, servableGroups:{"4":0}}`, B `{segments:1, longestRun:4, servableGroups:{"4":1}}`, `preferredOptionId:"B"` |
| Lỗi | 422 `FRG_OPTIONS_INVALID` (số phương án, khác số ghế); 422 `FRG_CANDIDATE_INVALID` (ghế không `AVAILABLE`, khác performance, trùng trong một phương án); 429 rate limit 60/phút |
| Transaction | Chỉ đọc; không tạo hold, không ghi snapshot — không cần `Idempotency-Key` |
| BR | BR-FRG-003, BR-FRG-010, BR-FRG-023, BR-FRG-024 |

Interface nội bộ: `FragmentationImpactPort.compareOptions(rowStates, options, policy, sellabilityTable?) → OptionComparison` — SSA dùng khi xếp hạng các phương án tương đương (WF09), GSO dùng làm mục tiêu phụ (WF10).

### API-FRG-019 — Đề xuất vị trí thay thế
| Mục | Nội dung |
|---|---|
| Body | `{ "candidateSeatIds": ["…"], "scope": "SECTION"\|"TIER"?, "maxAlternatives": 3? }` |
| Response 200 | `{ original:{seatIds, metricsAfter, tieBreakKey}, alternatives:[{seatIds, rowId, listPriceTotalVnd, metricsAfter, tieBreakKey, deltaVsOriginal}], reasonIfEmpty?: "ORIGINAL_IS_BEST"\|"NO_CANDIDATE_IN_SCOPE", inventoryReadAt }` |
| Lỗi | 422 `FRG_CANDIDATE_INVALID`; 422 `FRG_OPTIONS_INVALID` (`maxAlternatives` ngoài 1–10, `scope` sai); 429 rate limit 60/phút |
| Transaction | Chỉ đọc; không tạo/không giữ hold. Khách giữ ghế qua API giữ ghế của BKG (bắt buộc `Idempotency-Key` ở BKG) |
| BR | BR-FRG-023, BR-FRG-027 |

Interface nội bộ: `FragmentationAlternativesPort.suggest(rowStates, candidate, scope, max) → Alternatives` — dùng bởi SSA, REC (hiển thị cho khách), GSO.

### API-FRG-020 — Danh sách cảnh báo khu vực
| Mục | Nội dung |
|---|---|
| Query | `performanceId?`, `eventId?`, `status=OPEN\|ACKNOWLEDGED\|RESOLVED\|EXPIRED` (mặc định `OPEN,ACKNOWLEDGED`), `cursor`, `limit` |
| Response 200 | `{ items:[{alertId, performanceId, eventId, zoneType, zoneId, zoneName, severity, status, metrics, firstSnapshotId, lastSnapshotId, openedAt, acknowledgedBy?, acknowledgedAt?, note?, resolvedAt?, version}], nextCursor }` |
| Scope | Organizer/Venue Manager: tự lọc theo tổ chức/venue; Operator, Analyst platform: toàn nền tảng |
| Lỗi | 400 `FRG_INVALID_QUERY`; 404 `FRG_PERFORMANCE_NOT_FOUND` (ngoài scope) |
| BR | BR-FRG-026 |

### API-FRG-021 — Xác nhận cảnh báo
| Mục | Nội dung |
|---|---|
| Body | `{ "note": "…"?, "version": 1 }` — `note` 0–500 ký tự |
| Response 200 | `{ alertId, status: "ACKNOWLEDGED", acknowledgedAt, version }` |
| Lỗi | 404 `FRG_ALERT_NOT_FOUND`; 409 `FRG_ALERT_ALREADY_CLOSED`; 409 `FRG_VERSION_CONFLICT`; 403 (Analyst, Venue Manager) |
| Transaction | UPDATE … WHERE `version = :v AND status = 'OPEN'` + audit cùng transaction. Gửi lại cùng request sau khi thành công → 409 `FRG_VERSION_CONFLICT` (không thay đổi gì) |
| Audit | `FRG_ALERT_ACKNOWLEDGED` |

### API-FRG-022 — So sánh trước/sau
| Mục | Nội dung |
|---|---|
| Query | `baseSnapshotId`, `targetSnapshotId` (khác nhau), `zoneType=SECTION\|TIER`; hoặc `contextRef` (tự chọn cặp `PRE_CHANGE`/`POST_CHANGE`) |
| Response 200 | `{ base:{snapshotId, asOf, trigger, contextType?, contextRef?}, target:{…}, totals:{segmentCount:{before,after,delta}, meanSegmentLength, longestRun, orphanSeats, orphanRate, singleSeatRatio, splitRowCount, servableGroups:{"2":{…},…}, fragmentationScore, expectedLostRevenueVnd}, byZone:[…], mapVersionChanged, baselineApproximate, label:"FORECAST" }` |
| Projection | Thiếu PERM-FRG-005 → bỏ `expectedLostRevenueVnd` |
| Lỗi | 400 `FRG_INVALID_QUERY`; 404 `FRG_SNAPSHOT_NOT_FOUND`; 409 `FRG_COMPARISON_INCOMPATIBLE`; 409 `FRG_SNAPSHOT_NOT_READY` |
| BR | BR-FRG-008, BR-FRG-028 |

Interface nội bộ: `FragmentationSnapshotPort.requestContextSnapshot(performanceId, PRE_CHANGE|POST_CHANGE, contextType, contextRef)` — GSO/RCV gọi trước khi thực thi; `POST_CHANGE` cũng được FRG tự tạo khi nhận sự kiện hoàn tất (BR-FRG-028).

## 3. Mã lỗi

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `FRG_PERFORMANCE_NOT_FOUND` | 404 | Không có performance |
| `FRG_FORBIDDEN_SCOPE` | 403 | Trong scope nhưng thiếu quyền hành động/trường (ví dụ projection Accountant); performance ngoài scope tổ chức/venue trả 404 `FRG_PERFORMANCE_NOT_FOUND` |
| `FRG_PERFORMANCE_NOT_ANALYZABLE` | 409 | Trạng thái performance không cho phép |
| `FRG_SNAPSHOT_THROTTLED` | 429 | < 60 s từ lần on-demand trước |
| `FRG_SNAPSHOT_NOT_FOUND` | 404 | Chưa có snapshot |
| `FRG_SNAPSHOT_NOT_READY` | 409 | Snapshot chưa `COMPLETED` |
| `FRG_SNAPSHOT_PURGED` | 410 | Đã xóa nội dung theo retention |
| `FRG_CANDIDATE_INVALID` | 422 | Ứng viên không hợp lệ |
| `FRG_RECOMMENDATION_EXPIRED` | 409 | Đề xuất hết hạn |
| `FRG_RECOMMENDATION_ALREADY_DECIDED` | 409 | Đã quyết định |
| `FRG_VERSION_CONFLICT` | 409 | `version` cũ (đề xuất hoặc policy đã bị người khác sửa) |
| `FRG_REASON_REQUIRED` | 422 | Thiếu lý do khi DISMISS |
| `FRG_POLICY_INVALID` | 422 | Giá trị policy sai |
| `FRG_EXPORT_TOO_LARGE` | 413 | Vượt giới hạn dòng |
| `FRG_INVALID_QUERY` | 400 | Tham số truy vấn sai (enum `zoneType`, `metric`, `status`, `minSeverity` ngoài [0,1]) |
| `FRG_OPTIONS_INVALID` | 422 | Danh sách phương án/tham số phương án thay thế không hợp lệ (số phương án ngoài 2–10, khác số ghế, `maxAlternatives` ngoài 1–10) |
| `FRG_ALERT_NOT_FOUND` | 404 | Không có cảnh báo hoặc ngoài scope |
| `FRG_ALERT_ALREADY_CLOSED` | 409 | Cảnh báo đã `RESOLVED`/`EXPIRED` |
| `FRG_COMPARISON_INCOMPATIBLE` | 409 | Hai snapshot khác performance hoặc khác schema (vận hành/`sim`) |

## 4. WebSocket (`/ws`)

| Event | Hướng | Room | Payload | Ghi chú |
|---|---|---|---|---|
| `fragmentation.heatmap_updated` | Server → client | `performance:{id}:fragmentation` (chỉ user có PERM-FRG-003) | `{ performanceId, snapshotId, asOf, orphanSeats, orphanRate }` | Chỉ con trỏ, client gọi API-FRG-009 |
| `fragmentation.recommendation_proposed` | Server → client | `organization:{id}:organizer` | `{ performanceId, count }` | Badge thông báo |
| `fragmentation.alert_raised` | Server → client | `performance:{id}:fragmentation`, `organization:{id}:organizer` (chỉ user có PERM-FRG-010) | `{ alertId, performanceId, zoneType, zoneId, severity }` | Badge + viền khu vực trên heatmap |
| `fragmentation.alert_resolved` | Server → client | Như trên | `{ alertId, performanceId, zoneId, status }` | Gỡ badge |

## 5. Domain events

| Event | Vai trò | Ghi chú |
|---|---|---|
| `fragmentation.snapshot.completed` | Publish (outbox) | Nội bộ module, format `<context>.<aggregate>.<past_verb>`; consumer: FRG (sinh đề xuất), LAB (thu metric) |
| `fragmentation.recommendation.proposed` | Publish | Consumer: thông báo |
| `fragmentation.recommendation.decided` | Publish | Consumer: audit/analytics |
| `fragmentation.alert.raised` | Publish (outbox, sự kiện chuẩn của FRG) | Payload `{alertId, performanceId, eventId, organizationId, zoneType, zoneId, severity, metrics, snapshotId}`; consumer: Notification Center MOD-14, dashboard Ops |
| `fragmentation.alert.resolved` | Publish (nội bộ) | Payload `{alertId, performanceId, zoneId, status, snapshotId?}`; consumer: Notification Center (gỡ thông báo), dashboard |
| `booking.seat.status_changed`, `booking.hold.payment_started` | Consume | Đánh dấu dirty (ghế vào/ra `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`, `PAYMENT_PENDING`) |
| `catalog.performance.postponed`, `catalog.performance.started`, `catalog.performance.completed` | Consume | Dừng lịch định kỳ, `EXPIRED` cảnh báo mở; `completed` bắt đầu tính retention |
| `recovery.plan.executed` | Consume | Tạo snapshot `POST_CHANGE` (`context_type = RECOVERY_PLAN`) — WF22 |
| `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.hold.converted`, `booking.order.cancelled`, `booking.seat.blocked`, `booking.seat.unblocked` | Consume | Đánh dấu dirty |
| `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled` | Consume | Bật/tắt lịch, snapshot cuối, hủy job |
| `venue.seat_map_version.published` | Consume | Dựng trước adjacency cache |
| `pricing.price.changed` | Consume | Tính lại ELR; xác nhận `ORPHAN_DISCOUNT` `APPLIED` |
| `allocation.batch.completed` | Consume | Xác nhận `GLOBAL_OPTIMIZATION_MODE` `APPLIED`; tạo snapshot `POST_CHANGE` (`context_type = GSO_BATCH`) — WF10 |
| `ml.model.promoted` | Consume (Phase 5) | Đổi mô hình dự báo cầu/nhu cầu theo nhóm |

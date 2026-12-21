# WebSocket Events — V-TICKET 2.0

> Danh mục event realtime giữa server và trình duyệt/thiết bị cho 6 portal (Customer, Organizer, Staff, Finance, Operations Center, Admin — [spec-v2-mapping](../04-requirements/spec-v2-mapping.md)). Trạng thái: toàn bộ `⬜ Not Started (Planned)`.
> Nguồn: mục WebSocket trong `api-specification.md` của 20 module (đánh số mới), **trích bằng script** đợt đồng bộ wave-3 (20/12/2026). Quy ước tên `<context>.<topic>` ([docs/README](../README.md)). Domain event phía server: [domain-events](domain-events.md).
> Mục tiêu 50.000 kết nối đồng thời là **mục tiêu nghiên cứu**, chưa đo ([scalability](../08-system-design/scalability.md)).

## 1. Thống kê

| Chỉ số | Giá trị |
|---|---|
| WS event phân biệt (không tính biến thể `(ops)`) | 80 |
| Trong đó Deprecated (ADR-014) | 1 (`promotion.status_changed`) |
| Server → Client | 79 |
| Client → Server | 1 (`seat.subscribe`) |
| Module có WS riêng | 19 / 20 (MOD-06 SSA chỉ dùng `seat.status_changed` của MOD-04) |
| Tham chiếu chéo (module dùng lại WS của module khác, không định nghĩa lại) | 3: MAP dùng `seat.status_changed`, GSO dùng `hold.expiring`, REC dùng `seat.status_changed` |

## 2. Kết nối và giao thức

| Chủ đề | Quy ước |
|---|---|
| Endpoint | Namespace duy nhất `/ws` (cùng origin với `/api/v1`); WebSocket native, thư viện `ws` — Proposed ([ADR-019](../18-decisions/ADR-019-realtime-websocket-snapshot-delta.md); xem thêm [technology-stack](../13-engineering/technology-stack.md)) |
| Xác thực | JWT trong payload handshake, không qua query string; Guest kết nối không token — [authentication §6](authentication.md#6-xác-thực-websocket) |
| Phân quyền | Kiểm tại thời điểm subscribe room — [authorization §5](authorization.md#5-websocket) |
| Đảm bảo giao | **Best-effort**; mất message không làm sai dữ liệu vì nguồn sự thật là REST + PostgreSQL |
| Thứ tự / phát hiện hở | Kênh ghế dùng `seq` tăng dần theo performance trong một `epoch`; client thấy `fromSeq` > `lastSeq + 1` → gọi delta bù API-BKG-002 `GET /performances/{id}/seats/changes?afterSeq={lastSeq}&epoch={epoch}`; 410 → snapshot API-BKG-001 (thuật toán §2.1) |
| Gom lô | `seat.status_changed` gom 100 ms, ≤ 64 KB/message; các stream tiến độ có trần tần suất riêng (bảng §3) |
| Kết nối lại | Exponential backoff + jitter; gửi lại `seat.subscribe { performanceId, lastSeq }` để nhận delta bù hoặc `seat.snapshot_required` |
| Phiên bị thu hồi | Server gửi `session.revoked { reason }` rồi đóng socket |
| Bảo trì | `system.maintenance_changed` gửi room `broadcast` (MOD-14) khi lên lịch/bắt đầu/kết thúc cửa sổ bảo trì |
| Nguồn phát | WS gateway tiêu thụ outbox/domain event sau commit, chuyển thành payload rút gọn đã lọc PII — không gửi WS trước commit |
| Đa instance | Phase 1–2 chạy 1 instance; khi nhiều instance cần adapter pub/sub (Redis — phụ thuộc ADR-008) hoặc PostgreSQL `LISTEN/NOTIFY` |

Ví dụ luồng kênh ghế:

```mermaid
sequenceDiagram
    participant C as Trình duyệt
    participant G as WS Gateway
    participant R as Outbox relay
    C->>G: connect /ws (auth.token tùy chọn)
    C->>G: seat.subscribe {performanceId, lastSeq: 1200}
    alt Còn delta trong cửa sổ
        G-->>C: seat.status_changed {fromSeq: 1201, toSeq: 1250, changes}
    else Quá xa
        G-->>C: seat.snapshot_required {reason}
        C->>C: GET /api/v1/performances/{id}/seats
    end
    R->>G: booking.hold.created (sau commit)
    G-->>C: seat.status_changed (gom 100 ms)
```

### 2.1. Thuật toán đồng bộ phía client

Bổ sung Phase 3 (21/12/2026) — trạng thái **Proposed**, khớp [MOD-04 technical-design](../06-modules/04-booking-engine/technical-design.md) (snapshot đọc `currentSeq` trước khi query → `asOfSeq`; client áp theo `version` từng ghế nên idempotent). Client giữ `epoch`, `lastSeq`, `status[i]`, `version[i]`.

| Bước / tình huống | Xử lý |
|---|---|
| Vào trang | Mở WS → `seat.subscribe {performanceId}` → **đệm** mọi delta → gọi API-BKG-001 → `lastSeq = asOfSeq` → áp các delta đệm có `toSeq > asOfSeq` |
| Áp một thay đổi | Chỉ ghi khi `change.version > version[seatId]` → delta trùng, đến muộn hay chồng với snapshot đều vô hại |
| Delta liền mạch (`fromSeq ≤ lastSeq + 1`) | Áp các `change.seq > lastSeq`; `lastSeq = toSeq` |
| Đến sai thứ tự / hở (`fromSeq > lastSeq + 1`) | Đệm delta mới, gọi API-BKG-002 `afterSeq=lastSeq`; xong thì áp phần đệm. Một request bù tại một thời điểm |
| Message cũ (`toSeq ≤ lastSeq`) | Bỏ |
| `epoch` khác, `seat.snapshot_required`, 410 `BKG_SEQUENCE_TOO_OLD`/`BKG_EPOCH_CHANGED` | Snapshot lại (resync toàn bộ) |
| Tab ẩn > 5 phút (quá buffer 10.000 delta / 5 phút — BR-BKG-018) | Khi hiện lại: thử delta bù, 410 → snapshot |
| Đang resync | `ConnectionBanner`, khóa "Giữ ghế" (DP-02) |

Kết nối lại: backoff mũ có jitter (1 s → 2 → 4 … trần 30 s, ±50 %); heartbeat ping 25 s, không nhận pong trong 10 s → coi là mất. Sau 5 lần thất bại liên tiếp mà REST vẫn tới được → chuyển chế độ polling dự phòng (WS-12).

Đo độ trễ commit → client (NFR-003): ghép mẫu theo `(performanceId, epoch, seq)` từng thay đổi, đồng bộ đồng hồ, tính batch 100 ms, mẫu mất và `dropped_iterations` theo [performance-testing §7.1](../14-testing/performance-testing.md#71-giao-thức-đo-độ-trễ-commit--client-nfr-003).

### 2.2. So sánh cơ chế realtime

| Tiêu chí | Tải lại thủ công | Polling | Long polling | SSE | WebSocket |
|---|---|---|---|---|---|
| Độ trễ cập nhật | Tùy người dùng | ½ chu kỳ (ví dụ 2,5 s ở chu kỳ 5 s) | ~ độ trễ relay | ~ độ trễ relay | ~ độ trễ relay (100–500 ms gồm outbox + gom 100 ms — chưa đo) |
| Chi phí khi 50.000 người xem | Snapshot mỗi lần tải | 10.000 req/s ở chu kỳ 5 s, kể cả khi không có thay đổi | Một request treo / client, tạo lại sau mỗi message | Một kết nối HTTP / client | Một kết nối / client |
| Độ phức tạp | Không | Thấp | Trung bình | Thấp (chỉ server → client) | Trung bình (giao thức, heartbeat, room) |
| Kết nối lại / bù hở | — | Tự nhiên (`afterSeq`) | Tự làm | Tự động + `Last-Event-ID` (= `seq`) | Tự làm (§2.1) |
| Client → server | — | — | — | Không (đổi room = mở lại stream) | Có (`seat.subscribe`, room động) |
| Ops | — | Tải đọc lớn | Giữ request treo qua proxy | Cần tắt buffer proxy; HTTP/1.1 giới hạn ~6 kết nối/origin | Proxy phải hỗ trợ Upgrade, sticky không bắt buộc |

**Đề xuất MVP:** WebSocket native (`/ws`, thư viện `ws` phía server) cho mọi kênh, giao thức nhỏ (`seat.subscribe`, `room.subscribe` — WS-07) + API-BKG-002 làm đường bù và polling dự phòng. Không dùng Socket.IO: cơ chế ack/reconnect/room của nó trùng với `seq`/`epoch` tự quản và khóa client vào giao thức riêng. SSE là phương án thay thế hợp lý cho kênh ghế khách (một chiều, `Last-Event-ID` khớp `seq`) nhưng 6 portal cần room động hai chiều → một công nghệ cho tất cả đơn giản hơn. Quyết định cuối thuộc [ADR-019](../18-decisions/ADR-019-realtime-websocket-snapshot-delta.md) (Proposed; xem thêm [technology-stack](../13-engineering/technology-stack.md)).

**Điều kiện nâng cấp:** > 1 instance API → adapter pub/sub (`LISTEN/NOTIFY`, hoặc Redis nếu ADR-008 chấp nhận); số kết nối/CPU fan-out vượt một node theo số đo k6 → tách tiến trình WS gateway riêng; tỷ lệ client phải polling dự phòng > ~5 % → xét SSE/long polling cho nhóm đó.

## 3. Danh mục event theo module

Cột "Room / người nhận" giữ nguyên cách ghi của module; tên room chuẩn hóa ở §4.

### 3.1. MOD-01 ACC — Account & Identity

Nguồn: [api-specification](../06-modules/01-account-identity/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `approval.inbox_updated` | S → C | — | `{approvalRequestId, status, pendingCount}` | Gửi tới người có quyền duyệt bước hiện tại và người yêu cầu; FE cập nhật badge hộp phê duyệt |
| `session.revoked` | S → C | — | `{reason}` | Gửi trước khi đóng socket để FE chuyển trang đăng nhập |

### 3.2. MOD-02 EVT — Event Management

Nguồn: [api-specification](../06-modules/02-event-management/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `catalog.sales_state_changed` | S → C | — | `{level:"EVENT"\|"PERFORMANCE", eventId, performanceId?, status, nextPhaseStartsAt?}` (đặc tả v2 thêm `level`, `eventId`; không thêm WebSocket event mới) | Trang sự kiện, phòng chờ (namespace `/ws`) |

### 3.3. MOD-03 MAP — Seat Map Engine

Nguồn: [api-specification](../06-modules/03-seat-map-engine/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `seat_map.revision_changed` | S → C | editor đang mở draft | `{ versionId, revision, updatedBy }` | Room `seat_map_version:<id>`; chỉ user có PERM-MAP-002 |
| `seat_map.version_published` | S → C | editor đang mở draft | `{ versionId }` | Chuyển editor sang ReadOnly |

### 3.4. MOD-04 BKG — Booking Engine

Nguồn: [api-specification](../06-modules/04-booking-engine/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `seat.subscribe` | C → S | — | `{ performanceId, epoch?, lastSeq?, ops?: true }` | Server trả delta bù hoặc `seat.snapshot_required`; `ops: true` chỉ chấp nhận khi role có scope (Organizer/Venue Manager/Operator) → vào room `performance-ops:{id}` |
| `seat.status_changed` | S → C | `performance:{id}` | `{ performanceId, epoch, fromSeq, toSeq, changes: [{ seq, seatId, status, version }] }` — `status` ∈ `AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD` | Gom 100 ms; ≤ 64 KB/message. Ghép với tọa độ layout: WS-10; gộp ở server hay client: WS-11. Client Customer hiển thị theo nhóm: trống / đang giữ (`HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`) / đã bán / không mở bán (`BLOCKED`, `MAINTENANCE`, `RESERVED`) |
| `seat.status_changed` (ops) | S → C | `performance-ops:{id}` | Như trên + `changes[].reason`, `changes[].reservedFor`, `changes[].holdType` | Không có `userId`/PII |
| `zone.availability_changed` | S → C | `performance:{id}` | `{ performanceId, epoch, seq, zones: [{ zoneInventoryId, available }] }` | Dùng chung chuỗi `seq` với ghế |
| `seat.snapshot_required` | S → C | `performance:{id}` | `{ performanceId, reason }` — `reason` ∈ `SEQUENCE_TOO_OLD`, `EPOCH_CHANGED` (máy chủ khởi động lại), `INVENTORY_RESYNCED` | Client gọi API-BKG-001 |
| `hold.status_changed` | S → C | `user:{userId}` | `{ holdId, status, expiresAt, paymentDeadlineAt, seatIds, zoneItems, swapCount }` | Đa tab/thiết bị, khôi phục sau tải lại |
| `hold.expiring` | S → C | `user:{userId}` | `{ holdId, expiresAt, secondsLeft: 60 }` |  |
| `order.status_changed` | S → C | `user:{userId}` | `{ orderId, status, version, confirmedAt? }` | Cả thay đổi giá/voucher (version tăng) để tab khác tải lại |

### 3.5. MOD-05 WRM — Virtual Waiting Room

Nguồn: [api-specification](../06-modules/05-virtual-waiting-room/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `queue.position_updated` | S → C | khách | `{entryId, positionEstimate, etaRange, roomStatus, admissionHaltedReason, orderingPending}` | ≤ 1/5 giây/client |
| `queue.admitted` | S → C | khách | `{entryId, tokenExpiresAt}` | 1 lần |
| `queue.entry_expired` | S → C | khách | `{entryId, endReason}` | 1 lần |
| `queue.session_replaced` | S → C | phiên cũ | `{entryId}` | Khi có phiên mới |
| `queue.room_status_changed` | S → C | mọi khách trong room | `{roomStatus, admissionHaltedReason}` | Khi đổi |
| `queue.metrics_updated` | S → C | Ops/Organizer | Snapshot API-WRM-011 (gồm `overloadFactor`) | 5 giây |
| `queue.turn_missed` | S → C | khách | `{entryId, recallDeadline, recallsRemaining}` | 1 lần mỗi lần bỏ lượt |
| `queue.max_wait_warning` | S → C | khách | `{entryId, expiresAtEstimate}` | 1 lần |

### 3.6. MOD-07 PRC — Dynamic Pricing

Nguồn: [api-specification](../06-modules/07-dynamic-pricing/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `price.changed` | S → C | `performance:{id}` | `{ ticketTierId, zoneId?, pricePointKey, listPriceVnd, priceVersion, earlyBirdRemaining? }` |  |
| `promotion.status_changed` | S → C | — | **Deprecated (ADR-014) → MOD-02** (trạng thái khuyến mãi). PRC chỉ phát số suất Early Bird còn lại qua `price.changed` |  |
| `price.adjustment_recorded` | S → C | `org:{organizationId}:pricing:{performanceId}` (Organizer/Operations Center) | `{ pricePointKey, outcome, oldPriceVnd, proposedPriceVnd, appliedPriceVnd?, reasonCode }` |  |

### 3.7. MOD-08 PAY — Wallet & Payment

Nguồn: [api-specification](../06-modules/08-wallet-payment/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `payment.status_changed` | S → C | User sở hữu payment | `{ paymentId, orderId, status, failureCode? }` |  |
| `refund.status_changed` | S → C | User sở hữu đơn; Accountant trong scope | `{ refundId, orderId, status }` |  |
| `refund_batch.progress` | S → C | Accountant/Operator đang xem batch | `{ batchId, processed, succeeded, failed, skipped, status }` — tối đa 1 msg/2 s |  |
| `wallet.balance_changed` | S → C | User sở hữu ví | `{ walletId, available, held, reason }` — sau nạp, giữ, nhả, capture, hoàn (đặc tả v2) |  |
| `finance_export.status_changed` | S → C | Người tạo export | `{ exportId, status, rowCount? }` (đặc tả v2) |  |

### 3.8. MOD-09 TKT — Ticket & Check-in

Nguồn: [api-specification](../06-modules/09-ticket-checkin/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `ticket.status_changed` | S → C | Chủ vé | `{ ticketId, status, reason? }` (phát hành, check-in, thu hồi, bị thay thế) |  |
| `checkin.stats_updated` | S → C | `performance:{id}:checkin` — Organizer, Operator, Venue Manager trong scope | `{ performanceId, checkedIn, issued, byGate[{gateCode, checkedIn, acceptedPerMinute, utilization}], rejectedLast5m }` — tối đa 1 msg/5 s |  |
| `checkin.gate_load_alert` | S → C | `performance:{id}:checkin` + Staff của cổng | `{ performanceId, gateCode, utilization, backlog, source, suggestedGateCode? }` (FEAT-TKT-020) |  |
| `checkin.dispatch_updated` | S → C | `performance:{id}:checkin` + Staff cổng nguồn/đích | `{ dispatchId, fromGateCode, toGateCode, sectionLabels[], status, validUntil }` |  |
| `checkin.exception_decided` | S → C | Staff yêu cầu ngoại lệ | `{ exceptionId, status, executionResult? }` (FEAT-TKT-019) |  |
| `checkin.anomaly_detected` | S → C | `performance:{id}:checkin` (Organizer, Operator) | `{ anomalyId, type, gateCode?, occurrences }` — không PII |  |
| `ticket.transfer_updated` | S → C | Người chuyển và người nhận | `{ transferId, status, expiresAt }` |  |
| `support.case_updated` | S → C | Khách của case + người xử lý | `{ caseId, status, lastMessageAt, unreadCount }` — không gửi nội dung tin nhắn qua WS |  |

### 3.9. MOD-10 RSL — Resale Marketplace

Nguồn: [api-specification](../06-modules/10-resale-marketplace/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `resale.listing_updated` | S → C | `performance:{id}:resale` | `{ listingId, status, priceVnd }` | Người đang xem marketplace suất diễn |
| `resale.transaction_updated` | S → C | `user:{id}` | `{ transactionId, status, newTicketId? }` | Buyer/seller |
| `resale.saga_stuck` | S → C | `ops:resale` | `{ transactionId, sagaStep, lastErrorCode }` | Operator |
| `resale.risk_case_opened` | S → C | `admin:resale` | `{ caseId, score, status }` | Admin đang mở SCR-RSL-013 |

### 3.10. MOD-11 AIM — AI & Machine Learning

Nguồn: [api-specification](../06-modules/11-ai-machine-learning/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `ml.anomaly_detected` | S → C | `ops:anomalies` | `{ alertId, anomalyType, severity, score, subjectType, performanceId?, windowEnd }` (mở rộng theo đặc tả v2; không có `subjectUserId`) | Operator, Admin |
| `ml.alert_updated` | S → C | `ops:anomalies` | `{ alertId, status, assigneeUserId?, occurrenceCount, severity, escalatedAt? }` | Operator, Admin |
| `report.run_completed` | S → C | `user:{userId}:reports` | `{ runId, definitionId?, templateCode, status, periodStart, periodEnd }` | Người tạo + người nhận |
| `report.export_ready` | S → C | `user:{userId}:reports` | `{ exportId, runId, format, status, expiresAt }` | Người yêu cầu xuất |
| `ml.forecast_updated` | S → C | `org:{orgId}:forecasts` | `{ eventId, performanceId, families[] }` | Organizer đang mở dashboard |

### 3.11. MOD-12 RCV — Adaptive Recovery

Nguồn: [api-specification](../06-modules/12-adaptive-recovery/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `recovery.incident_updated` | S → C | Operator, Organizer của tổ chức | `{incidentId, status}` | Mọi chuyển trạng thái incident |
| `recovery.plan_updated` | S → C | Operator, Organizer, Accountant liên quan | `{planId, status, dryRun?}` | Dry-run xong, trình, duyệt, thực thi |
| `recovery.offer_updated` | S → C | Customer (owner) | `{offerId, status, deadlineAt}` | Gửi, nhắc, kết quả |
| `recovery.execution_progress` | S → C | Operator | `{planId, counters}` | Mỗi 5 giây khi `EXECUTING` |
| `recovery.incident_assigned` | S → C | Người được gán, Operator của scope | `{incidentId, assigneeUserId, severity}` | Gán/đổi người xử lý (API-RCV-027) |
| `recovery.dashboard_updated` | S → C | Người đang xem SCR-RCV-011/012 trong scope | `{incidentId, counters}` | Thay đổi trạng thái/mức độ/offer (gộp tối đa 1 lần/5 giây) |

### 3.12. MOD-13 LAB — Performance Laboratory

Nguồn: [api-specification](../06-modules/13-performance-laboratory/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `lab.run_metrics` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `runId`, `ts`, `rps`, `p50Ms`, `p95Ms`, `p99Ms`, `errorRate`, `vus`, `generatorCpuPct`, `sut{cpuPct, ramMb, dbConnections, outboxLength}`, `throughput{holds, ordersPaid, payments, refunds, ticketsIssued, checkins}` (m… | ≤ 1 message / 10 s (theo chunk) |
| `lab.correctness_updated` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `runId`, `phase`, `counters{name: value \| null}`, `violation` (bool) | Mới (v2, FEAT-LAB-016); ≤ 1 message / 10 s |
| `lab.run_status_changed` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `runId`, `status`, `approvalStatus`, `verdict?`, `reason?` |  |

### 3.13. MOD-14 OPS — Infrastructure & DevOps

Nguồn: [api-specification](../06-modules/14-infrastructure-devops/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `ops.health_changed` | S → C | `ops` | — | Đẩy khi trạng thái thành phần đổi (UP ↔ DEGRADED ↔ DOWN) tới client có PERM-OPS-001 |
| `notification.created` | S → C | `user:{userId}` | `{ id, type, title, link, createdAt, unreadCount }` — chỉ tới chính người nhận |  |
| `system.maintenance_changed` | S → C | `broadcast` | như API-OPS-017; đẩy khi cửa sổ được lên lịch, bắt đầu, kết thúc, hủy |  |

### 3.14. MOD-15 GSO — Global Seat Optimization

Nguồn: [api-specification](../06-modules/15-global-seat-optimization/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `allocation.result_ready` | S → C | User sở hữu item | `{ itemId, batchId, status, holdExpiresAt }` | Item `HELD` hoặc `UNASSIGNED` sau commit/fail |
| `allocation.batch_status_changed` | S → C | Organizer của tổ chức, Operator | `{ batchId, from, to, at, metricsSummary }` | Mọi chuyển trạng thái batch |
| `allocation.dry_run_status_changed` | S → C | User tạo dry-run | `{ dryRunId, status, completedStrategies, totalStrategies }` | Mỗi chiến lược xong và khi `FINALIZED`/`FAILED` |

### 3.15. MOD-16 FAE — Fair Access Engine

Nguồn: [api-specification](../06-modules/16-fair-access-engine/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `lottery.result_published` | S → C | `/ws` user room | `{ drawId, status, rank?, claimDeadline? }` |  |
| `lottery.entry_promoted` | S → C | `/ws` user room | `{ drawId, claimDeadline }` |  |
| `access.policy_status_changed` | S → C | `/ws` room ops | `{ policyId, status, reason? }` |  |
| `access.risk_flagged` | S → C | `/ws` room `ops:fairness` | `{ assessmentId, eventId, score, level }` (không PII) |  |
| `access.restriction_changed` | S → C | `/ws` user room | `{ restrictionId, type, status, expiresAt? }` |  |
| `access.verification_required` | S → C | `/ws` user room | `{ challengeId, challengeType, expiresAt }` |  |
| `access.appeal_status_changed` | S → C | `/ws` user room | `{ appealId, status }` |  |

### 3.16. MOD-17 FRG — Predictive Seat Fragmentation

Nguồn: [api-specification](../06-modules/17-predictive-seat-fragmentation/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `fragmentation.heatmap_updated` | S → C | `performance:{id}:fragmentation` (chỉ user có PERM-FRG-003) | `{ performanceId, snapshotId, asOf, orphanSeats, orphanRate }` | Chỉ con trỏ, client gọi API-FRG-009 |
| `fragmentation.recommendation_proposed` | S → C | `organization:{id}:organizer` | `{ performanceId, count }` | Badge thông báo |
| `fragmentation.alert_raised` | S → C | `performance:{id}:fragmentation`, `organization:{id}:organizer` (chỉ user có PERM-FRG-010) | `{ alertId, performanceId, zoneType, zoneId, severity }` | Badge + viền khu vực trên heatmap |
| `fragmentation.alert_resolved` | S → C | — | Như trên | `{ alertId, performanceId, zoneId, status }` Gỡ badge |

### 3.17. MOD-18 REC — Explainable Recommendation

Nguồn: [api-specification](../06-modules/18-explainable-recommendation/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `recommendation.updated` | S → C | `recommendation:{recommendationId}` (chỉ chủ phiên) | `{ recommendationId, resultVersion, removedOptionIds, addedOptions, reorderedOptionIds, degraded, alternativeNoteInvalidated? }` — cũng loại phương án `WHAT_IF` mất ghế |  |
| `recommendation.closed` | S → C | như trên | `{ recommendationId, reason: "SALES_PAUSED"\|"SALES_CLOSED"\|"POSTPONED"\|"STARTED"\|"CANCELLED"\|"DISABLED"\|"EXPIRED" }` |  |

### 3.18. MOD-19 TWN — Event Digital Twin

Nguồn: [api-specification](../06-modules/19-event-digital-twin/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `simulation.run_progress` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `runId`, `simClockMs`, `progressPct`, `eventsProcessed`, `kpiSnapshot` (rút gọn), `seatStateDelta` (tùy chọn, cho heatmap) | Tối đa 2 message/giây/run; payload ≤ 64 KB (Technical Constraint chung) |
| `simulation.run_status_changed` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `runId`, `status`, `reason?`, `version` |  |
| `simulation.replication_progress` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `replicationGroupId`, `completed`, `failed`, `total`, `currentRunId` | Tối đa 1 message/giây/nhóm |
| `simulation.promotion_status_changed` | S → C | Người đang xem run (room theo tài nguyên — WS-03) | `promotionId`, `status`, `decisionReason?`, `version` | Gửi cho người tạo và người có PERM-TWN-015 trong scope |

### 3.19. MOD-20 TTM — Transaction Time Machine

Nguồn: [api-specification](../06-modules/20-transaction-time-machine/api-specification.md).

| Event | Hướng | Room / người nhận | Payload | Ghi chú |
|---|---|---|---|---|
| `ttm.replay_progress` | S → C | Người tạo phiên | `{sessionId, status, appliedEvents, estimatedEvents}` |  |
| `ttm.compensation_updated` | S → C | Người tạo, người duyệt, người thực thi | `{compensationId, status, step?}` |  |
| `ttm.investigation_updated` | S → C | Người phụ trách và người tạo hồ sơ | `{investigationId, status, analysis?: "FAILING_STEP" \| "IMPACT", completed}` |  |

## 4. Room và quyền subscribe

| Room (chuẩn hóa) | Module dùng (cách ghi hiện tại) | Ai được subscribe |
|---|---|---|
| `performance:{id}` | MOD-04, 07, (02, 18) | Mọi người (kể cả Guest) khi suất diễn công khai `ON_SALE`/`SALES_PAUSED`; khách thấy 4 nhóm trạng thái ghế (D15) |
| `performance-ops:{id}` | MOD-04 (đặc tả v2) | Organizer/Venue Manager trong scope, Operator — thấy đủ 8 trạng thái + `reason`, `reservedFor`, `holdType` (D15) |
| `performance:{id}:checkin` | MOD-09 | Organizer/Venue Manager scope tổ chức, Operator, Staff của cổng (`checkin.gate_load_alert`, `checkin.dispatch_updated`) |
| `performance:{id}:resale` | MOD-10 | Người dùng đã đăng nhập khi resale bật |
| `performance:{id}:fragmentation` | MOD-17 | Có PERM-FRG-003 (alert: PERM-FRG-010) trong scope |
| `user:{userId}` | MOD-01 (`approval.inbox_updated`), 04, 08, 09, 10, 12, 14 (`notification.created`), 15, 16 ("user room", "chủ vé", "User sở hữu") | Chỉ chính user (`sub` = `userId`) |
| `user:{userId}:reports` | MOD-11 | Người tạo/nhận báo cáo |
| `queue_entry:{entryId}` | MOD-05 (ghi "khách", chưa đặt tên room) | Chủ entry (kể cả Guest có cookie visitor) |
| `organization:{id}:organizer` | MOD-17 | Organizer của tổ chức |
| `organization:{id}:forecasts` | MOD-11 ghi `org:{orgId}:forecasts` | Organizer/Analyst của tổ chức |
| `organization:{id}:pricing:{performanceId}` | MOD-07 ghi `org:{organizationId}:pricing:{performanceId}` | Organizer của tổ chức, Operations Center |
| `seat_map_version:{id}` | MOD-03 ghi `seat_map_version:<id>` | PERM-MAP-002 trong scope |
| `recommendation:{id}` | MOD-18 | Chủ phiên gợi ý |
| `simulation_run:{id}`, `replication_group:{id}`, `twin_promotion:{id}`, `lab_run:{id}`, `ttm_session:{id}`, `ttm_investigation:{id}`, `refund_batch:{id}`, `finance_export:{id}`, `recovery_plan:{id}`, `allocation_dry_run:{id}`, `support_case:{id}` | MOD-19, 13, 20, 08, 12, 15, 09 chỉ ghi "người xem/người tạo" | Người có quyền đọc tài nguyên tương ứng |
| `ops`, `ops:resale`, `ops:anomalies`, `ops:fairness` | MOD-14, 16, 10, 11 | OPERATOR (ADMIN đọc `ops:anomalies`, `ops:fairness`) |
| `admin:resale` | MOD-10 (đặc tả v2) | ADMIN (xử lý risk case) |
| `broadcast` | MOD-14 | Mọi kết nối (thông báo bảo trì) |

Quy tắc: room công khai chỉ chứa dữ liệu công khai (trạng thái ghế dạng nhóm, giá); room cá nhân không lộ ID của người khác; subscribe room ngoài quyền → ack lỗi `GEN_NOT_FOUND` (ngoài scope) hoặc `GEN_FORBIDDEN` (trong scope, thiếu quyền), không đóng kết nối ([authorization §5](authorization.md#5-websocket)).

## 5. Điểm chưa thống nhất

| # | Vấn đề | Chi tiết | Đề xuất |
|---|---|---|---|
| WS-01 | Payload `seat.status_changed` | **Đã xử lý:** một định nghĩa do MOD-04 sở hữu, đặc tả v2 thêm `epoch` và 8 trạng thái chuẩn; MOD-03 (viewer) và MOD-18 chỉ tham chiếu. MOD-03 còn mô tả rút gọn `seatKey/performanceSeatId, status, seq` | MOD-03 đổi sang tham chiếu đúng schema MOD-04 |
| WS-02 | Kênh Ops | **Đã xử lý:** một namespace `/ws`, room `ops` và `ops:*` | — |
| WS-03 | Tên room không đồng nhất | `org:{orgId}` / `org:{organizationId}` vs `organization:{id}`; `<id>` vs `{id}`; FAE ghi "`/ws` user room"; LAB/TWN/TTM/PAY/RCV chỉ mô tả người nhận | Dùng bảng §4 |
| WS-04 | Context trong tên WS | `ttm.*` (MOD-20), `lottery.*` (context FAE là `access`), `hold.*`/`order.*`/`seat.*`/`zone.*` không có tiền tố `booking`, `approval.*` (context ACC là `identity`), `notification.*`/`system.*` (MOD-14) | Chấp nhận `seat.*`/`hold.*`/`order.*`/`zone.*` (ví dụ chuẩn của docs/README) và `ttm.*` (MOD-20 có context `ttm` theo D1); đề xuất `lottery.*` → `access.lottery_*` — chờ MOD-16 |
| WS-05 | `ops.job.dead_lettered` | MOD-14 ghi WS gateway đẩy tới room `ops` nhưng không đặt tên WS event | Thêm WS `ops.job_dead_lettered { jobId, queue, attempts }` |
| WS-06 | `catalog.sales_state_changed` thiếu room | MOD-02 chỉ ghi "trang sự kiện, phòng chờ" | Room `performance:{id}` (và `event:{id}` khi `level=EVENT`) |
| WS-07 | Cơ chế subscribe chung | Chỉ MOD-04 định nghĩa `seat.subscribe`; room khác không có message subscribe | Đề xuất message điều khiển chung `room.subscribe { room }` / `room.unsubscribe { room }` có ack — chưa tính vào thống kê |
| WS-08 | `promotion.status_changed` Deprecated | Khuyến mãi chuyển sang MOD-02 (ADR-014); MOD-02 chưa định nghĩa WS thay thế, PRC chỉ phát số suất Early Bird qua `price.changed` | MOD-02 quyết định có cần WS trạng thái khuyến mãi (flash sale) hay không |
| WS-09 | Tên WS khác domain event tương ứng | `access.risk_flagged` ↔ `access.risk.flagged`; `fragmentation.alert_raised` ↔ `fragmentation.alert.raised`; `ml.anomaly_detected` ↔ `ml.anomaly.detected`; `report.run_completed` ↔ `report.run.completed` | Chấp nhận (quy ước WS 2 phần); gateway ánh xạ — xem [domain-events DEV-06](domain-events.md#65-đặt-tên-payload-và-khai-báo-chưa-thống-nhất) |
| WS-10 | Ghép hình học với trạng thái ghế (Phase 3) | Layout API-MAP-016 khóa ghế theo `map_seats.id`/`seatKeys[]`; snapshot API-BKG-001 và delta trả `performance_seats.id` **không kèm** `mapSeatId` → viewer không ghép được trạng thái vào tọa độ. Snapshot dạng mảng object có UUID: 50.000 ghế ước lượng vài MB thô, ~1 MB+ nén (UUID nén kém) × số người vào lúc mở bán | MOD-04 + MOD-03 chốt: snapshot trả `layoutChecksum` + mảng cột **theo thứ tự `seats.ids[]` của layout** (`status[]` mã số nhỏ, `version[]`); ánh xạ `performanceSeatIds[]` theo cùng thứ tự là tài nguyên cache lâu (không đổi trong một lần bind); delta thêm `seatIdx`. Tối thiểu: thêm `mapSeatId` vào snapshot. Chặn implementation viewer |
| WS-11 | Gộp 8 → 4 nhóm ở đâu (D15) | [design-system §2.2.2](../12-ui-ux/design-system.md#222-chế-độ-khách--4-nhóm-quyết-định-d15) và API-BKG-001: server gửi 8 giá trị (không lý do), **viewer** gộp; [data-flow](../08-system-design/data-flow.md) ghi snapshot khách "chỉ trả 4 nhóm". Gửi 8 giá trị ra room công khai vẫn lộ `RECOVERY_HOLD`/`RESERVED` qua DevTools — trái mục tiêu least privilege của UI-OD-30 | Server gộp cho snapshot khách và room `performance:{id}` (mã nhóm `AVAILABLE`/`ON_HOLD`/`SOLD`/`UNAVAILABLE`); 8 giá trị chỉ ở `?detail=ops` và `performance-ops:{id}`. Cần MOD-04 + PO xác nhận. Xung đột kèm theo: nhóm hiển thị của `RECOVERY_HOLD` đang khác nhau — "đang giữ" ở bảng sự kiện `seat.status_changed` (§ trên) nhưng "không mở bán" ở [design-system §2.2.2](../12-ui-ux/design-system.md#222-chế-độ-khách--4-nhóm-quyết-định-d15) (UI-OD-30, BR-MAP-039); PO cần quyết định cùng lúc với WS-11, chưa chốt ở đây |
| WS-12 | Polling dự phòng khi WS không dùng được | Chưa định nghĩa | API-BKG-002 mỗi 5 s + jitter, tôn trọng `Retry-After`; chỉ khi WS thất bại 5 lần liên tiếp; thử WS lại mỗi 60 s. 50.000 client cùng polling = 10.000 req/s → chỉ là đường dự phòng, không phải chế độ chính |

## 6. Liên kết

[frontend-architecture](../12-ui-ux/frontend-architecture.md) · [api-overview](api-overview.md) · [api-conventions](api-conventions.md) · [authentication](authentication.md) · [authorization](authorization.md) · [domain-events](domain-events.md) · [integration-events](integration-events.md) · [caching-strategy](../08-system-design/caching-strategy.md)

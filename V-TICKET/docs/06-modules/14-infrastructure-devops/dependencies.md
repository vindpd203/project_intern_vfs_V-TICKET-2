# MOD-14 OPS — Dependencies

> Phần hạ tầng của MOD-14 (job, outbox relay, log, metric, migration, proxy, storage) ở tầng thấp nhất: **không phụ thuộc module nghiệp vụ nào**. Từ đặc tả v2, MOD-14 còn sở hữu **Notification Center** và **cấu hình vận hành** — các phần này phụ thuộc **có giới hạn** vào MOD-01, MOD-02, MOD-04, MOD-09 qua service interface chỉ-đọc (resolver người nhận, tùy chọn thông báo, lịch mở bán, trạng thái hold) và tiêu thụ domain event; không module nghiệp vụ nào bị MOD-14 ghi dữ liệu. Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

## 1. Upstream (MOD-14 cần)

| Thành phần | Dữ liệu/dịch vụ cần | Sync/Async | Khi lỗi | Fallback |
|---|---|---|---|---|
| GitHub (repo, Actions, Environments) | Mã nguồn, runner, phê duyệt deploy | Sync (pipeline) | Không build/deploy được | Build và deploy thủ công theo runbook (chỉ khẩn cấp, vẫn tag SHA) |
| GHCR | Lưu image | Sync | Không pull image mới | Giữ image đã pull trên host; không xóa image cũ trước khi deploy xong |
| Host Docker (local/staging/perf-lab/demo) | Chạy container | — | Toàn bộ môi trường dừng | Restore trên host mới (backup-recovery) |
| PostgreSQL | `jobs`, `outbox_messages`, readiness | Sync | Job/relay dừng; readiness 503 | Không có — PostgreSQL là nguồn sự thật (ADR-002) |
| Redis (nếu ADR-008 chấp nhận) | Cache, rate limit, WS fan-out | Sync | Giảm cấp (BR-OPS-010) | In-process / LISTEN-NOTIFY |
| Object storage S3-compatible | Lưu backup, WAL | Async | WAL archive lỗi → cảnh báo P1 | Đĩa cục bộ tạm thời (giới hạn) |
| Kênh thông báo (email/Discord/Slack) | Nhận cảnh báo | Async | On-call không nhận | Deadman alert qua kênh dự phòng |
| SMTP sink, adapter SMS/push mô phỏng | Giao thông báo cho người dùng (FEAT-OPS-026) | Async (job) | Delivery `RETRY_SCHEDULED` → `FAILED` | In-app vẫn có; Operator gửi lại |
| MOD-01 ACC | Địa chỉ liên hệ, `notification_preferences`, claim MFA (FEAT-ACC-008), RBAC, engine phê duyệt (event `identity.approval.*`) | Sync (service interface, chỉ đọc) + Async (event) | Không đọc được tùy chọn → chỉ tạo in-app, delivery chờ retry | Không gửi email/SMS khi chưa xác định được tùy chọn |
| MOD-02 EVT | Lịch `sales_phases` (kiểm tra chồng lấn bảo trì), resolver người nhận `SALE_OPENING`/`EVENT_CHANGED`, template | Sync (chỉ đọc) + Async | Không kiểm tra được lịch → từ chối tạo cửa sổ bảo trì không khẩn cấp | Super Admin dùng bảo trì khẩn cấp (có lý do) |
| MOD-04 BKG | Trạng thái hold cho `HOLD_EXPIRING`; template `BKG.*` | Sync (chỉ đọc) | Không hỏi được → không gửi `HOLD_EXPIRING` (an toàn hơn báo sai) | WS `hold.expiring` của MOD-04 vẫn hiển thị đếm ngược |
| MOD-09 TKT | Resolver chủ vé hợp lệ (hủy/hoãn sự kiện), template `TKT.*` | Sync (chỉ đọc) | Job thông báo hàng loạt retry | Thông báo trễ, không mất |
| MOD-05, MOD-08, MOD-12 | Template + payload event (`queue.entry.admitted`, `payment.*`, `recovery.offer.sent`) | Async | Event chờ trong outbox | — |

## 2. Downstream (cần MOD-14)

| Module | Dùng gì của OPS | Ví dụ cụ thể |
|---|---|---|
| MOD-04 BKG | Job runtime, outbox relay, metric | `booking.expire-holds`; metric hold success rate, seat conflict |
| MOD-05 WRM | Job runtime, metric | `queue.admit-batch`, `queue.expire-tokens`; queue admission rate |
| MOD-08 PAY | Job runtime (chia lô) | `payment.refund-batch`, `payment.reconcile-daily` |
| MOD-09 TKT | Consumer qua outbox relay | Phát hành vé khi nhận `booking.order.paid` |
| MOD-12 RCV | Job runtime | `recovery.offer-expire` (hành động mặc định khi hết hạn phản hồi) |
| MOD-20 TTM | Job runtime | `ttm.snapshot` định kỳ |
| MOD-19 TWN, MOD-13 LAB | Job runtime, môi trường perf-lab, metric | Chạy mô phỏng/benchmark dài; ghi `lab.benchmark_results` kèm cấu hình máy |
| MOD-11 AIM | Job runtime (P2) | Huấn luyện/đánh giá offline |
| Mọi module | Logger, correlation id, health, migration, CI | — |
| Mọi module có thông báo (MOD-01, 02, 04, 05, 08, 09, 12) | Notification Center: chỉ cần phát domain event + đăng ký template/resolver | `PAY.PAYMENT_SUCCEEDED`, `TKT.TICKET_ISSUED`, `WRM.QUEUE_TURN` |
| MOD-02, MOD-09, MOD-11 | Object storage (FEAT-OPS-017) | Ảnh sự kiện; tệp đính kèm hỗ trợ, vé PDF; file xuất báo cáo CSV/Excel/PDF |
| MOD-01, MOD-04, MOD-05, MOD-08 | Rate limiting (FEAT-OPS-019) | Đăng nhập, tạo hold, join phòng chờ (ngưỡng BR-WRM-012), thanh toán |
| MOD-02, MOD-03, MOD-04, MOD-11 | System limits (FEAT-OPS-024) | Trần `order.max_tickets`, biên `hold.ttl_seconds`, số ghế tối đa mỗi sơ đồ, số dòng xuất |
| Mọi module có tính năng theo phase | Feature flags (FEAT-OPS-022) | `resale.marketplace_enabled` (MOD-10), `recommendation.enabled` (MOD-18) |
| MOD-04, MOD-05, MOD-08 | Event nội bộ bảo trì `ops.maintenance_window.started/ended` (FEAT-OPS-023) | Xử lý hold, phòng chờ, thanh toán dở dang theo quy tắc của từng module |
| MOD-20 TTM | Bảng kernel do OPS vận hành (FEAT-OPS-021); `notification.delivery.failed` cho timeline | Tra cứu/xuất audit log |
| MOD-09 TKT (Customer Support) | Nhật ký giao thông báo (API-OPS-027) | Trả lời khiếu nại "không nhận được email vé" |

## 3. Events

| Hướng | Event | Ghi chú |
|---|---|---|
| Publish (nội bộ) | `ops.job.dead_lettered` | Chỉ cho Ops Center và metric |
| Publish (nội bộ) | `ops.feature_flag.changed`, `ops.system_limit.changed`, `ops.maintenance_window.scheduled`, `ops.maintenance_window.started`, `ops.maintenance_window.ended` | Làm mới cache cấu hình; module nghiệp vụ có thể đăng ký sự kiện bảo trì |
| Publish (canonical) | `notification.delivery.failed` | Metric/cảnh báo, MOD-09 hỗ trợ khách, MOD-20 timeline |
| Consume (Notification Dispatcher) | `identity.user.registered`, `identity.organization.verified`, `identity.approval.approved`, `identity.approval.rejected`, `identity.user.deleted`, `catalog.performance.sales_opened`, `catalog.sales_phase.opened`, `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.performance.postponed`, `catalog.performance.cancelled`, `queue.entry.admitted`, `booking.hold.created`, `payment.payment.succeeded`, `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed`, `ticket.ticket.issued`, `ticket.ticket.reissued`, `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.ticket.transferred`, `recovery.offer.sent` | Chỉ để chọn template và người nhận — danh mục tại [features.md FEAT-OPS-027](features.md#feat-ops-027--event-driven-notification-dispatch-phát-thông-báo-theo-domain-event) |
| Vận chuyển | Mọi event | Outbox relay **vận chuyển** mọi event nhưng không diễn giải nội dung |

## 4. Lan truyền lỗi

```mermaid
flowchart LR
    PG["PostgreSQL chậm hoặc down"] --> RD["Readiness 503"]
    PG --> JB["Job và relay dừng"]
    JB --> HX["Hold hết hạn trễ"]
    JB --> TK["Vé phát hành trễ"]
    JB --> WS["WS seat.status_changed trễ"]
    RL["Relay lỗi riêng"] --> TK
    RL --> WS
    RE["Redis down (nếu dùng)"] --> WSD["WS fan-out giảm cấp"]
    RE -.->|"không ảnh hưởng"| HOLD["Giữ ghế và đơn hàng"]
    OBS["Observability stack down"] -.->|"không ảnh hưởng"| HOLD
    OBS --> BL["Mất khả năng quan sát, deadman alert"]
    SINK["SMTP sink / adapter mô phỏng lỗi"] --> NF["Email, SMS, push trễ hoặc FAILED"]
    SINK -.->|"không ảnh hưởng"| HOLD
    NF --> INAPP["In-app vẫn hiển thị"]
    ST["Object storage lỗi"] --> UP["Upload, tải vé PDF, file xuất lỗi 503"]
    ST -.->|"không ảnh hưởng"| HOLD
```

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"preferences, địa chỉ, MFA"| NC["MOD-14 Notification Center"]
    EVT["MOD-02 EVT"] -->|"sales_phases, resolver, events"| NC
    BKG["MOD-04 BKG"] -->|"trạng thái hold, booking.hold.created"| NC
    WRM["MOD-05 WRM"] -->|"queue.entry.admitted"| NC
    PAY["MOD-08 PAY"] -->|"payment.*"| NC
    TKT["MOD-09 TKT"] -->|"resolver chủ vé, ticket.*"| NC
    RCV["MOD-12 RCV"] -->|"recovery.offer.sent"| NC
    NC -->|"notification.delivery.failed"| TKT
    NC -->|"notification.delivery.failed"| TTM["MOD-20 TTM"]
```

| Lỗi | Ảnh hưởng nghiệp vụ | Phát hiện | Giảm cấp |
|---|---|---|---|
| Job nền dừng (process `api`; `worker` nếu đã tách — ADR-018 Proposed) | Hold không hết hạn đúng giờ, vé trễ, refund dừng | Heartbeat, `oldestQueuedAgeSeconds` | Lazy-expire trong BKG khi đọc/giữ ghế (đề xuất cho BKG) |
| Relay dừng | WS trễ, vé trễ | `outbox_lag_seconds` | Client refetch snapshot khi mất WS (MOD-04/FE) |
| Observability dừng | Không ảnh hưởng bán vé | Deadman alert | Log vẫn ra stdout |
| CI/GitHub dừng | Không deploy được | — | Hoãn deploy; không deploy thủ công trong cửa sổ mở bán |
| Notification dispatcher/kênh dừng | Khách nhận thông báo trễ; không ảnh hưởng giữ ghế, thanh toán, phát hành vé (BR-OPS-038) | `notification.delivery.failed`, outbox lag | In-app tạo khi dispatcher hồi phục; Operator gửi lại |
| Object storage dừng | Upload/tải file lỗi | Health thành phần storage trên SCR-OPS-001 | Nghiệp vụ lõi không phụ thuộc storage |
| Cấu hình vận hành không đọc được (DB chậm) | — | — | Dùng giá trị cache cuối cùng; nếu chưa từng tải → mặc định an toàn của registry |

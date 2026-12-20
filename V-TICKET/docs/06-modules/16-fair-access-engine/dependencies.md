# Dependencies — MOD-16 Fair Access Engine (FAE)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md). Kiến trúc tích hợp: Modular Monolith (ADR-001), event qua Transactional Outbox ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md), Proposed).

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"xác minh, hạng hội viên, cờ tiếp cận (sync)"| FAE["MOD-16 FAE"]
    EVT["MOD-02 EVT"] -->|"sales_phases, tiers, events catalog (sync + async)"| FAE
    WRM["MOD-05 WRM"] -->|"getOrderingKey, planAdmissionBatch (sync)"| FAE
    BKG["MOD-04 BKG"] -->|"reserveQuota trong tx (sync), order.paid (async)"| FAE
    FAE -->|"access.draw.completed, policy.paused (async)"| WRM
    FAE -->|"scenario (sync), run.completed (async)"| TWN["MOD-19 TWN"]
    FAE -->|"audit_logs, outbox (sync, cùng tx)"| SK["Shared kernel"]
    FAE -.->|"đọc event log"| TTM["MOD-20 TTM"]
    FAE -->|"job lịch: mở/đóng đăng ký, hết hạn claim, đối soát quota, hết hạn hạn chế"| OPS["MOD-14 OPS"]
    FAE -->|"access.* events, template (async)"| NC["MOD-14 Notification Center"]
    AIM["MOD-11 AIM"] -->|"ml.anomaly.detected (async)"| FAE
    RSL["MOD-10 RSL"] -->|"resale.listing.created (async)"| FAE
    PAY["MOD-08 PAY"] -->|"payment.refund.succeeded (async)"| FAE
    FAE -->|"access.appeal.resolved (async)"| TKT["MOD-09 TKT Support"]
    FAE -->|"risk.flagged (nhãn)"| AIM
```

## 1. Upstream (FAE phụ thuộc)

| Module | Dữ liệu cần | Kiểu | Failure propagation | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Email/điện thoại đã xác minh, hạng hội viên, cờ hỗ trợ tiếp cận đã xác minh; `identity.user.locked` | Sync (service) + Async | Không xác minh được → từ chối đăng ký lottery (`FAE_NOT_ELIGIBLE`) | Không fallback — an toàn hơn từ chối |
| MOD-02 EVT | `sales_phases`, `performances`, `ticket_tiers` (sức chứa), `event_policies.order.max_tickets`; event `catalog.performance.*` | Sync + Async | Thiếu event `sales_opened` → policy chưa ACTIVE | FAE tự đối chiếu trạng thái performance khi WRM gọi |
| MOD-04 BKG | Transaction hold (gọi reserve/release), `booking.order.paid`, số hold theo bucket (đối soát) | Sync (trong tx) + Async | Reserve lỗi → hold rollback | Không |
| MOD-05 WRM | Ngữ cảnh queue entry, backlog theo lớp, cờ bot nghi vấn | Sync | — | — |
| MOD-19 TWN | Engine mô phỏng, `simulation.run.completed` | Async | Run lỗi → không đủ điều kiện kích hoạt Weighted/Hybrid | Chạy lại |
| MOD-14 OPS | Scheduler/job, secret/KMS cho seed; Notification Center gửi thông báo theo template FAE | Hạ tầng + Async | Job trễ → mở/đóng đăng ký, hết hạn hạn chế trễ | Kiểm tra thời gian ở mọi API (state guard theo `now()` DB, `expires_at` so với `now()` tại điểm kiểm tra), không chỉ dựa job |
| MOD-11 AIM (Phase 5) | `ml.anomaly.detected` làm tín hiệu D3 | Async | Không có/không phát → chỉ dùng bộ phát hiện luật | Không cần fallback |
| MOD-10 RSL | `resale.listing.created` (D5 đầu cơ) | Async | Event trễ → tín hiệu trễ | Không |
| MOD-08 PAY | `payment.refund.succeeded` (trả hạn mức khi bật) | Async | Event trễ → hạn mức trả muộn | Consumer idempotent bắt kịp |
| MOD-01 ACC (bổ sung) | Dịch vụ OTP cho xác minh bổ sung; số điện thoại đã xác minh (khóa cụm); `identity.session.suspicious_login_detected`, `identity.user.deleted` | Sync + Async | OTP lỗi → khách không hoàn tất được xác minh | Thử thách tương tác thay thế; khiếu nại |

## 2. Downstream (phụ thuộc FAE)

| Module | Dữ liệu FAE cung cấp | Kiểu | Nếu FAE lỗi |
|---|---|---|---|
| MOD-05 WRM | Ordering key, class, kế hoạch lô, tư cách, tín hiệu pause | Sync + Async | WRM fallback FIFO (BR-FAE-001), cảnh báo; Lottery: WRM **không** admit ai khi không kiểm tra được tư cách (an toàn) |
| MOD-04 BKG | Kết quả quota | Sync | Hold bị từ chối khi bucket không truy cập được |
| MOD-19 TWN | Hàm chiến lược thuần (dùng chung thư viện) | Thư viện | — |
| MOD-20 TTM | Event `access.*` trong event log | Async | — |
| MOD-14 OPS — Notification Center | Event `access.*` (kết quả bốc thăm, đôn hạng, loại entry, hạn chế, yêu cầu xác minh, kết quả khiếu nại, quy tắc mới) + template FAE | Async | Outbox retry; thất bại gửi do MOD-14 xử lý (`notification.delivery.failed`) |
| MOD-04 BKG (bổ sung) | Kết quả hạn mức mua trong transaction hold (API-FAE-027) | Sync (trong tx) | Hold bị từ chối khi FAE không truy cập được |
| MOD-05 WRM (bổ sung) | Kiểm tra phiên đồng thời, vị trí trùng (API-FAE-020/028) | Sync | WRM áp mặc định 1 phiên/tài khoản (EC-FAE-026) |
| MOD-09 TKT (Customer Support) | `access.appeal.resolved` để đóng yêu cầu hỗ trợ liên kết | Async | Yêu cầu hỗ trợ đóng thủ công |
| MOD-11 AIM | `access.risk.flagged`, kết quả khiếu nại (nhãn đúng/nhầm cho mô hình) | Async | — |
| MOD-11 AIM (báo cáo) | Read model chỉ số công bằng cho khung báo cáo/xuất | Async | — |

## 3. Events

| Published | Consumed |
|---|---|
| `access.draw.completed` (canonical), `access.risk.flagged` (canonical), `access.restriction.applied` (canonical), `access.restriction.lifted`, `access.appeal.submitted`, `access.appeal.resolved`, `access.rules.published`, `access.policy.activated`, `access.policy.deactivated`, `access.policy.paused`, `access.policy.resumed`, `access.policy.closed`, `access.policy.stage_advanced`, `access.draw.registration_closed`, `access.entry.excluded`, `access.entry.promoted`, `access.quota.released` | `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.sales_phase.opened`, `catalog.sales_phase.closed`, `catalog.event.completed`, `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.hold.converted`, `booking.order.created`, `booking.order.paid`, `booking.order.expired`, `booking.order.cancelled`, `payment.refund.succeeded`, `resale.listing.created`, `ml.anomaly.detected`, `identity.user.locked`, `identity.user.deleted`, `identity.session.suspicious_login_detected`, `simulation.run.completed` |

## 4. Yêu cầu đối với module khác (cần các module đó xác nhận)

| Module | Yêu cầu |
|---|---|
| MOD-04 BKG | Thêm `seat_holds.quota_bucket_id`, `quota_quantity`; gọi `reserveQuota`/`releaseQuota` trong transaction; service block/unblock ghế lý do `QUOTA` cho chế độ `SEAT_RESERVED` |
| MOD-05 WRM | Lưu `orderingKey`, `class` trên `queue_entries`; gọi API-FAE-021 với Lottery; tôn trọng `admissionAllowed` |
| MOD-01 ACC | Cung cấp cờ `accessibility_verified`, `membership_tier` qua service interface |
| MOD-19 TWN | Nhận scenario chính sách phân phối, dùng cùng hàm chiến lược thuần |
| MOD-04 BKG (đặc tả v2) | Gọi `reservePurchaseAllowance`/`releasePurchaseAllowance` (API-FAE-027) trong cùng transaction với quota; truyền `holdType`, `queueEntryId`, `deviceHash`; dùng `cohort` từ API-FAE-021 để chọn bucket quota; trả mã lỗi FAE cho client |
| MOD-05 WRM (đặc tả v2) | Gửi `clusterHints` (hash số điện thoại đã xác minh lấy từ ACC, hash thiết bị) trong API-FAE-020; gọi API-FAE-028 trước khi cấp quyền với số quyền đang hiệu lực của khách trong sự kiện; báo tín hiệu `SESSION_REPLACED`, `BOT_FLAG`, `REQUEST_CADENCE` qua API-FAE-032; hỗ trợ mở phòng chờ trước giờ mở bán (pre-queue) |
| MOD-01 ACC (đặc tả v2) | Dịch vụ OTP dùng lại cho xác minh bổ sung của FAE; danh sách hạng hội viên |
| MOD-02 EVT (đặc tả v2) | Phát `catalog.sales_phase.opened/closed` (đã có trong danh sách event chuẩn) |
| MOD-14 OPS (đặc tả v2) | Template thông báo cho `access.risk.flagged`, `access.restriction.applied/lifted`, `access.appeal.resolved`, `access.rules.published`; job hết hạn hạn chế, decay điểm, cảnh báo SLA khiếu nại |
| MOD-09 TKT (đặc tả v2) | Cho phép liên kết yêu cầu hỗ trợ với khiếu nại FAE (`supportCaseId`) và tiêu thụ `access.appeal.resolved` |

## 5. Luồng end-to-end liên quan (đặc tả v2 §VI)

| WF | Vai trò của FAE |
|---|---|
| WF07 (WF-GEN-007) Tham gia phòng chờ — [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md) | Thứ tự (FIFO/Time Window/pre-queue/Lottery/Priority), vị trí trùng, phiên đồng thời, hạn chế `QUEUE_BLOCKED` |
| WF26 (WF-GEN-026) Phát hiện hành vi bất thường — [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) | Bộ phát hiện luật, chấm điểm rủi ro, xác minh/hạn chế, khiếu nại; MOD-11 cung cấp tín hiệu ML |

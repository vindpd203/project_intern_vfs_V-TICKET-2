# WF-GEN-007 — Tham gia phòng chờ (spec WF07)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M05 5.1–5.4, M16 16.1–16.3](../04-requirements/product-specification-v2.md) (WF07) · ánh xạ: [spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md) · trạng thái `queue_entries`: [domain-model.md §3.10](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-05 workflows](../06-modules/05-virtual-waiting-room/workflows.md), [MOD-16 workflows](../06-modules/16-fair-access-engine/workflows.md). Thuật toán: [queue-management.md](../11-algorithms/queue-management.md), [fairness.md](../11-algorithms/fairness.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. "200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời" là **mục tiêu nghiên cứu**, chưa đạt được, chưa đo.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-007 = spec **WF07** |
| Module | MOD-05 WRM (hàng đợi, tiếp nhận, admission token) · MOD-16 FAE (thứ tự công bằng, bốc thăm, hạn ngạch, chống lạm dụng) · hỗ trợ: MOD-01 ACC (đăng nhập khi nhận quyền), MOD-02 EVT (trạng thái bán), MOD-04 BKG (tín hiệu năng lực, xác minh token khi giữ ghế), MOD-11 AIM (cảnh báo bất thường), MOD-14 OPS (thông báo) |
| Phase | Phase 2 — MOD-05 với thứ tự FIFO và tốc độ tiếp nhận cấu hình. Phase 4 — MOD-16 (bốc thăm, khung thời gian ngẫu nhiên, ưu tiên thành viên, hạn ngạch, giới hạn mua, chấm điểm rủi ro, khiếu nại). Weighted Lottery và Hybrid Queue bật ở Phase 5 (D4) |
| Actor | ROLE-01 Guest (được xếp hàng khi `queue.require_login_to_join = false`, phải đăng nhập để nhận quyền — BR-WRM-022); ROLE-02 Customer; ROLE-03 Organizer (cấu hình phòng, tốc độ trong khoảng cho phép); ROLE-07 Operator (giám sát, điều chỉnh tốc độ, tạm dừng/tiếp tục, loại entry bất thường, tạm dừng khẩn cấp policy FAE); ROLE-09 Admin (chính sách hàng đợi nền tảng); hệ thống: Admission Worker |
| Trigger | Người dùng bấm "Mua vé" ở suất diễn có `queue_rooms` trạng thái mở (phòng mở trước giờ bán `queue.pre_open_minutes` = 30 phút — BR-WRM-011) |
| Input | `performanceId`, `clientSessionId`, `visitor_id` (Guest) hoặc JWT (Customer), tín hiệu thiết bị cho chống lạm dụng |
| Preconditions | Suất diễn `SCHEDULED` (trước giờ mở) hoặc `ON_SALE`; `queue_rooms` cho phép join (BR-WRM-001); với đợt có `access_policies` (Phase 4): policy đã kích hoạt và khóa (SOD-07) |
| Output / Postconditions | `queue_entries` `ADMITTED` + `admission_tokens` ký số (TTL 600 giây, gắn user + performance); sau khi giữ ghế thành công entry `USED`. Hoặc kết thúc có kiểm soát: `EXPIRED`, `ABANDONED`, `REJECTED` |
| Portal | Customer Portal: SCR-WRM-001 (phòng chờ), SCR-WRM-002 (đến lượt), SCR-FAE-003/SCR-FAE-004 (bốc thăm), SCR-FAE-016 (`/me/access-status`: xác minh bổ sung, hạn chế), SCR-FAE-015 (`/me/appeals`), SCR-FAE-018 (quy tắc công bằng công khai) · Organizer Portal: SCR-WRM-003, SCR-WRM-007 (dashboard hàng đợi) · Operations Center: SCR-WRM-004, SCR-WRM-005, SCR-FAE-006, SCR-FAE-012/013 (rủi ro `/ops/fairness/risk`), SCR-FAE-014 (khiếu nại) |

## 2. Các bước chính

1. **Vào hàng.** API-WRM-001. MOD-05 kiểm tra rate limit (BR-WRM-012), một entry hiệu lực cho mỗi `user_id`/`visitor_id` trong phòng (BR-WRM-002 — join lặp trả entry cũ). INSERT `queue_entries` (`WAITING`, `queue_number` từ sequence của phòng — BR-WRM-003), outbox `queue.entry.joined`.
2. **Xếp thứ tự công bằng (Phase 4).** MOD-05 gọi `FairAccessService.getOrderingKey` (API-FAE-020) → lớp + khóa thứ tự theo policy của đợt: FIFO; khung thời gian (người vào trước giờ mở được xáo trộn bằng HMAC có seed — "hàng đợi ngẫu nhiên trước giờ mở bán"); ưu tiên thành viên (cờ xác minh từ MOD-01); hybrid tối đa 3 giai đoạn (Phase 5, D4). Khóa thứ tự bất biến (BR-WRM-026); hàng đợi ngẫu nhiên trước giờ mở bán theo BR-WRM-027, BR-FAE-038 (FEAT-WRM-016, [WF-WRM-013](../06-modules/05-virtual-waiting-room/workflows.md), WF-FAE-010). Phòng theo đợt mở bán có kiểm tư cách bắt buộc đăng nhập khi join (BR-WRM-028, BR-WRM-029, FEAT-WRM-017). FAE quá 50 ms → MOD-05 dùng FIFO, gắn `fallback = true`, cảnh báo Operator (BR-FAE-001).
3. **Chống lạm dụng (Phase 4, [WF-FAE-008](../06-modules/16-fair-access-engine/workflows.md)).** MOD-05/MOD-04 gửi tín hiệu qua `reportRiskSignal` (API-FAE-032) → `risk_signals` có bằng chứng, bộ luật có phiên bản (FEAT-FAE-015, BR-FAE-029): nhiều phiên/tab chiếm lượt (một vị trí mỗi cụm danh tính mỗi đợt — BR-FAE-035, FEAT-FAE-019; giới hạn phiên mua đồng thời qua `checkSessionAdmission` API-FAE-028 — BR-FAE-026), giữ–thả ghế liên tục, tạo nhiều đơn không thanh toán, cảnh báo `ml.anomaly.detected` từ MOD-11. FAE chấm điểm tất định `risk_assessments` (FEAT-FAE-016, BR-FAE-030); mức ≥ `MEDIUM` → `access.risk.flagged`; hành động tự động bị giới hạn theo mức (BR-FAE-031): yêu cầu xác minh bổ sung (API-FAE-038) hoặc hạn chế tạm thời có thời hạn, phạm vi (`access_restrictions`, `access.restriction.applied` — FEAT-FAE-017, BR-FAE-032) → entry `REJECTED` kèm lý do và đường khiếu nại (API-FAE-039, FEAT-FAE-018, [WF-FAE-009](../06-modules/16-fair-access-engine/workflows.md)). MOD-11 chỉ tạo cảnh báo, không tự khóa tài khoản (BR-AIM-019).
4. **Chờ và cập nhật vị trí.** WS `queue.position_updated` (≤ 1 message/5 giây/client) với vị trí, số người phía trước, ETA dạng khoảng (BR-WRM-018). Client gửi heartbeat (API-WRM-004); tải lại trang/kết nối lại giữ nguyên `queue_number` (WF-WRM-003).
5. **Tiếp nhận (mỗi tick 1 giây).** Một Admission Worker giữ advisory lock của phòng. Chỉ chạy khi phòng mở và suất `ON_SALE` (BR-WRM-008). `quota = min(token bucket, max_concurrent_admitted − active_admitted)` (BR-WRM-007); tốc độ tự giảm khi MOD-04 báo số hold hoạt động/độ trễ giữ ghế cao (`overload_factor` — FEAT-WRM-015, BR-WRM-025, [WF-WRM-011](../06-modules/05-virtual-waiting-room/workflows.md)). Phase 4: `planAdmissionBatch` (API-FAE-022) chia quota theo lớp, chống đói lớp thấp (BR-FAE-010). Entry đến lượt mà quá grace heartbeat (120 giây — BR-WRM-009) → `SKIPPED` (còn lượt quay lại, BR-WRM-024) hoặc `ABANDONED`, không trừ quota; Notification Center báo đến lượt/bỏ lượt (FEAT-WRM-013, BR-WRM-023). Entry được chọn → `ADMITTED`, INSERT `admission_tokens` (`expires_at = admitted_at + 600s` — BR-WRM-005), outbox `queue.entry.admitted`, WS `queue.admitted`. Toàn bộ tick là một transaction.
6. **Nhận quyền.** SCR-WRM-002 → API-WRM-005 (claim). Guest phải đăng nhập ([WF-GEN-001](wf01-account-registration.md)); entry Guest được gộp với entry của tài khoản, giữ entry có số nhỏ hơn (WF-WRM-004). Trả admission token JWS (`sub`, `pid`, `jti`, `exp`).
7. **Kiểm tra quyền mua (Phase 4).** Trong đợt có điều kiện (người trúng bốc thăm, thành viên, mã mời), `checkEligibility` (API-FAE-021) trả `eligible` hoặc lý do (`NOT_WINNER`, `CLAIM_EXPIRED`…).
8. **Vào chọn ghế.** Client chuyển tới [WF-GEN-008](wf08-manual-seat-selection.md) hoặc [WF-GEN-009](wf09-seat-recommendation.md). Khi tạo hold, MOD-04 xác minh token qua API-WRM-014; `booking.hold.created` → MOD-05 chuyển entry `ADMITTED → USED`. Giữ ghế thất bại vì ghế bị người khác giữ **không** làm mất token; khách chọn ghế khác tới hết TTL.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant UI as Customer Portal phòng chờ
    participant WRM as MOD-05 WRM
    participant FAE as MOD-16 FAE
    participant W as Admission Worker
    participant BKG as MOD-04 BKG
    C->>UI: Bấm Mua vé
    UI->>WRM: API-WRM-001 join
    WRM->>FAE: getOrderingKey
    alt FAE trả lời trong 50 ms
        FAE-->>WRM: Lớp và khóa thứ tự
    else Timeout
        WRM->>WRM: Fallback FIFO, cảnh báo Operator
    end
    WRM->>WRM: INSERT entry WAITING, outbox queue.entry.joined
    WRM-->>UI: entryId, queueNumber, vị trí, ETA
    loop Mỗi tick 1 giây
        W->>BKG: Đọc tín hiệu năng lực
        BKG-->>W: Số hold hoạt động, ghế còn
        W->>FAE: planAdmissionBatch
        FAE-->>W: Số lượt theo lớp
        W->>WRM: TX entry ADMITTED, admission token, outbox
        WRM-->>UI: WS queue.position_updated
    end
    WRM-->>UI: WS queue.admitted
    UI->>WRM: API-WRM-005 claim, yêu cầu đăng nhập
    WRM-->>UI: Admission token TTL 600 giây
    UI->>BKG: Giữ ghế kèm X-Admission-Token
    BKG->>WRM: API-WRM-014 verify
    WRM-->>BKG: Hợp lệ
    BKG-->>UI: Hold ACTIVE
    BKG--)WRM: booking.hold.created
    WRM->>WRM: Entry USED
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Bấm Mua vé"] --> B{"Suất có phòng chờ mở?"}
    B -- "Không" --> Z["Vào chọn ghế trực tiếp"]
    B -- "Có" --> C{"Đã có entry hiệu lực?"}
    C -- "Có" --> D["Trả entry cũ, giữ vị trí"]
    C -- "Không" --> E{"Rủi ro cao, Phase 4?"}
    E -- "Có" --> E1["Yêu cầu xác minh hoặc REJECTED kèm khiếu nại"]
    E -- "Không" --> F["WAITING, khóa thứ tự theo policy"]
    D --> G
    F --> G{"Suất ON_SALE và phòng mở?"}
    G -- "SALES_PAUSED" --> G1["Dừng tiếp nhận, giữ vị trí"]
    G1 --> G
    G -- "Hết vé" --> G2["Dừng tiếp nhận, báo người chờ"]
    G2 --> G3{"Có ghế quay lại?"}
    G3 -- "Có" --> G
    G3 -- "Không, đóng bán" --> X["Phòng đóng, entry kết thúc"]
    G -- "Có" --> H{"Đến lượt và còn heartbeat?"}
    H -- "Mất heartbeat quá grace" --> H2{"Còn lượt quay lại?"}
    H2 -- "Có" --> H3["SKIPPED, quay lại trong 300 giây"]
    H3 --> G
    H2 -- "Không" --> H1["ABANDONED"]
    H -- "Có" --> I["ADMITTED, token 600 giây"]
    I --> J{"Đủ điều kiện mua trong đợt?"}
    J -- "Không" --> J1["Thông báo lý do, không cấp quyền giữ ghế"]
    J -- "Có" --> K{"Giữ ghế trước khi token hết hạn?"}
    K -- "Có" --> L["USED"]
    K -- "Không" --> M["EXPIRED, xếp hàng lại"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Được tiếp nhận và giữ ghế trong TTL token | Bước 1–8 | Entry `USED`, hold `ACTIVE` |
| Alternative — không phòng chờ | Suất không cấu hình `queue_rooms` | MOD-04 không yêu cầu token (BR-BKG-005) | Vào chọn ghế ngay |
| Alternative — bốc thăm trước giờ bán | Đợt dùng lottery (Phase 4) | WF-FAE-002: đăng ký → đóng → bốc thăm commit-reveal có seed → công bố (`access.draw.completed`); người trúng nhận lớp ưu tiên/quyền mua có hạn, hết hạn thì đôn danh sách chờ (BR-FAE-013) | Kết quả tái lập được, không ai sửa được (BR-FAE-005) |
| Alternative — hạn ngạch | Đợt chia quota theo nhóm khách | Khi giữ ghế, MOD-04 gọi `reserveQuota` trong cùng transaction (WF-FAE-004) | Hết quota → `FAE_QUOTA_EXCEEDED` |
| Alternative — nhiều tab/thiết bị | Cùng tài khoản mở thêm phiên | Phiên mới thay phiên cũ, không tạo entry thứ hai (BR-WRM-010) | Một vị trí duy nhất |
| Failure — rủi ro cao | Điểm rủi ro ≥ `MEDIUM` (BR-FAE-030) | `access.risk.flagged` → xác minh bổ sung/hạn chế tạm thời (BR-FAE-031, BR-FAE-032) → entry `REJECTED`; Operator xem xét tại SCR-FAE-013 (API-FAE-035, gỡ hạn chế API-FAE-036) | Khách khiếu nại (API-FAE-039, SCR-FAE-015): một khiếu nại mở, có SLA, người xét khác người ra quyết định (BR-FAE-033, BR-FAE-034) |
| Failure — Operator loại entry | Entry bất thường trên SCR-WRM-005 | API-WRM-013 với lý do, audit (BR-WRM-015) | `REJECTED` |
| Failure — chưa đủ điều kiện | Không trúng/không phải thành viên/sai mã | `checkEligibility` trả lý do | Không giữ được ghế trong đợt |
| Cancellation | Khách bấm "Rời hàng đợi" | WF-WRM-009: `ABANDONED`, thu hồi token nếu đã `ADMITTED` | Năng lực trả về bộ điều tiết |
| Cancellation — tạm dừng bán | `catalog.performance.sales_paused` hoặc Operator tạm dừng khẩn cấp | Ngừng tiếp nhận, không hủy entry; audit lý do (SOD-07) | Tiếp tục khi mở lại |
| Expiry — token | `ADMITTED` chưa claim tới `expires_at`, hoặc claim mà không giữ ghế trong 600 giây | Chưa claim và còn lượt quay lại → `SKIPPED` (BR-WRM-024); ngược lại job 10 giây: `ADMITTED → EXPIRED`, `queue.entry.expired`; verifier tự kiểm `exp` | Phải xếp hàng lại |
| Expiry — mất kết nối | Không heartbeat quá 120 giây khi đến lượt | `SKIPPED` nếu `recall_count < queue.max_recalls`; quay lại trong `queue.skip_recall_window_seconds` (300) qua API-WRM-016 → `WAITING` giữ `queue_number` ([WF-WRM-010](../06-modules/05-virtual-waiting-room/workflows.md)); quá hạn → `ABANDONED` | Không mất hẳn suất vì rớt mạng |
| Expiry — chờ tối đa | Phòng có `max_wait_minutes`, thời gian chờ (trừ thời gian dừng tiếp nhận) vượt ngưỡng | Cảnh báo trước một lần; `WAITING → EXPIRED` (`MAX_WAIT_EXCEEDED`) — FEAT-WRM-018, BR-WRM-030, [WF-WRM-014](../06-modules/05-virtual-waiting-room/workflows.md) | Khách được báo trước, không chờ vô hạn |
| Recovery — hết vé, ghế quay lại | Hold hết hạn trả ghế | WF-WRM-007: bỏ cờ `SOLD_OUT`, tiếp nhận tiếp | Người chờ tiếp tục được vào |
| Recovery — worker sự cố | Admission Worker chết | WF-WRM-008: advisory lock tự nhả, worker khác nhận, token bucket khởi động từ 0 | Không cấp trùng, không bùng nổ tiếp nhận |
| Recovery — FAE lỗi | Timeout/lỗi | Fallback FIFO, cảnh báo | Hàng đợi vẫn chạy |
| Recovery — MOD-05 lỗi | Dịch vụ phòng chờ không phản hồi | **Đóng cổng** (không cấp lượt) thay vì mở toang; vị trí lưu PostgreSQL | Không quá tải MOD-04 |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `queue_entries` (WRM) | INSERT `WAITING` |
| 3 | `access_policies`, `risk_rule_sets` (FAE) | Chỉ đọc |
| 3 | `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals` (FAE) | INSERT tín hiệu, đánh giá; INSERT/UPDATE hạn chế và khiếu nại |
| 4 | `queue_entries` (WRM) | UPDATE `last_seen_at`, `client_session_id` (gộp ghi ≤ 1 lần/30 giây) |
| 5 | `queue_entries`, `admission_tokens`, `queue_rooms` (WRM) | UPDATE `WAITING → ADMITTED`/`SKIPPED`/`ABANDONED`; INSERT token; UPDATE `head_queue_number`, `overload_factor` |
| 5 | `queue_room_metrics` (WRM) | INSERT chỉ số tổng hợp cho dashboard (BR-WRM-034) |
| 6 | `queue_entries` (WRM) | UPDATE gắn `user_id`; entry trùng → `REJECTED` |
| Lottery | `lottery_draws`, `draw_entries` (FAE) | INSERT đăng ký; UPDATE kết quả bốc thăm |
| Quota | `quota_buckets` (FAE) | UPDATE `used` có điều kiện, cùng transaction với `seat_holds` của MOD-04 |
| 8 | `queue_entries` (WRM) | UPDATE `ADMITTED → USED` |
| Expiry | `queue_entries` (WRM) | UPDATE `ADMITTED → EXPIRED`/`SKIPPED`; `WAITING → EXPIRED` (chờ tối đa); `SKIPPED → WAITING`/`ABANDONED` |
| Mọi bước | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT (audit cho pause/resume/rate/reject/config) |

MOD-05 **không** ghi `performance_seats` hay `seat_holds` (BR-WRM-014): admission token không giữ ghế.

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `queue.entry.joined` | MOD-05 WRM | MOD-16 FAE (thống kê công bằng), MOD-11 AIM (dự báo bỏ hàng đợi) | Bước 1 |
| `queue.entry.admitted` | MOD-05 WRM | MOD-14 OPS (thông báo đến lượt) | Bước 5 |
| `queue.entry.expired` | MOD-05 WRM | MOD-16 FAE, MOD-14 OPS | Token hết hạn |
| `access.draw.completed` | MOD-16 FAE | MOD-05 WRM (lớp ưu tiên), MOD-15 GSO (batch từ kết quả bốc thăm), MOD-14 OPS | Công bố bốc thăm |
| `access.risk.flagged`, `access.restriction.applied` | MOD-16 FAE | MOD-05 WRM, MOD-04 BKG (chặn hold), MOD-14 OPS | Bước 3 |
| `ml.anomaly.detected` | MOD-11 AIM | MOD-16 FAE (chấm điểm rủi ro) | Bước 3 |
| `catalog.performance.sales_opened` / `sales_paused` / `sales_closed` | MOD-02 EVT | MOD-05 WRM (mở/dừng/đóng tiếp nhận) | Vòng đời phòng (WF-WRM-006) |
| `booking.hold.created` | MOD-04 BKG | MOD-05 WRM (entry `USED`) | Bước 8 |

WebSocket (không phải domain event): `queue.position_updated`, `queue.admitted` — [websocket-events.md](../10-api/websocket-events.md).

## 8. Xử lý lỗi và bù trừ

- Tick tiếp nhận là **một transaction/tick/phòng**: rollback thì tick sau làm lại, chỉ chọn entry `WAITING` nên không cấp hai token cho một entry.
- Mọi chuyển trạng thái entry dùng UPDATE có điều kiện trạng thái nguồn; consumer `booking.hold.created` idempotent.
- Hạn ngạch: reserve/release cùng transaction với hold; job đối soát 5 phút so `quota_buckets.used` với tổng `quota_quantity` của hold hiệu lực, lệch → cảnh báo và sửa có audit (WF-FAE-004).
- Không có giao dịch tiền; không cần bù trừ tài chính. Thiết kế chạy được chỉ với PostgreSQL (BR-WRM-021); Redis cho vị trí/đếm là phương án chờ PoC-01 ([ADR-008](../18-decisions/ADR-008-redis-usage.md)).

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-001, INV-013 | Token không giữ ghế; mọi thao tác vận hành phòng chờ có audit |
| SoD | SOD-07 | Không đổi policy phân phối khi đợt đang diễn ra, trừ Operator tạm dừng khẩn cấp có audit; không ai sửa kết quả hàng đợi/bốc thăm đã công bố |
| Business rule | BR-WRM-001 … BR-WRM-012, BR-WRM-018, BR-WRM-020, BR-WRM-022 | Join, một entry/người, sequence, không chèn hàng, TTL token, nội dung token, quota tick, điều kiện tiếp nhận, grace heartbeat, phiên trùng, giờ mở phòng, rate limit, ETA, khoảng tốc độ, đăng nhập khi claim |
| Business rule | BR-WRM-023 … BR-WRM-030, BR-WRM-034 | Thông báo đến lượt/bỏ lượt; `SKIPPED` và quay lại; bảo vệ quá tải; khóa thứ tự bất biến; ngẫu nhiên trước giờ mở; một phòng mỗi đợt; phòng có kiểm tư cách; chờ tối đa; chỉ số dashboard |
| Business rule | BR-FAE-001, BR-FAE-003, BR-FAE-004, BR-FAE-005, BR-FAE-010, BR-FAE-013, BR-FAE-019 | FAE quyết định thứ tự, WRM thực thi; policy khóa; commit-reveal; kết quả bất biến; chống đói lớp; hạn nhận quyền; tạm dừng khẩn cấp |
| Business rule | BR-FAE-026, BR-FAE-029 … BR-FAE-035, BR-FAE-038 | Phiên mua đồng thời; phát hiện có bằng chứng; điểm rủi ro tất định; hành động theo mức; hạn chế có thời hạn; khiếu nại và SoD người xét; một vị trí mỗi cụm danh tính; pre-queue |
| Business rule | BR-BKG-005, BR-AIM-019, BR-AIM-026 | Hold cần token khi có phòng chờ; cảnh báo bất thường không tự khóa; dự báo bỏ hàng không dùng để xếp lại thứ tự |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-WRM-001 … WF-WRM-014; WF-FAE-002 (lottery commit-reveal), WF-FAE-003 (thứ tự admission FAE ↔ WRM), WF-FAE-004 (quota), WF-FAE-005 (tạm dừng khẩn cấp), WF-FAE-007 (giới hạn, quyền mua, hạn chế khi vào hàng/giữ ghế), WF-FAE-008 (lạm dụng → chấm điểm → xác minh/hạn chế), WF-FAE-009 (khiếu nại), WF-FAE-010 (công bố quy tắc, pre-queue) |
| Feature | FEAT-WRM-001 … FEAT-WRM-018; FEAT-FAE-001 FIFO, FEAT-FAE-002 Lottery, FEAT-FAE-003 Weighted Lottery (Phase 5, D4), FEAT-FAE-004 Time Window, FEAT-FAE-005 Priority Queue, FEAT-FAE-006 Quota Allocation, FEAT-FAE-007 Hybrid Queue (Phase 5, D4), FEAT-FAE-013, FEAT-FAE-014, FEAT-FAE-015 Phát hiện lạm dụng, FEAT-FAE-016 Chấm điểm rủi ro, FEAT-FAE-017 Xác minh bổ sung và tạm hạn chế, FEAT-FAE-018 Khiếu nại và xem xét lại, FEAT-FAE-019 Chống chiếm nhiều vị trí |
| API | API-WRM-001 … API-WRM-006, API-WRM-010 … API-WRM-014, API-WRM-016, API-WRM-017; API-FAE-006, API-FAE-007, API-FAE-009, API-FAE-020 … API-FAE-023, API-FAE-028, API-FAE-032 … API-FAE-042, API-FAE-047 |
| Screen | SCR-WRM-001 … SCR-WRM-005, SCR-WRM-007; SCR-FAE-003, SCR-FAE-004, SCR-FAE-006, SCR-FAE-012 … SCR-FAE-016, SCR-FAE-018 |

## 11. Ghi chú và quyết định mở

- Guest được xếp hàng và chỉ phải đăng nhập khi claim (BR-WRM-022); phòng có điều kiện tư cách bắt buộc đăng nhập ngay khi join (BR-WRM-029).
- Ngưỡng các mức rủi ro (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`) nằm trong `risk_rule_sets` có phiên bản do Admin cấu hình (SCR-FAE-017); giá trị cụ thể chưa chốt.
- **Còn mở (D17):** OD-WRM-8 — có chuyển vị trí hàng đợi giữa các đợt mở bán hay không (hiện: đợt sau có phòng riêng, khách phải join lại); OD-WRM-9 — trần số lần quay lại hàng (`queue.max_recalls`, mặc định 1).

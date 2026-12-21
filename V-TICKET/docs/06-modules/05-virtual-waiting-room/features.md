# Danh sách chức năng — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Mỗi `FEAT-WRM-NNN` có requirement tương ứng `FR-WRM-NNN` cùng số (tổng hợp tại [functional-requirements.md](../../04-requirements/functional-requirements.md)).
Mọi chức năng: **Implementation Status = ⬜ Not Started (Planned)**.

Phase của module: **Phase 2 — Hoàn thiện hệ thống bán vé** ([docs/README.md §4](../../README.md), [spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)). Nhãn `MVP / P1 / P2` của bản trước được thay bằng Phase; chức năng chỉ chạy được khi MOD-16 FAE (Phase 4) có mặt được ghi rõ.

| FEAT | Tên | Phase | Actor chính |
|---|---|---|---|
| FEAT-WRM-001 | Tham gia hàng đợi | Phase 2 | Guest, Customer |
| FEAT-WRM-002 | Cấp số thứ tự và mã hàng đợi | Phase 2 | System |
| FEAT-WRM-003 | Hiển thị vị trí | Phase 2 | Guest, Customer |
| FEAT-WRM-004 | Ước tính thời gian chờ | Phase 2 | System |
| FEAT-WRM-005 | Cấp và thu hồi quyền truy cập | Phase 2 | System, Customer |
| FEAT-WRM-006 | Giới hạn lưu lượng | Phase 2 | System |
| FEAT-WRM-007 | Xử lý mất kết nối và tải lại trang | Phase 2 | Guest, Customer, System |
| FEAT-WRM-008 | Phát hiện phiên trùng | Phase 2 | System, Operator |
| FEAT-WRM-009 | Điều chỉnh tốc độ và tham số vận hành | Phase 2 | Operator, Organizer |
| FEAT-WRM-010 | Dashboard hàng đợi | Phase 2 | Operator, Organizer, Analyst |
| FEAT-WRM-011 | Cấu hình và vòng đời phòng chờ | Phase 2 | Organizer, Operator |
| FEAT-WRM-012 | Xác minh admission token | Phase 2 | System (MOD-04) |
| FEAT-WRM-013 | Thông báo đến lượt | Phase 2 | System, Customer, Guest |
| FEAT-WRM-014 | Xử lý bỏ lượt | Phase 2 | System, Customer, Guest |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | Phase 2 | System, Operator |
| FEAT-WRM-016 | Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán | Phase 2 (khung) · thực thi khi MOD-16 sẵn sàng (Phase 4) | Organizer, System |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | Phase 2 · hàng đợi thành viên khi MOD-16 sẵn sàng (Phase 4) | Organizer, Customer, System |
| FEAT-WRM-018 | Thời gian chờ tối đa | Phase 2 | Organizer, Operator, System |

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M05 (5.1–5.4). Mỗi bullet xuất hiện đúng một lần. Mức độ: `Đã có` (FEAT bản trước đáp ứng), `Mở rộng` (FEAT bản trước được bổ sung), `Mới` (FEAT mới).

| Mục | Bullet đặc tả | FEAT | Mức độ |
|---|---|---|---|
| 5.1 | Tham gia hàng đợi | FEAT-WRM-001 | Đã có |
| 5.1 | Cấp mã hàng đợi | FEAT-WRM-002 | Mở rộng — thêm `queue_code` hiển thị cho khách, dùng tra cứu hỗ trợ |
| 5.1 | Hiển thị vị trí hiện tại | FEAT-WRM-003 | Đã có |
| 5.1 | Hiển thị số người phía trước | FEAT-WRM-003 | Đã có — `aheadCount` dạng khoảng |
| 5.1 | Ước tính thời gian chờ | FEAT-WRM-004 | Đã có |
| 5.1 | Cập nhật vị trí thời gian thực | FEAT-WRM-003 | Đã có — WS `queue.position_updated`, polling dự phòng |
| 5.1 | Thông báo khi đến lượt | FEAT-WRM-013 | Mới — gửi qua Notification Center MOD-14 và WS |
| 5.1 | Giữ vị trí khi tải lại trang | FEAT-WRM-007 | Mở rộng — join lại cùng danh tính trả entry cũ, xoay `entryAccessToken` của guest |
| 5.1 | Khôi phục khi mất kết nối | FEAT-WRM-007 | Đã có |
| 5.1 | Rời hàng đợi | FEAT-WRM-001 | Đã có — luồng A3, API-WRM-003 |
| 5.1 | Xử lý trường hợp bỏ lượt | FEAT-WRM-014 | Mới — trạng thái `SKIPPED`, quay lại hàng một lần |
| 5.2 | Giới hạn người truy cập trang đặt vé | FEAT-WRM-006 | Đã có — rate limit + `max_concurrent_admitted` |
| 5.2 | Cấp quyền truy cập có thời hạn | FEAT-WRM-005 | Đã có |
| 5.2 | Kiểm tra quyền trước khi đặt vé | FEAT-WRM-012 | Đã có |
| 5.2 | Điều chỉnh tốc độ cho người vào | FEAT-WRM-009 | Đã có |
| 5.2 | Tự động giảm lưu lượng khi quá tải | FEAT-WRM-015 | Mới |
| 5.2 | Tạm dừng cấp lượt | FEAT-WRM-011 | Đã có — hành động `pause` (quota 0, vẫn nhận join) |
| 5.2 | Tiếp tục cấp lượt | FEAT-WRM-011 | Đã có — hành động `resume` |
| 5.2 | Thu hồi quyền hết hạn | FEAT-WRM-005 | Mở rộng — expiry job + thu hồi sớm khi đơn đã thanh toán để trả suất đồng thời |
| 5.3 | FIFO – đến trước phục vụ trước | FEAT-WRM-002 | Đã có — khóa thứ tự mặc định |
| 5.3 | Hàng đợi ưu tiên | FEAT-WRM-016 | Mới — WRM thực thi, lớp ưu tiên do MOD-16 FAE tính |
| 5.3 | Hàng đợi theo đợt mở bán | FEAT-WRM-017 | Mới |
| 5.3 | Hàng đợi cho thành viên | FEAT-WRM-017 | Mới — tư cách thành viên do MOD-16 ("Quản lý quyền mua vé thành viên") |
| 5.3 | Hàng đợi ngẫu nhiên trước giờ mở bán | FEAT-WRM-016 | Mới — khóa ngẫu nhiên do MOD-16 (Time Window / Lottery) |
| 5.3 | Cấu hình thời gian chờ tối đa | FEAT-WRM-018 | Mới |
| 5.3 | Cấu hình số người được vào mỗi phút | FEAT-WRM-009 | Đã có — `admission_rate_per_minute` qua token bucket |
| 5.4 | Tổng số người đang chờ | FEAT-WRM-010 | Đã có |
| 5.4 | Số người đã được vào | FEAT-WRM-010 | Mở rộng — thêm lũy kế `admittedTotal` bên cạnh phiên đang mở |
| 5.4 | Tốc độ xử lý | FEAT-WRM-010 | Đã có — `admittedPerMinute` |
| 5.4 | Thời gian chờ trung bình | FEAT-WRM-010 | Mở rộng — `avgWaitMinutes` đo thực tế (bản trước chỉ có ETA p50) |
| 5.4 | Tỷ lệ bỏ hàng đợi | FEAT-WRM-010 | Đã có — `abandonRatio` |
| 5.4 | Số phiên bất thường | FEAT-WRM-010 | Mở rộng — `abnormalSessions` gộp cờ rủi ro và phiên bị thay thế nhiều lần |
| 5.4 | Biểu đồ lưu lượng truy cập | FEAT-WRM-010 | Mở rộng — chuỗi join/poll/WS/429 theo 10 giây (bảng `queue_room_metrics`) |
| 5.4 | Điều chỉnh tham số vận hành | FEAT-WRM-009 | Mở rộng — đổi trực tiếp các tham số vận hành khi phòng đang chạy |

Tổng: 34 bullet — Đã có 18 · Mở rộng 8 · Mới 8 · Thuộc module khác 0.

Liên quan mục dùng chung (spec v2 §V) và luồng §VI:

| Mục | Bullet | Xử lý trong MOD-05 |
|---|---|---|
| V.1 Notification Center | Thông báo đến lượt | FEAT-WRM-013 cung cấp template + domain event; gửi do Notification Center MOD-14 |
| V.3 Dashboard & Reporting | Dashboard hàng đợi | FEAT-WRM-010 (dashboard nghiệp vụ thuộc module, [spec-v2-mapping.md §4](../../04-requirements/spec-v2-mapping.md)); báo cáo định kỳ/xuất file qua khung báo cáo MOD-11 |
| VI WF07 | Tham gia phòng chờ (M05, M16) | [WF07 (WF-GEN-007)](../../07-workflows/wf07-waiting-room.md); chi tiết nội bộ ở [workflows.md](workflows.md) |

---

## FEAT-WRM-001 — Tham gia hàng đợi

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tham gia hàng đợi (Join Queue) |
| Mô tả | Guest/Customer vào phòng chờ của một suất diễn có bật waiting room, tạo một `queue_entries` trạng thái `WAITING`. Cũng bao gồm thao tác **rời hàng đợi** chủ động. |
| Mục đích | Hấp thụ tải mở bán trước MOD-04 thay vì để toàn bộ người truy cập (mục tiêu 200.000 — chưa đạt) gọi API giữ ghế cùng lúc. |
| Actor | Guest (khi `queue.require_login_to_join=false`), Customer; System |
| Điều kiện trước | `queue_room` của performance ở `OPEN` hoặc `PAUSED`; request vượt qua rate limit (FEAT-WRM-006); nếu `require_login_to_join=true` thì đã đăng nhập |
| Điều kiện sau | Có đúng 1 entry `WAITING`/`ADMITTED` cho danh tính trong phòng; outbox `queue.entry.joined`; guest nhận `entryAccessToken` |
| Input | `performanceId`; `clientSessionId` (UUID client sinh mỗi tab); JWT (nếu có); cookie `vt_visitor` (ký HMAC); `Idempotency-Key` (tùy chọn) |
| Output | `entryId`, `queueNumber`, `positionEstimate`, `etaRange`, `roomStatus`, `entryAccessToken` (chỉ trả lần đầu cho guest), kênh WS |
| Business Rules | BR-WRM-001, BR-WRM-002, BR-WRM-003, BR-WRM-012, BR-WRM-019, BR-WRM-022 |
| Main Flow | 1. Client gọi API-WRM-001 → 2. Kiểm tra rate limit → 3. Xác định danh tính (`userId` hoặc `visitorId`) → 4. Kiểm tra room `OPEN/PAUSED` → 5. Không có entry chưa kết thúc → cấp `queue_number` (FEAT-WRM-002), insert `WAITING` → 6. Ghi outbox `queue.entry.joined` cùng transaction → 7. Trả 201 |
| Alternative Flow | A1. Đã có entry `WAITING/ADMITTED` → trả 200 entry cũ, cập nhật `client_session_id` (FEAT-WRM-008). A2. Room `PAUSED` → vẫn join, UI báo "đang tạm dừng tiếp nhận". A3. Rời hàng đợi: API-WRM-003 → entry `ABANDONED` (`end_reason=LEFT`) |
| Exception Flow | Room `DRAFT/SCHEDULED` → 409 `WRM_ROOM_NOT_OPEN` (kèm `opensAt`); `CLOSED` → 409 `WRM_ROOM_CLOSED`; cần đăng nhập → 401 `WRM_LOGIN_REQUIRED`; quá tải → 429 `WRM_RATE_LIMITED`; performance không bật phòng chờ → 404 `WRM_ROOM_NOT_FOUND` (client đi thẳng MOD-04) |
| Validation | `performanceId`, `clientSessionId` là UUID; chữ ký cookie `vt_visitor` hợp lệ; xem [validations.md](validations.md) |
| Permissions | PERM-WRM-001, PERM-WRM-003 |
| Màn hình liên quan | SCR-WRM-001 |
| API dự kiến | API-WRM-001, API-WRM-003, API-WRM-006 |
| Dependencies | MOD-02 EVT (performance), MOD-01 ACC (JWT), MOD-14 OPS (rate limit hạ tầng) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-001, AC-WRM-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-002 — Cấp số thứ tự

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Cấp số thứ tự và mã hàng đợi (Queue Number & Queue Code Assignment) |
| Mô tả | Gán `queue_number` duy nhất, tăng đơn điệu trong phòng tại thời điểm join; là khóa sắp xếp FIFO mặc định (`ordering_key` = `queue_number` đệm 0). **Mở rộng v2:** cấp thêm `queue_code` — mã 8 ký tự Crockford Base32 ngẫu nhiên, duy nhất trong phòng (ví dụ `7K3D-9QXA`), hiển thị cho khách để đọc cho bộ phận hỗ trợ; mã chỉ dùng tra cứu, không thay credential. |
| Mục đích | Thứ tự xác định, giải thích được, không thể chỉnh sửa. |
| Actor | System |
| Điều kiện trước | FEAT-WRM-001 chấp nhận request tạo entry mới |
| Điều kiện sau | `queue_number` ghi vào entry, không bao giờ đổi |
| Input | `roomId` |
| Output | `queueNumber` (bigint), `queueCode` (text) |
| Business Rules | BR-WRM-003, BR-WRM-004, BR-WRM-019, BR-WRM-021, BR-WRM-031 |
| Main Flow | 1. Lấy `nextval` của sequence riêng của room (PostgreSQL) → 2. Sinh `queue_code` ngẫu nhiên → 3. Insert entry với số, mã và `ordering_key` → 4. Commit |
| Alternative Flow | A1. (Sau PoC-01, nếu ADR-008 chấp nhận) dùng Redis `INCR` + ghi PostgreSQL bất đồng bộ. A2. Chế độ thứ tự ngoài FIFO (FEAT-WRM-016): `queue_number` vẫn ghi nhận thời điểm join, thứ tự tiếp nhận lấy từ `ordering_key` do MOD-16 cấp (API-FAE-020). A3. Trùng `queue_code` (xác suất rất thấp) → sinh lại trong cùng transaction |
| Exception Flow | Insert thất bại sau `nextval` → số bị bỏ (khoảng trống), không cấp lại; vi phạm unique → lỗi hệ thống, retry với số mới |
| Validation | `queue_number > 0`; `UNIQUE(room_id, queue_number)`; `UNIQUE(room_id, queue_code)` |
| Permissions | Không có quyền gán/sửa số — không role nào, kể cả ROLE-09/ROLE-10 |
| Màn hình liên quan | SCR-WRM-001, SCR-WRM-005 (tra theo mã) |
| API dự kiến | API-WRM-001 (trả về), API-WRM-012 (lọc `queueCode`) |
| Dependencies | PostgreSQL sequence; Redis (chờ [ADR-008](../../18-decisions/ADR-008-redis-usage.md)) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-003, AC-WRM-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-003 — Hiển thị vị trí

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hiển thị vị trí (Position Display) |
| Mô tả | Cho khách thấy số người đứng trước (ước tính), trạng thái phòng và thông báo hết vé; đẩy qua WebSocket, polling làm fallback. |
| Mục đích | Minh bạch, giảm F5/refresh gây tải. |
| Actor | Guest, Customer; System |
| Điều kiện trước | Entry `WAITING` thuộc người gọi (JWT owner hoặc `entryAccessToken`) |
| Điều kiện sau | Client hiển thị vị trí mới; vị trí hiển thị không tăng so với lần trước |
| Input | `entryId`, credential của entry |
| Output | `positionEstimate`, `aheadCount` dạng khoảng, `roomStatus`, `admissionHaltedReason` (`NOT_ON_SALE`, `SALES_PAUSED`, `SOLD_OUT`, `MANUAL`) |
| Business Rules | BR-WRM-017, BR-WRM-018 |
| Main Flow | 1. Admission tick cập nhật `head_queue_number` + tỉ lệ bỏ cuộc → 2. Publisher tính `positionEstimate` theo [algorithms.md §3](algorithms.md) → 3. Push `queue.position_updated` (tối đa 1 lần/5 giây/client) |
| Alternative Flow | A1. Không có WS → client gọi API-WRM-002 mỗi ≥ 5 giây (giá trị `pollAfterSeconds` do server trả). A2. Hết vé → push `queue.room_status_changed` với `SOLD_OUT`, khách có thể rời hoặc tiếp tục chờ ghế trả về |
| Exception Flow | Entry đã kết thúc → trả trạng thái cuối (`ADMITTED`, `EXPIRED`, `REJECTED`…) thay vì vị trí; credential sai → 404 `WRM_ENTRY_NOT_FOUND` (không lộ tồn tại) |
| Validation | Poll nhanh hơn `pollAfterSeconds` → 429 `WRM_RATE_LIMITED` |
| Permissions | PERM-WRM-002 |
| Màn hình liên quan | SCR-WRM-001 |
| API dự kiến | API-WRM-002; WS `queue.position_updated`, `queue.room_status_changed` |
| Dependencies | Hạ tầng WebSocket `/ws` (MOD-14) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-004 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-004 — Ước tính thời gian chờ

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Ước tính thời gian chờ (Wait-time Estimation) |
| Mô tả | Tính khoảng ETA từ vị trí ước tính, tốc độ tiếp nhận thực tế (EWMA) và tỉ lệ bỏ cuộc. |
| Mục đích | Giúp khách quyết định chờ hay rời; giảm khiếu nại. |
| Actor | System |
| Điều kiện trước | Room có ít nhất 1 tick tiếp nhận hoặc tốc độ cấu hình > 0 |
| Điều kiện sau | `etaRange` (phút) gắn trong payload vị trí |
| Input | `positionEstimate`, `admittedPerMinuteEwma`, `abandonRatio`, `admissionRate` cấu hình |
| Output | `etaRange {minMinutes, maxMinutes}` hoặc `null` + lý do khi tạm dừng/hết vé |
| Business Rules | BR-WRM-018 |
| Main Flow | 1. Mỗi 30 giây tính lại EWMA → 2. `eta = position × (1 − abandonRatio) / rate` → 3. Trả khoảng `[0,8·eta; 1,3·eta]` làm tròn phút |
| Alternative Flow | A1. Chưa mở bán → ETA tính từ `salesOpenAt` + ước tính theo tốc độ cấu hình, gắn nhãn "dự kiến". A2. Vị trí ≤ lượng tiếp nhận 1 phút → hiển thị "< 1 phút" |
| Exception Flow | `rate = 0` (PAUSED/SOLD_OUT) → `etaRange = null`, hiển thị "Tạm dừng tiếp nhận — chưa thể ước tính" |
| Validation | ETA ≥ 0; không hiển thị giá trị vượt 24 giờ (hiển thị "> 24 giờ") |
| Permissions | PERM-WRM-002 (đọc kèm vị trí) |
| Màn hình liên quan | SCR-WRM-001, SCR-WRM-004 (ETA p50 của phòng) |
| API dự kiến | API-WRM-002, API-WRM-011 |
| Dependencies | FEAT-WRM-005 (số liệu tick) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-005 — Cấp quyền truy cập

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Cấp và thu hồi quyền truy cập (Admission & Revocation) |
| Mô tả | Vòng tiếp nhận (admission tick, mặc định mỗi 1 giây/phòng) chọn các entry `WAITING` tiếp theo theo thứ tự, chuyển `ADMITTED`; khách **claim** để nhận admission token JWS có hạn `queue.admission_token_ttl_seconds` (600 giây) tính từ `admitted_at`. **Mở rộng v2 — thu hồi:** expiry job thu hồi quyền quá hạn (WF-WRM-005); khi chủ entry có đơn `PAID` cho suất diễn (`booking.order.paid`) token bị thu hồi sớm (`revoke_reason=ORDER_PAID`) để trả suất đồng thời cho người kế tiếp (BR-WRM-032). |
| Mục đích | Chỉ cho số phiên trong năng lực của MOD-04 vào trang chọn ghế. |
| Actor | System (tick); Customer (claim) |
| Điều kiện trước | Room `OPEN`, performance `ON_SALE`, không bị dừng vì hết vé; quota tick > 0 |
| Điều kiện sau | Entry `ADMITTED`, bản ghi `admission_tokens` (jti), outbox `queue.entry.admitted`; WS `queue.admitted` |
| Input | Tick: `roomId`, quota (FEAT-WRM-009). Claim: `entryId`, JWT |
| Output | `admissionToken` (JWS), `expiresAt`, `bookingUrl` |
| Business Rules | BR-WRM-005, BR-WRM-006, BR-WRM-007, BR-WRM-008, BR-WRM-009, BR-WRM-013, BR-WRM-014, BR-WRM-022, BR-WRM-032 |
| Main Flow | 1. Worker giữ advisory lock của room → 2. Tính quota → 3. `SELECT … WHERE status='WAITING' ORDER BY queue_number LIMIT quota FOR UPDATE SKIP LOCKED` → 4. Entry mất kết nối quá grace → `ABANDONED` (không tốn quota, lấy tiếp) → 5. Còn lại → `ADMITTED`, insert `admission_tokens` → 6. Cập nhật `head_queue_number`, outbox → 7. Khách gọi API-WRM-005, nhận token ký số |
| Alternative Flow | A1. Guest được tiếp nhận → SCR-WRM-002 yêu cầu đăng nhập trước khi claim (gắn `user_id`, kiểm tra trùng FEAT-WRM-008). A2. Claim lại (mất token phía client) → ký lại cùng `jti`, cùng `exp`. A3. Nhận `booking.order.paid` của chủ entry → `revoked_at`, `revoke_reason=ORDER_PAID`, entry không còn tính vào `active_admitted` |
| Exception Flow | Claim khi chưa `ADMITTED` → 409 `WRM_ENTRY_NOT_ADMITTED`; quá `exp` → 410 `WRM_TOKEN_EXPIRED`, entry `EXPIRED`; guest chưa đăng nhập → 401 `WRM_LOGIN_REQUIRED` |
| Validation | `exp − admitted_at = token_ttl_seconds`; `sub` = user đã xác thực |
| Permissions | PERM-WRM-004 |
| Màn hình liên quan | SCR-WRM-002 |
| API dự kiến | API-WRM-005; WS `queue.admitted` |
| Dependencies | MOD-04 (đọc năng lực), MOD-01 (xác thực), FEAT-WRM-009 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-006, AC-WRM-007, AC-WRM-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-006 — Giới hạn lưu lượng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Giới hạn lưu lượng (Traffic Throttling) |
| Mô tả | Giới hạn tần suất join/poll/heartbeat theo visitor, user, IP-hash; phục vụ trạng thái phòng công khai từ cache; giới hạn tổng phiên admitted đồng thời (`max_concurrent_admitted`). |
| Mục đích | Phòng chờ không trở thành điểm nghẽn mới; ngăn F5 và bot làm quá tải. |
| Actor | System |
| Điều kiện trước | Request tới endpoint WRM |
| Điều kiện sau | Request vượt ngưỡng bị từ chối có `Retry-After`; request hợp lệ đi tiếp |
| Input | Khóa giới hạn (`visitorId`/`userId`/`ipHash`), endpoint |
| Output | 429 `WRM_RATE_LIMITED` + `Retry-After`, hoặc cho qua |
| Business Rules | BR-WRM-007, BR-WRM-012 |
| Main Flow | 1. Middleware lấy khóa → 2. Token bucket per-key (in-memory mỗi instance ở Phase 2) → 3. Vượt → 429 → 4. API-WRM-006 trả từ cache 2 giây |
| Alternative Flow | A1. Sau PoC-01: bucket tập trung trên Redis. A2. Edge/CDN rate limit do MOD-14 cấu hình |
| Exception Flow | Bộ đếm lỗi → fail-open cho API-WRM-002/006 (chỉ đọc), fail-closed cho API-WRM-001 (trả 503 `WRM_TEMPORARILY_UNAVAILABLE` + `Retry-After` ngẫu nhiên 5–15 giây) |
| Validation | Ngưỡng theo bảng BR-WRM-012 |
| Permissions | Áp dụng cho mọi caller, không role nào được miễn trên endpoint khách |
| Màn hình liên quan | SCR-WRM-001 (thông báo "thử lại sau N giây"), SCR-WRM-004 (số request bị chặn) |
| API dự kiến | Áp dụng API-WRM-001..006 |
| Dependencies | MOD-14 OPS (gateway, edge), Redis (chờ ADR-008) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-007 — Xử lý mất kết nối

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xử lý mất kết nối và tải lại trang (Disconnect & Reload Handling) |
| Mô tả | Theo dõi `last_seen_at` qua WS ping/heartbeat; giữ vị trí khi mất kết nối trong `queue.disconnect_grace_seconds` (120 giây); entry mất kết nối quá grace **tại thời điểm đến lượt** bị coi là bỏ lượt (`SKIPPED`, FEAT-WRM-014; hết lượt quay lại → `ABANDONED`). **Mở rộng v2 — tải lại trang:** client lưu `entryId` (+ `entryAccessToken` của guest) trong `sessionStorage`; mất dữ liệu này thì gọi lại API-WRM-001 với cùng danh tính (JWT hoặc cookie `vt_visitor`) → nhận lại đúng entry, guest được cấp `entryAccessToken` mới (secret cũ vô hiệu, phiên cũ nhận `queue.session_replaced`). |
| Mục đích | Không mất chỗ vì rớt mạng ngắn; không lãng phí suất tiếp nhận cho người đã bỏ đi. |
| Actor | Guest, Customer; System |
| Điều kiện trước | Entry `WAITING` hoặc `ADMITTED` |
| Điều kiện sau | Kết nối lại: cùng entry, cùng `queue_number`; nếu đã `ADMITTED` thì nhận token với thời gian còn lại |
| Input | `entryId`, credential, `clientSessionId` |
| Output | Trạng thái entry hiện tại |
| Business Rules | BR-WRM-009, BR-WRM-010, BR-WRM-024 |
| Main Flow | 1. Client WS ping 30 giây/lần (hoặc API-WRM-004) → 2. Cập nhật `last_seen_at` (gộp ghi, tối đa 1 lần/30 giây/entry) → 3. Mất kết nối → client tự kết nối lại với backoff 1, 2, 4… ≤ 30 giây → 4. Server trả trạng thái hiện tại |
| Alternative Flow | A1. Đến lượt khi đang mất kết nối nhưng trong grace → vẫn `ADMITTED`, token chờ claim. A2. Đóng tab rồi mở lại trong grace → cookie/`entryAccessToken` khôi phục entry. A3. Tải lại trang (F5) → client đọc `sessionStorage` và kết nối lại; nếu không còn → API-WRM-001 trả 200 entry cũ (cùng `queueNumber`, `queueCode`), xoay secret guest |
| Exception Flow | Quá grace khi đến lượt → `SKIPPED` (còn lượt quay lại) hoặc `ABANDONED` (`end_reason=DISCONNECTED`, đã dùng hết lượt quay lại) — muốn mua phải join lại cuối hàng; `ADMITTED` đã claim quá `exp` → `EXPIRED` |
| Validation | Heartbeat nhanh hơn 10 giây/entry bị bỏ qua (không lỗi) |
| Permissions | PERM-WRM-002 |
| Màn hình liên quan | SCR-WRM-001 (banner "Đang kết nối lại…") |
| API dự kiến | API-WRM-002, API-WRM-004 |
| Dependencies | WebSocket gateway (MOD-14) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-009, AC-WRM-010, AC-WRM-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-008 — Phát hiện phiên trùng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phát hiện phiên trùng (Duplicate Session Detection) |
| Mô tả | Mỗi `user_id` / `visitor_id` tối đa 1 entry chưa kết thúc mỗi phòng; tab/thiết bị mới nhất giữ phiên đẩy; gộp khi guest đăng nhập; gắn cờ cụm visitor bất thường theo IP-hash/fingerprint để Operator xem xét. |
| Mục đích | Một người không chiếm nhiều lượt; giảm lợi thế của bot. |
| Actor | System; Operator (xử lý cờ) |
| Điều kiện trước | Join, claim hoặc kết nối lại |
| Điều kiện sau | Không tồn tại 2 entry `WAITING/ADMITTED` cho cùng danh tính trong một phòng |
| Input | `userId`, `visitorId`, `clientSessionId`, `ipHash`, `userAgentHash` |
| Output | Entry hợp lệ duy nhất; WS `queue.session_replaced` tới tab cũ; `risk_flags` |
| Business Rules | BR-WRM-002, BR-WRM-010 |
| Main Flow | 1. Join cùng danh tính → trả entry cũ, ghi `client_session_id` mới → 2. Push `queue.session_replaced` tới phiên cũ → 3. Claim của guest đã đăng nhập: nếu user đã có entry khác → giữ entry `queue_number` nhỏ hơn, entry kia `REJECTED` (`end_reason=DUPLICATE`) |
| Alternative Flow | A1. Số visitor khác nhau từ một `ipHash` vượt ngưỡng → gắn `risk_flags=['IP_CLUSTER']`, không tự loại; Operator quyết định qua API-WRM-013 |
| Exception Flow | Race 2 thiết bị join cùng lúc → partial unique index chặn bản thứ hai, service bắt lỗi unique và trả entry thắng |
| Validation | `visitorId` lấy từ cookie có chữ ký, không nhận từ body |
| Permissions | PERM-WRM-010, PERM-WRM-011 (Operator) |
| Màn hình liên quan | SCR-WRM-001 (thông báo "phiên đang mở ở nơi khác"), SCR-WRM-005 |
| API dự kiến | API-WRM-001, API-WRM-005, API-WRM-012, API-WRM-013 |
| Dependencies | MOD-01 ACC (danh tính) |
| Priority | Phase 2 (theo tài khoản/visitor và tín hiệu IP/thiết bị) |
| Acceptance Criteria | AC-WRM-011, AC-WRM-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-009 — Điều chỉnh tốc độ tiếp nhận

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Điều chỉnh tốc độ và tham số vận hành (Admission Rate & Operational Parameters) |
| Mô tả | Chế độ `MANUAL`: Operator/Organizer đặt `admission_rate_per_minute` (số người được vào mỗi phút) và `max_concurrent_admitted`, áp dụng qua token bucket. Chế độ `ADAPTIVE`: tự điều chỉnh theo ghế còn, phiên booking đang mở, tỉ lệ chuyển đổi hold và độ trễ MOD-04 (AIMD). **Mở rộng v2 — tham số vận hành:** khi phòng `OPEN/PAUSED`, Operator đổi trực tiếp từ dashboard các tham số vận hành: tốc độ, chế độ, `max_concurrent_admitted`, `disconnect_grace_seconds` (chỉ tăng), `max_wait_minutes` (chỉ tăng), `overload_guard_enabled`; tham số công bằng (`ordering_policy`, `token_ttl_seconds`, `sales_phase_id`) vẫn khóa (BR-WRM-019, BR-WRM-033). |
| Mục đích | Giữ tải MOD-04 trong năng lực; xả hàng nhanh khi hệ thống khỏe. |
| Actor | Operator, Organizer; System (adaptive) |
| Điều kiện trước | Room tồn tại; giá trị nằm trong `[rate_min, rate_max]` (Organizer) hoặc ≤ `queue.admission_rate_hard_cap` (Operator) |
| Điều kiện sau | Tick kế tiếp dùng tốc độ mới; outbox `queue.room.rate_changed`; audit log |
| Input | `admissionRatePerMinute`, `maxConcurrentAdmitted`, `mode`, `reason` |
| Output | Cấu hình hiệu lực + thời điểm áp dụng |
| Business Rules | BR-WRM-007, BR-WRM-015, BR-WRM-020, BR-WRM-033 |
| Main Flow | 1. SCR-WRM-004 gửi API-WRM-010 → 2. Kiểm tra quyền + biên → 3. Cập nhật `queue_rooms` (optimistic lock `version`) → 4. Audit + event → 5. Tick sau áp dụng |
| Alternative Flow | A1. `ADAPTIVE`: mỗi 10 giây tính `rate` mới theo [algorithms.md §2](algorithms.md), luôn kẹp trong `[rate_min, rate_max]`. A2. Tham số vận hành khác: SCR-WRM-004 gửi API-WRM-008 (`If-Match`, `reason`) → áp dụng từ tick kế tiếp. A3. Tốc độ hiệu lực = tốc độ cấu hình × `overload_factor` (FEAT-WRM-015) |
| Exception Flow | Ngoài biên → 422 `WRM_RATE_OUT_OF_BOUNDS`; xung đột version → 409 `WRM_VERSION_CONFLICT`; adaptive mất tín hiệu từ MOD-04 > 30 giây → rơi về `rate_min` và cảnh báo Operator; giảm `disconnect_grace_seconds`/`max_wait_minutes` hoặc đổi tham số công bằng khi phòng chạy → 409 `WRM_CONFIG_LOCKED` |
| Validation | `0 ≤ rate ≤ hard cap`; `maxConcurrentAdmitted ≥ 1`; `reason` bắt buộc với Operator |
| Permissions | PERM-WRM-008, PERM-WRM-012 |
| Màn hình liên quan | SCR-WRM-003 (Organizer, trong biên), SCR-WRM-004, SCR-WRM-006 |
| API dự kiến | API-WRM-010, API-WRM-008, API-WRM-015 |
| Dependencies | MOD-04 (số hold đang hoạt động, độ trễ), MOD-13 LAB (hiệu chỉnh ngưỡng) |
| Priority | Phase 2 (MANUAL và ADAPTIVE — đặc tả v2 §5.2 yêu cầu điều tiết tự động) |
| Acceptance Criteria | AC-WRM-013, AC-WRM-014, AC-WRM-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-010 — Giám sát hàng đợi

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Dashboard hàng đợi (Queue Dashboard) |
| Mô tả | Dashboard thời gian thực: số `WAITING`, tiếp nhận/phút, phiên admitted đang mở, tỉ lệ bỏ cuộc, tỉ lệ token hết hạn, tỉ lệ chuyển đổi hold→order, ETA p50, request bị chặn, entry bị gắn cờ. **Mở rộng v2 (đặc tả 5.4):** `admittedTotal` (lũy kế đã được vào), `avgWaitMinutes` (trung bình `admitted_at − joined_at` thực tế), `abnormalSessions`, biểu đồ lưu lượng truy cập (join/giây, poll/giây, kết nối WS, request 429 theo bucket 10 giây từ `queue_room_metrics`), trạng thái bảo vệ quá tải; panel điều chỉnh tham số vận hành (FEAT-WRM-009). Hai giao diện: Operations Center (`/ops/queues/...`, có điều khiển) và Organizer Portal (chỉ đọc, phòng của tổ chức). |
| Mục đích | Operator phát hiện bất thường và điều tốc kịp thời; Organizer theo dõi đợt mở bán. |
| Actor | Operator, Organizer, Analyst (tổng hợp), Admin/Super Admin (chỉ đọc) |
| Điều kiện trước | Có quyền PERM-WRM-009 trong scope |
| Điều kiện sau | Không thay đổi dữ liệu |
| Input | `roomId`, khoảng thời gian |
| Output | Chuỗi số liệu 1 giây/10 giây; WS `queue.metrics_updated` (5 giây/lần) |
| Business Rules | BR-WRM-004, BR-WRM-015, BR-WRM-034 |
| Main Flow | 1. Mở SCR-WRM-004 → 2. API-WRM-011 lấy snapshot → 3. Subscribe `queue.metrics_updated` |
| Alternative Flow | A1. Operator xem danh sách entry đã che PII (SCR-WRM-005) để xử lý cờ. A2. Organizer mở SCR-WRM-007 (Organizer Portal): cùng KPI, chỉ phòng của tổ chức, không có panel điều khiển. A3. Báo cáo ngày/tuần/tháng và xuất CSV/Excel/PDF đi qua khung báo cáo MOD-11 dựa trên `queue_room_metrics` |
| Exception Flow | Không có quyền → 403 `WRM_FORBIDDEN`; số liệu trễ > 15 giây → banner "dữ liệu chậm" |
| Validation | Khoảng thời gian ≤ 24 giờ mỗi truy vấn |
| Permissions | PERM-WRM-005, PERM-WRM-009, PERM-WRM-010 |
| Màn hình liên quan | SCR-WRM-004, SCR-WRM-005, SCR-WRM-007 |
| API dự kiến | API-WRM-011, API-WRM-012, API-WRM-017 |
| Dependencies | MOD-14 OPS (metrics/observability), MOD-04 (tỉ lệ chuyển đổi) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-015, AC-WRM-020, AC-WRM-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-011 — Cấu hình và vòng đời phòng chờ

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Cấu hình và vòng đời phòng chờ (Queue Room Lifecycle) |
| Mô tả | Organizer bật phòng chờ cho performance, cấu hình tham số; phòng tự `OPEN` lúc `opens_at`, đồng bộ `PAUSED/CLOSED` theo `catalog.performance.*`; Operator tạm dừng/đóng khẩn cấp. |
| Mục đích | Phòng chờ chạy đúng lịch mở bán, tham số khóa khi đang bán (công bằng). |
| Actor | Organizer, Operator; System (scheduler, event consumer) |
| Điều kiện trước | Performance thuộc tổ chức của Organizer, chưa `COMPLETED/CANCELLED` |
| Điều kiện sau | `queue_rooms` ở trạng thái mới; audit; event `queue.room.*` (nội bộ module) |
| Input | `performanceId`, `opensAt`, `requireLoginToJoin`, `rateMin/Max`, `maxConcurrentAdmitted`, `tokenTtlSeconds`, `orderingPolicy` |
| Output | `queueRoom` |
| Business Rules | BR-WRM-001, BR-WRM-008, BR-WRM-011, BR-WRM-015, BR-WRM-016, BR-WRM-017, BR-WRM-019 |
| Main Flow | 1. API-WRM-007 tạo room `DRAFT` → 2. API-WRM-009 `schedule` → `SCHEDULED` → 3. Scheduler `OPEN` lúc `opens_at` → 4. `catalog.performance.sales_opened` bắt đầu tiếp nhận → 5. `sales_closed` → `CLOSED` |
| Alternative Flow | A1. `sales_paused` → `PAUSED`; `sales_opened` lại → `OPEN`; `catalog.performance.postponed` → `CLOSED` (hoãn suất, khách được báo; mở bán lại tạo phòng mới). A2. Operator `pause/resume` thủ công có lý do. A3. Hết vé → room vẫn `OPEN`, `admission_halted_reason=SOLD_OUT` |
| Exception Flow | Đổi tham số khóa khi `OPEN/PAUSED` → 409 `WRM_CONFIG_LOCKED`; chuyển trạng thái sai → 409 `WRM_INVALID_TRANSITION`; performance `CANCELLED` → `CLOSED` cưỡng bức |
| Validation | `opensAt < salesOpenAt`; `tokenTtlSeconds ∈ [300, 1800]`; xem [validations.md](validations.md) |
| Permissions | PERM-WRM-005, PERM-WRM-006, PERM-WRM-007 |
| Màn hình liên quan | SCR-WRM-003, SCR-WRM-004 |
| API dự kiến | API-WRM-007, API-WRM-008, API-WRM-009 |
| Dependencies | MOD-02 EVT (events `catalog.performance.*`, `catalog.sales_phase.*`), MOD-16 FAE (Phase 4, chính sách thứ tự — FEAT-WRM-016) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-016, AC-WRM-017 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-012 — Xác minh admission token

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xác minh admission token (Token Verification for Booking) |
| Mô tả | Giao diện nội bộ (in-process, modular monolith) để MOD-04 xác minh token khi tạo hold cho performance có phòng chờ; WRM chuyển entry `ADMITTED → USED` khi nhận `booking.hold.created` mang `admissionEntryId`. |
| Mục đích | Chỉ người đã được tiếp nhận mới tạo được hold; không thể chia sẻ token. |
| Actor | System (MOD-04 gọi) |
| Điều kiện trước | Request tạo hold kèm header `X-Admission-Token` |
| Điều kiện sau | Kết quả `VALID` + `entryId`, hoặc lý do từ chối; entry `USED` sau hold đầu tiên |
| Input | `token`, `performanceId`, `callerUserId` |
| Output | `{valid, entryId, expiresAt}` hoặc mã lỗi |
| Business Rules | BR-WRM-006, BR-WRM-013, BR-WRM-014 |
| Main Flow | 1. Kiểm `kid` → chữ ký → `aud=vticket-bkg` → `exp` (leeway 5 giây) → `pid` khớp → `sub = callerUserId` → `jti` chưa thu hồi → 2. Trả `VALID` → 3. MOD-04 tạo hold, phát `booking.hold.created` → 4. WRM đặt `USED`, `first_used_at` |
| Alternative Flow | A1. Hold bị nhả/hết hạn khi token còn hạn → khách tạo hold mới bằng cùng token (MOD-04 giới hạn hold đồng thời) |
| Exception Flow | Token không hợp lệ / hết hạn / bị thu hồi / sai chủ thể → MOD-04 trả 403 `BKG_ADMISSION_REQUIRED` kèm `reason`, client quay lại SCR-WRM-001 |
| Validation | Không tin bất kỳ claim nào trước khi xác minh chữ ký |
| Permissions | Chỉ service nội bộ; không expose HTTP công khai |
| Màn hình liên quan | Không có (hiển thị lỗi ở trang chọn ghế của MOD-04) |
| API dự kiến | API-WRM-014 |
| Dependencies | MOD-04 BKG (gọi + phát `booking.hold.created`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-018, AC-WRM-019 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-013 — Thông báo đến lượt

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thông báo đến lượt (Turn Notification) |
| Mô tả | Khi entry chuyển `ADMITTED`, khách được báo qua hai kênh độc lập: (1) WS `queue.admitted` tới tab đang mở; (2) Notification Center MOD-14 tiêu thụ domain event `queue.entry.admitted` và gửi theo template `WRM_TURN_ARRIVED` qua các kênh khách đã bật trong tùy chọn nhận thông báo (MOD-01): in-app, push, email, SMS mô phỏng. Cùng cơ chế cho thông báo bỏ lượt (`WRM_TURN_MISSED`, FEAT-WRM-014) và sắp hết thời gian chờ tối đa (`WRM_MAX_WAIT_WARNING`, FEAT-WRM-018). Khi tab ở nền, SCR-WRM-001 dùng Web Notification của trình duyệt + âm báo/rung nếu khách cho phép. |
| Mục đích | Thời gian chờ có thể kéo dài hàng chục phút; khách không phải nhìn màn hình liên tục, giảm số lượt bị bỏ. |
| Actor | System (WRM, Notification Center MOD-14); Customer, Guest (người nhận) |
| Điều kiện trước | Entry vừa `ADMITTED` (hoặc `SKIPPED`, hoặc chạm ngưỡng cảnh báo chờ tối đa); template của WRM đã đăng ký ở MOD-14 |
| Điều kiện sau | Mỗi cặp (entry, loại thông báo) tạo tối đa một thông báo ở MOD-14 (khóa chống trùng `entryId:templateCode`); trạng thái gửi do MOD-14 theo dõi |
| Input | Payload event: `entryId`, `userId?`, `performanceId`, `eventTitle`, `performanceStartsAt`, `tokenExpiresAt`, `deepLink` (`/events/{eventSlug}/performances/{performanceId}/queue/admitted`) |
| Output | Thông báo in-app/push/email/SMS mô phỏng; WS `queue.admitted` |
| Business Rules | BR-WRM-005, BR-WRM-023 |
| Main Flow | 1. Tick commit `ADMITTED` + outbox `queue.entry.admitted` → 2. Publisher đẩy WS `queue.admitted` → 3. Outbox relay giao event cho Notification Center → 4. MOD-14 đọc tùy chọn nhận thông báo (MOD-01), render `WRM_TURN_ARRIVED` → 5. Gửi; khách bấm deep link về SCR-WRM-002 |
| Alternative Flow | A1. Guest (không có `userId`) → chỉ WS + Web Notification của trình duyệt, không email/push. A2. Khách tắt mọi kênh → chỉ WS. A3. Event giao lặp (outbox at-least-once) → MOD-14 bỏ qua nhờ khóa chống trùng |
| Exception Flow | Kênh gửi lỗi → MOD-14 phát `notification.delivery.failed` và gửi lại theo chính sách của MOD-14; WRM **không** gia hạn token vì thông báo đến trễ (hạn vẫn tính từ `admitted_at`) |
| Validation | Deep link chỉ chứa ID, không chứa admission token hay `entryAccessToken` |
| Permissions | Không có permission thao tác (System); người nhận là chủ entry (PERM-WRM-002) |
| Màn hình liên quan | SCR-WRM-001, SCR-WRM-002 |
| API dự kiến | Không có API WRM mới; WS `queue.admitted`, `queue.turn_missed`, `queue.max_wait_warning`; domain events `queue.entry.admitted`, `queue.entry.skipped`, `queue.entry.max_wait_warned` |
| Dependencies | MOD-14 OPS (Notification Center, template), MOD-01 ACC (`notification_preferences`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-021 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-014 — Xử lý bỏ lượt

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xử lý bỏ lượt (Skipped Turn Handling) |
| Mô tả | Entry "bỏ lượt" khi (a) đến lượt nhưng mất kết nối quá `disconnect_grace_seconds`, hoặc (b) đã `ADMITTED` nhưng không claim token trước `expires_at`. Entry chuyển `SKIPPED`, giữ nguyên `queue_number`/`ordering_key`; khách có `queue.skip_recall_window_seconds` (300 giây) để bấm "Quay lại hàng" (recall) — entry về `WAITING` và được tiếp nhận ở tick kế tiếp còn quota vì khóa thứ tự nhỏ hơn đầu hàng. Mỗi entry recall tối đa `queue.max_recalls` (1) lần; bỏ lượt khi đã hết lượt recall hoặc quá cửa sổ → kết thúc. |
| Mục đích | Không phạt nặng khách rớt mạng hoặc lỡ thông báo, nhưng không giữ suất vô hạn; người phía sau chỉ bị lùi tối đa một lượt mỗi entry bỏ lượt. |
| Actor | System (tick, expiry job); Guest, Customer (recall) |
| Điều kiện trước | (a) Tick chọn entry `WAITING` có `now − last_seen_at > grace` và `recall_count < max_recalls`; (b) entry `ADMITTED`, `claimed_at IS NULL`, `now ≥ expires_at`, `recall_count < max_recalls`. Recall: entry `SKIPPED`, `now < recall_deadline`, room `OPEN/PAUSED` |
| Điều kiện sau | `SKIPPED` với `skipped_at`, `recall_deadline`; token (nếu có) thu hồi `revoke_reason=SKIPPED`; outbox `queue.entry.skipped`. Recall → `WAITING`, `recall_count + 1`, `last_seen_at = now`, outbox `queue.entry.recalled` |
| Input | Recall: `entryId`, credential (JWT hoặc `X-Queue-Entry-Secret`), `clientSessionId` |
| Output | `{entryId, status: "WAITING", queueNumber, queueCode, positionEstimate, recallsRemaining}` |
| Business Rules | BR-WRM-004, BR-WRM-009, BR-WRM-024 |
| Main Flow | 1. Tick (a) hoặc expiry job (b) phát hiện bỏ lượt → `SKIPPED`, không tiêu quota → 2. WS `queue.turn_missed` + thông báo `WRM_TURN_MISSED` (FEAT-WRM-013) → 3. Khách mở SCR-WRM-001, bấm "Quay lại hàng" → API-WRM-016 → 4. Entry `WAITING` → 5. Tick kế tiếp có quota chọn entry (khóa nhỏ) → `ADMITTED` |
| Alternative Flow | A1. Bỏ lượt khi `recall_count = max_recalls`: (a) → `ABANDONED` (`DISCONNECTED`); (b) → `EXPIRED` (`TOKEN_EXPIRED`) — không qua `SKIPPED`. A2. Room `PAUSED` lúc recall → về `WAITING`, chờ `resume`. A3. Khách "Rời hàng đợi" khi `SKIPPED` → `ABANDONED` (`LEFT`) |
| Exception Flow | Quá `recall_deadline` → expiry job chuyển `ABANDONED` (`SKIP_TIMEOUT`); recall sau đó → 409 `WRM_RECALL_NOT_ALLOWED` (`reason=WINDOW_EXPIRED`); entry không ở `SKIPPED` → 409 `WRM_RECALL_NOT_ALLOWED` (`reason=NOT_SKIPPED`); room `CLOSED` khi đang `SKIPPED` → `REJECTED` (`SALES_CLOSED`/`PHASE_CLOSED`) |
| Validation | Chỉ chủ entry được recall; `clientSessionId` là UUID |
| Permissions | PERM-WRM-013 |
| Màn hình liên quan | SCR-WRM-001 (trạng thái "Bạn đã lỡ lượt", đếm ngược tới `recallDeadline`, nút "Quay lại hàng") |
| API dự kiến | API-WRM-016; API-WRM-002 (trả `recallDeadline`, `recallsRemaining`); WS `queue.turn_missed` |
| Dependencies | FEAT-WRM-007, FEAT-WRM-013 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-022, AC-WRM-023 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-015 — Tự động giảm lưu lượng khi quá tải

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tự động giảm lưu lượng khi quá tải (Overload Guard) |
| Mô tả | Bộ bảo vệ chạy mỗi 10 giây cho mọi room đang tiếp nhận (cả `MANUAL` lẫn `ADAPTIVE`), đọc tín hiệu sức khỏe: p95 và tỉ lệ lỗi tạo hold của MOD-04, mức dùng pool kết nối PostgreSQL, số kết nối WS gateway (metrics MOD-14). Vượt ngưỡng → giảm `overload_factor` theo bậc nhân (1 → 0,5 → 0,25 → 0); ngưỡng nghiêm trọng → 0 ngay, `admission_halted_reason=OVERLOAD`. Ba cửa sổ khỏe liên tiếp → tăng +0,1 đến 1. Tốc độ hiệu lực = tốc độ cấu hình × `overload_factor`. Khác `ADAPTIVE` (tối ưu thông lượng trong biên), guard là lớp an toàn luôn bật trừ khi Operator tắt có lý do. |
| Mục đích | Đáp ứng yêu cầu "tự động giảm lưu lượng khi quá tải" kể cả khi không có Operator theo dõi; phòng chờ không đẩy MOD-04/PostgreSQL vào trạng thái sập lúc mở bán. |
| Actor | System; Operator (nhận cảnh báo, bật/tắt guard) |
| Điều kiện trước | Room `OPEN`, `overload_guard_enabled = true` |
| Điều kiện sau | `queue_rooms.overload_factor`, `overload_since` cập nhật; outbox `queue.room.overload_changed` (nội bộ) khi factor đổi; cảnh báo vận hành qua MOD-14; khi factor = 0 khách thấy "Hệ thống đang quá tải — vị trí của bạn được giữ" |
| Input | Cửa sổ tín hiệu 10 giây; ngưỡng `queue.overload.*` ([business-rules.md §3](business-rules.md)) |
| Output | `overloadFactor`, `overloadReasons[]` (`HOLD_LATENCY`, `HOLD_ERRORS`, `DB_POOL`, `WS_CONNECTIONS`, `SIGNAL_LOST`) |
| Business Rules | BR-WRM-007, BR-WRM-015, BR-WRM-025 |
| Main Flow | 1. Đọc tín hiệu cửa sổ → 2. So với ngưỡng cảnh báo/nghiêm trọng → 3. Tính factor mới theo [algorithms.md §6](algorithms.md) → 4. Ghi room (optimistic lock) + outbox nếu factor đổi → 5. Tick kế tiếp dùng factor mới |
| Alternative Flow | A1. Mất tín hiệu MOD-04 > 30 giây → factor ≤ 0,5 + cảnh báo (không về 0 chỉ vì thiếu số liệu). A2. Operator tắt guard (API-WRM-008, `overloadGuardEnabled=false`, bắt buộc `reason`) → factor về 1, audit; chỉ dùng khi tín hiệu sai. A3. Room `ADAPTIVE`: AIMD chạy trong biên, guard áp trần lên kết quả |
| Exception Flow | Xung đột `version` khi ghi factor → đọc lại, áp dụng ở cửa sổ sau; job guard dừng → tick giữ factor cuối cùng, Operator nhận cảnh báo "guard không chạy" từ MOD-14 |
| Validation | `0 ≤ overload_factor ≤ 1`; ngưỡng nghiêm trọng ≥ ngưỡng cảnh báo |
| Permissions | PERM-WRM-006 (Operator, trường `overloadGuardEnabled`); đọc trạng thái qua PERM-WRM-009 |
| Màn hình liên quan | SCR-WRM-004 (tile "Bảo vệ quá tải"), SCR-WRM-007, SCR-WRM-001 (thông điệp cho khách) |
| API dự kiến | API-WRM-008, API-WRM-011 (trả `overloadFactor`, `overloadReasons`) |
| Dependencies | MOD-04 BKG (số liệu tạo hold), MOD-14 OPS (metrics pool DB/WS gateway, cảnh báo) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-016 — Hàng đợi ưu tiên và hàng đợi ngẫu nhiên trước giờ mở bán

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hàng đợi ưu tiên và ngẫu nhiên trước giờ mở bán (Priority & Randomized Pre-open Queue) |
| Mô tả | WRM thực thi các chính sách thứ tự ngoài FIFO do MOD-16 FAE định nghĩa (BR-FAE-001: FAE quyết định thứ tự, WRM thực thi): (1) `PRIORITY` — mỗi entry thuộc một lớp (`access_class`, ví dụ `ACCESSIBILITY`, `MEMBER_PRESALE`, `GENERAL`) do FAE gán qua API-FAE-020 `getOrderingKey`; mỗi tick WRM xin kế hoạch lô theo lớp (API-FAE-022 `planAdmissionBatch`) rồi chọn trong từng lớp theo `ordering_key` (FEAT-FAE-005); (2) `RANDOMIZED_PRE_OPEN` — entry join trong cửa sổ trước giờ mở bán nhận khóa ngẫu nhiên kiểm chứng được từ FAE (FEAT-FAE-004 Time Window); vị trí chưa hiển thị và chưa tiếp nhận cho tới khi cửa sổ đóng; người đến sau cửa sổ xếp FIFO phía sau; (3) `FAE_POLICY` — chính sách FAE khác, ví dụ Lottery (FEAT-FAE-002): chỉ người trúng (`access.draw.completed`) được tiếp nhận theo hạng. Organizer chọn chế độ trên SCR-WRM-003 và liên kết `access_policy_id`. |
| Mục đích | Đáp ứng cấu hình hàng đợi ưu tiên và ngẫu nhiên của đặc tả 5.3 mà không nhân đôi logic công bằng của MOD-16. |
| Actor | Organizer (cấu hình); System (WRM tick, MOD-16); Customer, Guest (thụ hưởng) |
| Điều kiện trước | Room `DRAFT/SCHEDULED`; policy MOD-16 cho cùng performance/đợt bán tồn tại; MOD-16 đã triển khai (Phase 4) — trước đó chỉ `FIFO` khả dụng |
| Điều kiện sau | Mỗi entry có `ordering_key` bất biến (+ `access_class` với `PRIORITY`); tick tiếp nhận theo khóa; `RANDOMIZED_PRE_OPEN` không tiếp nhận trước khi cửa sổ đóng |
| Input | Cấu hình: `orderingPolicy`, `accessPolicyId`. Join: `salesPhaseId`, `userId`/`visitorId`, `entryId`, `joinedAt` |
| Output | Entry có `orderingKey`, `accessClass`, `orderingPending` (true trong cửa sổ ngẫu nhiên) |
| Business Rules | BR-WRM-004, BR-WRM-019, BR-WRM-026, BR-WRM-027 |
| Main Flow | 1. Organizer chọn `PRIORITY`/`RANDOMIZED_PRE_OPEN`/`FAE_POLICY` + policy (API-WRM-008) → 2. Join: WRM gọi API-FAE-020 (timeout 50 ms) → lưu `ordering_key`, `access_class` trong cùng transaction INSERT → 3. Tick `PRIORITY`: gọi API-FAE-022 với backlog từng lớp → chọn `ORDER BY ordering_key` trong lớp. Tick `RANDOMIZED_PRE_OPEN`: quota 0, `admission_halted_reason=ORDERING_PENDING` cho tới khi cửa sổ đóng → 4. Cửa sổ đóng → publisher xếp hạng chính xác theo khóa ([algorithms.md §7](algorithms.md)), đẩy `queue.position_updated` với `orderingPending=false` |
| Alternative Flow | A1. API-FAE-020 lỗi/timeout → khóa FIFO nội bộ, `ordering_fallback=true`, cảnh báo Operator (khớp FEAT-FAE-001). A2. API-FAE-022 trả `admissionAllowed=false` → quota 0, `admission_halted_reason=POLICY_PAUSED`. A3. Lottery: `access.draw.completed` → entry của người trúng nhận `ordering_key` theo hạng; người không trúng → `REJECTED` (`NOT_SELECTED`) và được báo |
| Exception Flow | Chọn chế độ khi MOD-16 chưa triển khai → 501 `WRM_MODE_NOT_AVAILABLE`; thiếu/sai loại `accessPolicyId` → 422 `WRM_INVALID_CONFIG`; đổi chế độ khi room `OPEN/PAUSED` → 409 `WRM_CONFIG_LOCKED` |
| Validation | `accessPolicyId` bắt buộc khi `orderingPolicy ≠ FIFO`; loại policy FAE phải khớp chế độ; policy thuộc cùng performance |
| Permissions | PERM-WRM-006 |
| Màn hình liên quan | SCR-WRM-003; SCR-WRM-001 (nhãn "Đang chờ xáo trộn — vị trí có lúc {giờ}") |
| API dự kiến | API-WRM-007, API-WRM-008, API-WRM-001/002 (trả `orderingPending`, `accessClass`); gọi nội bộ API-FAE-020, API-FAE-022 |
| Dependencies | MOD-16 FAE (FEAT-FAE-002, FEAT-FAE-004, FEAT-FAE-005), MOD-02 EVT (`sales_phases.access_policy_id`) |
| Priority | Phase 2 (khung cấu hình, mặc định `FIFO`); chế độ ngoài FIFO kích hoạt khi MOD-16 sẵn sàng (Phase 4) |
| Acceptance Criteria | AC-WRM-025, AC-WRM-026 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-017 — Hàng đợi theo đợt mở bán và hàng đợi thành viên

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hàng đợi theo đợt mở bán và hàng đợi thành viên (Per-phase & Member Queue) |
| Mô tả | Một performance có thể có nhiều phòng chờ, mỗi phòng gắn một đợt mở bán (`sales_phases` của MOD-02 có `queue_enabled = true`): mở bán trước, thành viên, mã mời, công khai. Phòng theo đợt mở/đóng theo `catalog.sales_phase.opened/closed`; tại một thời điểm chỉ một phòng `OPEN/PAUSED` mỗi performance (các đợt không chồng thời gian — ràng buộc của MOD-02). Phòng sao chép `eligibility` của đợt: `ALL`; `PRESALE_CODE` → khách nhập mã, WRM so với hash mã của đợt (đọc từ MOD-02); `ACCESS_POLICY` → kiểm tư cách qua MOD-16 (API-FAE-021 `checkEligibility`). **Hàng đợi thành viên** = đợt `ACCESS_POLICY` trỏ tới chính sách quyền mua vé thành viên của MOD-16; phòng có `eligibility ≠ ALL` luôn bắt buộc đăng nhập. Người không đủ tư cách không được tạo entry. |
| Mục đích | Đợt bán ưu tiên không bị dòng người công khai chiếm suất; mỗi đợt có hàng đợi, tốc độ, tham số riêng. |
| Actor | Organizer (cấu hình); Customer (join); System (đồng bộ đợt bán) |
| Điều kiện trước | Đợt bán tồn tại, `queue_enabled = true`, chưa `ENDED/CANCELLED` |
| Điều kiện sau | Room có `sales_phase_id`, `eligibility`; entry ghi `sales_phase_id`; đợt đóng: `WAITING/SKIPPED → REJECTED` (`PHASE_CLOSED`), `ADMITTED → EXPIRED` (`PHASE_CLOSED`) |
| Input | Cấu hình: `performanceId`, `salesPhaseId`. Join: `presaleCode?` |
| Output | Room theo đợt; entry; `nextPhaseStartsAt` khi đợt đóng |
| Business Rules | BR-WRM-001, BR-WRM-022, BR-WRM-028, BR-WRM-029 |
| Main Flow | 1. Organizer tạo room cho từng đợt có `queue_enabled` (API-WRM-007 với `salesPhaseId`) → 2. `opens_at` mặc định = `phase.starts_at − pre_open_minutes` → 3. `catalog.sales_phase.opened` → tiếp nhận → 4. Join: kiểm tư cách trước khi cấp số → 5. `catalog.sales_phase.closed` → room `CLOSED`, khách được báo đợt kế tiếp (nếu có) |
| Alternative Flow | A1. Performance không chia đợt → room không có `sales_phase_id` (hành vi FEAT-WRM-011). A2. Đợt kế tiếp có phòng riêng: khách phải join lại; thứ tự không chuyển tiếp giữa các đợt (OD-8 trong [technical-design.md](technical-design.md)) |
| Exception Flow | Không đủ tư cách → 403 `WRM_NOT_ELIGIBLE` (`reason` ∈ `INVALID_PRESALE_CODE`, `NOT_MEMBER`, `POLICY_EXCLUDED`), không tạo entry; nhập sai mã quá 5 lần/10 phút → 429 `WRM_RATE_LIMITED`; MOD-16 không phản hồi khi kiểm tư cách → 503 `WRM_TEMPORARILY_UNAVAILABLE` (fail-closed); tạo room thứ hai cho cùng đợt → 409 `WRM_ROOM_ALREADY_EXISTS` |
| Validation | `salesPhaseId` thuộc `performanceId`; `presaleCode` 4–32 ký tự; xem [validations.md](validations.md) |
| Permissions | PERM-WRM-001, PERM-WRM-006 |
| Màn hình liên quan | SCR-WRM-003 (danh sách phòng theo đợt), SCR-WRM-001 (ô nhập mã mời, thông báo không đủ tư cách) |
| API dự kiến | API-WRM-001 (body `presaleCode`), API-WRM-006 (phòng của đợt hiện tại), API-WRM-007, API-WRM-017; gọi nội bộ API-FAE-021 |
| Dependencies | MOD-02 EVT (`sales_phases`, `catalog.sales_phase.opened/closed`), MOD-16 FAE (tư cách thành viên/policy, Phase 4), MOD-01 ACC |
| Priority | Phase 2 (theo đợt, mã mời); hàng đợi thành viên kích hoạt khi MOD-16 sẵn sàng (Phase 4) |
| Acceptance Criteria | AC-WRM-027, AC-WRM-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-WRM-018 — Thời gian chờ tối đa

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thời gian chờ tối đa (Maximum Wait Time) |
| Mô tả | Organizer/Operator đặt `max_wait_minutes` cho room (null = không giới hạn; 30–720). Thời gian chờ của entry chỉ tính khi room đang tiếp nhận — trừ thời gian `PAUSED` và thời gian dừng tiếp nhận (`SOLD_OUT`, `OVERLOAD`, `ORDERING_PENDING`, `POLICY_PAUSED`). Trước `queue.max_wait_warning_minutes` (5) phút khách nhận cảnh báo; quá hạn → `EXPIRED` (`MAX_WAIT_EXCEEDED`). Khi join, nếu cận dưới ETA > `max_wait_minutes`, response có `likelyExceedsMaxWait = true` để UI báo trước. |
| Mục đích | Không giữ khách chờ vô thời hạn khi gần như không còn cơ hội; giải phóng kết nối WS. |
| Actor | Organizer, Operator (cấu hình); System (expiry job); Customer, Guest |
| Điều kiện trước | Room có `max_wait_minutes` khác null; entry `WAITING` |
| Điều kiện sau | Entry `EXPIRED` + outbox `queue.entry.expired` (`endReason=MAX_WAIT_EXCEEDED`); WS `queue.entry_expired` |
| Input | `max_wait_minutes`; `queue_rooms.halted_seconds_total`; `queue_entries.halted_seconds_at_join` |
| Output | `maxWaitDeadlineEstimate` trong API-WRM-002; `likelyExceedsMaxWait` trong API-WRM-001 |
| Business Rules | BR-WRM-030, BR-WRM-033 |
| Main Flow | 1. Expiry job (10 giây) tính `waited = now − joined_at − (room.halted_seconds_total − entry.halted_seconds_at_join)` → 2. `waited ≥ max − warning` → WS `queue.max_wait_warning` + outbox `queue.entry.max_wait_warned` (MOD-14 gửi `WRM_MAX_WAIT_WARNING`, một lần) → 3. `waited ≥ max` → `EXPIRED` |
| Alternative Flow | A1. Operator tăng `max_wait_minutes` khi phòng chạy → áp dụng ngay cho mọi entry đang chờ. A2. Entry đã recall (FEAT-WRM-014) giữ `joined_at` gốc. A3. Entry `SKIPPED` không xét chờ tối đa (đã có `recall_deadline`) |
| Exception Flow | Giảm `max_wait_minutes` khi room `OPEN/PAUSED` → 409 `WRM_CONFIG_LOCKED` |
| Validation | `maxWaitMinutes` null hoặc 30–720 |
| Permissions | PERM-WRM-006 |
| Màn hình liên quan | SCR-WRM-003, SCR-WRM-004 (panel tham số), SCR-WRM-001 (banner cảnh báo) |
| API dự kiến | API-WRM-007, API-WRM-008, API-WRM-001, API-WRM-002; WS `queue.max_wait_warning` |
| Dependencies | FEAT-WRM-004, FEAT-WRM-013 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-WRM-029 |
| Implementation Status | ⬜ Not Started (Planned) |

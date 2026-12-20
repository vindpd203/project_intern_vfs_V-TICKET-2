# MOD-14 OPS — UI/UX

> Giao diện của MOD-14 thuộc 3 portal (đặc tả v2 §VIII, [spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)):
> 1. **Màn hình trong ứng dụng** — SCR-OPS-NNN, đặc tả dưới đây: Operations Center `/ops/system/...` (ROLE-07, Admin/Super Admin chỉ đọc), Admin Portal `/admin/system/...` và `/admin/notifications` (ROLE-09/10), Customer Portal `/me/notifications` và trang bảo trì (mọi người dùng). Chuông thông báo và banner bảo trì là **component toàn cục** của cả 6 portal.
> 2. **Dashboard công cụ ngoài** (Grafana, Alertmanager, GitHub Actions) cho đội kỹ thuật — không phải SCR, chỉ liệt kê ở §4; cấu hình tại [monitoring.md](../../16-devops/monitoring.md).
>
> Design system và bố cục: [operations-center.md](../../12-ui-ux/operations-center.md), [administration-portal.md](../../12-ui-ux/administration-portal.md), [customer-portal.md](../../12-ui-ux/customer-portal.md). Trạng thái mọi màn hình: **⬜ Not Started (Planned)**.
> Route cũ `/ops/system-health`, `/ops/jobs`, `/ops/jobs/:jobId` (vòng 1) được thay bằng `/ops/system/...` để gom nhóm màn hình hệ thống trong Operations Center.

## 1. Tổng hợp

| SCR | Portal | Route | Tên | Roles | API | Phase |
|---|---|---|---|---|---|---|
| SCR-OPS-001 | Operations Center | `/ops/system/health` | System Health | Operator, Admin, Super Admin | API-OPS-003, WS `ops.health_changed` | Phase 1 |
| SCR-OPS-002 | Operations Center | `/ops/system/jobs` | Background Jobs | Operator, Super Admin | API-OPS-005, API-OPS-008 | Phase 2 |
| SCR-OPS-003 | Operations Center | `/ops/system/jobs/:jobId` | Job Detail | Operator, Super Admin | API-OPS-006, API-OPS-007 | Phase 2 |
| SCR-OPS-004 | Operations Center | `/ops/system/dashboard` | Operations Dashboard | Operator, Admin, Super Admin | API-OPS-009 | Phase 2 → Phase 5 |
| SCR-OPS-005 | Operations Center | `/ops/system/notifications` | Notification Deliveries | Operator, Super Admin | API-OPS-027, API-OPS-028 | Phase 2 |
| SCR-OPS-006 | Operations Center | `/ops/system/recovery` | Recovery Runs | Operator, Admin, Super Admin | API-OPS-029 | Phase 5 |
| SCR-OPS-007 | Admin Portal | `/admin/system/feature-flags` | Feature Flags | Admin, Super Admin | API-OPS-010, API-OPS-011 | Phase 2 |
| SCR-OPS-008 | Admin Portal | `/admin/system/maintenance` | Maintenance Windows | Admin, Super Admin | API-OPS-013..016 | Phase 2 |
| SCR-OPS-009 | Admin Portal | `/admin/system/limits` | System Limits | Admin (xem), Super Admin | API-OPS-018, API-OPS-019 | Phase 2 |
| SCR-OPS-010 | Admin Portal | `/admin/notifications` | Notification Templates | Admin, Super Admin | API-OPS-020 | Phase 1 (xem) → Phase 2 |
| SCR-OPS-011 | Admin Portal | `/admin/notifications/:templateCode` | Template Editor | Admin, Super Admin | API-OPS-020..023 | Phase 2 |
| SCR-OPS-012 | Customer Portal | `/me/notifications` | Notification Inbox | Mọi người dùng đã đăng nhập | API-OPS-024..026, WS `notification.created` | Phase 1 → Phase 2 |
| SCR-OPS-013 | Customer Portal (hiển thị trên cả 6 portal) | `/maintenance` | Maintenance Page | Mọi người dùng, kể cả Guest | API-OPS-017, WS `system.maintenance_changed` | Phase 2 |

Operator, Admin truy cập Admin Portal/Operations Center qua guard FEAT-OPS-020 (MFA). Operator xem feature flag, bảo trì, giới hạn hệ thống ở chế độ chỉ đọc qua thẻ "Cấu hình vận hành" trên SCR-OPS-001 (PERM-OPS-004), không vào Admin Portal.

## 2. SCR-OPS-001 — System Health

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/health` |
| Mục đích | Trả lời trong 5 giây: "hệ thống có đang làm khách mất ghế/không giữ được ghế không?" |
| Entry points | Menu Ops Center; banner cảnh báo P1 toàn cục; link từ màn hình incident MOD-12 |
| Layout | Hàng 1: trạng thái tổng (UP/DEGRADED/DOWN) + thời điểm cập nhật + badge cửa sổ bảo trì sắp tới. Hàng 2: thẻ thành phần (Database, Worker, Outbox Relay, Redis, Job queues, Notification deliveries `FAILED` 1 giờ). Hàng 3: chỉ số (hold success rate 5 phút, hold expiry rate 1 giờ, queue admission rate, API p95). Hàng 4: bảng cảnh báo active. Hàng 5 (thu gọn): "Cấu hình vận hành" chỉ đọc — kill switch đang tắt, cửa sổ bảo trì, giới hạn đã đổi trong 24 giờ (PERM-OPS-004) |
| Components | `StatusBadge` (màu + chữ + icon — không chỉ dựa vào màu), `MetricTile` có sparkline 30 phút, `AlertTable` |
| Data | API-OPS-003 poll 10 giây + WS `ops.health_changed` đẩy tức thì |
| Actions | Click thẻ Job queues → SCR-OPS-002 lọc queue; click thẻ Notification deliveries → SCR-OPS-005 lọc `FAILED`; "Xem dashboard" → SCR-OPS-004; click cảnh báo → mở runbook (tab mới); "Mở Grafana" chỉ hiện với người dùng có cấu hình link (không cấp quyền Grafana) |
| Loading | Skeleton thẻ; giữ bố cục cố định để không nhảy layout |
| Empty | Không có cảnh báo active → "Không có cảnh báo đang hoạt động" |
| Error | API lỗi → banner vàng "Không lấy được trạng thái lúc HH:mm:ss", hiển thị số liệu lần cuối kèm nhãn "cũ" |
| Success | Mọi thành phần UP → badge xanh "Hoạt động bình thường" |
| Disabled | Thẻ Redis hiện "Không sử dụng" khi `REDIS_ENABLED=false` |
| Permission | Thiếu PERM-OPS-001 → trang 403 chuẩn; Admin không thấy link sang SCR-OPS-002 |
| Responsive | Desktop ưu tiên (màn hình phòng vận hành); tablet 2 cột; mobile 1 cột chỉ trạng thái tổng + cảnh báo |
| Accessibility | Cập nhật trạng thái qua `aria-live="polite"`; P1 dùng `aria-live="assertive"` |

## 3. SCR-OPS-002 — Background Jobs

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/jobs` |
| Mục đích | Tìm job FAILED/DEAD và hàng đợi bị tắc |
| Entry points | SCR-OPS-001; cảnh báo `JobDeadLettered` |
| Layout | Trên: bảng tóm tắt queue (API-OPS-008). Dưới: bảng job có bộ lọc `queue`, `state`, khoảng thời gian; phân trang cursor |
| Inputs | Bộ lọc (select queue, multi-select state, date range) — lưu trên query string để chia sẻ link |
| Actions | Click dòng → SCR-OPS-003 |
| Validation | `to ≥ from`; khoảng tối đa 7 ngày |
| Loading / Empty / Error | Skeleton bảng / "Không có job khớp bộ lọc" / banner lỗi + nút thử lại |
| Permission | Thiếu PERM-OPS-002 → 403 |
| Responsive | Bảng cuộn ngang trên tablet; mobile không hỗ trợ thao tác (chỉ xem) |

## 4. SCR-OPS-003 — Job Detail

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/jobs/:jobId` |
| Mục đích | Hiểu vì sao job lỗi và retry có kiểm soát |
| Layout | Thông tin job; `lastError` (khối monospace, có nút sao chép); payload đã lọc; `correlationId` (nút sao chép để tra log); lịch sử retry thủ công |
| Actions | **Retry** → dialog nhập lý do (10–500 ký tự) → API-OPS-007 |
| Validation | Đếm ký tự lý do; nút xác nhận disabled khi chưa hợp lệ |
| Disabled | Nút Retry disabled kèm tooltip khi `state ∉ {FAILED, DEAD}` hoặc `manualRetryAllowed=false` ("Queue này không cho retry thủ công — liên hệ đội kỹ thuật") hoặc thiếu PERM-OPS-003 |
| Success | Toast "Đã đưa job vào hàng đợi", trạng thái đổi `QUEUED`, tự refresh đến khi kết thúc |
| Error | 409 → "Job đã được xử lý bởi người khác, đã tải lại"; 422 → thông báo queue cấm retry |
| Navigation | Breadcrumb Ops Center › Hệ thống › Jobs › `jobId` |

## 5. Dashboard công cụ ngoài (đội kỹ thuật, ngoài RBAC)

| Dashboard | Nội dung chính | Người dùng |
|---|---|---|
| Sale Opening | Hold success rate, seat conflict/s, queue admission rate, API p95/p99 theo route, DB connections, WS connections | `on-call`, `infra-admin` |
| Jobs & Outbox | Queue depth, oldest job age, DEAD count, outbox lag | `on-call` |
| PostgreSQL | Connections, lock waits, slow queries, replication/WAL archive status | `infra-admin` |
| Backup | Tuổi backup VERIFIED gần nhất, kết quả kiểm chứng hằng đêm | `infra-admin` |
| CI | Thời lượng pipeline, tỷ lệ flaky (GitHub Actions insights) | `developer` |

Chi tiết panel và truy vấn: [monitoring.md §7](../../16-devops/monitoring.md#7-dashboards).

## 6. SCR-OPS-004 — Operations Dashboard

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/dashboard` |
| Mục đích | Xác định nút thắt (API, DB, Redis, hàng đợi, edge) trong cửa sổ mở bán (FEAT-OPS-018) |
| Roles | Operator; Admin, Super Admin (chỉ đọc — màn hình không có hành động ghi) |
| Entry points | Menu Ops Center › Hệ thống; nút "Xem dashboard" trên SCR-OPS-001; link trong cảnh báo |
| Layout | Thanh trên: chọn `range` (15m/1h/6h/24h), thời điểm cập nhật, nút làm mới. Lưới 5 nhóm panel thu gọn được: API (RPS, 4xx/5xx, p95/p99 theo nhóm route), Database (kết nối/tối đa, lock wait, truy vấn chậm, tuổi WAL archive), Redis (ẩn khi tắt), Hàng đợi (queue depth, tuổi job cũ nhất, DEAD, outbox lag, người chờ + admission rate phòng chờ), Edge (upstream ready, request bị 429) |
| Components | `TimeSeriesPanel` (đường ngưỡng warn/critical), `StatusBadge`, `RangeSelector` |
| Data | API-OPS-009 cho từng nhóm; tự làm mới 30 giây (đề xuất) |
| Inputs | `range` (lưu trên query string) |
| Actions | Click panel vượt ngưỡng → SCR-OPS-001/SCR-OPS-002 hoặc runbook |
| Validation | Chỉ cho chọn `range` trong danh sách |
| Loading / Empty | Skeleton theo panel / "Chưa có nguồn số liệu" khi stack observability chưa bật |
| Error | 503 → banner vàng "Số liệu cũ lúc HH:mm:ss", giữ dữ liệu cũ |
| Success | Panel trong ngưỡng hiển thị màu trung tính + chữ "Bình thường" |
| Disabled | Nhóm Redis hiển thị "Không sử dụng" khi `REDIS_ENABLED=false` |
| Permission | Thiếu PERM-OPS-001 → 403 chuẩn |
| Responsive | Desktop 2–3 cột; tablet 1 cột; mobile chỉ danh sách panel vượt ngưỡng |
| Accessibility | Mỗi panel có bảng số liệu thay thế (toggle "Xem dạng bảng"); trạng thái bằng màu + chữ + icon |
| Navigation | Breadcrumb Ops Center › Hệ thống › Dashboard |

## 7. SCR-OPS-005 — Notification Deliveries

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/notifications` |
| Mục đích | Tìm thông báo gửi thất bại và gửi lại có kiểm soát (FEAT-OPS-026) |
| Roles | Operator, Super Admin |
| Entry points | Thẻ Notification deliveries trên SCR-OPS-001; cảnh báo tỷ lệ `FAILED`; yêu cầu hỗ trợ (MOD-09) có link kèm `recipientUserId` |
| Layout | Trên: tóm tắt theo kênh (SENT/FAILED/SKIPPED 24 giờ). Dưới: bảng delivery (loại, kênh, địa chỉ đã che, trạng thái, số lần thử, số lần gửi lại, mã lỗi, thời điểm); panel chi tiết bên phải |
| Inputs | Bộ lọc `status`, `channel`, `type`, khoảng thời gian (≤ 7 ngày), `recipientUserId`; checkbox chọn nhiều |
| Actions | "Gửi lại" (một hoặc nhiều, ≤ 100) → dialog lý do 10–500 ký tự → API-OPS-028 |
| Validation | Đếm ký tự lý do; khoảng ngày ≤ 7 ngày |
| Loading / Empty / Error | Skeleton bảng / "Không có delivery khớp bộ lọc" / banner lỗi + thử lại |
| Success | Toast "Đã đưa N thông báo vào hàng gửi lại"; dòng chuyển `PENDING` |
| Disabled | Nút "Gửi lại" disabled khi trạng thái ≠ `FAILED`, đã gửi lại 3 lần, hoặc thiếu PERM-OPS-013 (tooltip nêu lý do) |
| Permission | Thiếu PERM-OPS-012 → 403; mở chi tiết ghi audit |
| Responsive | Desktop; tablet cuộn ngang; mobile chỉ xem |
| Navigation | Breadcrumb Ops Center › Hệ thống › Thông báo |

## 8. SCR-OPS-006 — Recovery Runs

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center — `/ops/system/recovery` |
| Mục đích | Xem lịch sử kiểm chứng, diễn tập, khôi phục thật và RTO/RPO **đo được** (FEAT-OPS-025) |
| Roles | Operator, Admin, Super Admin (chỉ đọc) |
| Entry points | Menu Ops Center › Hệ thống; link từ báo cáo sự cố |
| Layout | Trên: biểu đồ cột RTO theo lần chạy (chỉ các lần có số đo), RPO tương ứng. Dưới: bảng `recovery_runs` (loại, kịch bản, trạng thái, các mốc, RTO, RPO, số vi phạm invariant, `schemaVersion`) |
| Inputs | Lọc `type`, `status`, khoảng thời gian |
| Actions | Mở chi tiết (timeline mốc thời gian); link tới DR plan trong repo |
| Loading / Empty | Skeleton / "Chưa có lần phục hồi nào được ghi nhận" — **không** hiển thị số ước lượng |
| Error | Banner lỗi + thử lại |
| Permission | Thiếu PERM-OPS-014 → 403 |
| Responsive | Desktop/tablet; mobile chỉ bảng |
| Navigation | Breadcrumb Ops Center › Hệ thống › Phục hồi |

## 9. SCR-OPS-007 — Feature Flags

| Mục | Nội dung |
|---|---|
| Portal / Route | Admin Portal — `/admin/system/feature-flags` |
| Mục đích | Bật/tắt tính năng theo phase và kill switch (FEAT-OPS-022) |
| Roles | Admin, Super Admin |
| Entry points | Menu Admin › Hệ thống |
| Layout | Bảng cờ: key, mô tả, loại (`RELEASE`/`KILL_SWITCH`), module sở hữu, giá trị hiện tại (toggle), mặc định, công khai, cập nhật lần cuối (người, thời điểm) |
| Inputs | Lọc module, loại; toggle; dialog lý do |
| Actions | Toggle → dialog xác nhận hiển thị tác động ("Tắt `recommendation.enabled`: trang chọn ghế không hiển thị đề xuất") + lý do → API-OPS-011 |
| Validation | Lý do 10–500 ký tự |
| Loading / Empty / Error | Skeleton / "Không có cờ khớp bộ lọc" / 409 → "Cờ vừa được người khác đổi, đã tải lại" |
| Success | Toast + dòng cập nhật thời điểm và người đổi |
| Disabled | Toggle disabled khi thiếu PERM-OPS-005 |
| Permission | Thiếu PERM-OPS-004 → 403; thiếu MFA → trang hướng dẫn bật 2FA (MOD-01) |
| Responsive | Desktop/tablet |
| Navigation | Breadcrumb Admin › Hệ thống › Feature flags |

## 10. SCR-OPS-008 — Maintenance Windows

| Mục | Nội dung |
|---|---|
| Portal / Route | Admin Portal — `/admin/system/maintenance` |
| Mục đích | Lên lịch, hủy, kết thúc cửa sổ bảo trì (FEAT-OPS-023) |
| Roles | Admin (cửa sổ báo trước), Super Admin (kể cả khẩn cấp) |
| Entry points | Menu Admin › Hệ thống; runbook khôi phục |
| Layout | Lịch tuần hiển thị cửa sổ bảo trì chồng với sales phase của mọi suất diễn (lấy từ MOD-02); bảng cửa sổ theo trạng thái; form tạo ở drawer |
| Inputs | Tiêu đề, thông điệp cho người dùng (xem trước banner), phạm vi `READ_ONLY`/`FULL`, `startsAt`, `endsAt` (nhập giờ `Asia/Ho_Chi_Minh`, lưu UTC), lý do, checkbox "Khẩn cấp" (chỉ Super Admin) |
| Actions | Tạo → API-OPS-014; Hủy (SCHEDULED) → API-OPS-015; Kết thúc sớm (ACTIVE) → API-OPS-016 |
| Validation | `endsAt > startsAt`; báo trước ≥ 24 giờ nếu không khẩn cấp; cảnh báo trực tiếp khi khoảng chọn đè sales phase |
| Loading / Empty / Error | Skeleton / "Chưa có cửa sổ bảo trì" / 409 → liệt kê suất diễn bị trùng kèm link sang màn hình suất diễn của MOD-02 |
| Success | Toast "Đã lên lịch, người dùng sẽ được thông báo" |
| Disabled | Checkbox "Khẩn cấp" ẩn với Admin; nút Hủy ẩn khi `ACTIVE` |
| Permission | PERM-OPS-004 xem, PERM-OPS-006 thao tác |
| Responsive | Desktop/tablet |
| Navigation | Breadcrumb Admin › Hệ thống › Bảo trì |

## 11. SCR-OPS-009 — System Limits

| Mục | Nội dung |
|---|---|
| Portal / Route | Admin Portal — `/admin/system/limits` |
| Mục đích | Xem và điều chỉnh giới hạn nền tảng, gồm giá trị rate limit (FEAT-OPS-024, FEAT-OPS-019) |
| Roles | Admin (chỉ xem), Super Admin |
| Entry points | Menu Admin › Hệ thống |
| Layout | Bảng nhóm theo tiền tố (`platform.*`, `ratelimit.*`, `notification.*`, `upload.*`): khóa, mô tả, giá trị, đơn vị, khoảng an toàn, module sở hữu, lần đổi cuối; lịch sử thay đổi ở panel |
| Inputs | Giá trị số, lý do |
| Actions | Sửa → xem trước tác động (số cấu hình cấp sự kiện vượt trần mới) → xác nhận → API-OPS-019 |
| Validation | Giá trị trong `[min, max]` (FE + BE); lý do 10–500 ký tự |
| Loading / Empty / Error | Skeleton / — / 422 hiển thị khoảng hợp lệ; 409 tải lại |
| Success | Toast + lịch sử cập nhật |
| Disabled | Ô sửa chỉ hiện với PERM-OPS-007 |
| Permission | PERM-OPS-004 xem; PERM-OPS-007 sửa |
| Responsive | Desktop/tablet |
| Navigation | Breadcrumb Admin › Hệ thống › Giới hạn |

## 12. SCR-OPS-010 — Notification Templates

| Mục | Nội dung |
|---|---|
| Portal / Route | Admin Portal — `/admin/notifications` |
| Mục đích | Danh mục mẫu thông báo theo loại/kênh/module (FEAT-OPS-028) |
| Roles | Admin, Super Admin (Operator xem qua API, không có màn hình Admin Portal) |
| Entry points | Menu Admin › Thông báo |
| Layout | Bảng: template code, loại, module sở hữu, kênh, locale, phiên bản `ACTIVE`, số bản nháp, bắt buộc/không |
| Inputs | Lọc module, loại, kênh |
| Actions | Click dòng → SCR-OPS-011 |
| Loading / Empty / Error | Skeleton / "Chưa có template — module chưa đăng ký" / banner lỗi |
| Permission | PERM-OPS-008 |
| Responsive | Desktop/tablet |
| Navigation | Breadcrumb Admin › Thông báo |

## 13. SCR-OPS-011 — Template Editor

| Mục | Nội dung |
|---|---|
| Portal / Route | Admin Portal — `/admin/notifications/:templateCode` |
| Mục đích | Tạo phiên bản, xem trước, kích hoạt mẫu thông báo |
| Roles | Admin, Super Admin |
| Entry points | SCR-OPS-010 |
| Layout | Tab theo kênh; cột trái: danh sách phiên bản (ACTIVE/DRAFT/RETIRED, người tạo, thời điểm); giữa: editor subject/body với chèn biến từ danh sách cho phép; phải: xem trước đã render với dữ liệu mẫu |
| Inputs | Subject (email/push), body, chọn dữ liệu mẫu |
| Actions | "Tạo phiên bản từ bản này" → API-OPS-021; "Xem trước" → API-OPS-023; "Kích hoạt" → xác nhận kèm diff → API-OPS-022 |
| Validation | Độ dài theo validations §7; biến lạ được gạch đỏ ngay trong editor |
| Loading / Empty / Error | Skeleton / — / 422 đánh dấu biến sai; 409 → "Đã có phiên bản mới hơn được kích hoạt" |
| Success | Toast "Phiên bản N đã kích hoạt"; phiên bản cũ chuyển RETIRED |
| Disabled | Phiên bản ACTIVE/RETIRED chỉ đọc; nút Kích hoạt chỉ hiện với DRAFT và PERM-OPS-009 |
| Permission | PERM-OPS-008 xem; PERM-OPS-009 tạo/kích hoạt |
| Responsive | Desktop (editor cần màn hình rộng) |
| Navigation | Breadcrumb Admin › Thông báo › `templateCode` |

## 14. SCR-OPS-012 — Notification Inbox

| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal — `/me/notifications`; chuông + dropdown 5 thông báo mới nhất trên header của cả 6 portal (portal khác mở danh sách dạng panel) |
| Mục đích | Xem, lọc, đánh dấu đã đọc thông báo của chính mình (FEAT-OPS-029) |
| Roles | Mọi người dùng đã đăng nhập (ROLE-02..ROLE-10) |
| Entry points | Chuông trên header; link trong email ("Xem trong ứng dụng") |
| Layout | Tab "Tất cả" / "Chưa đọc"; bộ lọc loại (Mở bán, Hàng chờ, Giữ ghế, Thanh toán, Vé, Thay đổi sự kiện, Hoàn tiền, Chuyển nhượng, Tài khoản, Hệ thống); danh sách theo ngày, mục chưa đọc in đậm có chấm |
| Components | `NotificationItem` (icon loại, tiêu đề, đoạn tóm tắt, thời gian tương đối), `NotificationBell` (badge số chưa đọc, tối đa hiển thị "99+") |
| Data | API-OPS-024 (cursor, tải thêm khi cuộn); WS `notification.created`; fallback poll 60 giây |
| Actions | Click mục → API-OPS-025 + điều hướng deep link; "Đánh dấu tất cả đã đọc" → API-OPS-026 |
| Loading / Empty / Error | Skeleton 5 dòng / "Bạn chưa có thông báo nào" / banner lỗi + thử lại |
| Success | Badge giảm ngay (optimistic), hoàn tác nếu API lỗi |
| Permission | Chưa đăng nhập → chuyển trang đăng nhập (MOD-01) |
| Responsive | Mobile-first: danh sách toàn màn hình; desktop: dropdown 360 px + trang đầy đủ |
| Accessibility | Chuông có `aria-label` "Thông báo, N chưa đọc"; thông báo mới qua `aria-live="polite"`; điều hướng bàn phím trong dropdown |
| Navigation | Customer Portal › Tài khoản › Thông báo |

## 15. SCR-OPS-013 — Maintenance Page và banner bảo trì

| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal — `/maintenance` (frontend chuyển tới khi nhận 503 `OPS_MAINTENANCE_MODE` với phạm vi `FULL`); banner toàn cục trên 6 portal khi có cửa sổ `SCHEDULED` trong 48 giờ hoặc `ACTIVE` với phạm vi `READ_ONLY` |
| Mục đích | Cho người dùng biết hệ thống đang/sắp bảo trì, khi nào trở lại, thao tác nào bị tạm khóa (FEAT-OPS-023) |
| Roles | Mọi người dùng, kể cả Guest |
| Entry points | Tự động (API-OPS-017 khi tải ứng dụng, WS `system.maintenance_changed`, phản hồi 503) |
| Layout | Trang: tiêu đề, thông điệp do Admin nhập, thời gian dự kiến kết thúc (giờ Việt Nam), nút "Thử lại"; banner: một dòng, có nút đóng (ẩn trong phiên) với `SCHEDULED`, không đóng được với `ACTIVE` |
| Actions | "Thử lại" gọi API-OPS-017; khi cửa sổ kết thúc, tự quay lại trang trước |
| Disabled | Trong `READ_ONLY`, nút "Giữ ghế", "Thanh toán", "Chuyển nhượng" disabled kèm tooltip "Tạm khóa do bảo trì đến HH:mm" |
| Error | API-OPS-017 lỗi → hiển thị thông điệp chung "Hệ thống đang bảo trì" |
| Responsive | Mobile/desktop |
| Accessibility | Banner `role="status"`; trang dùng heading rõ ràng, không chỉ dựa vào hình minh họa |

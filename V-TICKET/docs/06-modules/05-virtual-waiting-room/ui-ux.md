# Đặc tả UI/UX — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Portal liên quan: [customer-portal.md](../../12-ui-ux/customer-portal.md), [organizer-portal.md](../../12-ui-ux/organizer-portal.md), [operations-center.md](../../12-ui-ux/operations-center.md), [administration-portal.md](../../12-ui-ux/administration-portal.md). Mọi màn hình: **⬜ Not Started (Planned)**.

Route theo 6 portal của đặc tả v2 ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md)). Cột Phase thay nhãn MVP/P1 cũ.

| SCR | Tên | Portal | Route | Roles | Phase |
|---|---|---|---|---|---|
| SCR-WRM-001 | Phòng chờ | Customer Portal | `/events/:eventSlug/performances/:performanceId/queue` | Guest, Customer | Phase 2 |
| SCR-WRM-002 | Đến lượt bạn | Customer Portal | `/events/:eventSlug/performances/:performanceId/queue/admitted` | Customer (Guest → đăng nhập) | Phase 2 |
| SCR-WRM-003 | Cấu hình phòng chờ | Organizer Portal | `/organizer/events/:eventId/performances/:performanceId/queue` | Organizer, Operator | Phase 2 |
| SCR-WRM-004 | Dashboard hàng đợi (vận hành) | Operations Center | `/ops/queues/:roomId` | Operator; Analyst, Admin, Super Admin (chỉ đọc) | Phase 2 |
| SCR-WRM-005 | Entry và tín hiệu bất thường | Operations Center | `/ops/queues/:roomId/entries` | Operator; Admin, Super Admin (chỉ đọc) | Phase 2 |
| SCR-WRM-006 | Chính sách hàng đợi nền tảng | Admin Portal | `/admin/settings/queue` | Super Admin | Phase 2 |
| SCR-WRM-007 | Dashboard hàng đợi của suất diễn (chỉ đọc) | Organizer Portal | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` | Organizer | Phase 2 |

## SCR-WRM-001 — Phòng chờ

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Cho khách biết vị trí, ETA, trạng thái bán; giữ khách ở một trang nhẹ thay vì refresh |
| Entry points | Nút "Mua vé" ở trang sự kiện khi API-WRM-006 trả `enabled=true`; link khôi phục sau khi đóng tab |
| Layout | Header sự kiện (tên, suất, giờ, tên đợt mở bán nếu có) · Khối trung tâm: số thứ tự lớn, mã hàng đợi `7K3D-9QXA` (nút sao chép, ghi chú "đọc mã này cho bộ phận hỗ trợ"), "Khoảng N người phía trước", thanh tiến độ, ETA "khoảng 24–39 phút" · Nút "Bật thông báo khi đến lượt" (xin quyền Web Notification) · Ghi chú quy tắc (không mở nhiều tab, giữ trang mở) · Nút "Rời hàng đợi" |
| Components | `QueueStatusCard`, `QueueCodeChip`, `ProgressBar` (dựa `head/queueNumber`), `EtaBadge`, `ConnectionBanner`, `ConfirmDialog`, `TurnMissedPanel`, `MaxWaitBanner`, `EligibilityForm` |
| Data | API-WRM-001, API-WRM-002, API-WRM-016, WS `queue.position_updated`, `queue.room_status_changed`, `queue.session_replaced`, `queue.turn_missed`, `queue.max_wait_warning`, `queue.entry_expired` |
| Actions | Rời hàng đợi (xác nhận) → API-WRM-003; "Xếp hàng lại" khi entry kết thúc; "Quay lại hàng" khi `SKIPPED` → API-WRM-016; nhập mã mời (đợt `PRESALE_CODE`) → API-WRM-001 |
| Validation | Mã mời 4–32 ký tự (đợt `PRESALE_CODE`); ngoài ra chỉ có xác nhận |
| Loading | Skeleton số thứ tự; "Đang vào phòng chờ…" |
| Empty | Không áp dụng |
| Error | 429: "Hệ thống đang đông, tự thử lại sau N giây" (đếm ngược, không cần bấm); 503: tương tự với jitter; `WRM_ROOM_CLOSED`: "Đợt bán đã kết thúc"; `WRM_NOT_ELIGIBLE`: "Đợt này dành cho thành viên/người có mã mời. Đợt công khai mở lúc {giờ}"; `WRM_RECALL_NOT_ALLOWED`: "Đã hết thời gian quay lại hàng" + "Xếp hàng lại"; `EXPIRED` (`MAX_WAIT_EXCEEDED`): "Đã hết thời gian chờ tối đa của đợt bán" |
| Success | Nhận `queue.admitted` → chuyển SCR-WRM-002 + âm báo/rung (nếu được phép) |
| Disabled | Room `PAUSED`: thanh tiến độ xám, "Tạm dừng tiếp nhận — vị trí của bạn được giữ"; `SOLD_OUT`: "Tạm hết vé. Vé có thể được trả lại — bạn có thể tiếp tục chờ hoặc rời"; `OVERLOAD`: "Hệ thống đang quá tải — vị trí của bạn được giữ"; `orderingPending`: "Thứ tự sẽ được xếp ngẫu nhiên lúc {giờ} — đến sớm không ảnh hưởng thứ tự" (ẩn vị trí/ETA) |
| Skipped | Entry `SKIPPED`: "Bạn đã lỡ lượt", đếm ngược tới `recallDeadline`, nút chính "Quay lại hàng" (còn `recallsRemaining` lần); hết lượt → chỉ "Xếp hàng lại" |
| Max wait | `queue.max_wait_warning`: banner vàng "Còn khoảng 5 phút chờ tối đa"; join với `likelyExceedsMaxWait=true`: cảnh báo trước khi xác nhận vào hàng |
| Permission state | Phiên bị thay thế: "Hàng đợi đang mở ở tab/thiết bị khác" + nút "Dùng tab này" (join lại với `clientSessionId` mới) |
| Pre-open | Room `SCHEDULED`: đếm ngược tới `opensAt`, nút join disabled |
| Responsive | Mobile-first (đa số người mua trên điện thoại); một cột; số thứ tự ≥ 32px |
| Accessibility | `aria-live="polite"` cho vị trí (giới hạn đọc 1 lần/30 giây), tương phản AA, không chỉ dựa màu |
| Navigation | → SCR-WRM-002; ← trang sự kiện; deep link từ thông báo (FEAT-WRM-013) |
| Reload | F5/mở lại tab: đọc `entryId` từ `sessionStorage`, nếu mất gọi lại API-WRM-001 (cùng danh tính → cùng entry) |

## SCR-WRM-002 — Đến lượt bạn

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Claim token và chuyển sang chọn ghế trước khi hết hạn |
| Entry points | WS `queue.admitted`; poll thấy `ADMITTED` |
| Layout | Thông báo "Đến lượt bạn!", đồng hồ đếm ngược tới `tokenExpiresAt` (tính theo giờ server), nút "Chọn ghế ngay" |
| Components | `CountdownTimer` (đồng bộ offset giờ server), `LoginGate` |
| Data | API-WRM-005 |
| Actions | Guest: đăng nhập/đăng ký (MOD-01) rồi tự claim; Customer: claim → điều hướng `bookingUrl` |
| Error | `WRM_TOKEN_EXPIRED`: "Lượt của bạn đã hết hạn" + "Xếp hàng lại"; `WRM_ENTRY_REJECTED_DUPLICATE`: "Tài khoản đã có lượt khác trong hàng — chuyển tới lượt đó" |
| Loading | Nút "Đang chuẩn bị…" |
| Success | Điều hướng trang chọn ghế của MOD-04 |
| Disabled | Nút disabled khi đang claim |
| Responsive | Một cột, đồng hồ nổi bật |
| Navigation | → trang chọn ghế (MOD-04); ← SCR-WRM-001 khi lỗi |

## SCR-WRM-003 — Cấu hình phòng chờ

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (Operator mở cùng route khi có permission) |
| Mục đích | Organizer bật/lên lịch phòng chờ cho performance |
| Entry points | Trang chi tiết performance trong Organizer portal |
| Layout | Danh sách đợt mở bán của suất (API-WRM-017): mỗi đợt có `queue_enabled` một thẻ phòng (trạng thái, tư cách, chế độ thứ tự) · Toggle "Bật phòng chờ" · Form: giờ mở phòng, bắt buộc đăng nhập, chế độ thứ tự (FIFO / Ưu tiên / Ngẫu nhiên trước giờ mở bán / Chính sách FAE khác + chọn policy MOD-16; chế độ chưa khả dụng hiển thị disabled kèm "cần Fair Access Engine"), thời gian chờ tối đa, tốc độ tiếp nhận (trong biên do Operator đặt), số phiên đồng thời, TTL token, grace mất kết nối · Khối trạng thái room + nút hành động theo trạng thái (Tạm dừng cấp lượt / Tiếp tục cấp lượt) · Link "Xem dashboard" → SCR-WRM-007 |
| Inputs | Xem [validations.md](validations.md) |
| Actions | Lưu (API-WRM-007/008), Lên lịch/Hủy lịch/Tạm dừng/Tiếp tục/Đóng (API-WRM-009), đổi tốc độ trong biên (API-WRM-010) |
| Validation | Inline: `opensAt < salesOpenAt` (room theo đợt: `< phase.startsAt`); tốc độ trong biên; chế độ ngoài FIFO bắt buộc chọn policy; `maxWaitMinutes` 30–720 |
| Disabled | Room `OPEN/PAUSED`: các trường khóa (BR-WRM-019, BR-WRM-033) hiển thị biểu tượng khóa + tooltip; `maxWaitMinutes` chỉ cho tăng |
| Error | 409 `WRM_VERSION_CONFLICT`: "Cấu hình đã bị người khác thay đổi — tải lại" |
| Permission state | Không có PERM-WRM-006 → chế độ chỉ đọc |
| Responsive | Desktop-first, form 2 cột ≥ 1024px |

## SCR-WRM-004 — Dashboard hàng đợi (vận hành)

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Theo dõi và điều tốc thời gian thực |
| Entry points | Operations Center danh sách phòng đang chạy; cảnh báo |
| Layout | KPI tiles: Đang chờ · Đã được vào (lũy kế) · Tiếp nhận/phút (tốc độ xử lý) · Phiên đang mở / `max_concurrent` · Thời gian chờ trung bình · Tỉ lệ bỏ hàng đợi · Phiên bất thường · Lỡ lượt / quay lại hàng · Token hết hạn · Chuyển đổi hold→order · ETA p50 · Request bị chặn · Bảo vệ quá tải (factor, lý do) · Biểu đồ lưu lượng truy cập (join/giây, poll/giây, kết nối WS, 429 — bucket 10 giây) · Biểu đồ đang chờ / tiếp nhận theo thời gian · Panel tham số vận hành: tốc độ (slider + ô số), chế độ `MANUAL/ADAPTIVE`, `max_concurrent`, grace, chờ tối đa, bật/tắt guard, nút Tạm dừng cấp lượt/Tiếp tục cấp lượt/Đóng (Operator) |
| Data | API-WRM-011, WS `queue.metrics_updated` |
| Actions | API-WRM-010, API-WRM-008 (tham số vận hành), API-WRM-009 — bắt buộc nhập lý do trong hộp thoại; trường khóa hiển thị disabled |
| Error | Số liệu trễ > 15 giây: banner vàng "Dữ liệu chậm"; adaptive/guard mất tín hiệu: banner đỏ; factor = 0: banner đỏ "Đã tự dừng cấp lượt do quá tải: {lý do}" |
| Permission state | Analyst/Admin/Super Admin: ẩn panel điều khiển. Organizer dùng SCR-WRM-007 (Organizer Portal) |
| Responsive | Desktop (màn hình vận hành) |

## SCR-WRM-005 — Entry và tín hiệu bất thường

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Xử lý entry trùng/lạm dụng có căn cứ |
| Entry points | Tile "Entry bị gắn cờ" trên SCR-WRM-004 |
| Layout | Ô bắt buộc `caseRef` trước khi tải dữ liệu · Ô tìm theo mã hàng đợi (`queueCode`) · Bảng: số thứ tự, mã hàng đợi, trạng thái, lý do kết thúc, số lần quay lại hàng, userRef (che), ipHash prefix, cờ, giờ join/tiếp nhận · Bộ lọc trạng thái/cờ · Cursor pagination |
| Actions | Loại entry (API-WRM-013) với `reasonCode` + mô tả |
| Empty | "Không có entry bị gắn cờ" |
| Permission state | Admin/Super Admin: không có nút Loại |
| Responsive | Desktop |

## SCR-WRM-006 — Chính sách hàng đợi nền tảng

| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Mục đích | Super Admin đặt hard cap và mặc định |
| Layout | Form các policy (BR-WRM-020, business-rules §3) + lịch sử thay đổi (từ audit) |
| Actions | Lưu (API-WRM-015) với lý do |
| Success | "Áp dụng cho phòng chờ tạo sau {thời điểm}" |
| Permission state | Không phải Super Admin → 403 page |

## SCR-WRM-007 — Dashboard hàng đợi của suất diễn (chỉ đọc)

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Route | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` |
| Mục đích | Ban tổ chức theo dõi hàng đợi các đợt bán của suất diễn mình mà không có điều khiển vận hành |
| Roles | Organizer (scope tổ chức) |
| Entry points | Link "Xem dashboard" trên SCR-WRM-003; trang chi tiết performance trong Organizer Portal |
| Layout | Bộ chọn phòng theo đợt (API-WRM-017) · KPI tiles như SCR-WRM-004 (đang chờ, đã được vào, tốc độ xử lý, thời gian chờ trung bình, tỉ lệ bỏ hàng đợi, phiên bất thường, trạng thái quá tải) · Biểu đồ lưu lượng truy cập · Link xuất báo cáo (khung báo cáo MOD-11) |
| Components | `KpiTile`, `TrafficChart`, `PhaseRoomSelector` |
| Data | API-WRM-017, API-WRM-011, WS `queue.metrics_updated` |
| Inputs | Bộ chọn phòng, khoảng thời gian (≤ 24 giờ) |
| Actions | Không có hành động ghi; đổi tốc độ trong biên thực hiện ở SCR-WRM-003 |
| Validation | Khoảng thời gian ≤ 24 giờ (`WRM_INVALID_RANGE`) |
| Loading | Skeleton tiles; biểu đồ placeholder |
| Empty | "Suất diễn chưa có phòng chờ" + link SCR-WRM-003 |
| Error | Phòng ngoài tổ chức → trang 404; số liệu trễ > 15 giây → banner "Dữ liệu chậm" |
| Success | Tiles cập nhật mỗi 5 giây |
| Disabled | Không áp dụng |
| Permission state | Không có PERM-WRM-009 → trang 403 |
| Responsive | Desktop-first; tablet xếp tiles 2 cột |
| Navigation | ← SCR-WRM-003; → báo cáo sự kiện (Organizer Portal) |
| APIs | API-WRM-011, API-WRM-017 |

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

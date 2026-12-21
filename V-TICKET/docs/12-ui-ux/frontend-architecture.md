# Frontend Architecture — V-TICKET 2.0

> Thiết kế kỹ thuật cho `V-TICKET/Frontend` (một SPA, 6 portal). Trạng thái: **Proposed** (Phase 3, 21/12/2026).
> Hiện trạng thật: `Frontend/src` mới là template Vite React + TS (`App.tsx` "Get started"); `package.json` chỉ có `react`, `react-dom` — chưa có router, TanStack Query, Zustand, Zod. Mọi con số hiệu năng dưới đây là **ước lượng có giả định**, chưa đo; PoC-03 chưa chạy.
> Thư viện: [technology-stack §3.1](../13-engineering/technology-stack.md#31-frontend-v-ticketfrontend). Điều hướng/guard: [navigation.md](navigation.md). Nguyên tắc UX: [design-principles.md](design-principles.md). Realtime: [websocket-events.md](../10-api/websocket-events.md). Cache: [caching-strategy.md](../08-system-design/caching-strategy.md).

## 1. Tổ chức mã nguồn

| Thư mục | Chứa | Quy tắc phụ thuộc |
|---|---|---|
| `src/app/` | `main.tsx`, router, providers (QueryClient, WS, auth), error boundary gốc | Được import mọi thứ |
| `src/portals/<portal>/` | `routes.tsx` (lazy) + layout/menu của portal (`customer`, `organizer`, `staff`, `finance`, `ops`, `admin`) | Chỉ ghép màn hình từ `features/` |
| `src/features/<context>/` | Màn hình, component, hook query/mutation, schema Zod của **một** bounded context (`booking`, `seat-map`, `catalog`, `identity`, `payment`, `ticket`, `queue`…) | Chỉ import `shared/` và `index.ts` của feature khác |
| `src/shared/api/` | `apiFetch`, `ApiError`, query key factory, idempotency helper | Không import `features/` |
| `src/shared/realtime/` | WS client, đăng ký room, đồng hồ server (`serverClock`) | Không import `features/` |
| `src/shared/ui/` | Component design system ([design-system.md](design-system.md)) | Không gọi API |

**Không** áp dụng Clean Architecture 4 lớp ở frontend (ADR-016 chỉ cho Backend): một feature là thư mục phẳng, tách lớp khi file > ~300 dòng. Seat map renderer là module TS thuần trong `features/seat-map/engine/` (không import React) để test bằng unit test và dùng lại ở Studio.

## 2. Routing

- React Router (Proposed), mỗi portal là một chunk lazy theo prefix (`/`, `/organizer`, `/staff`, `/finance`, `/ops`, `/admin`); route công khai chọn ghế `/events/:eventSlug/performances/:performanceId/seats` (UI-OD-01, [navigation §4.2](navigation.md#42-chuẩn-hóa-route-trước-khi-dựng-router)).
- Tải dữ liệu bằng TanStack Query trong component; **không** dùng thêm router loader (một cơ chế cache duy nhất).
- Guard G1–G5 theo [navigation §4](navigation.md#4-route-guard-và-redirect) chỉ để ẩn/chuyển hướng; trạng thái UI chọn ghế (`?seat=`, bộ lọc) nằm trên URL để deep link và quay lại không mất.

## 3. Phân loại state

| Loại | Công cụ | Ví dụ | Không được |
|---|---|---|---|
| Server state | TanStack Query | sự kiện, suất diễn, layout, hold hiện tại, đơn, vé, quyền `GET /me/permissions` (API-ACC-042) | Không sao chép vào Zustand |
| Trạng thái ghế realtime | Store thuần (vanilla, ngoài React) giữ mảng định kiểu theo chỉ số layout + `epoch`, `lastSeq` | 50.000 trạng thái ghế | Không để trong Query cache, không `setState` React mỗi delta |
| Client UI state | Zustand (slice nhỏ theo feature) | ghế đang chọn (ý định), viewport, bộ lọc, panel mở | Không giữ dữ liệu suy ra được từ server |
| Form state | State cục bộ component + Zod validate khi submit | thông tin người mua, cấu hình | Thư viện form (React Hook Form) chỉ thêm khi form Organizer/Studio > ~10 trường — quyết định mở FE-OD-02 |
| Auth state | Access token trong bộ nhớ (Zustand), refresh cookie httpOnly; refresh single-flight + `BroadcastChannel('vt-auth')` ([MOD-01 ui-ux](../06-modules/01-account-identity/ui-ux.md)) | — | Không lưu token vào `localStorage` |

## 4. Quyền trên giao diện

- `useCan('PERM-…', scope?)` đọc từ query `['me','permissions']`; dùng để **ẩn/vô hiệu** nút và menu. Backend luôn kiểm lại ([access-control](../05-roles-permissions/access-control.md)).
- 403 → trạng thái "không có quyền" của trang ([customer-portal §8](customer-portal.md#8-trạng-thái-empty--error--permission)); 404 ngoài scope giữ nguyên là 404.
- `session.revoked` hoặc đăng xuất → `queryClient.clear()`, đóng WS, xóa store ghế đã chọn.

## 5. API client

| Chủ đề | Quy ước |
|---|---|
| Transport | `fetch` native bọc trong `apiFetch` (không thêm axios) |
| Lỗi | Parse `application/problem+json` thành `ApiError { status, code, detail, traceId, extensions }`; UI ánh xạ `code` → thông điệp tiếng Việt, không hiện `code` cho khách |
| Validate response | Zod tại ranh giới cho DTO thường; snapshot ghế (hàng chục nghìn phần tử) chỉ kiểm cấu trúc và độ dài mảng để tránh tốn CPU |
| 401 | Refresh single-flight một lần rồi gửi lại; thất bại → về đăng nhập, giữ `returnTo` |
| `Idempotency-Key` | `crypto.randomUUID()` sinh **khi người dùng bấm** (một ý định), đi cùng biến mutation; mọi retry của ý định đó dùng lại key; bấm lần mới = key mới. Thanh toán: lưu key theo `orderId` trong `sessionStorage` tới khi trạng thái kết thúc để tải lại trang không tạo ý định mới ([api-conventions §6](../10-api/api-conventions.md#6-idempotency)) |
| Retry GET | Tối đa 2 lần, backoff + jitter, chỉ với lỗi mạng/5xx/429; tôn trọng `Retry-After` |
| Retry mutation | Chỉ lỗi mạng/timeout, 503, 429, 409 `GEN_IDEMPOTENCY_IN_PROGRESS` — **cùng key**; không bao giờ retry 4xx nghiệp vụ (409 `BKG_SEAT_UNAVAILABLE`, 422…) |
| Chống bấm đúp | Nút bị khóa khi mutation `pending`; key vẫn là lớp bảo vệ cuối |

## 6. Cache phía client và invalidation

| Query key | `staleTime` | Invalidate khi |
|---|---|---|
| `['seat-map', checksum]` | `Infinity` (bất biến — INV-008), lưu thêm IndexedDB theo `checksum` | Không cần; layout theo performance (API-MAP-016) đổi `ETag` khi rebind |
| `['events', filters]`, `['event', slug]` | 30–60 giây | WS `catalog.sales_state_changed` |
| `['performance', id, 'prices']` | 30 giây | WS `price.changed` |
| `['hold', 'current']` | 0 | WS `hold.status_changed`, `hold.expiring`; sau reconnect |
| `['order', id]` | 0 | WS `order.status_changed`, `payment.status_changed` |
| `['me', 'permissions']` | 5 phút | Đăng nhập/đăng xuất, đổi ngữ cảnh, `session.revoked` |

WS event chỉ gọi `invalidateQueries` cho query **nhỏ**; trạng thái ghế không đi qua invalidate (tránh 50.000 client refetch cùng lúc — xem [caching-strategy §5](../08-system-design/caching-strategy.md#5-cache-phía-client)).

## 7. Seat map

### 7.1. So sánh kỹ thuật render

Giả định (chưa đo, để PoC-03 kiểm chứng): laptop tầm trung; điện thoại tầm trung chậm hơn 3–5 lần; mỗi ghế là một hình chữ nhật/tròn đơn giản.

| Tiêu chí | DOM (`div`/`button`) | SVG | Canvas 2D | WebGL |
|---|---|---|---|---|
| Chi phí render | Mỗi ghế một node: layout + style + paint | Mỗi ghế một node, không layout box nhưng vẫn style/paint | Tỷ lệ số ghế **đang thấy**; vẽ theo lô màu | Gần như không đổi theo số ghế (instancing) |
| Cập nhật 1 ghế | Đổi class 1 node (rẻ) | Đổi thuộc tính 1 node (rẻ) | Vẽ lại ghế/vùng bẩn | Ghi buffer |
| Hit-test | Trình duyệt lo | Trình duyệt lo | Tự làm (spatial grid) | Tự làm |
| Accessibility | Sẵn có | Một phần (ARIA trên phần tử) | Không có → bắt buộc chế độ danh sách | Không có → như Canvas |
| Độ phức tạp | Thấp | Thấp | Trung bình | Cao (shader, mất context, chữ) |
| Quy mô hợp lý | ≤ ~1.000 | ≤ ~5.000–10.000 | ~1.000–50.000+ với LOD | > 50.000 hoặc hiệu ứng nặng |

| Số ghế | Đánh giá (ước lượng) |
|---|---|
| 100 | Mọi cách đều đủ; DOM đơn giản nhất và a11y sẵn. Canvas vẫn dùng để một renderer cho mọi quy mô |
| 1.000 | SVG/DOM vẫn ổn. Canvas: vẽ lại toàn bộ ~1.000 hình cỡ dưới 1 ms |
| 10.000 | SVG bắt đầu ì khi pan/zoom trên mobile (10.000 node, mỗi frame tính lại transform). Canvas vẽ toàn bộ cỡ vài ms trên laptop, cần LOD trên mobile |
| 50.000 | DOM/SVG: hàng chục MB node, khởi tạo nhiều giây trên mobile — không phù hợp. Canvas: giả định 1–5 triệu `fillRect` gom lô/giây → vẽ toàn bộ 10–50 ms (laptop), 50–250 ms (mobile) → **bắt buộc** LOD + viewport culling để mỗi frame chỉ vẽ ≤ vài nghìn ghế. WebGL là phương án dự phòng |

Hit-test: quét tuyến tính 50.000 AABB ước lượng < 1 ms trên laptop, vài ms trên mobile — không phải nút cổ chai, nhưng uniform grid (CSR, [spatial-indexing §4.1](../11-algorithms/spatial-indexing.md#41-uniform-grid-đề-xuất-mặc-định-cho-ghế)) cho $O(1+m)$ và còn dùng cho range query (lasso, vùng bẩn) nên vẫn chọn grid cho viewer. **Nút cổ chai thật là vẽ**, không phải hit-test.

Bộ nhớ: layout dạng cột (API-MAP-005) giữ nguyên ở `Float32Array`/`Uint8Array`: ~20 byte/ghế → ~1 MB cho 50.000 ghế; tránh tạo object mỗi ghế (~100–200 byte).

Kết luận: giữ **Canvas 2D** ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)). Bản MVP: vẽ lại toàn bộ vùng nhìn thấy khi có thay đổi, tối đa 1 lần/`requestAnimationFrame`; **chỉ** thêm dirty-rect, layer tĩnh offscreen hay Web Worker khi PoC-03 cho thấy frame p95 > 16,7 ms.

### 7.2. Vòng render và tương tác

```mermaid
flowchart LR
    L[Layout theo checksum<br/>TanStack Query + IndexedDB] --> E[SeatMapEngine<br/>TS thuần]
    S[Snapshot API-BKG-001] --> ST[SeatStatusStore<br/>mảng theo chỉ số ghế]
    W[WS seat.status_changed] --> ST
    ST -->|đánh dấu dirty| E
    Z[Zustand: selection, viewport, filters] --> E
    E -->|rAF| C[canvas]
    ST --> LV[Chế độ danh sách<br/>khu → hàng → ghế]
    Z --> LV
```

| Chủ đề | Thiết kế |
|---|---|
| Re-render | React chỉ dựng khung + panel; canvas vẽ **mệnh lệnh** trong vòng `requestAnimationFrame` khi có cờ dirty. Delta WS không gây React re-render; panel "ghế đã chọn" subscribe selector của selection |
| Zoom/pan | Ma trận camera (scale, tx, ty); wheel zoom quanh con trỏ; giới hạn zoom theo bounds; LOD 3 mức ([spatial-indexing §4.5](../11-algorithms/spatial-indexing.md#45-level-of-detail-lod-và-vẽ-theo-lớp)) |
| Chọn | Khách: chạm/click bật-tắt ghế `AVAILABLE`, chặn ở `maxSelectable` (`order.max_tickets` lấy từ server). Nội bộ (khóa ghế SCR-BKG-007): thêm lasso chữ nhật bằng range query grid |
| Trạng thái chọn | `selectedSeatIdx: Set<number>` trong Zustand. Ghế chọn bị đổi sang không trống qua delta → bỏ chọn + toast (SCR-MAP-009) |
| Ghế của bạn | Suy ra từ hold của server (`['hold','current']`), **không** từ selection |
| Mobile/touch | Pointer Events; pinch bằng hai pointer; chạm < 10 px dịch chuyển mới là tap; khi ghế hiển thị < ~24 px CSS thì tap vào khu = zoom tới khu, không chọn ghế; `devicePixelRatio` giới hạn 2 |
| Countdown | `serverClock` (§8.3); hiển thị trong `HoldCountdownBar` |

### 7.3. Client quyết định gì, server quyết định gì

| Client được tự quyết | Bắt buộc từ server |
|---|---|
| Ý định chọn/bỏ chọn, viewport, hover, bộ lọc, LOD, panel mở | Ghế còn trống (snapshot + delta — chỉ để hiển thị; giữ ghế luôn qua API-BKG-003) |
| Kiểm tra sớm `≤ maxSelectable` (giá trị lấy từ server) | Quyền sở hữu hold, `expiresAt`, `paymentDeadlineAt` |
| Thứ tự hiển thị gợi ý đã nhận | Giá tham khảo và giá cuối (INV-010), chính sách `order.max_tickets` |
| — | Kết quả cuối: 409 `BKG_SEAT_UNAVAILABLE` (`unavailableSeatIds`) ghi đè ngay trạng thái cục bộ của các ghế đó |

### 7.4. Accessibility

- Chế độ danh sách (SCR-MAP-009) đọc **cùng** store: chọn khu → hàng → danh sách ghế của **một** hàng (≤ vài trăm nút DOM, không cần thư viện virtualization). Mỗi ghế là `button` có nhãn "Khu B, hàng 12, ghế 7, còn trống, 850.000 đ tham khảo".
- Canvas có `tabindex="0"`, ghế đang focus vẽ viền focus riêng; phím mũi tên đi tới ghế lân cận (truy vấn grid), Enter/Space chọn; `aria-live="polite"` thông báo số ghế đã chọn và ghế vừa mất.
- Chế độ danh sách cũng là bề mặt cho Playwright chọn ghế (canvas không có selector) — [e2e-testing](../14-testing/e2e-testing.md).

## 8. Realtime phía client

### 8.1. Đồng bộ ghế (snapshot + delta)

Quy tắc chi tiết, so sánh phương án và luồng: [websocket-events §2.1–2.3](../10-api/websocket-events.md#21-thuật-toán-đồng-bộ-phía-client). Tóm tắt: subscribe WS trước → đệm delta → tải snapshot (`asOfSeq`) → áp delta `seq > asOfSeq` theo `version` từng ghế → hở `seq` thì gọi API-BKG-002, 410 thì snapshot lại.

### 8.2. Mất kết nối

`ConnectionBanner` + khóa "Giữ ghế" tới khi đồng bộ lại (DP-02). Khóa này là UX (tránh khách bấm theo dữ liệu cũ); tính đúng vẫn do API-BKG-003. Sau reconnect: `seat.subscribe {epoch, lastSeq}`, refetch `['hold','current']`, đo lại `serverClock`.

### 8.3. Đồng hồ server và countdown

- Mỗi response có `serverNow`: `offset = serverNow − (t_gửi + t_nhận)/2` (đo bằng `performance.now()` để không phụ thuộc người dùng chỉnh giờ máy); giữ mẫu có RTT nhỏ nhất trong phiên.
- `còn lại = expiresAt − (giờ client + offset)`; tick bằng `requestAnimationFrame`/`setInterval` 1 giây nhưng luôn **tính lại** từ `expiresAt`, không trừ dần (tránh trôi khi tab ngủ).
- Về 0: hiện modal hết hạn, refetch API-BKG-005 — **server là phán quyết cuối**; < 15 giây khóa bước tiếp theo (SCR-BKG-002).

## 9. Kiểm thử frontend

| Đối tượng | Cách |
|---|---|
| `SeatStatusStore` (gap, out-of-order, `epoch` đổi, snapshot + delta chồng lấn) | Unit test thuần, không DOM |
| Hit-test, camera, LOD | Unit test với tọa độ biên (0 chọn nhầm — ADR-006) |
| API client (problem+json, retry, Idempotency-Key giữ nguyên khi retry) | Unit test với `fetch` giả |
| Hành trình chọn ghế → giữ → thanh toán | Playwright qua chế độ danh sách |
| Hiệu năng render | PoC-03 ([spatial-indexing §8](../11-algorithms/spatial-indexing.md#8-benchmark-plan-poc-03)) — **chưa đo** |

## 10. Quyết định mở

| ID | Câu hỏi | Đề xuất |
|---|---|---|
| FE-OD-01 | Định danh ghế chung giữa layout (MOD-03, `map_seats.id`) và snapshot/delta (MOD-04, `performance_seats.id`) | Snapshot trả mảng theo thứ tự layout — [WS-10](../10-api/websocket-events.md#5-điểm-chưa-thống-nhất) |
| FE-OD-02 | Thư viện form | Chưa thêm; xét khi dựng Organizer/Studio |
| FE-OD-03 | Thư viện WS client (Socket.IO vs native) | Native `WebSocket` + giao thức nhỏ — [websocket-events §2.2](../10-api/websocket-events.md#22-so-sánh-cơ-chế-realtime) |
| FE-OD-04 | Test runner FE (Jest vs Vitest) | Theo [technology-stack §5](../13-engineering/technology-stack.md#5-quyết-định-còn-mở) |

# Caching Strategy — V-TICKET 2.0

> Cái gì được cache, ở đâu, bao lâu — và cái gì **không bao giờ** được cache làm nguồn quyết định.
> Trạng thái: **Proposed**. Redis là tùy chọn, chờ PoC-01 ([ADR-008](../18-decisions/ADR-008-redis-usage.md)).

## 1. Nguyên tắc

1. **Không bao giờ** dùng cache để quyết định ghế còn trống. Quyết định giữ ghế luôn là câu lệnh ghi có điều kiện trên `performance_seats` ([ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), Accepted).
2. Cache chỉ được phép **từ chối sớm** (ghế cache báo `HELD` → trả 409 không cần DB), không được phép **cấp** tài nguyên.
3. Dữ liệu bất biến cache lâu, khóa cache chứa version (`seatMapVersionId`) → không cần invalidate.
4. Dữ liệu tiền, vé, quyền: không cache phía server ngoài phạm vi một request.

## 2. Problem → Decision: phân phối trạng thái ghế tới client

**Problem.** Trang chọn ghế có thể có hàng chục nghìn người xem cùng một performance (mục tiêu nghiên cứu: 50.000 người dùng đồng thời, 50.000 ghế — **chưa đo**). Polling toàn bộ trạng thái mỗi giây sẽ tạo tải đọc khổng lồ.

**Context.** Hình học ghế bất biến theo version (INV-008); chỉ `status` thay đổi. WebSocket đã có trong stack.

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Polling REST toàn bộ trạng thái | Đơn giản, không cần WS | Tải đọc tỷ lệ với số người xem × tần suất; dữ liệu cũ giữa hai lần poll |
| O2. Snapshot REST + delta WebSocket theo `seq` | Tải đọc DB chỉ khi vào trang hoặc mất đồng bộ; delta nhỏ | Cần xử lý hở `seq`, reconnect; fan-out WS nhiều node cần pub/sub |
| O3. Cache snapshot trong Redis, cập nhật theo event | Snapshot rẻ hơn khi nhiều người vào cùng lúc | Thêm nguồn dữ liệu phụ có thể lệch; phụ thuộc ADR-008 |
| O4. Snapshot cache in-memory ngắn hạn (ví dụ 1 giây) mỗi API node | Gộp nhiều request snapshot đồng thời thành 1 query; không cần hạ tầng mới | Mỗi node lệch tối đa TTL; WS delta bù phần lệch |

**Trade-offs.** O2 + O4 giải quyết tải đọc mà không thêm hạ tầng; O3 chỉ cần khi nhiều node và O4 không đủ.

**Proposed Decision.** O2 + O4. Snapshot trả kèm `asOfSeq` + `epoch` (API-BKG-001); client áp delta có `seq` lớn hơn, theo `version` từng ghế ([websocket-events §2.1](../10-api/websocket-events.md#21-thuật-toán-đồng-bộ-phía-client)). O3 chỉ xem xét sau PoC-01.

**Consequences.** UI có thể hiển thị ghế "trống" đã bị giữ trong vài trăm ms → khi khách bấm, server trả 409 và client cập nhật ngay ghế đó. Đây là hành vi chấp nhận được và phải có thông điệp UX rõ ràng.

**Rà soát Phase 3 (21/12/2026).** O4 giảm số query DB nhưng **không** giảm băng thông: mỗi người vào trang vẫn tải nguyên snapshot. Snapshot dạng object có UUID cho 50.000 ghế ước lượng ~1 MB+ sau nén (chưa đo) → đề xuất snapshot dạng cột theo thứ tự layout ([WS-10](../10-api/websocket-events.md#5-điểm-chưa-thống-nhất)), khi đó phần đổi theo thời gian (`status[]`, `version[]`) chỉ cỡ chục KB; ánh xạ `performanceSeatIds[]` ↔ thứ tự layout không đổi trong một lần bind nên cache lâu như layout. Trước khi có số đo PoC-01/PoC-03, đây là ước lượng.

## 3. Bảng phân loại

| Dữ liệu | Cache? | Ở đâu | TTL / invalidation | Lý do |
|---|---|---|---|---|
| SPA bundle | Có | CDN, browser | Hash trong tên file | Bất biến theo build |
| Hình học sơ đồ ghế (`map_seats`, `map_sections`, `map_elements`) | Có | CDN + browser + TanStack Query + IndexedDB | Nội dung bất biến, khóa theo `checksum`/`seatMapVersionId`; URL theo performance (API-MAP-016) chỉ `max-age=60` + `ETag` vì có thể rebind | INV-008: bất biến |
| Spatial index sơ đồ (dựng ở client cho hit-test Canvas) | Có | Bộ nhớ client | Theo `seatMapVersionId` | Tính một lần — [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md) |
| Danh sách sự kiện công khai `/events` | Có | CDN/HTTP cache | 30–60 giây (đề xuất); purge khi `catalog.event.published/cancelled` | Guest đọc nhiều |
| Chi tiết sự kiện, suất diễn, hạng vé | Có | In-memory API | Ngắn (đề xuất 10 giây) + invalidate theo event `catalog.*` | Đổi ít |
| Snapshot tình trạng ghế | Có điều kiện | In-memory API (O4) | ≤ 1 giây (đề xuất) | Chỉ để hiển thị |
| **Quyết định ghế còn trống khi hold** | **Không** | — | — | INV-001 |
| Hold, đơn, thanh toán, vé của khách | Không (server) | — | — | Dữ liệu tiền/quyền |
| `event_policies` (`hold.ttl_seconds`, `order.max_tickets`) | Có | In-memory | Invalidate theo event; khóa chính sách khi đang mở bán (SOD-07) | Đọc ở mọi hold |
| Permission của role | Có | In-memory | Ngắn (đề xuất 60 giây) + invalidate khi `identity.role.assigned` | Guard chạy mỗi request; khóa tài khoản phải có hiệu lực nhanh |
| Vị trí hàng đợi | Có | Redis (nếu ADR-008 chấp nhận) hoặc tính từ PostgreSQL | Đẩy qua `queue.position_updated` | Đọc rất nhiều |
| Kết quả allocation / recommendation | Không (Phase 3; xem lại khi có số đo) | — | — | Phụ thuộc snapshot đang thay đổi; gợi ý bị `STALE` khi ghế đổi trạng thái |
| Tình trạng khu đứng (`performance_zone_inventories`) | Có điều kiện | In-memory API (như snapshot ghế) | ≤ 1 giây + WS `zone.availability_changed` | Chỉ để hiển thị; giữ chỗ luôn qua bộ đếm có điều kiện |
| Trạng thái ghế gộp cho khách (4 nhóm) | Có | Cùng snapshot | Như snapshot | D15: không lộ lý do khóa. Hiện API-BKG-001 trả 8 giá trị và viewer gộp; đề xuất gộp ở server — mở tại [WS-11](../10-api/websocket-events.md#5-điểm-chưa-thống-nhất) |
| Bảng giá tĩnh / chính sách giá `ACTIVE` | Có | In-memory | Invalidate theo `pricing.price.changed`, `pricing.policy.approved` | Báo giá cuối vẫn tính lại ở server khi khóa giá (INV-010) |
| Cấu hình vận hành (`feature_flags`, `system_limits`, `maintenance_windows`) | Có | In-memory mỗi node | Ngắn (đề xuất ≤ 30 giây) + invalidate theo event nội bộ `ops.feature_flag.changed`, `ops.system_limit.changed`, `ops.maintenance_window.*` | Đọc ở mọi request; bật bảo trì phải có hiệu lực nhanh |
| `notification_templates` (phiên bản đã kích hoạt) | Có | In-memory worker | Theo phiên bản template | Bất biến theo phiên bản |
| Hộp phê duyệt, số yêu cầu chờ duyệt | Không (server) | — | WS `approval.inbox_updated` | Quyết định phê duyệt luôn đọc DB có khóa |
| File xuất báo cáo, tệp đính kèm | Không qua API | Object storage + presigned URL ngắn hạn | Theo hạn URL | Dữ liệu riêng tư |
| Báo cáo analytics | Có | Materialized view | Refresh theo lịch | Không ảnh hưởng nghiệp vụ |

## 4. Rủi ro và kiểm soát

| Rủi ro | Kiểm soát |
|---|---|
| Lập trình viên đọc cache để quyết định cấp ghế | Code review + test đồng thời PoC-01; ghi rõ trong [AGENTS.md](../../../AGENTS.md) và [coding-conventions.md](../13-engineering/coding-conventions.md) |
| Cache permission làm tài khoản bị khóa vẫn thao tác | Invalidate theo `identity.user.locked`; access token ngắn (~15 phút, [ADR-011](../18-decisions/ADR-011-jwt-refresh-rotation.md)) |
| Thundering herd khi mở bán (hàng nghìn người cùng tải snapshot) | O4 gộp request (single-flight) + phòng chờ MOD-05 nhả dần |
| Redis (nếu ADR-008 chấp nhận) down | Mọi cache Redis bỏ qua → đọc PostgreSQL qua single-flight + giới hạn đồng thời; không lỗi đúng đắn, chỉ chậm (FM-03) |
| Cache được đọc để **cấp** ghế | Cấm; review checklist + test PoC-01 |

## 5. Cache phía client

Chi tiết query key và invalidation: [frontend-architecture §6](../12-ui-ux/frontend-architecture.md#6-cache-phía-client-và-invalidation).

| Dữ liệu | Nơi | Hạn | Ghi chú |
|---|---|---|---|
| Layout theo `checksum` | TanStack Query (`staleTime: Infinity`) + IndexedDB | Vĩnh viễn trong phiên/thiết bị | Bất biến; lần sau chỉ gửi `If-None-Match` → 304 |
| Danh mục, chi tiết sự kiện, giá | TanStack Query | 30–60 giây | Đọc được dữ liệu hơi cũ; invalidate theo WS `catalog.*`, `price.changed` |
| Trạng thái ghế | Store riêng (không phải Query cache) | Đến khi `epoch`/`seq` báo lệch | Chỉ để hiển thị; giữ ghế luôn gọi API-BKG-003 |
| Hold, đơn, thanh toán, quyền | TanStack Query `staleTime: 0` | — | Luôn refetch khi vào lại màn hình hoặc có WS event |

## 6. Khóa, TTL, chống dồn request (Phase 3)

| Chủ đề | Quy ước (Proposed) |
|---|---|
| Khóa server | `<module>:<resource>:<id>[:<version>]`, ví dụ `map:layout:<checksum>`, `bkg:snapshot:<performanceId>`, `evt:performance:<id>` — dữ liệu bất biến luôn có version trong khóa |
| TTL | Bất biến: không hết hạn (LRU giới hạn kích thước); đọc-nhiều-đổi-ít: 10–60 giây + invalidate theo event; snapshot ghế: ≤ 1 giây |
| Invalidation | Consumer outbox nhận event `catalog.*`, `pricing.*`, `ops.*` → xóa khóa trên node đó. Nhiều node: TTL ngắn là lưới an toàn khi bỏ lỡ event (chưa có pub/sub — ADR-008) |
| Chống dồn (stampede) | Single-flight theo khóa (một Promise đang chạy / khóa / node); phục vụ bản cũ trong lúc làm mới (stale-while-revalidate) cho danh mục; phòng chờ MOD-05 giới hạn số người vào trang ghế |
| Cache trống / khởi động lại | Mọi cache in-memory mất được (BR-BKG-045): request đầu đọc PostgreSQL qua single-flight |
| Redis | **Pending PoC-01** ([ADR-008](../18-decisions/ADR-008-redis-usage.md)); MVP không dùng. Cache không bao giờ là nguồn sự thật |

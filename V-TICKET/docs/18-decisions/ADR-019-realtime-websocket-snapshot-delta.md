# ADR-019 — Realtime trạng thái ghế: WebSocket thuần, snapshot + delta có phiên bản

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect — chờ duyệt |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | MOD-04 BKG, Frontend customer portal |
| Invariants liên quan | INV-001 (không phụ thuộc realtime) |

## Context và Problem

Màn chọn ghế cần thấy ghế đổi trạng thái gần thời gian thực. Realtime chỉ để hiển thị: quyền giữ ghế luôn do backend quyết định khi tạo hold.

## Constraints

- Một process API.
- Mục tiêu nghiên cứu 50.000 kết nối, chưa đo.
- Canvas 2D ([ADR-006](ADR-006-canvas-2d-seat-map.md)).

## Options

| Option | Độ trễ | Chi phí kết nối | Độ phức tạp | Bỏ lỡ cập nhật |
|---|---|---|---|---|
| Refresh tay | Cao | Không | Thấp | Luôn |
| Polling 5 s | ≤ 5 s | 50k client là khoảng 10k req/s | Thấp | Không, nếu dùng delta theo `afterSeq` |
| SSE | Thấp | Một kết nối/khách | Trung bình | Cần `Last-Event-ID` |
| WebSocket thuần (`ws`) | Thấp | Một kết nối/khách | Trung bình | Cần `seq` + catch-up |
| Socket.IO | Thấp | Cao hơn (fallback, room) | Thêm thư viện và giao thức riêng | Như WebSocket |

## Decision (proposed)

**WebSocket thuần** với giao thức nhỏ:

- snapshot ban đầu qua REST có `asOfSeq` và `epoch`;
- delta có `seq` tăng đơn điệu theo suất;
- client phát hiện khoảng trống `seq` thì gọi API-BKG-002 `?afterSeq=&epoch=`;
- `epoch` đổi thì tải lại snapshot.

Polling API-BKG-002 là đường dự phòng.

## Rationale và trade-offs

Tận dụng được thiết kế seq/epoch đã có, không thêm thư viện. Đổi lại phải tự viết heartbeat, backoff và xử lý reconnect ([websocket-events §2.1](../10-api/websocket-events.md)).

## Consequences

Phải giải quyết hai việc trước màn SCR-BKG-001:

- **WS-10:** snapshot dạng cột theo thứ tự layout và delta có `seatIdx`.
- **WS-11:** server gộp 8 trạng thái thành nhóm hiển thị cho phòng công khai.

## Risks

Bộ nhớ và fan-out ở mức Peak (ước tính 1–2,5 GB, 200k frame/s, chưa đo).

## Verification Method

- k6 WebSocket theo [performance-testing §7](../14-testing/performance-testing.md).
- Test mất gói, đảo thứ tự, đổi `epoch`.

## Conditions to Revisit

- Có hơn một instance API: cần fan-out qua `LISTEN/NOTIFY` hoặc Redis.
- Một node không giữ đủ kết nối.
- Trên ~5% client rơi về polling: cân nhắc SSE.

## Related Documents

[frontend-architecture](../12-ui-ux/frontend-architecture.md), [caching-strategy](../08-system-design/caching-strategy.md), [websocket-events](../10-api/websocket-events.md).

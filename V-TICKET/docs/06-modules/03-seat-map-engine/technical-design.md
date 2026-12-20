# Technical Design — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Ký hiệu: **[Đã chốt]** = có ADR Accepted hoặc quyết định trong mindmap gốc (đánh số cũ); **[Đề xuất]** = cần PoC/ADR.

## 1. Problem

| Vấn đề | Hệ quả nếu không giải quyết |
|---|---|
| Sơ đồ tới 50.000 ghế (mục tiêu nghiên cứu, chưa đạt) phải sinh, kiểm tra, lưu, render nhanh | Studio treo, trang chọn ghế chậm khi mở bán |
| Vé tham chiếu ghế cụ thể | Sửa bố cục sau khi bán → vé sai ghế |
| Nhiều module cần hình học (BKG, SSA, GSO, FRG, REC, RCV, TWN) | Mỗi module tự hiểu sơ đồ theo cách khác |
| Editor nhiều thao tác, cộng tác | Mất dữ liệu, ghi đè lẫn nhau |
| Sơ đồ đã mở bán cần thay đổi (đặc tả v2 §3.4, V.4) | Rebind không kiểm soát làm hỏng vé đã bán; thiếu phê duyệt và truy vết |
| Khách cần thấy trạng thái realtime, giá, bộ lọc, khoảng cách/góc nhìn (đặc tả v2 §3.6) | Viewer chậm khi nhận delta liên tục; khách chọn ghế đã mất |

## 2. Proposed solution

| Thành phần | Quyết định | Trạng thái |
|---|---|---|
| Kiến trúc | Module `seat-map` trong Modular Monolith NestJS, port đọc cho module khác | [Đã chốt] ADR-001 |
| Render | Canvas 2D, layer cache, LOD, viewport culling | [Đã chốt] ADR-006; ngưỡng hiệu năng chờ PoC-03 |
| Mô hình phiên bản | Version DRAFT có thể sửa; PUBLISHED bất biến; clone = copy toàn bộ dòng | [Đã chốt] INV-008 (domain-model §3.3); cách lưu (copy vs delta) [Đề xuất] |
| Lưu trữ | PostgreSQL bảng quan hệ `map_*` (không lưu blob JSON duy nhất) | [Đề xuất] — xem §4 |
| Chỉnh sửa | Command pattern: client gửi lệnh batch + `baseRevision`; server áp dụng atomic | [Đề xuất] |
| Va chạm | Broad-phase lưới đều + narrow-phase SAT/circle, chạy server khi validate (Phase 1, bắt buộc) và client khi kéo (Phase 1, hỗ trợ trực quan) | [Đề xuất] |
| Spatial index client | Uniform grid (baseline) vs R-tree đóng gói STR — chọn sau PoC-03 | [Đề xuất] |
| Sự kiện | Transactional Outbox `venue.seat_map_version.published` | [Đề xuất] ADR-007 (Proposed) |
| Thuật toán sinh ghế | Hàm thuần TypeScript dùng chung client/server (cùng kết quả preview và lưu) | [Đề xuất]; vị trí package là quyết định mở (mindmap gốc (đánh số cũ): `packages/allocation`) |
| Hình khu tham số | RECT/CIRCLE/ARC lưu `shape_params`, đa giác dẫn xuất ≤ 64 đỉnh dùng cho mọi phép hình học ([algorithms §11](algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung)) | [Đề xuất] |
| Khoảng cách / góc nhìn | Tính một lần khi validate/publish, lưu cột dẫn xuất ([algorithms §12](algorithms.md#12-khoảng-cách-tới-sân-khấu-và-góc-nhìn-ước-tính)); viewer và MOD-18 chỉ đọc | [Đề xuất] |
| Lịch sử chỉnh sửa | Bảng append-only `seat_map_revisions` ghi trong cùng transaction lệnh; không snapshot | [Đề xuất] |
| Thay đổi sau khi bán | `seat_map_change_requests` + engine phê duyệt MOD-01 + event `venue.seat_map_version.change_requested` cho MOD-12 (WF21) | [Đề xuất]; ADR-014 (chuẩn hóa theo đặc tả v2) |
| Viewer realtime | Snapshot trạng thái MOD-04 + delta WS có `seq`; áp delta O(1)/ghế vào mảng trạng thái theo chỉ số ghế; chỉ vẽ lại ô lưới bẩn trong viewport | [Đề xuất]; ngưỡng chờ BM-10 |

## 3. Alternatives & trade-offs

| Chủ đề | Phương án | Ưu | Nhược | Chọn |
|---|---|---|---|---|
| Render | SVG/DOM | Dễ, accessibility sẵn | 50k node DOM chậm | Không (ADR-006) |
| | Canvas 2D | Nhanh với LOD, đơn giản hơn WebGL | Tự làm hit-test, accessibility | **Có** |
| | WebGL (PixiJS…) | Nhanh nhất | Phức tạp, phụ thuộc thư viện | Dự phòng nếu PoC-03 không đạt |
| Lưu layout | Bảng quan hệ `map_*` | FK tới `performance_seats`, truy vấn theo hàng cho MOD-06, unique nhãn bằng DB | Clone tốn dòng | **Có** |
| | 1 cột `jsonb` / version | Clone rẻ, export trực tiếp | Không FK ghế, khó unique, MOD-04 phải parse | Không |
| | Hybrid: quan hệ + snapshot jsonb khi publish | Render công khai nhanh (đọc 1 dòng) | Trùng dữ liệu | Cân nhắc (quyết định mở §10) |
| Đồng thời editor | Optimistic revision | Đơn giản, đủ cho 1–3 người | Người thua phải tải lại | **Có** (Phase 1) |
| | Khóa biên tập (lease) | Không xung đột | Quên nhả khóa | Bổ sung ở phase sau nếu đo thấy xung đột nhiều |
| | CRDT/OT real-time | Cộng tác mượt | Rất phức tạp | Ngoài phạm vi |
| Va chạm | O(n²) | Đơn giản | 50k ghế ≈ 1,25 tỷ cặp | Chỉ làm baseline benchmark |
| | Lưới đều | O(n) kỳ vọng với ghế kích thước đều | Kém khi kích thước rất khác nhau | **Có** |
| | R-tree / quadtree | Tốt với kích thước không đều | Cài đặt/duy trì phức tạp hơn | So sánh trong benchmark |
| Undo | Lưu snapshot toàn bộ | Đơn giản | 50k ghế × 100 bước = quá lớn | Không |
| | Command + inverse | Bộ nhớ O(kích thước lệnh) | Mỗi lệnh phải có inverse đúng | **Có** |
| Hình cung/tròn | Lưu đa giác thô | Một đường xử lý hình học | Mất tham số, sửa bán kính phải vẽ lại | Không |
| | `shape_params` + đa giác dẫn xuất | Sửa bằng tham số, hình học vẫn dùng đa giác | Sai số dây cung (giới hạn bằng số đỉnh) | **Có** |
| Khoảng cách / góc | Tính ở client khi hiển thị | Không lưu thêm | Mỗi module tính khác nhau; tốn CPU trên mobile | Không |
| | Cột dẫn xuất khi publish | Một nguồn cho viewer, MOD-18, lọc | Thêm 2 cột/ghế | **Có** |
| Phê duyệt đổi sơ đồ | Bảng phê duyệt riêng trong MAP | Tự chủ | Trùng chức năng dùng chung (đặc tả V.4) | Không |
| | Engine phê duyệt MOD-01 + bảng `seat_map_change_requests` lưu ngữ cảnh | Một engine cho cả hệ thống | Phụ thuộc MOD-01 | **Có** |
| Trạng thái ghế cho khách | Hiển thị đủ 8 trạng thái | Minh bạch | Lộ trạng thái nội bộ (RECOVERY_HOLD, MAINTENANCE) | Không (quyết định mở OD-MAP-11) |
| | Gộp thành nhóm hiển thị (BR-MAP-039) | Least privilege, legend đơn giản | Khách không biết lý do ghế không bán | **Có** (chờ chốt OD-MAP-11) |

## 4. Architecture & components

```mermaid
flowchart TB
    subgraph FE["Frontend (React + TS)"]
        ED["Studio Editor (SCR-MAP-002, 013, 014)"]
        VW["SeatMapViewer / Customer Seat Viewer (SCR-MAP-009, 017)"]
        FLT["Lọc, tìm ghế: HashMap nhãn, bitmap lọc"]
        DLT["Áp delta trạng thái theo seq"]
        VW --> FLT
        VW --> DLT
        ST["Zustand store: layout, selection, command stacks"]
        SI["Spatial index (grid / R-tree)"]
        RD["Canvas renderer: layers, LOD"]
        GEN["Thư viện sinh ghế (thuần)"]
        ED --> ST
        ST --> SI
        ST --> RD
        ED --> GEN
        VW --> SI
        VW --> RD
    end
    subgraph BE["Backend module seat-map (NestJS)"]
        CTRL["Controllers REST"]
        APP["Application services: Command, Generate, Validate, Publish, Import, Impact, Template, Restore, Readiness, ChangeRequest"]
        REV["RevisionLog (append-only)"]
        CR["ChangeRequest service + approval consumer"]
        APP --> REV
        APP --> CR
        DOM["Domain: SeatMapVersion aggregate, guards"]
        VAL["Validator: collision, rules"]
        GEN2["Thư viện sinh ghế (cùng mã)"]
        PORT["SeatMapQueryPort (API-MAP-019)"]
        REPO["Prisma repositories"]
        CTRL --> APP --> DOM
        APP --> VAL
        APP --> GEN2
        APP --> REPO
        PORT --> REPO
    end
    ED -->|"REST commands"| CTRL
    VW -->|"GET layout"| CTRL
    REPO --> PG[("PostgreSQL: map_*, seat_map_revisions, seat_map_change_requests, outbox, audit")]
    CR -->|"approval request"| ACCX["MOD-01 engine phê duyệt"]
    ACCX -->|"identity.approval.*"| CR
```

Aggregate root: `SeatMapVersion` (chứa layers/sections/rows/seats/elements). `SeatMapChangeRequest` là aggregate riêng (vòng đời độc lập, tham chiếu hai version bằng ID). Mọi thay đổi đi qua aggregate để kiểm `status=DRAFT` và revision. Vì aggregate có thể có 50.000 ghế, lệnh **không** tải toàn bộ aggregate: guard trạng thái + revision kiểm bằng 1 câu `UPDATE … WHERE`, đối tượng con được ghi trực tiếp (aggregate "mỏng" — trade-off thực dụng, invariant vẫn được trigger DB bảo vệ).

## 5. Data flow

| Luồng | Mô tả |
|---|---|
| Thiết kế | Client giữ layout trong store → thao tác → lệnh → API-MAP-006 → DB → trả id/revision → store cập nhật |
| Publish | API-MAP-010: khóa version → tải hình học → validate → checksum (JSON chuẩn hóa: sắp theo `section.code`, `row.sort_order`, `seat.sort_index`; số làm tròn 2 chữ số) → update → outbox |
| Phục vụ khách | API-MAP-016 → cache bộ nhớ theo checksum (LRU, đề xuất 50 layout) → trả dạng cột nén gzip/brotli |
| Sinh tồn kho | MOD-04 gọi `listSeats` (stream theo con trỏ `sort_index`) khi performance `ON_SALE`; trạng thái khởi tạo theo `default_status` |
| Viewer khách | Layout (API-MAP-016) + bảng giá (MOD-07) + snapshot/delta trạng thái (MOD-04) → mảng trạng thái theo chỉ số ghế → lọc/tìm phía client → chọn ghế → MOD-04 giữ ghế (WF-MAP-009) |
| Yêu cầu thay đổi | API-MAP-025 → impact (MOD-04) → `seat_map_change_requests` + approval MOD-01 → event → MOD-12 → MOD-02 rebind qua port (WF-MAP-008) |
| Lịch sử chỉnh sửa | Mỗi lệnh ghi 1 dòng `seat_map_revisions` cùng transaction → API-MAP-024 |

## 6. Concurrency & transaction

| Tình huống | Cơ chế |
|---|---|
| Nhiều lệnh trên draft | `UPDATE seat_map_versions SET revision=revision+1 WHERE id=$1 AND revision=$2 AND status='DRAFT'` đầu transaction; 0 dòng → 409 |
| Publish vs edit | Publish lấy `FOR UPDATE` trên version; lệnh edit chờ rồi thất bại do status/revision |
| Draft duy nhất | Partial unique index (BR-MAP-002) — không dựa vào kiểm tra ở ứng dụng |
| Archive vs bind | Archive `FOR UPDATE`; MOD-02 `checkBindable` `FOR SHARE` trong transaction gắn performance |
| Một yêu cầu thay đổi mở / seat map | Partial unique `WHERE status IN ('PENDING_APPROVAL','APPROVED')`; vi phạm → 409 `MAP_CHANGE_REQUEST_EXISTS` |
| Approval event trùng / tới muộn | Inbox dedup + `UPDATE … WHERE status='PENDING_APPROVAL'` |
| Batch lớn (sinh/import 50k) | 1 transaction, insert theo lô 1.000–5.000 dòng; `statement_timeout` riêng (đề xuất 60 s) |

## 7. Caching

| Dữ liệu | Nơi cache | Khóa | Vô hiệu hóa |
|---|---|---|---|
| Layout PUBLISHED | Bộ nhớ process (LRU) | `checksum` | Không cần (bất biến) |
| Layout công khai theo performance | HTTP `ETag` + `max-age=60` | `performanceId` | Rebind (sau khi yêu cầu thay đổi `APPLIED`) đổi checksum |
| Layout ở client | IndexedDB | `checksum` | Không cần |
| Thư viện mẫu | Bộ nhớ process | `organizationId` | Khi đổi `is_template` |
| Redis | Không dùng ở Phase 1 | — | Chờ PoC-01 / [ADR-008](../../18-decisions/ADR-008-redis-usage.md) |

## 8. Error handling, security, observability

| Chủ đề | Thiết kế |
|---|---|
| Error handling | Lỗi domain → problem+json `MAP_*` ([api-specification §5](api-specification.md#5-bảng-mã-lỗi-của-module)); lỗi không lường trước → 500 + correlation id; batch atomic |
| Security | Scope check theo organization của venue trước khi đọc dữ liệu (404 khi ngoài scope); import: body limit, JSON Schema `additionalProperties:false`, escape nhãn khi render; API công khai rate limit (MOD-14); không PII trong export/heatmap |
| Observability | Metrics: `map_change_request_total{status}`, `map_viewer_delta_apply_ms` (client), `map_command_duration_ms`, `map_validate_duration_ms{seats}`, `map_publish_total{result}`, `map_revision_conflict_total`, `map_public_layout_bytes`, `map_layout_cache_hit_ratio`; log có `versionId`, `revision`; trace publish |
| Client telemetry | Thời gian render lần đầu, FPS trung bình khi pan (lấy mẫu), số ghế — gửi ẩn danh để so với benchmark |

## 9. Patterns & SOLID

| Pattern | Dùng ở |
|---|---|
| Command (+ inverse) | Editor, undo/redo, API-MAP-006 |
| Strategy | `NumberingStrategy` (ASC_LTR, ASC_RTL, ODD_EVEN_CENTER, CONTINUOUS), `RowShapeGenerator` (Straight, Arc), `SectionShape` (Polygon, Rect, Circle, Arc), `SpatialIndex` (Grid, RTree) |
| Composite | Lệnh batch / multi-select |
| Specification | Các luật validate (`NoSeatOverlapRule`, `CompanionSeatRule`…) — mỗi luật một lớp |
| Ports & Adapters | `SeatMapQueryPort` cho module khác; `BookingStatusPort` (MOD-04) cho heatmap/impact; `VenuePort` (MOD-02: cổng, sức chứa, tier); `PricingPort` (MOD-07: readiness); `ApprovalPort` (MOD-01) |
| State | Vòng đời `SeatMapChangeRequest` ([state-machine §4](state-machine.md#4-yêu-cầu-thay-đổi-sơ-đồ-đã-mở-bán)) |
| Transactional Outbox | Publish event |

SOLID: SRP — validator tách khỏi command handler; OCP — thêm luật validate/scheme đánh số bằng lớp mới; LSP — mọi `SpatialIndex` cùng hợp đồng `insert/remove/query(rect)/nearest(point)`; ISP — port đọc cho MOD-04 (`listSeats`) tách khỏi port cho thuật toán (`getLayout`); DIP — application service phụ thuộc interface repository/port.

## 10. Quyết định mở

| # | Câu hỏi | Phương án | Cần gì để chốt |
|---|---|---|---|
| OD-MAP-1 | Ngưỡng hiệu năng render (FPS, time-to-first-render) cho 50.000 ghế | Đề xuất ở [benchmark-plan.md](benchmark-plan.md) | PoC-03 |
| OD-MAP-2 | Spatial index client: grid hay R-tree | Grid baseline | PoC-03 + benchmark §4 |
| OD-MAP-3 | Lưu snapshot jsonb khi publish (hybrid) | Có/không | Đo API-MAP-016 trên dataset L |
| OD-MAP-4 | Clone = copy đầy đủ (≈ 50k dòng/version) hay lưu delta | Copy đầy đủ (đơn giản, FK rõ) | Theo dõi dung lượng sau 6 tháng |
| OD-MAP-5 | Vị trí thư viện sinh ghế dùng chung FE/BE | `packages/*` (mindmap gốc (đánh số cũ)) vs trong Backend/Frontend | Quyết định cấu trúc repo (chưa có monorepo) |
| OD-MAP-6 | Publish (sơ đồ chưa gắn suất đang bán) cần người thứ hai duyệt? | Không (Phase 1) / tùy chọn theo tổ chức qua engine MOD-01 (phase sau). Thay đổi sơ đồ **đã mở bán** luôn cần phê duyệt (BR-MAP-038) | Phản hồi Organizer |
| OD-MAP-7 | Tỷ lệ tối thiểu ghế tiếp cận theo quy định địa phương | Chưa áp; chỉ kiểm ghép cặp companion | Nghiên cứu quy định |
| OD-MAP-8 | Rebind khi đổi bố cục — MOD-04 đồng bộ `performance_seats` theo `seat_key` | Thiết kế chung MOD-02/04 | Tài liệu MOD-04, MOD-12 |
| OD-MAP-9 | MOD-19 mô phỏng trên draft (chưa publish)? | Cho phép qua `getLayout` draft vào schema `sim` | Tài liệu MOD-19 |
| OD-MAP-10 | Đơn vị tọa độ 1 unit = 1 cm | Đề xuất | Xác nhận với dữ liệu địa điểm thật |
| OD-MAP-11 | Customer Seat Viewer hiển thị 8 trạng thái hay gộp nhóm (đặc tả §3.6 "Hiển thị trạng thái ghế theo thời gian thực") | Gộp nhóm cho khách theo BR-MAP-039, đủ 8 trạng thái cho role nội bộ | Chốt với UX và MOD-04 (payload WS cho khách) |
| OD-MAP-12 | Mâu thuẫn với MOD-02: luật đổi version chỉ khi performance `SCHEDULED` và chưa từng `ON_SALE` vs. FEAT-MAP-025/WF21 cho phép rebind sau khi bán nếu yêu cầu thay đổi `APPROVED` | Theo WF21 (đặc tả v2): MOD-02 bổ sung ngoại lệ "có yêu cầu thay đổi `APPROVED`" | Cập nhật business-rules MOD-02 |
| OD-MAP-13 | Mẫu nền tảng (do Super Admin quản lý) lưu ở tổ chức hệ thống hay bảng riêng | Tổ chức hệ thống + `is_template` | Quyết định khi có dữ liệu mẫu thật |

## 11. Ánh xạ bài toán kỹ thuật (mục IX đặc tả v2)

| Bài toán (đặc tả) | Kỹ thuật đặc tả gợi ý | Thiết kế MAP | Tham chiếu |
|---|---|---|---|
| Vẽ 50.000 ghế | Canvas, WebGL, Viewport Culling | Canvas 2D (ADR-006) với layer cache, LOD, culling theo spatial index; WebGL là phương án dự phòng nếu PoC-03 không đạt | [algorithms §5, §9](algorithms.md#5-spatial-index), BM-04, BM-05 |
| Xác định ghế khi click | Quadtree, Spatial Index | Uniform grid (baseline) vs R-tree STR; Quadtree được đánh giá cùng nhóm cây trong benchmark | [algorithms §5](algorithms.md#5-spatial-index), BM-06 |
| Sinh hàng ghế vòng cung | Geometry, Trigonometry | `RowShapeGenerator.Arc`, khu `ARC` tham số | [algorithms §3, §11](algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung) |
| Undo/Redo sơ đồ ghế | Command Pattern | Command + inverse, composite cho batch | [algorithms §6](algorithms.md#6-undoredo-command-stack) |
| Cập nhật trạng thái realtime (viewer) | — (bổ sung) | Áp delta theo `seq`, vẽ lại ô bẩn | [algorithms §13](algorithms.md#13-viewer-áp-delta-trạng-thái-lọc-và-tìm-ghế), BM-10 |

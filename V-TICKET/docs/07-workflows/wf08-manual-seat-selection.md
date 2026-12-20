# WF-GEN-008 — Chọn ghế thủ công (spec WF08)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M03 3.6, M04 4.1–4.2, 4.5](../04-requirements/product-specification-v2.md) (WF08) · 8 trạng thái ghế: [domain-model.md §3.4](../08-system-design/domain-model.md), [spec-v2-mapping.md §3.1](../04-requirements/spec-v2-mapping.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-03 workflows](../06-modules/03-seat-map-engine/workflows.md), [MOD-04 workflows](../06-modules/04-booking-engine/workflows.md). Kiểm soát đồng thời: [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md). Render: [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. "10.000 người cùng chọn một ghế", "50.000 ghế/sự kiện", "0% bán trùng ghế" là **mục tiêu nghiên cứu**, chưa đo.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-008 = spec **WF08** |
| Module | MOD-03 MAP (layout tĩnh, Customer Seat Viewer, spatial index) · MOD-04 BKG (trạng thái ghế theo suất, giữ ghế, đồng bộ realtime) · hỗ trợ: MOD-05 WRM (xác minh admission token), MOD-07 PRC (giá hiển thị, khóa giá khi giữ), MOD-16 FAE (hạn ngạch, Phase 4) |
| Phase | Phase 1 — viewer sơ đồ (MOD-03). Phase 2 — giữ ghế, đồng bộ realtime (MOD-04); luồng hoàn chỉnh từ Phase 2 |
| Actor | ROLE-01 Guest (xem sơ đồ, trạng thái, giá; bấm giữ ghế thì phải đăng nhập); ROLE-02 Customer (chọn và giữ ghế) |
| Trigger | Người dùng mở trang chọn ghế SCR-BKG-001 (`/events/{eventSlug}/performances/{performanceId}/seats`) từ chi tiết sự kiện ([WF-GEN-006](wf06-event-discovery.md)) hoặc sau khi được tiếp nhận ([WF-GEN-007](wf07-waiting-room.md)) |
| Input | `performanceId`; admission token (nếu suất có phòng chờ); bộ lọc ngân sách/hạng vé; mã ghế cần tìm; danh sách `performanceSeatId` đã chọn (1 … `order.max_tickets` = 6); `Idempotency-Key` khi giữ |
| Preconditions | Suất diễn `ON_SALE`, đợt mở bán đang hoạt động; `performance_seats` đã sinh ([WF-GEN-005](wf05-sales-configuration.md)); để giữ ghế: tài khoản `ACTIVE`, token hợp lệ nếu có phòng chờ |
| Output / Postconditions | `seat_holds` `ACTIVE` loại `CUSTOMER`, `expires_at = now + 300s`; các ghế đã chọn `AVAILABLE → HELD`; giá khóa trong `price_locks`; khách chuyển sang xác nhận đặt vé ([WF-GEN-012](wf12-order-voucher.md)). Hoặc không có thay đổi nào khi giữ thất bại |
| Portal | Customer Portal: SCR-BKG-001 (nhúng viewer SCR-MAP-009 và thanh lọc/tìm ghế/thẻ thông tin ghế SCR-MAP-017), SCR-BKG-005 (đếm ngược hold) |

## 2. Các bước chính

1. **Tải layout tĩnh.** API-MAP-016 trả section, hàng, ghế, tọa độ, phần tử của `seat_map_version` gắn với suất; cache theo `checksum` (ETag) vì version `PUBLISHED` bất biến (INV-008). Client dựng spatial index (quadtree) để xác định ghế khi click và render Canvas theo mức chi tiết (section khi thu nhỏ, từng ghế khi phóng to).
2. **Tải trạng thái động.** Client đăng ký WS room `performance:{id}` trước, rồi gọi API-BKG-001 lấy snapshot (`asOfSeq`). Delta `seat.status_changed` (gom 100 ms, `seq` tăng đơn điệu — BR-BKG-018) được buffer trong lúc tải snapshot và áp nếu `version` mới hơn. Hụt `seq` → API-BKG-002; ngoài buffer → tải lại snapshot (WF-BKG-005).
3. **Hiển thị thông tin ghế.** Giá tham khảo theo ghế/hạng từ MOD-07 (API-PRC-008; FEAT-MAP-037, BR-MAP-042), khoảng cách tới sân khấu và góc nhìn ước tính tính sẵn khi publish (FEAT-MAP-038, BR-MAP-041), cảnh báo `view_restriction` cho ghế bị che khuất (BR-MAP-025), cờ hỗ trợ tiếp cận. Chỉ ghế `AVAILABLE` chọn được. Khách thấy 4 nhóm trạng thái (D15, BR-MAP-039): `AVAILABLE` → Còn trống; `HELD`, `PAYMENT_PENDING` → Đang được giữ (ghế của chính khách đánh dấu riêng); `SOLD` → Đã bán; `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` → Không mở bán (không lộ lý do khóa nội bộ). Role nội bộ thấy đủ 8 trạng thái.
4. **Lọc và tìm** (SCR-MAP-017). Lọc theo ngân sách, theo hạng (FEAT-MAP-037); tìm ghế theo mã (ví dụ `B12`) → viewer zoom tới ghế (FEAT-MAP-038). Ghế được đề xuất từ [WF-GEN-009](wf09-seat-recommendation.md) được tô nổi bật trên cùng viewer, chỉ là lớp hiển thị (FEAT-MAP-039, BR-MAP-043, Phase 3).
5. **Chọn/bỏ chọn** phía client, tối đa 6 ghế, cùng một suất (INV-014; FEAT-MAP-036, BR-MAP-040 — MOD-04 kiểm tra lại khi giữ). Khu đứng không số: chọn số lượng thay vì ghế (FEAT-BKG-019). Khách có thể yêu cầu giữ nguyên nhóm ghế (`keepTogether`, FEAT-BKG-022, BR-BKG-034).
6. **Giữ ghế.** API-BKG-003 với `Idempotency-Key` và `X-Admission-Token`. MOD-04 trong **một transaction**:
   1. Xác minh token qua API-WRM-014 (BR-BKG-005); suất `ON_SALE`, đợt đang mở, hạng thuộc đợt và tổng vé của user trong đợt chưa vượt giới hạn (BR-BKG-009, BR-BKG-010, BR-BKG-033, FEAT-BKG-021); rate limit 5 request/10 giây (BR-BKG-024).
   2. Mỗi user tối đa một hold `CUSTOMER` hiệu lực mỗi suất (BR-BKG-004): đã có → thêm ghế vào hold hiện tại (API-BKG-006) thay vì tạo mới.
   3. Phase 4: `reserveQuota` của MOD-16 nếu đợt có hạn ngạch (API-FAE-023); MOD-16 yêu cầu thêm `reservePurchaseAllowance` (API-FAE-027) trong cùng transaction để đếm giới hạn mua theo tài khoản/sự kiện (FEAT-FAE-012, BR-FAE-024).
   4. `PricingService.lockPrices` (API-PRC-023): giá đã đổi so với lúc khách xem → `409` kèm giá mới, khách xác nhận lại (BR-PRC-006).
   5. `UPDATE performance_seats SET status = 'HELD', hold_id = :holdId, version = version + 1 WHERE id = ANY(:ids) AND status = 'AVAILABLE'`; số dòng ≠ số ghế yêu cầu → ROLLBACK toàn bộ, `409 BKG_SEAT_UNAVAILABLE` kèm danh sách ghế đã mất (all-or-nothing — BR-BKG-008).
   6. INSERT `seat_holds` (`ACTIVE`, `CUSTOMER`, `expires_at = now + hold.ttl_seconds`), `seat_hold_items`, `price_locks`, `idempotency_records`, outbox `booking.hold.created`; COMMIT.
7. **Sau khi giữ.** Broadcaster phát delta `seat.status_changed` (ghế `HELD`) cho mọi client đang xem suất; MOD-05 chuyển entry `USED`; SCR-BKG-005 hiển thị đếm ngược theo `expiresAt` + `serverNow`, WS `hold.expiring` khi còn 60 giây.
8. **Tiếp tục.** Khách có thể đổi lựa chọn (thêm/bỏ ghế trong hold khi chưa tạo đơn — API-BKG-006/API-BKG-007) rồi sang xác nhận đặt vé SCR-BKG-002 → [WF-GEN-012](wf12-order-voucher.md). Nhả ghế, hết hạn hold: [WF-GEN-011](wf11-seat-hold-release.md).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Customer Portal viewer
    participant MAP as MOD-03 MAP
    participant WS as WS gateway
    participant BKG as MOD-04 BKG
    participant WRM as MOD-05 WRM
    participant PRC as MOD-07 PRC
    participant DB as PostgreSQL
    C->>FE: Mở trang chọn ghế
    FE->>MAP: API-MAP-016 layout theo version
    MAP-->>FE: Layout, ETag checksum
    FE->>WS: Subscribe performance
    FE->>BKG: API-BKG-001 snapshot trạng thái
    BKG-->>FE: Trạng thái ghế, asOfSeq
    FE->>FE: Dựng quadtree, áp delta đã buffer, render Canvas
    C->>FE: Chọn 4 ghế AVAILABLE, bấm Giữ ghế
    FE->>BKG: API-BKG-003, Idempotency-Key, admission token
    BKG->>WRM: API-WRM-014 verify token
    WRM-->>BKG: Hợp lệ
    BKG->>DB: BEGIN, INSERT seat_holds ACTIVE
    BKG->>PRC: lockPrices trong cùng transaction
    PRC-->>BKG: Giá khóa theo hạng
    BKG->>DB: UPDATE performance_seats HELD WHERE status AVAILABLE
    alt Đủ 4 dòng
        BKG->>DB: INSERT items, outbox booking.hold.created, COMMIT
        BKG-->>FE: 201 holdId, expiresAt, serverNow
        WS-->>FE: seat.status_changed HELD
    else Thiếu dòng
        BKG->>DB: ROLLBACK
        BKG-->>FE: 409 BKG_SEAT_UNAVAILABLE kèm ghế đã mất
        FE->>FE: Bỏ chọn ghế đã mất, giữ các ghế còn lại
    end
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Mở trang chọn ghế"] --> B{"Suất ON_SALE?"}
    B -- "Không" --> B1["Hiển thị sơ đồ chỉ xem, không chọn được"]
    B -- "Có" --> C["Layout, snapshot, subscribe WS"]
    C --> D["Chọn ghế AVAILABLE, tối đa 6"]
    D --> E{"Đã đăng nhập và ACTIVE?"}
    E -- "Không" --> E1["WF-GEN-001 rồi quay lại, giữ lựa chọn phía client"]
    E1 --> D
    E -- "Có" --> F{"Cần admission token và token hợp lệ?"}
    F -- "Thiếu hoặc hết hạn" --> F1["403, quay lại phòng chờ"]
    F -- "Hợp lệ hoặc không cần" --> G{"Đã có hold ACTIVE cho suất?"}
    G -- "Có" --> G1["Thêm ghế vào hold hiện tại"]
    G -- "Không" --> H["Tạo hold mới"]
    G1 --> I{"Giá đổi so với lúc xem?"}
    H --> I
    I -- "Có" --> I1["409, khách xác nhận giá mới"]
    I1 --> D
    I -- "Không" --> J{"Mọi ghế còn AVAILABLE?"}
    J -- "Không" --> J1["409 BKG_SEAT_UNAVAILABLE, rollback toàn bộ"]
    J1 --> D
    J -- "Có" --> K["Hold ACTIVE 300 giây, ghế HELD"]
    K --> L["Xác nhận đặt vé, WF-GEN-012"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Mọi ghế còn `AVAILABLE`, điều kiện hợp lệ | Bước 1–8 | Hold `ACTIVE`, ghế `HELD` |
| Alternative — thêm ghế vào hold | Đã có hold `ACTIVE` của suất (tab khác, thiết bị khác) | API-BKG-006 thêm item, tổng ≤ 6; mọi tab dùng chung hold (BR-BKG-019) | Một hold duy nhất |
| Alternative — khu đứng | Hạng vé không phân ghế | Giữ theo số lượng bằng bộ đếm có điều kiện (INV-009) | Hold có số lượng, không có ghế cụ thể |
| Alternative — ghế khuất tầm nhìn | Ghế có `view_restriction` | Hiển thị cảnh báo, khách xác nhận trước khi giữ | Giữ bình thường |
| Alternative — đổi ghế sau khi giữ | Khách muốn đổi sang ghế khác trong cùng hold | API-BKG-025: giữ ghế mới rồi mới trả ghế cũ trong một transaction, giới hạn số lần đổi (FEAT-BKG-023, BR-BKG-036) | Không mất ghế cũ nếu ghế mới không giữ được |
| Failure — tranh chấp | Ghế vừa bị người khác giữ | `409 BKG_SEAT_UNAVAILABLE`, không giữ một phần; client bỏ chọn ghế mất (WF-BKG-002) | Khách chọn lại |
| Failure — giá đổi | Giá động đổi giữa lúc xem và giữ | `409` kèm giá mới (BR-PRC-006) | Khách xác nhận hoặc bỏ |
| Failure — vượt giới hạn | > 6 ghế, nhiều suất, vượt rate limit, vượt giới hạn mua trong đợt, hết quota, tài khoản đang bị hạn chế (MOD-16) | `422`/`429`/`FAE_QUOTA_EXCEEDED` | Không ghi DB |
| Failure — chưa đăng nhập | Guest bấm giữ ghế | Chuyển đăng nhập, lựa chọn giữ phía client (không giữ chỗ phía server) | Ghế có thể bị người khác giữ trong lúc đó |
| Failure — bán bị tạm dừng | `SALES_PAUSED` giữa lúc chọn | `409`, viewer khóa chọn ghế | Hold đã có vẫn thanh toán được tới hạn |
| Cancellation | Khách bỏ chọn trước khi giữ | Chỉ đổi trạng thái phía client | Không ghi DB |
| Cancellation — bỏ ghế sau khi giữ | Khách bỏ ghế/bỏ hết | [WF-GEN-011](wf11-seat-hold-release.md): `HELD → AVAILABLE` | Ghế trả về bán |
| Expiry | Admission token hết hạn khi đang chọn | `403`, quay lại phòng chờ | Không có hold |
| Recovery — mất kết nối | WS đứt, đóng tab | Hold **không** bị nhả (BR-BKG-020); kết nối lại → API-BKG-005 khôi phục hold và thời gian còn lại; lấy delta theo `lastSeq` | Khách tiếp tục |
| Recovery — WS quá tải | Delta chậm khi mở bán | Client có thể thấy ghế "trống" đã bị giữ; **không ảnh hưởng đúng đắn** vì MOD-04 kiểm tra lại bằng UPDATE có điều kiện | `409` thay vì bán trùng |
| Recovery — gửi lại request | Mạng lỗi sau khi server đã commit | Gửi lại cùng `Idempotency-Key` → trả kết quả đã lưu (BR-BKG-011) | Không tạo hold trùng |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1–5 | `seat_map_versions`, `map_*` (MAP); `performance_seats` (BKG); `price_tables` (PRC) | Chỉ đọc |
| 6 | `seat_holds` (BKG) | INSERT `ACTIVE`, loại `CUSTOMER`, `expires_at` |
| 6 | `seat_hold_items` (BKG) | INSERT, `is_active = true` |
| 6 | `performance_seats` (BKG) | UPDATE `AVAILABLE → HELD`, `hold_id`, `version + 1` |
| 6 | `price_locks` (PRC) | INSERT `ACTIVE` trong transaction của BKG |
| 6 | `quota_buckets` (FAE, Phase 4) | UPDATE `used` có điều kiện |
| 6 | `idempotency_records` (Shared kernel, `scope = BKG`) | INSERT kết quả theo `Idempotency-Key` |
| 6 | `outbox_messages` (Shared kernel) | INSERT `booking.hold.created` |
| 7 | `queue_entries` (WRM) | UPDATE `ADMITTED → USED` khi tiêu thụ event |

Chuyển trạng thái ghế duy nhất của luồng: `AVAILABLE → HELD` (domain-model §3.4).

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `booking.hold.created` | MOD-04 BKG | MOD-05 WRM (entry `USED`), MOD-17 FRG (cập nhật heatmap), MOD-18 REC (vô hiệu phương án chứa ghế), MOD-16 FAE (thống kê) | Bước 6 thành công |
| `catalog.performance.sales_paused` | MOD-02 EVT | MOD-04 BKG (từ chối hold mới) | Bán bị tạm dừng |
| `pricing.price.changed` | MOD-07 PRC | Customer Portal làm mới giá hiển thị qua lần đọc kế tiếp | Giá động đổi |

WebSocket (không phải domain event): `seat.status_changed` (MOD-04), `hold.expiring` (MOD-04) — [websocket-events.md](../10-api/websocket-events.md).

## 8. Xử lý lỗi và bù trừ

- **Một transaction, all-or-nothing:** hold, item, ghế, khóa giá, quota, idempotency record, outbox cùng commit hoặc cùng rollback. Không có hold chỉ giữ một phần ghế.
- Lưới an toàn thứ hai: partial unique index `seat_hold_items(performance_seat_id) WHERE is_active` — nếu logic sai, DB vẫn chặn (lỗi 23505 → `409` + cảnh báo P1). Deadlock → rollback + `409`.
- Thứ tự khóa dòng: cập nhật ghế theo `id` tăng dần để giảm deadlock khi nhiều hold chồng ghế.
- Không có tiền thật trong bước giữ ghế; không cần bù trừ tài chính. Ghế giữ mà không thanh toán được trả về bởi hết hạn hold ([WF-GEN-011](wf11-seat-hold-release.md)).

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-001 | Một ghế tối đa một hold hiệu lực hoặc một đơn `PAID` |
| Invariant | INV-008, INV-009, INV-010, INV-014 | Layout bất biến; không vượt sức chứa hạng; giá tính phía server; một hold/đơn một suất |
| Business rule | BR-BKG-001 … BR-BKG-011, BR-BKG-018 … BR-BKG-021, BR-BKG-024 | Hold TTL, tối đa 6 vé, một hold/user/suất, cần token, điều kiện bán, all-or-nothing, idempotency, seq delta, nhiều tab, mất kết nối, đổi trạng thái chỉ qua BKG, rate limit |
| Business rule | BR-BKG-030, BR-BKG-033, BR-BKG-034, BR-BKG-036 | 8 trạng thái ghế; giới hạn theo đợt; giữ nguyên nhóm; đổi ghế nguyên tử |
| Business rule | BR-PRC-005, BR-PRC-006, BR-MAP-025 | Khóa giá khi giữ; giá đổi phải xác nhận lại; cảnh báo ghế khuất tầm nhìn |
| Business rule | BR-MAP-039 … BR-MAP-043 | Trạng thái theo đối tượng xem (D15); chọn ghế trên viewer; khoảng cách/góc nhìn là ước lượng; giá trên sơ đồ là tham khảo; ghế đề xuất chỉ là lớp hiển thị |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-MAP-006 (tải và render sơ đồ), WF-MAP-009 (xem trạng thái realtime và chọn ghế), WF-BKG-001 (bước giữ ghế), WF-BKG-002 (tranh chấp), WF-BKG-005 (snapshot + delta), WF-BKG-006 (nhiều tab, mất kết nối), WF-PRC-003 (báo giá và khóa giá) |
| Feature | FEAT-MAP-013 Zoom và Pan, FEAT-MAP-024 Cung cấp dữ liệu sơ đồ cho suất diễn; FEAT-BKG-001 Chọn ghế, FEAT-BKG-002 Giữ ghế, FEAT-BKG-004 Đếm ngược, FEAT-BKG-006 Đồng bộ thời gian thực, FEAT-BKG-009 Kiểm tra trạng thái, FEAT-BKG-010 Xử lý nhiều tab, FEAT-BKG-011 Chống đặt trùng, FEAT-BKG-013 Xử lý mất kết nối, FEAT-BKG-019 Vé khu đứng, FEAT-BKG-021 Phân bổ ghế theo đợt, FEAT-BKG-022 Giữ nguyên nhóm, FEAT-BKG-023 Đổi ghế nguyên tử; FEAT-MAP-036 … FEAT-MAP-039 (trạng thái realtime và chọn ghế, giá và lọc, tìm ghế/khoảng cách/góc nhìn, ghế đề xuất); FEAT-PRC-006 Khóa giá; FEAT-WRM-012 Xác minh admission token; FEAT-FAE-012 (Phase 4) |
| API | API-MAP-016; API-BKG-001, API-BKG-002, API-BKG-003, API-BKG-004, API-BKG-005, API-BKG-006, API-BKG-007, API-BKG-025; API-WRM-014; API-PRC-008, API-PRC-023; API-FAE-023, API-FAE-027 |
| Screen | SCR-BKG-001, SCR-BKG-005, SCR-MAP-009, SCR-MAP-017 |

## 11. Ghi chú và quyết định mở

- Cơ chế kiểm soát đồng thời baseline: UPDATE có điều kiện trong PostgreSQL; Redis lock là phương án so sánh chờ PoC-01 ([ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md), Proposed).
- Khách thấy 4 nhóm trạng thái, role nội bộ thấy đủ 8 (D15, BR-MAP-039).
- MOD-16 yêu cầu MOD-04 gọi `reservePurchaseAllowance` (API-FAE-027) trong transaction hold (BR-FAE-024); tài liệu MOD-04 chưa mô tả lời gọi này — cần MOD-04 bổ sung trước Phase 4.

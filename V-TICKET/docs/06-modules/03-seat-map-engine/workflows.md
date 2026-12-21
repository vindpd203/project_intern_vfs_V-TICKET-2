# Workflows — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Luồng liên module end-to-end theo đặc tả v2: WF04 (WF-GEN-004) [wf04-venue-seat-map-design.md](../../07-workflows/wf04-venue-seat-map-design.md), WF05 (WF-GEN-005) [wf05-sales-configuration.md](../../07-workflows/wf05-sales-configuration.md), WF08 (WF-GEN-008) [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md), WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md), WF11 (WF-GEN-011) [wf11-seat-hold-release.md](../../07-workflows/wf11-seat-hold-release.md), WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md), WF22 (WF-GEN-022) [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md). Luồng tổng hợp cũ [seat-map-flow.md](../../07-workflows/wf04-venue-seat-map-design.md) giữ để tham khảo.

| WF | Tên | Loại luồng | UC | WF đặc tả v2 |
|---|---|---|---|---|
| WF-MAP-001 | Thiết kế → validate → publish | Thành công, thất bại | UC-MAP-001, 002, 005, 006 | WF04 (WF-GEN-004) |
| WF-MAP-002 | Import JSON thành draft | Thành công, thất bại, hủy (dry-run) | UC-MAP-008 | WF04 (WF-GEN-004) |
| WF-MAP-003 | Clone version và gắn suất diễn mới | Thành công, liên module | UC-MAP-007, UC-MAP-010 | WF04 (WF-GEN-004), WF05 (WF-GEN-005) |
| WF-MAP-004 | Đổi bố cục khi đang bán | Liên module, phục hồi | UC-MAP-012 | WF21 (WF-GEN-021), WF22 (WF-GEN-022) |
| WF-MAP-005 | Xung đột chỉnh sửa đồng thời | Thất bại, phục hồi | UC-MAP-004 | WF04 (WF-GEN-004) |
| WF-MAP-006 | Tải và render sơ đồ cho khách | Thành công, thay thế (cache), thất bại | UC-MAP-010 | WF08 (WF-GEN-008) |
| WF-MAP-007 | Archive version | Thành công, bị từ chối | UC-MAP-007 | — |
| WF-MAP-008 | Yêu cầu thay đổi sơ đồ đã mở bán có phê duyệt | Liên module, phê duyệt, thất bại, phục hồi | UC-MAP-018 | WF21 (WF-GEN-021) |
| WF-MAP-009 | Khách xem trạng thái realtime và chọn ghế | Thành công, đồng thời, thất bại | UC-MAP-019 | WF08 (WF-GEN-008), WF09 (WF-GEN-009), WF11 (WF-GEN-011) |

---

## WF-MAP-001 — Thiết kế → validate → publish

| Mục | Nội dung |
|---|---|
| Actor | Venue Manager / Organizer |
| Trigger | Venue cần sơ đồ mới |
| Input | Tên sơ đồ, nguồn (trống/mẫu/nhân bản), kích thước canvas, tham số section/hàng/ghế, cấu hình ghế (hạng, vùng giá, trạng thái mặc định, tầm nhìn) |
| Output | Version `PUBLISHED` |
| DB changes | INSERT `seat_maps`, `seat_map_versions` (DRAFT), layer `Default`; INSERT/UPDATE/DELETE `map_*` trong draft + 1 dòng `seat_map_revisions` mỗi lệnh; UPDATE `seat_map_versions.status/checksum/published_*`; UPDATE `seat_maps.latest_published_version_id`; INSERT `outbox_messages`, `audit_logs` |
| Events | `venue.seat_map.created` (nội bộ), `venue.seat_map_version.published` |
| Failure handling | Lỗi validate → giữ DRAFT, trả báo cáo; 409 revision → tải lại; lỗi DB trong publish → rollback toàn bộ (status vẫn DRAFT, không có event) |

```mermaid
flowchart TD
    A["Tạo sơ đồ (API-MAP-001)"] --> B["Draft v1"]
    B --> C["Vẽ sân khấu, khán đài"]
    C --> D["Sinh hàng và ghế (API-MAP-007)"]
    D --> E["Lối đi, cổng, vật cản, tiếp cận"]
    E --> E2["Cấu hình ghế: hạng, vùng giá, trạng thái mặc định"]
    E2 --> F
    F["Validate (API-MAP-009)"]
    F -->|"Có lỗi"| G["Sửa theo báo cáo"]
    G --> F
    F -->|"0 lỗi"| H{"Có cảnh báo?"}
    H -->|"Có"| I["Xác nhận acknowledgeWarnings"]
    H -->|"Không"| J["Publish (API-MAP-010)"]
    I --> J
    J -->|"409 revision"| K["Tải lại draft"]
    K --> F
    J -->|"200"| L["PUBLISHED + outbox event"]
```

## WF-MAP-002 — Import JSON thành draft

| Mục | Nội dung |
|---|---|
| Actor | Venue Manager / Organizer |
| Trigger | Có file JSON từ công cụ ngoài/môi trường khác |
| Input | File JSON, `dryRun`, `preserveSeatKeys` |
| Output | Báo cáo (dry-run) hoặc draft mới |
| DB changes | Dry-run: không. Thật: INSERT version DRAFT + `map_*` hàng loạt trong 1 transaction; audit `seat_map.imported` |
| Events | Không có event miền (draft không phát) |
| Failure handling | Bất kỳ lỗi nào → rollback toàn bộ, không có draft dở dang; người dùng hủy ở bước dry-run → không ghi gì |

```mermaid
flowchart TD
    A["Chọn file"] --> B{"Kích thước ≤ giới hạn?"}
    B -->|"Không"| X1["413 MAP_IMPORT_TOO_LARGE"]
    B -->|"Có"| C["Zod kiểm tra phía client"]
    C --> D["API-MAP-013 dryRun=true"]
    D --> E{"Schema, giới hạn ghế, draft tồn tại?"}
    E -->|"Lỗi"| X2["422 hoặc 409 kèm đường dẫn lỗi"]
    E -->|"OK"| F["Hiển thị báo cáo"]
    F -->|"Hủy"| Z["Kết thúc, không ghi"]
    F -->|"Xác nhận"| G["API-MAP-013 dryRun=false"]
    G --> H["Transaction: insert version + map_*"]
    H --> I["Draft mới, mở editor"]
```

## WF-MAP-003 — Clone version và gắn suất diễn mới

| Mục | Nội dung |
|---|---|
| Actor | Organizer; System (MOD-02, MOD-04) |
| Trigger | Mùa diễn mới dùng bố cục chỉnh sửa |
| Input | `basedOnVersionId` |
| Output | Version mới PUBLISHED, performance mới gắn version đó |
| DB changes | INSERT draft + copy `map_*` (giữ `seat_key`); publish như WF-MAP-001; MOD-02 UPDATE `performances.seat_map_version_id`; MOD-04 INSERT `performance_seats` khi ON_SALE |
| Events | `venue.seat_map_version.published` → MOD-02 cập nhật danh sách version có thể chọn; `catalog.performance.sales_opened` (MOD-02) → MOD-04 sinh tồn kho |
| Failure handling | MOD-04 sinh tồn kho thất bại → MOD-04 retry idempotent theo `(performance_id, map_seat_id)`; MAP không bị ảnh hưởng |

```mermaid
sequenceDiagram
    actor O as Organizer
    participant MAP as MOD-03 MAP
    participant EVT as MOD-02 EVT
    participant BKG as MOD-04 BKG
    O->>MAP: API-MAP-004 clone v3
    MAP-->>O: Draft v4 (seat_key giữ nguyên)
    O->>MAP: Sửa + API-MAP-010 publish v4
    MAP-->>EVT: venue.seat_map_version.published (outbox)
    O->>EVT: Tạo performance, chọn v4
    EVT->>MAP: API-MAP-019 kiểm tra v4 PUBLISHED
    MAP-->>EVT: BINDABLE
    EVT-->>BKG: catalog.performance.sales_opened
    BKG->>MAP: API-MAP-019 listSeats(v4)
    BKG->>BKG: INSERT performance_seats (AVAILABLE)
```

## WF-MAP-004 — Đổi bố cục khi đang bán

| Mục | Nội dung |
|---|---|
| Actor | Organizer / Venue Manager / Operator; MOD-02, MOD-04, MOD-12 |
| Trigger | Bố cục thực tế thay đổi khi performance đang bán; liên kết WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md); bước phê duyệt chi tiết ở WF-MAP-008 |
| Input | `newVersionId` (PUBLISHED), `performanceId`, `reason` |
| Output | Quyết định `REBIND_ALLOWED` hoặc `RECOVERY_REQUIRED` |
| DB changes | MAP: chỉ INSERT `audit_logs` + outbox `venue.seat_map_version.impact_assessed`; MOD-02/04/17 thay đổi dữ liệu của mình |
| Events | `venue.seat_map_version.impact_assessed` (nội bộ); `recovery.incident.reported` (MOD-12 phát nếu tạo incident) |
| Failure handling | MOD-04 không trả trạng thái ghế → 503, không đưa ra quyết định (fail-closed); MOD-12 lỗi khi tạo incident → báo cáo vẫn lưu, người dùng thử lại |

```mermaid
flowchart TD
    A["Version mới PUBLISHED"] --> B["API-MAP-018 đánh giá tác động"]
    B --> C["Diff theo seat_key: removed, moved, relabeled, categoryChanged"]
    C --> D["Hỏi MOD-04 trạng thái các ghế bị ảnh hưởng"]
    D -->|"Lỗi"| X["503, không quyết định"]
    D --> E{"Có ghế HELD, PAYMENT_PENDING, SOLD hoặc RECOVERY_HOLD bị ảnh hưởng?"}
    E -->|"Không"| F["REBIND_ALLOWED"]
    F --> F2["Yêu cầu thay đổi được duyệt (WF-MAP-008)"]
    F2 --> G["MOD-02 tạm dừng bán, gắn version mới"]
    G --> H["MOD-04 đồng bộ performance_seats theo seat_key"]
    H --> I["MOD-02 mở bán lại"]
    E -->|"Có"| J["RECOVERY_REQUIRED"]
    J --> K["Yêu cầu thay đổi + incident MOD-12"]
    K --> L["MOD-12: phân tích, phương án, phê duyệt (SOD-02)"]
    L --> M["Tái phân bổ WF22 rồi MOD-02 gắn version mới"]
```

## WF-MAP-005 — Xung đột chỉnh sửa đồng thời

| Mục | Nội dung |
|---|---|
| Actor | Hai editor A, B cùng draft |
| Trigger | Cả hai gửi lệnh từ cùng `baseRevision` |
| Input | Lệnh + `baseRevision=r` |
| Output | Một lệnh thành công (r+1), lệnh kia 409 |
| DB changes | `UPDATE seat_map_versions SET revision=r+1 WHERE id=? AND revision=r` — chỉ một request khớp |
| Events | WS `seat_map.revision_changed` tới editor khác đang mở draft |
| Failure handling | Bên thua: rollback thay đổi local, tải lại draft (API-MAP-005), xóa undo/redo stack, hiển thị "Bản nháp vừa được người khác cập nhật" |

```mermaid
sequenceDiagram
    participant A as Editor A
    participant B as Editor B
    participant API as MAP API
    A->>API: move (baseRevision=7)
    B->>API: delete (baseRevision=7)
    API-->>A: 200 revision=8
    API-->>B: 409 MAP_REVISION_CONFLICT currentRevision=8
    API-->>B: WS seat_map.revision_changed (8)
    B->>API: GET API-MAP-005
    B->>B: Rollback local, xóa undo stack
```

## WF-MAP-006 — Tải và render sơ đồ cho khách

| Mục | Nội dung |
|---|---|
| Actor | Guest/Customer |
| Trigger | Mở trang chọn ghế SCR-BKG-001 `/events/:eventSlug/performances/:performanceId/seats` (route thuộc MOD-04, Customer Portal); WF08 (WF-GEN-008) [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md) |
| Input | `performanceId` |
| Output | Canvas hiển thị ghế + trạng thái |
| DB changes | Không |
| Events | Client subscribe WS `seat.status_changed` (do MOD-04 phát) |
| Failure handling | Layout lỗi mạng → retry 3 lần lùi lũy thừa, hiển thị lỗi + nút thử lại; trạng thái ghế lỗi → hiển thị layout, khóa chọn ghế |

```mermaid
sequenceDiagram
    participant C as Browser
    participant CDN as HTTP cache
    participant MAP as MAP API-MAP-016
    participant BKG as MOD-04
    C->>CDN: GET /performances/{id}/seat-map
    alt Cache hit theo checksum
        CDN-->>C: 200/304 layout
    else Miss
        CDN->>MAP: GET
        MAP-->>CDN: 200 layout, ETag=checksum
        CDN-->>C: layout
    end
    C->>BKG: Lấy trạng thái ghế (snapshot)
    C->>C: Dựng spatial index, render LOD
    BKG-->>C: WS seat.status_changed (delta)
```

## WF-MAP-007 — Archive version

| Mục | Nội dung |
|---|---|
| Actor | Organizer / Venue Manager; Operator (conditional) |
| Trigger | Bố cục cũ không còn dùng |
| Input | `versionId` |
| Output | Version `ARCHIVED` |
| DB changes | UPDATE `status`, `archived_at/by` (trigger cho phép đúng các cột này); audit |
| Events | `venue.seat_map_version.archived` (nội bộ) |
| Failure handling | Còn performance active → 409 + danh sách; MOD-02 không phản hồi → 503 (fail-closed, không archive) |

```mermaid
flowchart TD
    A["Yêu cầu archive"] --> B{"Status PUBLISHED?"}
    B -->|"Không"| X1["409 MAP_INVALID_STATE"]
    B -->|"Có"| C["Hỏi MOD-02 performance đang dùng"]
    C -->|"Lỗi"| X2["503 fail-closed"]
    C --> D{"Còn performance chưa kết thúc?"}
    D -->|"Có"| X3["409 MAP_VERSION_IN_USE"]
    D -->|"Không"| E["ARCHIVED + audit + event nội bộ"]
```

## WF-MAP-008 — Yêu cầu thay đổi sơ đồ đã mở bán có phê duyệt

| Mục | Nội dung |
|---|---|
| Actor | Organizer / Venue Manager (người tạo); người duyệt theo approval policy (Organizer khác hoặc Operator); System (MOD-01, MOD-02, MOD-04, MOD-12, MOD-14) |
| Liên kết | WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md); WF22 (WF-GEN-022) [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md) khi cần tái phân bổ |
| Trigger | Có version mới PUBLISHED cho seat map mà performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` đang dùng version cũ |
| Input | `newVersionId`, `performanceIds`, `reason`, `incidentId?` |
| Output | Yêu cầu `APPLIED` (performance đã gắn version mới) hoặc `REJECTED`/`CANCELLED` |
| DB changes | MAP: INSERT/UPDATE `seat_map_change_requests`, outbox, `audit_logs`. MOD-01: `approval_requests`. MOD-02: `performances.seat_map_version_id`. MOD-04/MOD-12: dữ liệu của mình |
| Events | `venue.seat_map_version.change_requested` (canonical); `identity.approval.approved`/`rejected`/`expired` (consume); nội bộ `venue.seat_map_change_request.approved`/`rejected`/`cancelled`/`applied` |
| Failure handling | MOD-04 hoặc MOD-01 không khả dụng khi tạo → 503, rollback, không có yêu cầu; đã có yêu cầu mở → 409 `MAP_CHANGE_REQUEST_EXISTS`; approval tới sau khi suất bắt đầu → `CANCELLED` (EC-MAP-029); rebind thất bại một phần → giữ `APPROVED`, MOD-02 thử lại từng performance |

```mermaid
sequenceDiagram
    actor O as Organizer
    participant MAP as MOD-03 MAP
    participant BKG as MOD-04 BKG
    participant ACC as MOD-01 Approval
    participant RCV as MOD-12 RCV
    participant EVT as MOD-02 EVT
    participant NTF as MOD-14 NTF
    actor R as Người duyệt
    O->>MAP: API-MAP-025 tạo yêu cầu (v2 cho suất P)
    MAP->>BKG: Trạng thái ghế bị ảnh hưởng
    BKG-->>MAP: affected theo 8 trạng thái
    MAP->>ACC: Tạo approval request (SEAT_MAP_CHANGE)
    MAP-->>RCV: venue.seat_map_version.change_requested
    MAP-->>O: 201 PENDING_APPROVAL
    ACC-->>R: Yêu cầu chờ duyệt (qua MOD-14)
    R->>ACC: Duyệt
    ACC-->>MAP: identity.approval.approved
    MAP->>MAP: APPROVED
    MAP-->>NTF: venue.seat_map_change_request.approved
    alt RECOVERY_REQUIRED
        RCV->>RCV: Phương án tái phân bổ (WF22), phê duyệt SOD-02, thực thi
    end
    EVT->>MAP: getApprovedChangeRequest(seatMap, P)
    MAP-->>EVT: APPROVED, newVersionId
    EVT->>EVT: Tạm dừng bán, gắn v2
    EVT->>MAP: confirmChangeApplied(request, P)
    MAP->>MAP: APPLIED
```

## WF-MAP-009 — Khách xem trạng thái realtime và chọn ghế

| Mục | Nội dung |
|---|---|
| Actor | Guest / Customer; System (MOD-04, MOD-06/MOD-18, MOD-07) |
| Liên kết | WF08 (WF-GEN-008) [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md); WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md); WF11 (WF-GEN-011) [wf11-seat-hold-release.md](../../07-workflows/wf11-seat-hold-release.md) |
| Trigger | Khách mở trang chọn ghế SCR-BKG-001 có nhúng SCR-MAP-009/SCR-MAP-017 |
| Input | `performanceId`; thao tác lọc/tìm/chọn của khách |
| Output | Tập ghế đã chọn chuyển sang MOD-04 để giữ ghế |
| DB changes | MAP: không. MOD-04: tạo hold khi khách bấm "Giữ ghế" |
| Events | WS `seat.status_changed` (MOD-04 phát, có `seq`); không có event MAP mới |
| Failure handling | Mất WS hoặc lệch `seq` → nhãn "Dữ liệu có thể đã cũ", khóa nút giữ ghế, tải lại snapshot (EC-MAP-026); ghế đang chọn bị người khác giữ → bỏ chọn + thông báo (EC-MAP-025); bảng giá lỗi → ẩn giá, khóa lọc ngân sách; ghế đề xuất đã bị giữ → ẩn phương án (EC-MAP-030) |

```mermaid
sequenceDiagram
    actor C as Khách
    participant V as Viewer (SCR-MAP-009/017)
    participant MAP as MAP API-MAP-016
    participant PRC as MOD-07 bảng giá
    participant BKG as MOD-04 BKG
    participant REC as MOD-06/MOD-18
    C->>V: Mở trang chọn ghế
    V->>MAP: Layout công khai (cache theo checksum)
    V->>PRC: Bảng giá theo vùng giá và hạng
    V->>BKG: Snapshot trạng thái + seq
    V->>V: Dựng spatial index, HashMap mã ghế
    BKG-->>V: WS seat.status_changed (delta)
    C->>V: Lọc ngân sách, tìm "B-12"
    V->>V: Làm mờ ghế ngoài bộ lọc, zoom tới ghế
    opt Khách xin đề xuất
        V->>REC: Phương án ghế đề xuất
        REC-->>V: Danh sách phương án
    end
    C->>V: Chọn tối đa order.max_tickets ghế AVAILABLE
    C->>V: Giữ ghế
    V->>BKG: Tạo hold (Idempotency-Key)
    BKG-->>V: HELD, hết hạn sau 5 phút
```

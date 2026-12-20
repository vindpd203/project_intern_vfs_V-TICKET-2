# WF-GEN-004 — Tạo địa điểm và thiết kế sơ đồ ghế (spec WF04)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M02 2.3, M03 3.1–3.5](../04-requirements/product-specification-v2.md) (WF04) · ánh xạ: [spec-v2-mapping.md §3.1, §7, §9](../04-requirements/spec-v2-mapping.md) · bảng và trạng thái: [domain-model.md §2, §3.3](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-03 workflows](../06-modules/03-seat-map-engine/workflows.md), [MOD-02 workflows](../06-modules/02-event-management/workflows.md). Thuật toán: [seat-generation.md](../11-algorithms/seat-generation.md), [spatial-indexing.md](../11-algorithms/spatial-indexing.md). Render Canvas 2D: [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. "50.000 ghế/sự kiện" là mục tiêu nghiên cứu (PoC-03 render), **chưa đo**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-004 = spec **WF04** |
| Module | MOD-02 EVT (`venues`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules`) · MOD-03 MAP (`seat_maps`, `seat_map_versions`, `map_sections`, `map_rows`, `map_seats`, `map_elements`) · hỗ trợ: MOD-01 ACC (scope tổ chức/địa điểm) |
| Phase | Phase 1 — Nền tảng quản lý (đặc tả v2 giao Venue Manager thiết kế sơ đồ ngay Phase 1, xem DM-OPEN-03) |
| Actor | ROLE-04 Venue Manager (chính, scope `ORGANIZATION` hoặc `VENUE`); ROLE-03 Organizer (tạo địa điểm, chỉnh/clone sơ đồ của tổ chức); ROLE-07 Operator (xem, hỗ trợ; không publish thay tổ chức) |
| Trigger | Venue Manager chọn "Thêm địa điểm" tại SCR-EVT-009 (`/organizer/venues`), sau đó mở Seat Map Studio (`/organizer/studio/...`) để tạo sơ đồ cho địa điểm |
| Input | **Địa điểm:** tên, địa chỉ, tọa độ, sức chứa tham chiếu, khu vực, cổng vào, tiện ích, lối đi, số chỗ hỗ trợ tiếp cận, lịch sử dụng và khung bảo trì. **Sơ đồ:** kích thước canvas, mẫu có sẵn (tùy chọn), sân khấu, khán đài, section hình chữ nhật/tròn/vòng cung/đa giác, tham số sinh hàng (số ghế, khoảng cách ghế và hàng, kiểu đánh số, bán kính và góc cung), lối đi, cổng, khu đứng (sức chứa), chỗ xe lăn + ghế đi kèm, vật cản, vùng hạn chế tầm nhìn, thuộc tính ghế (nhãn hạng/khu, màu, VIP, ghế không bán, ghế hỏng/bảo trì, ghế dành riêng) |
| Preconditions | Tổ chức `ACTIVE` ([WF-GEN-002](wf02-organization-onboarding.md)); người dùng có ROLE-04 hoặc ROLE-03 trong scope; mỗi sơ đồ tối đa một version `DRAFT` (BR-MAP-002) |
| Output / Postconditions | `venues` `ACTIVE` kèm khu, cổng, tiện ích, lịch; `seat_map_versions` `PUBLISHED` (bất biến, INV-008) có `checksum`; MOD-02 cho phép chọn version này khi tạo suất diễn tại địa điểm |
| Portal | Organizer Portal: SCR-EVT-009 (danh sách địa điểm), SCR-EVT-020 (khu, cổng, tiện ích, tiếp cận), SCR-EVT-021 (lịch địa điểm, bảo trì); Seat Map Studio `/organizer/studio/...`: SCR-MAP-001 … SCR-MAP-007, SCR-MAP-012 (tạo sơ đồ trống/từ mẫu/nhân bản), SCR-MAP-013 (layer), SCR-MAP-014 (cấu hình ghế), SCR-MAP-015 (lịch sử chỉnh sửa) |

## 2. Các bước chính

1. **Tạo địa điểm.** API-EVT-016 → INSERT `venues` (`ACTIVE`, thuộc đúng một tổ chức — BR-EVT-024). Cấu hình `venue_zones` (khu, API-EVT-062), `venue_gates` (cổng, API-EVT-063 — về sau MOD-09 sinh `gates` vận hành theo suất từ đây), `venue_amenities` (API-EVT-064) theo BR-EVT-044; `venue_schedules` (lịch sử dụng và khung bảo trì, API-EVT-065..067; dùng để chặn trùng lịch suất diễn — BR-EVT-007, BR-EVT-045, [WF-EVT-015](../06-modules/02-event-management/workflows.md)).
2. **Tạo sơ đồ.** SCR-MAP-012 → API-MAP-001 → INSERT `seat_maps` (thuộc venue) + `seat_map_versions` `DRAFT`. Ba cách khởi tạo (FEAT-MAP-026, BR-MAP-026): trống/mẫu có sẵn (API-MAP-021; đánh dấu sơ đồ làm mẫu qua API-MAP-022); clone từ version cũ (API-MAP-004, giữ `seat_key` — BR-MAP-012); import JSON (API-MAP-013, chạy dry-run trước — WF-MAP-002).
3. **Thiết kế.** Trong Seat Map Editor (SCR-MAP-002), mỗi thao tác là một command gửi API-MAP-006 kèm `revision` (optimistic concurrency, BR-MAP-017); undo/redo theo command (BR-MAP-016). Sinh hàng ghế hàng loạt (API-MAP-007; hàng vòng cung tính theo hình học lượng giác — [seat-generation.md](../11-algorithms/seat-generation.md)), đánh số lại (API-MAP-008). Section theo hình dạng tham số chữ nhật/tròn/vòng cung (FEAT-MAP-027, BR-MAP-027), cổng gắn với `venue_gates` của địa điểm (FEAT-MAP-028, BR-MAP-028), nhóm/căn chỉnh, khóa đối tượng và layer (FEAT-MAP-029, FEAT-MAP-030, BR-MAP-029; bảng `map_layers`); mỗi command ghi `seat_map_revisions` (FEAT-MAP-035, BR-MAP-037).
4. **Cấu hình ghế.** Gán nhãn hạng/khu (category là nhãn, **không phải giá** — BR-MAP-010; giá gán ở [WF-GEN-005](wf05-sales-configuration.md)); gán vùng giá (price zone — nhãn, giá thuộc MOD-07: FEAT-MAP-031, BR-MAP-030); đánh dấu `view_restriction` cho ghế bị che khuất (thuộc tính, không phải trạng thái ghế, ghế vẫn bán được kèm cảnh báo — BR-MAP-025, BR-MAP-032; D3); khu đứng với sức chứa (BR-MAP-008); chỗ xe lăn phải có ghế đi kèm (BR-MAP-009); ghế kỹ thuật `sellable = false`; trạng thái mặc định `map_seats.default_status` ∈ `SELLABLE`/`MAINTENANCE` (kèm `maintenance_reason` `BROKEN`/`MAINTENANCE`)/`RESERVED` (kèm `reserved_for`)/`NOT_FOR_SALE` — dùng làm trạng thái khởi tạo của `performance_seats` (FEAT-MAP-032, BR-MAP-031).
5. **Kiểm tra.** API-MAP-009 trả báo cáo lỗi/cảnh báo theo từng ghế/section: ghế chồng nhau (BR-MAP-006), trùng mã ghế (BR-MAP-004), ghế ngoài section hoặc không thuộc hàng (BR-MAP-007), vượt giới hạn ghế mỗi version (BR-MAP-005), tổng sức chứa so với `venues.reference_capacity` (BR-MAP-034), ghế chưa có nhãn hạng/khu.
6. **Xem trước và so sánh.** SCR-MAP-007 xem như khách; SCR-MAP-005 + API-MAP-015 so sánh với version trước (thêm/bớt/đổi ghế theo `seat_key`).
7. **Publish.** API-MAP-010 chỉ khi báo cáo 0 lỗi (BR-MAP-018; cảnh báo phải được xác nhận). Một transaction: `seat_map_versions DRAFT → PUBLISHED`, tính `checksum`, ghi `published_at/by`, cập nhật `seat_maps.latest_published_version_id`, outbox `venue.seat_map_version.published`, audit. Từ đây trigger DB chặn mọi UPDATE nội dung (INV-008).
8. **Sẵn sàng cho suất diễn.** MOD-02 tiêu thụ `venue.seat_map_version.published` → version xuất hiện trong danh sách chọn ở SCR-EVT-005. Khi Organizer gắn version cho suất diễn, MOD-02 xác nhận qua port nội bộ API-MAP-019 rằng version `PUBLISHED` và cùng địa điểm (BR-EVT-008, BR-MAP-003).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor VM as Venue Manager
    participant EVT as MOD-02 EVT
    participant ST as Seat Map Studio
    participant MAP as MOD-03 MAP
    participant OB as Outbox relay
    VM->>EVT: API-EVT-016 tạo địa điểm
    EVT->>EVT: INSERT venues ACTIVE, zones, gates, amenities, schedules
    EVT-->>VM: 201 venue
    VM->>ST: Mở Seat Map Studio
    ST->>MAP: API-MAP-001 tạo sơ đồ
    MAP-->>ST: seat_map và version DRAFT, revision 1
    loop Mỗi thao tác chỉnh sửa
        ST->>MAP: API-MAP-006 command kèm revision
        alt Revision khớp
            MAP-->>ST: 200 revision mới
        else Người khác đã sửa
            MAP-->>ST: 409, tải lại draft
        end
    end
    ST->>MAP: API-MAP-007 sinh hàng ghế
    ST->>MAP: API-MAP-009 validate
    MAP-->>ST: Báo cáo lỗi và cảnh báo
    ST->>MAP: API-MAP-010 publish
    MAP->>MAP: TX version PUBLISHED, checksum, outbox
    OB->>EVT: venue.seat_map_version.published
    EVT->>EVT: Version được phép gắn cho suất diễn
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Tạo hoặc chọn địa điểm"] --> B{"Cách khởi tạo sơ đồ"}
    B -- "Mẫu hoặc trống" --> C["Version DRAFT mới"]
    B -- "Clone version cũ" --> C
    B -- "Import JSON" --> B1{"Dry-run hợp lệ?"}
    B1 -- "Không" --> B2["422 kèm đường dẫn lỗi, không ghi gì"]
    B1 -- "Có" --> C
    C --> D["Vẽ section, sinh hàng, cấu hình ghế"]
    D --> E{"Validate: có lỗi?"}
    E -- "Có" --> D
    E -- "Không" --> F{"Có cảnh báo?"}
    F -- "Có" --> F1["Xác nhận từng cảnh báo"]
    F1 --> G["Publish: PUBLISHED, bất biến"]
    F -- "Không" --> G
    G --> H{"Cần sửa sau publish?"}
    H -- "Chưa suất nào dùng" --> I["Clone thành DRAFT mới, giữ seat_key"]
    I --> D
    H -- "Suất ON_SALE đang dùng" --> J["WF-GEN-021: đổi sơ đồ sau khi bán, cần phê duyệt"]
    H -- "Không" --> K["Gắn cho suất diễn ở MOD-02"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Validate 0 lỗi, publish thành công | Bước 1–8 | Version `PUBLISHED`, gắn được cho suất diễn |
| Alternative — clone | Mùa diễn mới dùng bố cục gần giống | API-MAP-004 → sửa → publish (WF-MAP-003) | Version mới; `seat_key` ổn định giúp ánh xạ ghế cũ–mới |
| Alternative — import JSON | Sơ đồ soạn ở môi trường khác | WF-MAP-002: dry-run → xác nhận → INSERT hàng loạt trong một transaction | Draft mới |
| Alternative — khu đứng | Địa điểm có khu không số | Section loại khu đứng có `capacity`, không sinh `map_seats` từng chỗ | Tồn kho khu đứng dùng bộ đếm (INV-009) |
| Failure — validate | Ghế chồng, trùng mã, ngoài section, thiếu ghế đi kèm xe lăn | Báo cáo lỗi, giữ `DRAFT` | Không publish |
| Failure — xung đột chỉnh sửa | Hai người sửa cùng draft | `409` theo `revision`; client tải lại và áp lại thao tác (WF-MAP-005) | Không mất dữ liệu đã lưu |
| Failure — sửa version đã publish | Bất kỳ UPDATE nội dung nào | Bị chặn bởi domain + trigger DB (INV-008) | Hướng dẫn clone |
| Failure — trùng lịch địa điểm | Suất diễn mới chồng lịch/khung bảo trì trong `venue_schedules` | MOD-02 từ chối khi tạo suất (BR-EVT-007) | Chọn thời gian khác |
| Cancellation | Bỏ draft | API-MAP-012 xóa version `DRAFT` (chưa từng publish) | Không ảnh hưởng version đã publish |
| Expiry | Không áp dụng (draft không có hạn) | — | — |
| Recovery — publish lỗi | Lỗi DB giữa transaction publish | Rollback toàn bộ: vẫn `DRAFT`, không có event | Publish lại |
| Recovery — đổi sau khi bán | Bố cục thực tế đổi khi suất đang bán | Không sửa version; tạo version mới và đi luồng [WF-GEN-021](wf21-seat-map-change-after-sale.md) (phê duyệt + đánh giá tác động MOD-12) | Vé đã bán không bị đổi ghế khi chưa có chấp nhận (INV-011) |
| Recovery — khôi phục version cũ | Thiết kế mới sai, muốn quay về version trước | FEAT-MAP-034: tạo draft mới từ version cũ trong phạm vi an toàn (BR-MAP-036), không sửa version đã publish | Draft mới, publish lại theo bước 5–7 |
| Recovery — lưu trữ | Version cũ không còn dùng | WF-MAP-007: `PUBLISHED → ARCHIVED` chỉ khi không còn suất chưa kết thúc dùng nó (BR-MAP-014) | Version vẫn đọc được cho vé lịch sử |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `venues`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules` (EVT) | INSERT/UPDATE |
| 2 | `seat_maps`, `seat_map_versions` (MAP) | INSERT sơ đồ + version `DRAFT` |
| 3–4 | `map_sections`, `map_rows`, `map_seats`, `map_elements`, `map_layers` (MAP) | INSERT/UPDATE/DELETE trong version `DRAFT` (thuộc tính `view_restriction`, `sellable`, `default_status`, `maintenance_reason`, `reserved_for`, vùng giá, nhãn hạng/khu, cờ tiếp cận) |
| 3–4 | `seat_map_revisions` (MAP) | INSERT một revision mỗi command (lịch sử chỉnh sửa) |
| 7 | `seat_map_versions`, `seat_maps` (MAP) | UPDATE `DRAFT → PUBLISHED`, `checksum`, `latest_published_version_id` |
| 7 | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT cùng transaction |
| 8 | `performances` (EVT) | UPDATE `seat_map_version_id` khi Organizer gắn version (thực hiện trong WF-GEN-003/005) |

`performance_seats` **chưa** được tạo ở luồng này; tồn kho theo suất được sinh khi chuẩn bị mở bán ([WF-GEN-005](wf05-sales-configuration.md)).

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `venue.seat_map_version.published` | MOD-03 MAP | MOD-02 EVT (danh sách version chọn được), MOD-06 SSA (tính sẵn điểm tĩnh theo version — BR-SSA-022), MOD-17 FRG (cache đồ thị kề theo version) | Bước 7 |
| `venue.seat_map_version.change_requested` | MOD-03 MAP | MOD-01 ACC (phê duyệt), MOD-12 RCV (đánh giá tác động) | Chỉ khi đổi sơ đồ của suất đang bán — chuyển sang WF-GEN-021 |

## 8. Xử lý lỗi và bù trừ

- Mỗi command chỉnh sửa là một transaction nhỏ có `revision`; lỗi giữa chừng không để draft ở trạng thái nửa vời.
- Import JSON chạy trong **một** transaction; lỗi bất kỳ → rollback, không có draft dở dang.
- Publish là transaction duy nhất ghi trạng thái + checksum + outbox; không thể có event `published` cho version vẫn `DRAFT`.
- Không có dữ liệu giao dịch hay tiền trong luồng này; không cần giao dịch bù trừ.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-008 | Version `PUBLISHED` bất biến |
| Invariant | INV-009 | Sức chứa khu đứng là trần cho tồn kho khu đó |
| Business rule | BR-MAP-001 … BR-MAP-009 | Bất biến version, một draft/sơ đồ, chỉ gắn version `PUBLISHED`, mã ghế duy nhất, giới hạn ghế, không va chạm, ghế thuộc một section/hàng, sức chứa khu đứng, chỗ xe lăn có ghế đi kèm |
| Business rule | BR-MAP-010, BR-MAP-012, BR-MAP-014, BR-MAP-016, BR-MAP-017, BR-MAP-018, BR-MAP-025 | Category không phải giá, `seat_key` ổn định, điều kiện archive, undo/redo, optimistic concurrency, publish cần validate 0 lỗi, ghế khuất tầm nhìn |
| Business rule | BR-MAP-026 … BR-MAP-032, BR-MAP-034, BR-MAP-036, BR-MAP-037 | Mẫu và nhân bản, hình dạng khu vực, cổng, nhóm/khóa/layer, vùng giá, trạng thái mặc định, hạn chế tầm nhìn là thuộc tính, kiểm tra sức chứa, khôi phục an toàn, lịch sử revision |
| Business rule | BR-EVT-007, BR-EVT-008, BR-EVT-024, BR-EVT-044, BR-EVT-045 | Không trùng lịch địa điểm; suất gắn version `PUBLISHED`; quy tắc địa điểm; khu/cổng/tiện ích; lịch và bảo trì |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-MAP-001 (thiết kế → validate → publish), WF-MAP-002 (import JSON), WF-MAP-003 (clone và gắn suất mới), WF-MAP-005 (xung đột chỉnh sửa), WF-MAP-007 (archive); WF-EVT-015 (lịch địa điểm và bảo trì) |
| Feature | FEAT-EVT-004 Quản lý địa điểm, FEAT-EVT-025 Khu vực/cổng/tiện ích/tiếp cận, FEAT-EVT-026 Lịch sử dụng và bảo trì; FEAT-MAP-001 … FEAT-MAP-021 (sân khấu, khán đài, hàng ghế, sinh ghế, đánh số, vòng cung, VIP, khu đứng, lối đi, vật cản, tiếp cận, công cụ chỉnh sửa, collision detection, version history, import/export, preview), FEAT-MAP-023 Publish phiên bản sơ đồ, FEAT-MAP-024 Cung cấp dữ liệu sơ đồ cho suất diễn, FEAT-MAP-026 … FEAT-MAP-035 (khởi tạo/mẫu, hình dạng khu vực, cổng, group/căn chỉnh, khóa và layer, vùng giá, trạng thái mặc định, kiểm tra sức chứa, khôi phục phiên bản, lịch sử chỉnh sửa) |
| API | API-EVT-016, API-EVT-017, API-EVT-018, API-EVT-019, API-EVT-062 … API-EVT-067; API-MAP-001 … API-MAP-015, API-MAP-019, API-MAP-021, API-MAP-022, API-MAP-024 |
| Screen | SCR-EVT-009, SCR-EVT-020, SCR-EVT-021; SCR-MAP-001 … SCR-MAP-007, SCR-MAP-012, SCR-MAP-013, SCR-MAP-014, SCR-MAP-015 |

## 11. Ghi chú và quyết định mở

- Trạng thái mặc định ở cấp sơ đồ (`map_seats.default_status`, BR-MAP-031) được MOD-04 dùng làm trạng thái ban đầu của `performance_seats` khi sinh tồn kho — xem [WF-GEN-005](wf05-sales-configuration.md).
- Ghế khuất tầm nhìn là thuộc tính `map_seats.view_restriction` (D3); `performance_seats.view_restricted` của MOD-04 là bản chụp boolean lúc khởi tạo tồn kho.
- MVP không chia sẻ địa điểm giữa các tổ chức (BR-EVT-024).

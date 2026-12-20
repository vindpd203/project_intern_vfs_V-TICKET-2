# Use Cases — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Danh mục

| UC | Tên | Actor chính | Feature | Priority |
|---|---|---|---|---|
| UC-MAP-001 | Tạo sơ đồ, sân khấu và khán đài | Venue Manager, Organizer | FEAT-MAP-001, 002, 007, 008, 027, 028 | Phase 1 |
| UC-MAP-002 | Sinh hàng ghế và đánh số | Venue Manager, Organizer | FEAT-MAP-003, 004, 005, 006 | Phase 1 |
| UC-MAP-003 | Khai báo lối đi, vật cản, chỗ tiếp cận | Venue Manager, Organizer | FEAT-MAP-009, 010, 011 | Phase 1 |
| UC-MAP-004 | Chỉnh sửa bố cục trên canvas | Venue Manager, Organizer | FEAT-MAP-012..017 | Phase 1 |
| UC-MAP-005 | Kiểm tra va chạm và hợp lệ | Venue Manager, Organizer, System | FEAT-MAP-018 | Phase 1 |
| UC-MAP-006 | Publish phiên bản | Venue Manager, Organizer | FEAT-MAP-023 | Phase 1 |
| UC-MAP-007 | Quản lý lịch sử phiên bản | Venue Manager, Organizer, Operator | FEAT-MAP-019 | Phase 1 |
| UC-MAP-008 | Import/Export JSON | Venue Manager, Organizer | FEAT-MAP-020 | Phase 1 |
| UC-MAP-009 | Xem trước sơ đồ | Venue Manager, Organizer, Operator | FEAT-MAP-013, 021 | Phase 1 |
| UC-MAP-010 | Tải sơ đồ cho suất diễn | Guest, Customer, System | FEAT-MAP-013, 024 | Phase 1 |
| UC-MAP-011 | Xem heatmap và dashboard sơ đồ ghế | Organizer, Operator, Analyst | FEAT-MAP-022 | Phase 2 |
| UC-MAP-012 | Đổi bố cục khi đang bán | Venue Manager, Organizer, Operator | FEAT-MAP-025 | Phase 2 · Phase 4 |
| UC-MAP-013 | Khởi tạo sơ đồ từ mẫu hoặc nhân bản | Venue Manager, Organizer | FEAT-MAP-026 | Phase 1 |
| UC-MAP-014 | Nhóm, căn chỉnh, khóa đối tượng và quản lý layer | Venue Manager, Organizer | FEAT-MAP-029, 030 | Phase 1 |
| UC-MAP-015 | Cấu hình thuộc tính ghế | Venue Manager, Organizer | FEAT-MAP-007, 010, 011, 031, 032 | Phase 1 |
| UC-MAP-016 | Kiểm tra sức chứa và sẵn sàng bán | Venue Manager, Organizer, System (MOD-02) | FEAT-MAP-033 | Phase 1 · Phase 2 |
| UC-MAP-017 | Khôi phục phiên bản và xem lịch sử chỉnh sửa | Venue Manager, Organizer, Operator | FEAT-MAP-034, 035 | Phase 1 |
| UC-MAP-018 | Yêu cầu thay đổi sơ đồ đã mở bán | Venue Manager, Organizer, Operator, người duyệt, System | FEAT-MAP-025 | Phase 2 · Phase 4 |
| UC-MAP-019 | Khách xem sơ đồ realtime và chọn ghế | Guest, Customer | FEAT-MAP-036, 037, 038, 039 | Phase 2 · Phase 3 |

```mermaid
flowchart LR
    VM["Venue Manager / Organizer"] --> U1["UC-MAP-001 Tạo sơ đồ"]
    VM --> U2["UC-MAP-002 Sinh hàng ghế"]
    VM --> U3["UC-MAP-003 Lối đi, vật cản, tiếp cận"]
    VM --> U4["UC-MAP-004 Chỉnh sửa canvas"]
    VM --> U5["UC-MAP-005 Validate"]
    VM --> U6["UC-MAP-006 Publish"]
    VM --> U7["UC-MAP-007 Lịch sử phiên bản"]
    VM --> U8["UC-MAP-008 Import/Export"]
    VM --> U9["UC-MAP-009 Preview"]
    VM --> U12["UC-MAP-012 Đổi bố cục khi đang bán"]
    VM --> U13["UC-MAP-013 Từ mẫu / nhân bản"]
    VM --> U14["UC-MAP-014 Nhóm, căn chỉnh, khóa, layer"]
    VM --> U15["UC-MAP-015 Cấu hình ghế"]
    VM --> U16["UC-MAP-016 Sức chứa và sẵn sàng"]
    VM --> U17["UC-MAP-017 Khôi phục và lịch sử"]
    VM --> U18["UC-MAP-018 Yêu cầu thay đổi"]
    OP --> U18
    OP --> U17
    OP["Operator"] --> U9
    OP --> U11["UC-MAP-011 Heatmap"]
    OP --> U12
    AN["Analyst"] --> U11
    CU["Guest / Customer"] --> U10["UC-MAP-010 Tải sơ đồ suất diễn"]
    CU --> U19["UC-MAP-019 Xem realtime, chọn ghế"]
    SYS["MOD-02 / MOD-04"] --> U10
    U6 -. include .-> U5
    U12 -. include .-> U7
    U12 -. include .-> U18
    U19 -. include .-> U10
    U16 -. include .-> U15
```

## 2. Đặc tả

### UC-MAP-001 — Tạo sơ đồ, sân khấu và khán đài

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Địa điểm mới cần sơ đồ; hoặc tạo thêm sơ đồ cấu hình khác (concert vs hội nghị) |
| Preconditions | Đăng nhập; PERM-MAP-001, PERM-MAP-003; venue thuộc tổ chức |
| Postconditions | `seat_maps` + version 1 `DRAFT`; có STAGE và ≥ 1 section |
| Main flow | 1. Mở SCR-MAP-001, chọn "Tạo sơ đồ" (SCR-MAP-012, nguồn "Trống") → 2. Nhập tên, kích thước canvas → 3. API-MAP-001 tạo map + draft v1 → 4. Mở editor → 5. Vẽ STAGE (FEAT-MAP-001) → 6. Vẽ section, nhập code/kind/category (FEAT-MAP-002, 007) → 7. Lưu từng lệnh (API-MAP-006) |
| Alternative flows | A1. Section STANDING + capacity (FEAT-MAP-008). A2. Bắt đầu từ import JSON → UC-MAP-008. A3. Bắt đầu từ mẫu/nhân bản → UC-MAP-013. A4. Khu bằng công cụ hình RECT/CIRCLE/ARC (FEAT-MAP-027) thay vì vẽ đa giác. A5. Đặt cổng ra vào `ENTRANCE` gắn `gate_code` của venue (FEAT-MAP-028) |
| Exception flows | E1. Tên sơ đồ trùng trong venue → 409 `MAP_NAME_DUPLICATE`. E2. Code section trùng → 409 `MAP_SECTION_CODE_DUPLICATE`. E3. Revision lệch → 409, tải lại |
| Business rules | BR-MAP-002, BR-MAP-006, BR-MAP-010, BR-MAP-017, BR-MAP-021 |
| Permissions | PERM-MAP-001, PERM-MAP-003 |
| Requirements | FR-MAP-001, FR-MAP-002, FR-MAP-007, FR-MAP-008 |
| Acceptance criteria | AC-MAP-001, AC-MAP-002, AC-MAP-007, AC-MAP-008 |

### UC-MAP-002 — Sinh hàng ghế và đánh số

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Section SEATED cần ghế |
| Preconditions | Draft, section SEATED tồn tại |
| Postconditions | Hàng + ghế được tạo, nhãn duy nhất, `seat_count` cập nhật |
| Main flow | 1. Chọn section → 2. Mở SCR-MAP-003 → 3. Chọn kiểu hàng (thẳng/cung) → 4. Nhập số hàng, nhãn, ghế/hàng, spacing, scheme đánh số → 5. Xem preview client → 6. Xác nhận → API-MAP-007 → 7. Server sinh tất định + collision cục bộ → 8. Hiển thị kết quả, cảnh báo |
| Alternative flows | A1. Đánh số lại sau khi sinh (API-MAP-008). A2. Hàng cung. A3. Chế độ `replace` sinh lại hàng có sẵn |
| Exception flows | E1. Vượt `max_seats_per_version` → 422, không ghi gì. E2. Tham số hình học sai → 422. E3. Nhãn trùng → 409 kèm danh sách |
| Business rules | BR-MAP-004, BR-MAP-005, BR-MAP-011, BR-MAP-012, BR-MAP-024 |
| Permissions | PERM-MAP-003 |
| Requirements | FR-MAP-003, FR-MAP-004, FR-MAP-005, FR-MAP-006 |
| Acceptance criteria | AC-MAP-003, AC-MAP-004, AC-MAP-005, AC-MAP-006 |

### UC-MAP-003 — Khai báo lối đi, vật cản, chỗ tiếp cận

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Bố cục thực tế có lối đi/cột/chỗ xe lăn |
| Preconditions | Draft |
| Postconditions | Phần tử AISLE/OBSTACLE, ghế WHEELCHAIR/COMPANION; cờ dẫn xuất cập nhật ở lần validate |
| Main flow | 1. Vẽ AISLE (hoặc ngắt hàng) → 2. Vẽ OBSTACLE, bật `blocksView` → 3. Chọn ghế, đặt `seatType` → 4. Chạy validate → 5. Xem ghế khuất/thiếu ghế đi kèm |
| Alternative flows | A1. Sinh ghế với `aisleEvery=N` |
| Exception flows | E1. Ghế chồng lối đi → lỗi `SEAT_ON_ELEMENT`. E2. Thiếu ghế đi kèm → lỗi `ACCESSIBLE_COMPANION_MISSING` |
| Business rules | BR-MAP-006, BR-MAP-009, BR-MAP-025 |
| Permissions | PERM-MAP-003 |
| Requirements | FR-MAP-009, FR-MAP-010, FR-MAP-011 |
| Acceptance criteria | AC-MAP-009, AC-MAP-010, AC-MAP-011 |

### UC-MAP-004 — Chỉnh sửa bố cục trên canvas

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Cần tinh chỉnh vị trí/góc |
| Preconditions | Draft mở trong editor |
| Postconditions | Mỗi thao tác hoàn tất = 1 lệnh đã lưu, revision tăng, lệnh vào undo stack |
| Main flow | 1. Zoom/pan tới vùng cần sửa → 2. Chọn (click/marquee) → 3. Kéo/xoay/resize hoặc copy/paste → 4. Thả chuột → lệnh gửi API-MAP-006 → 5. Undo/redo khi cần |
| Alternative flows | A1. Phím tắt (mũi tên, Ctrl+D nhân bản). A2. Panel thuộc tính nhập số chính xác |
| Exception flows | E1. 409 revision → rollback client, tải lại, xóa undo stack. E2. Mất mạng → hàng đợi lệnh local tối đa 20 lệnh, khóa editor khi đầy |
| Business rules | BR-MAP-016, BR-MAP-017, BR-MAP-021, BR-MAP-023 |
| Permissions | PERM-MAP-003 |
| Requirements | FR-MAP-012, FR-MAP-013, FR-MAP-014, FR-MAP-015, FR-MAP-016, FR-MAP-017 |
| Acceptance criteria | AC-MAP-012..AC-MAP-017 |

### UC-MAP-005 — Kiểm tra va chạm và hợp lệ

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer; System (khi publish) |
| Trigger | Bấm "Kiểm tra" hoặc publish |
| Preconditions | Draft |
| Postconditions | Báo cáo lỗi/cảnh báo; cờ dẫn xuất `is_aisle`, `view_restriction` (COMPUTED), `distance_to_stage`, `view_angle_deg` cập nhật (`is_obstructed_view` — Deprecated (ADR-014) → `view_restriction`) |
| Main flow | 1. API-MAP-009 → 2. Broad-phase lưới + narrow-phase → 3. Kiểm tra nhãn, category, tiếp cận, bóng khuất → 4. SCR-MAP-004 hiển thị danh sách, click → zoom tới lỗi |
| Alternative flows | A1. Validate cục bộ một section khi sinh ghế |
| Exception flows | E1. Timeout → 503 `MAP_VALIDATION_TIMEOUT` |
| Business rules | BR-MAP-006, 007, 009, 010, 018, 025 |
| Permissions | PERM-MAP-002 |
| Requirements | FR-MAP-018 |
| Acceptance criteria | AC-MAP-018 |

### UC-MAP-006 — Publish phiên bản

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Bố cục hoàn tất, cần dùng cho suất diễn |
| Preconditions | Draft; PERM-MAP-005; revision khớp |
| Postconditions | `PUBLISHED`, checksum, outbox `venue.seat_map_version.published`, audit |
| Main flow | 1. SCR-MAP-004 → 2. Xem báo cáo, xác nhận cảnh báo → 3. API-MAP-010 → 4. Transaction: khóa version, validate lại, cập nhật status, outbox, audit → 5. Thông báo thành công; editor chuyển chỉ đọc |
| Alternative flows | A1. Có cảnh báo → yêu cầu `acknowledgeWarnings` |
| Exception flows | E1. Lỗi validate → 422. E2. Người khác vừa sửa → 409 revision. E3. Đã publish (double-click) → 409 `MAP_VERSION_IMMUTABLE` (idempotent về kết quả) |
| Business rules | BR-MAP-001, BR-MAP-017, BR-MAP-018, BR-MAP-019, BR-MAP-022 |
| Permissions | PERM-MAP-005 |
| Requirements | FR-MAP-023 |
| Acceptance criteria | AC-MAP-023, AC-MAP-026 |

```mermaid
sequenceDiagram
    actor U as Venue Manager
    participant FE as Studio (SCR-MAP-004)
    participant API as MAP API
    participant DB as PostgreSQL
    U->>FE: Bấm Publish
    FE->>API: POST /seat-map-versions/{id}/publish (baseRevision)
    API->>DB: SELECT version FOR UPDATE
    API->>API: Validate toàn bộ
    alt Có lỗi
        API-->>FE: 422 MAP_VALIDATION_FAILED
    else Hợp lệ
        API->>DB: UPDATE status=PUBLISHED, checksum
        API->>DB: INSERT outbox venue.seat_map_version.published
        API->>DB: INSERT audit_logs
        API-->>FE: 200 PUBLISHED
    end
```

### UC-MAP-007 — Quản lý lịch sử phiên bản

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer (ghi); Operator, Admin (đọc) |
| Trigger | Cần sửa bố cục đã publish, so sánh, dọn dẹp |
| Preconditions | Seat map có ≥ 1 version |
| Postconditions | Draft mới / version archived / draft bị xóa |
| Main flow | 1. SCR-MAP-005 → 2. "Tạo bản nháp từ vN" → API-MAP-004 → 3. Mở editor |
| Alternative flows | A1. So sánh hai version → API-MAP-015. A2. Archive → API-MAP-011. A3. Xóa draft → API-MAP-012 |
| Exception flows | E1. Đã có draft → 409 + link draft. E2. Archive version đang dùng → 409 + danh sách performance |
| Business rules | BR-MAP-002, BR-MAP-012, BR-MAP-014, BR-MAP-022 |
| Permissions | PERM-MAP-002, PERM-MAP-003, PERM-MAP-004, PERM-MAP-006 |
| Requirements | FR-MAP-019 |
| Acceptance criteria | AC-MAP-019, AC-MAP-030 |

### UC-MAP-008 — Import/Export JSON

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Có sơ đồ sinh từ công cụ ngoài; sao lưu; chuyển môi trường |
| Preconditions | Không có draft khác (import) |
| Postconditions | Draft mới (import) hoặc file JSON (export); audit |
| Main flow | 1. SCR-MAP-006 chọn file → 2. Zod kiểm tra sơ bộ → 3. `dryRun=true` xem báo cáo → 4. Import thật → API-MAP-013 → 5. Mở draft |
| Alternative flows | A1. Export → API-MAP-014 |
| Exception flows | E1. 413 quá lớn. E2. 422 schema. E3. 422 vượt giới hạn ghế |
| Business rules | BR-MAP-002, BR-MAP-005, BR-MAP-012, BR-MAP-015, BR-MAP-022 |
| Permissions | PERM-MAP-007, PERM-MAP-008 |
| Requirements | FR-MAP-020 |
| Acceptance criteria | AC-MAP-020 |

### UC-MAP-009 — Xem trước sơ đồ

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer, Operator |
| Trigger | Kiểm tra trải nghiệm khách |
| Preconditions | PERM-MAP-002 |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. SCR-MAP-007 → 2. API-MAP-005 → 3. Viewer render, zoom/pan → 4. Chuyển desktop/mobile, bật giả lập trạng thái |
| Alternative flows | A1. Preview từ editor bằng dữ liệu bộ nhớ |
| Exception flows | E1. 404 version |
| Business rules | BR-MAP-020, BR-MAP-021 |
| Permissions | PERM-MAP-002 |
| Requirements | FR-MAP-013, FR-MAP-021 |
| Acceptance criteria | AC-MAP-013, AC-MAP-021 |

### UC-MAP-010 — Tải sơ đồ cho suất diễn

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer; System (MOD-02 gắn version, MOD-04 sinh tồn kho) |
| Trigger | Khách mở trang chọn ghế; MOD-04 chuẩn bị mở bán |
| Preconditions | Performance gắn version PUBLISHED |
| Postconditions | Client có hình học; MOD-04 có danh sách ghế |
| Main flow | 1. Client gọi API-MAP-016 → 2. Nhận layout (ETag = checksum) → 3. Gọi MOD-04 lấy trạng thái ghế → 4. Viewer ghép hình học + trạng thái |
| Alternative flows | A1. MOD-04 gọi API-MAP-019 (in-process) khi performance chuyển `ON_SALE` để sinh `performance_seats`. A2. 304 Not Modified |
| Exception flows | E1. Performance không công khai → 404. E2. Version không PUBLISHED (lỗi dữ liệu) → 500 + cảnh báo |
| Business rules | BR-MAP-001, BR-MAP-003 |
| Permissions | PERM-MAP-009 |
| Requirements | FR-MAP-024 |
| Acceptance criteria | AC-MAP-024, AC-MAP-029 |

### UC-MAP-011 — Xem heatmap và dashboard sơ đồ ghế

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator, Analyst |
| Trigger | Theo dõi mở bán, phân tích sau bán |
| Preconditions | PERM-MAP-010 |
| Postconditions | Không đổi dữ liệu |
| Main flow | 1. SCR-MAP-008 chọn performance + metric (gồm `STATUS_BREAKDOWN` theo 8 trạng thái) → 2. API-MAP-017 → 3. Overlay màu, legend → 4. Làm mới định kỳ |
| Alternative flows | A1. Analyst → tổng hợp theo section |
| Exception flows | E1. MOD-04 không phản hồi → 503, giữ dữ liệu cũ |
| Business rules | BR-MAP-020 |
| Permissions | PERM-MAP-010 |
| Requirements | FR-MAP-022 |
| Acceptance criteria | AC-MAP-022 |

### UC-MAP-012 — Đổi bố cục khi đang bán

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer, Operator |
| Trigger | Thay đổi sân khấu, đóng khu, thêm ghế khi đang bán |
| Preconditions | Version mới PUBLISHED cùng seat map; performance đang dùng version cũ |
| Postconditions | Báo cáo tác động + quyết định; audit |
| Main flow | 1. Clone + sửa + publish version mới (UC-MAP-007, UC-MAP-006) → 2. SCR-MAP-010 chọn performance → 3. API-MAP-018 → 4. Xem `affected` (theo 8 trạng thái) → 5. Gửi yêu cầu thay đổi có phê duyệt (UC-MAP-018) → 6a. `REBIND_ALLOWED` + `APPROVED` → MOD-02 gắn lại (MOD-02 tạm dừng bán trong lúc MOD-04 đồng bộ) |
| Alternative flows | A1. 6b. `RECOVERY_REQUIRED` → incident MOD-12 (`createIncident=true`), tái phân bổ theo WF22 rồi mới gắn lại. A2. Performance chưa từng mở bán → không cần yêu cầu thay đổi |
| Exception flows | E1. Version khác seat map → 422. E2. Performance đã kết thúc → 409 |
| Business rules | BR-MAP-001, BR-MAP-003, BR-MAP-012, BR-MAP-013, BR-MAP-038 |
| Permissions | PERM-MAP-011, PERM-MAP-015 |
| Requirements | FR-MAP-025 |
| Acceptance criteria | AC-MAP-025, AC-MAP-049 |

### UC-MAP-013 — Khởi tạo sơ đồ từ mẫu hoặc nhân bản

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Địa điểm mới có bố cục giống địa điểm/sơ đồ đã có; dùng mẫu chuẩn của tổ chức hoặc nền tảng |
| Preconditions | PERM-MAP-001 trên venue đích; nguồn là mẫu (version PUBLISHED) hoặc sơ đồ cùng tổ chức |
| Postconditions | Seat map mới + v1 `DRAFT` với `seat_key`/`section_key` mới; `source_seat_map_id`, `source_version_id` ghi nguồn; audit |
| Main flow | 1. SCR-MAP-012 chọn "Từ mẫu" → 2. API-MAP-021 tải thư viện mẫu → 3. Chọn mẫu, nhập tên → 4. API-MAP-001 `source=TEMPLATE` → 5. Mở editor (SCR-MAP-002) |
| Alternative flows | A1. "Nhân bản": chọn venue → sơ đồ → version nguồn → API-MAP-001 `source=DUPLICATE`. A2. Đánh dấu một sơ đồ đã publish làm mẫu của tổ chức (API-MAP-022 `isTemplate=true`, PERM-MAP-013) |
| Exception flows | E1. Mẫu không tồn tại → 404 `MAP_TEMPLATE_NOT_FOUND`. E2. Nguồn khác tổ chức → 404 `MAP_SEAT_MAP_NOT_FOUND` (EC-MAP-033). E3. Tên trùng → 409 `MAP_NAME_DUPLICATE` |
| Business rules | BR-MAP-002, BR-MAP-012, BR-MAP-026 |
| Permissions | PERM-MAP-001, PERM-MAP-013 |
| Requirements | Đặc tả v2 M03 §3.1 ([product-specification-v2.md](../../04-requirements/product-specification-v2.md)); chưa có mã FR-MAP tương ứng |
| Acceptance criteria | AC-MAP-031, AC-MAP-032 |

### UC-MAP-014 — Nhóm, căn chỉnh, khóa đối tượng và quản lý layer

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Sắp xếp sơ đồ nhiều khu, tránh kéo nhầm đối tượng đã căn chỉnh |
| Preconditions | Version `DRAFT`; PERM-MAP-003 |
| Postconditions | `group_key`, `layer_id`, `is_locked` cập nhật; tọa độ đổi theo lệnh `move` composite; revision +1 mỗi lệnh |
| Main flow | 1. Chọn nhiều section/element → 2. Group (Ctrl+G) → 3. Align/Distribute trên thanh căn chỉnh → 4. Mở panel Layer (SCR-MAP-013), tạo layer "Nền", chuyển STAGE/AISLE vào → 5. Khóa layer → 6. Mỗi thao tác gửi API-MAP-006 |
| Alternative flows | A1. Ungroup. A2. Khóa một đối tượng qua menu chuột phải. A3. Ẩn layer (chỉ client, không tăng revision). A4. Xóa layer còn đối tượng → chuyển về `Default` |
| Exception flows | E1. Lệnh chạm đối tượng khóa → 409 `MAP_OBJECT_LOCKED` (EC-MAP-021). E2. Nhóm lồng/khác version → 422 `MAP_GROUP_INVALID`. E3. Xóa layer `Default` → 422 `MAP_INVALID_STATE` |
| Business rules | BR-MAP-017, BR-MAP-021, BR-MAP-029 |
| Permissions | PERM-MAP-003 |
| Requirements | Đặc tả v2 M03 §3.2 (nhóm, căn chỉnh, khóa, layer); chưa có mã FR-MAP tương ứng |
| Acceptance criteria | AC-MAP-035, AC-MAP-036 |

### UC-MAP-015 — Cấu hình thuộc tính ghế

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer |
| Trigger | Chuẩn bị sơ đồ để bán: hạng, vùng giá, ghế hỏng/bảo trì/dành riêng/không bán, tầm nhìn, ghế đi kèm |
| Preconditions | Version `DRAFT`; PERM-MAP-003 |
| Postconditions | `category_override`, `price_zone_override`, `default_status` (+ `maintenance_reason`/`reserved_for`), `view_restriction` (MANUAL), `companion_group_key` cập nhật; `category_palette`, `price_zones` của version cập nhật |
| Main flow | 1. Chọn ghế (click/marquee) → 2. Panel cấu hình ghế (SCR-MAP-014) → 3. Chọn hạng + màu (palette) → 4. Gán vùng giá → 5. Đặt trạng thái mặc định → 6. Đặt hạn chế tầm nhìn + ghi chú → 7. API-MAP-006 (mỗi mục một lệnh composite) |
| Alternative flows | A1. Chế độ "tô hạng"/"tô vùng giá" kéo trên canvas. A2. Tạo nhóm ghế đi kèm cho chỗ xe lăn (`setCompanionGroup`) hoặc preset `WHEELCHAIR_BAY` (API-MAP-007). A3. Đặt lại tầm nhìn về giá trị tính toán (`COMPUTED`) |
| Exception flows | E1. Mã vùng giá không thuộc danh mục → 422 `MAP_INVALID_PRICE_ZONE`. E2. `RESERVED` thiếu `reservedFor` / `MAINTENANCE` thiếu lý do → 422 `MAP_INVALID_DEFAULT_STATUS`. E3. Nhóm đi kèm khác section/thiếu WHEELCHAIR → 422 `MAP_GROUP_INVALID`. E4. Ghế thuộc khu khóa → 409 `MAP_OBJECT_LOCKED` |
| Business rules | BR-MAP-009, BR-MAP-010, BR-MAP-025, BR-MAP-030, BR-MAP-031, BR-MAP-032, BR-MAP-033 |
| Permissions | PERM-MAP-003 |
| Requirements | Đặc tả v2 M03 §3.3; chưa có mã FR-MAP tương ứng cho FEAT-MAP-031, 032 |
| Acceptance criteria | AC-MAP-037, AC-MAP-038, AC-MAP-047, AC-MAP-048, AC-MAP-050 |

### UC-MAP-016 — Kiểm tra sức chứa và sẵn sàng bán

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer; System (MOD-02 trước khi mở bán) |
| Trigger | Trước publish (cấp sơ đồ) và trước khi mở bán một suất (cấp suất diễn) |
| Preconditions | Cấp sơ đồ: version `DRAFT`, PERM-MAP-003. Cấp suất: version PUBLISHED gắn performance, PERM-MAP-002 |
| Postconditions | Không đổi dữ liệu; báo cáo sức chứa và `READY`/`NOT_READY` |
| Main flow | 1. SCR-MAP-004 tab "Sức chứa & giá" → 2. API-MAP-009 trả khối `capacity` (theo category, vùng giá, section; so với sức chứa venue) → 3. Chọn performance → 4. API-MAP-023 → 5. Danh sách thiếu (category chưa có tier, vùng giá chưa có giá) |
| Alternative flows | A1. MOD-02 gọi `checkReadiness` in-process (API-MAP-019) trước khi chuyển performance sang `ON_SALE` |
| Exception flows | E1. Sức chứa vượt venue → lỗi `CAPACITY_EXCEEDS_VENUE` (chặn publish). E2. MOD-02/MOD-07 lỗi → 503 `MAP_DEPENDENCY_UNAVAILABLE` (fail-closed) |
| Business rules | BR-MAP-018, BR-MAP-034, BR-MAP-035 |
| Permissions | PERM-MAP-002, PERM-MAP-003 |
| Requirements | Đặc tả v2 M03 §3.4 (kiểm tra sức chứa, kiểm tra giá); chưa có mã FR-MAP tương ứng |
| Acceptance criteria | AC-MAP-039 |

### UC-MAP-017 — Khôi phục phiên bản và xem lịch sử chỉnh sửa

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer; Operator (chỉ xem lịch sử) |
| Trigger | Bố cục mới sai, cần quay về bố cục cũ; cần biết ai đã đổi gì |
| Preconditions | Khôi phục: PERM-MAP-003, không có draft khác, version nguồn PUBLISHED/ARCHIVED cùng seat map. Lịch sử: PERM-MAP-014 |
| Postconditions | Khôi phục: draft mới `restored_from_version_id` = nguồn, `seat_key` giữ như nguồn; version cũ và performance không đổi; audit. Lịch sử: không đổi dữ liệu |
| Main flow | 1. SCR-MAP-005 chọn version cũ → "Khôi phục" → 2. Xem diff với bản mới nhất + danh sách suất đang dùng → 3. Nhập lý do → 4. API-MAP-004 `purpose=RESTORE` → 5. Mở draft mới; sửa/publish như UC-MAP-006 |
| Alternative flows | A1. Xem lịch sử chỉnh sửa: SCR-MAP-015 → API-MAP-024 → lọc theo người/loại lệnh → click revision để highlight. A2. Bản khôi phục cần áp cho suất đang bán → UC-MAP-018 |
| Exception flows | E1. Đã có draft → 409 `MAP_DRAFT_ALREADY_EXISTS`. E2. Nguồn là DRAFT → 409 `MAP_INVALID_STATE`. E3. Thiếu quyền xem lịch sử → 403 `MAP_FORBIDDEN` |
| Business rules | BR-MAP-001, BR-MAP-002, BR-MAP-036, BR-MAP-037 |
| Permissions | PERM-MAP-003, PERM-MAP-014 |
| Requirements | Đặc tả v2 M03 §3.5 (khôi phục, lịch sử chỉnh sửa); chưa có mã FR-MAP tương ứng |
| Acceptance criteria | AC-MAP-040, AC-MAP-041 |

### UC-MAP-018 — Yêu cầu thay đổi sơ đồ đã mở bán

| Mục | Nội dung |
|---|---|
| Actors | Venue Manager, Organizer, Operator (conditional) — người tạo; người duyệt theo approval policy của MOD-01; System (MOD-02, MOD-04, MOD-12, MOD-14) |
| Trigger | Version mới PUBLISHED cần áp cho performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` |
| Preconditions | PERM-MAP-015; không có yêu cầu mở cho seat map; MOD-04 và engine phê duyệt MOD-01 khả dụng |
| Postconditions | `seat_map_change_requests` `PENDING_APPROVAL` → `APPROVED` → `APPLIED` (hoặc `REJECTED`/`CANCELLED`); event `venue.seat_map_version.change_requested`; audit |
| Main flow | 1. SCR-MAP-010 đánh giá tác động → 2. "Gửi yêu cầu thay đổi" (lý do, suất) → 3. API-MAP-025 → 4. MOD-01 chuyển cho người duyệt (thông báo qua MOD-14) → 5. Người duyệt chấp thuận → 6. MAP nhận `identity.approval.approved` → `APPROVED` → 7. MOD-02 kiểm `getApprovedChangeRequest`, tạm dừng bán, gắn version mới → 8. `confirmChangeApplied` → `APPLIED` |
| Alternative flows | A1. `RECOVERY_REQUIRED`: MOD-12 lập phương án tái phân bổ (WF22), phê duyệt SOD-02, thực thi trước bước 7. A2. Người tạo hủy khi đang chờ (API-MAP-027, PERM-MAP-016). A3. Người duyệt từ chối → `REJECTED`, MOD-14 thông báo |
| Exception flows | E1. Đã có yêu cầu mở → 409 `MAP_CHANGE_REQUEST_EXISTS` (EC-MAP-028). E2. MOD-04/MOD-01 lỗi → 503, rollback. E3. Phê duyệt tới khi suất đã bắt đầu → `CANCELLED` (EC-MAP-029). E4. Approval hết hạn → `CANCELLED` |
| Business rules | BR-MAP-013, BR-MAP-022, BR-MAP-038 |
| Permissions | PERM-MAP-015, PERM-MAP-016, PERM-MAP-002 (xem) |
| Requirements | Đặc tả v2 M03 §3.4 "Phát hiện thay đổi ảnh hưởng tới vé đã bán", mục V.4; WF21 (WF-GEN-021) |
| Acceptance criteria | AC-MAP-025, AC-MAP-049 |

```mermaid
sequenceDiagram
    actor O as Organizer
    participant MAP as MOD-03 MAP
    participant ACC as MOD-01 Approval
    actor R as Người duyệt
    participant EVT as MOD-02 EVT
    O->>MAP: API-MAP-025 (lý do, suất)
    MAP->>MAP: Impact + PENDING_APPROVAL
    MAP->>ACC: Approval request
    R->>ACC: Chấp thuận
    ACC-->>MAP: identity.approval.approved
    MAP->>MAP: APPROVED
    EVT->>MAP: getApprovedChangeRequest
    EVT->>EVT: Tạm dừng bán, gắn version mới
    EVT->>MAP: confirmChangeApplied
    MAP->>MAP: APPLIED
```

### UC-MAP-019 — Khách xem sơ đồ realtime và chọn ghế

| Mục | Nội dung |
|---|---|
| Actors | Guest, Customer |
| Trigger | Mở trang chọn ghế SCR-BKG-001 (Customer Portal) |
| Preconditions | Performance có version PUBLISHED; PERM-MAP-009 (công khai); giữ ghế cần đăng nhập theo quy định của MOD-04 |
| Postconditions | MAP không đổi dữ liệu; tập ghế đã chọn chuyển cho MOD-04 giữ ghế |
| Main flow | 1. Viewer tải layout (API-MAP-016), bảng giá (MOD-07), snapshot trạng thái (MOD-04) → 2. Hiển thị legend trạng thái theo đối tượng xem (BR-MAP-039) → 3. Khách lọc ngân sách/hạng, tìm ghế theo mã (SCR-MAP-017) → 4. Mở thẻ ghế xem giá tham khảo, khoảng cách, góc nhìn → 5. Chọn ≤ `order.max_tickets` ghế `AVAILABLE` → 6. "Giữ ghế" → MOD-04 |
| Alternative flows | A1. Xin ghế đề xuất (MOD-06/MOD-18) → lớp đề xuất → chọn phương án → bước 6. A2. Bỏ chọn ghế. A3. Ghế có hạn chế tầm nhìn → cảnh báo trên thẻ ghế, vẫn chọn được |
| Exception flows | E1. Ghế đang chọn bị người khác giữ → bỏ chọn + thông báo (EC-MAP-025). E2. Mất WS/lệch `seq` → dữ liệu cũ, khóa giữ ghế, tải lại (EC-MAP-026). E3. Bảng giá lỗi → ẩn giá, khóa lọc ngân sách. E4. Phương án đề xuất không còn đủ ghế (EC-MAP-030) |
| Business rules | BR-MAP-039, BR-MAP-040, BR-MAP-041, BR-MAP-042, BR-MAP-043 |
| Permissions | PERM-MAP-009 |
| Requirements | Đặc tả v2 M03 §3.6 Customer Seat Viewer; WF08 (WF-GEN-008), WF09 (WF-GEN-009) |
| Acceptance criteria | AC-MAP-042, AC-MAP-043, AC-MAP-044, AC-MAP-045 |

```mermaid
sequenceDiagram
    actor C as Khách
    participant V as Viewer
    participant MAP as MAP
    participant BKG as MOD-04
    C->>V: Mở trang chọn ghế
    V->>MAP: Layout (API-MAP-016)
    V->>BKG: Snapshot trạng thái + seq
    BKG-->>V: Delta seat.status_changed
    C->>V: Lọc, tìm, chọn ghế
    V->>BKG: Giữ ghế (Idempotency-Key)
    BKG-->>V: HELD
```

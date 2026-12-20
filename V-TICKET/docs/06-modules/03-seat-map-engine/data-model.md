# Data Model — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa tạo database. Module: [README](README.md).
> Tên bảng theo [domain-model §2](../../08-system-design/domain-model.md). ERD toàn hệ thống: [ERD.md](../../09-database/ERD.md).

## 1. Bảng sở hữu

| Bảng | Mô tả | Ghi bởi | Đọc bởi |
|---|---|---|---|
| `seat_maps` | Sơ đồ của một venue | MAP | MAP, EVT |
| `seat_map_versions` | Phiên bản sơ đồ (DRAFT/PUBLISHED/ARCHIVED) | MAP | MAP, EVT, BKG (qua port) |
| `map_sections` | Khu (SEATED/STANDING) | MAP | MAP, BKG, SSA/GSO/REC/RCV (qua port) |
| `map_rows` | Hàng ghế | MAP | như trên |
| `map_seats` | Ghế | MAP | như trên |
| `map_elements` | Sân khấu, lối đi, cổng ra vào, vật cản, vùng hạn chế tầm nhìn, nhãn | MAP | MAP, REC (khoảng cách tới sân khấu) |
| `map_layers` | Layer biên tập theo version (FEAT-MAP-030) | MAP | MAP |
| `seat_map_revisions` | Lịch sử chỉnh sửa append-only theo revision (FEAT-MAP-035, BR-MAP-037) | MAP | MAP |
| `seat_map_change_requests` | Yêu cầu thay đổi sơ đồ đã mở bán (FEAT-MAP-025, BR-MAP-038) | MAP | MAP, EVT (qua port), RCV (qua event) |

```mermaid
erDiagram
    VENUES ||--o{ SEAT_MAPS : has
    SEAT_MAPS ||--o{ SEAT_MAP_VERSIONS : versions
    SEAT_MAP_VERSIONS ||--o| SEAT_MAP_VERSIONS : based_on
    SEAT_MAP_VERSIONS ||--o{ MAP_SECTIONS : contains
    SEAT_MAP_VERSIONS ||--o{ MAP_ELEMENTS : contains
    SEAT_MAP_VERSIONS ||--o{ MAP_LAYERS : layers
    SEAT_MAP_VERSIONS ||--o{ SEAT_MAP_REVISIONS : history
    SEAT_MAPS ||--o{ SEAT_MAP_CHANGE_REQUESTS : change_requests
    MAP_LAYERS ||--o{ MAP_SECTIONS : holds
    MAP_LAYERS ||--o{ MAP_ELEMENTS : holds
    MAP_SECTIONS ||--o{ MAP_ROWS : has
    MAP_ROWS ||--o{ MAP_SEATS : has
    MAP_SECTIONS ||--o{ MAP_SEATS : groups
    PERFORMANCES }o--|| SEAT_MAP_VERSIONS : uses
    MAP_SEATS ||--o{ PERFORMANCE_SEATS : instantiated_as

    SEAT_MAPS {
        uuid id PK
        uuid venue_id FK
        uuid organization_id
        string name
        uuid latest_published_version_id
        boolean is_template
        uuid source_seat_map_id
        uuid source_version_id
        int version
    }
    SEAT_MAP_VERSIONS {
        uuid id PK
        uuid seat_map_id FK
        int version_no
        string status
        uuid based_on_version_id
        uuid restored_from_version_id
        jsonb category_palette
        jsonb price_zones
        int revision
        int canvas_width
        int canvas_height
        int seat_count
        int standing_capacity
        string checksum
        string schema_version
        timestamptz published_at
        uuid published_by
        timestamptz archived_at
    }
    MAP_SECTIONS {
        uuid id PK
        uuid version_id FK
        uuid section_key
        string code
        string kind
        string category
        int capacity
        string shape
        jsonb shape_params
        jsonb polygon
        string price_zone
        string preferred_gate_code
        boolean is_accessible_area
        uuid layer_id FK
        uuid group_key
        boolean is_locked
    }
    MAP_ROWS {
        uuid id PK
        uuid version_id FK
        uuid section_id FK
        string row_label
        string shape
        jsonb geometry
        int sort_order
    }
    MAP_SEATS {
        uuid id PK
        uuid version_id FK
        uuid section_id FK
        uuid row_id FK
        uuid seat_key
        string seat_number
        string display_label
        numeric x
        numeric y
        numeric rotation
        string seat_type
        boolean is_aisle
        string view_restriction
        string default_status
        string price_zone_override
        uuid companion_group_key
        numeric distance_to_stage
        numeric view_angle_deg
    }
    MAP_ELEMENTS {
        uuid id PK
        uuid version_id FK
        string element_type
        jsonb geometry
        boolean blocks_view
        boolean is_primary
        string gate_code
        uuid layer_id FK
        boolean is_locked
    }
    MAP_LAYERS {
        uuid id PK
        uuid version_id FK
        string name
        int z_order
        boolean is_locked
    }
    SEAT_MAP_REVISIONS {
        uuid id PK
        uuid version_id FK
        int revision
        jsonb ops
        int undo_of_revision
    }
    SEAT_MAP_CHANGE_REQUESTS {
        uuid id PK
        uuid seat_map_id FK
        uuid old_version_id
        uuid new_version_id
        string status
        string decision
        uuid approval_request_id
    }
```

`VENUES`, `PERFORMANCES` thuộc MOD-02; `PERFORMANCE_SEATS` thuộc MOD-04 — chỉ vẽ để thể hiện quan hệ. `venue_gates`, `ticket_tiers` (MOD-02), `price_tables` (MOD-07) và `approval_requests` (MOD-01) chỉ được tham chiếu bằng mã/ID, không có FK chéo module.

## 2. Thuộc tính chi tiết

Mọi bảng có audit fields `created_at timestamptz`, `created_by uuid`, `updated_at timestamptz`, `updated_by uuid`.

### 2.1. `seat_maps`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK (UUIDv7) |
| venue_id | uuid | N | FK `venues(id)` |
| organization_id | uuid | N | Chép từ venue để lọc scope nhanh; FK `organizations(id)` |
| name | varchar(100) | N | UNIQUE `(venue_id, lower(name))` |
| description | varchar(500) | Y | |
| latest_published_version_id | uuid | Y | FK `seat_map_versions(id)` DEFERRABLE |
| is_template | boolean | N | Default false; sơ đồ dùng làm mẫu của tổ chức (FEAT-MAP-026, BR-MAP-026); mẫu nền tảng là sơ đồ của tổ chức hệ thống do Super Admin quản lý |
| source_seat_map_id | uuid | Y | Sơ đồ nguồn khi tạo từ mẫu/nhân bản; FK `seat_maps(id)` ON DELETE SET NULL; chỉ để truy vết |
| source_version_id | uuid | Y | Version nguồn (`seat_map_versions(id)`); chỉ để truy vết |
| version | int | N | Optimistic lock cho metadata sơ đồ |

### 2.2. `seat_map_versions`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| seat_map_id | uuid | N | FK `seat_maps(id)` |
| version_no | int | N | UNIQUE `(seat_map_id, version_no)`, ≥ 1 |
| status | varchar(16) | N | CHECK ∈ (`DRAFT`,`PUBLISHED`,`ARCHIVED`) |
| based_on_version_id | uuid | Y | FK self |
| restored_from_version_id | uuid | Y | FK self; version cũ được khôi phục thành draft này (FEAT-MAP-034, BR-MAP-036); khi có giá trị thì `based_on_version_id` = version PUBLISHED mới nhất |
| category_palette | jsonb | N | Default `[]`; danh mục hạng ghế của version `[{code, name, color}]`, ≤ 20 phần tử, `code` duy nhất (BR-MAP-010) |
| price_zones | jsonb | N | Default `[]`; danh mục vùng giá `[{code, name, color}]`, ≤ 30 phần tử (BR-MAP-030). Không chứa giá tiền |
| revision | int | N | Default 0; tăng mỗi lệnh ghi (BR-MAP-017) |
| canvas_width, canvas_height | int | N | CHECK 1..`seat_map.max_canvas_units` (BR-MAP-021) |
| unit | varchar(8) | N | Default `cm` |
| seat_count | int | N | Dẫn xuất, cập nhật trong cùng transaction với ghi ghế |
| standing_capacity | int | N | Σ capacity khu đứng |
| checksum | char(64) | Y | SHA-256 JSON chuẩn hóa; NOT NULL khi status ≠ DRAFT (CHECK) |
| schema_version | varchar(10) | N | Phiên bản schema JSON layout (vd `1.0`) |
| notes | varchar(1000) | Y | Ghi chú publish |
| published_at, published_by | timestamptz, uuid | Y | NOT NULL khi PUBLISHED/ARCHIVED |
| archived_at, archived_by | timestamptz, uuid | Y | NOT NULL khi ARCHIVED |

Partial unique: `UNIQUE (seat_map_id) WHERE status = 'DRAFT'` (BR-MAP-002).

### 2.3. `map_sections`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| version_id | uuid | N | FK `seat_map_versions(id)` ON DELETE CASCADE (chỉ có tác dụng với DRAFT) |
| section_key | uuid | N | Ổn định qua version; UNIQUE `(version_id, section_key)` |
| code | varchar(10) | N | UNIQUE `(version_id, code)` |
| name | varchar(100) | N | |
| kind | varchar(10) | N | CHECK ∈ (`SEATED`,`STANDING`) |
| category | varchar(20) | N | Nhãn khu (BR-MAP-010) |
| capacity | int | Y | CHECK `(kind='STANDING' AND capacity >= 1) OR (kind='SEATED' AND capacity IS NULL)`; cận trên theo policy `seat_map.max_standing_capacity` kiểm ở Domain (BR-MAP-008) |
| shape | varchar(8) | N | Default `POLYGON`; CHECK ∈ (`POLYGON`,`RECT`,`CIRCLE`,`ARC`) (FEAT-MAP-027, BR-MAP-027) |
| shape_params | jsonb | Y | NOT NULL khi `shape ≠ 'POLYGON'` (CHECK). RECT `{x,y,width,height,rotation}`; CIRCLE `{cx,cy,r}`; ARC `{cx,cy,innerR,outerR,startAngle,endAngle}` |
| polygon | jsonb | N | Mảng điểm `[[x,y],…]` 3–64 đỉnh; với `shape ≠ POLYGON` là đa giác **dẫn xuất** từ `shape_params` ([algorithms §11](algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung)), dùng cho mọi phép hình học |
| price_zone | varchar(20) | Y | Mã trong `seat_map_versions.price_zones` (kiểm ở Domain; JSON không có FK) (BR-MAP-030) |
| preferred_gate_code | varchar(20) | Y | Mã `venue_gates.code` (MOD-02) gợi ý cho khu; kiểm qua port MOD-02 (BR-MAP-028) |
| is_accessible_area | boolean | N | Default false; khu tiếp cận cho người khuyết tật |
| layer_id | uuid | N | FK `map_layers(id)`; mặc định layer `Default` của version |
| group_key | uuid | Y | Nhóm biên tập (FEAT-MAP-029); không có bảng riêng — các đối tượng cùng `group_key` là một nhóm |
| is_locked | boolean | N | Default false (FEAT-MAP-030, BR-MAP-029) |
| color | char(7) | Y | `#RRGGBB` |
| sort_order | int | N | |

### 2.4. `map_rows`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| version_id | uuid | N | FK |
| section_id | uuid | N | FK `map_sections(id)` ON DELETE CASCADE |
| row_label | varchar(5) | N | UNIQUE `(section_id, row_label)` |
| shape | varchar(8) | N | CHECK ∈ (`STRAIGHT`,`ARC`) |
| geometry | jsonb | N | STRAIGHT: `{start,end}`; ARC: `{center,radius,startAngle,endAngle}` |
| numbering_scheme | varchar(20) | N | `ASC_LTR`,`ASC_RTL`,`ODD_EVEN_CENTER`,`CONTINUOUS`,`CUSTOM` |
| breaks | jsonb | Y | Danh sách `seat_key` mà sau đó có ngắt hàng (lối đi) |
| sort_order | int | N | |

### 2.5. `map_seats`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK — được `performance_seats.map_seat_id` tham chiếu |
| version_id | uuid | N | FK |
| section_id | uuid | N | FK |
| row_id | uuid | N | FK `map_rows(id)` ON DELETE CASCADE |
| seat_key | uuid | N | UNIQUE `(version_id, seat_key)` (BR-MAP-012) |
| seat_number | varchar(10) | N | UNIQUE `(row_id, seat_number)` |
| display_label | varchar(24) | N | UNIQUE `(section_id, display_label)` |
| x, y | numeric(9,2) | N | Tọa độ tâm (BR-MAP-021) |
| rotation | numeric(6,2) | N | Độ, default 0 |
| width | numeric(6,2) | N | Default 45 (cm, đề xuất) |
| seat_type | varchar(12) | N | CHECK ∈ (`STANDARD`,`WHEELCHAIR`,`COMPANION`,`EASY_ACCESS`) |
| category_override | varchar(20) | Y | Ghi đè category section (FEAT-MAP-007); mã thuộc `category_palette` |
| price_zone_override | varchar(20) | Y | Ghi đè vùng giá section; vùng hiệu lực = `price_zone_override ?? section.price_zone` (BR-MAP-030) |
| default_status | varchar(14) | N | Default `SELLABLE`; CHECK ∈ (`SELLABLE`,`MAINTENANCE`,`RESERVED`,`NOT_FOR_SALE`) — trạng thái **khởi tạo** của `performance_seats` (BR-MAP-031) |
| maintenance_reason | varchar(12) | Y | CHECK ∈ (`BROKEN`,`MAINTENANCE`); NOT NULL khi và chỉ khi `default_status='MAINTENANCE'` (CHECK) |
| reserved_for | varchar(20) | Y | `INVITATION`,`SPONSOR`,`INTERNAL`,`TECHNICAL`,`OTHER`; NOT NULL khi và chỉ khi `default_status='RESERVED'` (CHECK) |
| status_note | varchar(200) | Y | Ghi chú cho `default_status` ≠ `SELLABLE` |
| is_aisle | boolean | N | Dẫn xuất khi validate |
| ~~is_obstructed_view~~ | boolean | — | Deprecated (ADR-014) → `view_restriction` |
| view_restriction | varchar(10) | N | Default `NONE`; CHECK ∈ (`NONE`,`PARTIAL`,`OBSTRUCTED`) — **thuộc tính**, không phải trạng thái ghế (BR-MAP-032) |
| view_restriction_source | varchar(8) | N | Default `COMPUTED`; CHECK ∈ (`COMPUTED`,`MANUAL`); validate chỉ ghi đè giá trị `COMPUTED` |
| view_note | varchar(200) | Y | Mô tả hạn chế tầm nhìn hiển thị cho khách |
| companion_group_key | uuid | Y | Nhóm ghế đi kèm (WHEELCHAIR + COMPANION) (BR-MAP-033); mọi ghế cùng nhóm thuộc cùng section |
| distance_to_stage | numeric(9,2) | Y | Dẫn xuất khi validate/publish, đơn vị tọa độ (`unit`, mặc định cm); viewer đổi sang mét khi hiển thị; NULL khi không có STAGE primary ([algorithms §12](algorithms.md#12-khoảng-cách-tới-sân-khấu-và-góc-nhìn-ước-tính)) |
| view_angle_deg | numeric(5,2) | Y | Dẫn xuất, 0..180 độ; NULL khi không có STAGE primary |
| sellable | boolean | N | Cột generated `GENERATED ALWAYS AS (default_status = 'SELLABLE') STORED` (thay cho cột nhập tay cũ; ghế kỹ thuật dùng `NOT_FOR_SALE`) |
| sort_index | int | N | Thứ tự trong hàng (trái→phải theo hướng nhìn sân khấu) — MOD-06 dùng cho cửa sổ trượt |

### 2.6. `map_elements`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| version_id | uuid | N | FK |
| element_type | varchar(20) | N | CHECK ∈ (`STAGE`,`AISLE`,`OBSTACLE`,`ENTRANCE`,`LABEL`,`RESTRICTED_VIEW_ZONE`) |
| geometry | jsonb | N | polygon / polyline + `width` / rect + `rotation` |
| label | varchar(100) | Y | |
| blocks_view | boolean | N | Default false; chỉ có nghĩa với OBSTACLE (`RESTRICTED_VIEW_ZONE` luôn đánh dấu ghế nằm trong vùng là `PARTIAL`) |
| is_primary | boolean | N | Default false; tối đa 1 STAGE primary/version (partial unique) |
| z_index | int | N | Thứ tự vẽ trong layer |
| gate_code | varchar(20) | Y | NOT NULL khi `element_type='ENTRANCE'` và cổng được gắn; mã `venue_gates.code` (MOD-02); UNIQUE `(version_id, gate_code)` partial (BR-MAP-028) |
| layer_id | uuid | N | FK `map_layers(id)` |
| group_key | uuid | Y | Như `map_sections.group_key` |
| is_locked | boolean | N | Default false |

### 2.7. `map_layers`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| version_id | uuid | N | FK `seat_map_versions(id)` ON DELETE CASCADE |
| name | varchar(50) | N | UNIQUE `(version_id, lower(name))`; layer `Default` tạo cùng version, không xóa được |
| z_order | int | N | Thứ tự vẽ giữa các layer |
| is_locked | boolean | N | Default false; khóa toàn bộ đối tượng thuộc layer |
| is_visible_default | boolean | N | Default true; ẩn/hiện khi mở editor (ẩn/hiện trong phiên là trạng thái client) |

Giới hạn ≤ 20 layer/version kiểm ở Domain (BR-MAP-029). Layer được sao chép khi tạo draft mới, clone, khôi phục.

### 2.8. `seat_map_revisions`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| version_id | uuid | N | FK `seat_map_versions(id)`; ON DELETE CASCADE chỉ khi xóa draft chưa từng publish |
| revision | int | N | UNIQUE `(version_id, revision)`; bằng `seat_map_versions.revision` sau lệnh |
| actor_id | uuid | N | Người thực hiện |
| occurred_at | timestamptz | N | |
| source | varchar(12) | N | CHECK ∈ (`COMMAND`,`GENERATE`,`BULK`,`IMPORT`,`RESTORE`,`CREATE`) |
| ops | jsonb | N | `[{op, count}]` — loại lệnh và số đối tượng; **không** lưu snapshot (BR-MAP-037) |
| affected_keys | jsonb | Y | Tối đa 1.000 `section_key`/`seat_key`/element id để highlight; quá ngưỡng chỉ lưu số lượng |
| undo_of_revision | int | Y | Revision bị hoàn tác (lệnh nghịch đảo) |

Append-only: trigger từ chối UPDATE; không có `updated_at/updated_by`.

### 2.9. `seat_map_change_requests`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| seat_map_id | uuid | N | FK `seat_maps(id)` |
| organization_id | uuid | N | Lọc scope |
| old_version_id | uuid | N | FK `seat_map_versions(id)`; version đang gắn với các performance |
| new_version_id | uuid | N | FK `seat_map_versions(id)`; phải `PUBLISHED` khi tạo |
| performance_ids | jsonb | N | Mảng UUID performance (MOD-02) bị ảnh hưởng, ≥ 1 |
| applied_performance_ids | jsonb | N | Default `[]`; performance đã rebind (qua `confirmChangeApplied`) |
| status | varchar(16) | N | CHECK ∈ (`PENDING_APPROVAL`,`APPROVED`,`REJECTED`,`CANCELLED`,`APPLIED`) — [state-machine §4](state-machine.md#4-yêu-cầu-thay-đổi-sơ-đồ-đã-mở-bán) |
| decision | varchar(20) | N | CHECK ∈ (`REBIND_ALLOWED`,`RECOVERY_REQUIRED`) — kết quả đánh giá tác động lúc tạo |
| impact | jsonb | N | Snapshot kết quả API-MAP-018 (`affected` theo 8 trạng thái) |
| reason | varchar(500) | N | Lý do thay đổi |
| approval_request_id | uuid | N | ID `approval_requests` của MOD-01 (không FK chéo module) |
| recovery_incident_id | uuid | Y | Sự cố MOD-12 khi `RECOVERY_REQUIRED` |
| requested_by, requested_at | uuid, timestamptz | N | |
| decided_by, decided_at | uuid, timestamptz | Y | NOT NULL khi `APPROVED`/`REJECTED` |
| rejection_reason | varchar(500) | Y | |
| cancelled_by, cancelled_at, cancel_reason | uuid, timestamptz, varchar(500) | Y | `cancelled_by` NULL khi hệ thống hủy (performance không còn hoạt động) |
| applied_at | timestamptz | Y | NOT NULL khi `APPLIED` |
| version | int | N | Optimistic lock |

Partial unique: `UNIQUE (seat_map_id) WHERE status IN ('PENDING_APPROVAL','APPROVED')` — một yêu cầu mở mỗi seat map (BR-MAP-038).

## 3. Index

| Index | Mục đích |
|---|---|
| `seat_map_versions (seat_map_id, version_no DESC)` | Lịch sử phiên bản |
| `map_seats (version_id, section_id, row_id, sort_index)` | Tải ghế theo version cho render, MOD-04 sinh tồn kho, MOD-06 duyệt hàng |
| `map_seats (version_id, seat_key)` (unique) | Diff, đánh giá tác động |
| `map_sections (version_id)`, `map_rows (version_id)`, `map_elements (version_id)` | Tải layout |
| `seat_maps (organization_id)` | Lọc theo scope |
| `seat_maps (organization_id) WHERE is_template` | Thư viện mẫu (API-MAP-021) |
| `map_seats (version_id, display_label)` | Tìm ghế theo mã trên viewer khi tải phía server (FEAT-MAP-038); phía client dùng HashMap |
| `seat_map_revisions (version_id, revision DESC)` | Lịch sử chỉnh sửa (API-MAP-024) |
| `seat_map_change_requests (seat_map_id, status)` | Yêu cầu mở / danh sách theo seat map |
| `seat_map_change_requests (approval_request_id)` (unique) | Ánh xạ event `identity.approval.*` → yêu cầu |

Không dùng index không gian trong DB (không có PostGIS trong stack); spatial index dựng **trong bộ nhớ** khi validate/render — xem [technical-design.md](technical-design.md).

## 4. Bảo vệ bất biến (INV-008)

| Cơ chế | Mô tả |
|---|---|
| Trigger `trg_seat_map_version_immutable` | `BEFORE UPDATE OR DELETE ON seat_map_versions`: nếu `OLD.status <> 'DRAFT'` chỉ cho phép `PUBLISHED→ARCHIVED` với thay đổi duy nhất ở `status, archived_at, archived_by, updated_at, updated_by` |
| Trigger `trg_map_child_immutable` | `BEFORE INSERT OR UPDATE OR DELETE` trên `map_sections/rows/seats/elements/layers`: tra `status` của version cha, raise nếu ≠ `DRAFT` (ngoại lệ: cột dẫn xuất `distance_to_stage`, `view_angle_deg`, `view_restriction` khi `view_restriction_source='COMPUTED'` được ghi trong **cùng transaction publish** trước khi status đổi) |
| Trigger `trg_seat_map_revisions_append_only` | `BEFORE UPDATE ON seat_map_revisions`: luôn raise |
| Quyền DB | Role ứng dụng không có quyền `ALTER TABLE`/`DISABLE TRIGGER` |

## 5. Ownership, lifecycle, transaction boundary

| Chủ đề | Nội dung |
|---|---|
| Ownership | Dữ liệu thuộc organization của venue; chỉ MAP ghi |
| Lifecycle | DRAFT có thể xóa vật lý; PUBLISHED/ARCHIVED giữ vĩnh viễn (vé lịch sử tham chiếu). Chính sách lưu trữ dài hạn: [data-lifecycle.md](../../09-database/data-lifecycle.md) |
| Transaction: lệnh sửa | 1 transaction: kiểm tra + `UPDATE revision` có điều kiện + ghi đối tượng + cập nhật `seat_count` |
| Transaction: sinh ghế/import/clone | 1 transaction, batch insert (multi-row `INSERT` hoặc `COPY`), all-or-nothing |
| Transaction: lệnh sửa (bổ sung) | Cùng transaction ghi 1 dòng `seat_map_revisions` (BR-MAP-037) |
| Transaction: publish | 1 transaction: `FOR UPDATE` version → validate → ghi cột dẫn xuất (`view_restriction` COMPUTED, `distance_to_stage`, `view_angle_deg`) → update status → outbox → audit |
| Transaction: tạo từ mẫu/nhân bản/khôi phục | 1 transaction: INSERT seat map (nếu mới) + version DRAFT + `INSERT … SELECT` con (khóa mới khi mẫu/nhân bản; giữ khóa khi khôi phục) + `seat_map_revisions` + audit |
| Transaction: yêu cầu thay đổi | 1 transaction: tính impact → INSERT `seat_map_change_requests` → tạo approval request (service MOD-01 in-process) → outbox `venue.seat_map_version.change_requested` → audit. Nhận `identity.approval.approved/rejected` (Inbox dedup) → `UPDATE … WHERE status='PENDING_APPROVAL'` + outbox event nội bộ |
| Transaction: archive | `FOR UPDATE` version; MOD-02 khi gắn performance đọc version với `FOR SHARE` trong transaction của nó → tránh race archive vs bind |
| Ước lượng kích thước | ~50.000 dòng `map_seats`/version lớn; mỗi lần clone nhân bản toàn bộ → theo dõi dung lượng (xem [technical-design.md §10](technical-design.md#10-quyết-định-mở)) |

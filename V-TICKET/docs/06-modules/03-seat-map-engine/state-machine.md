# State Machine — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Nguồn trạng thái chuẩn: [domain-model §3.3](../../08-system-design/domain-model.md).

## 1. Seat Map Version (`seat_map_versions`)

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái | `DRAFT`, `PUBLISHED`, `ARCHIVED` |
| Khởi tạo | `DRAFT` (tạo sơ đồ trống/từ mẫu/nhân bản, clone, khôi phục, import) |
| Kết thúc | `ARCHIVED`; hoặc DRAFT bị xóa vật lý (không phải trạng thái) |
| Bất biến | Từ `PUBLISHED` trở đi, nội dung bố cục không đổi (INV-008) |

```mermaid
stateDiagram-v2
    [*] --> DRAFT: create / template / duplicate / clone / restore / import
    DRAFT --> DRAFT: edit command (revision+1)
    DRAFT --> PUBLISHED: publish
    DRAFT --> [*]: delete draft
    PUBLISHED --> ARCHIVED: archive
    ARCHIVED --> [*]
```

### 1.1. Chuyển trạng thái hợp lệ

| Từ | Sang | Actor | Guard | Side effects | API |
|---|---|---|---|---|---|
| — | DRAFT | Venue Manager, Organizer | PERM-MAP-001/003/007; không có DRAFT khác (BR-MAP-002); khôi phục: version nguồn PUBLISHED/ARCHIVED cùng seat map (BR-MAP-036); mẫu/nhân bản: BR-MAP-026 | `version_no = max+1`, `revision=0` (+1 dòng `seat_map_revisions` source `CREATE`/`RESTORE`), `restored_from_version_id` khi khôi phục, audit (clone/import/khôi phục/tạo từ mẫu) | API-MAP-001, 004, 013 |
| DRAFT | DRAFT | Venue Manager, Organizer | `baseRevision = revision` (BR-MAP-017); không chạm đối tượng khóa (BR-MAP-029) | `revision+1`, `updated_by`, 1 dòng `seat_map_revisions` (BR-MAP-037); WS `seat_map.revision_changed` | API-MAP-006, 007, 008, 022 (cờ mẫu ở `seat_maps`, không đổi version) |
| DRAFT | PUBLISHED | Venue Manager, Organizer | Validate 0 lỗi (BR-MAP-018, gồm sức chứa BR-MAP-034, vùng giá BR-MAP-030, nhóm đi kèm BR-MAP-033), revision khớp | ghi cột dẫn xuất (`view_restriction` COMPUTED, `distance_to_stage`, `view_angle_deg`), `checksum`, `published_at/by`, `seat_maps.latest_published_version_id`, outbox `venue.seat_map_version.published`, audit | API-MAP-010 |
| DRAFT | (xóa) | Venue Manager, Organizer | Status DRAFT | Xóa cascade `map_*` của draft; audit | API-MAP-012 |
| PUBLISHED | ARCHIVED | Venue Manager, Organizer, Operator (conditional) | Không còn performance chưa kết thúc (BR-MAP-014) | `archived_at/by`; ẩn khỏi danh sách chọn; event nội bộ `venue.seat_map_version.archived`; audit | API-MAP-011 |

### 1.2. Chuyển trạng thái không hợp lệ

| Từ | Sang | Lý do | Lỗi |
|---|---|---|---|
| PUBLISHED | DRAFT | Bất biến; muốn sửa → clone | 409 `MAP_VERSION_IMMUTABLE` |
| PUBLISHED | PUBLISHED (sửa nội dung) | INV-008 | 409 `MAP_VERSION_IMMUTABLE` + DB trigger |
| ARCHIVED | PUBLISHED | Không "un-archive"; clone nếu cần dùng lại | 409 `MAP_INVALID_STATE` |
| ARCHIVED | DRAFT | Như trên | 409 `MAP_INVALID_STATE` |
| DRAFT | ARCHIVED | Draft chưa từng dùng → xóa thay vì archive | 409 `MAP_INVALID_STATE` |
| PUBLISHED/ARCHIVED | (xóa) | Vé có thể tham chiếu | 409 `MAP_VERSION_IMMUTABLE` |

### 1.3. Recovery

| Tình huống | Xử lý |
|---|---|
| Lỗi giữa chừng khi publish | Một transaction duy nhất → rollback, vẫn DRAFT, không có event (outbox cùng transaction) |
| Outbox chưa phát `published` (worker dừng) | Outbox relay phát lại khi chạy lại; consumer MOD-02 idempotent theo `eventId` |
| Phát hiện version PUBLISHED có lỗi bố cục sau khi đã bán | Không sửa; clone → sửa → publish → yêu cầu thay đổi có phê duyệt (§4, WF-MAP-008) → WF-MAP-004 (MOD-12 nếu ảnh hưởng ghế đã bán) |
| Cần quay về bố cục cũ | Khôi phục an toàn (FEAT-MAP-034): tạo DRAFT mới từ version cũ, không sửa/không "un-archive" version cũ |
| Archive nhầm | Không un-archive; clone version archived thành draft mới → publish (version_no mới, `seat_key` giữ nguyên) |

## 2. Trạng thái phiên chỉnh sửa (client, không lưu DB)

Phiên editor trên SCR-MAP-002 — chỉ tồn tại trong Zustand store, dùng để khóa UI đúng lúc.

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> ReadOnly: version not DRAFT or no update permission
    Loading --> Editing: version DRAFT and update permission
    Editing --> Saving: command sent
    Saving --> Editing: 200 revision+1
    Saving --> Conflict: 409 revision
    Conflict --> Loading: reload draft
    Saving --> Offline: network error
    Offline --> Saving: retry queued commands
    Editing --> ReadOnly: published by another user
```

| Trạng thái | Ý nghĩa | Thao tác cho phép |
|---|---|---|
| Loading | Đang tải layout | Không |
| ReadOnly | Version không phải DRAFT hoặc thiếu PERM-MAP-003 | Zoom/pan, chọn xem thông tin, export (nếu có quyền) |
| Editing | Sẵn sàng sửa | Mọi thao tác thiết kế |
| Saving | Lệnh đang gửi | Tiếp tục thao tác; lệnh xếp hàng tuần tự |
| Conflict | Server báo revision lệch | Chỉ "Tải lại" |
| Offline | Mất mạng | Hàng đợi tối đa 20 lệnh, sau đó khóa sửa |

## 3. Cờ dẫn xuất trên ghế

`is_aisle`, `view_restriction` (khi `view_restriction_source='COMPUTED'`), `distance_to_stage`, `view_angle_deg` không phải state machine: được **tính lại** mỗi lần validate trên DRAFT và đóng băng cùng version khi publish. `is_obstructed_view` — Deprecated (ADR-014) → `view_restriction` (thuộc tính, không phải trạng thái ghế).

`map_seats.default_status` (`SELLABLE`/`MAINTENANCE`/`RESERVED`/`NOT_FOR_SALE`) cũng **không** là state machine của MAP: nó chỉ là giá trị khởi tạo để MOD-04 sinh `performance_seats.status` (`AVAILABLE`/`MAINTENANCE`/`RESERVED`/`BLOCKED` + `block_reason=NOT_FOR_SALE`) — BR-MAP-031. Vòng đời 8 trạng thái ghế theo suất (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) thuộc MOD-04 ([domain-model §3](../../08-system-design/domain-model.md)).

## 4. Yêu cầu thay đổi sơ đồ đã mở bán

Bảng `seat_map_change_requests` (FEAT-MAP-025, BR-MAP-038; WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md)).

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái | `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `CANCELLED`, `APPLIED` |
| Khởi tạo | `PENDING_APPROVAL` (API-MAP-025) |
| Kết thúc | `REJECTED`, `CANCELLED`, `APPLIED` |
| Ràng buộc | Tối đa một yêu cầu ở `PENDING_APPROVAL`/`APPROVED` mỗi seat map (partial unique) |

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL: create change request
    PENDING_APPROVAL --> APPROVED: identity.approval.approved
    PENDING_APPROVAL --> REJECTED: identity.approval.rejected
    PENDING_APPROVAL --> CANCELLED: requester cancels, approval expired or performance no longer active
    APPROVED --> APPLIED: all performances rebound
    APPROVED --> CANCELLED: all remaining performances no longer active
    REJECTED --> [*]
    CANCELLED --> [*]
    APPLIED --> [*]
```

### 4.1. Chuyển trạng thái hợp lệ

| Từ | Sang | Actor | Guard | Side effects | API / event |
|---|---|---|---|---|---|
| — | PENDING_APPROVAL | Venue Manager, Organizer, Operator (conditional) | PERM-MAP-015; version mới PUBLISHED; có performance chưa kết thúc dùng version cũ; không có yêu cầu mở | Snapshot `impact`, `decision`; approval request MOD-01 (`subject_type=SEAT_MAP_CHANGE`); outbox `venue.seat_map_version.change_requested`; audit | API-MAP-025 |
| PENDING_APPROVAL | APPROVED | Hệ thống (consumer) | Event `identity.approval.approved` khớp `approval_request_id`; trạng thái vẫn `PENDING_APPROVAL` | `decided_by/at`; event nội bộ `venue.seat_map_change_request.approved`; MOD-14 thông báo người tạo | consume `identity.approval.approved` |
| PENDING_APPROVAL | REJECTED | Hệ thống (consumer) | Event `identity.approval.rejected` | `rejection_reason`; event nội bộ `.rejected`; MOD-14 thông báo | consume `identity.approval.rejected` |
| PENDING_APPROVAL | CANCELLED | Người tạo (PERM-MAP-016) hoặc hệ thống | Người tạo hủy; approval request hết hạn; hoặc mọi performance trong yêu cầu đã `IN_PROGRESS`/`COMPLETED`/`CANCELLED` | Hủy approval request ở MOD-01 (khi người tạo hủy); event nội bộ `.cancelled`; audit | API-MAP-027; consume `identity.approval.expired`, `catalog.performance.started`, `catalog.performance.cancelled`, `catalog.event.completed` |
| APPROVED | APPLIED | Hệ thống (MOD-02 gọi port) | Mọi performance còn hoạt động trong `performance_ids` đã rebind (`applied_performance_ids` đủ); khi `RECOVERY_REQUIRED`: phương án MOD-12 đã thực thi (SOD-02) | `applied_at`; event nội bộ `venue.seat_map_change_request.applied`; audit | port `confirmChangeApplied` (API-MAP-019) |
| APPROVED | CANCELLED | Hệ thống | Mọi performance chưa rebind đã `IN_PROGRESS`/`COMPLETED`/`CANCELLED` | event nội bộ `.cancelled`; MOD-14 thông báo người tạo | consume `catalog.performance.started`, `catalog.performance.cancelled`, `catalog.event.completed` |

### 4.2. Chuyển trạng thái không hợp lệ

| Từ | Sang | Lý do | Lỗi |
|---|---|---|---|
| REJECTED/CANCELLED/APPLIED | bất kỳ | Trạng thái kết thúc; muốn thử lại → tạo yêu cầu mới | 409 `MAP_INVALID_STATE` |
| APPROVED | CANCELLED (do người tạo) | Đã duyệt; hủy phải qua quy trình MOD-01/MOD-12 | 409 `MAP_INVALID_STATE` |
| PENDING_APPROVAL | APPLIED | Chưa được duyệt — MOD-02 không được rebind (BR-MAP-038) | port trả `null`, MOD-02 từ chối rebind |
| PENDING_APPROVAL | APPROVED (do người tạo tự duyệt) | SoD: người tạo không tự duyệt (engine MOD-01) | Lỗi của MOD-01 |

### 4.3. Recovery

| Tình huống | Xử lý |
|---|---|
| Event approval tới hai lần | Inbox dedup theo `eventId`; `UPDATE … WHERE status='PENDING_APPROVAL'` → lần hai không đổi gì |
| Approval tới sau khi performance đã bắt đầu | Nếu mọi performance không còn hoạt động → `CANCELLED` thay vì `APPROVED` (EC-MAP-029) |
| Rebind thất bại giữa chừng cho một trong nhiều performance | Yêu cầu vẫn `APPROVED`; performance đã rebind nằm trong `applied_performance_ids`; MOD-02 thử lại từng performance (idempotent) |
| MOD-01 không khả dụng khi tạo | Cùng transaction in-process → rollback, 503 `MAP_DEPENDENCY_UNAVAILABLE`, không có yêu cầu dở dang |

## 5. Trạng thái chọn ghế trên viewer (client, không lưu DB)

Customer Seat Viewer (SCR-MAP-009 chế độ khách, FEAT-MAP-036) giữ tập ghế đang chọn trong store của trang chọn ghế; giữ ghế thật do MOD-04 thực hiện.

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Selected: click AVAILABLE seat
    Selected --> Idle: click again or seat taken by others
    Selected --> Holding: press hold seats
    Holding --> HeldByMe: MOD-04 hold OK
    Holding --> Idle: MOD-04 hold rejected
    HeldByMe --> Idle: hold expired or released
```

| Trạng thái | Ý nghĩa | Ghi chú |
|---|---|---|
| Idle | Ghế không được chọn | Hiển thị theo trạng thái MOD-04 |
| Selected | Khách đã chọn, chưa giữ | Tối đa `order.max_tickets` (BR-MAP-040); delta WS đổi ghế sang không còn trống → bỏ chọn + thông báo (EC-MAP-025) |
| Holding | Đang gọi API giữ ghế của MOD-04 | Khóa thao tác chọn |
| HeldByMe | Ghế đang được chính khách giữ (`HELD`) | Hiển thị "Ghế của bạn" và đếm ngược của MOD-04 |


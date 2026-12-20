# User Stories — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Epic

| Epic | Tên | Stories |
|---|---|---|
| EP-MAP-A | Thiết kế bố cục cơ bản (Phase 1) | US-MAP-001..005, 007, 009, 011, 029, 031, 032, 044 |
| EP-MAP-B | Seat Map Studio đầy đủ (Phase 1) | US-MAP-006, 008, 010, 012, 014..017, 030, 033, 034 |
| EP-MAP-C | Kiểm tra, phiên bản, publish (Phase 1) | US-MAP-018, 019, 020, 023, 037, 038, 039 |
| EP-MAP-D | Hiển thị & vận hành | US-MAP-013, 021, 022, 024, 025, 027, 028, 047, 049 |
| EP-MAP-E | Quản trị nền tảng | US-MAP-026 |
| EP-MAP-F | Cấu hình ghế (đặc tả v2 §3.3) | US-MAP-035, 036, 045, 046, 048 |
| EP-MAP-G | Customer Seat Viewer (đặc tả v2 §3.6) | US-MAP-040..043 |

Epic là nhãn nhóm nội bộ module (không phải ID toàn cục).

## 2. Definition of Done chung (áp dụng mọi story)

1. Code + unit test (Jest) cho domain rule liên quan; coverage domain service ≥ 80% (đề xuất).
2. Integration test với PostgreSQL thật (Testcontainers) cho API ghi; trigger INV-008 được kiểm.
3. AC liên kết có test tự động; TC liên kết chuyển từ Planned sang kết quả thực tế **có bằng chứng**.
4. Cập nhật `api-specification.md`/`ui-ux.md` nếu khác thiết kế; không lỗi lint/typecheck.
5. Không lộ PII; thao tác nhạy cảm ghi audit (BR-MAP-022).

## 3. Stories

| US | Story (As a / I want / So that) | Diễn giải | Epic | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|---|
| US-MAP-001 | As a Venue Manager, I want to draw the stage on the map, so that seat views and distances have a reference point | Vẽ sân khấu làm mốc | EP-MAP-A | FEAT-MAP-001 | Phase 1 | API-MAP-006 | AC-MAP-001 |
| US-MAP-002 | As a Venue Manager, I want to create sections with code, kind and category, so that the organizer can map ticket tiers per section | Tạo khán đài | EP-MAP-A | FEAT-MAP-002 | Phase 1 | US-MAP-001 | AC-MAP-002 |
| US-MAP-003 | As a Venue Manager, I want to create many labelled rows at once, so that I do not create rows one by one | Tạo nhiều hàng | EP-MAP-A | FEAT-MAP-003 | Phase 1 | US-MAP-002 | AC-MAP-003 |
| US-MAP-004 | As a Venue Manager, I want seats to be generated from row parameters, so that a 10.000-seat section takes minutes, not days | Sinh ghế tự động | EP-MAP-A | FEAT-MAP-004 | Phase 1 | US-MAP-003 | AC-MAP-004 |
| US-MAP-005 | As a Venue Manager, I want to choose a numbering scheme (L→R, R→L, odd/even), so that labels match the physical signs in the venue | Đánh số khớp thực tế | EP-MAP-A | FEAT-MAP-005 | Phase 1 | US-MAP-004 | AC-MAP-005 |
| US-MAP-006 | As a Venue Manager, I want to generate curved rows around a centre, so that theatre-style halls are drawn accurately | Hàng vòng cung | EP-MAP-B | FEAT-MAP-006 | Phase 1 | US-MAP-004 | AC-MAP-006 |
| US-MAP-007 | As an Organizer, I want to mark sections or seats as VIP, so that I can attach the VIP ticket tier to them | Gán VIP | EP-MAP-A | FEAT-MAP-007 | Phase 1 | US-MAP-002 | AC-MAP-007 |
| US-MAP-008 | As an Organizer, I want a standing zone with a capacity, so that I can sell general-admission tickets | Khu đứng | EP-MAP-B | FEAT-MAP-008 | Phase 1 | US-MAP-002, MOD-04 bộ đếm khu đứng | AC-MAP-008 |
| US-MAP-009 | As a Venue Manager, I want to draw aisles, so that seats across an aisle are not offered as adjacent to groups | Lối đi | EP-MAP-A | FEAT-MAP-009 | Phase 1 | US-MAP-004 | AC-MAP-009 |
| US-MAP-010 | As a Venue Manager, I want to place obstacles that block view, so that customers are told which seats are obstructed | Vật cản | EP-MAP-B | FEAT-MAP-010 | Phase 1 | US-MAP-001 | AC-MAP-010 |
| US-MAP-011 | As a Venue Manager, I want to mark wheelchair and companion seats, so that customers needing accessibility can book suitable seats | Chỗ tiếp cận | EP-MAP-A | FEAT-MAP-011 | Phase 1 | US-MAP-004 | AC-MAP-011 |
| US-MAP-012 | As a Venue Manager, I want to drag sections and seats with snapping, so that I can fine-tune the layout visually | Kéo thả | EP-MAP-B | FEAT-MAP-012 | Phase 1 | Spatial index | AC-MAP-012 |
| US-MAP-013 | As a Customer, I want to zoom and pan a large seat map smoothly, so that I can find seats on my phone | Zoom/pan mượt | EP-MAP-D | FEAT-MAP-013 | Phase 1 | PoC-03 | AC-MAP-013 |
| US-MAP-014 | As a Venue Manager, I want to rotate and resize elements, so that angled stands are represented | Xoay/resize | EP-MAP-B | FEAT-MAP-014 | Phase 1 | US-MAP-012 | AC-MAP-014 |
| US-MAP-015 | As a Venue Manager, I want to select many objects with a marquee, so that I can change them in one action | Chọn nhiều | EP-MAP-B | FEAT-MAP-015 | Phase 1 | Spatial index | AC-MAP-015 |
| US-MAP-016 | As a Venue Manager, I want to copy and paste a section, so that symmetric stands are built quickly | Copy/paste | EP-MAP-B | FEAT-MAP-016 | Phase 1 | US-MAP-015 | AC-MAP-016 |
| US-MAP-017 | As a Venue Manager, I want undo and redo, so that I can experiment without fear of losing work | Undo/redo | EP-MAP-B | FEAT-MAP-017 | Phase 1 | US-MAP-012 | AC-MAP-017 |
| US-MAP-018 | As a Venue Manager, I want overlapping seats and elements to be reported with their location, so that I can fix them before publishing | Báo va chạm | EP-MAP-C | FEAT-MAP-018 | Phase 1 | US-MAP-004 | AC-MAP-018 |
| US-MAP-019 | As an Organizer, I want to see version history, clone a version and compare two versions, so that layout changes are traceable | Lịch sử phiên bản | EP-MAP-C | FEAT-MAP-019 | Phase 1 | US-MAP-023 | AC-MAP-019, AC-MAP-030 |
| US-MAP-020 | As a Venue Manager, I want to import and export the map as JSON, so that large maps produced by scripts can be loaded and backed up | Import/export | EP-MAP-C | FEAT-MAP-020 | Phase 1 | Schema JSON v1 | AC-MAP-020 |
| US-MAP-021 | As an Organizer, I want to preview the map as customers see it, so that I can check readability before publishing | Preview | EP-MAP-D | FEAT-MAP-021 | Phase 1 | SCR-MAP-009 | AC-MAP-021 |
| US-MAP-022 | As an Operator, I want a heatmap of seat status and hold contention for a performance, so that I can spot hot zones during an on-sale | Heatmap | EP-MAP-D | FEAT-MAP-022 | Phase 2 | MOD-04 read port | AC-MAP-022 |
| US-MAP-023 | As a Venue Manager, I want to publish a validated version that can no longer change, so that tickets always point at the right seat | Publish bất biến | EP-MAP-C | FEAT-MAP-023 | Phase 1 | US-MAP-018 | AC-MAP-023, AC-MAP-026, AC-MAP-027 |
| US-MAP-024 | As a Guest, I want to load the seat map of an on-sale performance quickly, so that I can choose seats | Tải sơ đồ công khai | EP-MAP-D | FEAT-MAP-024 | Phase 1 | MOD-02, MOD-04 | AC-MAP-024 |
| US-MAP-025 | As an Organizer, I want to know which sold or held seats a new layout affects, so that I never move a customer's seat without the recovery process | Đánh giá tác động | EP-MAP-D | FEAT-MAP-025 | Phase 2 · Phase 4 | MOD-12 | AC-MAP-025 |
| US-MAP-026 | As a Super Admin, I want to configure platform limits (max seats, import size), so that limits follow benchmark evidence | Cấu hình giới hạn | EP-MAP-E | FEAT-MAP-004, FEAT-MAP-020 | Phase 1 | PoC-03 | AC-MAP-028 |
| US-MAP-027 | As a Customer needing accessibility, I want wheelchair and companion seats to be clearly marked, so that I can book them together | Hiển thị ghế tiếp cận | EP-MAP-D | FEAT-MAP-011, FEAT-MAP-024 | Phase 1 | US-MAP-011 | AC-MAP-029 |
| US-MAP-028 | As a Staff member, I want to view the published map of my assigned performance, so that I can guide attendees to their seats | Staff xem sơ đồ | EP-MAP-D | FEAT-MAP-021 | Phase 2 | MOD-09 phân công | AC-MAP-021 |
| US-MAP-029 | As a Venue Manager, I want to start a blank map with the real hall size, so that coordinates match the venue in centimetres | Tạo sơ đồ trống, đặt kích thước bản vẽ | EP-MAP-A | FEAT-MAP-026 | Phase 1 | MOD-02 venue | AC-MAP-031 |
| US-MAP-030 | As an Organizer, I want to create a map from a template or duplicate an existing map, so that a chain of similar halls does not need to be redrawn | Từ mẫu / nhân bản | EP-MAP-B | FEAT-MAP-026 | Phase 1 | US-MAP-023 | AC-MAP-032 |
| US-MAP-031 | As a Venue Manager, I want rectangle, circle and arc section tools, so that stadium stands and round stages are drawn in seconds | Khu theo hình dạng | EP-MAP-A | FEAT-MAP-027 | Phase 1 | US-MAP-002 | AC-MAP-033 |
| US-MAP-032 | As a Venue Manager, I want to place entrances linked to the venue gates, so that attendees and staff know which gate serves each section | Cổng ra vào | EP-MAP-A | FEAT-MAP-028 | Phase 1 | MOD-02 `venue_gates` | AC-MAP-034 |
| US-MAP-033 | As a Venue Manager, I want to group, align and distribute sections, so that symmetric layouts stay tidy | Nhóm, căn chỉnh | EP-MAP-B | FEAT-MAP-029 | Phase 1 | US-MAP-015 | AC-MAP-035 |
| US-MAP-034 | As a Venue Manager, I want layers and locked objects, so that I do not move the stage by accident while editing seats | Layer, khóa | EP-MAP-B | FEAT-MAP-030 | Phase 1 | US-MAP-012 | AC-MAP-036 |
| US-MAP-035 | As an Organizer, I want to assign price zones to sections and seats, so that the pricing module can price front and back VIP seats differently | Vùng giá | EP-MAP-F | FEAT-MAP-031 | Phase 1 | MOD-07 bảng giá | AC-MAP-037 |
| US-MAP-036 | As a Venue Manager, I want to mark seats as broken, under maintenance, reserved or not for sale, so that they never enter public inventory | Trạng thái mặc định ghế | EP-MAP-F | FEAT-MAP-032 | Phase 1 | MOD-04 khởi tạo tồn kho | AC-MAP-038 |
| US-MAP-037 | As an Organizer, I want capacity and price configuration checks before opening sales, so that no seat is sold without a tier or a price | Kiểm tra sức chứa, giá | EP-MAP-C | FEAT-MAP-033 | Phase 1 · Phase 2 | MOD-02, MOD-07 | AC-MAP-039 |
| US-MAP-038 | As a Venue Manager, I want to restore an earlier version as a new draft, so that I can undo a bad layout change without touching sold tickets | Khôi phục an toàn | EP-MAP-C | FEAT-MAP-034 | Phase 1 | US-MAP-019 | AC-MAP-040 |
| US-MAP-039 | As an Organizer, I want to see who changed the draft and when, so that several editors stay accountable | Lịch sử chỉnh sửa | EP-MAP-C | FEAT-MAP-035 | Phase 1 | US-MAP-017 | AC-MAP-041 |
| US-MAP-040 | As a Customer, I want seat colours to update live while I choose, so that I do not pick a seat someone else just took | Trạng thái realtime, chọn ghế | EP-MAP-G | FEAT-MAP-036 | Phase 2 | MOD-04 WS `seat.status_changed` | AC-MAP-042 |
| US-MAP-041 | As a Customer, I want to see each seat's price and filter by budget and tier, so that I only look at seats I can afford | Giá, lọc | EP-MAP-G | FEAT-MAP-037 | Phase 2 · Phase 4 | MOD-07 bảng giá | AC-MAP-043 |
| US-MAP-042 | As a Customer, I want to find a seat by its code and see its distance and viewing angle to the stage, so that I can compare seats before holding | Tìm ghế, khoảng cách, góc nhìn | EP-MAP-G | FEAT-MAP-038 | Phase 1 · Phase 2 | US-MAP-001 (STAGE) | AC-MAP-044 |
| US-MAP-043 | As a Customer, I want recommended seats highlighted on the map, so that I can confirm the suggestion visually before holding | Ghế đề xuất | EP-MAP-G | FEAT-MAP-039 | Phase 3 | MOD-06, MOD-18 | AC-MAP-045 |
| US-MAP-044 | As a Venue Manager, I want to change seat spacing and row spacing after generation, so that I can fit the real hall without regenerating seats | Chỉnh khoảng cách | EP-MAP-A | FEAT-MAP-003, FEAT-MAP-004 | Phase 1 | US-MAP-004 | AC-MAP-046 |
| US-MAP-045 | As a Venue Manager, I want restricted-view zones and manual view flags, so that customers are warned about obstructed seats while they stay sellable | Hạn chế tầm nhìn | EP-MAP-F | FEAT-MAP-010 | Phase 1 | US-MAP-010 | AC-MAP-047 |
| US-MAP-046 | As a Venue Manager, I want to create a wheelchair area with linked companion seats, so that wheelchair users can always book together with their companion | Khu xe lăn, ghế đi kèm | EP-MAP-F | FEAT-MAP-011 | Phase 1 | US-MAP-011 | AC-MAP-048 |
| US-MAP-047 | As an Organizer, I want any change to a map already on sale to go through approval with an impact analysis, so that sold tickets are never moved silently | Thay đổi sau mở bán có phê duyệt | EP-MAP-D | FEAT-MAP-025 | Phase 2 · Phase 4 | MOD-01 engine phê duyệt, MOD-12 | AC-MAP-049 |
| US-MAP-048 | As an Organizer, I want to paint ticket tiers onto individual seats with a colour palette, so that mixed-tier sections are easy to configure | Tô hạng, bảng màu | EP-MAP-F | FEAT-MAP-007 | Phase 1 | US-MAP-007 | AC-MAP-050 |
| US-MAP-049 | As an Operator, I want a seat map dashboard with counts per seat status and section, so that I can follow an on-sale at a glance | Dashboard sơ đồ ghế | EP-MAP-D | FEAT-MAP-022 | Phase 2 | MOD-04 | AC-MAP-051 |

## 4. Acceptance criteria dạng Given/When/Then (tóm tắt)

Chi tiết đầy đủ và liên kết TC: [acceptance-criteria.md](acceptance-criteria.md). Ví dụ đại diện:

| US | Given | When | Then |
|---|---|---|---|
| Ví dụ US-MAP-004 | Draft có section A, giới hạn 50.000 ghế, hiện có 0 ghế | Sinh 20 hàng × 25 ghế, spacing 50 ≥ seatWidth 45 | 500 ghế được tạo, mỗi ghế có `seat_key` mới, `seat_count=500`, revision +1 |
| Ví dụ US-MAP-023 | Version DRAFT, validate 0 lỗi | Organizer publish | Status `PUBLISHED`, có checksum, event `venue.seat_map_version.published` trong outbox; mọi lệnh sửa sau đó → 409 `MAP_VERSION_IMMUTABLE` |
| Ví dụ US-MAP-025 | Performance ON_SALE, version mới xóa 3 ghế SOLD | Organizer chạy đánh giá tác động | Quyết định `RECOVERY_REQUIRED`, không có rebind tự động |
| Ví dụ US-MAP-040 | Khách đang chọn ghế `A-12` (AVAILABLE) | WS `seat.status_changed` báo `A-12` → `HELD` bởi người khác | `A-12` bị bỏ khỏi danh sách chọn, đổi màu "Đang được giữ", thông báo hiển thị |

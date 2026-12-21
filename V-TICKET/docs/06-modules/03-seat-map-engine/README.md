# README — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-03 |
| Mã | MAP |
| Tên tiếng Anh | Seat Map Engine |
| Tên tiếng Việt | Bộ máy sơ đồ chỗ ngồi |
| Nhóm | A. Quản lý nền tảng và sự kiện (đặc tả v2, mục IV nhóm A) |
| Bounded Context | Venue & Layout ([domain-model §1](../../08-system-design/domain-model.md)) |
| Ưu tiên | **Phase 1** (Nền tảng quản lý) theo lộ trình 5 phase của đặc tả v2 ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); một số FEAT phụ thuộc module phase sau (heatmap, viewer realtime: Phase 2; ghế đề xuất: Phase 3; luồng phục hồi WF21: Phase 4) — chi tiết ở §4. Mức "MVP rút gọn / P1" của mindmap gốc (đánh số cũ) — Deprecated (ADR-014) → Phase |
| Đặc tả v2 | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục IV nhóm A "M03. Seat Map Engine" (3.1 Editor, 3.2 Công cụ, 3.3 Cấu hình ghế, 3.4 Kiểm tra, 3.5 Phiên bản, 3.6 Customer Seat Viewer), mục V (chức năng dùng chung), mục IX (bài toán kỹ thuật); WF04, WF05, WF08, WF09, WF21. Ánh xạ từng gạch đầu dòng: [features.md — Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role (đặc tả v2) | Organizer, Venue Manager, Operator, Customer |
| Portal | Organizer Portal (Seat Map Studio `/organizer/studio/...`), Operations Center (`/ops/seat-maps/...`, chỉ đọc/hỗ trợ), Customer Portal (Customer Seat Viewer nhúng trong trang chọn ghế), Staff Portal (preview), Admin Portal (chính sách) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chưa có code, bảng, API, màn hình |

## 2. Mô tả

Seat Map Engine quản lý **hình học và danh tính** của chỗ ngồi tại một địa điểm: sân khấu, khán đài (section), hàng, ghế, lối đi, vật cản, khu đứng, khu hỗ trợ tiếp cận. Sơ đồ được quản lý theo **phiên bản** (`seat_map_versions`): `DRAFT` được chỉnh sửa, `PUBLISHED` là **bất biến** (INV-008) và là thứ duy nhất một suất diễn (`performances`, MOD-02) được gắn vào. MOD-04 dùng phiên bản đã publish để sinh tồn kho `performance_seats`. Render bằng **Canvas 2D** ([ADR-006](../../18-decisions/ADR-006-canvas-2d-seat-map.md)).

| Câu hỏi | Trả lời |
|---|---|
| What | Thiết kế, cấu hình ghế (hạng, vùng giá, trạng thái mặc định, tầm nhìn), kiểm tra, publish, phiên bản hóa (khôi phục, lịch sử chỉnh sửa, yêu cầu thay đổi có phê duyệt) và phục vụ dữ liệu cho Customer Seat Viewer |
| Why | Vé đã bán tham chiếu tới ghế cụ thể → bố cục phải ổn định, có lịch sử; thuật toán MOD-06/15/17/18 cần tọa độ, hàng, lối đi, cờ tiếp cận |
| Who | Venue Manager, Organizer (thiết kế/publish/cấu hình ghế trong tổ chức); Operator (giám sát, heatmap, hỗ trợ yêu cầu thay đổi); Guest/Customer (xem sơ đồ, trạng thái realtime, giá, chọn ghế) |
| When | Trước khi tạo suất diễn (bắt buộc có version `PUBLISHED`); khi cần đổi bố cục → version mới |
| How | Editor Canvas 2D phía client + lệnh (command) gửi lên REST; validate va chạm phía server trước publish; trigger DB chặn sửa version `PUBLISHED` |
| Input | Thông số khán đài/hàng/ghế, file JSON, thao tác trên canvas |
| Output | `seat_map_versions` + `map_layers/sections/rows/seats/elements`, `seat_map_revisions`, `seat_map_change_requests`, sự kiện `venue.seat_map_version.published` và `venue.seat_map_version.change_requested`, JSON export, dữ liệu render |
| Constraint | INV-008; ≤ 50.000 ghế/version (mục tiêu nghiên cứu, cấu hình được); không bypass bởi Admin/Super Admin |
| Exception / Recovery | Xung đột chỉnh sửa → 409 + tải lại revision; đổi bố cục khi đã bán → yêu cầu thay đổi có phê duyệt (engine MOD-01) + luồng sự cố [MOD-12](../12-adaptive-recovery/README.md) theo WF21 (WF-GEN-021) |
| Testing | [test-cases.md](test-cases.md), PoC-03 render 50k ghế ([benchmark-plan.md](benchmark-plan.md)) |

## 3. Mục tiêu nghiệp vụ, vấn đề, giá trị

| Mục tiêu | Vấn đề giải quyết | Giá trị |
|---|---|---|
| Sinh sơ đồ ≤ 50.000 ghế nhanh, đúng (mục tiêu, chưa đạt) | Nhập tay từng ghế không khả thi | Giảm thời gian chuẩn bị sự kiện |
| Bố cục bất biến sau publish | Sửa sơ đồ làm vé đã bán trỏ sai ghế (rủi ro R02 liên quan) | Toàn vẹn vé ↔ ghế |
| Dữ liệu ghế giàu ngữ nghĩa (hàng, lối đi, tiếp cận, vật cản, vùng giá, tầm nhìn) | Thuật toán chọn ghế cần adjacency, accessibility | Đầu vào chuẩn cho MOD-06/12/15/17/18 |
| Render mượt sơ đồ lớn | DOM/SVG chậm với hàng chục nghìn ghế | Trải nghiệm chọn ghế tốt (PoC-03) |

## 4. Chức năng chính

| FEAT | Chức năng | Priority (Phase) |
|---|---|---|
| FEAT-MAP-001 | Thiết kế sân khấu | Phase 1 |
| FEAT-MAP-002 | Thiết kế khán đài | Phase 1 |
| FEAT-MAP-003 | Tạo hàng ghế | Phase 1 |
| FEAT-MAP-004 | Tự động sinh ghế | Phase 1 |
| FEAT-MAP-005 | Đánh số ghế | Phase 1 |
| FEAT-MAP-006 | Sinh ghế vòng cung | Phase 1 |
| FEAT-MAP-007 | Khu vực VIP | Phase 1 |
| FEAT-MAP-008 | Khu vực đứng | Phase 1 |
| FEAT-MAP-009 | Lối đi | Phase 1 |
| FEAT-MAP-010 | Vật cản | Phase 1 |
| FEAT-MAP-011 | Khu vực hỗ trợ tiếp cận | Phase 1 |
| FEAT-MAP-012 | Drag and Drop | Phase 1 |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 |
| FEAT-MAP-014 | Rotate và Resize | Phase 1 |
| FEAT-MAP-015 | Multi-select | Phase 1 |
| FEAT-MAP-016 | Copy/Paste | Phase 1 |
| FEAT-MAP-017 | Undo/Redo | Phase 1 |
| FEAT-MAP-018 | Collision Detection | Phase 1 (server khi validate; kiểm tra trực tiếp khi kéo) |
| FEAT-MAP-019 | Version History | Phase 1 |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 |
| FEAT-MAP-021 | Preview | Phase 1 |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần trạng thái ghế MOD-04) |
| FEAT-MAP-023 | Publish phiên bản sơ đồ | Phase 1 |
| FEAT-MAP-024 | Cung cấp dữ liệu sơ đồ cho suất diễn | Phase 1 |
| FEAT-MAP-025 | Thay đổi bố cục khi đang bán | Phase 2 (đánh giá tác động) · Phase 4 (luồng phục hồi MOD-12, WF21) |
| FEAT-MAP-026 | Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | Phase 1 |
| FEAT-MAP-027 | Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | Phase 1 |
| FEAT-MAP-028 | Cổng ra vào | Phase 1 |
| FEAT-MAP-029 | Group/Ungroup và căn chỉnh đối tượng | Phase 1 |
| FEAT-MAP-030 | Khóa đối tượng và quản lý layer | Phase 1 |
| FEAT-MAP-031 | Vùng giá (price zone) | Phase 1 |
| FEAT-MAP-032 | Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | Phase 1 |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) |
| FEAT-MAP-034 | Khôi phục phiên bản an toàn | Phase 1 |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) |
| FEAT-MAP-037 | Giá từng ghế và lọc theo ngân sách/hạng | Phase 2 (bảng giá tĩnh) · Phase 4 (giá động MOD-07) |
| FEAT-MAP-038 | Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) |
| FEAT-MAP-039 | Hiển thị ghế được đề xuất | Phase 3 (cần MOD-06/MOD-18) |

FEAT-MAP-023..025 bổ sung ở đợt đầu để bao phủ INV-008, gắn suất diễn và đổi bố cục khi đang bán; FEAT-MAP-026..039 bổ sung theo đặc tả v2. Chi tiết và ánh xạ đặc tả: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Hình học, danh tính ghế, phiên bản sơ đồ | Trạng thái ghế theo suất diễn (`performance_seats`) — [MOD-04](../04-booking-engine/README.md) |
| Nhãn hạng khu vực/ghế (`category`, palette màu), mã vùng giá (`price_zone`), trạng thái mặc định của ghế, `view_restriction` | Hạng vé, giá — `ticket_tiers` ([MOD-02](../02-event-management/README.md)), giá ([MOD-07](../07-dynamic-pricing/README.md)); trạng thái ghế theo suất (8 trạng thái) — MOD-04 |
| Dữ liệu render, heatmap overlay, Customer Seat Viewer (hiển thị, lọc, tìm, chọn ghế phía client) | Chọn ghế tối ưu ([MOD-06](../06-smart-seat-allocation/README.md)), gợi ý ([MOD-18](../18-explainable-recommendation/README.md)) — MAP chỉ hiển thị lớp đề xuất; giữ ghế — MOD-04 |
| Diff giữa hai version, báo cáo tác động, yêu cầu thay đổi (ngữ cảnh), khôi phục, lịch sử chỉnh sửa | Thực thi đổi ghế cho khách đã mua ([MOD-12](../12-adaptive-recovery/README.md)); engine phê duyệt (MOD-01); gửi thông báo (MOD-14) |
| Import/Export JSON định dạng V-TICKET | Import định dạng CAD/DWG, 3D view, cộng tác real-time nhiều người (không có trong đặc tả v2; ngoài lộ trình 5 phase) |

## 6. Dependencies (tóm tắt)

| Hướng | Module | Nội dung |
|---|---|---|
| Upstream | MOD-01 ACC | Xác thực, role assignment (Organization/Venue scope), engine phê duyệt yêu cầu thay đổi |
| Upstream | MOD-02 EVT | `venues` (sơ đồ thuộc venue, sức chứa), `venue_gates`, `ticket_tiers`, trạng thái `performances` để kiểm tra archive/đổi bố cục |
| Upstream | MOD-07 PRC | Bảng giá theo vùng giá cho viewer và kiểm tra sẵn sàng |
| Downstream | MOD-02 EVT | Gắn `performances.seat_map_version_id` (chỉ version `PUBLISHED`) |
| Downstream | MOD-04 BKG | Sinh `performance_seats` từ `map_seats`; cung cấp trạng thái ghế cho heatmap |
| Downstream | MOD-06/15/17/18 | Đọc tọa độ, hàng, lối đi, cờ tiếp cận, khoảng cách/góc nhìn |
| Downstream | MOD-12 RCV | Nhận báo cáo tác động và event `venue.seat_map_version.change_requested` khi đổi bố cục ảnh hưởng ghế đã bán |

Chi tiết: [dependencies.md](dependencies.md).

## 7. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | 39 FEAT chi tiết (FEAT-MAP-001..039) + ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận quyền 10 role, 16 PERM (PERM-MAP-001..016) |
| [business-rules.md](business-rules.md) | 43 BR (BR-MAP-001..043) |
| [use-cases.md](use-cases.md) | 19 UC (UC-MAP-001..019) |
| [user-stories.md](user-stories.md) | 49 US (US-MAP-001..049), 7 epic |
| [workflows.md](workflows.md) | 9 WF (WF-MAP-001..009), liên kết WF04, WF05, WF08, WF09, WF11, WF21, WF22 |
| [state-machine.md](state-machine.md) | Vòng đời `seat_map_versions`, `seat_map_change_requests`; trạng thái client editor/viewer |
| [data-model.md](data-model.md) | 9 bảng sở hữu, ER |
| [api-specification.md](api-specification.md) | 27 API (API-MAP-001..027), WebSocket, domain events, mã lỗi `MAP_*` |
| [ui-ux.md](ui-ux.md) | 17 SCR (SCR-MAP-001..017) theo portal |
| [validations.md](validations.md) | Quy tắc kiểm tra theo tầng |
| [edge-cases.md](edge-cases.md) | 33 EC (EC-MAP-001..033) |
| [dependencies.md](dependencies.md) | Phụ thuộc liên module |
| [test-cases.md](test-cases.md) | 96 TC (TC-MAP-001..096, dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | 52 AC (AC-MAP-001..052) |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật, quyết định mở |
| [algorithms.md](algorithms.md) | Sinh ghế, đánh số, va chạm, spatial index, undo/redo, hình khu tham số, khoảng cách/góc nhìn, viewer realtime, căn chỉnh |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch đo BM-01..11 (PoC-03), chưa có kết quả |

Không có file nào bị bỏ qua.

## 8. Liên kết chung

- Luồng liên module theo đặc tả v2: WF04 (WF-GEN-004) [wf04-venue-seat-map-design.md](../../07-workflows/wf04-venue-seat-map-design.md) · WF08 (WF-GEN-008) [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md) · WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md) · [Seat Map Studio UI](../../12-ui-ux/seat-map-studio.md)
- Thuật toán dùng chung: [seat-generation.md](../../11-algorithms/seat-generation.md), [spatial-indexing.md](../../11-algorithms/spatial-indexing.md)
- [Business invariants](../../03-business-analysis/business-invariants.md) · [Role overview](../../05-roles-permissions/role-overview.md)

### Nghiệm thu lát cắt đầu tiên

Dùng TC-MAP-001/002 để thử bản nháp trong và ngoài biên. Trước publish kiểm lại sức chứa bằng snapshot EVT hiện hành. Nếu phiên bản thay đổi phải nạp lại. Không cho sửa trực tiếp version đang bán hoặc ghi tồn kho BKG.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

# Features — MOD-02 EVT

> 35 feature (FEAT-EVT-001..016 viết vòng 1, FEAT-EVT-017..035 bổ sung theo [đặc tả v2 §M02](../../04-requirements/product-specification-v2.md) ngày 20/12/2026). FEAT-EVT-NNN ↔ FR-EVT-NNN cùng số ([functional-requirements.md](../../04-requirements/functional-requirements.md)).
> Ưu tiên theo lộ trình 5 phase ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)): toàn bộ MOD-02 thuộc **Phase 1**; phần thực thi lúc bán (giữ ghế, đơn, áp dụng khuyến mãi, thông báo) cần module Phase 2 (MOD-04, MOD-08, MOD-09) hoặc lát cắt tối thiểu của MOD-07 — ghi rõ ở từng feature.
> Implementation Status mọi feature: **⬜ Not Started (Planned)**.

## Ánh xạ đặc tả v2

Mỗi gạch đầu dòng của đặc tả v2 mục M02 (2.1–2.7) xuất hiện đúng một lần. `Đã có` = feature vòng 1 đã đáp ứng; `Mở rộng` = feature vòng 1 được bổ sung nội dung; `Mới` = feature mới; `Thuộc module khác` = domain-model/spec-v2-mapping giao cho module khác.

| Mục | Gạch đầu dòng đặc tả | FEAT | Mức độ |
|---|---|---|---|
| 2.1 | Trang chủ | FEAT-EVT-017 | Mới |
| 2.1 | Danh sách sự kiện | FEAT-EVT-012 | Đã có |
| 2.1 | Sự kiện nổi bật | FEAT-EVT-017 | Mới |
| 2.1 | Sự kiện sắp diễn ra | FEAT-EVT-017 | Mới |
| 2.1 | Sự kiện đang mở bán | FEAT-EVT-017 | Mới |
| 2.1 | Sự kiện theo địa điểm | FEAT-EVT-017, FEAT-EVT-018 | Mới |
| 2.1 | Tìm kiếm theo từ khóa | FEAT-EVT-018 | Mới |
| 2.1 | Lọc theo ngày, giá, danh mục và khu vực | FEAT-EVT-018 | Mới |
| 2.1 | Sắp xếp kết quả | FEAT-EVT-018 | Mới |
| 2.1 | Xem chi tiết sự kiện | FEAT-EVT-012 | Mở rộng (media, nghệ sĩ, nhà tài trợ, điều khoản, trạng thái bán theo 14 trạng thái) |
| 2.1 | Yêu thích sự kiện | FEAT-EVT-019 | Mới |
| 2.1 | Theo dõi ban tổ chức | FEAT-EVT-019 | Mới |
| 2.1 | Đăng ký nhận thông báo mở bán | FEAT-EVT-020 | Mới |
| 2.1 | Chia sẻ sự kiện | FEAT-EVT-012 | Mở rộng (liên kết chia sẻ + Open Graph, BR-EVT-060) |
| 2.2 | Tạo sự kiện | FEAT-EVT-001 | Đã có |
| 2.2 | Chỉnh sửa sự kiện | FEAT-EVT-002 | Đã có |
| 2.2 | Sao chép sự kiện | FEAT-EVT-003 | Đã có |
| 2.2 | Lưu bản nháp | FEAT-EVT-001 | Đã có (sự kiện `DRAFT` lưu từng bước, chưa đủ checklist vẫn lưu được) |
| 2.2 | Quản lý banner, poster, video | FEAT-EVT-021 | Mới |
| 2.2 | Quản lý nội dung mô tả | FEAT-EVT-021 | Mới |
| 2.2 | Quản lý danh mục | FEAT-EVT-022 | Mới |
| 2.2 | Quản lý nghệ sĩ, diễn giả | FEAT-EVT-023 | Mới |
| 2.2 | Quản lý nhà tài trợ | FEAT-EVT-023 | Mới |
| 2.2 | Cấu hình điều khoản tham gia | FEAT-EVT-024 | Mới |
| 2.2 | Cấu hình độ tuổi | FEAT-EVT-001, FEAT-EVT-024 | Mở rộng (`ageRestriction` có từ vòng 1; thêm cách xác minh độ tuổi) |
| 2.2 | Gửi yêu cầu kiểm duyệt | FEAT-EVT-011 | Mở rộng (tạo approval request ở engine MOD-01) |
| 2.2 | Phê duyệt hoặc từ chối | FEAT-EVT-011 | Mở rộng (quyết định qua engine MOD-01, `REJECTED` có lý do) |
| 2.2 | Xuất bản sự kiện | FEAT-EVT-012 | Đã có |
| 2.2 | Tạm dừng sự kiện | FEAT-EVT-010 | Mở rộng (tạm dừng/tiếp tục bán cấp sự kiện `ON_SALE ↔ SALES_PAUSED`) |
| 2.2 | Hoãn sự kiện | FEAT-EVT-013 | Mở rộng (WF23, `catalog.performance.postponed` chuẩn) |
| 2.2 | Hủy sự kiện | FEAT-EVT-014 | Mở rộng (`REFUND_PROCESSING`, phê duyệt qua engine MOD-01) |
| 2.2 | Lưu trữ sự kiện | FEAT-EVT-015 | Mở rộng (`ARCHIVED`, `IN_PROGRESS`) |
| 2.3 | Tạo địa điểm | FEAT-EVT-004 | Đã có |
| 2.3 | Quản lý địa chỉ và tọa độ | FEAT-EVT-004 | Đã có |
| 2.3 | Quản lý sức chứa | FEAT-EVT-004, FEAT-EVT-025 | Mở rộng (sức chứa theo khu) |
| 2.3 | Quản lý khu vực | FEAT-EVT-025 | Mới |
| 2.3 | Quản lý cổng vào | FEAT-EVT-025 | Mới (thay cột `venues.gates` bằng bảng `venue_gates`) |
| 2.3 | Quản lý tiện ích | FEAT-EVT-025 | Mới |
| 2.3 | Quản lý lối đi | — | Thuộc module khác → MOD-03 (`map_elements` loại lối đi, domain-model §2) |
| 2.3 | Quản lý ghế hỗ trợ tiếp cận | FEAT-EVT-025 | Mới (sức chứa tiếp cận theo khu, cổng/tiện ích tiếp cận; cờ từng ghế do MOD-03 FEAT-MAP-011 quản lý) |
| 2.3 | Quản lý lịch sử dụng địa điểm | FEAT-EVT-026 | Mới |
| 2.3 | Kiểm tra trùng lịch | FEAT-EVT-005, FEAT-EVT-026 | Mở rộng (BR-EVT-007 tính cả lịch bảo trì/thuê ngoài) |
| 2.3 | Quản lý thời gian bảo trì | FEAT-EVT-026 | Mới |
| 2.4 | Tạo nhiều suất diễn | FEAT-EVT-005 | Mở rộng (tạo hàng loạt theo lịch lặp, BR-EVT-046) |
| 2.4 | Cấu hình thời gian bắt đầu, kết thúc | FEAT-EVT-005 | Đã có |
| 2.4 | Cấu hình thời gian mở cổng | FEAT-EVT-005 | Đã có (`doorsOpenAt`) |
| 2.4 | Gán địa điểm và sơ đồ ghế | FEAT-EVT-005 | Đã có |
| 2.4 | Quản lý kho vé riêng theo suất | FEAT-EVT-007 | Đã có |
| 2.4 | Cấu hình giá từng suất | FEAT-EVT-006 | Mở rộng (giá niêm yết theo suất, BR-EVT-061) |
| 2.4 | Thay đổi lịch diễn | FEAT-EVT-013 | Đã có (dời lịch) |
| 2.4 | Hủy từng suất diễn | FEAT-EVT-014 | Đã có |
| 2.4 | Xử lý khách hàng bị ảnh hưởng | FEAT-EVT-027 | Mới |
| 2.5 | Tạo hạng vé VIP, Standard, Premium | FEAT-EVT-006 | Đã có |
| 2.5 | Vé có số ghế | FEAT-EVT-006 | Đã có |
| 2.5 | Vé không phân ghế | FEAT-EVT-006 | Đã có (`GA_AREA`) |
| 2.5 | Vé miễn phí | FEAT-EVT-028 | Mới |
| 2.5 | Vé mời | FEAT-EVT-029 | Mới |
| 2.5 | Vé nhóm | FEAT-EVT-028 | Mới |
| 2.5 | Vé thành viên | FEAT-EVT-028 | Mới |
| 2.5 | Vé Early Bird | FEAT-EVT-028 | Mới |
| 2.5 | Giới hạn số vé mỗi người | FEAT-EVT-008 | Mở rộng (BR-EVT-051) |
| 2.5 | Giới hạn số vé mỗi đơn | FEAT-EVT-008 | Đã có (`order.max_tickets` = 6) |
| 2.5 | Cấu hình quyền chuyển nhượng | FEAT-EVT-030 | Mới |
| 2.5 | Cấu hình quyền hoàn vé | FEAT-EVT-009, FEAT-EVT-030 | Mở rộng (ghi đè theo hạng vé) |
| 2.5 | Cấu hình thời hạn sử dụng | FEAT-EVT-030 | Mới |
| 2.6 | Mở bán trước | FEAT-EVT-031 | Mới (loại đợt `PRESALE`) |
| 2.6 | Mở bán công khai | FEAT-EVT-010 | Đã có |
| 2.6 | Mở bán cho thành viên | FEAT-EVT-031 | Mới (loại đợt `MEMBER`) |
| 2.6 | Mở bán theo mã mời | FEAT-EVT-031 | Mở rộng (thay `PRESALE_CODE` bằng `INVITE_CODE`) |
| 2.6 | Phân bổ số lượng vé từng đợt | FEAT-EVT-031 | Mới |
| 2.6 | Cấu hình thời gian bắt đầu và kết thúc | FEAT-EVT-010 | Đã có |
| 2.6 | Tạm dừng và tiếp tục mở bán | FEAT-EVT-010 | Đã có |
| 2.6 | Đóng đợt bán | FEAT-EVT-031 | Mới (đóng đợt thủ công, `catalog.sales_phase.closed`) |
| 2.6 | Chuyển số vé còn lại sang đợt tiếp theo | FEAT-EVT-031 | Mới |
| 2.7 | Tạo mã giảm giá | FEAT-EVT-032 | Mới (thay thế phần cấu hình FEAT-PRC-008) |
| 2.7 | Giảm theo phần trăm | FEAT-EVT-033 | Mới |
| 2.7 | Giảm số tiền cố định | FEAT-EVT-033 | Mới |
| 2.7 | Giảm theo số lượng vé | FEAT-EVT-033 | Mới |
| 2.7 | Khuyến mãi theo nhóm | FEAT-EVT-033 | Mới (thay thế phần cấu hình FEAT-PRC-009) |
| 2.7 | Khuyến mãi theo thành viên | FEAT-EVT-033 | Mới (thay thế phần cấu hình FEAT-PRC-012) |
| 2.7 | Giới hạn lượt sử dụng | FEAT-EVT-034 | Mới |
| 2.7 | Giới hạn ngân sách khuyến mãi | FEAT-EVT-034 | Mới |
| 2.7 | Cấu hình điều kiện kết hợp mã | FEAT-EVT-034 | Mới (thay thế phần khai báo FEAT-PRC-013) |
| 2.7 | Thống kê hiệu quả khuyến mãi | FEAT-EVT-035 | Mới |

**Tổng: 84 gạch đầu dòng** — Đã có 21 · Mở rộng 16 · Mới 46 · Thuộc module khác 1.

Vòng đời sự kiện 14 trạng thái (đặc tả v2, domain-model §3.1) và trạng thái `IN_PROGRESS` của suất diễn (§3.2) được hiện thực trong FEAT-EVT-010, FEAT-EVT-013, FEAT-EVT-014, FEAT-EVT-015 — chi tiết [state-machine.md](state-machine.md). Chức năng dùng chung: phê duyệt qua engine MOD-01; thông báo qua Notification Center MOD-14 (EVT cung cấp template + domain event); audit qua `AuditService` (shared kernel); báo cáo/xuất file qua khung báo cáo MOD-11.

## Tổng quan

| FEAT | Tên | Actor chính | Phase | UC | US |
|---|---|---|---|---|---|
| FEAT-EVT-001 | Tạo sự kiện | Organizer | Phase 1 | UC-EVT-001 | US-EVT-001 |
| FEAT-EVT-002 | Chỉnh sửa sự kiện | Organizer | Phase 1 | UC-EVT-004 | US-EVT-002 |
| FEAT-EVT-003 | Sao chép sự kiện | Organizer | Phase 1 | UC-EVT-005 | US-EVT-003 |
| FEAT-EVT-004 | Quản lý địa điểm | Venue Manager, Organizer | Phase 1 | UC-EVT-006 | US-EVT-004 |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Organizer | Phase 1 | UC-EVT-001, UC-EVT-017 | US-EVT-005, US-EVT-042 |
| FEAT-EVT-006 | Quản lý hạng vé (kèm giá theo suất) | Organizer | Phase 1 | UC-EVT-001, UC-EVT-019 | US-EVT-006, US-EVT-047 |
| FEAT-EVT-007 | Quản lý số lượng vé | Organizer, Venue Manager (holdback sản xuất) | Phase 1 | UC-EVT-001 | US-EVT-007 |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Organizer | Phase 1 | UC-EVT-001, UC-EVT-019 | US-EVT-008, US-EVT-046 |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Organizer | Phase 1 | UC-EVT-001 | US-EVT-009 |
| FEAT-EVT-010 | Quản lý các đợt mở bán (kèm tạm dừng cấp sự kiện) | Organizer, Operator, hệ thống | Phase 1 | UC-EVT-001, UC-EVT-003, UC-EVT-007, UC-EVT-022 | US-EVT-010, US-EVT-018, US-EVT-043 |
| FEAT-EVT-011 | Duyệt sự kiện | Organizer (nộp), Admin | Phase 1 | UC-EVT-002 | US-EVT-011 |
| FEAT-EVT-012 | Công khai sự kiện (kèm chi tiết, chia sẻ) | Organizer; Guest/Customer (xem) | Phase 1 | UC-EVT-003, UC-EVT-012, UC-EVT-013 | US-EVT-012, US-EVT-020, US-EVT-045 |
| FEAT-EVT-013 | Hoãn sự kiện | Organizer; Customer (lựa chọn) | Phase 1 | UC-EVT-008 | US-EVT-013, US-EVT-019 |
| FEAT-EVT-014 | Hủy sự kiện | Organizer, Admin | Phase 1 | UC-EVT-009 | US-EVT-014, US-EVT-017 |
| FEAT-EVT-015 | Kết thúc và lưu trữ sự kiện | Hệ thống, Organizer | Phase 1 | UC-EVT-010 | US-EVT-015, US-EVT-044 |
| FEAT-EVT-016 | Báo cáo sự kiện | Organizer, Accountant, Analyst, Operator, Admin | Phase 1 | UC-EVT-011 | US-EVT-016 |
| FEAT-EVT-017 | Trang chủ và bộ sưu tập khám phá | Guest, Customer; Admin (nổi bật) | Phase 1 | UC-EVT-013, UC-EVT-015 | US-EVT-021, US-EVT-022 |
| FEAT-EVT-018 | Tìm kiếm, lọc và sắp xếp sự kiện | Guest, Customer | Phase 1 | UC-EVT-013 | US-EVT-023 |
| FEAT-EVT-019 | Yêu thích sự kiện và theo dõi ban tổ chức | Customer | Phase 1 | UC-EVT-013 | US-EVT-024 |
| FEAT-EVT-020 | Đăng ký nhận thông báo mở bán | Customer | Phase 1 | UC-EVT-013 | US-EVT-025 |
| FEAT-EVT-021 | Media và nội dung mô tả sự kiện | Organizer | Phase 1 | UC-EVT-014 | US-EVT-026 |
| FEAT-EVT-022 | Quản lý danh mục sự kiện | Admin | Phase 1 | UC-EVT-015 | US-EVT-027 |
| FEAT-EVT-023 | Nghệ sĩ, diễn giả và nhà tài trợ | Organizer | Phase 1 | UC-EVT-014 | US-EVT-028 |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Organizer | Phase 1 | UC-EVT-014 | US-EVT-029 |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Venue Manager, Organizer | Phase 1 | UC-EVT-016 | US-EVT-030 |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Venue Manager, Organizer | Phase 1 | UC-EVT-016 | US-EVT-031 |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Organizer; Customer | Phase 1 | UC-EVT-018 | US-EVT-032, US-EVT-033 |
| FEAT-EVT-028 | Loại vé: miễn phí, nhóm, thành viên, Early Bird | Organizer | Phase 1 | UC-EVT-019 | US-EVT-034 |
| FEAT-EVT-029 | Vé mời | Organizer | Phase 1 (phát hành cần MOD-04/MOD-09 Phase 2) | UC-EVT-020 | US-EVT-035 |
| FEAT-EVT-030 | Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng | Organizer | Phase 1 | UC-EVT-019 | US-EVT-036 |
| FEAT-EVT-031 | Loại đợt mở bán, quota theo đợt và chuyển vé còn lại | Organizer, hệ thống | Phase 1 | UC-EVT-021 | US-EVT-037 |
| FEAT-EVT-032 | Chương trình khuyến mãi và mã giảm giá | Organizer; Accountant (duyệt) | Phase 1 (áp dụng: lát cắt MOD-07 ở Phase 2) | UC-EVT-023 | US-EVT-038 |
| FEAT-EVT-033 | Loại ưu đãi và đối tượng áp dụng | Organizer | Phase 1 | UC-EVT-023 | US-EVT-039 |
| FEAT-EVT-034 | Giới hạn lượt, ngân sách và điều kiện kết hợp mã | Organizer | Phase 1 | UC-EVT-023 | US-EVT-040 |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Organizer, Accountant, Analyst | Phase 1 (số liệu có từ Phase 2) | UC-EVT-024 | US-EVT-041 |

---

## FEAT-EVT-001 — Tạo sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Organizer tạo sự kiện ở trạng thái `DRAFT` với thông tin cơ bản: tiêu đề, slug, thể loại, mô tả, ảnh, venue, giới hạn độ tuổi |
| Mục đích | Điểm khởi đầu để cấu hình suất diễn, hạng vé, chính sách và đợt mở bán |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Tổ chức ACTIVE (BR-EVT-001); venue thuộc tổ chức và không ARCHIVED |
| Điều kiện sau | `events` DRAFT (`version=1`), `event_policies` phiên bản 1 với giá trị mặc định (BR-EVT-011); audit |
| Input | `title`, `slug?` (tự sinh nếu thiếu), `primaryCategoryId` + `secondaryCategoryIds[]?` (FEAT-EVT-022; enum `category` vòng 1 Deprecated (ADR-014)), `description`, `venueId`. `coverImageUrl` → banner chính FEAT-EVT-021; `ageRestriction` → `minAge` của điều khoản FEAT-EVT-024 (cả hai Deprecated (ADR-014), API vẫn nhận trong giai đoạn chuyển tiếp và ghi vào nơi mới) |
| Output | `201 {id, slug, status:"DRAFT", version}` |
| Business Rules | BR-EVT-001, BR-EVT-006, BR-EVT-026, BR-EVT-028 |
| Main Flow | 1. Organizer mở SCR-EVT-003 → "Tạo sự kiện" → 2. Nhập thông tin (SCR-EVT-004, tab Thông tin) → 3. BE kiểm tra tổ chức ACTIVE, venue thuộc tổ chức → 4. Insert event + policy mặc định → 5. Chuyển tab Suất diễn |
| Alternative Flow | A1. Slug trùng → tự thêm hậu tố `-2`, `-3`. A2. Tạo từ bản sao (FEAT-EVT-003) |
| Exception Flow | E1. Tổ chức không ACTIVE → 403 `EVT_ORGANIZATION_NOT_ACTIVE`; E2. Venue ngoài tổ chức → 404 `EVT_NOT_FOUND`; E3. Vượt 200 sự kiện DRAFT/tổ chức → 422 `EVT_LIMIT_EXCEEDED` |
| Validation | [validations.md §1](validations.md#1-sự-kiện--địa-điểm) |
| Permissions | PERM-EVT-002 `event.create.organization` |
| Màn hình | SCR-EVT-003, SCR-EVT-004 |
| API dự kiến | API-EVT-001, API-EVT-041 |
| Dependencies | MOD-01 ACC (trạng thái tổ chức) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-001, AC-EVT-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-002 — Chỉnh sửa sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Sửa thông tin sự kiện theo **ma trận chỉnh sửa theo trạng thái** (BR-EVT-004); thay đổi "trọng yếu" sau khi đã bán bị chặn hoặc chuyển sang quy trình hoãn/hủy/phục hồi |
| Mục đích | Cho phép sửa nội dung mà không làm hỏng vé đã bán (INV-008, INV-009, INV-011) |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sự kiện thuộc tổ chức; trạng thái ∉ {PENDING_REVIEW, COMPLETED, CANCELLED} |
| Điều kiện sau | `events.version` tăng; nếu APPROVED + thay đổi trọng yếu → về DRAFT (cần duyệt lại); outbox `catalog.event.updated` (nội bộ) khi PUBLISHED |
| Input | Trường cần sửa + header `If-Match: <version>` |
| Output | `200` sự kiện + `changeImpact` (`NONE`, `REQUIRES_REVIEW`) |
| Business Rules | BR-EVT-004, BR-EVT-005, BR-EVT-025, BR-EVT-027 |
| Main Flow | 1. SCR-EVT-004 → sửa → 2. FE hiển thị trước tác động ("Thay đổi này cần duyệt lại") → 3. PATCH với version → 4. BE phân loại thay đổi (nội dung / trọng yếu) theo trạng thái → 5. Lưu |
| Alternative Flow | A1. Sự kiện PUBLISHED: chỉ sửa mô tả, ảnh, thông tin liên hệ, thêm suất mới, thêm hạng vé mới, thêm đợt mở bán tương lai. A2. Đổi ngày giờ của suất đã bán → hướng dẫn dùng Hoãn (FEAT-EVT-013) |
| Exception Flow | E1. Version lệch → 409 `EVT_VERSION_CONFLICT`; E2. Sửa trường bị khóa → 409 `EVT_EDIT_RESTRICTED` kèm `restrictedFields[]`; E3. PENDING_REVIEW → 409 `EVT_INVALID_STATE_TRANSITION` |
| Validation | [validations.md §1](validations.md#1-sự-kiện--địa-điểm) |
| Permissions | PERM-EVT-003 `event.update.organization` |
| Màn hình | SCR-EVT-004 |
| API dự kiến | API-EVT-002, API-EVT-003 |
| Dependencies | MOD-04 BKG (số ghế đã cam kết `HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD`/`SOLD` để phân loại) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-003, AC-EVT-004 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-003 — Sao chép sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Tạo sự kiện DRAFT mới từ sự kiện có sẵn: sao chép thông tin, hạng vé, chính sách (phiên bản hiện hành), mẫu đợt mở bán; **không** sao chép suất diễn đã có ngày, tồn kho, đơn, báo cáo |
| Mục đích | Tour diễn nhiều thành phố, mùa giải lặp lại — giảm thời gian cấu hình |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sự kiện nguồn thuộc tổ chức (mọi trạng thái kể cả CANCELLED/COMPLETED) |
| Điều kiện sau | Sự kiện mới DRAFT, `copied_from_event_id` |
| Input | `sourceEventId`, `title`, `venueId?`, `includeTiers` (mặc định true), `includePolicies` (true), `includePhaseTemplates` (true) |
| Output | `201 {id, warnings[]}` |
| Business Rules | BR-EVT-021, BR-EVT-001 |
| Main Flow | 1. SCR-EVT-003 → menu "Sao chép" → 2. Chọn tùy chọn → 3. BE tạo bản sao trong 1 transaction → 4. Mở SCR-EVT-004 của bản sao |
| Alternative Flow | A1. Đổi venue → bỏ phân bổ tier (không còn khớp sơ đồ), cảnh báo |
| Exception Flow | E1. Seat map version nguồn đã ARCHIVED → bỏ gắn, `warnings` chứa `SEAT_MAP_ARCHIVED` (EC-EVT-011) |
| Validation | Như FEAT-EVT-001 |
| Permissions | PERM-EVT-004 `event.copy.organization` |
| Màn hình | SCR-EVT-003 |
| API dự kiến | API-EVT-004 |
| Dependencies | MOD-03 MAP (trạng thái seat map version) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-004 — Quản lý địa điểm

| Mục | Nội dung |
|---|---|
| Mô tả | Tạo/sửa/lưu trữ venue: tên, địa chỉ, tọa độ, múi giờ (Phase 1 cố định `Asia/Ho_Chi_Minh`), sức chứa tham chiếu, tiện ích tiếp cận, cổng vào; sơ đồ ghế của venue do MAP quản lý |
| Mục đích | Một nguồn thông tin địa điểm cho nhiều sự kiện; kiểm tra trùng lịch tại địa điểm |
| Actor | ROLE-04 Venue Manager, ROLE-03 Organizer |
| Điều kiện trước | Tổ chức ACTIVE, loại `VENUE_OPERATOR` hoặc `BOTH` hoặc `ORGANIZER` (venue riêng của BTC) |
| Điều kiện sau | `venues` ACTIVE/ARCHIVED; audit |
| Input | `name`, `address{line1, ward, province}`, `geo{lat,lng}?`, `referenceCapacity`, `accessibilityFeatures[]`. Cổng, khu vực, tiện ích: FEAT-EVT-025 (trường `gates[]` của vòng 1 **Deprecated (ADR-014) → FEAT-EVT-025** `venue_gates`) |
| Output | `201/200` venue |
| Business Rules | BR-EVT-024 |
| Main Flow | 1. SCR-EVT-009 → "Thêm địa điểm" → 2. Nhập → 3. Lưu → 4. Cấu hình khu, cổng, tiện ích (FEAT-EVT-025, SCR-EVT-020) → 5. Chuyển sang Seat Map Studio (`/organizer/studio/...`, MOD-03) để vẽ sơ đồ |
| Alternative Flow | A1. Lưu trữ venue không còn dùng → ARCHIVED (ẩn khỏi lựa chọn) |
| Exception Flow | E1. Lưu trữ khi còn suất diễn chưa kết thúc → 409 `EVT_VENUE_IN_USE`; E2. Venue Manager scope VENUE sửa venue khác → 403 |
| Validation | [validations.md §1](validations.md#1-sự-kiện--địa-điểm) |
| Permissions | PERM-EVT-014, PERM-EVT-015 |
| Màn hình | SCR-EVT-009 |
| API dự kiến | API-EVT-016, API-EVT-017, API-EVT-018, API-EVT-019 |
| Dependencies | MOD-03 MAP (seat map thuộc venue), MOD-09 TKT (cổng vận hành theo suất sinh từ `venue_gates`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-006, AC-EVT-007 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-005 — Quản lý suất diễn

| Mục | Nội dung |
|---|---|
| Mô tả | Thêm/sửa/xóa suất diễn: thời gian bắt đầu/kết thúc, giờ mở cửa, `seat_map_version` (PUBLISHED, cùng venue); mỗi suất có state machine riêng (`SCHEDULED → ON_SALE ↔ SALES_PAUSED → SALES_CLOSED → IN_PROGRESS → COMPLETED`, domain-model §3.2). **Mở rộng (đặc tả v2 §2.4):** tạo nhiều suất một lần theo lịch lặp (ví dụ rạp chiếu 5 suất/ngày trong 14 ngày) — API-EVT-069, BR-EVT-046; kiểm tra trùng lịch tính cả lịch bảo trì/thuê ngoài của địa điểm (FEAT-EVT-026) |
| Mục đích | Một sự kiện nhiều đêm diễn; mỗi suất có tồn kho ghế độc lập (`performance_seats` của BKG) |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sự kiện ∈ {DRAFT, REJECTED, APPROVED, PUBLISHED}; tổ chức ACTIVE |
| Điều kiện sau | `performances` SCHEDULED; xóa chỉ khi chưa từng mở bán |
| Input | `startAt`, `endAt`, `doorsOpenAt?`, `seatMapVersionId`, `label?` (ví dụ "Đêm 1") |
| Output | `201` performance `{id, status:"SCHEDULED"}` |
| Business Rules | BR-EVT-006, BR-EVT-007, BR-EVT-008, BR-EVT-026, BR-EVT-030, BR-EVT-045, BR-EVT-046, BR-EVT-062 |
| Main Flow | 1. SCR-EVT-005 → "Thêm suất" → 2. Chọn ngày giờ (giờ Việt Nam) và phiên bản sơ đồ → 3. BE kiểm tra thời gian, trùng lịch venue (khóa advisory theo venue), seat map PUBLISHED → 4. Lưu |
| Alternative Flow | A1. Thêm suất mới khi sự kiện đã PUBLISHED → được phép, suất mới SCHEDULED, không cần duyệt lại. A2. Đổi seat map version khi suất SCHEDULED chưa từng mở bán. A3. Gắn lại version mới cho suất đã mở bán khi yêu cầu thay đổi sơ đồ MOD-03 đã được duyệt và MOD-12 đã xử lý ghế bị ảnh hưởng — API-EVT-091, BR-EVT-062, [WF21 (WF-GEN-021)](../../07-workflows/wf21-seat-map-change-after-sale.md) |
| Exception Flow | E1. Trùng lịch → 409 `EVT_VENUE_SCHEDULE_CONFLICT`; E2. Seat map không PUBLISHED/khác venue → 422 `EVT_SEAT_MAP_NOT_PUBLISHED`; E3. Đổi seat map sau khi mở bán không có yêu cầu MOD-03 đã duyệt → 409 `EVT_SEAT_MAP_LOCKED`; phương án MOD-12 chưa xong → 409 `EVT_SEAT_MAP_REBIND_NOT_READY`; E4. Xóa suất đã mở bán → 409 `EVT_DELETE_NOT_ALLOWED` (dùng hủy) |
| Validation | [validations.md §2](validations.md#2-suất-diễn-hạng-vé--số-lượng) |
| Permissions | PERM-EVT-016, PERM-EVT-017 |
| Màn hình | SCR-EVT-005 |
| API dự kiến | API-EVT-020, API-EVT-021, API-EVT-022, API-EVT-069, API-EVT-091 |
| Dependencies | MOD-03 MAP (`SeatMapQueryService`, yêu cầu thay đổi sơ đồ), MOD-12 RCV (phương án ghế bị ảnh hưởng), MOD-04 BKG (tái tạo `performance_seats`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-008, AC-EVT-009, AC-EVT-043, AC-EVT-064 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-006 — Quản lý hạng vé

| Mục | Nội dung |
|---|---|
| Mô tả | Định nghĩa hạng vé ở cấp sự kiện (tên, mã, màu hiển thị, giá niêm yết VND, mô tả quyền lợi) và phân bổ hạng lên section/row/seat (hoặc khu đứng) của từng suất diễn. **Mở rộng (đặc tả v2 §2.4–2.5):** giá niêm yết riêng theo suất (`tier_quotas.list_price_vnd`, BR-EVT-061); loại vé và quyền của vé cấu hình trên hạng — FEAT-EVT-028, FEAT-EVT-030; mục tiêu cấu hình 8 hạng vé/sự kiện (đặc tả v2, chưa kiểm chứng) nằm trong giới hạn 20 hạng của BR-EVT-026 |
| Mục đích | Xác định giá và vùng ghế để Booking/Allocation lọc ghế theo hạng ("2 vé VIP liền nhau") |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sự kiện chưa COMPLETED/CANCELLED |
| Điều kiện sau | `ticket_tiers`, `tier_allocations`; mỗi ghế bán được thuộc đúng 1 hạng/suất |
| Input | Tier: `code`, `name`, `priceVnd`, `color`, `description`, `sortOrder`; Allocation: `[{targetType: SECTION\|ROW\|SEAT\|GA_AREA, targetId, ticketTierId, gaCapacity?}]` |
| Output | Tier; kết quả phân giải `{tierId: seatCount}`, `unassignedSeatCount` |
| Business Rules | BR-EVT-009, BR-EVT-026, BR-EVT-027, BR-EVT-061 |
| Main Flow | 1. SCR-EVT-006 → tạo hạng VIP/Standard → 2. Chọn suất → tô màu section trên sơ đồ (Canvas 2D, đọc từ MAP) → 3. Ghi đè từng hàng/ghế nếu cần → 4. BE phân giải theo ưu tiên SEAT > ROW > SECTION → 5. Lưu |
| Alternative Flow | A1. Áp dụng cùng phân bổ cho mọi suất dùng chung seat map version. A2. Sự kiện PUBLISHED: thêm hạng mới được; đổi giá hạng đã có bán → chỉ áp dụng cho đơn mới (BR-EVT-027) |
| Exception Flow | E1. Hai quy tắc cùng mức trên cùng ghế → 422 `EVT_TIER_CONFLICT`; E2. Xóa hạng có ghế HELD/SOLD → 409 `EVT_TIER_IN_USE` |
| Validation | [validations.md §2](validations.md#2-suất-diễn-hạng-vé--số-lượng) |
| Permissions | PERM-EVT-020 `ticket_tier.manage.organization` |
| Màn hình | SCR-EVT-006 |
| API dự kiến | API-EVT-028, API-EVT-029, API-EVT-030, API-EVT-031 |
| Dependencies | MOD-03 MAP (section/row/seat id), MOD-07 PRC (giá niêm yết của EVT là giá gốc cho bảng giá tĩnh — lát cắt Phase 2; định giá động Phase 4) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-010, AC-EVT-063 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-007 — Quản lý số lượng vé

| Mục | Nội dung |
|---|---|
| Mô tả | Đặt giới hạn số vé mở bán của mỗi hạng/suất (`tier_quotas.sale_cap`) và holdback (ghế giữ lại cho BTC, nghệ sĩ, camera, khu kỹ thuật); holdback được thực thi bằng yêu cầu BKG chuyển ghế `AVAILABLE → BLOCKED` (lý do `QUOTA` hoặc `PRODUCTION`) |
| Mục đích | Kiểm soát nguồn cung từng đợt, dành chỗ kỹ thuật, không bao giờ bán vượt (INV-009) |
| Actor | ROLE-03 Organizer; ROLE-04 Venue Manager (chỉ holdback `PRODUCTION`) |
| Điều kiện trước | Suất chưa COMPLETED/CANCELLED |
| Điều kiện sau | `tier_quotas` cập nhật; BKG phát `booking.seat.blocked` / `booking.seat.unblocked` |
| Input | `[{ticketTierId, saleCap?}]`, `holdback: {add:[seatId], remove:[seatId], reason}` |
| Output | `inventory-summary {tierId: {capacity, saleCap, available, held, paymentPending, sold, blocked, maintenance, reserved, recoveryHold}}` (8 trạng thái ghế, domain-model §3.4) |
| Business Rules | BR-EVT-010, BR-EVT-026 |
| Main Flow | 1. SCR-EVT-006 tab "Số lượng" → 2. Đặt sale cap / chọn ghế holdback → 3. BE: với suất chưa mở bán chỉ lưu cấu hình (BKG áp dụng khi pre-materialize); với suất đã mở bán gọi BKG `blockSeats` (cập nhật có điều kiện `WHERE status='AVAILABLE'`, all-or-nothing) → 4. Hiển thị tồn kho |
| Alternative Flow | A1. Giải phóng holdback → BKG `unblockSeats` → ghế AVAILABLE, phát `seat.status_changed` cho người đang xem sơ đồ |
| Exception Flow | E1. Ghế không ở `AVAILABLE` (đang `HELD`/`PAYMENT_PENDING`/`SOLD`/`RECOVERY_HOLD`/`RESERVED`…) trong danh sách holdback → 409 `EVT_CAPACITY_BELOW_COMMITTED` với `conflictingSeatIds`, không ghế nào bị khóa (EC-EVT-002); E2. `saleCap` < số ghế đã cam kết (`HELD` + `PAYMENT_PENDING` + `RECOVERY_HOLD` + `SOLD`, INV-009) → 409; E3. BKG không phản hồi → 503 `EVT_INVENTORY_SERVICE_UNAVAILABLE` |
| Validation | [validations.md §2](validations.md#2-suất-diễn-hạng-vé--số-lượng) |
| Permissions | PERM-EVT-021 `inventory_quota.manage.organization` |
| Màn hình | SCR-EVT-006 |
| API dự kiến | API-EVT-031, API-EVT-032 |
| Dependencies | MOD-04 BKG (`InventoryCommandService.blockSeats/unblockSeats`, `InventoryQueryService`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-011, AC-EVT-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-008 — Thiết lập chính sách bán vé

| Mục | Nội dung |
|---|---|
| Mô tả | Cấu hình policy bán: `hold.ttl_seconds` (mặc định 300), `order.max_tickets` (6), `hold.max_active_per_user_per_performance` (1), `queue.enabled`, `allocation.mode` (`USER_PICK` \| `BEST_AVAILABLE` \| `BOTH`), `orphan_seat.prevention` (bật/tắt — MOD-06); mỗi lần lưu tạo phiên bản policy mới. **Mở rộng (đặc tả v2 §2.5):** giới hạn số vé mỗi người `purchase.max_tickets_per_user_per_performance` (mặc định 6) và `purchase.max_tickets_per_user_per_event` (mặc định không giới hạn thêm) — BR-EVT-051, BKG thực thi khi tạo hold/đơn |
| Mục đích | Đặt luật chơi rõ ràng trước giờ mở bán; dùng chung cho BKG, WRM, SSA |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Không có suất nào ON_SALE (BR-EVT-015) |
| Điều kiện sau | `event_policies` phiên bản mới `kind=SALES`, phiên bản cũ `superseded_at` |
| Input | Các tham số trên |
| Output | `200 {policyVersionId, version, values}` |
| Business Rules | BR-EVT-005, BR-EVT-011, BR-EVT-015, BR-EVT-051 |
| Main Flow | 1. SCR-EVT-007 → 2. Sửa tham số trong giới hạn (hiển thị min/max) → 3. Lưu → phiên bản mới |
| Alternative Flow | A1. Đang ON_SALE → tạm dừng bán (FEAT-EVT-010) rồi sửa, sau đó tiếp tục |
| Exception Flow | E1. Ngoài giới hạn → 422 `EVT_POLICY_OUT_OF_BOUNDS`; E2. Có suất ON_SALE → 409 `EVT_POLICY_FROZEN` |
| Validation | [validations.md §3](validations.md#3-chính-sách--đợt-mở-bán) |
| Permissions | PERM-EVT-022, PERM-EVT-023 |
| Màn hình | SCR-EVT-007 |
| API dự kiến | API-EVT-033, API-EVT-035 |
| Dependencies | MOD-04 BKG, MOD-05 WRM, MOD-06 SSA (đọc policy hiện hành) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-013, AC-EVT-014, AC-EVT-049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-009 — Thiết lập chính sách hoàn tiền

| Mục | Nội dung |
|---|---|
| Mô tả | Cấu hình policy hoàn tiền do khách yêu cầu: `type` (`NON_REFUNDABLE` \| `REFUNDABLE_UNTIL`), `refundableUntilHours` trước giờ diễn, `feePercent` (0–30), `refundReturnsInventory` (ghế trở lại bán hay không); đơn hàng lưu phiên bản policy tại thời điểm mua. Hạng vé có thể ghi đè thành `NON_REFUNDABLE` (FEAT-EVT-030, BR-EVT-050) |
| Mục đích | Minh bạch quyền lợi khách; PAY áp dụng đúng phiên bản khi xử lý yêu cầu hoàn |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sự kiện chưa COMPLETED/CANCELLED |
| Điều kiện sau | `event_policies` phiên bản mới `kind=REFUND`; đơn cũ không đổi (BR-EVT-005) |
| Input | Các tham số trên |
| Output | `200 {policyVersionId, version}` |
| Business Rules | BR-EVT-005, BR-EVT-012 |
| Main Flow | 1. SCR-EVT-007 tab "Hoàn tiền" → 2. Chọn loại, hạn, phí → 3. Xem trước văn bản hiển thị cho khách → 4. Lưu |
| Alternative Flow | A1. Nới lỏng chính sách khi đang bán → áp dụng cho đơn mới; Organizer có thể chọn "áp dụng cho cả đơn cũ" (chỉ khi **có lợi hơn** cho khách) |
| Exception Flow | E1. Thắt chặt chính sách có tùy chọn áp dụng đơn cũ → 422 `EVT_POLICY_OUT_OF_BOUNDS` |
| Validation | [validations.md §3](validations.md#3-chính-sách--đợt-mở-bán) |
| Permissions | PERM-EVT-022, PERM-EVT-023 |
| Màn hình | SCR-EVT-007, SCR-EVT-002 (hiển thị cho khách) |
| API dự kiến | API-EVT-034, API-EVT-035 |
| Dependencies | MOD-08 PAY (đọc policy theo `policyVersionId` của đơn) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-015 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-010 — Quản lý các đợt mở bán

| Mục | Nội dung |
|---|---|
| Mô tả | Tạo đợt mở bán cho từng suất: thời gian, hạng vé áp dụng, điều kiện tham gia, giới hạn vé/người trong đợt, bật waiting room; job tự mở/tạm dừng/đóng bán; Organizer điều khiển thủ công; Operator tạm dừng khẩn cấp. Loại đợt (`PUBLIC`, `PRESALE`, `MEMBER`, `INVITE_CODE`), quota theo đợt và chuyển vé còn lại: FEAT-EVT-031 (giá trị `eligibility` vòng 1 `ALL`/`PRESALE_CODE` **Deprecated (ADR-014) → BR-EVT-052**; `ACCESS_POLICY` giữ nguyên, MOD-16 Phase 4). **Mở rộng (đặc tả v2 §2.2 "Tạm dừng sự kiện"):** tạm dừng/tiếp tục bán **cấp sự kiện** — mọi suất `ON_SALE` → `SALES_PAUSED` (`pause_reason=EVENT_PAUSE`), sự kiện `ON_SALE → SALES_PAUSED` (API-EVT-076/077, BR-EVT-054); trạng thái bán của sự kiện tổng hợp từ suất diễn (BR-EVT-031) |
| Mục đích | Mở bán đúng giờ, có kiểm soát tải và công bằng |
| Actor | ROLE-03 Organizer; ROLE-07 Operator (tạm dừng khẩn cấp); hệ thống (scheduler) |
| Điều kiện trước | Sự kiện PUBLISHED để mở bán thật; cấu hình đợt được phép từ DRAFT |
| Điều kiện sau | `sales_phases` SCHEDULED/ACTIVE/ENDED; performance ON_SALE / SALES_PAUSED / SALES_CLOSED; event ON_SALE / SALES_PAUSED / SALES_CLOSED theo BR-EVT-031; outbox `catalog.performance.sales_opened` / `sales_paused` / `sales_closed`, `catalog.sales_phase.opened` / `catalog.sales_phase.closed` |
| Input | Phase: `name`, `startsAt`, `endsAt`, `tierIds[]`, `eligibility`, `presaleCodeHash?`, `perUserLimit`, `queueEnabled`, `accessPolicyId?`; Điều khiển: `action` (PAUSE/RESUME/CLOSE), `reason` |
| Output | Phase; trạng thái performance |
| Business Rules | BR-EVT-013, BR-EVT-014, BR-EVT-023, BR-EVT-031, BR-EVT-054 |
| Main Flow | 1. SCR-EVT-008 → thêm đợt → 2. BE kiểm tra không chồng lấn, kết thúc ≤ giờ diễn → 3. Tới `startsAt`, job: phase ACTIVE, performance SCHEDULED → ON_SALE (lần đầu: BKG pre-materialize `performance_seats`) → 4. Giữa 2 đợt: SALES_PAUSED (`BETWEEN_PHASES`) → 5. Hết đợt cuối hoặc tới `startAt` suất: SALES_CLOSED |
| Alternative Flow | A1. Organizer tạm dừng/tiếp tục thủ công (lý do). A2. Operator tạm dừng khẩn cấp (SCR-EVT-014), Organizer nhận thông báo; Organizer hoặc Operator tiếp tục. A3. Đóng bán sớm (sold out không đóng tự động — "sold out" là thuộc tính dẫn xuất) |
| Exception Flow | E1. Chồng lấn → 422 `EVT_PHASE_OVERLAP`; E2. Vượt giờ diễn → 422 `EVT_PHASE_OUT_OF_RANGE`; E3. Job chạy trễ → bù khi chạy lại, idempotent (EC-EVT-007); E4. Sửa đợt đang ACTIVE → chỉ được kéo dài `endsAt` |
| Validation | [validations.md §3](validations.md#3-chính-sách--đợt-mở-bán) |
| Permissions | PERM-EVT-018, PERM-EVT-019, PERM-EVT-024 |
| Màn hình | SCR-EVT-008, SCR-EVT-014 |
| API dự kiến | API-EVT-025, API-EVT-026, API-EVT-027, API-EVT-036, API-EVT-037, API-EVT-038, API-EVT-076, API-EVT-077 |
| Dependencies | MOD-14 OPS (scheduler), MOD-04 BKG, MOD-05 WRM, MOD-16 FAE (Phase 4) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-016, AC-EVT-017, AC-EVT-052, AC-EVT-058 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-011 — Duyệt sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Organizer nộp sự kiện (DRAFT → PENDING_REVIEW) sau khi qua checklist; Admin duyệt (→ APPROVED) hoặc từ chối có lý do (→ REJECTED). **Mở rộng (ADR-014, spec-v2-mapping §4):** khi nộp, EVT tạo approval request ở **engine phê duyệt MOD-01** (`subject_type=EVENT_REVIEW`, `subject_id=eventId`, kèm `reviewedVersion`, `organizationId` để áp SOD-03); Admin quyết định trong hộp duyệt của MOD-01 hoặc từ SCR-EVT-011; EVT phản ứng với `identity.approval.approved` / `identity.approval.rejected` (BR-EVT-035). API-EVT-006/007 vòng 1 **Deprecated (ADR-014) → engine phê duyệt MOD-01** |
| Mục đích | Chặn sự kiện lừa đảo/thiếu thông tin trước khi khách trả tiền |
| Actor | ROLE-03 Organizer (nộp), ROLE-09 Admin / ROLE-10 Super Admin (duyệt) |
| Điều kiện trước | Nộp: checklist BR-EVT-002 đạt; Duyệt: Admin không là thành viên tổ chức (SOD-03) |
| Điều kiện sau | Outbox `catalog.event.submitted` / `catalog.event.approved` / `catalog.event.rejected`; `event_reviews` ghi quyết định, version đã duyệt, `approval_request_id` |
| Input | Nộp: `note?`; Duyệt: `decision`, `reason` (bắt buộc khi từ chối), `reviewedVersion` |
| Output | `200 {status}` |
| Business Rules | BR-EVT-002, BR-EVT-003, BR-EVT-020, BR-EVT-035 |
| Main Flow | 1. Organizer bấm "Nộp duyệt" → 2. BE chạy checklist → 3. PENDING_REVIEW, sự kiện khóa sửa, tạo approval request (MOD-01) cùng transaction qua outbox → 4. Admin mở hộp duyệt MOD-01 → SCR-EVT-011 (nội dung + checklist) → 5. Duyệt trong engine → 6. EVT nhận `identity.approval.approved` → APPROVED |
| Alternative Flow | A1. Từ chối → REJECTED; Organizer sửa → DRAFT → nộp lại |
| Exception Flow | E1. Checklist thiếu → 422 `EVT_SUBMISSION_INCOMPLETE` với danh sách mục; E2. Admin là thành viên → 403 `EVT_CONFLICT_OF_INTEREST`; E3. Hai Admin quyết định cùng lúc → 1 thành công, 1 nhận 409 (EC-EVT-005) |
| Validation | `reason` 20..1000 ký tự khi từ chối |
| Permissions | PERM-EVT-005, PERM-EVT-006 |
| Màn hình | SCR-EVT-004, SCR-EVT-011 (SCR-EVT-010 Deprecated → hộp duyệt MOD-01) |
| API dự kiến | API-EVT-005, API-EVT-002 (ngữ cảnh duyệt); API-EVT-006, API-EVT-007 Deprecated (ADR-014) |
| Dependencies | MOD-01 ACC (engine phê duyệt chung, membership để kiểm tra SOD-03) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-018, AC-EVT-019, AC-EVT-061 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-012 — Công khai sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Organizer công khai sự kiện APPROVED → PUBLISHED: xuất hiện trên danh mục công khai; suất diễn tự ON_SALE khi đợt mở bán đầu tiên bắt đầu. Bao gồm API/màn hình danh mục công khai cho Guest/Customer. **Mở rộng (đặc tả v2 §2.1):** trang chi tiết hiển thị media, nghệ sĩ, nhà tài trợ, điều khoản, nhãn trạng thái bán theo 14 trạng thái; **chia sẻ sự kiện** bằng liên kết chuẩn `/events/:eventSlug` kèm thẻ Open Graph (BR-EVT-060). Trang chủ, tìm kiếm/lọc: FEAT-EVT-017, FEAT-EVT-018 |
| Mục đích | Tách thời điểm "được duyệt" và "công bố" (BTC chọn ngày công bố) |
| Actor | ROLE-03 Organizer; ROLE-01 Guest, ROLE-02 Customer (xem) |
| Điều kiện trước | Event APPROVED; tổ chức ACTIVE; mọi suất SCHEDULED có seat map PUBLISHED và mọi ghế bán được có hạng (BR-EVT-014) |
| Điều kiện sau | PUBLISHED, `published_at`; outbox `catalog.event.published`; cache danh mục bị làm mới |
| Input | `publishAt?` (hẹn giờ công khai) |
| Output | `200 {status:"PUBLISHED", publicUrl}` |
| Business Rules | BR-EVT-001, BR-EVT-014, BR-EVT-036, BR-EVT-060 |
| Main Flow | 1. SCR-EVT-004 → "Công khai" → 2. BE kiểm tra lại điều kiện → 3. PUBLISHED → 4. Guest thấy ở `/events` |
| Alternative Flow | A1. Hẹn giờ `publishAt` → job công khai đúng giờ |
| Exception Flow | E1. Chưa APPROVED → 409 `EVT_INVALID_STATE_TRANSITION`; E2. Tổ chức SUSPENDED → 403 `EVT_ORGANIZATION_NOT_ACTIVE` |
| Validation | `publishAt` ≥ now và < start của suất đầu tiên |
| Permissions | PERM-EVT-007, PERM-EVT-001 |
| Màn hình | SCR-EVT-001, SCR-EVT-002, SCR-EVT-004 |
| API dự kiến | API-EVT-008, API-EVT-014, API-EVT-015 |
| Dependencies | MOD-18 REC (Phase 3) / MOD-11 AIM (Phase 5): gợi ý; CDN/cache (MOD-14); MOD-14 Notification Center (thông báo người theo dõi BTC khi công khai) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-020, AC-EVT-021, AC-EVT-062 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-013 — Hoãn sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Hoãn toàn bộ sự kiện (`PUBLISHED`/`ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` → `POSTPONED`, domain-model §3.1) hoặc một suất (→ POSTPONED); tạm dừng bán; khi có lịch mới → dời lịch (cùng venue, cùng seat map version) → suất SCHEDULED, sự kiện PUBLISHED; khách được chọn **giữ vé** (mặc định) hoặc **hoàn tiền 100%** trong thời hạn |
| Mục đích | Xử lý thay đổi lịch mà không đổi ghế của khách (INV-011) và tôn trọng quyền chọn hoàn tiền |
| Actor | ROLE-03 Organizer; ROLE-02 Customer (lựa chọn hoàn tiền qua MOD-08 PAY, đổi suất qua MOD-12 RCV — FEAT-EVT-027) |
| Điều kiện trước | Event ∈ {PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED}; suất ∈ {SCHEDULED, ON_SALE, SALES_PAUSED, SALES_CLOSED} |
| Điều kiện sau | Outbox `catalog.event.postponed` (kèm `performanceIds`, `refundDeadline` khi có lịch mới) và `catalog.performance.postponed` cho từng suất; BKG giải phóng hold ACTIVE, chặn hold mới; WRM đóng phòng chờ; vé giữ nguyên; khách nhận thông báo qua MOD-14 (template `EVENT_POSTPONED`); luồng liên module: [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md) |
| Input | Hoãn: `reason`, `performanceIds?`; Dời lịch: `[{performanceId, startAt, endAt, doorsOpenAt}]` |
| Output | `200 {status, refundDeadline?}` |
| Business Rules | BR-EVT-016, BR-EVT-030 |
| Main Flow | 1. SCR-EVT-012 → "Hoãn" + lý do → 2. POSTPONED, sales paused → 3. Khách nhận thông báo, có thể yêu cầu hoàn 100% → 4. Organizer nhập lịch mới → 5. Dời lịch: `refundDeadline = min(rescheduledAt + 14 ngày, newStartAt − 48h)` → 6. Organizer mở lại bán |
| Alternative Flow | A1. Không có lịch mới → hủy (FEAT-EVT-014). A2. Đổi địa điểm → không hỗ trợ trong EVT; dùng MOD-12 RCV hoặc hủy |
| Exception Flow | E1. Dời lịch đổi venue/seat map → 422 `EVT_RESCHEDULE_VENUE_CHANGE`; E2. Lịch mới trùng lịch venue → 409 `EVT_VENUE_SCHEDULE_CONFLICT` |
| Validation | `reason` 20..1000; lịch mới như FEAT-EVT-005 |
| Permissions | PERM-EVT-008 `event.postpone.organization` |
| Màn hình | SCR-EVT-012 |
| API dự kiến | API-EVT-009, API-EVT-010, API-EVT-023 |
| Dependencies | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY (hoàn tiền lý do `EVENT_POSTPONED`), MOD-09 TKT, MOD-01 ACC (hạn Staff), MOD-12 RCV (đổi suất), MOD-14 (thông báo) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-022, AC-EVT-023 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-014 — Hủy sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Hủy toàn bộ sự kiện hoặc một suất. Không có đơn PAID → hủy ngay. Có đơn PAID → tạo yêu cầu hủy chờ Admin phê duyệt qua **engine phê duyệt MOD-01** (`subject_type=EVENT_CANCELLATION`; API-EVT-012 vòng 1 **Deprecated (ADR-014) → engine MOD-01**). Sau khi hủy, sự kiện có đơn PAID chuyển `CANCELLED → REFUND_PROCESSING` và về `ARCHIVED` khi mọi refund kết thúc (BR-EVT-034). Khi hủy: đóng bán, BKG giải phóng hold và hủy đơn chờ thanh toán, PAY tạo lô hoàn tiền 100% tự động, TKT thu hồi vé — tất cả qua `catalog.event.cancelled` / `catalog.performance.cancelled` |
| Mục đích | Hủy có kiểm soát, không thể đảo ngược, đảm bảo mọi khách được hoàn tiền |
| Actor | ROLE-03 Organizer (khởi tạo); ROLE-09 Admin / ROLE-10 Super Admin (phê duyệt; Admin cũng có thể khởi tạo khi sự kiện vi phạm chính sách) |
| Điều kiện trước | Event ∈ {DRAFT, PENDING_REVIEW, APPROVED, REJECTED, PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED, POSTPONED} (domain-model §3.1; không hủy được khi `IN_PROGRESS` — hủy từng suất còn lại hoặc qua MOD-12); không có yêu cầu hủy PENDING khác |
| Điều kiện sau | Event CANCELLED (→ REFUND_PROCESSING nếu có đơn PAID, outbox `catalog.event.refund_processing_started`); mọi suất chưa kết thúc CANCELLED; `event_cancellation_requests` APPROVED; khuyến mãi đang chạy → ENDED; outbox events; tiến độ hoàn tiền xem tại báo cáo; luồng liên module [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md) |
| Input | `reason` (20..1000), `confirmationText` = tiêu đề sự kiện, `performanceIds?`; header `Idempotency-Key` |
| Output | `200 {status:"CANCELLED"}` hoặc `202 {requestId, status:"PENDING_APPROVAL", paidOrderCount}` |
| Business Rules | BR-EVT-017, BR-EVT-018, BR-EVT-030, BR-EVT-034, BR-EVT-035 |
| Main Flow | 1. SCR-EVT-012 → "Hủy" → hiển thị số đơn PAID, tổng tiền dự kiến hoàn → 2. Gõ tên sự kiện + lý do → 3. BE đếm đơn PAID qua BKG → 4a. 0 đơn: CANCELLED ngay → 4b. > 0: yêu cầu PENDING_APPROVAL, bán bị tạm dừng ngay → 5. Admin (SCR-EVT-015) duyệt → CANCELLED, outbox |
| Alternative Flow | A1. Admin từ chối → yêu cầu REJECTED, Organizer có thể tiếp tục bán (tiếp tục thủ công). A2. Hủy một suất; nếu là suất cuối chưa kết thúc → sự kiện CANCELLED (BR-EVT-030) |
| Exception Flow | E1. `confirmationText` sai → 422 `EVT_CONFIRMATION_MISMATCH`; E2. Đã có yêu cầu PENDING → 409 `EVT_CANCELLATION_PENDING`; E3. Người duyệt là người yêu cầu hoặc thành viên tổ chức → 403 `EVT_SELF_APPROVAL_FORBIDDEN` / `EVT_CONFLICT_OF_INTEREST`; E4. Thanh toán thành công sau khi hủy → PAY tự hoàn (EC-EVT-003) |
| Validation | [validations.md §4](validations.md#4-vòng-đời-hoãn-hủy-kết-thúc) |
| Permissions | PERM-EVT-009, PERM-EVT-010 |
| Màn hình | SCR-EVT-012, SCR-EVT-015 |
| API dự kiến | API-EVT-011, API-EVT-024 (API-EVT-012 Deprecated → engine MOD-01) |
| Dependencies | MOD-04 BKG, MOD-05 WRM, MOD-08 PAY (lô hoàn tiền), MOD-09 TKT (thu hồi vé) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-024, AC-EVT-025, AC-EVT-026, AC-EVT-060 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-015 — Kết thúc và lưu trữ sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Job bắt đầu suất tại `startAt` (→ `IN_PROGRESS`, `catalog.performance.started`; sự kiện → `IN_PROGRESS` khi suất đầu tiên bắt đầu) và kết thúc suất sau `endAt + 6h` (`IN_PROGRESS → COMPLETED`, `catalog.performance.completed`); sự kiện `IN_PROGRESS → COMPLETED` khi mọi suất `COMPLETED`/`CANCELLED`; Organizer có thể kết thúc thủ công sau `endAt`. **Mở rộng (đặc tả v2 §2.2 "Lưu trữ"):** `COMPLETED → ARCHIVED` sau `event.archive_after_days` (30) hoặc Organizer lưu trữ thủ công; `CANCELLED → ARCHIVED` khi không có đơn đã thanh toán; `REFUND_PROCESSING → ARCHIVED` khi mọi refund kết thúc (BR-EVT-032, BR-EVT-033) |
| Mục đích | Chốt dữ liệu cho báo cáo, đối soát (MOD-08), hết hạn quyền Staff, khóa chỉnh sửa |
| Actor | Hệ thống (scheduler), ROLE-03 Organizer |
| Điều kiện trước | Bắt đầu: suất SALES_CLOSED (hoặc ON_SALE/SALES_PAUSED khi bật bán tại chỗ) và `now ≥ startAt`. Kết thúc: suất IN_PROGRESS và `now ≥ endAt` |
| Điều kiện sau | Outbox `catalog.performance.started`, `catalog.performance.completed`, `catalog.event.completed`, `catalog.event.archived`; sự kiện read-only; `ARCHIVED` ẩn khỏi khám phá công khai |
| Input | — (job) / `performanceId` (thủ công) |
| Output | `200 {status:"COMPLETED"}` |
| Business Rules | BR-EVT-019, BR-EVT-030, BR-EVT-031, BR-EVT-032, BR-EVT-033 |
| Main Flow | 1. Job mỗi phút quét suất tới `startAt` → IN_PROGRESS (đóng bán trước nếu không bán tại chỗ) → 2. Job mỗi 5 phút quét suất quá `endAt + 6h` → COMPLETED → 3. Kiểm tra sự kiện → COMPLETED → 4. Job hằng ngày lưu trữ sự kiện đủ điều kiện → ARCHIVED |
| Alternative Flow | A1. Organizer kết thúc sớm sau `endAt` (trước mốc +6h). A2. Organizer lưu trữ thủ công sự kiện COMPLETED/CANCELLED (API-EVT-090) |
| Exception Flow | E1. Suất POSTPONED quá `endAt` cũ → không tự kết thúc (EC-EVT-008); E2. Kết thúc thủ công trước `endAt` → 409; E3. Suất SCHEDULED tới `startAt` mà chưa từng mở bán → không tự chuyển, cảnh báo Organizer/Operator (EC-EVT-032); E4. Lưu trữ khi còn refund chưa kết thúc → 409 `EVT_INVALID_STATE_TRANSITION` |
| Validation | — |
| Permissions | PERM-EVT-011 |
| Màn hình | SCR-EVT-012 |
| API dự kiến | API-EVT-013, API-EVT-090 |
| Dependencies | MOD-14 OPS (scheduler); MOD-08 PAY, MOD-01 ACC, MOD-09 TKT tiêu thụ `catalog.event.completed` |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-027, AC-EVT-028, AC-EVT-058, AC-EVT-059 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-016 — Báo cáo sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Báo cáo tổng hợp theo sự kiện/suất/hạng: vé đã bán, đang giữ, còn lại, bị khóa; doanh thu gộp (VND); số hoàn tiền; tỷ lệ check-in; tỷ lệ lấp đầy; tiến độ lô hoàn tiền khi hủy. Xuất CSV. Không chứa PII |
| Mục đích | Organizer theo dõi bán vé; Accountant đối chiếu; Operator theo dõi suất đang mở bán |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-08 Analyst, ROLE-04 Venue Manager (lấp đầy), ROLE-07 Operator, ROLE-09 Admin |
| Điều kiện trước | Có quyền với tổ chức/nền tảng |
| Điều kiện sau | Không đổi dữ liệu; xuất CSV được audit |
| Input | `eventId`, `performanceId?`, `groupBy` (tier, performance, day) |
| Output | `{asOf, performances:[{id, sold, held, available, blocked, grossVnd, refundedVnd, checkedIn, occupancyRate}], refundProgress?}` |
| Business Rules | BR-EVT-022 |
| Main Flow | 1. SCR-EVT-013 → 2. Chọn suất/nhóm → 3. Đọc projection `performance_sales_stats` (cập nhật từ events BKG/PAY/TKT) → 4. Hiển thị `asOf` |
| Alternative Flow | A1. Xuất CSV (≤ 100.000 dòng, sinh bất đồng bộ, link tải 24h) |
| Exception Flow | E1. Projection trễ > 60s → hiển thị cảnh báo "Số liệu đang cập nhật" |
| Validation | `groupBy` enum |
| Permissions | PERM-EVT-025, PERM-EVT-026 |
| Màn hình | SCR-EVT-013, SCR-EVT-014 |
| API dự kiến | API-EVT-039, API-EVT-040 |
| Dependencies | Events từ MOD-04 BKG, MOD-08 PAY, MOD-09 TKT; khung báo cáo MOD-11 (xuất file); tổng kết sau sự kiện [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md) |
| Priority | Phase 1 (bán/giữ/còn/doanh thu, dashboard từng sự kiện); số liệu check-in có khi MOD-09 hoạt động (Phase 2); xuất CSV/Excel/PDF qua khung báo cáo MOD-11 (`report_exports`) |
| Acceptance Criteria | AC-EVT-029, AC-EVT-030 |
| Implementation Status | ⬜ Not Started (Planned) |

---

## FEAT-EVT-017 — Trang chủ và bộ sưu tập khám phá

| Mục | Nội dung |
|---|---|
| Mô tả | Trang chủ Customer Portal `/` gồm các bộ sưu tập: **Nổi bật** (Admin chọn, có thứ hạng và hạn hiển thị), **Đang mở bán** (sự kiện có suất `ON_SALE`), **Sắp mở bán** (đợt mở bán đầu tiên trong 7 ngày tới), **Sắp diễn ra** (suất bắt đầu trong 30 ngày tới), **Theo địa điểm** (nhóm theo tỉnh/thành, ưu tiên tỉnh khách chọn hoặc tỉnh trong hồ sơ MOD-01) |
| Mục đích | Điểm vào chính của khách; phân tán lưu lượng trước giờ mở bán thay vì dồn vào trang chi tiết |
| Actor | ROLE-01 Guest, ROLE-02 Customer (xem); ROLE-09 Admin, ROLE-10 Super Admin (chọn sự kiện nổi bật) |
| Điều kiện trước | Chỉ sự kiện ở trạng thái hiển thị công khai (BR-EVT-036) |
| Điều kiện sau | Không đổi dữ liệu khi xem; đặt nổi bật cập nhật `events.featured_rank`, `featured_until` + audit |
| Input | Xem: `province?`; Nổi bật: `rank` (1..12), `featuredUntil` |
| Output | `{sections:[{key, title, items:[EventCard]}], asOf}` |
| Business Rules | BR-EVT-036 |
| Main Flow | 1. Khách mở `/` → 2. FE gọi API-EVT-042 → 3. BE đọc read model danh mục (cache 30s) → 4. Hiển thị 5 bộ sưu tập, mỗi bộ ≤ 12 thẻ → 5. Bấm thẻ → SCR-EVT-002 |
| Alternative Flow | A1. Bộ sưu tập rỗng → ẩn khỏi trang. A2. Admin đặt/bỏ nổi bật từ SCR-EVT-019 (API-EVT-043); hết `featuredUntil` → tự rời bộ sưu tập |
| Exception Flow | E1. Đặt nổi bật sự kiện không ở trạng thái công khai → 409 `EVT_FEATURE_NOT_ALLOWED`; E2. Quá 12 sự kiện nổi bật đang hiệu lực → 422 `EVT_FEATURED_LIMIT_EXCEEDED` |
| Validation | [validations.md §5](validations.md#5-khám-phá-tìm-kiếm-và-tương-tác) |
| Permissions | PERM-EVT-001, PERM-EVT-027 |
| Màn hình | SCR-EVT-016, SCR-EVT-019 |
| API dự kiến | API-EVT-042, API-EVT-043 |
| Dependencies | MOD-14 OPS (CDN/cache); MOD-01 ACC (tỉnh trong hồ sơ, tùy chọn) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-031, AC-EVT-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-018 — Tìm kiếm, lọc và sắp xếp sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Mở rộng API-EVT-014: tìm theo từ khóa (tiêu đề, nghệ sĩ, địa điểm — full-text không dấu), lọc theo khoảng ngày, khoảng giá (theo giá thấp nhất của sự kiện), danh mục (FEAT-EVT-022), tỉnh/thành và địa điểm, trạng thái bán (đang mở bán, sắp mở bán); sắp xếp `relevance`, `startAt`, `priceAsc`, `priceDesc`, `newest` |
| Mục đích | Khách tìm đúng sự kiện nhanh; hỗ trợ "sự kiện theo địa điểm" |
| Actor | ROLE-01 Guest, ROLE-02 Customer |
| Điều kiện trước | — |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `q?`, `from?`, `to?`, `priceMin?`, `priceMax?`, `categoryIds[]?`, `province?`, `venueId?`, `salesState?`, `sort`, `cursor`, `limit ≤ 50` |
| Output | `{items:[EventCard], nextCursor}` |
| Business Rules | BR-EVT-036, BR-EVT-037 |
| Main Flow | 1. Khách nhập từ khóa/chọn bộ lọc trên SCR-EVT-001 → 2. FE đồng bộ bộ lọc lên query string → 3. BE truy vấn read model có index GIN (`unaccent`) → 4. Trả trang kết quả theo cursor |
| Alternative Flow | A1. Không có kết quả → gợi ý bỏ bớt bộ lọc. A2. `sort=relevance` khi không có `q` → dùng `startAt` |
| Exception Flow | E1. `q` < 2 ký tự hoặc khoảng giá/ngày đảo ngược → 422 `EVT_VALIDATION_FAILED` |
| Validation | [validations.md §5](validations.md#5-khám-phá-tìm-kiếm-và-tương-tác) |
| Permissions | PERM-EVT-001 |
| Màn hình | SCR-EVT-001 |
| API dự kiến | API-EVT-014 (mở rộng tham số), API-EVT-056 |
| Dependencies | PostgreSQL full-text (`unaccent`, GIN); gợi ý cá nhân hóa thuộc MOD-18/MOD-11 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-019 — Yêu thích sự kiện và theo dõi ban tổ chức

| Mục | Nội dung |
|---|---|
| Mô tả | Customer đánh dấu yêu thích sự kiện (`event_favorites`) và theo dõi ban tổ chức (`event_follows`, khóa `(user_id, organization_id)`); xem danh sách tại `/me/events`. Khi BTC được theo dõi công khai sự kiện mới, Notification Center MOD-14 gửi thông báo (template `ORGANIZER_NEW_EVENT`) theo tùy chọn nhận thông báo của MOD-01 |
| Mục đích | Giữ chân khách, tạo tệp người quan tâm trước giờ mở bán |
| Actor | ROLE-02 Customer |
| Điều kiện trước | Đã đăng nhập; sự kiện ở trạng thái công khai; tổ chức `ACTIVE` |
| Điều kiện sau | Bản ghi yêu thích/theo dõi (idempotent) |
| Input | `eventId` / `organizationId` |
| Output | `204`; danh sách `{items, nextCursor}` |
| Business Rules | BR-EVT-038 |
| Main Flow | 1. Bấm biểu tượng tim trên SCR-EVT-002 hoặc "Theo dõi" ở khối ban tổ chức → 2. PUT API-EVT-044/047 → 3. Cập nhật biểu tượng |
| Alternative Flow | A1. Bỏ yêu thích/bỏ theo dõi (API-EVT-045/048). A2. Guest bấm → chuyển đăng nhập rồi quay lại |
| Exception Flow | E1. Vượt 1.000 yêu thích hoặc 500 theo dõi → 422 `EVT_FAVORITE_LIMIT_EXCEEDED`; E2. Sự kiện/tổ chức không công khai → 404 `EVT_NOT_FOUND` |
| Validation | [validations.md §5](validations.md#5-khám-phá-tìm-kiếm-và-tương-tác) |
| Permissions | PERM-EVT-028, PERM-EVT-029 |
| Màn hình | SCR-EVT-002, SCR-EVT-017 |
| API dự kiến | API-EVT-044, API-EVT-045, API-EVT-046, API-EVT-047, API-EVT-048, API-EVT-049 |
| Dependencies | MOD-01 ACC (người dùng, `notification_preferences`), MOD-14 OPS (Notification Center) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-020 — Đăng ký nhận thông báo mở bán

| Mục | Nội dung |
|---|---|
| Mô tả | Customer đăng ký nhận thông báo khi sự kiện/suất mở bán (`sale_subscriptions`). EVT phát `catalog.sales_phase.opened` và cung cấp danh sách người đăng ký qua `AudienceQuery`; MOD-14 gửi thông báo (template `SALE_OPENING`) và nhắc trước `sale_subscription.reminder_minutes` (30) phút (template `SALE_REMINDER`, kích hoạt bởi job EVT). Đăng ký chuyển `NOTIFIED` sau lần mở bán đầu tiên của phạm vi đã đăng ký |
| Mục đích | Khách không bỏ lỡ giờ mở bán; số lượng đăng ký (tổng hợp, không PII) giúp ước lượng tải cho MOD-05/MOD-13 |
| Actor | ROLE-02 Customer; hệ thống (scheduler EVT, MOD-14) |
| Điều kiện trước | Đã đăng nhập; sự kiện công khai, còn ít nhất một đợt mở bán tương lai |
| Điều kiện sau | `sale_subscriptions` `ACTIVE` → `NOTIFIED` / `CANCELLED` |
| Input | `eventId`, `performanceId?`, `channels[]?` (mặc định theo tùy chọn MOD-01) |
| Output | `201 {subscriptionId, status}` |
| Business Rules | BR-EVT-039 |
| Main Flow | 1. SCR-EVT-002 "Nhắc tôi khi mở bán" → 2. API-EVT-050 → 3. Tới `startsAt − 30 phút` job phát yêu cầu nhắc → MOD-14 gửi → 4. Đợt mở → `catalog.sales_phase.opened` → MOD-14 gửi thông báo cho danh sách người đăng ký → 5. EVT đánh dấu `NOTIFIED` (MOD-14 chịu trách nhiệm gửi lại khi lỗi) |
| Alternative Flow | A1. Hủy đăng ký (API-EVT-051). A2. Sự kiện bị hoãn/hủy → đăng ký `CANCELLED`, khách nhận thông báo thay đổi |
| Exception Flow | E1. Đăng ký trùng → trả bản ghi cũ (idempotent); E2. Không còn đợt tương lai → 409 `EVT_SUBSCRIPTION_NOT_ALLOWED`; E3. MOD-14 lỗi khi gửi → gửi lại, không gửi trùng (EC-EVT-019) |
| Validation | [validations.md §5](validations.md#5-khám-phá-tìm-kiếm-và-tương-tác) |
| Permissions | PERM-EVT-030 |
| Màn hình | SCR-EVT-002, SCR-EVT-017 |
| API dự kiến | API-EVT-050, API-EVT-051, API-EVT-052 |
| Dependencies | MOD-14 OPS (Notification Center, gửi lại khi lỗi), MOD-01 ACC (`notification_preferences`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-021 — Media và nội dung mô tả sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Quản lý `event_media`: banner (1 chính + tối đa 4 phụ), poster (≤ 3), video (≤ 3, tệp trên storage hệ thống hoặc liên kết YouTube/Vimeo), thư viện ảnh (≤ 20); nội dung mô tả nhiều phần (`events.content_sections`: giới thiệu, lịch trình, lưu ý, FAQ) dạng Markdown giới hạn. Banner chính thay `coverImageUrl` của vòng 1 (cột `cover_image_url` **Deprecated (ADR-014) → `event_media` BANNER chính**) |
| Mục đích | Trang sự kiện đủ thông tin để khách quyết định mua, giảm yêu cầu hỗ trợ |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Sửa nội dung theo ma trận BR-EVT-004 (khóa ở `PENDING_REVIEW`, `COMPLETED`, `ARCHIVED`, `CANCELLED`, `REFUND_PROCESSING`) |
| Điều kiện sau | `event_media` cập nhật; `events.content_sections`; cache trang công khai được làm mới; audit |
| Input | Media: `type` (BANNER, POSTER, VIDEO, GALLERY), `url` (đã tải lên storage qua MOD-14 hoặc URL video được phép), `altText`, `sortOrder`, `isPrimary`; Nội dung: `contentSections[{key, title, bodyMarkdown}]` qua API-EVT-003 |
| Output | Media `{id, type, url}` |
| Business Rules | BR-EVT-004, BR-EVT-040 |
| Main Flow | 1. SCR-EVT-018 tab "Media" → 2. Tải ảnh/video lên storage (URL ký hạn của MOD-14) → 3. API-EVT-053 đăng ký media → 4. Kéo thả sắp xếp (API-EVT-054) → 5. Tab "Nội dung" sửa các phần mô tả → lưu API-EVT-003 |
| Alternative Flow | A1. Đổi banner chính → banner cũ thành phụ. A2. Xóa media (API-EVT-055); không xóa banner chính khi sự kiện đã nộp duyệt trừ khi chọn banner chính khác |
| Exception Flow | E1. Vượt số lượng theo loại → 422 `EVT_MEDIA_LIMIT_EXCEEDED`; E2. URL ngoài storage hệ thống/nhà cung cấp video cho phép → 422 `EVT_MEDIA_INVALID_SOURCE`; E3. Markdown chứa script/iframe → bị loại khi sanitize, trả `warnings` |
| Validation | [validations.md §6](validations.md#6-nội-dung-sự-kiện) |
| Permissions | PERM-EVT-031 |
| Màn hình | SCR-EVT-018 |
| API dự kiến | API-EVT-003, API-EVT-053, API-EVT-054, API-EVT-055 |
| Dependencies | MOD-14 OPS (object storage, URL ký hạn, CDN) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-022 — Quản lý danh mục sự kiện

| Mục | Nội dung |
|---|---|
| Mô tả | Admin quản lý danh mục sự kiện (`event_categories`: mã, tên, danh mục cha một cấp, thứ tự, trạng thái `ACTIVE`/`INACTIVE`) thay cho enum cố định `category` của vòng 1 (**Deprecated (ADR-014) → `primary_category_id`**); mỗi sự kiện có 1 danh mục chính + tối đa 3 danh mục phụ. Dữ liệu khởi tạo theo lĩnh vực áp dụng của đặc tả v2 (spec-v2-mapping §9): Concert & lễ hội âm nhạc, Thể thao, Phim, Sân khấu, Hội nghị & hội thảo, Triển lãm, Biểu diễn nghệ thuật, Sự kiện doanh nghiệp, Khu vui chơi |
| Mục đích | Bộ lọc khám phá nhất quán; Admin điều chỉnh không cần triển khai lại |
| Actor | ROLE-09 Admin, ROLE-10 Super Admin; Organizer chọn danh mục cho sự kiện |
| Điều kiện trước | — |
| Điều kiện sau | `event_categories` cập nhật; audit |
| Input | `code`, `name`, `parentId?`, `sortOrder`, `status` |
| Output | Danh mục |
| Business Rules | BR-EVT-041 |
| Main Flow | 1. Admin mở SCR-EVT-019 → 2. Thêm/sửa danh mục → 3. Lưu → 4. Danh mục `ACTIVE` xuất hiện trong bộ lọc (API-EVT-056) và form sự kiện |
| Alternative Flow | A1. Ngừng dùng danh mục (`INACTIVE`) → không chọn được cho sự kiện mới, sự kiện cũ giữ nguyên (EC-EVT-033) |
| Exception Flow | E1. Trùng `code` → 409 `EVT_CATEGORY_CODE_TAKEN`; E2. Cây quá 2 cấp → 422 `EVT_VALIDATION_FAILED`; E3. Sự kiện chọn danh mục `INACTIVE` → 422 `EVT_CATEGORY_INACTIVE` |
| Validation | [validations.md §6](validations.md#6-nội-dung-sự-kiện) |
| Permissions | PERM-EVT-032 (quản lý), PERM-EVT-001 (đọc) |
| Màn hình | SCR-EVT-019, SCR-EVT-004 (chọn danh mục) |
| API dự kiến | API-EVT-056, API-EVT-057, API-EVT-058 |
| Dependencies | — |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-023 — Nghệ sĩ, diễn giả và nhà tài trợ

| Mục | Nội dung |
|---|---|
| Mô tả | Danh sách nghệ sĩ/diễn giả/khách mời (`event_artists`: tên, vai trò `ARTIST`/`SPEAKER`/`GUEST`/`HOST`, tiểu sử ngắn, ảnh, suất tham gia) và nhà tài trợ (`event_sponsors`: tên, cấp `TITLE`/`GOLD`/`SILVER`/`PARTNER`, logo, website); hiển thị trên trang chi tiết, dùng làm từ khóa tìm kiếm (FEAT-EVT-018) |
| Mục đích | Thông tin quyết định mua vé; quyền lợi hiển thị cho nhà tài trợ |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Như FEAT-EVT-021 |
| Điều kiện sau | Danh sách thay thế toàn bộ (PUT), audit |
| Input | `artists[{name, role, bio?, imageUrl?, performanceIds[]?, sortOrder}]`; `sponsors[{name, level, logoUrl, websiteUrl?, sortOrder}]` |
| Output | Danh sách đã lưu |
| Business Rules | BR-EVT-004, BR-EVT-042 |
| Main Flow | 1. SCR-EVT-018 tab "Nghệ sĩ & tài trợ" → 2. Thêm/sắp xếp → 3. API-EVT-059 / API-EVT-060 |
| Alternative Flow | A1. Bỏ nghệ sĩ có `role=ARTIST` sau khi đã có vé `SOLD` → lưu được, khách đã mua nhận thông báo thay đổi (template `EVENT_CONTENT_CHANGED`, MOD-14) và Organizer được nhắc cân nhắc hoãn/hoàn tiền |
| Exception Flow | E1. Vượt 50 nghệ sĩ/30 nhà tài trợ → 422 `EVT_LIMIT_EXCEEDED`; E2. `performanceIds` không thuộc sự kiện → 422 `EVT_VALIDATION_FAILED` |
| Validation | [validations.md §6](validations.md#6-nội-dung-sự-kiện) |
| Permissions | PERM-EVT-031 |
| Màn hình | SCR-EVT-018, SCR-EVT-002 |
| API dự kiến | API-EVT-059, API-EVT-060 |
| Dependencies | MOD-14 OPS (storage ảnh, thông báo) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-024 — Điều khoản tham gia và giới hạn độ tuổi

| Mục | Nội dung |
|---|---|
| Mô tả | Điều khoản tham gia là chính sách có phiên bản (`event_policies.kind=TERMS`): nội dung điều khoản, vật dụng cấm, quy định quay phim, độ tuổi tối thiểu `minAge` (thay `events.age_restriction` vòng 1 — **Deprecated (ADR-014) → TERMS.minAge**) và cách xác minh (`NONE`, `SELF_DECLARE` khi đặt vé, `ID_AT_GATE` — Staff kiểm tra giấy tờ khi check-in). Khách chấp nhận phiên bản điều khoản hiện hành khi tạo đơn; BKG lưu `terms_policy_version_id` lên đơn |
| Mục đích | Ràng buộc rõ ràng, có căn cứ khi khiếu nại (Customer Support MOD-09) |
| Actor | ROLE-03 Organizer; ROLE-02 Customer (chấp nhận); ROLE-05 Staff (kiểm tra độ tuổi tại cổng, MOD-09) |
| Điều kiện trước | Sự kiện chưa `COMPLETED`/`ARCHIVED`/`CANCELLED`/`REFUND_PROCESSING` |
| Điều kiện sau | Phiên bản TERMS mới; đơn cũ giữ phiên bản lúc mua (BR-EVT-005) |
| Input | `termsMarkdown`, `prohibitedItems[]`, `recordingAllowed`, `minAge` (0..21), `ageVerification` |
| Output | `200 {policyVersionId, version}` |
| Business Rules | BR-EVT-005, BR-EVT-043 |
| Main Flow | 1. SCR-EVT-007 tab "Điều khoản" → 2. Soạn, xem trước → 3. API-EVT-061 → phiên bản mới → 4. Trang chi tiết và checkout hiển thị phiên bản hiện hành |
| Alternative Flow | A1. Đổi điều khoản khi khách đang thanh toán → BKG yêu cầu chấp nhận lại (EC-EVT-030) |
| Exception Flow | E1. Tăng `minAge` sau khi đã có vé `SOLD` → 409 `EVT_EDIT_RESTRICTED` (chỉ được giảm hoặc giữ); E2. Thiếu điều khoản khi nộp duyệt → mục checklist BR-EVT-002 không đạt |
| Validation | [validations.md §6](validations.md#6-nội-dung-sự-kiện) |
| Permissions | PERM-EVT-022 (sửa), PERM-EVT-023 (xem nội bộ), PERM-EVT-001 (bản công khai) |
| Màn hình | SCR-EVT-007, SCR-EVT-002 |
| API dự kiến | API-EVT-061, API-EVT-035 |
| Dependencies | MOD-04 BKG (`terms_policy_version_id` trên đơn), MOD-09 TKT (kiểm tra độ tuổi khi check-in) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-025 — Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm

| Mục | Nội dung |
|---|---|
| Mô tả | Cấu hình cơ sở vật chất cấp địa điểm: **khu vực** (`venue_zones`: khán đài, sân, khu đứng, VIP lounge, sân khấu; sức chứa từng khu; số chỗ xe lăn `accessible_capacity`), **cổng vào** (`venue_gates`: mã, loại `ENTRY`/`EXIT`/`BOTH`/`VIP`/`STAFF`, khu được phục vụ, cổng tiếp cận), **tiện ích** (`venue_amenities`: bãi xe, nhà vệ sinh, y tế, thang máy, dốc xe lăn, quầy đồ ăn…). MAP gắn section vào khu (`venue_zone_id`); cờ ghế tiếp cận từng ghế thuộc MOD-03 (FEAT-MAP-011); lối đi thuộc MOD-03 (`map_elements`). TKT sinh cổng vận hành theo suất từ `venue_gates` |
| Mục đích | Một nguồn dữ liệu cơ sở vật chất cho sơ đồ, check-in, chỉ dẫn khách và khách cần hỗ trợ tiếp cận |
| Actor | ROLE-04 Venue Manager, ROLE-03 Organizer (venue riêng của BTC) |
| Điều kiện trước | Venue `ACTIVE`, thuộc scope |
| Điều kiện sau | Danh sách thay thế toàn bộ trong 1 transaction; audit |
| Input | `zones[{code, name, zoneType, capacity, accessibleCapacity}]`; `gates[{code, name, gateType, zoneCodes[], isAccessible, status}]`; `amenities[{type, name, zoneCode?, isAccessible, description?}]` |
| Output | Danh sách đã lưu + `warnings` (tổng sức chứa khu ≠ `referenceCapacity`; số ghế tiếp cận trên sơ đồ < `accessibleCapacity`) |
| Business Rules | BR-EVT-024, BR-EVT-044 |
| Main Flow | 1. SCR-EVT-020 → 2. Thêm khu → 3. Thêm cổng, chọn khu phục vụ → 4. Thêm tiện ích → 5. API-EVT-062/063/064 → 6. Mở Seat Map Studio gắn section với khu |
| Alternative Flow | A1. Ngừng dùng cổng (`INACTIVE`) khi sửa chữa → MOD-09 không phân công Staff vào cổng đó cho suất mới |
| Exception Flow | E1. Xóa khu đang được section của seat map version PUBLISHED tham chiếu → 409 `EVT_ZONE_IN_USE` (EC-EVT-028); E2. Cổng tham chiếu khu không tồn tại → 422; E3. Trùng mã → 422 `EVT_VALIDATION_FAILED` |
| Validation | [validations.md §7](validations.md#7-cơ-sở-vật-chất-và-lịch-địa-điểm) |
| Permissions | PERM-EVT-014, PERM-EVT-015 |
| Màn hình | SCR-EVT-020 |
| API dự kiến | API-EVT-062, API-EVT-063, API-EVT-064 |
| Dependencies | MOD-03 MAP (`venue_zone_id` trên section, FEAT-MAP-011 ghế tiếp cận), MOD-09 TKT (cổng vận hành); luồng [WF04 (WF-GEN-004)](../../07-workflows/wf04-venue-seat-map-design.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-026 — Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì

| Mục | Nội dung |
|---|---|
| Mô tả | Lịch địa điểm = suất diễn (từ `performances`) ∪ mục lịch không phải suất diễn (`venue_schedules`: `SETUP` dựng/tháo dỡ, `MAINTENANCE` bảo trì toàn địa điểm hoặc theo khu, `EXTERNAL_BOOKING` thuê ngoài hệ thống, `HOLD` giữ lịch tạm). Kiểm tra trùng lịch (BR-EVT-007, mở rộng bởi BR-EVT-045) dùng chung cho tạo/dời suất và tạo mục lịch; API tra lịch trống cho Organizer trước khi tạo suất |
| Mục đích | Không xếp suất vào thời gian bảo trì/đã cho thuê; Venue Manager có một lịch duy nhất |
| Actor | ROLE-04 Venue Manager (quản lý lịch, bảo trì); ROLE-03 Organizer (xem lịch trống; quản lý lịch venue riêng của BTC) |
| Điều kiện trước | Venue `ACTIVE` |
| Điều kiện sau | `venue_schedules` `ACTIVE`/`CANCELLED`; audit |
| Input | `entryType`, `startsAt`, `endsAt`, `zoneIds[]?` (rỗng = toàn địa điểm), `note`; tra cứu: `from`, `to` |
| Output | Lịch `{items:[{type, startsAt, endsAt, zoneIds, performanceId?, eventTitle?}]}`; kiểm tra: `{available, conflicts[]}` |
| Business Rules | BR-EVT-007, BR-EVT-045 |
| Main Flow | 1. SCR-EVT-021 hiển thị lịch tháng → 2. Venue Manager thêm bảo trì → 3. BE khóa advisory theo venue, kiểm tra giao với suất chưa kết thúc và mục lịch khác → 4. Lưu (API-EVT-066) |
| Alternative Flow | A1. Bảo trì **theo khu** trùng suất đã có → chỉ tạo được khi gửi `acknowledgeAffectedPerformances=true`; ghế khu đó chuyển `MAINTENANCE` (BKG) — ghế đã bán đi qua MOD-12 ([WF21](../../07-workflows/wf21-seat-map-change-after-sale.md)) (EC-EVT-020). A2. Hủy mục lịch (API-EVT-067) |
| Exception Flow | E1. Bảo trì toàn địa điểm giao suất chưa kết thúc → 409 `EVT_VENUE_MAINTENANCE_CONFLICT`; E2. Tạo suất giao mục lịch → 409 `EVT_VENUE_SCHEDULE_CONFLICT` kèm loại mục xung đột |
| Validation | [validations.md §7](validations.md#7-cơ-sở-vật-chất-và-lịch-địa-điểm) |
| Permissions | PERM-EVT-033, PERM-EVT-015 |
| Màn hình | SCR-EVT-021, SCR-EVT-005 (timeline venue) |
| API dự kiến | API-EVT-065, API-EVT-066, API-EVT-067, API-EVT-068 |
| Dependencies | MOD-04 BKG (`MAINTENANCE` cho ghế khu bảo trì), MOD-12 RCV (ghế đã bán trong khu bảo trì). Khác `maintenance_windows` của MOD-14 (bảo trì hệ thống phần mềm) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-041, AC-EVT-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-027 — Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất

| Mục | Nội dung |
|---|---|
| Mô tả | Khi suất bị hoãn, dời lịch hoặc hủy, Organizer xem **tác động** (số đơn `PAID`, số vé, hold đang hoạt động, người trong phòng chờ, người đăng ký mở bán — chỉ số tổng hợp) và cấu hình **phương án cho khách** (`performances.change_options`): giữ vé (mặc định khi dời lịch), hoàn 100% (luôn có, BR-EVT-012), đổi sang suất khác của cùng sự kiện (thực thi bởi MOD-12 RCV), hạn phản hồi. EVT đưa phương án vào payload `catalog.performance.postponed` / `catalog.performance.cancelled`; MOD-14 gửi thông báo cho **chủ vé hiện tại** (MOD-09 cung cấp); bảng theo dõi phản hồi (đã giữ, đã yêu cầu hoàn, đã hoàn, đã đổi suất) từ projection |
| Mục đích | Đặc tả v2 §2.4 "Xử lý khách hàng bị ảnh hưởng" — không bỏ sót khách, có số liệu để xử lý tiếp |
| Actor | ROLE-03 Organizer; ROLE-02 Customer (chọn phương án tại MOD-08/MOD-12) |
| Điều kiện trước | Suất `POSTPONED`, vừa dời lịch, hoặc `CANCELLED` |
| Điều kiện sau | `change_options` lưu; thông báo được gửi; projection phản hồi cập nhật |
| Input | `{allowExchange, exchangePerformanceIds[], responseDeadline}` |
| Output | Impact `{paidOrders, tickets, activeHolds, queueEntries, saleSubscriptions, responses:{kept, refundRequested, refunded, exchanged, noResponse}, asOf}` |
| Business Rules | BR-EVT-012, BR-EVT-016, BR-EVT-047 |
| Main Flow | 1. Sau khi hoãn/hủy suất, SCR-EVT-022 mở → 2. Xem tác động (API-EVT-070) → 3. Chọn cho phép đổi suất, suất đích, hạn phản hồi → 4. API-EVT-071 → 5. Phát event, MOD-14 gửi thông báo → 6. Theo dõi phản hồi tới hạn |
| Alternative Flow | A1. Hủy suất: hoàn 100% tự động (không cần khách phản hồi) + đổi suất nếu bật. A2. Hết hạn phản hồi: khách không phản hồi = giữ vé (dời lịch) |
| Exception Flow | E1. Suất đích khác sự kiện hoặc không ở `SCHEDULED`/`ON_SALE` → 422 `EVT_CHANGE_OPTION_INVALID`; E2. `responseDeadline` sau `refundDeadline` (BR-EVT-016) → 422 `EVT_CHANGE_OPTION_INVALID` |
| Validation | [validations.md §4](validations.md#4-vòng-đời-hoãn-hủy-kết-thúc) |
| Permissions | PERM-EVT-008 (cấu hình phương án), PERM-EVT-025 (xem tác động) |
| Màn hình | SCR-EVT-022, SCR-EVT-012 |
| API dự kiến | API-EVT-070, API-EVT-071 |
| Dependencies | MOD-04 BKG, MOD-05 WRM (số liệu), MOD-08 PAY (hoàn tiền), MOD-09 TKT (chủ vé hiện tại), MOD-12 RCV (đổi suất, Phase 4), MOD-14 (thông báo); luồng [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md) |
| Priority | Phase 1 (hoàn tiền thực thi từ Phase 2, đổi suất từ Phase 4) |
| Acceptance Criteria | AC-EVT-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-028 — Loại vé: miễn phí, nhóm, thành viên, Early Bird

| Mục | Nội dung |
|---|---|
| Mô tả | Hạng vé có `kind`: `STANDARD` (mặc định), `FREE` (giá 0, bắt buộc đăng nhập, không qua thanh toán — BKG xác nhận đơn 0 đồng `HELD → SOLD`), `GROUP` (bán theo gói đúng `groupSize` vé, 2..6, ưu tiên ghế liền nhau qua MOD-06), `MEMBER` (chỉ user có `membership_tier` thuộc danh sách — MOD-01), `EARLY_BIRD` (mở bán tới `availableUntil` hoặc hết `quantityLimit`, điều kiện nào đến trước; ghế `AVAILABLE` còn lại chuyển sang `fallbackTierId`), `INVITATION` (không bán công khai — FEAT-EVT-029). Giá của các loại này là **giá niêm yết của hạng**; định giá động (giá Early Bird/nhóm/thành viên theo quy tắc) thuộc MOD-07 Phase 4 |
| Mục đích | Đáp ứng các loại vé của đặc tả v2 §2.5 trên cùng mô hình hạng vé, không tạo mô hình song song |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Như FEAT-EVT-006 |
| Điều kiện sau | `ticket_tiers.kind` + tham số; BKG/SSA đọc qua `CatalogQueryService` |
| Input | `kind`, `groupSize?`, `eligibleMembershipTiers[]?`, `availableFrom?`, `availableUntil?`, `quantityLimit?`, `fallbackTierId?`, `maxPerUser?` (FREE) |
| Output | Hạng vé |
| Business Rules | BR-EVT-048 |
| Main Flow | 1. SCR-EVT-006 → tạo hạng → chọn loại → 2. Form hiển thị tham số theo loại → 3. API-EVT-028 → 4. Trang chi tiết hiển thị nhãn ("Early Bird còn 120 vé / đến 20:00 10/01") |
| Alternative Flow | A1. Early Bird hết hạn/hết số lượng → job yêu cầu BKG đổi hạng của ghế `AVAILABLE` sang `fallbackTierId`; ghế đang `HELD`/`PAYMENT_PENDING` giữ hạng và giá đã khóa (EC-EVT-021) |
| Exception Flow | E1. Tham số không khớp loại (`GROUP` thiếu `groupSize`, `FREE` có giá > 0, `EARLY_BIRD` thiếu cả `availableUntil` và `quantityLimit` hoặc thiếu `fallbackTierId`) → 422 `EVT_TIER_KIND_INVALID`; E2. `groupSize > order.max_tickets` → 422 `EVT_TIER_KIND_INVALID` |
| Validation | [validations.md §8](validations.md#8-loại-vé-quyền-vé-và-đợt-mở-bán-mở-rộng) |
| Permissions | PERM-EVT-020 |
| Màn hình | SCR-EVT-006, SCR-EVT-002 |
| API dự kiến | API-EVT-028, API-EVT-029 (mở rộng body) |
| Dependencies | MOD-01 ACC (`membership_tier`), MOD-04 BKG (đơn 0 đồng, đổi hạng ghế), MOD-06 SSA (ghế liền nhau cho vé nhóm, Phase 3), MOD-07 PRC (giá động, Phase 4) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-045, AC-EVT-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-029 — Vé mời

| Mục | Nội dung |
|---|---|
| Mô tả | Organizer dành **kho vé mời** theo suất (`tier_quotas.invitation_quota`; ghế có số chuyển `AVAILABLE → RESERVED` qua BKG, all-or-nothing), rồi phát hành vé mời cho người nhận cụ thể (`event_invitations`): BKG tạo đơn 0 đồng kênh `INVITATION` từ ghế `RESERVED` (`RESERVED → SOLD`), TKT phát hành vé cho người nhận (tài khoản theo email; chưa có tài khoản → liên kết nhận vé). Thu hồi vé mời → TKT thu hồi vé; ghế trở về kho mời (`RESERVED`) nếu chọn `returnToPool` |
| Mục đích | Vé nhà tài trợ, khách mời, nội bộ doanh nghiệp không bán công khai (spec-v2-mapping §3.1, trạng thái `RESERVED`) |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Suất chưa `IN_PROGRESS`/kết thúc; kho mời còn chỗ |
| Điều kiện sau | `event_invitations` `PENDING_ISSUE → ISSUED`; vé mời không chuyển nhượng mặc định (BR-EVT-050) |
| Input | Kho mời: `{ticketTierId, seatIds[]?, gaQuantity?}`; Phát hành: header `Idempotency-Key`, `recipients[{fullName, email}]`, `ticketTierId`, `seatSelection: AUTO\|MANUAL`, `seatIds[]?`, `message?` |
| Output | `202 {batchId, invitations:[{id, status}]}` |
| Business Rules | BR-EVT-049, BR-EVT-050 |
| Main Flow | 1. SCR-EVT-023 → đặt kho mời (API-EVT-072) → 2. Nhập danh sách người nhận (≤ 200/lần) → 3. API-EVT-073 → 4. EVT ghi `event_invitations` + outbox `catalog.invitation.requested` (nội bộ) → 5. BKG tạo đơn 0 đồng, TKT phát hành vé, MOD-14 gửi email → 6. EVT nhận `ticket.ticket.issued` → `ISSUED` |
| Alternative Flow | A1. Thu hồi (API-EVT-075) trước giờ diễn. A2. Người nhận chưa có tài khoản → liên kết nhận vé hết hạn sau 7 ngày, có thể gửi lại (EC-EVT-025) |
| Exception Flow | E1. Ghế đặt vào kho mời không `AVAILABLE` → 409 `EVT_INVITATION_SEAT_UNAVAILABLE`, không ghế nào bị giữ (EC-EVT-024); E2. Kho mời vượt `invitation.max_ratio` sức chứa suất → 422 `EVT_INVITATION_QUOTA_EXCEEDED`; E3. Phát hành vượt kho mời → 422 `EVT_INVITATION_QUOTA_EXCEEDED`; E4. BKG/TKT lỗi → lời mời `FAILED`, ghế giữ `RESERVED`, thử lại được |
| Validation | [validations.md §8](validations.md#8-loại-vé-quyền-vé-và-đợt-mở-bán-mở-rộng) |
| Permissions | PERM-EVT-034 |
| Màn hình | SCR-EVT-023 |
| API dự kiến | API-EVT-072, API-EVT-073, API-EVT-074, API-EVT-075 |
| Dependencies | MOD-04 BKG (`RESERVED`, đơn 0 đồng), MOD-09 TKT (phát hành/thu hồi vé), MOD-14 (email), MOD-01 ACC (tra tài khoản theo email) |
| Priority | Phase 1 (kho mời); phát hành vé cần MOD-04/MOD-09 Phase 2 |
| Acceptance Criteria | AC-EVT-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-030 — Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng

| Mục | Nội dung |
|---|---|
| Mô tả | Mỗi hạng vé cấu hình: **chuyển nhượng** (`transferable`, mặc định true; `transferCutoffHours` trước giờ diễn, mặc định 2; `resaleAllowed` cho MOD-10), **hoàn vé** (`refundOverride`: `INHERIT` chính sách sự kiện hoặc `NON_REFUNDABLE`), **thời hạn sử dụng** (`validityType`: `SINGLE_PERFORMANCE` mặc định, `DATE_RANGE` cho triển lãm/khu vui chơi với `validFrom`/`validUntil`; `maxEntries` > 1 chỉ khi sự kiện bật vào lại — ngoại lệ INV-006). BKG snapshot quyền vào `order_items`; TKT áp dụng khi chuyển nhượng/check-in |
| Mục đích | Đặc tả v2 §2.5; quyền của khách xác định tại thời điểm mua |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Như FEAT-EVT-006 |
| Điều kiện sau | Thay đổi chỉ áp dụng cho đơn mới (BR-EVT-050) |
| Input | `transferable`, `transferCutoffHours`, `resaleAllowed`, `refundOverride`, `validityType`, `validFrom?`, `validUntil?`, `maxEntries?` |
| Output | Hạng vé |
| Business Rules | BR-EVT-005, BR-EVT-050 |
| Main Flow | 1. SCR-EVT-006 tab "Quyền của vé" → 2. Chọn → 3. API-EVT-029 → 4. Trang chi tiết hiển thị "Không hoàn", "Không chuyển nhượng", "Dùng được 10/01–20/01" |
| Alternative Flow | A1. Nới quyền cho đơn cũ (ví dụ cho phép chuyển nhượng) — chỉ khi có lợi cho khách, như BR-EVT-005 |
| Exception Flow | E1. `DATE_RANGE` ngoài khoảng thời gian các suất của sự kiện → 422 `EVT_VALIDATION_FAILED`; E2. `maxEntries > 1` khi sự kiện không bật vào lại → 422 `EVT_VALIDATION_FAILED` |
| Validation | [validations.md §8](validations.md#8-loại-vé-quyền-vé-và-đợt-mở-bán-mở-rộng) |
| Permissions | PERM-EVT-020 |
| Màn hình | SCR-EVT-006, SCR-EVT-002 |
| API dự kiến | API-EVT-028, API-EVT-029 |
| Dependencies | MOD-04 BKG (snapshot), MOD-08 PAY (hoàn tiền theo snapshot), MOD-09 TKT (chuyển nhượng, check-in), MOD-10 RSL (Phase 4) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-048 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-031 — Loại đợt mở bán, quota theo đợt và chuyển vé còn lại

| Mục | Nội dung |
|---|---|
| Mô tả | Mỗi đợt có `phaseType`: `PRESALE` (người đăng ký mở bán/người theo dõi BTC, hoặc chính sách MOD-16), `PUBLIC`, `MEMBER` (`eligibleMembershipTiers`), `INVITE_CODE` (mã mời dùng chung, lưu hash). **Quota theo đợt** (`sales_phases.tier_quotas` — số vé tối đa mỗi hạng bán trong đợt; BKG đếm và chặn khi tạo hold). **Đóng đợt** thủ công trước `endsAt`. **Chuyển vé còn lại** khi đợt kết thúc/đóng: `rolloverPolicy` = `ROLL_TO_NEXT` (mặc định — phần quota chưa bán cộng vào đợt kế tiếp của cùng suất) hoặc `NONE` |
| Mục đích | Đặc tả v2 §2.6: kiểm soát nguồn cung từng đợt, ưu tiên nhóm khách |
| Actor | ROLE-03 Organizer; hệ thống (scheduler) |
| Điều kiện trước | Như FEAT-EVT-010 |
| Điều kiện sau | Đợt `ENDED` với `closedReason` (`SCHEDULE`, `MANUAL`, `POSTPONED`); đợt sau có `rolled_over_quantity`; outbox `catalog.sales_phase.opened` / `catalog.sales_phase.closed` |
| Input | `phaseType`, `tierQuotas[{ticketTierId, quantity}]`, `rolloverPolicy`, `eligibleMembershipTiers[]?`, `inviteCode?`; đóng đợt: `reason` |
| Output | Đợt; khi đóng: `{remainingByTier, rolledToPhaseId?}` |
| Business Rules | BR-EVT-013, BR-EVT-052, BR-EVT-053 |
| Main Flow | 1. SCR-EVT-008 → tạo đợt Presale (quota VIP 200, CAT1 1.000) và Public → 2. Tới `startsAt` job mở đợt Presale → 3. Hết `endsAt` → job đóng, tính còn lại = quota − đã bán trong đợt (từ BKG) → cộng vào Public → `catalog.sales_phase.closed` → 4. Public mở với quota đã cộng |
| Alternative Flow | A1. Organizer đóng đợt sớm (API-EVT-078). A2. Đợt kế tiếp đã `ACTIVE` → cộng quota nguyên tử trên dòng đợt đó (EC-EVT-023). A3. Đợt không đặt quota → chỉ giới hạn bởi `sale_cap` của hạng |
| Exception Flow | E1. Tổng quota một hạng qua các đợt > sức chứa bán của hạng → 422 `EVT_PHASE_QUOTA_INVALID`; E2. Đóng đợt không `ACTIVE` → 409 `EVT_PHASE_NOT_ACTIVE`; E3. Hết quota đợt khi ghế còn `AVAILABLE` → BKG từ chối hold mới với lý do hết quota đợt (EC-EVT-022) |
| Validation | [validations.md §8](validations.md#8-loại-vé-quyền-vé-và-đợt-mở-bán-mở-rộng) |
| Permissions | PERM-EVT-024 |
| Màn hình | SCR-EVT-008 |
| API dự kiến | API-EVT-036, API-EVT-037 (mở rộng body), API-EVT-078 |
| Dependencies | MOD-04 BKG (hold/đơn mang `sales_phase_id`, đếm quota), MOD-05 WRM, MOD-16 FAE (Phase 4), MOD-01 ACC (`membership_tier`); luồng [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-EVT-050, AC-EVT-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-032 — Chương trình khuyến mãi và mã giảm giá

| Mục | Nội dung |
|---|---|
| Mô tả | **Thay thế phần cấu hình của FEAT-PRC-008** (spec-v2-mapping §5). Organizer tạo chương trình khuyến mãi (`promotions`) cho sự kiện (phạm vi suất/hạng tùy chọn, thời gian hiệu lực, mô tả công khai), kích hoạt `CODE` (cần mã) hoặc `AUTO`; phát mã (`vouchers`): mã dùng chung hoặc lô mã đơn (mỗi mã 1 lượt, có thể gán user). Vòng đời `DRAFT → (PENDING_APPROVAL) → SCHEDULED → ACTIVE ↔ SUSPENDED → ENDED`, `CANCELLED`. Áp dụng vào đơn, ghi lượt dùng và bộ đếm lượt/ngân sách thuộc MOD-07 PRC (`pricing_usage_counters`, `voucher_redemptions`, [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md)) |
| Mục đích | Kênh marketing có kiểm soát; mục tiêu cấu hình 15 chương trình/sự kiện (đặc tả v2, chưa kiểm chứng) |
| Actor | ROLE-03 Organizer; ROLE-06 Accountant (duyệt khi ngân sách vượt ngưỡng, BR-EVT-059) |
| Điều kiện trước | Sự kiện chưa `COMPLETED`/`ARCHIVED`/`CANCELLED`/`REFUND_PROCESSING`; số chương trình chưa kết thúc < `promotion.max_per_event` |
| Điều kiện sau | `promotions` theo state machine; `catalog.promotion.activated` khi `ACTIVE`; PRC đọc chương trình hiệu lực qua `CatalogQueryService` |
| Input | `name`, `publicDescription`, `trigger` (CODE/AUTO), `performanceIds[]?`, `ticketTierIds[]?`, `validFrom`, `validUntil`, ưu đãi (FEAT-EVT-033), giới hạn (FEAT-EVT-034); phát mã: header `Idempotency-Key`, `count`, `prefix?`, `code?` (mã tự đặt), `maxRedemptionsPerCode`, `assignedUserIds[]?` |
| Output | Chương trình; danh sách mã (mã đầy đủ chỉ trả lúc phát và khi xuất file có audit) |
| Business Rules | BR-EVT-055, BR-EVT-059 |
| Main Flow | 1. SCR-EVT-024 → "Tạo khuyến mãi" → 2. Nhập thông tin, ưu đãi, giới hạn → 3. API-EVT-079 (DRAFT) → 4. Phát mã (API-EVT-085) → 5. Gửi kích hoạt (API-EVT-083): ngân sách < ngưỡng → SCHEDULED; ≥ ngưỡng → PENDING_APPROVAL (engine MOD-01) → 6. Tới `validFrom` → ACTIVE, `catalog.promotion.activated` |
| Alternative Flow | A1. Tạm ngưng/tiếp tục/kết thúc sớm/hủy (API-EVT-084). A2. Vô hiệu một mã bị lộ (API-EVT-087). A3. Sự kiện bị hủy → chương trình chưa kết thúc tự `ENDED`; sự kiện/suất bị hoãn → `ACTIVE` chuyển `SUSPENDED` (EC-EVT-029) |
| Exception Flow | E1. Vượt số chương trình → 422 `EVT_PROMOTION_LIMIT_EXCEEDED`; E2. Mã tự đặt đã tồn tại toàn nền tảng → 409 `EVT_VOUCHER_CODE_TAKEN`; E3. Sửa ưu đãi sau khi đã có lượt dùng → 409 `EVT_PROMOTION_LOCKED` (EC-EVT-027) |
| Validation | [validations.md §9](validations.md#9-khuyến-mãi) |
| Permissions | PERM-EVT-035, PERM-EVT-036 |
| Màn hình | SCR-EVT-024, SCR-EVT-025, SCR-EVT-026 |
| API dự kiến | API-EVT-079, API-EVT-080, API-EVT-081, API-EVT-082, API-EVT-083, API-EVT-084, API-EVT-085, API-EVT-086, API-EVT-087 |
| Dependencies | MOD-07 PRC (áp dụng, `voucher_redemptions`, bộ đếm `pricing_usage_counters`), MOD-01 ACC (engine phê duyệt) |
| Priority | Phase 1 (cấu hình); áp dụng vào đơn theo lát cắt voucher cơ bản của MOD-07 ở Phase 2 |
| Acceptance Criteria | AC-EVT-053, AC-EVT-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-033 — Loại ưu đãi và đối tượng áp dụng

| Mục | Nội dung |
|---|---|
| Mô tả | **Thay thế phần cấu hình của FEAT-PRC-009 và FEAT-PRC-012.** Ưu đãi (`benefitType`): `PERCENT` (1–100%, trần `maxDiscountVnd`), `FIXED_PER_ORDER`, `FIXED_PER_TICKET`, `QUANTITY_TIERED` (bậc theo số vé trong đơn, ví dụ 2 vé −5%, 4 vé −10%). Đối tượng (`audience`): `ALL`, `GROUP` (đơn ≥ `minQuantity` vé, 2..6), `MEMBER` (`eligibleMembershipTiers`, PRC kiểm tra phía server lúc tạo đơn) |
| Mục đích | Bao phủ đặc tả v2 §2.7 (giảm %, số tiền cố định, theo số lượng, nhóm, thành viên) trong một mô hình cấu hình |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Chương trình `DRAFT`, hoặc `SCHEDULED`/`ACTIVE` chưa có lượt dùng |
| Điều kiện sau | Cấu hình ưu đãi hợp lệ, PRC tính giảm giá theo cấu hình |
| Input | `benefitType`, `benefitValue`, `maxDiscountVnd?`, `quantityTiers[{minQuantity, benefitValue}]?`, `audience`, `minQuantity?`, `eligibleMembershipTiers[]?` |
| Output | Chương trình + `previewExamples` (giảm giá minh họa cho đơn 1, 2, 4, 6 vé theo giá hạng hiện hành) |
| Business Rules | BR-EVT-056 |
| Main Flow | 1. Form khuyến mãi SCR-EVT-024 phần "Ưu đãi" → 2. Chọn loại, nhập giá trị → 3. FE hiển thị ví dụ → 4. Lưu (API-EVT-079/082) |
| Alternative Flow | A1. Ưu đãi thành viên khi khách hạ hạng sau khi tạo đơn — theo quy tắc áp dụng của PRC |
| Exception Flow | E1. `PERCENT` ngoài 1–100, `QUANTITY_TIERED` không tăng dần, `minQuantity > order.max_tickets`, `MEMBER` không có hạng → 422 `EVT_PROMOTION_INVALID` |
| Validation | [validations.md §9](validations.md#9-khuyến-mãi) |
| Permissions | PERM-EVT-035 |
| Màn hình | SCR-EVT-024 |
| API dự kiến | API-EVT-079, API-EVT-082 |
| Dependencies | MOD-07 PRC (tính giảm giá), MOD-01 ACC (`membership_tier`) |
| Priority | Phase 1 (giảm %/số tiền dùng được từ lát cắt Phase 2; nhóm, theo số lượng, thành viên áp dụng cùng MOD-07 Phase 4) |
| Acceptance Criteria | AC-EVT-054 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-034 — Giới hạn lượt, ngân sách và điều kiện kết hợp mã

| Mục | Nội dung |
|---|---|
| Mô tả | **Thay thế phần khai báo của FEAT-PRC-013.** Giới hạn: `usageLimitTotal` (tổng lượt), `usageLimitPerUser` (mặc định 1), `budgetVnd` (tổng tiền giảm tối đa). Kết hợp: `stackable`, `exclusivityGroup`, `priority`; EVT kiểm tra cấu hình không vượt giới hạn nền tảng do PRC công bố (`promotion.max_stack` = 2, `promotion.max_total_discount_ratio` = 50%). **Thực thi** (đếm lượt/ngân sách có điều kiện trong transaction tạo đơn, chọn tổ hợp) thuộc PRC |
| Mục đích | Chống thất thoát ngân sách, cộng dồn ưu đãi sai |
| Actor | ROLE-03 Organizer |
| Điều kiện trước | Như FEAT-EVT-033 (riêng giới hạn/ngân sách sửa được khi `ACTIVE`) |
| Điều kiện sau | Giới hạn mới có hiệu lực cho lượt áp dụng tiếp theo |
| Input | `usageLimitTotal?`, `usageLimitPerUser`, `budgetVnd?`, `stackable`, `exclusivityGroup?`, `priority` |
| Output | Chương trình + `usage{committed, reserved, budgetUsedVnd}` (đọc từ PRC) |
| Business Rules | BR-EVT-057 |
| Main Flow | 1. Form khuyến mãi phần "Giới hạn & kết hợp" → 2. Nhập → 3. Lưu → 4. Khi `ACTIVE`, chỉ được tăng giới hạn/ngân sách hoặc giảm không thấp hơn mức đã dùng + đang giữ |
| Alternative Flow | A1. Hết lượt/hết ngân sách → PRC loại khỏi ứng viên (thuộc tính dẫn xuất, không phải trạng thái) |
| Exception Flow | E1. Giảm ngân sách/lượt dưới mức đã dùng + đang giữ → 409 `EVT_PROMOTION_BUDGET_BELOW_USED` (EC-EVT-026); E2. `exclusivityGroup` sai định dạng → 422 `EVT_VALIDATION_FAILED` |
| Validation | [validations.md §9](validations.md#9-khuyến-mãi) |
| Permissions | PERM-EVT-035 |
| Màn hình | SCR-EVT-024 |
| API dự kiến | API-EVT-079, API-EVT-082 |
| Dependencies | MOD-07 PRC (`PromotionUsageQuery`, thực thi giới hạn) |
| Priority | Phase 1 (giới hạn lượt có trong lát cắt Phase 2; ngân sách và kết hợp áp dụng cùng MOD-07 Phase 4) |
| Acceptance Criteria | AC-EVT-055 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-EVT-035 — Thống kê hiệu quả khuyến mãi

| Mục | Nội dung |
|---|---|
| Mô tả | Thống kê theo chương trình và theo sự kiện: lượt dùng (đã chốt/đang giữ), tổng tiền giảm, % ngân sách đã dùng, số đơn và doanh thu gộp của đơn có khuyến mãi, giá trị đơn trung bình có/không khuyến mãi, phân bố theo hạng/suất, top mã. Nguồn: projection `promotion_stats` của EVT cập nhật từ `pricing.voucher.redeemed` và `booking.order.*`, đối chiếu định kỳ với PRC (`voucher_redemptions` là nguồn sự thật). Không PII |
| Mục đích | Đặc tả v2 §2.7 "Thống kê hiệu quả khuyến mãi"; quyết định gia hạn/dừng chương trình |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-08 Analyst; ROLE-07 Operator, ROLE-09 Admin, ROLE-10 Super Admin (toàn nền tảng) |
| Điều kiện trước | Quyền theo scope |
| Điều kiện sau | Không đổi dữ liệu; xuất file qua khung báo cáo MOD-11 |
| Input | `promotionId` hoặc `eventId`, `from?`, `to?`, `groupBy` (day, tier, performance) |
| Output | `{asOf, stale, totals:{redemptions, reserved, discountVnd, budgetUsedRatio, orders, grossVnd}, series[], topCodes[]}` |
| Business Rules | BR-EVT-022, BR-EVT-058 |
| Main Flow | 1. SCR-EVT-025 tab "Hiệu quả" → 2. API-EVT-088 → 3. Hiển thị KPI + biểu đồ + `asOf` |
| Alternative Flow | A1. Tổng quan mọi chương trình của sự kiện (API-EVT-089) trên SCR-EVT-024 |
| Exception Flow | E1. Projection trễ > 60s → `stale=true`, cảnh báo |
| Validation | `groupBy` enum; khoảng ngày ≤ 366 ngày |
| Permissions | PERM-EVT-037 |
| Màn hình | SCR-EVT-024, SCR-EVT-025 |
| API dự kiến | API-EVT-088, API-EVT-089 |
| Dependencies | MOD-07 PRC (`pricing.voucher.redeemed`, truy vấn đối soát), MOD-04 BKG (`booking.order.paid/cancelled`), MOD-11 (xuất file) |
| Priority | Phase 1 (số liệu có khi áp dụng voucher hoạt động — Phase 2) |
| Acceptance Criteria | AC-EVT-056 |
| Implementation Status | ⬜ Not Started (Planned) |

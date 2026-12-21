# UI/UX Specification — MOD-02 EVT

> 26 màn hình dự kiến (**⬜ Planned**, chưa có wireframe), tất cả thuộc Phase 1; SCR-EVT-010 Deprecated (ADR-014). Portal theo đặc tả v2: Customer Portal (`/`), Organizer Portal (`/organizer/...`), Finance Portal (`/finance/...`), Operations Center (`/ops/...`), Admin Portal (`/admin/...`). React + TypeScript, TanStack Query, Zustand, Zod; sơ đồ ghế trong màn hình phân bổ hạng dùng Canvas 2D (ADR-006) với dữ liệu hình học từ MOD-03. Tham chiếu: [organizer-portal.md](../../12-ui-ux/organizer-portal.md), [customer-portal.md](../../12-ui-ux/customer-portal.md), [administration-portal.md](../../12-ui-ux/administration-portal.md), [operations-center.md](../../12-ui-ux/operations-center.md).

## 1. Danh mục màn hình

| SCR | Route | Portal | Mục đích | Roles | Entry points | APIs |
|---|---|---|---|---|---|---|
| SCR-EVT-001 | `/events` | Customer Portal | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | Mọi role | Trang chủ, menu | API-EVT-014, API-EVT-044, API-EVT-056 |
| SCR-EVT-002 | `/events/:eventSlug` | Customer Portal | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán, media, nghệ sĩ, nhà tài trợ, điều khoản, cơ sở vật chất, chia sẻ | Mọi role | SCR-EVT-001, SCR-EVT-016, link chia sẻ | API-EVT-015, API-EVT-044, API-EVT-047, API-EVT-050 |
| SCR-EVT-003 | `/organizer/events` | Organizer Portal | Danh sách sự kiện của tổ chức | OR, VM, AC, AN | Menu Organizer | API-EVT-041, API-EVT-004 |
| SCR-EVT-004 | `/organizer/events/:id` | Organizer Portal | Trình tạo/sửa sự kiện (tab Thông tin) + checklist + nộp duyệt/công khai | OR (sửa); VM/AC/AN (xem) | SCR-EVT-003 | API-EVT-001, API-EVT-002, API-EVT-003, API-EVT-005, API-EVT-008 |
| SCR-EVT-005 | `/organizer/events/:id/performances` | Organizer Portal | Quản lý suất diễn, lịch venue | OR | Tab trong SCR-EVT-004 | API-EVT-020, API-EVT-021, API-EVT-022 |
| SCR-EVT-006 | `/organizer/events/:id/tiers` | Organizer Portal | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | OR; VM (holdback PRODUCTION) | Tab | API-EVT-028..032 |
| SCR-EVT-007 | `/organizer/events/:id/policies` | Organizer Portal | Chính sách bán & hoàn tiền, lịch sử phiên bản | OR (sửa); AC/AN/VM (xem) | Tab | API-EVT-033, API-EVT-034, API-EVT-035 |
| SCR-EVT-008 | `/organizer/events/:id/sales-phases` | Organizer Portal | Đợt mở bán, điều khiển mở/tạm dừng/đóng | OR | Tab | API-EVT-025..027, API-EVT-036..038 |
| SCR-EVT-009 | `/organizer/venues` | Organizer Portal | Danh sách & form địa điểm | OR, VM | Menu Organizer | API-EVT-016..019 |
| SCR-EVT-010 | `/admin/events/review` | Admin Portal | Deprecated (ADR-014) → hộp duyệt của engine phê duyệt MOD-01 (lọc `EVENT_REVIEW`) | AD, SA | — | API-EVT-006 (Deprecated) |
| SCR-EVT-011 | `/admin/events/:id/review` | Admin Portal | Xem chi tiết sự kiện chờ duyệt (subject detail); quyết định gửi qua engine phê duyệt MOD-01 | AD, SA | Hộp duyệt MOD-01 | API-EVT-002 (quyết định: API của MOD-01) |
| SCR-EVT-012 | `/organizer/events/:id/lifecycle` | Organizer Portal | Hoãn, dời lịch, hủy, kết thúc thủ công | OR | Tab "Vòng đời" | API-EVT-009, API-EVT-010, API-EVT-011, API-EVT-013, API-EVT-023, API-EVT-024 |
| SCR-EVT-013 | `/organizer/events/:id/report` | Organizer Portal | Báo cáo sự kiện | OR, AC, AN, VM (giới hạn) | Tab "Báo cáo" | API-EVT-039, API-EVT-040 |
| SCR-EVT-014 | `/ops/performances` | Operations Center | Giám sát suất đang bán, tạm dừng khẩn cấp | OP; AD (xem) | Menu Ops | API-EVT-041, API-EVT-025, API-EVT-026, API-EVT-039 |
| SCR-EVT-015 | `/admin/events/cancellations` | Admin Portal | Chi tiết yêu cầu hủy (subject detail); quyết định qua engine phê duyệt MOD-01 | AD, SA | Hộp duyệt MOD-01, thông báo | API-EVT-039 (quyết định: API của MOD-01) |
| SCR-EVT-016 | `/` | Customer Portal | Trang chủ: nổi bật, đang mở bán, sắp mở bán, sắp diễn ra, theo địa điểm | Mọi role | Mở ứng dụng, logo | API-EVT-042, API-EVT-056 |
| SCR-EVT-017 | `/me/events` | Customer Portal | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | Mọi role đã đăng nhập | Menu tài khoản, SCR-EVT-002 | API-EVT-044..052 |
| SCR-EVT-018 | `/organizer/events/:id/content` | Organizer Portal | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | OR (sửa); VM/AC/AN (xem) | Tab "Nội dung" trong SCR-EVT-004 | API-EVT-053..055, API-EVT-059, API-EVT-060, API-EVT-003 |
| SCR-EVT-019 | `/admin/catalog` | Admin Portal | Danh mục sự kiện và sự kiện nổi bật trang chủ | AD, SA | Menu Admin | API-EVT-043, API-EVT-056..058, API-EVT-014 |
| SCR-EVT-020 | `/organizer/venues/:id` | Organizer Portal | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | OR, VM | SCR-EVT-009 | API-EVT-018, API-EVT-062..064 |
| SCR-EVT-021 | `/organizer/venues/:id/schedule` | Organizer Portal | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | OR, VM | Tab trong SCR-EVT-020; SCR-EVT-005 | API-EVT-065..068 |
| SCR-EVT-022 | `/organizer/events/:id/performances/:performanceId/impact` | Organizer Portal | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | OR; AC/AN (xem) | SCR-EVT-012, SCR-EVT-005 | API-EVT-070, API-EVT-071 |
| SCR-EVT-023 | `/organizer/events/:id/invitations` | Organizer Portal | Kho vé mời theo suất, phát hành, thu hồi | OR | Tab "Vé mời" | API-EVT-072..075 |
| SCR-EVT-024 | `/organizer/events/:id/promotions` | Organizer Portal | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | OR; AC/AN (xem) | Tab "Khuyến mãi" | API-EVT-079, API-EVT-080, API-EVT-089 |
| SCR-EVT-025 | `/organizer/events/:id/promotions/:promotionId` | Organizer Portal | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher, thống kê | OR; AC/AN (xem) | SCR-EVT-024 | API-EVT-081..088 |
| SCR-EVT-026 | `/finance/promotions/:promotionId/review` | Finance Portal | Chi tiết khuyến mãi chờ phê duyệt ngân sách (subject detail); quyết định qua engine MOD-01 | AC | Hộp duyệt MOD-01, thông báo | API-EVT-081, API-EVT-088 |

## 2. Layout, components, inputs & actions

| SCR | Layout | Components chính | Inputs | Actions |
|---|---|---|---|---|
| SCR-EVT-001 | Lưới card, thanh lọc trên | `EventCard` (ảnh, ngày, venue, giá từ, nhãn trạng thái bán), `FilterBar`, `InfiniteList` | tỉnh/thành, thể loại, khoảng ngày, từ khóa | Lọc; mở chi tiết |
| SCR-EVT-002 | Hero + danh sách suất + bảng giá + chính sách | `PerformanceList` (badge "Sắp mở bán"/"Đang bán"/"Hết vé"/"Tạm hoãn"), `TierPriceTable`, `RefundPolicyBox`, `Countdown` | chọn suất | "Chọn ghế" (→ WRM/BKG); chia sẻ |
| SCR-EVT-003 | Bảng | `DataTable` (tiêu đề, trạng thái, suất gần nhất, đã bán), `StatusFilter`, menu hàng | lọc | Tạo; sao chép; mở |
| SCR-EVT-004 | Tabs dọc trái (Thông tin, Nội dung, Suất, Hạng & số lượng, Chính sách & điều khoản, Đợt mở bán, Vé mời, Khuyến mãi, Vòng đời, Báo cáo) + panel checklist phải | `EventForm`, `ChecklistPanel`, `EditabilityHint` (khóa + tooltip lý do), `StatusBadge` | tiêu đề, danh mục chính/phụ, mô tả, venue | Lưu; nộp duyệt; công khai/hẹn giờ |
| SCR-EVT-005 | Danh sách + lịch venue dạng timeline | `PerformanceTable`, `VenueTimeline` (khoảng bận + buffer), `DateTimePicker` (giờ VN), `SeatMapVersionSelect` | thời gian, seat map version | Thêm; sửa; xóa |
| SCR-EVT-006 | Trái: danh sách hạng; giữa: Canvas sơ đồ; phải: tồn kho | `TierList`, `SeatMapCanvas` (tô theo section/row/ghế, lasso chọn ghế), `InventorySummary`, `ConflictOverlay` | hạng, loại vé, giá (mặc định và theo suất), quyền vé, giới hạn/người, phân bổ, sale cap, holdback | Tạo hạng; tô; holdback; giải phóng |
| SCR-EVT-007 | 2 card: Bán / Hoàn tiền + lịch sử phiên bản | `PolicyForm` (min/max cạnh field), `PolicyPreview` (văn bản cho khách), `VersionHistory` | tham số §BR-EVT-011/012/051; tab Điều khoản (BR-EVT-043) | Lưu (tạo phiên bản) |
| SCR-EVT-008 | Timeline đợt theo suất | `PhaseTimeline`, `PhaseForm`, `SalesControlBar` (trạng thái hiện tại + Tạm dừng/Tiếp tục/Đóng) | tên, loại đợt, thời gian, hạng, quota theo hạng, chuyển vé còn lại, giới hạn/người, waiting room | Thêm/sửa/xóa đợt; đóng đợt; tạm dừng/tiếp tục suất hoặc toàn sự kiện; đóng bán |
| SCR-EVT-009 | Bảng + drawer form | `VenueForm`, `GateEditor`, `AddressPicker` | tên, địa chỉ, cổng, tiện ích | Lưu; lưu trữ; mở Seat Map Studio |
| SCR-EVT-010 | Deprecated (ADR-014) | — | — | — |
| SCR-EVT-011 | 2 cột: nội dung sự kiện (read-only) + panel quyết định | `ChecklistPanel`, `OrganizationSummary`, `DecisionForm` | quyết định, lý do | Duyệt; từ chối |
| SCR-EVT-012 | Card hành động + lịch sử vòng đời | `PostponeDialog`, `RescheduleForm`, `CancelDialog` (số đơn PAID, tiền dự kiến hoàn, ô gõ tên sự kiện), `CompleteButton`, `LifecycleTimeline` | lý do, lịch mới, `confirmationText` | Hoãn; dời lịch; hủy; kết thúc; lưu trữ; mở SCR-EVT-022 |
| SCR-EVT-013 | KPI tiles + bảng + biểu đồ bán theo thời gian | `KpiTile` (đã bán, doanh thu gộp, lấp đầy, check-in), `SalesChart`, `TierBreakdownTable`, `RefundProgressBar`, `AsOfLabel` | suất, nhóm theo | Đổi nhóm; xuất CSV |
| SCR-EVT-014 | Bảng suất đang bán thời gian thực | `LivePerformanceTable` (held/sold/available, tốc độ bán), `EmergencyPauseDialog` | lý do, mã sự cố | Tạm dừng khẩn cấp; tiếp tục (suất do mình dừng) |
| SCR-EVT-015 | Danh sách yêu cầu + chi tiết | `CancellationRequestCard` (người yêu cầu, lý do, số đơn, tổng tiền), `DecisionForm` | quyết định, lý do | Phê duyệt; từ chối |
| SCR-EVT-016 | Hero carousel nổi bật + các dải bộ sưu tập ngang | `FeaturedCarousel`, `CollectionRow`, `EventCard`, `ProvinceSelect`, `CategoryChips` | tỉnh/thành | Mở chi tiết; xem tất cả (→ SCR-EVT-001 có bộ lọc); yêu thích |
| SCR-EVT-017 | 3 tab: Yêu thích / Đang theo dõi / Thông báo mở bán | `EventCard`, `OrganizerCard`, `SubscriptionRow` (đợt kế tiếp, trạng thái) | — | Bỏ yêu thích; bỏ theo dõi; hủy đăng ký |
| SCR-EVT-018 | Các card: Media, Nội dung, Nghệ sĩ, Nhà tài trợ, Danh mục | `MediaUploader` (preview, altText bắt buộc), `SectionEditor` (Markdown giới hạn), `ArtistList` (kéo thả thứ tự), `SponsorGrid`, `CategoryPicker` | file/URL, văn bản, danh sách | Lưu; xem trước trang công khai |
| SCR-EVT-019 | 2 tab: Danh mục (cây) / Nổi bật (danh sách xếp hạng) | `CategoryTree`, `FeaturedRankList` (kéo thả 1..12, hạn hiển thị) | mã, tên, danh mục cha, thứ hạng | Thêm/sửa/ngừng danh mục; đặt/gỡ nổi bật |
| SCR-EVT-020 | Tabs: Thông tin, Khu vực, Cổng, Tiện ích & tiếp cận | `ZoneTable`, `GateEditor` (khu phục vụ), `AmenityList`, `CapacityWarning` | mã, tên, sức chứa, loại cổng | Lưu; xem seat map (MOD-03) |
| SCR-EVT-021 | Lịch tháng/tuần dạng timeline | `VenueCalendar` (suất, thiết lập, bảo trì, giữ chỗ; tô màu theo loại), `ScheduleEntryForm`, `ImpactDialog` | loại, thời gian, khu, ghi chú | Thêm mục lịch; hủy mục; kiểm tra trống lịch |
| SCR-EVT-022 | KPI tác động + form lựa chọn | `ImpactKpi` (đơn PAID, vé, đã chuyển nhượng, dự kiến hoàn), `ChangeOptionsForm`, `ResponseProgress` | lựa chọn, suất đổi sang, hạn phản hồi | Lưu lựa chọn; gửi thông báo (qua MOD-14) |
| SCR-EVT-023 | Trái: kho mời theo hạng (sơ đồ Canvas chọn ghế); phải: danh sách lời mời | `SeatMapCanvas` (chế độ chọn kho mời), `InvitationForm` (nhập/CSV ≤ 200 dòng), `InvitationTable` | ghế/số lượng GA, email, tên | Đặt kho; phát hành; thu hồi |
| SCR-EVT-024 | Bảng + KPI tổng | `PromotionTable` (trạng thái, lượt dùng, ngân sách đã dùng), `KpiTile`, `AsOfLabel` | lọc trạng thái | Tạo; mở; tạm ngưng/kết thúc |
| SCR-EVT-025 | Wizard 4 bước (Ưu đãi → Đối tượng & phạm vi → Giới hạn & kết hợp → Mã) + tab Thống kê | `BenefitEditor` (bậc theo số lượng), `AudienceForm`, `LimitForm`, `VoucherGenerator`, `PromotionStatsChart`, `EditabilityHint` | loại ưu đãi, giá trị, thời gian, giới hạn, ngân sách, nhóm loại trừ | Lưu nháp; gửi kích hoạt; phát mã; vô hiệu mã |
| SCR-EVT-026 | 2 cột: cấu hình (read-only) + tác động ngân sách | `PromotionSummary`, `BudgetImpact`, liên kết quyết định MOD-01 | — | Mở quyết định trong hộp duyệt MOD-01 |

## 3. Trạng thái màn hình

| SCR | Loading | Empty | Error | Success | Disabled | Permission |
|---|---|---|---|---|---|---|
| SCR-EVT-001 | Skeleton card | "Chưa có sự kiện phù hợp bộ lọc" | Banner "Không tải được, thử lại" | — | — | Công khai |
| SCR-EVT-002 | Skeleton hero | — | 404 trang "Sự kiện không tồn tại" | — | Nút "Chọn ghế" tắt khi chưa mở bán/hết vé/tạm hoãn (kèm lý do) | Công khai |
| SCR-EVT-003 | Skeleton bảng | "Chưa có sự kiện — Tạo sự kiện đầu tiên" | Banner | Toast khi sao chép | Nút Tạo tắt khi tổ chức chưa ACTIVE (banner lý do) | VM/AC/AN: chỉ xem |
| SCR-EVT-004 | Skeleton form | — | 409 version (nút "Tải lại"), 409 restricted (highlight field) | Toast; checklist xanh | Form khóa khi PENDING_REVIEW/COMPLETED/CANCELLED | Không thuộc tổ chức → 404 |
| SCR-EVT-005 | Skeleton | "Chưa có suất diễn" | 409 trùng lịch (hiển thị khoảng xung đột trên timeline) | Toast | Ô seat map tắt khi suất đã mở bán | — |
| SCR-EVT-006 | Canvas loading (tiến trình tải sơ đồ) | "Chưa có hạng vé" | 409 ghế xung đột tô đỏ; 503 BKG | Tồn kho cập nhật | Xóa hạng tắt khi có ghế HELD/SOLD | VM: chỉ công cụ holdback PRODUCTION |
| SCR-EVT-007 | Skeleton | — | 422 ngoài giới hạn; 409 đóng băng (link "Tạm dừng bán") | Toast "Đã tạo phiên bản N" | Form bán khóa khi có suất ON_SALE | — |
| SCR-EVT-008 | Skeleton | "Chưa có đợt mở bán" | 422 chồng lấn (tô đỏ trên timeline) | Toast | Sửa đợt ENDED tắt; đợt ACTIVE chỉ sửa `endsAt` | — |
| SCR-EVT-009 | Skeleton | "Chưa có địa điểm" | 409 đang dùng | Toast | — | VM scope VENUE chỉ thấy venue của mình |
| SCR-EVT-010 | — | — | — | — | — | Deprecated (ADR-014) |
| SCR-EVT-011 | Skeleton | — | 403 xung đột lợi ích (lý do); 409 đã có người quyết định | Toast + quay lại hàng chờ | Nút Duyệt tắt khi Admin là thành viên tổ chức | Chỉ AD/SA |
| SCR-EVT-012 | Skeleton | — | 422 sai tên xác nhận; 409 yêu cầu đang chờ | "Đã gửi yêu cầu hủy, chờ Admin duyệt" / "Đã hủy" | Nút Hủy tắt tới khi gõ đúng tên; nút Kết thúc tắt trước `endAt` | Chỉ OR |
| SCR-EVT-013 | Skeleton KPI | "Chưa có giao dịch" | Banner + `stale` cảnh báo khi projection trễ | — | Xuất CSV tắt khi đang tạo | VM: ẩn doanh thu |
| SCR-EVT-014 | Skeleton | "Không có suất đang bán" | Banner | Toast "Đã tạm dừng khẩn cấp" | Nút Tiếp tục chỉ bật với suất do chính Operator dừng | Chỉ OP (AD xem) |
| SCR-EVT-015 | Skeleton | "Không có yêu cầu hủy" | 403 tự duyệt | Toast | Nút Phê duyệt tắt với người khởi tạo | Chỉ AD/SA |
| SCR-EVT-016 | Skeleton dải | Ẩn dải rỗng; "Chưa có sự kiện" khi mọi dải rỗng | Banner thử lại | — | — | Công khai |
| SCR-EVT-017 | Skeleton | "Chưa có sự kiện yêu thích" / "Chưa theo dõi BTC nào" | Banner | Toast | — | Phải đăng nhập (chuyển hướng) |
| SCR-EVT-018 | Skeleton | "Chưa có media" | 422 vượt giới hạn/nguồn không hợp lệ | Toast | Khóa theo ma trận BR-EVT-004 | VM/AC/AN: chỉ xem |
| SCR-EVT-019 | Skeleton | "Chưa có danh mục" | 409 mã trùng; 422 vượt 12 nổi bật | Toast | Gỡ nổi bật tự động khi sự kiện rời trạng thái công khai | Chỉ AD/SA |
| SCR-EVT-020 | Skeleton | "Chưa có khu vực" | 409 khu đang dùng | Toast + cảnh báo sức chứa | — | VM scope VENUE |
| SCR-EVT-021 | Skeleton lịch | "Chưa có lịch" | 409 trùng lịch/bảo trì (tô khoảng xung đột) | Toast | Không hủy mục đã kết thúc | VM scope VENUE |
| SCR-EVT-022 | Skeleton KPI | "Chưa có khách bị ảnh hưởng" | 422 lựa chọn không hợp lệ | Toast | Lưu tắt khi sự kiện không POSTPONED/không có suất hủy | AC/AN: chỉ xem |
| SCR-EVT-023 | Canvas loading | "Chưa có kho vé mời" | 409 ghế không còn trống (tô đỏ); 422 vượt kho | Toast "Đang phát hành N vé" | Thu hồi tắt sau giờ bắt đầu suất | Chỉ OR |
| SCR-EVT-024 | Skeleton | "Chưa có chương trình" | Banner; `stale` khi thống kê trễ | — | Tạo tắt khi đạt 15 chương trình | AC/AN: chỉ xem |
| SCR-EVT-025 | Skeleton | — | 409 khóa sau lượt dùng (highlight field); 409 ngân sách dưới mức đã dùng | "Đã gửi phê duyệt" / "Đã kích hoạt" | Trường ưu đãi khóa sau lượt dùng đầu tiên | AC/AN: chỉ xem |
| SCR-EVT-026 | Skeleton | — | 403 tự duyệt (từ engine MOD-01) | Quay lại hộp duyệt | Nút quyết định ẩn với người tạo | Chỉ AC của tổ chức |

## 4. Quy tắc chung

| Chủ đề | Quy tắc |
|---|---|
| Thời gian | Nhập/hiển thị giờ Việt Nam (`Asia/Ho_Chi_Minh`), gửi ISO 8601 có offset `+07:00` |
| Tiền | Hiển thị `1.250.000 ₫`, nhập số nguyên VND, không số thập phân |
| Cập nhật thời gian thực | SCR-EVT-002, SCR-EVT-016 và SCR-EVT-014 nghe `catalog.sales_state_changed` (`level` EVENT/PERFORMANCE) qua `/ws`; mất kết nối → polling 10s |
| Responsive | Customer Portal mobile-first; Organizer Portal/Admin Portal/Finance Portal/Operations Center tối ưu desktop ≥ 1280px, SCR-EVT-006 yêu cầu ≥ 1024px (thông báo trên mobile) |
| Accessibility | Màu hạng vé luôn kèm nhãn chữ (không chỉ dựa vào màu); Canvas có bảng thay thế liệt kê section/hạng cho trình đọc màn hình |
| Chia sẻ | SCR-EVT-002 dùng Web Share API khi có, nếu không sao chép liên kết chuẩn (BR-EVT-060) |
| Hành động nguy hiểm | Hủy/hoãn/lưu trữ/kết thúc khuyến mãi dùng dialog 2 bước, hiển thị tác động (số đơn, số vé, số tiền) trước khi xác nhận |
| Navigation | Tabs giữ trạng thái chưa lưu; rời trang có thay đổi chưa lưu → hỏi xác nhận |

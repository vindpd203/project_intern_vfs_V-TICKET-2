# MOD-02 — Event Management (EVT)

> Event Management / Quản lý sự kiện · Bounded Context: **Catalog** · Nhóm **A. Nền tảng & sự kiện** · Lộ trình: **Phase 1** · Đặc tả: [product-specification-v2.md §M02 (mục 2.1–2.7)](../../04-requirements/product-specification-v2.md), ánh xạ: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md)
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có source code, chưa có database. Mọi nội dung là đặc tả dự kiến.

## 1. Mô tả

EVT quản lý "cái gì được bán, ở đâu, khi nào, theo luật nào" và cách khách tìm thấy sự kiện: khám phá (trang chủ, tìm kiếm, yêu thích, theo dõi, đăng ký thông báo mở bán), nội dung sự kiện (media, nghệ sĩ, nhà tài trợ, danh mục, điều khoản), địa điểm (`venues` kèm khu/cổng/tiện ích/lịch sử dụng), sự kiện (`events`), suất diễn (`performances`), hạng vé (`ticket_tiers`) và phân bổ hạng vé lên sơ đồ ghế, số lượng bán, chính sách bán vé/hoàn tiền (`event_policies`), đợt mở bán (`sales_phases`), loại vé và quyền vé, vé mời, cấu hình chương trình khuyến mãi/voucher (áp dụng mã thuộc MOD-07 PRC), quy trình duyệt (qua engine MOD-01) – công khai – bán – hoãn – hủy – hoàn tiền – kết thúc – lưu trữ (14 trạng thái) và báo cáo sự kiện. EVT **không** sở hữu trạng thái ghế (BKG, D-002) và **không** sở hữu hình học sơ đồ (MAP); EVT gắn mỗi suất diễn với đúng một `seat_map_version` đã PUBLISHED.

## 2. Mục tiêu nghiệp vụ

| # | Mục tiêu | Liên quan V-TICKET |
|---|---|---|
| 1 | Organizer tự cấu hình sự kiện đầy đủ để bán (suất, hạng, loại vé, giá, chính sách, đợt mở bán, khuyến mãi) | Nền cho Booking (MOD-04), Waiting Room (MOD-05), Allocation (MOD-06, MOD-15), Pricing (MOD-07) |
| 2 | Chỉ sự kiện đã được Admin duyệt mới được công khai | Chống sự kiện lừa đảo; SOD-03 |
| 3 | Mở/đóng bán tự động, chính xác theo lịch đợt mở bán | Mở bán là thời điểm tải đột biến (mục tiêu nghiên cứu 200.000 người truy cập — chưa kiểm chứng) |
| 4 | Thay đổi sau khi đã bán không phá vỡ vé đã bán | INV-008, INV-009, INV-011 |
| 5 | Hủy/hoãn kích hoạt hoàn tiền & thu hồi vé có kiểm soát | Mục tiêu nghiên cứu hoàn tiền hàng loạt 10.000 giao dịch (MOD-08, chưa kiểm chứng) |
| 6 | Khách tìm, theo dõi và không bỏ lỡ sự kiện | Trang chủ, tìm kiếm, thông báo mở bán qua MOD-14 |

## 3. Vấn đề cần giải quyết

- Organizer sửa giá/sơ đồ/sức chứa khi đã có vé bán → bán vượt, vé trỏ sai ghế. Giải pháp: ma trận chỉnh sửa theo trạng thái (BR-EVT-004), versioning chính sách (BR-EVT-005).
- Mở bán thủ công dễ trễ/sớm → job theo `sales_phases`, idempotent, có bù khi job chậm.
- Hủy sự kiện hàng nghìn đơn → một lệnh hủy phát `catalog.event.cancelled`; PAY/TKT/BKG xử lý bất đồng bộ qua Outbox, có báo cáo tiến độ.
- Hoãn sự kiện: khách cần lựa chọn giữ vé hoặc hoàn tiền trong thời hạn rõ ràng.

## 4. Giá trị mang lại

| Đối tượng | Giá trị |
|---|---|
| Organizer | Tự phục vụ: tạo, sao chép, cấu hình, vé mời, khuyến mãi, xem báo cáo bán vé và hiệu quả khuyến mãi |
| Venue Manager | Quản lý địa điểm, khu/cổng/tiện ích, lịch sử dụng và bảo trì, tránh trùng lịch |
| Admin | Duyệt sự kiện (engine MOD-01) có checklist, kiểm soát hủy có tác động tài chính, danh mục và sự kiện nổi bật |
| Operator | Tạm dừng bán khẩn cấp khi có sự cố |
| Customer / Guest | Trang chủ, tìm kiếm, yêu thích, theo dõi, nhắc mở bán, chính sách hoàn tiền minh bạch, quyền chọn khi bị hoãn |

## 5. Đối tượng sử dụng

Theo đặc tả v2 (M02): ROLE-01 Guest, ROLE-02 Customer, ROLE-03 Organizer, ROLE-04 Venue Manager, ROLE-07 Operator, ROLE-09 Admin. Phụ: ROLE-05 Staff (xem suất được phân công), ROLE-06 Accountant (báo cáo, phê duyệt khuyến mãi ngân sách lớn)/ROLE-08 Analyst (báo cáo), ROLE-10 Super Admin. Chi tiết: [roles-permissions.md](roles-permissions.md).

## 6. Chức năng chính

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-EVT-001 | Tạo sự kiện | Phase 1 |
| FEAT-EVT-002 | Chỉnh sửa sự kiện | Phase 1 |
| FEAT-EVT-003 | Sao chép sự kiện | Phase 1 |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 |
| FEAT-EVT-005 | Quản lý suất diễn | Phase 1 |
| FEAT-EVT-006 | Quản lý hạng vé | Phase 1 |
| FEAT-EVT-007 | Quản lý số lượng vé | Phase 1 |
| FEAT-EVT-008 | Thiết lập chính sách bán vé | Phase 1 |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 |
| FEAT-EVT-010 | Quản lý các đợt mở bán | Phase 1 |
| FEAT-EVT-011 | Duyệt sự kiện | Phase 1 |
| FEAT-EVT-012 | Công khai sự kiện | Phase 1 |
| FEAT-EVT-013 | Hoãn sự kiện | Phase 1 |
| FEAT-EVT-014 | Hủy sự kiện | Phase 1 |
| FEAT-EVT-015 | Kết thúc và lưu trữ sự kiện | Phase 1 |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 |
| FEAT-EVT-017 | Trang chủ và bộ sưu tập khám phá | Phase 1 |
| FEAT-EVT-018 | Tìm kiếm, lọc và sắp xếp sự kiện | Phase 1 |
| FEAT-EVT-019 | Yêu thích sự kiện và theo dõi ban tổ chức | Phase 1 |
| FEAT-EVT-020 | Đăng ký nhận thông báo mở bán | Phase 1 |
| FEAT-EVT-021 | Media và nội dung mô tả sự kiện | Phase 1 |
| FEAT-EVT-022 | Quản lý danh mục sự kiện | Phase 1 |
| FEAT-EVT-023 | Nghệ sĩ, diễn giả và nhà tài trợ | Phase 1 |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 |
| FEAT-EVT-028 | Loại vé: miễn phí, nhóm, thành viên, Early Bird | Phase 1 |
| FEAT-EVT-029 | Vé mời | Phase 1 |
| FEAT-EVT-030 | Quyền của vé: chuyển nhượng, hoàn vé, thời hạn sử dụng | Phase 1 |
| FEAT-EVT-031 | Loại đợt mở bán, quota theo đợt và chuyển vé còn lại | Phase 1 |
| FEAT-EVT-032 | Chương trình khuyến mãi và mã giảm giá | Phase 1 |
| FEAT-EVT-033 | Loại ưu đãi và đối tượng áp dụng | Phase 1 |
| FEAT-EVT-034 | Giới hạn lượt, ngân sách và điều kiện kết hợp mã | Phase 1 |
| FEAT-EVT-035 | Thống kê hiệu quả khuyến mãi | Phase 1 |

Đặc tả đầy đủ và bảng ánh xạ 84 gạch đầu dòng của đặc tả v2: [features.md](features.md).

## 7. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Venue (thông tin, địa chỉ, sức chứa tham chiếu) | Vẽ sơ đồ ghế, section/row/seat (MOD-03 MAP) |
| Event (14 trạng thái, tổng hợp trạng thái bán từ suất) và Performance | Trạng thái từng ghế, hold, đơn hàng (MOD-04 BKG) |
| Ticket tier, loại vé, quyền vé, giá niêm yết (kể cả theo suất), phân bổ tier lên section/row/seat; cấu hình khuyến mãi/voucher | Giá động, áp dụng mã và đếm lượt dùng voucher (MOD-07 PRC, Phase 4) |
| Số lượng bán & holdback (yêu cầu BKG khóa ghế lý do `QUOTA`/`PRODUCTION`) | Hàng đợi, lottery (MOD-05, MOD-16) — EVT chỉ bật cờ `queueEnabled`, `accessPolicyId` |
| Chính sách bán/hoàn tiền có phiên bản | Thực thi hoàn tiền, sổ cái (MOD-08 PAY) |
| Duyệt (qua engine MOD-01), công khai, hoãn, hủy, hoàn tiền (theo dõi), kết thúc, lưu trữ; vé mời; lịch địa điểm | Đổi ghế/đổi địa điểm cho vé đã bán (MOD-12 RCV); gửi thông báo (MOD-14) |
| Báo cáo bán vé tổng hợp theo sự kiện; thống kê khuyến mãi | Khung báo cáo/xuất dùng chung (MOD-11); dự báo, mô phỏng (MOD-11, MOD-19) |
| Danh mục công khai, trang chủ, tìm kiếm/lọc/sắp xếp, yêu thích, theo dõi, đăng ký mở bán | Gợi ý cá nhân hóa (MOD-18 REC); tra cứu audit (MOD-20) |

## 8. Input / Output

| Input | Output |
|---|---|
| Thông tin sự kiện, nội dung, suất, hạng, giá, chính sách, đợt mở bán, khuyến mãi, lịch địa điểm | `events`, `performances`, `ticket_tiers`, `tier_allocations`, `tier_quotas`, `sales_phases`, `event_policies`, `event_media`, `event_artists`, `event_sponsors`, `event_categories`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules`, `event_invitations`, `promotions`, `vouchers` |
| `seat_map_version` PUBLISHED (MAP) | Ánh xạ ghế → hạng vé cho BKG pre-materialize `performance_seats` |
| Kết quả duyệt từ engine MOD-01 (`identity.approval.*`) | Sự kiện `catalog.*` (submitted, approved, rejected, published, postponed, cancelled, refund_processing_started, completed, archived, performance.*, sales_phase.*, promotion.activated) |
| Sự kiện bán vé từ BKG/PAY/TKT/PRC | Báo cáo sự kiện và thống kê khuyến mãi (projection) |
| Hành động khách (yêu thích, theo dõi, đăng ký) | `event_favorites`, `event_follows`, `sale_subscriptions`; yêu cầu gửi thông báo tới MOD-14 |

## 9. Dependencies (tóm tắt)

Upstream: MOD-01 ACC (tổ chức ACTIVE, quyền, engine phê duyệt, hạng thành viên), MOD-03 MAP (seat map version, yêu cầu thay đổi sơ đồ), MOD-14 OPS (job scheduler). Downstream: MOD-04 BKG, MOD-05 WRM, MOD-06 SSA / MOD-15 GSO (tier, policy), MOD-16 FAE, MOD-07 PRC (cấu hình khuyến mãi, giá theo suất), MOD-14 (Notification Center), MOD-11 (khung báo cáo), MOD-08 PAY (refund policy, hủy → hoàn tiền), MOD-09 TKT (hủy → thu hồi vé), MOD-19 TWN, MOD-12 RCV. Chi tiết: [dependencies.md](dependencies.md).

## 10. Liên kết file con

| File | Nội dung |
|---|---|
| [features.md](features.md) | 35 feature đặc tả đầy đủ + ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận 37 permission × 10 role |
| [business-rules.md](business-rules.md) | BR-EVT-001..062 |
| [use-cases.md](use-cases.md) | UC-EVT-001..024 |
| [user-stories.md](user-stories.md) | US-EVT-001..047 |
| [workflows.md](workflows.md) | WF-EVT-001..016 |
| [state-machine.md](state-machine.md) | Event (14 trạng thái), Performance, Sales Phase, Cancellation Request, Promotion, Invitation, Sale Subscription, Venue Schedule Entry |
| [data-model.md](data-model.md) | 26 bảng, ER, ràng buộc, transaction |
| [api-specification.md](api-specification.md) | API-EVT-001..091 (API-EVT-006, 007, 012 Deprecated) |
| [ui-ux.md](ui-ux.md) | SCR-EVT-001..026 (SCR-EVT-010 Deprecated) |
| [validations.md](validations.md) | Quy tắc kiểm tra theo tầng |
| [edge-cases.md](edge-cases.md) | EC-EVT-001..034 |
| [dependencies.md](dependencies.md) | Phụ thuộc, events |
| [test-cases.md](test-cases.md) | TC-EVT-001..123 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-EVT-001..064 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật đề xuất |

File thuật toán (`algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md`) **không áp dụng**: EVT không có thuật toán chuyên biệt (theo [06-modules/README.md](../README.md)); kiểm tra trùng lịch và phân giải tier là truy vấn/kiểm tra tuyến tính đơn giản.

## 11. Nguồn tham chiếu

[docs/README.md](../../README.md) · [domain-model.md §3.1–3.2](../../08-system-design/domain-model.md) · [business-invariants.md](../../03-business-analysis/business-invariants.md) · [role-overview.md](../../05-roles-permissions/role-overview.md) · [product-specification-v2.md](../../04-requirements/product-specification-v2.md) · [WF03 (WF-GEN-003)](../../07-workflows/wf03-event-creation-review.md) · [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md) · [WF06 (WF-GEN-006)](../../07-workflows/wf06-event-discovery.md) · [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md) · [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md) · mindmap gốc (đánh số cũ) M02

## Kiểm tra trước triển khai

Tổng hợp trạng thái bán theo D20. Đọc [quy tắc](business-rules.md), đối chiếu [chuyển trạng thái](state-machine.md) và chạy [ca kiểm thử](test-cases.md) theo chuỗi BR-EVT-031 → AC-EVT-058 → TC-EVT-115. Kiểm riêng Event và Performance. Không mở lại suất đã đóng. Đối chiếu kết quả liên module với [bảng nghiệm thu](../../07-workflows/README.md).

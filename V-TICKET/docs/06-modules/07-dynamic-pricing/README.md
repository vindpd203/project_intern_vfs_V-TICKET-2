# MOD-07 — Dynamic Pricing Engine (PRC)

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-07 |
| Mã | `PRC` |
| Tên (EN) | Dynamic Pricing Engine |
| Tên (VN) | Định giá vé động |
| Nhóm | C. Giá vé & tài chính |
| Mã cũ | MOD-09 `09-pricing-promotion` "Dynamic Pricing & Promotion" ([spec-v2-mapping §1](../../04-requirements/spec-v2-mapping.md#1-đánh-số-module)) |
| Nguồn yêu cầu | [Đặc tả v2 §IV M07](../../04-requirements/product-specification-v2.md#m07-dynamic-pricing-engine) (7.1 Pricing Configuration, 7.2 Dynamic Pricing, 7.3 Price Protection, 7.4 Pricing Analytics) — ánh xạ ở [features.md](features.md#ánh-xạ-đặc-tả-v2) |
| Roles chính (đặc tả) | Organizer, Accountant, Analyst, Admin; liên quan: Customer, Operator, Support Staff |
| Bounded Context | Pricing — xem [domain-model.md](../../08-system-design/domain-model.md) |
| Phase | **Phase 4** (Nghiệp vụ nâng cao); lát cắt tối thiểu ở **Phase 2**: bảng giá tĩnh theo hạng/khu, khóa giá trong hold, ảnh chụp giá vào đơn, áp voucher cơ bản ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Mindmap gốc (đánh số cũ) xếp "Dynamic Pricing, Promotion" vào P1/P2 — [v-ticket.md](../../mindmap/v-ticket.md) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chỉ có tài liệu |

## 1. Mô tả

PRC là nguồn duy nhất tính **giá niêm yết** (list price) của vé theo suất diễn × hạng vé × khu/hàng/ghế × đợt mở bán (kèm biến thể công khai: thành viên, nhóm, Early Bird) và **ưu đãi** áp dụng cho đơn. PRC tính giá phía server (INV-010), điều chỉnh giá động theo **chính sách định giá** đã được phê duyệt (tốc độ bán, thời gian tới sự kiện, lấp đầy, ghế còn lại, nhu cầu khu, giảm khu bán chậm) với giới hạn tăng giá và khoảng cách thay đổi, khóa giá khi tạo hold, chốt **ảnh chụp giá** bất biến vào đơn, hiển thị đủ phí trước thanh toán, ghi lịch sử giá và lý do append-only, áp voucher/khuyến mãi với bộ đếm an toàn đồng thời, và cung cấp phân tích: so sánh chính sách, dự báo doanh thu, mô phỏng, chuyển đổi theo giá.

Từ ADR-014, **cấu hình** khuyến mãi/voucher thuộc MOD-02 EVT §2.7 Promotion Management; PRC giữ phần **áp dụng** (kiểm tra điều kiện, tính giảm, ghi nhận lượt dùng, `pricing.voucher.redeemed`) — [spec-v2-mapping §5](../../04-requirements/spec-v2-mapping.md#5-khuyến-mãi-tách-quản-lý-và-áp-dụng).

## 2. Mục tiêu nghiệp vụ và vấn đề

| Vấn đề | PRC giải quyết bằng |
|---|---|
| "Chính sách bán dựa trên cảm tính" (mindmap gốc (đánh số cũ)) | Chính sách định giá có tham số, giới hạn, phê duyệt, lịch sử và lý do; mô phỏng trước khi áp dụng; mô phỏng hành vi lớn qua MOD-19 |
| Khu bán chậm, khu "nóng" bị định giá như nhau | Giá theo khu/hàng/ghế, điều chỉnh theo nhu cầu từng khu, giảm khu bán chậm có hysteresis |
| Khách thấy phí phát sinh ở bước cuối; giá đơn bị đổi sau khi mua | Chi tiết giá và phí trước thanh toán; ảnh chụp giá bất biến |
| Giá thay đổi khi khách đang thanh toán | Khóa giá theo hold (price lock) |
| Khách nghi ngờ "giá ảo", phân biệt giá | Giá trần/sàn, giới hạn tốc độ đổi giá, lịch sử công khai, **cấm định giá cá nhân hóa** |
| Voucher bị dùng vượt số lượng khi tải cao | Bộ đếm UPDATE có điều kiện, idempotent |
| Nhiều ưu đãi chồng chéo, tính sai | Luật stacking, nhóm loại trừ, tìm tổ hợp có giới hạn, tất định |

## 3. Đối tượng và giá trị

| Role | Giá trị |
|---|---|
| ROLE-03 Organizer | Tối ưu doanh thu có kiểm soát, chạy khuyến mãi |
| ROLE-06 Accountant | Duyệt giá trần/sàn và chính sách giá động (qua engine phê duyệt MOD-01); xem dự báo doanh thu, ảnh chụp giá |
| ROLE-02 Customer | Giá minh bạch, được giữ giá, tự động nhận ưu đãi tốt nhất |
| ROLE-09 Admin | Bước duyệt thứ hai cho chính sách vượt ngưỡng nền tảng; giám sát giá |
| ROLE-07 Operator | Đóng băng giá động khi sự cố |
| ROLE-08 Analyst | So sánh chính sách, chuyển đổi theo giá, dự báo, mô phỏng (dữ liệu tổng hợp) |

## 4. Chức năng (26 — 25 hiệu lực, 1 Deprecated)

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-PRC-001 | Quản lý bảng giá | Phase 4 (lát cắt Phase 2: giá tĩnh theo hạng) |
| FEAT-PRC-002 | Định giá theo tốc độ bán (nhu cầu) | Phase 4 |
| FEAT-PRC-003 | Định giá theo thời gian tới sự kiện | Phase 4 |
| FEAT-PRC-004 | Định giá theo tỷ lệ lấp đầy và số ghế còn lại | Phase 4 |
| FEAT-PRC-005 | Giá trần và giá sàn | Phase 4 |
| FEAT-PRC-006 | Khóa giá | Phase 4 (lát cắt Phase 2) |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Phase 4 |
| FEAT-PRC-008 | Áp dụng voucher và khuyến mãi (cấu hình → MOD-02) | Phase 4 (lát cắt Phase 2: voucher cơ bản) |
| FEAT-PRC-009 | Giá nhóm | Phase 4 |
| FEAT-PRC-010 | Flash Sale — **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| FEAT-PRC-011 | Giá Early Bird | Phase 4 |
| FEAT-PRC-012 | Giá thành viên | Phase 4 |
| FEAT-PRC-013 | Thực thi luật kết hợp ưu đãi | Phase 4 |
| FEAT-PRC-014 | Tìm tổ hợp ưu đãi phù hợp | Phase 4 |
| FEAT-PRC-015 | Giá theo khu vực, hàng ghế và từng ghế | Phase 4 (lát cắt Phase 2: giá theo khu) |
| FEAT-PRC-016 | Giá theo đợt mở bán | Phase 4 |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Phase 4 |
| FEAT-PRC-018 | Điều chỉnh giá theo nhu cầu từng khu vực | Phase 4 |
| FEAT-PRC-019 | Giảm giá khu vực bán chậm | Phase 4 |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) |
| FEAT-PRC-021 | Chi tiết giá và phí trước thanh toán | Phase 4 (lát cắt Phase 2) |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Phase 4 |
| FEAT-PRC-023 | Dự báo doanh thu | Phase 4 (baseline nội bộ; mô hình MOD-11 ở Phase 5) |
| FEAT-PRC-024 | Mô phỏng thay đổi giá | Phase 4 |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Phase 4 |
| FEAT-PRC-026 | Phê duyệt chính sách giá trước khi áp dụng | Phase 4 |

Lát cắt Phase 2: MOD-04 BKG (Phase 2) cần giá tính phía server (INV-010) → FEAT-PRC-001/015 (giá tĩnh theo hạng/khu), FEAT-PRC-006 (khóa giá), FEAT-PRC-020/021 (ảnh chụp giá, phí) và FEAT-PRC-008 (voucher cơ bản) triển khai ở dạng tối thiểu trước khi mở bán thật. Quyết định D-PRC-01 cũ đã được chốt bởi [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Bảng giá theo performance × ticket tier × khu/hàng/ghế × đợt, biến thể công khai, phiên bản | Định nghĩa hạng vé, ánh xạ ghế–hạng, đợt mở bán (MOD-02 EVT); hình học sơ đồ (MOD-03 MAP) |
| Chính sách giá động (strategy, giới hạn tăng, khoảng cách), phê duyệt qua engine MOD-01, trần/sàn, đóng băng | Engine phê duyệt và hộp duyệt chung (MOD-01 ACC); mô hình dự báo ML (MOD-11 AIM, Phase 5) |
| Khóa giá theo hold, báo giá | Tạo hold/đơn, tổng tiền đơn lưu ở `orders` (MOD-04 BKG) |
| Áp voucher/khuyến mãi, bộ đếm lượt và ngân sách (`pricing_usage_counters`), `voucher_redemptions` | Cấu hình khuyến mãi/voucher (MOD-02 §2.7); thu tiền, hoàn tiền (MOD-08 PAY) |
| Giải xung đột và tìm tổ hợp ưu đãi; ảnh chụp giá vào đơn; hiển thị phí trong báo giá | Tính phí dịch vụ (port `FeeCalculator` của MOD-08 — PRC chỉ gọi và hiển thị) |
| Lịch sử giá và lý do, phân tích (so sánh, chuyển đổi, dự báo, mô phỏng nhanh) | Giá bán lại (MOD-10 RSL); mô phỏng hành vi khách quy mô lớn (MOD-19 TWN, WF27); khung báo cáo/xuất file (MOD-11) |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| `performances`, `ticket_tiers` (sức chứa), `event_policies` (`order.max_tickets`), `sales_phases`, `promotions`/`vouchers` (chỉ đọc) | MOD-02 EVT |
| Zone, hàng, ghế của `seat_map_version` | MOD-03 MAP |
| Kết quả phê duyệt (`identity.approval.*`) | MOD-01 ACC |
| Phí theo item (`FeeCalculator`) | MOD-08 PAY |
| Dự báo doanh thu (tùy chọn) | MOD-11 AIM |
| Số ghế theo 8 trạng thái chuẩn (AVAILABLE, HELD, PAYMENT_PENDING, SOLD; loại khỏi bán: BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD) theo hạng/khu, tốc độ bán (tổng hợp) | MOD-04 BKG |
| Độ dài hàng đợi (tổng hợp) | MOD-05 WRM |
| Hạng hội viên | MOD-01 ACC |
| `booking.hold.*`, `booking.order.*` | MOD-04 BKG |

| Output | Đích |
|---|---|
| Giá hiện hành theo ghế, báo giá (kèm phí, `quoteHash`), khóa giá, ảnh chụp giá | MOD-04 BKG, Customer Portal, MOD-03 (tô màu giá trên sơ đồ) |
| Breakdown ưu đãi theo item | MOD-04 BKG (lưu `order_items`), MOD-08 PAY (hoàn tiền) |
| `pricing.price.changed`, `pricing.voucher.redeemed`, `pricing.policy.approved` | WebSocket, MOD-20 TTM, MOD-11 AIM |
| Bộ đếm sử dụng khuyến mãi (đọc qua port) | MOD-02 EVT |

## 7. Bộ tài liệu

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 (29 mục) + 26 feature (FEAT-PRC-001..026; 1 Deprecated) |
| [roles-permissions.md](roles-permissions.md) | PERM-PRC-001..030 (8 Deprecated), ma trận 10 role |
| [business-rules.md](business-rules.md) | BR-PRC-001..045 |
| [use-cases.md](use-cases.md) | UC-PRC-001..019 (3 Deprecated) |
| [user-stories.md](user-stories.md) | US-PRC-001..034 (2 Deprecated) |
| [workflows.md](workflows.md) | WF-PRC-001..011 (1 Deprecated), liên kết WF05, WF11, WF12, WF13, WF16, WF21, WF23, WF27 |
| [state-machine.md](state-machine.md) | Price Table, Price Lock, Promotion (Deprecated), Voucher Redemption, Pricing Policy, Price Adjustment |
| [data-model.md](data-model.md) | Bảng sở hữu: `price_tables`, `price_rules`, `price_history`, `price_locks`, `voucher_redemptions`, `pricing_policies`, `price_adjustments`, `pricing_usage_counters` (đề xuất); `promotions`, `vouchers` chuyển MOD-02 |
| [api-specification.md](api-specification.md) | API-PRC-001..037: 33 REST (11 Deprecated → 22 hiệu lực) + 4 service interface/consumer nội bộ (023, 024, 025, 037) |
| [ui-ux.md](ui-ux.md) | SCR-PRC-001..018 (4 Deprecated), trường Portal theo 6 portal |
| [validations.md](validations.md) | Validation theo tầng, §6 giá chi tiết, §7 chính sách, §8 phân tích |
| [edge-cases.md](edge-cases.md) | EC-PRC-001..028 |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, yêu cầu module khác |
| [test-cases.md](test-cases.md) | TC-PRC-001..087 (2 Deprecated; dự kiến, chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-PRC-001..057 (2 Deprecated) |
| [technical-design.md](technical-design.md) | Thiết kế đề xuất: Strategy + rule engine, ports |
| [algorithms.md](algorithms.md) | A1–A9: pipeline giá, khóa giá, bộ đếm, tổ hợp ưu đãi, chính sách theo điểm giá, phân giải giá ghế, biến thể, phân tích |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp |
| [benchmark-plan.md](benchmark-plan.md) | B-PRC-1..7 (chưa có kết quả) |

Không bỏ qua file chuẩn nào. Lý thuyết chung: [11-algorithms/dynamic-pricing.md](../../11-algorithms/dynamic-pricing.md).

## 8. Quyết định còn mở

| ID tạm | Câu hỏi | Đề xuất |
|---|---|---|
| D-PRC-01 | Giá cơ bản giai đoạn đầu nằm ở `price_tables` (PRC tối thiểu) hay cột giá trên `ticket_tiers` (EVT)? | **Đã chốt** bởi spec-v2-mapping §2: `price_tables` tĩnh, lát cắt Phase 2 của PRC |
| D-PRC-02 | Khóa giá và áp ưu đãi gọi in-process trong transaction của BKG hay qua event? | In-process cùng transaction (Modular Monolith, cùng PostgreSQL) |
| D-PRC-03 | Hoàn tiền toàn bộ có trả lại lượt voucher không? | Mặc định **không** (`restore_on_refund=false`), cấu hình theo khuyến mãi |
| D-PRC-04 | Có dùng tín hiệu dự báo của MOD-11 cho giá theo nhu cầu? | Phase 5, sau khi có mô hình được duyệt; Phase 4 dùng baseline EWMA |
| D-PRC-05 | Khung pháp lý về định giá động/công bố giá tại Việt Nam | Cần rà soát pháp lý trước khi bật FEAT-PRC-002 cho sự kiện thật |
| D-PRC-06 | Bộ đếm sử dụng khuyến mãi nằm ở PRC (`pricing_usage_counters`) hay cột trên bảng MOD-02? | PRC sở hữu bộ đếm (module chỉ ghi bảng mình sở hữu); cần cập nhật domain-model và MOD-02 |
| D-PRC-07 | Đề xuất chờ [MT-19](../../05-roles-permissions/role-overview.md), không kích hoạt mẫu duyệt hai bước (Accountant → Admin) cho chính sách giá | Khi `maxIncreaseRatioBp` > 2.000; cấu hình ở `approval_policies` của MOD-01 |

### Nghiệm thu lát cắt đầu tiên

Thử TC-PRC-001/002 trước khi ghép [API-PRC-023](api-specification.md) vào hold. Sửa giá sau khi khóa không đổi tổng cũ. Dùng cả hạng FREE, giảm 100% và khu đứng quantity 2. Chặn bật policy phê duyệt chưa khớp MT-19.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

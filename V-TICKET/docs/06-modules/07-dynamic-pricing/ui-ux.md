# UI/UX — MOD-07 Dynamic Pricing Engine (PRC)

> [design-principles.md](../../12-ui-ux/design-principles.md), [screen-inventory.md](../../12-ui-ux/screen-inventory.md). Tất cả: **Planned — ⬜ Not Started**.
> Trạng thái chung: Loading = skeleton; Error = `title` + mã lỗi + thử lại; Permission = 403/404 không lộ tài nguyên. Tiền hiển thị định dạng `1.500.000 ₫`, không số thập phân.

## 1. Danh sách

| SCR | Route | Portal | Roles | Features | APIs |
|---|---|---|---|---|---|
| SCR-PRC-001 | `/organizer/events/:eventId/performances/:performanceId/pricing` | Organizer Portal | ORG (xem: AC, AN, AD) | FEAT-PRC-001, 005, 009, 011, 012, 016 | API-PRC-001…004, 006, 007, 008 |
| SCR-PRC-002 | `/organizer/events/:eventId/performances/:performanceId/pricing/rules` | Organizer Portal | ORG | FEAT-PRC-002, 003, 004 — strategy động chuyển sang SCR-PRC-013; màn hình còn cho rule tĩnh | API-PRC-006, 007 |
| SCR-PRC-003 | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | Organizer Portal | ORG, AC (xem) | FEAT-PRC-007 | API-PRC-009, 031 |
| SCR-PRC-004 | `/organizer/events/:eventId/promotions` | — | — | **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| SCR-PRC-005 | `/organizer/events/:eventId/promotions/:promotionId` | — | — | **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| SCR-PRC-006 | `/finance/approvals/pricing/:approvalRequestId` (panel trong hộp duyệt của MOD-01) | Finance Portal | AC; AD (bước 2) | FEAT-PRC-005, 026 | API-PRC-002, 027, 034 |
| SCR-PRC-007 | `/checkout/:holdId` (panel "Giá và ưu đãi") | Customer Portal | CU | FEAT-PRC-006, 008, 013, 014, 021 | API-PRC-010 |
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | Customer Portal (công khai) | Tất cả | FEAT-PRC-001, 007, 009, 011, 012, 015, 016 | API-PRC-008, 009 |
| SCR-PRC-009 | `/me/vouchers` | — | — | **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| SCR-PRC-010 | `/ops/pricing` | Operations Center | OP | FEAT-PRC-002…004, 017 | API-PRC-008, 011, 012, 031 |
| SCR-PRC-011 | `/admin/promotions` | — | — | **Deprecated (ADR-014) → MOD-02 §2.7** | — |
| SCR-PRC-012 | `/organizer/pricing/policies` | Organizer Portal | ORG; AC (xem) | FEAT-PRC-017, 026 | API-PRC-026, 027 |
| SCR-PRC-013 | `/organizer/pricing/policies/:policyId` | Organizer Portal | ORG | FEAT-PRC-002…004, 017…019, 024, 026 | API-PRC-027…030, 034 |
| SCR-PRC-014 | `/organizer/pricing/performances/:performanceId/seat-prices` | Organizer Portal | ORG | FEAT-PRC-015, 018, 019 | API-PRC-006, 007, 008 |
| SCR-PRC-015 | `/organizer/pricing/analytics` | Organizer Portal | ORG, AC (xem) | FEAT-PRC-007, 022…025 | API-PRC-009, 031…035 |
| SCR-PRC-016 | `/ops/analytics/pricing` | Operations Center | AN, OP | FEAT-PRC-007, 022, 023, 024, 025 | API-PRC-031…035 |
| SCR-PRC-017 | `/finance/pricing` | Finance Portal | AC | FEAT-PRC-020, 023 | API-PRC-033, 036 |
| SCR-PRC-018 | `/me/orders/:orderId` (panel "Giá đã chốt") | Customer Portal | CU | FEAT-PRC-020 | API-PRC-036 |

Màn hình checkout (`/checkout/:holdId`) và chi tiết đơn (`/me/orders/:orderId`) thuộc MOD-04; SCR-PRC-007 và SCR-PRC-018 là **panel** do PRC định nghĩa nhúng vào đó. Hộp duyệt chung (`/finance/approvals`, `/admin/approvals`) thuộc engine phê duyệt MOD-01; SCR-PRC-006 là panel chi tiết đối tượng giá. Route theo 6 portal ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)).

## 2. Chi tiết

### SCR-PRC-001 — Bảng giá
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Bảng tier × (base, floor, ceiling, mode, giá hiện hành, phiên bản, trạng thái); drawer chỉnh sửa; timeline phiên bản |
| Components | MoneyInput (bước 1.000), BoundsBar (floor–base–ceiling trực quan), ModeToggle, VersionTimeline, ApprovalBadge |
| Actions | Tạo phiên bản, lưu, publish, sao chép từ performance khác |
| Validation | `floor ≤ base ≤ ceiling` realtime; ceiling ≤ 2× base |
| Disabled | Phiên bản ≠ DRAFT read-only; nút publish disabled + tooltip khi đang trong rate limit |
| Success | Toast "Đã công bố" hoặc "Đã gửi duyệt cho Kế toán" |
| Responsive | Desktop; tablet cuộn ngang bảng |

### SCR-PRC-002 — Quy tắc giá động
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Ba tab TIME / INVENTORY / DEMAND; phải: biểu đồ "giá dự kiến" (min/max theo rule, đường trần/sàn) |
| Components | SegmentTimeline (kéo thả đoạn, báo chồng lấn), StepTable, AlphaSlider (0–20%), PricePreviewChart |
| States | Empty: "Chưa có quy tắc — giá cố định"; Error: hiển thị đoạn chồng lấn màu đỏ |

### SCR-PRC-003 — Lịch sử giá (nội bộ)
Portal: Organizer Portal. Biểu đồ bậc thang theo tier + bảng thay đổi (lý do, hệ số, tín hiệu, actor/job); bộ lọc thời gian; tab "Đề xuất điều chỉnh" (API-PRC-031) hiển thị cả đề xuất bị bỏ qua kèm `outcome` và lý do; xuất qua khung báo cáo MOD-11. Empty: "Chưa có thay đổi giá".

### SCR-PRC-004 — Danh sách khuyến mãi (Deprecated)
Portal: — . **Deprecated (ADR-014) → MOD-02 §2.7.** Bản trước — bảng: tên, loại, trạng thái, hiệu lực, đã dùng/giới hạn, ngân sách đã dùng; lọc theo loại/trạng thái; nút tạo mới. Empty: "Chưa có khuyến mãi".

### SCR-PRC-005 — Trình soạn khuyến mãi (Deprecated)

> **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Giữ để truy vết.

| Mục | Nội dung |
|---|---|
| Portal | — (Deprecated → MOD-02) |
| Layout | Bước 1 loại → Bước 2 lợi ích (form động theo loại) → Bước 3 phạm vi (performance, tier) → Bước 4 giới hạn (thời gian, số lượng, ngân sách, mỗi user) → Bước 5 cộng dồn (stackable, nhóm loại trừ) → Xem trước "khách sẽ thấy" |
| Components | PromotionTypePicker, BenefitEditor, GroupTierEditor, ExclusivityGroupSelect (gợi ý nhóm đã dùng), VoucherBatchPanel (phát mã, tải CSV) |
| Validation | [validations.md](validations.md) §3; cảnh báo vàng khi vượt ngưỡng duyệt ("Sẽ cần Kế toán duyệt") |
| Disabled | ACTIVE: chỉ cho rút ngắn thời gian/giảm giới hạn |

### SCR-PRC-006 — Chi tiết phê duyệt giá (panel trong hộp duyệt MOD-01)
| Mục | Nội dung |
|---|---|
| Portal | Finance Portal |
| Layout | Danh sách chờ duyệt do MOD-01 cung cấp; khi chọn request có `subjectType` `PRICE_TABLE`/`PRICING_POLICY`, panel PRC hiển thị: diff so với bản trước, dải giá có thể (min/max) theo strategy, giới hạn tăng, khoảng cách, kết quả mô phỏng gần nhất (`last_simulation`), lý do thay đổi |
| Actions | Duyệt; Từ chối (bắt buộc lý do) — nút thuộc MOD-01 |
| Permission | Mục do chính mình gửi: MOD-01 ẩn nút duyệt + ghi chú "Không thể tự duyệt" |
| States | Loading skeleton; Error panel kèm mã lỗi; request đã xử lý → chỉ đọc |

### SCR-PRC-007 — Panel giá và ưu đãi ở checkout
| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Layout | Danh sách vé (ghế, list price đã khóa, nguồn giá: khu/hàng/ghế, nhãn biến thể "Giá nhóm"/"Early Bird"/"Thành viên", đợt mở bán, giảm), ô nhập mã (≤ 3), danh sách ưu đãi tự động (bỏ chọn được), **từng dòng phí** (phí dịch vụ, phí nền tảng — từ MOD-08), dòng tổng: tạm tính, giảm, phí, tổng |
| States | Đang tính: shimmer trên cột giảm; mã bị loại: dòng cảnh báo kèm lý do ("Không dùng chung với Đi nhóm tiết kiệm"); `PRC_PRICE_CHANGED` (khi giữ ghế): dialog so sánh giá cũ/mới, nút "Đồng ý giá mới"; `PRC_QUOTE_STALE` (khi tạo đơn): dialog tổng cũ/mới, nút "Xác nhận tổng mới"; Disabled: nút thanh toán khi chưa tính được phí |
| Transparency | Nhãn "Giá động" + "Cập nhật lúc …" + link lịch sử giá (BR-PRC-007); nhãn "Giá đã được giữ đến hh:mm" |
| Accessibility | Thay đổi tổng tiền thông báo qua `aria-live` |
| Responsive | Mobile-first |

### SCR-PRC-008 — Bảng giá công khai
Portal: Customer Portal (công khai). Danh sách hạng + giá hiện hành + giá theo khu (dải min–max của hạng) + nhãn động/tĩnh + đợt mở bán hiện tại + biến thể (Early Bird còn N suất/đến ngày, giá nhóm từ N vé, giá thành viên theo hạng) + biểu đồ lịch sử công khai; ghế bị che tầm nhìn có nhãn và giá riêng. Realtime qua `price.changed`.

### SCR-PRC-009 — Voucher của tôi (Deprecated)
Portal: — . **Deprecated (ADR-014) → MOD-02 §2.7.** Bản trước: thẻ mã (copy), sự kiện áp dụng, hạn, còn lượt. Empty: "Bạn chưa có voucher".

### SCR-PRC-010 — Giám sát giá (Operations)
Portal: Operations Center. Bảng performance ON_SALE có tier DYNAMIC: giá hiện hành, lần đổi cuối, số lần đổi 24h, cờ tín hiệu lỗi, trạng thái đóng băng, chính sách `ACTIVE`, luồng `price.adjustment_recorded` realtime; nút đóng băng (dialog lý do ≥ 20 ký tự)/gỡ.

### SCR-PRC-011 — Giám sát khuyến mãi (Admin) (Deprecated)
Portal: — . **Deprecated (ADR-014) → MOD-02 §2.7.** Bản trước: danh sách toàn nền tảng, lọc theo tổ chức/loại/trạng thái, cờ bất thường (tỉ lệ dùng cao bất thường, giảm > 50%); hành động đình chỉ/tiếp tục có lý do.

### SCR-PRC-012 — Danh sách chính sách định giá
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Quản lý các phiên bản chính sách theo sự kiện/suất |
| Entry points | Menu "Giá" của Organizer Portal; SCR-PRC-001 ("Chính sách động") |
| Layout | Bảng: tên/phiên bản, phạm vi (sự kiện/suất), strategy bật, giới hạn tăng, trạng thái (`DRAFT`…`RETIRED`), hiệu lực, người gửi/duyệt; lọc theo trạng thái/suất |
| Actions | Tạo mới, sao chép, mở chi tiết |
| States | Empty: "Chưa có chính sách — giá đang cố định theo bảng giá"; Loading skeleton; Error kèm mã |
| Permission | AC chỉ xem; không thấy nút tạo |
| APIs | API-PRC-026, 027 |

### SCR-PRC-013 — Trình soạn chính sách định giá
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Trái: danh sách strategy (bật/tắt, form theo loại: bậc lấp đầy, bậc ghế còn lại, đoạn thời gian tới sự kiện, tốc độ bán, nhu cầu khu, giảm khu bán chậm); giữa: tham số chung (giới hạn tăng, bước, khoảng cách, chu kỳ, hiệu lực, lý do); phải: biểu đồ mô phỏng đường giá + số lần đổi + doanh thu ước tính (API-PRC-034) |
| Components | StrategyCard, StepTable, SegmentTimeline, CapSlider (giới hạn theo mức nền tảng), IntervalInput, SimulationChart, ApprovalStatusBanner |
| Actions | Lưu DRAFT, mô phỏng, gửi duyệt, rút yêu cầu, ngừng (có lý do) |
| Validation | [validations.md](validations.md) §7, realtime; cảnh báo "Cần thêm bước duyệt của Admin" khi giới hạn tăng > 2.000 bp |
| Disabled | Khác DRAFT: read-only; nút gửi duyệt disabled khi còn lỗi |
| Success | "Đã gửi duyệt cho Kế toán"; banner trạng thái theo kết quả MOD-01 |
| Responsive | Desktop; tablet xếp dọc |
| APIs | API-PRC-027…030, 034 |

### SCR-PRC-014 — Trình tô giá trên sơ đồ ghế
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Canvas 2D sơ đồ ghế (ADR-006) của phiên bản sơ đồ gắn suất, tô màu theo giá phân giải; bảng điều khiển: chọn khu/hàng/ghế (click, chữ nhật, lasso), nhập giá khu / chênh lệch hàng / giá ghế; lớp bản đồ nhiệt nhu cầu khu và khu bán chậm (chỉ đọc) |
| Components | SeatMapCanvas (dùng lại của MOD-03), PriceLegend, SelectionToolbar, PriceOverrideForm, ClampWarningList |
| Validation | §6; đếm số điều chỉnh ghế (≤ 5.000) |
| States | Loading theo khối khu; Error khi sơ đồ không tải được; ghế bị kẹp trần/sàn tô viền cảnh báo |
| Accessibility | Danh sách bảng tương đương cho người dùng bàn phím/trình đọc màn hình |
| APIs | API-PRC-006, 007, 008 (`view=seats`) |

### SCR-PRC-015 — Phân tích giá (Organizer)
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Tab: Lịch sử biến động (bậc thang theo điểm giá), So sánh chính sách, Chuyển đổi theo giá (cột theo dải + đường co giãn), Dự báo doanh thu (dải P10–P90), Mô phỏng |
| States | Cờ "Dữ liệu chưa đủ" trên chỉ số `insufficientData`; dự báo luôn gắn nhãn "Ước lượng" + phương pháp; `PRC_FORECAST_UNAVAILABLE` → thông báo và nút dùng baseline |
| Permission | AC xem, không chạy mô phỏng |
| APIs | API-PRC-009, 031…035 |

### SCR-PRC-016 — Phân tích giá (Operations Center)
Portal: Operations Center (`/ops/analytics`). Cùng tab như SCR-PRC-015 nhưng lọc theo nhiều tổ chức/sự kiện trong scope của Analyst; chỉ dữ liệu tổng hợp, không có ảnh chụp từng đơn. Xuất qua khung báo cáo MOD-11.

### SCR-PRC-017 — Giá và doanh thu (Finance)
Portal: Finance Portal. Dự báo doanh thu theo suất (API-PRC-033), tra cứu ảnh chụp giá của đơn theo mã đơn (API-PRC-036, có audit), liên kết tới hộp duyệt giá (SCR-PRC-006). Empty: "Chưa có dữ liệu bán".

### SCR-PRC-018 — Panel "Giá đã chốt" trong chi tiết đơn
Portal: Customer Portal. Với từng vé: giá niêm yết đã chốt, nguồn giá (khu/hàng/ghế, biến thể, đợt), ưu đãi, phần phí, số tiền đã trả; ghi chú "Giá này không thay đổi dù giá bán hiện tại thay đổi". Loading skeleton; Error kèm mã. API-PRC-036.

## 3. Điều hướng

```mermaid
flowchart LR
    PERF["Performance (MOD-02)"] --> S1["SCR-PRC-001 Bảng giá"]
    S1 --> S2["SCR-PRC-002 Rule tĩnh"]
    S1 --> S3["SCR-PRC-003 Lịch sử nội bộ"]
    S1 --> S14["SCR-PRC-014 Tô giá sơ đồ"]
    S1 --> S12["SCR-PRC-012 Chính sách"]
    S12 --> S13["SCR-PRC-013 Soạn chính sách"]
    S13 --> APR["Hộp duyệt MOD-01"]
    APR --> S6["SCR-PRC-006 Chi tiết duyệt giá"]
    ORGA["Organizer Portal"] --> S15["SCR-PRC-015 Phân tích giá"]
    FIN["Finance Portal"] --> S17["SCR-PRC-017 Giá và doanh thu"]
    PUB["Trang sự kiện"] --> S8["SCR-PRC-008 Giá công khai"]
    S8 --> MAP["Sơ đồ ghế MOD-03"]
    MAP --> CK["Checkout MOD-04"]
    CK --> S7["SCR-PRC-007 Panel giá và phí"]
    ME["Đơn của tôi MOD-04"] --> S18["SCR-PRC-018 Giá đã chốt"]
    OPS["Operations Center"] --> S10["SCR-PRC-010 Giám sát giá"]
    OPS --> S16["SCR-PRC-016 Phân tích giá"]
```

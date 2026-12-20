# Roles & Permissions — MOD-07 Dynamic Pricing Engine (PRC)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md); ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> **Admin / Super Admin không có quyền sửa giá đã khóa, sửa ảnh chụp giá đơn đã xác nhận, sửa `price_history`/`price_adjustments`, tăng lượt voucher vượt giới hạn hay đặt giá cho từng khách.** Không role nào vượt INV-010.

## 1. Ma trận Action × Role

Viết tắt: G=ROLE-01, CU=ROLE-02, ORG=ROLE-03, VM=ROLE-04, ST=ROLE-05, AC=ROLE-06, OP=ROLE-07, AN=ROLE-08, AD=ROLE-09, SA=ROLE-10.

| PERM | Action | G | CU | ORG | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-PRC-001 | Xem giá hiện hành công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-PRC-002 | Tạo bảng giá (DRAFT) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-003 | Sửa bảng giá DRAFT | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-004 | Công bố bảng giá | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-005 | Duyệt bảng giá (trần/sàn, DYNAMIC) qua engine phê duyệt MOD-01 | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PRC-006 | Quản lý rule giá tĩnh (khu/hàng/ghế, đợt mở bán, biến thể) | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-007 | Đóng băng / gỡ đóng băng giá động | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-PRC-008 | Xem lịch sử giá nội bộ | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-009 | Xem lịch sử giá công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-PRC-010 | Báo giá giỏ hàng | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-011 | ~~Tạo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-012 | ~~Sửa / gửi khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-013 | ~~Duyệt khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PRC-014 | ~~Đình chỉ / tiếp tục khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-PRC-015 | ~~Phát mã voucher~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-016 | Áp dụng voucher cho đơn của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-017 | ~~Xem voucher được gán cho mình~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-018 | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Organization | Allow | Allow |
| PERM-PRC-019 | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-020 | Quản lý giới hạn giá nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-PRC-021 | Tạo / sửa chính sách định giá (DRAFT) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-022 | Gửi duyệt / rút chính sách định giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-023 | Duyệt chính sách định giá (qua engine MOD-01) | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Conditional | Deny |
| PERM-PRC-024 | Ngừng (retire) chính sách định giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-025 | Xem chính sách định giá | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-026 | Xem điều chỉnh giá và lý do | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-027 | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-028 | Chạy dự báo doanh thu | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-PRC-029 | Chạy mô phỏng thay đổi giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization | Deny | Deny |
| PERM-PRC-030 | Xem ảnh chụp giá của đơn | Deny | Own | Organization | Deny | Conditional | Organization | Allow | Deny | Allow | Allow |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú: PERM-PRC-010/016 chỉ cấp cho `CUSTOMER` (PERM-PRC-017 Deprecated). Accountant/Analyst cấp nền tảng: Allow thay cho Organization. PERM-PRC-023 với Admin: chỉ là bước duyệt thứ hai khi chính sách vượt ngưỡng nền tảng (cấu hình `approval_policies` hai cấp ở MOD-01). PERM-PRC-030 với Staff: chỉ khi đang xử lý support case (MOD-09) của đơn thuộc sự kiện được phân công. PERM-PRC-011…015, 017…019: Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management — định nghĩa lại ở MOD-02, mã cũ không tái sử dụng.

## 2. Chi tiết permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | price | read | Tất cả | — | Bảng giá PUBLISHED, performance công khai | Chỉ list price, không lộ rule | Không | Không |
| PERM-PRC-002 | `price_table.create` | price_table | create | ORG | organization | Performance thuộc tổ chức, chưa `COMPLETED/CANCELLED` | — | Không | Có |
| PERM-PRC-003 | `price_table.update` | price_table | update | ORG | organization | Chỉ phiên bản `DRAFT` | Không sửa PUBLISHED (BR-PRC-027) | Không | Có |
| PERM-PRC-004 | `price_table.publish` | price_table | publish | ORG | organization | Phiên bản DRAFT hợp lệ; rate limit khi đang bán (BR-PRC-003) | — | **Có** khi bật DYNAMIC hoặc đổi trần/sàn (BR-PRC-013) | Có |
| PERM-PRC-005 | `price_table.approve` | price_table | approve | AC | organization / platform | Người duyệt ≠ người gửi | Không sửa nội dung, chỉ duyệt/từ chối | — | Có |
| PERM-PRC-006 | `price_rule.manage` | price_rule | manage | ORG | organization | Gắn phiên bản DRAFT | Tham số trong giới hạn nền tảng | Qua PERM-PRC-005 khi publish | Có |
| PERM-PRC-007 | `pricing.freeze` | pricing | freeze | ORG, OP, SA | organization / platform | `reason` bắt buộc; SA qua break-glass | Không đổi giá hiện hành, không đổi lock | Không | Có, mức cao |
| PERM-PRC-008 | `price_history.read` | price_history | read | ORG, AC, OP, AN, AD, SA | theo assignment | — | Chỉ đọc (append-only) | Không | Không |
| PERM-PRC-009 | `price_history.read.public` | price_history | read | Tất cả | — | Performance công khai | Chỉ thời điểm, giá, nhóm lý do | Không | Không |
| PERM-PRC-010 | `price_quote.create.own` | price_quote | create | CU | own | Đăng nhập | Rate limit 30/phút/user; không reserve | Không | Không |
| PERM-PRC-011 | `promotion.create` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion | create | ORG | organization | Event thuộc tổ chức | Trong giới hạn nền tảng | Không | Có |
| PERM-PRC-012 | `promotion.update` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion | update | ORG | organization | `DRAFT`; với `ACTIVE` chỉ: kết thúc sớm, giảm `quantityLimit`/`budget` không thấp hơn đã dùng | Không tăng lợi ích khi ACTIVE nếu chưa duyệt lại | Theo BR-PRC-026 | Có |
| PERM-PRC-013 | `promotion.approve` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion | approve | AC | organization / platform | Người duyệt ≠ người tạo/gửi | — | — | Có |
| PERM-PRC-014 | `promotion.suspend` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion | suspend | ORG, OP, AD | organization / platform | OP: nghi gian lận/sự cố; AD: vi phạm chính sách nền tảng; `reason` bắt buộc | Redemption `RESERVED` hiện có được giữ tới khi đơn kết thúc | Không | Có |
| PERM-PRC-015 | `voucher.issue` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | voucher | issue | ORG | organization | Promotion VOUCHER `SCHEDULED/ACTIVE` | ≤ 100.000 mã/lần | Không | Có |
| PERM-PRC-016 | `voucher.apply.own` | voucher | apply | CU | own | Đơn của chính mình, `PENDING_PAYMENT` đang tạo | Rate limit nhập mã 10/phút/user (chống dò mã) | Không | Có (lần thất bại) |
| PERM-PRC-017 | `voucher.read.own` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | voucher | read | CU | own | Mã được gán cho user | — | Không | Không |
| PERM-PRC-018 | `promotion_report.read` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion_report | read | ORG, AC, AN, AD, SA | theo assignment | — | Tổng hợp, không PII cho AN | Không | Không |
| PERM-PRC-019 | `promotion.read` — **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** | promotion | read | ORG, AC, OP, AN, AD, SA | theo assignment | — | — | Không | Không |
| PERM-PRC-020 | `pricing_policy.platform.manage` | pricing_policy | manage | SA | platform | Áp dụng cho phiên bản/promotion tạo **sau** thời điểm đổi | — | Không | Có |
| PERM-PRC-021 | `pricing_policy.manage` | pricing_policy | manage | ORG | organization | Suất diễn thuộc tổ chức; chỉ chính sách `DRAFT` | Tham số trong giới hạn nền tảng (BR-PRC-035, BR-PRC-036) | Qua PERM-PRC-023 trước khi áp dụng | Có |
| PERM-PRC-022 | `pricing_policy.submit` | pricing_policy | submit | ORG | organization | Chính sách `DRAFT` hợp lệ; rút được khi `PENDING_APPROVAL` | — | Tạo approval request ở MOD-01 | Có |
| PERM-PRC-023 | `pricing_policy.approve` | pricing_policy | approve | AC, AD | organization / platform | Kiểm tra bởi engine phê duyệt MOD-01; người duyệt ≠ người gửi; AD chỉ ở bước 2 khi vượt ngưỡng nền tảng | Không sửa nội dung, chỉ duyệt/từ chối | — | Có (MOD-01 + PRC) |
| PERM-PRC-024 | `pricing_policy.retire` | pricing_policy | retire | ORG | organization | Chính sách `APPROVED`/`ACTIVE`; `reason` ≥ 20 ký tự | Giá giữ ở mức hiện hành, không hoàn tác lịch sử | Không | Có |
| PERM-PRC-025 | `pricing_policy.read` | pricing_policy | read | ORG, AC, OP, AN, AD, SA | theo assignment | — | — | Không | Không |
| PERM-PRC-026 | `price_adjustment.read` | price_adjustment | read | ORG, AC, OP, AN, AD, SA | theo assignment | — | Chỉ đọc (append-only) | Không | Không |
| PERM-PRC-027 | `pricing_analytics.read` | pricing_analytics | read | ORG, AC, OP, AN, AD, SA | theo assignment | — | Chỉ dữ liệu tổng hợp, không PII | Không | Không |
| PERM-PRC-028 | `revenue_forecast.run` | revenue_forecast | run | ORG, AC, AN | theo assignment | Suất có bảng giá `PUBLISHED` | Rate limit 10/phút/user | Không | Không |
| PERM-PRC-029 | `price_simulation.run` | price_simulation | run | ORG, AN | theo assignment | — | Không ghi dữ liệu vận hành (BR-PRC-043); rate limit 10/phút/user | Không | Không |
| PERM-PRC-030 | `price_snapshot.read` | price_snapshot | read | CU, ORG, ST, AC, OP, AD, SA | own / organization / assigned / platform | CU: đơn của mình; ST: đơn trong support case được phân công | Chỉ đọc; ẩn dữ liệu cá nhân ngoài cần thiết | Không | Có (khi không phải chủ đơn) |

## 3. Separation of Duties

| Quy tắc | Áp dụng |
|---|---|
| Người đề xuất ≠ người duyệt (tương tự SOD-01) | PERM-PRC-005, PERM-PRC-023: engine phê duyệt MOD-01 chặn tự duyệt kể cả khi một người giữ cả ORG và AC; PRC kiểm tra lại khi nhận kết quả |
| Không tự nâng quyền / không vượt invariant | Không có API sửa `price_history`, `price_adjustments`, `price_locks` đã tạo, ảnh chụp giá, bộ đếm `pricing_usage_counters` |
| Operator chỉ đóng băng, không cấu hình giá | PERM-PRC-007 (PERM-PRC-014 Deprecated) |
| Analyst chỉ đọc dữ liệu tổng hợp | PERM-PRC-027…029; không có PERM-PRC-030 (ảnh chụp từng đơn) |

# Stakeholders — V-TICKET 2.0

> Danh sách bên liên quan, mức quan tâm/ảnh hưởng và ma trận RACI cho các quyết định nghiệp vụ
> và quyết định dự án. Mã `SH-NN` chỉ dùng **nội bộ tài liệu này** (không phải prefix toàn cục).
> Role ứng dụng (ROLE-NN) theo [role-overview.md](../05-roles-permissions/role-overview.md).

## 1. Stakeholder Register

### 1.1. Bên liên quan của dự án (project)

| ID | Stakeholder | Vai trò trong dự án | Mối quan tâm chính | Kỳ vọng với tài liệu/sản phẩm |
|---|---|---|---|---|
| SH-01 | Nhóm phát triển (thực tập sinh) | Product Owner, BA, kiến trúc, phát triển, kiểm thử | Phạm vi khả thi theo Phase 0–5 (mốc MS-0..MS-5), kiểm chứng được 3 trụ cột | Tài liệu đủ chi tiết để code, PoC và benchmark |
| SH-02 | Mentor / Reviewer — anh Đạo | **Người giám sát dự án (project supervisor)**: review tài liệu, ADR, kết quả PoC, nghiệm thu milestone | Tính đúng đắn kỹ thuật, tính trung thực của số liệu, chất lượng tư duy thiết kế | Quyết định có bằng chứng (ADR), số liệu benchmark ghi rõ cấu hình máy |
| SH-03 | AI Coding Agent | Hỗ trợ viết tài liệu/code theo [AGENTS.md](../../../AGENTS.md) | Ngữ cảnh đầy đủ, quy ước mã rõ ràng | Không cần cung cấp lại toàn bộ ngữ cảnh mỗi phiên |

### 1.2. Bên liên quan nghiệp vụ (business)

| ID | Stakeholder | Role ứng dụng | Loại | Mối quan tâm chính | Module liên quan |
|---|---|---|---|---|---|
| SH-10 | Khách vãng lai | ROLE-01 GUEST | Người dùng cuối | Tìm sự kiện nhanh, biết còn ghế/giá | EVT, MAP |
| SH-11 | Khách hàng (lẻ, nhóm, cần tiếp cận, fan săn vé) | ROLE-02 CUSTOMER | Người dùng cuối | Mua được vé, ghế liền nhau, không mất tiền oan, được đối xử công bằng | BKG, WRM, SSA, PAY, TKT, RCV |
| SH-12 | Ban tổ chức sự kiện | ROLE-03 ORGANIZER | Khách hàng doanh nghiệp | Bán hết vé, ít ghế lẻ, mở bán ổn định, duyệt phương án phục hồi | EVT, GSO, TWN, RCV, PRC |
| SH-13 | Quản lý địa điểm | ROLE-04 VENUE_MANAGER | Đối tác | Sơ đồ ghế chính xác, khu bị che khuất/khu kỹ thuật được khóa | MAP, EVT |
| SH-14 | Nhân viên soát vé | ROLE-05 STAFF | Người vận hành hiện trường | Quét vé nhanh, rõ ràng hợp lệ/không, chạy được khi mạng yếu | TKT |
| SH-15 | Kế toán | ROLE-06 ACCOUNTANT | Kiểm soát tài chính | Hoàn tiền đúng, đối soát khớp, sổ cái cân bằng | PAY, TTM |
| SH-16 | Vận hành viên nền tảng | ROLE-07 OPERATOR | Nhân sự nền tảng | Giám sát giờ mở bán, phát hiện và xử lý sự cố | OPS, WRM, RCV, TTM |
| SH-17 | Chuyên viên phân tích | ROLE-08 ANALYST | Nhân sự tổ chức/nền tảng | Dữ liệu tổng hợp, mô phỏng tái lập, so sánh thuật toán | TWN, LAB, AIM, FRG |
| SH-18 | Quản trị viên | ROLE-09 ADMIN | Nhân sự nền tảng | Duyệt tổ chức/sự kiện, xử lý tranh chấp, quản lý người dùng | ACC, EVT, RSL |
| SH-19 | Quản trị cấp cao | ROLE-10 SUPER_ADMIN | Nhân sự nền tảng | Cấu hình hệ thống, role/permission, break-glass | ACC, OPS |
| SH-20 | Đội kỹ thuật hạ tầng | Ngoài RBAC ứng dụng | Nội bộ | CI/CD, database, backup, giám sát | OPS |
| SH-21 | Nhà cung cấp thanh toán (mô phỏng) | Hệ thống ngoài | Bên thứ ba | Callback/webhook đúng hợp đồng, idempotent | PAY |
| SH-22 | Nghệ sĩ / đơn vị biểu diễn | Không dùng hệ thống | Gián tiếp | Khán phòng lấp đầy, trải nghiệm khán giả tốt | — |
| SH-23 | Cơ quan quản lý (bảo vệ dữ liệu cá nhân, thuế/kế toán) | Không dùng hệ thống | Ràng buộc pháp lý | Tuân thủ quy định dữ liệu cá nhân và chứng từ | ACC, PAY |

## 2. Ma trận quan tâm / ảnh hưởng

```mermaid
quadrantChart
    title Interest vs Influence
    x-axis Low Influence --> High Influence
    y-axis Low Interest --> High Interest
    quadrant-1 Manage closely
    quadrant-2 Keep informed
    quadrant-3 Monitor
    quadrant-4 Keep satisfied
    Dev Team: [0.85, 0.95]
    Mentor: [0.9, 0.8]
    Customer: [0.45, 0.9]
    Organizer: [0.8, 0.9]
    Operator: [0.6, 0.85]
    Accountant: [0.55, 0.7]
    Venue Manager: [0.45, 0.6]
    Staff: [0.25, 0.6]
    Analyst: [0.3, 0.55]
    Admin: [0.65, 0.6]
    Super Admin: [0.75, 0.5]
    Payment Provider: [0.5, 0.3]
    Regulator: [0.7, 0.2]
    Artist: [0.2, 0.35]
```

| Nhóm | Stakeholder | Chiến lược |
|---|---|---|
| Manage closely (ảnh hưởng cao, quan tâm cao) | SH-01, SH-02, SH-12, SH-16, SH-18 | Review định kỳ theo milestone; mọi quyết định kiến trúc qua ADR; demo PoC |
| Keep informed (ảnh hưởng thấp, quan tâm cao) | SH-11, SH-13, SH-14, SH-15, SH-17 | Persona, journey, UAT kịch bản; phản hồi qua thông báo trong ứng dụng |
| Keep satisfied (ảnh hưởng cao, quan tâm thấp) | SH-19, SH-23 | Đáp ứng yêu cầu bảo mật, tuân thủ; báo cáo khi có thay đổi chính sách |
| Monitor | SH-21, SH-22 | Giữ hợp đồng tích hợp ổn định; theo dõi chỉ số lấp đầy |

## 3. RACI

**R** = Responsible (thực hiện) · **A** = Accountable (chịu trách nhiệm cuối/phê duyệt) · **C** = Consulted · **I** = Informed.

### 3.1. RACI dự án (giai đoạn tài liệu và PoC)

| Hoạt động | Nhóm phát triển | Mentor (anh Đạo) | AI Coding Agent |
|---|---|---|---|
| Xây dựng tài liệu nghiệp vụ, yêu cầu | A/R | C | R |
| Viết ADR, chốt quyết định kiến trúc | A/R | C | C |
| Thực hiện PoC-01..PoC-07 | A/R | C | R |
| Nghiệm thu mốc MS-0..MS-5 (Phase 0–5) | R | A | I |
| Báo cáo benchmark (ghi cấu hình máy) | A/R | C | I |
| Cập nhật PROGRESS.md, Worklog.md | A/R | I | R |

### 3.2. RACI nghiệp vụ (vận hành hệ thống)

Phù hợp với SOD-01..SOD-07 tại [role-overview.md §4](../05-roles-permissions/role-overview.md#4-separation-of-duties-sod).

| Hoạt động | Customer | Organizer | Venue Mgr | Staff | Accountant | Operator | Analyst | Admin | Super Admin |
|---|---|---|---|---|---|---|---|---|---|
| Tạo sự kiện, suất diễn, hạng vé | — | A/R | C | — | — | — | — | I | — |
| Duyệt sự kiện trước khi công bố (SOD-03) | — | I | — | — | — | — | — | A/R | — |
| Thiết kế và publish sơ đồ ghế | — | C | A/R | — | — | — | — | — | — |
| Mở/tạm dừng bán | I | A/R | — | — | — | C (tạm dừng khẩn cấp: R) | — | I | — |
| Cấu hình chính sách phân phối công bằng (SOD-07) | I | A/R | — | — | — | C | C | — | — |
| Mua vé, giữ ghế | A/R | I | — | — | — | — | — | — | — |
| Yêu cầu hoàn vé | A/R | I | — | — | C | — | — | — | — |
| Duyệt hoàn tiền vượt ngưỡng (SOD-01) | I | C | — | — | A/R | — | — | — | — |
| Check-in tại cổng | I | A | — | R | — | — | — | — | — |
| Báo cáo sự cố khu vực ghế | I | C | R | R | — | A/R | — | — | — |
| Lập phương án phục hồi (SOD-02) | — | C | C | — | C | A/R | C | — | — |
| Phê duyệt nghiệp vụ phương án phục hồi | I | A/R | — | — | — | I | — | — | — |
| Phê duyệt tài chính khi chi phí bồi hoàn vượt ngưỡng | — | C | — | — | A/R | I | — | — | — |
| Thực thi phương án đã duyệt | I | I | — | — | I | A/R | — | — | — |
| Phản hồi đề nghị phục hồi | A/R | I | — | — | — | I | — | — | — |
| Giao dịch bù trừ (SOD-06) | — | I | — | — | A (duyệt) | R | — | — | — |
| Chạy mô phỏng / benchmark | — | C | — | — | — | C | A/R | — | — |
| Gán role nền tảng ADMIN/SUPER_ADMIN (SOD-04) | — | — | — | — | — | — | — | I | A/R (two-person) |
| Xử lý tranh chấp bán lại | C | C | — | — | C | — | — | A/R | — |

## 4. Kênh giao tiếp

| Stakeholder | Kênh | Tần suất |
|---|---|---|
| Mentor (anh Đạo) | Review tài liệu, demo PoC, báo cáo tiến độ từ [PROGRESS.md](../../../PROGRESS.md) | Theo milestone / theo yêu cầu |
| Customer | Customer Portal `/`; Notification Center (in-app, email, SMS mô phỏng, push), WebSocket (`hold.expiring`, `queue.position_updated`); yêu cầu hỗ trợ `/me/support` | Theo sự kiện |
| Organizer, Venue Manager, Accountant | Organizer Portal `/organizer/...`, Finance Portal `/finance/...`; hộp phê duyệt theo portal (FEAT-ACC-029) | Hằng ngày khi có sự kiện mở bán |
| Staff | Staff Portal `/staff/...` (quét vé, ngoại lệ check-in, hỗ trợ khách) | Ngày diễn |
| Operator, Analyst | Operations Center `/ops/...`, cảnh báo giám sát, Notification Center (MOD-14) | Thời gian thực |
| Admin, Super Admin | Admin Portal `/admin/...` | Theo yêu cầu phê duyệt |

## 5. Liên kết

- [Business Requirements](business-requirements.md) · [User Personas](user-personas.md) · [BRD](../04-requirements/BRD.md)

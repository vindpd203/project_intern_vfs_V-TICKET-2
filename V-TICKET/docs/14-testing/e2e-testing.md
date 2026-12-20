# E2E Testing — V-TICKET 2.0

> **Dự kiến** — chưa thực thi. Công cụ: Playwright. Chạy trên stack Docker Compose (FE + BE + PostgreSQL, + Redis nếu ADR-008 chấp nhận) với seed tất định.
> E2E chỉ phủ **hành trình critical**; nhánh lỗi chi tiết thuộc unit/integration ([test-strategy §2](test-strategy.md)).
> Route theo 6 portal của đặc tả v2 ([sitemap](../12-ui-ux/sitemap.md)); cột "Phase" theo lộ trình 5 phase ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md)).

## 1. Hành trình critical

| # | Hành trình | Route chính | Role | Điểm kiểm tra | Module | Phase |
|---|---|---|---|---|---|---|
| J01 | Đăng ký → xác thực email (mô phỏng) → đăng nhập → refresh token | `/register`, `/login` | GUEST → CUSTOMER | Cookie refresh httpOnly; access token hết hạn được làm mới trong suốt | ACC | Phase 1 |
| J02 | Xem sự kiện → chọn suất → chọn 2 ghế trên canvas → giữ ghế → checkout → thanh toán mô phỏng thành công → xem vé QR | `/events`, `/checkout`, `/me/tickets` | CUSTOMER | Đồng hồ đếm ngược hold; đơn `PAID`; vé hiển thị QR | MAP, BKG, PAY, TKT | Phase 2 |
| J03 | Hold hết hạn trong lúc checkout | `/checkout` | CUSTOMER | Dùng `page.clock` tua 5 phút; modal hết hạn; ghế trở lại `AVAILABLE` trên trình duyệt thứ hai | BKG | Phase 2 |
| J04 | Hai khách cùng chọn một ghế | `/events/...` (2 browser context) | CUSTOMER ×2 | Một người giữ được; người kia nhận thông báo 409 và ghế đổi màu qua `seat.status_changed` | BKG | Phase 2 |
| J05 | Vào phòng chờ khi mở bán → được admit → mua | `/events/...` | CUSTOMER | Vị trí hàng đợi cập nhật (`queue.position_updated`); token admission dùng một lần | WRM | Phase 2 |
| J06 | Gợi ý ghế liền nhau cho nhóm 4 người | `/events/...` | CUSTOMER | Ghế gợi ý liền nhau, có giải thích | SSA, REC | Phase 3 |
| J07 | Organizer tạo sự kiện → gửi duyệt → Admin (không thuộc tổ chức) duyệt qua hộp phê duyệt → publish → mở bán | `/organizer/...`, `/admin/...` | ORGANIZER, ADMIN | Trạng thái `DRAFT → PENDING_REVIEW → APPROVED → PUBLISHED`; quyết định đi qua `approval_requests` (`EVENT_REVIEW`); Admin là thành viên tổ chức bị chặn (SOD-03) | EVT, ACC | Phase 1 |
| J08 | Venue Manager thiết kế sơ đồ → undo/redo → publish version | `/organizer/studio/...` | VENUE_MANAGER | Undo/redo đồng bộ revision; version `PUBLISHED` không sửa được (INV-008) | MAP | Phase 1 |
| J09 | Staff quét QR hợp lệ → quét lại cùng vé | `/staff/...` | STAFF | Lần 1 chấp nhận; lần 2 báo đã check-in kèm thời điểm/cổng | TKT | Phase 2 |
| J10 | Khách yêu cầu hoàn vé → Accountant duyệt → vé `REVOKED` | `/me/...`, `/finance/...` | CUSTOMER, ACCOUNTANT | Người tạo không tự duyệt (SOD-01); thông báo hoàn tiền xuất hiện ở chuông (Notification Center) | PAY, TKT | Phase 2 |
| J11 | Sự cố đóng khu ghế → Operator lập phương án → Organizer duyệt → Operator thực thi → khách chấp nhận ghế thay thế | `/ops/incidents/...`, `/organizer/...`, `/me/...` | OPERATOR, ORGANIZER, CUSTOMER | SOD-02; ghế thay thế `RECOVERY_HOLD` cho tới khi khách trả lời; vé cũ `VOIDED`, vé mới `ISSUED` chỉ sau khi khách chấp nhận (INV-011) | RCV, TKT | Phase 4 |
| J12 | Chạy mô phỏng với seed → xem kết quả → chạy lại cùng seed | `/ops/simulation/...` | ANALYST | Hai lần chạy cho kết quả giống nhau | TWN | Phase 5 |
| J13 | Khách tạo yêu cầu hỗ trợ kèm tệp → Operator phân công Staff → trao đổi → đóng và đánh giá | `/me/...`, `/ops/...`, `/staff/...` | CUSTOMER, OPERATOR, STAFF | Tệp đính kèm ở trạng thái chờ quét trước khi tải được; Staff chỉ thấy case của sự kiện được giao | TKT | Phase 2 |
| J14 | Thông báo gửi lỗi → Operator gửi lại → khách thấy thông báo trong hộp thư | `/ops/...`, `/me/...` | OPERATOR, CUSTOMER | Delivery `FAILED → PENDING → SENT`; không gửi trùng (TC-OPS-066, TC-OPS-075) | OPS | Phase 2 |

## 2. Quy ước

| Quy ước | Giá trị |
|---|---|
| Selector | `getByRole`, `getByLabel`, `data-testid` cho phần tử canvas overlay; không dùng CSS selector theo class |
| Canvas | Click theo tọa độ ghế lấy từ API layout của test seed (không dò pixel); kiểm trạng thái qua store/accessible list song song |
| Dữ liệu | Mỗi test tạo dữ liệu riêng qua API seed hoặc fixture; không phụ thuộc thứ tự chạy |
| Thời gian | `page.clock` cho countdown phía FE; clock BE điều khiển qua endpoint test-only (chỉ bật ở môi trường test) |
| Ổn định | Retry 0 trong CI để lộ flaky; test flaky bị cách ly và tạo task sửa |
| Bằng chứng | Trace + video khi fail, lưu artifact CI |
| Trình duyệt | Chromium mỗi đêm; Firefox, WebKit và viewport mobile (J02, J09) trước release |

## 3. Tiêu chí

Exit: 100% hành trình thuộc các phase đã phát hành pass 3 lần liên tiếp ([test-strategy §6](test-strategy.md)). Mỗi hành trình liên kết AC tương ứng trong `acceptance-criteria.md` của module để dùng lại cho UAT ([acceptance-testing](acceptance-testing.md)).

## 4. Liên kết

[user-journeys](../03-business-analysis/user-journeys.md) · [screen-inventory](../12-ui-ux/screen-inventory.md) · [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md) · [WF-GEN-019](../07-workflows/wf19-checkin.md) · [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md)

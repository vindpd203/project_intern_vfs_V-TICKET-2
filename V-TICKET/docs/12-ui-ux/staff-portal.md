# Staff Portal — V-TICKET 2.0

> Portal hiện trường của nhân viên soát vé (đặc tả v2 mục VIII: "Quét QR, kiểm vé, hỗ trợ"): chọn ca, quét QR, nhập mã thủ công, yêu cầu ngoại lệ check-in, hỗ trợ khách tại cổng, báo cáo sự cố hiện trường, xem sơ đồ suất được phân công.
> Màn hình chỉ **tham chiếu** bằng mã SCR — đặc tả gốc tại module. Tất cả: **⬜ Not Started (Planned)**. Prefix `/staff`; cây route: [sitemap §3.3](sitemap.md#33-staff-portal--staff). Module chính: [MOD-09 Ticket Issuance & Check-in](../06-modules/09-ticket-checkin/ui-ux.md) (Phase 2).
> Trước đặc tả v2 khu vực này là "Staff check-in app" mô tả trong operations-center; nay là portal riêng.

## 1. Mục đích

- Cho Staff check-in nhanh, đúng suất/cổng, **một tay, ngoài trời, mạng chập chờn**: kết quả quét đọc được trong một liếc mắt (màu toàn màn hình + biểu tượng ✓/✗ + chữ ≥ 40 px + âm thanh + rung — DP-05).
- Không cho Staff vượt quyền: Staff **không** duyệt ngoại lệ, không đổi ghế, không hoàn tiền (SOD-05, SoD của ngoại lệ check-in); chỉ báo cáo và chuyển cấp.
- Mobile-first (≥ 360 px), có thể đóng gói PWA (UI-OD-10).

## 2. Người dùng

| Role | Phạm vi | Ghi chú |
|---|---|---|
| ROLE-05 STAFF | Chỉ suất diễn/cổng **được phân công** (scope `Assigned`); assignment hết hạn sau suất + 24 giờ | Hết ca → danh sách trống, case hỗ trợ đang mở chuyển Operator |
| ROLE-04 VENUE_MANAGER, ROLE-03 ORGANIZER | Dùng route `/staff/incidents/new` (SCR-RCV-002) và preview sơ đồ khi có mặt tại địa điểm | Portal nhà là Organizer Portal |
| ROLE-07 OPERATOR | Không dùng Staff Portal; theo dõi cổng ở Operations Center (SCR-TKT-007) | — |

## 3. Cây điều hướng

Bốn tab lớn ở đáy màn hình: **Ca · Quét · Ngoại lệ · Hỗ trợ**; nút nổi "Báo sự cố".

- **Ca** `/staff` — SCR-TKT-004 (chọn ca, trạng thái kết nối)
- **Quét** `/staff/scan` — SCR-TKT-005
  - Nhập mã thủ công `/staff/scan/manual` — SCR-TKT-015
- **Ngoại lệ** `/staff/exceptions` — SCR-TKT-016 (mở từ màn hình đỏ của SCR-TKT-005)
- **Hỗ trợ** `/staff/support` — SCR-TKT-022
- **Sơ đồ suất** `/staff/performances/:performanceId/seat-map` — SCR-MAP-007 (preview, chỉ đọc; tìm ghế để hướng dẫn khách)
- **Báo sự cố** `/staff/incidents/new` — SCR-RCV-002 (Phase 4)

## 4. Màn hình (theo ID)

<!-- GEN:screens-Staff:start -->
**7 màn hình đang hiệu lực** (+0 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-MAP-007 | Preview | `/staff/performances/:performanceId/seat-map` | OR, VM, ST, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-TKT-004 | Chọn ca (Staff) | `/staff` | ST | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-005 | Quét vé (Staff) | `/staff/scan` | ST | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-015 | Nhập mã vé thủ công (Staff) | `/staff/scan/manual` | ST | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-016 | Ngoại lệ check-in (Staff) | `/staff/exceptions` | ST | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-022 | Hỗ trợ tại sự kiện (Staff) | `/staff/support` | ST | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RCV-002 | Báo cáo sự cố | `/staff/incidents/new` | OR, VM, ST, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
<!-- GEN:screens-Staff:end -->

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Check-in tại cổng | [WF-GEN-019](../07-workflows/wf19-checkin.md) | SCR-TKT-004 → SCR-TKT-005 (xanh/đỏ/vàng) → quét tiếp sau 1,5 s; không quét được → SCR-TKT-015 | 2 |
| Vé đã được sử dụng | [WF-GEN-020](../07-workflows/wf20-used-ticket-handling.md) | SCR-TKT-005 đỏ "ĐÃ SỬ DỤNG lúc … tại …" → "Yêu cầu ngoại lệ" SCR-TKT-016 (Organizer/Operator duyệt, `CHECKIN_EXCEPTION`) hoặc tạo case hộ khách SCR-TKT-022 | 2 |
| Hỗ trợ khách tại cổng, khiếu nại | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | SCR-TKT-022: nhận case `CHECKIN_ISSUE`/`TICKET_COMPLAINT`, trả lời, chuyển cấp (Operator truy vết bằng MOD-20) | 2 |
| Báo sự cố khu ghế | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | SCR-RCV-002 (mô tả, khu/ghế ảnh hưởng, ảnh) → Operator xác nhận ở SCR-RCV-003; Staff không đổi ghế (SOD-05) | 4 |

```mermaid
flowchart LR
    A["SCR-TKT-004 Chọn ca"] --> B["SCR-TKT-005 Quét QR"]
    B -->|"Hợp lệ"| B
    B -->|"Không đọc được QR"| C["SCR-TKT-015 Nhập mã"]
    C --> B
    B -->|"Đỏ, cho phép ngoại lệ"| D["SCR-TKT-016 Yêu cầu ngoại lệ"]
    D -->|"Chờ Organizer/Operator duyệt"| D
    B -->|"Khách cần hỗ trợ"| E["SCR-TKT-022 Hỗ trợ tại cổng"]
    B -->|"Khu ghế có sự cố"| F["SCR-RCV-002 Báo sự cố"]
```

## 6. Hộp phê duyệt

Staff Portal **không có** hộp phê duyệt và không có nút duyệt (SoD). Yêu cầu Staff gửi (`CHECKIN_EXCEPTION` qua SCR-TKT-016) được duyệt ở hộp của Organizer (SCR-ACC-029) hoặc Operator (SCR-ACC-030); Staff thấy trạng thái chờ/duyệt/từ chối và đồng hồ hết hạn 15 phút ngay trên SCR-TKT-016 (WS `checkin.exception_decided`).

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông thông báo | SCR-OPS-012 (dropdown; danh sách dạng panel) | Thông báo quan trọng cho ca (điều phối cổng, ngoại lệ được quyết định) đồng thời hiện thành **banner trong SCR-TKT-005** để Staff không phải mở chuông khi đang quét |
| Điều phối cổng | Banner SCR-TKT-005 | WS `checkin.dispatch_updated` ("Khu B chuyển sang cổng G3"), `checkin.gate_load_alert`; nút "Báo quá tải" |
| Hỗ trợ | SCR-TKT-022 | Hàng đợi case của suất được phân công, nút "Nhận", ghi chú nội bộ, chuyển cấp, "Tạo yêu cầu cho khách" (nhập/quét mã vé); `SupportThread` mobile một tay |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Empty | SCR-TKT-004: "Bạn chưa được phân công ca nào. Liên hệ ban tổ chức."; SCR-TKT-022 hết ca: danh sách trống + "Ca đã kết thúc, case đang mở đã chuyển Operator" |
| Kết quả quét | Xanh "HỢP LỆ"; đỏ với lý do tiếng Việt ngắn ("ĐÃ SỬ DỤNG", "SAI SUẤT DIỄN", "SAI SỰ KIỆN", "SAI CỔNG — dùng cổng G3", "QR HẾT HẠN", "VÉ ĐÃ BỊ THU HỒI", "NGOÀI GIỜ CHECK-IN"); vàng: hợp lệ kèm cảnh báo — **không dùng màu làm kênh duy nhất** |
| Mất mạng | Offline chưa bật: màn hình đỏ toàn phần "MẤT KẾT NỐI — không check-in"; offline bật (mở rộng Phase 2): viền cam "OFFLINE — đồng bộ sau", khóa khi gói dữ liệu > 30 phút; nhập mã thủ công không hỗ trợ offline |
| Khóa tạm | Nhập sai mã nhiều lần → "Tạm khóa nhập thủ công 5 phút" + đồng hồ |
| Permission | Ngoài ca (`/staff/scan` khi không có ca hiệu lực) → SCR-TKT-004 "Ca của bạn đã kết thúc"; suất không được phân công → 404 |
| Trạng thái ghế (preview) | Chế độ nội bộ 8 trạng thái theo scope được phân công ([design-system §2.2.1](design-system.md#221-chế-độ-nội-bộ--đủ-8-trạng-thái)); PII khách luôn che (`Ng*** V** A`) |

## 9. Chuyển đổi giữa các portal

- Staff Portal chỉ xuất hiện trong `PortalSwitcher` khi có assignment STAFF còn hiệu lực; đăng nhập trong ca luôn vào `/staff` ([navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc)).
- Staff tự mua vé dùng Customer Portal như khách thường; hold đang mở không ảnh hưởng ca soát vé.
- Venue Manager/Organizer kiêm Staff: switcher có cả Organizer và Staff; báo sự cố từ portal nào cũng tạo cùng một SCR-RCV-002.

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-10 | Tách Staff Portal thành PWA riêng (cài lên thiết bị soát vé) hay dùng chung SPA |
| UI-OD-32 | Chế độ offline check-in (gói dữ liệu cổng, giới hạn 30 phút) có bật trong Phase 2 hay để mở rộng sau — MOD-09 ghi là "Phase 2 mở rộng" |

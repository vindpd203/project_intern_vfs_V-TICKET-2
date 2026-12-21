# UI/UX — MOD-09 Ticket Issuance & Check-in (TKT)

> 24 màn hình dự kiến (**Planned**, chưa có wireframe) + mẫu vé PDF. React + TypeScript, TanStack Query, Zustand, Zod. Staff Portal là PWA tối ưu cho điện thoại cầm tay ngoài trời.
> Cột **Portal** theo 6 portal của đặc tả v2 ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)): Customer Portal `/`, Organizer Portal `/organizer`, Staff Portal `/staff`, Finance Portal `/finance`, Operations Center `/ops`, Admin Portal `/admin`.

## 1. Danh mục

| SCR | Route | Portal | Roles | Feature | APIs |
|---|---|---|---|---|---|
| SCR-TKT-001 | `/me/tickets` | Customer Portal | Customer | FEAT-TKT-001, 004, 014, 015 | API-TKT-001, 026, 029 |
| SCR-TKT-002 | `/me/tickets/:ticketId` | Customer Portal | Customer | FEAT-TKT-002, 003, 009, 013, 014, 016, 017 | API-TKT-002, 003, 004, 006, 009, 025, 026, 028 |
| SCR-TKT-003 | `/me/tickets/:ticketId/transfer` | Customer Portal | Customer | FEAT-TKT-010 | API-TKT-005 |
| SCR-TKT-004 | `/staff` | Staff Portal | Staff | FEAT-TKT-006, 012 | API-TKT-013 |
| SCR-TKT-005 | `/staff/scan` | Staff Portal | Staff | FEAT-TKT-005, 006, 007, 019, 020 | API-TKT-011, 012, 021, 022, 034, 042 |
| SCR-TKT-006 | `/organizer/performances/:performanceId/checkin` | Organizer Portal | Organizer, Venue Manager, Analyst | FEAT-TKT-011 | API-TKT-020, 039 |
| SCR-TKT-007 | `/ops/checkin` | Operations Center | Operator, Admin | FEAT-TKT-007, 011, 019, 020, 021 | API-TKT-016, 020, 036, 039, 040, 044, 056 |
| SCR-TKT-008 | `/organizer/performances/:performanceId/gates` (đổi từ `/organizer/venues/:venueId/gates` — cổng theo suất, ADR-014) | Organizer Portal | Organizer, Venue Manager | FEAT-TKT-012 | API-TKT-016, 037, 038 |
| SCR-TKT-009 | `/organizer/performances/:performanceId/staff` | Organizer Portal | Organizer | FEAT-TKT-012 | API-TKT-017, 018, 019 |
| SCR-TKT-010 | `/organizer/performances/:performanceId/tickets` | Organizer Portal | Organizer | FEAT-TKT-004, 008, 021 | API-TKT-010, 009, 008, 043 |
| SCR-TKT-011 | `/ops/tickets/:ticketId` | Operations Center | Operator, Admin | FEAT-TKT-004, 008, 009, 021 | API-TKT-024, 009, 007, 008, 043 |
| SCR-TKT-012 | `/admin/ticket-signing-keys` | Admin Portal | Super Admin | FEAT-TKT-002 | API-TKT-023 |
| SCR-TKT-013 | `/me/tickets/transfers` | Customer Portal | Customer | FEAT-TKT-010, 015 | API-TKT-029, 030, 031, 032 |
| SCR-TKT-014 | `/me/tickets/:ticketId/entry-guide` | Customer Portal | Customer | FEAT-TKT-016, 020 | API-TKT-027 |
| SCR-TKT-015 | `/staff/scan/manual` | Staff Portal | Staff | FEAT-TKT-018 | API-TKT-033 |
| SCR-TKT-016 | `/staff/exceptions` | Staff Portal | Staff | FEAT-TKT-019 | API-TKT-034, 035 |
| SCR-TKT-017 | `/organizer/performances/:performanceId/checkin-exceptions` | Organizer Portal | Organizer | FEAT-TKT-019 | API-TKT-036; API engine phê duyệt MOD-01 |
| SCR-TKT-018 | `/organizer/performances/:performanceId/gates/live` | Organizer Portal | Organizer, Venue Manager | FEAT-TKT-011, 020, 021 | API-TKT-039, 040, 041, 044 |
| SCR-TKT-019 | `/me/support` | Customer Portal | Customer | FEAT-TKT-026 | API-TKT-046 |
| SCR-TKT-020 | `/me/support/new` | Customer Portal | Customer | FEAT-TKT-022, 025 | API-TKT-045, 049 |
| SCR-TKT-021 | `/me/support/:caseId` | Customer Portal | Customer | FEAT-TKT-024, 026, 027 | API-TKT-047, 048, 049, 053, 054 |
| SCR-TKT-022 | `/staff/support` | Staff Portal | Staff | FEAT-TKT-022, 023, 024, 026 | API-TKT-045, 047, 048, 049, 050, 051, 052, 053 |
| SCR-TKT-023 | `/ops/support` | Operations Center | Operator, Admin (cấp 3), Analyst (chỉ thống kê) | FEAT-TKT-023, 024, 025, 026, 027 | API-TKT-047..053, 055; API-TTM-001 (MOD-20) |
| SCR-TKT-024 | `/finance/support` | Finance Portal | Accountant | FEAT-TKT-023, 024, 025, 026 | API-TKT-047, 048, 049, 050, 051, 052, 053; API-TTM-001 (MOD-20) |

## 2. Trạng thái chung

| Trạng thái | Quy ước |
|---|---|
| Loading | Skeleton; Staff app: chỉ báo nhỏ, không chặn camera |
| Empty | Câu hướng dẫn cụ thể ("Bạn chưa có vé nào cho sự kiện sắp tới") |
| Error | `title` + `code` từ problem+json; nút thử lại |
| Success | Toast; Staff: màn hình màu toàn phần + âm thanh + rung |
| Disabled | Tooltip lý do (ví dụ "Đã qua hạn chuyển nhượng 24 giờ trước giờ diễn") |
| Permission | 403 → trang không có quyền; Staff hết ca → về SCR-TKT-004 |
| Responsive | Customer/Staff: mobile-first ≥ 360 px; Organizer/Ops/Admin: desktop ≥ 1280 px |
| Accessibility | Kết quả quét không chỉ dựa vào màu: kèm biểu tượng ✓/✗ và chữ lớn; độ tương phản AA ngoài trời; QR có nút tăng độ sáng màn hình |

## 3. Chi tiết

### SCR-TKT-001 — Vé của tôi
| Mục | Nội dung |
|---|---|
| Layout | Nhóm theo suất diễn sắp tới / đã qua; thẻ vé: tên sự kiện, ngày giờ, khu-hàng-ghế, trạng thái (badge), nút mở |
| Data | API-TKT-001; WS `ticket.status_changed` cập nhật badge |
| States đặc thù | Vé vừa phát hành: badge "Mới"; vé bị thu hồi: hiển thị lý do ("Đã hoàn tiền"); vé đã chuyển: không hiển thị (ở lịch sử) |
| Tabs (đặc tả v2, FEAT-TKT-015) | "Sắp sử dụng" (mặc định) · "Đã sử dụng" · "Đã hủy" (vé `REVOKED` và vé đã chuyển đi, ghi "Đã chuyển cho Tr*** T** B") · "Đang chuyển nhượng" (vé `LOCKED` `TRANSFER`/`RESALE` + yêu cầu chuyển đến chờ chấp nhận, link SCR-TKT-013) · "Tất cả"; mỗi tab có số đếm; email lỗi: biểu tượng cảnh báo + "Gửi lại email" (API-TKT-026) |

### SCR-TKT-002 — Chi tiết vé + QR (tĩnh ký số Phase 2, động Phase 4)
| Mục | Nội dung |
|---|---|
| Layout | QR lớn ở giữa, viền chuyển động + đồng hồ đếm 60 s (chống ảnh chụp tĩnh); thông tin ghế, cổng gợi ý (từ `allowed_section_ids`), giờ mở cổng; nút "Tải PDF", "Chuyển nhượng", "Cấp lại vé" (menu phụ), lịch sử sở hữu |
| Data | Token 3 giờ (API-TKT-003) lưu IndexedDB; `serverTime` để tính offset đồng hồ |
| Actions | Cấp lại: hộp xác nhận "QR và PDF cũ sẽ không còn dùng được. Còn {n}/3 lần". Bổ sung đặc tả v2: "Người tham dự" (form tên/email, khóa sau hạn chót — API-TKT-025); "Gửi lại email vé" (API-TKT-026); "Hướng dẫn vào cửa" → SCR-TKT-014; "Yêu cầu hoàn vé" → kiểm tra API-TKT-028, đủ điều kiện mở SCR-PAY-004 (MOD-08), không đủ hiển thị lý do; "Tặng vé / Chuyển nhượng" → SCR-TKT-003; "Cần hỗ trợ?" → SCR-TKT-020 điền sẵn vé |
| Phase | Phase 2: QR tĩnh ký số (không đếm ngược); Phase 4: QR động với viền chuyển động và đồng hồ 60 s khi sự kiện bật `dynamic_qr_enabled` |
| States đặc thù | Offline: banner "Đang dùng mã đã tải trước (còn hiệu lực tới {giờ})"; `CHECKED_IN`: thay QR bằng "Đã vào cửa lúc {giờ} tại {cổng}"; `LOCKED`: "Vé đang niêm yết/chờ phương án phục hồi"; ghế bị khóa do sự cố: banner vàng hướng dẫn |

### SCR-TKT-003 — Chuyển nhượng
| Mục | Nội dung |
|---|---|
| Components | Ô email người nhận → kết quả tra (tên che) → tóm tắt: phí (từ MOD-08), số dư ví, số lần chuyển còn lại, hạn chót → checkbox xác nhận "Tôi hiểu vé hiện tại sẽ bị vô hiệu" → nút "Chuyển vé" |
| Validation | Email hợp lệ, không phải email của chính mình |
| States đặc thù | Thiếu số dư: link nạp ví (SCR-PAY-001 của MOD-08); qua cutoff: form disabled kèm giờ cutoff; hạng vé/loại vé bị cấm chuyển: form disabled kèm lý do từ chính sách. Cập nhật ADR-014: gửi thành công → vé chuyển sang tab "Đang chuyển nhượng" với "Chờ {tên che} chấp nhận tới {giờ}" và nút "Hủy yêu cầu"; chỉ biến khỏi danh sách khi người nhận chấp nhận |
| Components bổ sung | Ô lời nhắn tặng (≤ 200 ký tự); dòng "Người nhận cần chấp nhận trong {n} giờ, nếu không vé trở lại với bạn và phí được hoàn" |

### SCR-TKT-004 — Chọn ca (Staff)
| Mục | Nội dung |
|---|---|
| Components | Danh sách ca được phân công (suất diễn, cổng, hiệu lực tới); nút "Bắt đầu soát vé"; trạng thái kết nối; (Phase 2 mở rộng) nút tải gói offline nếu cổng bật offline |
| Empty | "Bạn chưa được phân công ca nào. Liên hệ ban tổ chức." |

### SCR-TKT-005 — Quét vé (Staff)
| Mục | Nội dung |
|---|---|
| Layout | Camera toàn màn hình; công tắc chế độ "Check-in" / "Chỉ kiểm tra"; bộ đếm ca (đã check-in tại cổng này); thanh trạng thái mạng |
| Kết quả | Xanh "HỢP LỆ — B-12-07 · VIP · Ng*** V** A"; Đỏ với lý do tiếng Việt ngắn: "ĐÃ SỬ DỤNG lúc 19:41 tại G2", "SAI SUẤT DIỄN", "SAI CỔNG — dùng cổng G3", "QR HẾT HẠN — yêu cầu khách mở lại ứng dụng", "VÉ ĐÃ BỊ THU HỒI", "NGOÀI GIỜ CHECK-IN"; Vàng: hợp lệ kèm cảnh báo ghế bị khóa |
| Hành vi | Tự sẵn sàng quét tiếp sau 1,5 s; chống quét lặp cùng QR trong 3 s ở phía client (server vẫn là nguồn chuẩn); mỗi lượt sinh `scanId` mới, retry giữ `scanId` |
| Bổ sung đặc tả v2 | Nút "Nhập mã" → SCR-TKT-015; màn hình đỏ có nút "Yêu cầu ngoại lệ" khi `exceptionAllowed=true` → SCR-TKT-016; thêm lý do "SAI SỰ KIỆN"; banner điều phối "Cổng này nhận thêm khu B tới 19:40" / "Khu B chuyển sang cổng G3" (WS `checkin.dispatch_updated`); nút "Báo quá tải" (API-TKT-042); cảnh báo quá tải WS `checkin.gate_load_alert` |
| States đặc thù | Mất mạng, offline chưa bật: màn hình đỏ toàn phần "MẤT KẾT NỐI — không check-in" + hướng dẫn; offline bật (Phase 2 mở rộng): viền cam "OFFLINE — đồng bộ sau", số lượt chờ đồng bộ, khóa khi gói > 30 phút |

### SCR-TKT-006 / SCR-TKT-007 — Dashboard check-in
| Mục | Nội dung |
|---|---|
| SCR-TKT-006 | Thẻ KPI (đã vào / tổng vé, %), biểu đồ đường theo bucket 5 phút, bảng theo cổng (lượt vào, từ chối, lượt quét cuối), phân bố lý do từ chối; cập nhật WS 5 s |
| SCR-TKT-007 | Như 006 cho nhiều suất đang diễn ra; cảnh báo trùng offline, cổng không có lượt quét > 10 phút; bật/tắt offline theo cổng (Operator). Bổ sung: tab "Ngoại lệ chờ duyệt" (API-TKT-036, duyệt qua engine MOD-01), tab "Tải cổng & điều phối" (API-TKT-039/040), tab "Quét bất thường" (API-TKT-044/056) |
| SCR-TKT-006 bổ sung | Cột tốc độ (lượt/phút) và % công suất theo cổng; tô đỏ cổng quá tải, link sang SCR-TKT-018 |
| Permission | Analyst: chỉ số tổng hợp, ẩn link sang danh sách vé |
| States đặc thù | Mất WS → poll 10 s, banner "Cập nhật định kỳ" |

### SCR-TKT-008 / SCR-TKT-009 — Cổng và phân công
| Mục | Nội dung |
|---|---|
| SCR-TKT-008 | Bảng cổng **của suất diễn**; nút "Đồng bộ từ danh mục cổng địa điểm" (API-TKT-037, `venue_gates` của MOD-02); form sửa (tên hiển thị, chọn section trên sơ đồ thu nhỏ hoặc danh sách, công suất lượt/phút); bật/tắt `ACTIVE`. Không có nút "Tạo cổng mới" — cổng mới thêm ở quản lý địa điểm (MOD-02) |
| SCR-TKT-009 | Chọn thành viên có thể làm Staff → cổng → lưu; bảng assignment (trạng thái, hiệu lực tới); nút thu hồi |
| Validation | Mã cổng `[A-Z0-9-]` 1–16; không phân công sau khi suất kết thúc + 24 h |

### SCR-TKT-010 — Danh sách vé suất diễn (Organizer)
| Mục | Nội dung |
|---|---|
| Components | Tìm theo `ticketRef`/mã đơn; lọc trạng thái/khu; bảng (ghế, hạng, chủ vé che, trạng thái, giờ check-in); drawer lịch sử sở hữu; nút "Thu hồi (gian lận)" với lý do bắt buộc |

### SCR-TKT-011 — Hỗ trợ vé (Ops)
| Mục | Nội dung |
|---|---|
| Components | Ô nhập `supportCaseId` bắt buộc trước khi xem (chọn từ case đang xử lý ở SCR-TKT-023); chi tiết vé, tab "Lịch sử xác thực" (API-TKT-043: thời điểm, cổng, phương thức QR/thủ công, kết quả, Staff che), lịch sử sở hữu, link timeline MOD-20; nút Cấp lại, Thu hồi (lý do) |

### SCR-TKT-012 — Khóa ký QR (Super Admin)
| Mục | Nội dung |
|---|---|
| Components | Danh sách `kid` + trạng thái + ngày; nút "Xoay khóa" (lý do), công tắc "Khóa bị lộ" với cảnh báo tác động (số vé bị tăng `qr_version`) và xác nhận hai bước |

### SCR-TKT-013 — Chuyển nhượng đến/đi (Customer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal · `/me/tickets/transfers` |
| Mục đích | Người nhận chấp nhận/từ chối vé được tặng; người chuyển theo dõi và hủy yêu cầu |
| Entry points | Thông báo "Bạn được tặng vé" (Notification Center), tab "Đang chuyển nhượng" của SCR-TKT-001 |
| Layout / Components | Hai tab "Được tặng cho tôi" / "Tôi đã gửi"; thẻ: sự kiện, suất, khu-hàng-ghế, người gửi/nhận (che), lời nhắn, đồng hồ còn lại; nút "Nhận vé" (xác nhận một bước), "Từ chối", "Hủy yêu cầu" |
| Data / APIs | API-TKT-029, 030, 031, 032; WS `ticket.transfer_updated` |
| States | Empty: "Không có yêu cầu chuyển nhượng nào"; hết hạn: thẻ xám "Đã hết hạn"; thành công nhận: chuyển tới SCR-TKT-002 của vé mới; lỗi 409: "Yêu cầu không còn hiệu lực" |
| Permission | Chỉ người nhận thấy nút Nhận/Từ chối; tài khoản bị khóa → 422 với hướng dẫn |
| Responsive | Mobile-first ≥ 360 px |

### SCR-TKT-014 — Hướng dẫn vào cửa & vị trí ghế (Customer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal · `/me/tickets/:ticketId/entry-guide` |
| Mục đích | Cho khách biết ghế ở đâu, vào cổng nào, mấy giờ mở cổng |
| Layout / Components | Sơ đồ thu nhỏ (Canvas 2D, chỉ đọc, ADR-006) tô sáng ghế + cổng khuyến nghị; thẻ "Cổng G2 — mở 18:00"; danh sách lưu ý (giấy tờ nếu vé định danh, tiện ích gần khu); banner vàng khi có điều phối đang hiệu lực; cảnh báo "Ghế hạn chế tầm nhìn" nếu có |
| Data / APIs | API-TKT-027; WS `checkin.dispatch_updated` không gửi tới khách — điều phối cập nhật khi mở trang/push của Notification Center |
| States | Suất chưa sinh cổng: "Cổng vào sẽ được cập nhật"; vé đã hủy: chuyển về SCR-TKT-002; offline: hiển thị bản đã lưu kèm thời điểm cập nhật |
| Accessibility | Thông tin cổng/ghế có dạng chữ, không chỉ dựa vào sơ đồ |

### SCR-TKT-015 — Nhập mã vé thủ công (Staff)
| Mục | Nội dung |
|---|---|
| Portal / Route | Staff Portal · `/staff/scan/manual` |
| Mục đích | Check-in khi không quét được QR (FEAT-TKT-018) |
| Layout / Components | Bàn phím chữ-số lớn, ô nhập tự chia nhóm 4 ký tự; bước 1 "Kiểm tra" → thẻ xem trước (khu-hàng-ghế chữ lớn, hạng, tên người tham dự che, trạng thái); bước 2 "Xác nhận đúng khách" → kết quả xanh/đỏ như SCR-TKT-005 |
| Validation | Chuẩn hóa chữ hoa, bỏ dấu cách/gạch; 26 ký tự `A–Z2–7` |
| States | Sai mã: "Không tìm thấy vé — kiểm tra lại mã" + đếm số lần còn lại; khóa: "Tạm khóa nhập thủ công 5 phút" + đồng hồ; mất mạng: không cho nhập (không hỗ trợ offline) |
| APIs | API-TKT-033 |

### SCR-TKT-016 — Ngoại lệ check-in (Staff)
| Mục | Nội dung |
|---|---|
| Portal / Route | Staff Portal · `/staff/exceptions` (mở từ màn hình đỏ của SCR-TKT-005) |
| Mục đích | Gửi và theo dõi yêu cầu ngoại lệ (FEAT-TKT-019) |
| Layout / Components | Form: lý do (chỉ các lý do được phép cho kết quả quét đó), ghi chú bắt buộc, checkbox "Đã đối chiếu giấy tờ" (bắt buộc với `QR_UNREADABLE`); danh sách yêu cầu của ca với trạng thái và đồng hồ hết hạn 15 phút |
| Data / APIs | API-TKT-034, 035; WS `checkin.exception_decided` |
| States | Chờ duyệt: vàng "Đang chờ BTC/Operator duyệt"; duyệt + check-in thành công: xanh toàn màn hình; duyệt nhưng vé đã vào ở cổng khác: đỏ "ĐÃ SỬ DỤNG lúc … tại …"; từ chối/hết hạn: đỏ kèm lý do và hướng dẫn tới quầy hỗ trợ |
| Permission | Không có nút duyệt trên Staff Portal (SoD) |

### SCR-TKT-017 — Duyệt ngoại lệ check-in (Organizer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Organizer Portal · `/organizer/performances/:performanceId/checkin-exceptions` (Operator dùng tab tương ứng ở SCR-TKT-007) |
| Mục đích | Người duyệt quyết định nhanh tại hiện trường |
| Layout / Components | Hàng đợi sắp theo thời gian còn lại; mỗi dòng: cổng, lý do, ghi chú của Staff, vé (khu-hàng-ghế, tên người tham dự che), lịch sử quét gần nhất của vé (API-TKT-043); nút "Duyệt"/"Từ chối" (lý do) gửi tới engine phê duyệt MOD-01 |
| Data / APIs | API-TKT-036, API-TKT-043; API của engine phê duyệt MOD-01; thông báo đẩy khi có yêu cầu mới |
| States | Empty: "Không có ngoại lệ chờ duyệt"; yêu cầu do chính mình tạo (nếu cũng giữ role Staff): nút duyệt bị ẩn |
| Responsive | Dùng được trên tablet/mobile (BTC đi lại tại địa điểm) |

### SCR-TKT-018 — Tải cổng & điều phối (Organizer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Organizer Portal · `/organizer/performances/:performanceId/gates/live` |
| Mục đích | Phát hiện cổng quá tải, điều phối khu sang cổng khác, xem quét bất thường (FEAT-TKT-020, 021) |
| Layout / Components | Lưới thẻ cổng: lượt/phút, % công suất (thanh màu), số vé chờ, cờ "Quá tải"; panel "Điều phối": chọn cổng nguồn → khu → cổng đích (gợi ý sẵn) → thời hạn → tùy chọn thông báo khách → xác nhận; danh sách điều phối đang hiệu lực với nút hủy; panel cảnh báo quét bất thường |
| Data / APIs | API-TKT-039 (snapshot), WS `checkin.stats_updated`, `checkin.gate_load_alert`, `checkin.anomaly_detected`; API-TKT-040, 041, 044 |
| Validation | Thời hạn 5–120 phút; cổng đích phải `ACTIVE`; không chọn khu đang có điều phối khác |
| States | Cổng không cấu hình công suất: "Chưa có công suất — chỉ nhận báo cáo thủ công"; mất WS → poll 10 s |
| Permission | Venue Manager: Conditional theo địa điểm; Analyst không truy cập (dùng SCR-TKT-006) |

### SCR-TKT-019 — Yêu cầu hỗ trợ của tôi (Customer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal · `/me/support` |
| Layout / Components | Danh sách case: mã, tiêu đề, loại, trạng thái (badge), cập nhật gần nhất, số tin chưa đọc; bộ lọc "Đang mở"/"Đã đóng"; nút "Tạo yêu cầu" |
| Data / APIs | API-TKT-046; WS `support.case_updated` |
| States | Empty: "Bạn chưa có yêu cầu hỗ trợ nào"; case quá hạn phản hồi: dòng chú thích "Đã chuyển cấp xử lý" |

### SCR-TKT-020 — Tạo yêu cầu / khiếu nại (Customer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal · `/me/support/new` (tham số `?ticketId=`/`?orderId=`/`?transferId=` để điền sẵn) |
| Layout / Components | Bước 1 chọn loại (thanh toán, vé, chuyển nhượng, hoàn vé, vào cửa, tài khoản, thông tin sự kiện, khác); bước 2 chọn đối tượng liên quan từ đơn/vé/giao dịch của khách (bắt buộc với khiếu nại); bước 3 tiêu đề, mô tả, đính kèm (kéo thả, xem trước ảnh) |
| Validation | Tiêu đề 5–150, mô tả 10–5.000 ký tự; tệp JPG/PNG/PDF ≤ 5 MB, ≤ 10 tệp |
| States | Trùng khiếu nại (409): "Bạn đã có yêu cầu SC-… cho đơn này" + link; thành công: hiển thị mã case và hạn phản hồi dự kiến |
| APIs | API-TKT-045, 049 |

### SCR-TKT-021 — Chi tiết yêu cầu (Customer)
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal · `/me/support/:caseId` |
| Layout / Components | Thanh tiến độ trạng thái; luồng tin nhắn (không có ghi chú nội bộ); ô trả lời + đính kèm; khi `RESOLVED`: tóm tắt giải quyết, nút "Mở lại" (trong 7 ngày) và form đánh giá 1–5 sao + nhận xét; nút "Rút yêu cầu" khi chưa được xử lý |
| Data / APIs | API-TKT-047, 048, 049, 053, 054; WS `support.case_updated` |
| States | `CLOSED`: chỉ đọc + "Tạo yêu cầu mới liên quan"; đã đánh giá: hiển thị điểm, không sửa |

### SCR-TKT-022 — Hỗ trợ tại sự kiện (Staff)
| Mục | Nội dung |
|---|---|
| Portal / Route | Staff Portal · `/staff/support` |
| Mục đích | Staff xử lý case của suất/cổng được phân công và tạo case hộ khách tại cổng (WF20) |
| Layout / Components | Hàng đợi của suất (case `CHECKIN_ISSUE`/`TICKET_COMPLAINT`), nút "Nhận"; chi tiết case dạng ngăn trượt: tin nhắn, ghi chú nội bộ, lịch sử xác thực của vé liên kết; nút "Chuyển cấp" (lý do), "Giải quyết"; nút "Tạo yêu cầu cho khách" (nhập/quét mã vé) |
| Data / APIs | API-TKT-045, 047, 048, 049, 050, 051 (tự nhận), 052, 053 |
| Permission | Chỉ case trong phạm vi Assigned; hết ca → danh sách trống và case đang mở chuyển Operator |
| Responsive | Mobile-first, dùng một tay |

### SCR-TKT-023 — Trung tâm hỗ trợ (Operations Center)
| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center · `/ops/support` (chi tiết `/ops/support/:caseId`) |
| Mục đích | Operator điều phối toàn bộ hàng đợi, gán, chuyển cấp, giải quyết; Admin xử lý cấp 3; thống kê mức hài lòng |
| Layout / Components | Bảng hàng đợi (lọc queue/category/priority/SLA quá hạn/người xử lý); chi tiết: ngữ cảnh đối tượng liên kết (đơn, payment, refund, vé, lịch sử sở hữu, lịch sử xác thực), nút "Mở timeline MOD-20" (API-TTM-001 lọc theo đơn/vé), tin nhắn + ghi chú nội bộ, chọn người xử lý, chuyển cấp, giải quyết (mã kết quả + tham chiếu như mã refund hoặc vé cấp lại); tab "Mức hài lòng" (API-TKT-055) |
| Data / APIs | API-TKT-047..053, 055; API-TTM-001 |
| Permission | Analyst chỉ thấy tab "Mức hài lòng"; Admin chỉ case cấp 3; mọi lượt mở case ghi audit |
| States | SLA sắp quá hạn: tô cam; quá hạn: đỏ + nhãn "Đã tự chuyển cấp" |

### SCR-TKT-024 — Khiếu nại thanh toán (Finance)
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal · `/finance/support` |
| Mục đích | Accountant xử lý khiếu nại thanh toán/hoàn tiền được định tuyến (BR-TKT-041) |
| Layout / Components | Hàng đợi Accountant của tổ chức/nền tảng; chi tiết case với ngữ cảnh payment/refund/ledger (link SCR-PAY-006 của MOD-08), "Mở timeline MOD-20"; hành động khắc phục mở màn hình của MOD-08 (không thực hiện trong TKT) rồi ghi tham chiếu vào case |
| Data / APIs | API-TKT-047, 048, 049, 050, 051, 052, 053; API-TTM-001 |
| Permission | Accountant Conditional theo tổ chức/nền tảng; không thấy case vé/chuyển nhượng không liên quan thanh toán |

## 4. Mẫu vé PDF (FEAT-TKT-003)

| Vùng | Nội dung |
|---|---|
| Đầu trang | Logo V-TICKET, tên sự kiện, ảnh banner (nếu có) |
| Thông tin | Suất diễn (ngày giờ theo Asia/Ho_Chi_Minh), địa điểm, cổng gợi ý, giờ mở cổng |
| Ghế | Khu – Hàng – Ghế (chữ lớn), hạng vé |
| Chủ vé | Tên che (`Ng*** V** A`); người tham dự (che) nếu khác chủ vé (FEAT-TKT-013) |
| Mã vé | `ticketRef` đủ 26 ký tự chia nhóm 4 (để Staff nhập thủ công — FEAT-TKT-018) |
| QR | QR tĩnh (≥ 35 mm, mức sửa lỗi M) hoặc ghi chú "Dùng QR động trong ứng dụng" nếu QR tĩnh bị tắt |
| Chân trang | Điều khoản: vé chỉ dùng một lần; vé cấp lại/chuyển nhượng làm vô hiệu bản in cũ |

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

### Soát vé khu đứng và lỗi quét

Thẻ vé đứng dùng tên khu, suất và cổng thay cho số ghế. Phân biệt từng vé bằng mã riêng. Verify chưa cho vào cửa. Chỉ báo thành công sau ACCEPTED. Khi REJECTED_ALREADY_CHECKED_IN, hiển thị chữ “Vé đã được sử dụng” kèm biểu tượng và hướng dẫn liên hệ trưởng cổng. Nếu mất kết nối khi gửi, giữ scanId để tra lại, không hiện thành công giả. Thử quét hai vé cùng khu và quét lại một vé tại cổng khác.

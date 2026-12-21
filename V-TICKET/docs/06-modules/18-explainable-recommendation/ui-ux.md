# UI/UX — MOD-18 REC

> Design system: [design-system.md](../../12-ui-ux/design-system.md); Customer portal: [customer-portal.md](../../12-ui-ux/customer-portal.md). Sơ đồ ghế Canvas 2D (ADR-006) do MOD-03 render; REC cung cấp panel và lớp đánh dấu phương án. Trạng thái mọi màn hình: **⬜ Not Started (Planned)**. Portal và route prefix theo [spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii); các prefix `/analytics`, `/studio`, `/simulation`, `/lab` đã bỏ.
> Nguyên tắc nội dung: tiếng Việt đơn giản, không dark pattern (không đếm ngược giả, không "X người đang xem"), luôn có lối chọn ghế thủ công.

## 1. Danh sách

| SCR | Tên | Portal | Route | Roles | API |
|---|---|---|---|---|---|
| SCR-REC-001 | Panel "Ghế gợi ý cho bạn" | Customer Portal | `/events/:eventSlug/performances/:performanceId/seats` (panel trong trang chọn ghế) | Customer, Guest | API-REC-004, 005, 006, 009, 010, 019; WS |
| SCR-REC-002 | Drawer "Vì sao gợi ý?" | Customer Portal | Cùng route, `?option=:optionId` | Customer, Guest | API-REC-007 |
| SCR-REC-003 | So sánh phương án | Customer Portal | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare?options=a,b,c` | Customer, Guest | API-REC-008, 009, 019 |
| SCR-REC-004 | Sở thích chỗ ngồi | Customer Portal | `/me/preferences/seating` (tab "Lịch sử gợi ý") | Customer | API-REC-001, 002, 003, 010, 018 |
| SCR-REC-005 | Preset trọng số | Operations Center (Analyst); Organizer Portal; Admin Portal | `/ops/analytics/recommendations/presets` (thay `/analytics/recommendation/presets` đã bỏ); duyệt: `/organizer/settings/recommendation-presets`, `/admin/settings/recommendation-presets` (quyết định duyệt ghi vào engine phê duyệt MOD-01) | Analyst; Organizer; Super Admin | API-REC-010–013 |
| SCR-REC-006 | Hiệu quả gợi ý | Operations Center; Organizer Portal | `/ops/analytics/recommendations/insights` (thay `/analytics/recommendation/insights` đã bỏ); Organizer: `/organizer/events/:eventId/recommendations/insights` | Analyst, Operator; Organizer | API-REC-014, 015, 016 |
| SCR-REC-007 | Điều khiển gợi ý | Operations Center; Organizer Portal | `/ops/performances/:performanceId/recommendation`; Organizer (trước mở bán): `/organizer/events/:eventId/performances/:performanceId/settings` | Operator, Super Admin; Organizer | API-REC-017, 014 |
| SCR-REC-008 | Thử tình huống (What-if) | Customer Portal | Cùng route trang chọn ghế, `?whatif=:scenario` (drawer) | Customer, Guest | API-REC-020, 009 |
| SCR-REC-009 | Nhật ký giải thích | Operations Center; Organizer Portal | `/ops/analytics/recommendations/explanation-logs`; Organizer: `/organizer/events/:eventId/recommendations/explanation-logs` | Analyst; Organizer | API-REC-021, 014 |

## 2. Chi tiết

### SCR-REC-001 — Panel gợi ý
| Mục | Nội dung |
|---|---|
| Entry | Trang chọn ghế sau khi qua phòng chờ; nút "Gợi ý cho tôi" |
| Layout | Desktop: panel phải 360 px cạnh Canvas; mobile: bottom sheet kéo lên. Phần đầu: số người (1–6), ngân sách, "Cho phép tách 2 hàng", chọn preset + "Tùy chỉnh ưu tiên" (6 thanh trượt, hiển thị %). Danh sách K thẻ: hạng, nhãn ghế (B-12…B-15), khu, tổng giá, điểm /100, tóm tắt 3 dòng `explanationSummary` (ví dụ "Ngồi liền nhau đủ 4 người · Thấp hơn ngân sách 400.000đ · Cách sân khấu 18m"), nút "Vì sao?", checkbox so sánh, nút "Chọn". Thanh công cụ: "Tính lại" (sau khi đổi thanh trượt/preset — API-REC-019), "Thử tình huống khác" (mở SCR-REC-008). Thẻ có nhãn "Từ What-if" khi `origin = WHAT_IF`; ghế bị che khuất tầm nhìn có biểu tượng cảnh báo kèm chữ |
| Tương tác sơ đồ | Hover/tap thẻ → highlight ghế trên Canvas và pan tới; số hạng hiển thị trên ghế |
| Realtime | Thẻ bị mất: hiệu ứng mờ 300 ms + nhãn "Vừa có người giữ" rồi được thay; `aria-live="polite"` đọc "Gợi ý đã cập nhật" |
| States | Loading: skeleton 5 thẻ (≤ 300 ms mục tiêu) · Empty (FEAT-REC-009): tiêu đề "Không tìm thấy N ghế phù hợp" + câu lý do chính từ `noResult.reasons` (ví dụ "Hạng VIP chỉ còn tối đa 3 ghế liền nhau", "Phương án rẻ nhất 5.400.000đ, vượt ngân sách 400.000đ") + nút relaxHints + nút kịch bản What-if gợi ý · Degraded: nhãn "Kết quả rút gọn do tải cao" · Disabled (503): "Gợi ý tạm thời không khả dụng — bạn vẫn có thể chọn ghế trên sơ đồ" · Error: thông báo + thử lại · Rate limited: "Vui lòng thử lại sau ít giây" · Closed: "Suất diễn tạm dừng bán" · Guest: thanh trượt ẩn, nút "Chọn" dẫn đăng nhập |
| Validation | Số người 1–6; ngân sách ≥ 0 số nguyên; nút Áp dụng disabled khi mọi thanh = 0 |
| Accessibility | Toàn bộ thao tác bằng bàn phím; danh sách là `listbox`; không chỉ dùng màu để chỉ hạng |

### SCR-REC-002 — Drawer giải thích
| Mục | Nội dung |
|---|---|
| Layout | Tổng điểm lớn ("Mức độ phù hợp 94/100") · Câu tóm tắt · Danh sách giải thích theo tiêu chí (`criteriaExplanations`, mỗi dòng có điểm đóng góp) · Khối "Ngân sách" (`budgetFit`) · "Điểm mạnh" (2 dòng) · "Đánh đổi" (1 dòng) · Dòng đối chiếu (`alternativeNote`) · Biểu đồ thanh ngang 6 tiêu chí (trọng số %, giá trị, điểm đóng góp; tổng = điểm hiển thị) · "So với phương án #1" nếu không phải hạng 1 · Disclaimer giá và "Gợi ý không giữ chỗ" |
| Ví dụ minh họa (spec v2 §18) | **Ghế B12 – B15 · Mức độ phù hợp 94/100** — Ngồi liền nhau đủ 4 người · Tổng giá 4.600.000đ · Thấp hơn ngân sách 400.000đ · Khoảng cách tới sân khấu 18m · Góc nhìn lệch 8° · Không tạo thêm ghế đơn lẻ. Dòng đối chiếu: "Phương án A12 – A15 gần sân khấu hơn 5m nhưng có giá cao hơn 600.000đ." (khi vượt ngân sách, ghi thêm số tiền vượt — BR-REC-027). *Số liệu minh họa, không phải kết quả đo.* |
| Accessibility | Danh sách tiêu chí là `<dl>`; điểm không chỉ thể hiện bằng màu; đơn vị đọc đầy đủ cho trình đọc màn hình ("18 mét", "8 độ") |
| States | Stale: banner "Phương án không còn trống" + nút "Xem phương án thay thế" · Expired: "Phiên gợi ý đã hết hạn" + nút tạo lại |

### SCR-REC-003 — So sánh
| Mục | Nội dung |
|---|---|
| Route | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare?options=a,b,c` — **tách khỏi** `/…/seats/compare` của SCR-SSA-003 (quyết định 20/12/2026, xử lý va chạm route, xem [screen-inventory §6.1](../../12-ui-ux/screen-inventory.md#61-route-trùng-chính-xác)): SCR-SSA-003 so sánh phương án của request MOD-06 (`requestId`), SCR-REC-003 so sánh phương án gợi ý có giải thích của MOD-18 (`options`, dùng được cho Guest). Việc gộp hai panel gợi ý vẫn là quyết định mở UI-OD-11 |
| Layout | 2–4 cột phương án; hàng: mini-map vị trí (khu, hàng, nhãn ghế), tổng giá, điểm, khoảng cách tới sân khấu (m), độ lệch góc (°), ghế lẻ phát sinh, 6 tiêu chí (ô tô đậm ô tốt nhất mỗi hàng), "Ưu điểm" / "Nhược điểm" mỗi cột, câu tóm tắt chênh lệch; nút "Chọn phương án này" mỗi cột. Khối "Điều chỉnh ưu tiên" (6 thanh trượt; Guest: chọn preset) + nút "Tính lại" (API-REC-019) giữ các cột đang so sánh, hiển thị mũi tên lên/xuống hạng |
| Responsive | Mobile: cuộn ngang, cột tiêu chí cố định |
| States | Cột stale mờ + nhãn (cả sau khi tính lại — EC-REC-020); 422 → quay lại panel với thông báo "Chọn 2–4 phương án"; đang tính lại: skeleton trong từng cột |

### SCR-REC-004 — Sở thích chỗ ngồi
| Mục | Nội dung |
|---|---|
| Layout | Form: số người mặc định, ngân sách/ghế, tách hàng, preset yêu thích, thanh trượt ưu tiên, khối "Nhu cầu hỗ trợ tiếp cận" có hộp đồng ý lưu dữ liệu nhạy cảm + giải thích mục đích; nút "Xóa hồ sơ" (xác nhận). Tab "Lịch sử gợi ý" (API-REC-018) |
| States | Chưa có hồ sơ: giá trị mặc định + "Bạn chưa lưu sở thích" · Conflict 409: "Hồ sơ đã được cập nhật ở thiết bị khác — tải lại?" · Success: toast "Đã lưu" |

### SCR-REC-005 — Preset trọng số
| Mục | Nội dung |
|---|---|
| Layout | Bảng preset (tên, scope, status, version, mặc định, người tạo, người duyệt) · Form tạo/sửa DRAFT (6 trọng số, xem trước tổng 100%) · Nút "Gửi duyệt" · Màn duyệt: so sánh với preset đang ACTIVE + kết quả đánh giá offline gắn kèm, nút Duyệt/Từ chối (lý do) |
| Permission states | Analyst không thấy nút Duyệt trên preset của mình; Organizer chỉ thấy preset tổ chức |

### SCR-REC-006 — Hiệu quả gợi ý
| Mục | Nội dung |
|---|---|
| Layout | Bộ lọc thời gian (≤ 90 ngày), sự kiện, preset · KPI: số phiên, tỷ lệ chọn, % degraded, p95 latency · Biểu đồ tỷ lệ chọn theo hạng · Đóng góp TB theo tiêu chí · Tab "Đánh giá offline": tạo, danh sách, kết quả |
| Bổ sung v2 | Biểu đồ phân bố lý do "không tìm được ghế" (`noResultReasonDistribution`), mức dùng What-if theo kịch bản và tỷ lệ chọn phương án What-if, tỷ lệ tính lại; liên kết sang SCR-REC-009 |
| States | `suppressed` → "Không đủ dữ liệu (< 50 phiên) để hiển thị an toàn" |

### SCR-REC-007 — Điều khiển gợi ý (Ops)
| Mục | Nội dung |
|---|---|
| Layout | Trạng thái hiện tại (ENABLED/DEGRADED_ONLY/DISABLED), metric realtime (req/s, p95, degradedRate, số phiên ACTIVE), lịch sử thay đổi; nút chuyển chế độ yêu cầu lý do |
| States | Xác nhận 2 bước khi DISABLED trong lúc `ON_SALE` |

### SCR-REC-008 — Thử tình huống (What-if)
| Mục | Nội dung |
|---|---|
| Entry | Nút "Thử tình huống khác" trên SCR-REC-001; nút What-if trong trạng thái Empty |
| Layout | 4 thẻ kịch bản: "Tăng ngân sách thêm 500.000đ", "Ngồi xa hơn để tiết kiệm", "Tách thành hai nhóm", "Suất diễn khác". Mỗi thẻ có tham số gọn (số bước tăng; dải khoảng cách; kích thước hai nhóm + "cùng khu"; chọn suất). Kết quả: dòng "Hiện tại" (hạng 1: điểm, giá, khoảng cách) và các dòng kết quả với chênh điểm, chênh giá, câu giải thích; nút "Xem trên sơ đồ"/"Chọn" (cùng suất) hoặc "Đi tới suất diễn" (khác suất) |
| Data | API-REC-020; phương án cùng suất được thêm vào panel với nhãn "Từ What-if" |
| States | Loading theo từng thẻ · Không tốt hơn: "Tăng thêm 500.000đ chưa có phương án điểm cao hơn 94/100" · Suất không tính kịp: "Chưa tính được" + liên kết mở suất · Lỗi 422: thông báo theo field · Disabled (503): "Thử tình huống tạm thời không khả dụng" · Guest: dùng được, chọn ghế cần đăng nhập |
| Validation | Bước tăng 1–3; hai nhóm tổng bằng số người; tối đa 5 suất |
| Responsive | Desktop: drawer phải 420 px; mobile: bottom sheet toàn màn |
| Accessibility | Thẻ kịch bản là nhóm radio; kết quả đọc bằng `aria-live="polite"` |
| Navigation | "Đi tới suất diễn" → `/events/:eventSlug/performances/:otherPerformanceId/seats` (qua phòng chờ MOD-05 nếu bật) |

### SCR-REC-009 — Nhật ký giải thích (Analyst/Organizer)
| Mục | Nội dung |
|---|---|
| Entry | Operations Center → Analytics → Gợi ý chỗ ngồi → "Nhật ký giải thích"; Organizer Portal → Sự kiện → Gợi ý chỗ ngồi |
| Layout | Bộ lọc: thời gian (≤ 90 ngày), sự kiện, suất diễn, loại bản ghi, mã lý do · Bảng: thời điểm, `subjectRef` (rút gọn), loại, điểm, mã lý do, kịch bản What-if, đã chọn/không, degraded · Biểu đồ phân bố mã lý do |
| Data | API-REC-021 (cursor), API-REC-014 cho KPI đầu trang |
| States | `suppressed` → "Không đủ dữ liệu (< 50 phiên) để hiển thị an toàn" · Empty: "Không có bản ghi trong khoảng đã chọn" · 404 khi sự kiện ngoài tổ chức · Loading skeleton bảng |
| Permission states | Không có cột người dùng, IP hay chi tiết tiếp cận; Organizer chỉ thấy sự kiện của tổ chức |
| Responsive | Desktop-first (Operations Center); mobile: chỉ xem danh sách rút gọn |

## 3. Điều hướng

Sự kiện → Suất diễn → (phòng chờ) → Trang chọn ghế (Canvas + SCR-REC-001) → SCR-REC-002/003/008 → "Chọn" → giữ ghế (BKG) → `/checkout`. Hồ sơ: `/me` → "Sở thích chỗ ngồi". Operations Center: `/ops/analytics/recommendations/...` (SCR-REC-005, 006, 009), `/ops/performances/...` (SCR-REC-007). Organizer Portal: `/organizer/...` (SCR-REC-005 duyệt, 006, 007, 009). Luồng đầu-cuối: WF09 (WF-GEN-009) [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md).

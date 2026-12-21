# UI/UX — MOD-10 Resale Marketplace (RSL)

> Route theo 6 portal ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)): Customer Portal `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`), Organizer Portal `/organizer/...`, Finance Portal `/finance/...`, Operations Center `/ops/...`, Admin Portal `/admin/...`. RSL không có màn hình ở Staff Portal (Staff chỉ thấy kết quả quét vé `VOIDED` của MOD-09). Trạng thái tất cả màn hình: **Planned**.
> Nguyên tắc chung: [design-principles.md](../../12-ui-ux/design-principles.md), danh mục: [screen-inventory.md](../../12-ui-ux/screen-inventory.md).

## 1. Danh mục màn hình

| SCR | Tên | Portal | Route | Roles | API |
|---|---|---|---|---|---|
| SCR-RSL-001 | Marketplace vé bán lại của suất diễn | Customer Portal | `/events/:eventSlug/performances/:performanceId/resale` | Guest, Customer | API-RSL-002 |
| SCR-RSL-002 | Chi tiết listing | Customer Portal | `/resale/listings/{listingId}` | Guest, Customer | API-RSL-003, 010 |
| SCR-RSL-003 | Đăng bán vé | Customer Portal | `/me/tickets/{ticketId}/resell` | Customer | API-RSL-001, 026 |
| SCR-RSL-004 | Listing & bán lại của tôi | Customer Portal | `/me/listings` (trước: `/me/resale`) | Customer | API-RSL-004, 005, 006, 013 |
| SCR-RSL-005 | Thanh toán mua lại | Customer Portal | `/checkout/resale/{transactionId}` | Customer | API-RSL-011, 012, 014 |
| SCR-RSL-006 | Chi tiết giao dịch & tranh chấp | Customer Portal | `/resale/transactions/{transactionId}` (trước: `/me/resale/transactions/{transactionId}`) | Customer | API-RSL-012, 016, 018, 025 |
| SCR-RSL-007 | Cấu hình resale & chuyển nhượng sự kiện | Organizer Portal | `/organizer/events/{eventId}/resale` | Organizer | API-RSL-007, 008, 023 |
| SCR-RSL-008 | Chính sách resale & chuyển nhượng nền tảng | Admin Portal | `/admin/resale/policy` | Super Admin | API-RSL-009 |
| SCR-RSL-009 | Hàng đợi tranh chấp | Admin Portal | `/admin/resale/disputes` | Admin | API-RSL-017, 024 |
| SCR-RSL-010 | Xử lý tranh chấp | Admin Portal | `/admin/resale/disputes/{disputeId}` | Admin | API-RSL-018, 019 |
| SCR-RSL-011 | Escrow & tranh chấp chờ duyệt | Finance Portal | `/finance/resale` | Accountant | API-RSL-015, 018, 023 |
| SCR-RSL-012 | Giám sát saga bán lại | Operations Center | `/ops/resale/sagas` | Operator | API-RSL-021, 022 |
| SCR-RSL-013 | Hàng đợi hồ sơ rủi ro đầu cơ | Admin Portal | `/admin/resale/risk-cases` | Admin, Super Admin | API-RSL-027, 030 |
| SCR-RSL-014 | Chi tiết hồ sơ rủi ro & tạm ngừng | Admin Portal | `/admin/resale/risk-cases/{caseId}` | Admin, Super Admin | API-RSL-028, 029 |
| SCR-RSL-015 | Dashboard chuyển nhượng nền tảng | Admin Portal | `/admin/resale` | Admin, Super Admin | API-RSL-031 |
| SCR-RSL-016 | Sàn vé bán lại (toàn sàn) | Customer Portal | `/resale` | Guest, Customer | API-RSL-002 |

## 2. Đặc tả

### SCR-RSL-001 — Marketplace suất diễn
| Mục | Nội dung |
|---|---|
| Mục đích | Tìm vé bán lại khi kênh chính hết vé |
| Entry | Trang suất diễn (nút "Vé bán lại" hiện khi resale bật); thông báo "Hết vé" của BKG |
| Layout | Trái: Canvas sơ đồ ghế (ghế có listing tô màu riêng, legend). Phải: bộ lọc (khu, hạng, khoảng giá, sắp xếp) + danh sách thẻ listing |
| Components | `SeatMapCanvas` (dùng lại MOD-03), `PriceRangeFilter`, `ListingCard` (ghế, giá, % so mệnh giá) |
| States | Loading: skeleton danh sách + sơ đồ mờ. Empty: "Chưa có vé bán lại cho suất này". Error: banner + thử lại. Disabled: nếu suất diễn qua cutoff — "Đã đóng bán lại". Realtime: listing chuyển `RESERVED` → thẻ mờ, nhãn "Đang có người mua" |
| Responsive | Mobile: danh sách trước, sơ đồ thu gọn mở bằng nút "Xem trên sơ đồ" |
| A11y | Danh sách là nguồn chính (sơ đồ Canvas có danh sách thay thế cho screen reader) |

### SCR-RSL-002 — Chi tiết listing
Hiển thị ghế, hạng, giá, mệnh giá, giải thích "Bạn sẽ nhận vé mới mang tên bạn; vé của người bán bị vô hiệu". Nút "Mua" → API-RSL-010. Guest → chuyển đăng nhập, quay lại. Lỗi `RSL_LISTING_NOT_AVAILABLE` → toast "Vé vừa có người mua" + quay về SCR-RSL-001. `RSL_BUYER_IS_SELLER` → nút ẩn với chính người bán ("Đây là vé bạn đang bán").

### SCR-RSL-003 — Đăng bán vé
| Mục | Nội dung |
|---|---|
| Inputs | Giá (VND, số nguyên, định dạng phân cách nghìn) |
| Data | Từ dry-run: mệnh giá, trần, phí %, payout ước tính, cutoff |
| Validation client | Zod: số nguyên, ≥ 10.000, ≤ trần; hiển thị lỗi inline "Tối đa 1.100.000 VND" |
| Actions | "Đăng bán" (disabled khi chưa tick điều khoản), "Hủy" |
| States | Vé không đủ điều kiện → màn hình giải thích **mọi** lý do lấy từ API-RSL-026 (đã check-in, sau cutoff, sự kiện không cho bán lại, đã đổi chủ đủ số lần, hạng vé/vé mời bị cấm, tài khoản đang bị hạn chế). Success → chuyển SCR-RSL-004 với toast |
| Khối "Điều kiện bán lại" (đặc tả v2) | Gọi API-RSL-026 `action=RESALE` khi mở trang: danh sách kiểm tra đạt/không đạt, số lần đã đổi chủ `x/y`, hạn chót đăng bán. Cùng component được màn hình chuyển nhượng/tặng của MOD-09 dùng với `action=TRANSFER`/`GIFT` |

### SCR-RSL-004 — Listing & bán lại của tôi
Tabs: Đang bán (sửa giá, ngừng bán) · Đã bán (payout dự kiến, ngày giải ngân, trạng thái giữ do tranh chấp/xét duyệt) · Đã mua (link vé mới) · Đã hủy/hết hạn (lý do) · Lịch sử (FEAT-RSL-014: lọc vai trò, trạng thái, khoảng thời gian; mỗi dòng mở SCR-RSL-006). Tài khoản bị hạn chế (FEAT-RSL-017) → banner "Tài khoản tạm thời không thể đăng bán/mua lại đến {ngày}", nút đăng bán ẩn. Nút "Ngừng bán" disabled khi `RESERVED` (tooltip "Có người đang thanh toán").

### SCR-RSL-005 — Thanh toán mua lại
Đồng hồ đếm ngược từ `reservationExpiresAt` (đồng bộ thời gian server). Chọn ví/thẻ mô phỏng. Sau khi gửi: trạng thái "Đang xử lý" chờ WebSocket `resale.transaction_updated`; fallback polling 3 s. Kết quả: thành công → "Vé mới đã có trong Vé của tôi"; thất bại còn thời gian → cho thử lại; hết giờ → "Hết thời gian giữ vé", nút quay lại marketplace. Nút "Hủy giao dịch" khi chưa thanh toán.

### SCR-RSL-006 — Chi tiết giao dịch & tranh chấp
Timeline (API-RSL-012 `timeline`): Đặt giữ → Đã thanh toán (escrow) → Đã chuyển vé → (Đang xét duyệt) → Đã giải ngân/hoàn; cập nhật realtime qua `resale.transaction_updated`. Nếu tranh chấp được chuyển từ yêu cầu hỗ trợ, hiển thị liên kết yêu cầu hỗ trợ (MOD-09). Nút "Báo vấn đề" khi trước `payoutReleaseAt` và chưa có tranh chấp mở → form (lý do, mô tả ≤ 2000, tệp bằng chứng). Hiển thị trạng thái tranh chấp, nút "Rút khiếu nại" khi `OPEN`.

### SCR-RSL-007 — Cấu hình resale sự kiện
Tab "Bán lại": toggle bật/tắt (cảnh báo khi tắt: "N listing đang hoạt động sẽ bị hủy"); ô ratio (slider + số, max = trần nền tảng); cutoff (phút); giới hạn mua/người. Tab "Chuyển nhượng" (FEAT-RSL-015): bật/tắt chuyển nhượng & tặng, số lần đổi chủ tối đa (max = trần nền tảng), hạn chót (giờ trước giờ diễn), chọn hạng vé bị cấm (multi-select từ hạng vé của sự kiện), checkbox "Cấm vé mời/nội bộ"; sau lưu hiển thị số listing hiện có thuộc hạng vừa cấm (giữ nguyên theo BR-RSL-040). Tab "Dashboard" (FEAT-RSL-018): KPI và biểu đồ theo ngày/tuần/tháng từ API-RSL-023, nút xuất qua khung báo cáo MOD-11. Permission state: Organizer tổ chức khác → trang 404 (không lộ tồn tại).

### SCR-RSL-008 — Chính sách nền tảng
Form các tham số nền tảng (gồm trần số lần chuyển nhượng, ngưỡng đầu cơ, bật/tắt tạm ngừng tự động, số ngày hạn chế mặc định); xác nhận hai bước (nhập lại giá trị ratio); sau lưu hiển thị danh sách sự kiện bị ảnh hưởng.

### SCR-RSL-009 / SCR-RSL-010 — Tranh chấp (Admin)
Danh sách lọc theo trạng thái, tuổi tranh chấp, số tiền. Chi tiết: thông tin giao dịch (masked PII), log quét vé, bằng chứng, lịch sử. Nút "Nhận xử lý" ẩn và hiển thị lý do khi vi phạm SoD. Form quyết định: outcome, số tiền (validate ≤ còn lại), ghi chú ≥ 20 ký tự; banner "Cần Kế toán duyệt" khi ≥ ngưỡng.

### SCR-RSL-011 — Escrow & duyệt (Accountant)
KPI: số dư escrow, chờ giải ngân, đang giữ do tranh chấp, cờ lệch đối soát. Bảng tranh chấp `PENDING_APPROVAL` (chỉ xem); nút "Mở hộp phê duyệt" dẫn tới hộp phê duyệt chung của engine MOD-01 — từ đặc tả v2 việc duyệt/từ chối diễn ra ở đó (BR-RSL-046), mục bị khóa nếu chính người dùng là resolver. Khối "Phí & giải ngân" theo kỳ từ API-RSL-023 (FEAT-RSL-018).

### SCR-RSL-012 — Giám sát saga (Operator)
Bảng giao dịch `stuck`/retry cao: bước, số lần retry, lỗi cuối, tuổi. Hành động: Retry bước, Bù trừ (chỉ hiện khi trước SWAP), Đánh dấu đã xem — đều yêu cầu lý do. Realtime qua `resale.saga_stuck`.

### SCR-RSL-013 — Hàng đợi hồ sơ rủi ro đầu cơ
| Mục | Nội dung |
|---|---|
| Mục đích | Admin thấy người dùng nghi đầu cơ, ưu tiên theo điểm |
| Entry | Menu Admin Portal "Bán lại → Rủi ro"; thông báo MOD-14; WebSocket `resale.risk_case_opened` |
| Layout | Bộ lọc (trạng thái, điểm tối thiểu, sự kiện, khoảng ngày) + bảng: người dùng (masked), điểm, tín hiệu chính (chip mã), nguồn, tuổi hồ sơ, số listing/giao dịch bị ảnh hưởng |
| Actions | "Tạo hồ sơ" (dialog: người dùng, lý do, liên kết yêu cầu hỗ trợ, ghi chú) → API-RSL-030 |
| States | Loading skeleton; Empty "Không có hồ sơ cần xem xét"; Error banner + thử lại; hồ sơ mới đẩy realtime lên đầu với nhãn "Mới" |
| Permission | Operator (Conditional) chỉ thấy hồ sơ gắn incident/support case, không có nút hành động; role khác → 404 |

### SCR-RSL-014 — Chi tiết hồ sơ rủi ro & tạm ngừng
| Mục | Nội dung |
|---|---|
| Data | API-RSL-028: điểm, danh sách tín hiệu kèm bằng chứng (liên kết tới listing/giao dịch; cảnh báo AIM/FAE chỉ hiển thị mã và điểm), phạm vi ảnh hưởng, lịch sử quyết định |
| Actions | `Tạm ngừng` (chọn mức hạn chế, hạn đến ngày), `Gỡ` (CLEAR), `Xác nhận đầu cơ` (CONFIRM) — đều yêu cầu ghi chú ≥ 20 ký tự và hộp xác nhận nêu rõ hệ quả (số listing bị hủy, giao dịch bị giữ/hoàn tiền) |
| Validation client | Zod: ghi chú 20..2000; `restrictedUntil` trong 365 ngày |
| States | Nút ẩn kèm lý do khi vi phạm SoD (Admin là một bên/thành viên tổ chức BTC); 409 version → "Hồ sơ vừa được cập nhật, tải lại"; sau hành động hiển thị kết quả `affected` |

### SCR-RSL-015 — Dashboard chuyển nhượng nền tảng
KPI: listing hoạt động, đã bán, trung vị và p90 tỷ lệ giá/mệnh giá, doanh thu phí, số lượt chuyển nhượng/tặng (MOD-09), tranh chấp mở, hồ sơ rủi ro mở. Biểu đồ theo ngày/tuần/tháng; bảng top sự kiện (API-RSL-031) với liên kết sang SCR-RSL-013 lọc theo sự kiện. Xuất CSV/Excel/PDF qua khung báo cáo MOD-11. Empty: "Chưa có giao dịch trong kỳ". Không hiển thị danh tính.

### SCR-RSL-016 — Sàn vé bán lại (toàn sàn)
| Mục | Nội dung |
|---|---|
| Mục đích | Người mua tìm vé bán lại mà chưa biết suất diễn cụ thể (đặc tả 10.2) |
| Layout | Thanh tìm kiếm (tên sự kiện/địa điểm) + bộ lọc (sự kiện, ngày diễn, khoảng giá) + lưới thẻ sự kiện: tên, địa điểm, suất gần nhất, số vé bán lại, giá thấp nhất. Chọn thẻ → SCR-RSL-001 của suất diễn |
| States | Loading skeleton; Empty "Hiện chưa có vé bán lại phù hợp"; Error banner; sự kiện hết listing biến mất khi làm mới |
| Responsive | Mobile: bộ lọc trong drawer |
| A11y | Thẻ là liên kết có nhãn đầy đủ (tên sự kiện, giá thấp nhất) |

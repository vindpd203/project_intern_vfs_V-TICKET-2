# UI/UX — MOD-08 Wallet & Payment (PAY)

> 26 màn hình dự kiến (**Planned**, chưa có wireframe): SCR-PAY-001..015 vòng 1, SCR-PAY-016..026 bổ sung theo đặc tả v2. Route theo 6 portal ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)): Customer Portal `/`, Organizer Portal `/organizer/...`, Finance Portal `/finance/...` (Accountant), Operations Center `/ops/...`, Admin Portal `/admin/...`. React + TypeScript, TanStack Query (server state), Zustand (UI state), Zod (validate form). Tiền hiển thị `1.250.000 ₫`, giờ theo `Asia/Ho_Chi_Minh`.
> Mọi màn hình có banner cố định **"Môi trường thanh toán giả lập — không dùng tiền thật"**.

## 1. Danh mục

| SCR | Route | Portal | Roles | Feature | APIs |
|---|---|---|---|---|---|
| SCR-PAY-001 | `/me/wallet` | Customer Portal | Customer | FEAT-PAY-001, 014 | API-PAY-001, 002, 036, 037 |
| SCR-PAY-002 | `/checkout/:orderId/payment` | Customer Portal | Customer | FEAT-PAY-002, 008, 016, 017 | API-PAY-004, 005, 019, 041, 042 |
| SCR-PAY-003 | `/me/transactions` | Customer Portal | Customer | FEAT-PAY-012 | API-PAY-003, 012, 043 |
| SCR-PAY-004 | `/me/orders/:orderId/refund` | Customer Portal | Customer | FEAT-PAY-005, 006, 020 | API-PAY-008, 013, 045, 046 |
| SCR-PAY-005 | `/finance/refunds` | Finance Portal | Accountant; Operator/Admin/Organizer dùng cùng màn hình nhúng tại `/ops/refunds`, `/admin/refunds`, `/organizer/refunds` (alias route trong portal của mình) | FEAT-PAY-005, 006, 012 | API-PAY-009, 012 |
| SCR-PAY-006 | `/finance/refunds/:refundId` | Finance Portal | Accountant (xem + liên kết hộp duyệt MOD-01); Operator/Admin/Organizer xem qua alias route | FEAT-PAY-005 | API-PAY-010, 011, 013 |
| SCR-PAY-007 | `/finance/refund-batches` | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches` | FEAT-PAY-007 | API-PAY-014, 035 |
| SCR-PAY-008 | `/finance/refund-batches/:batchId` | Finance Portal | Accountant; Operator qua alias `/ops/refund-batches/:batchId` | FEAT-PAY-007 | API-PAY-015, 016, 017, 018 |
| SCR-PAY-009 | `/finance/ledger` | Finance Portal | Accountant | FEAT-PAY-010 | API-PAY-022, 023, 024 |
| SCR-PAY-010 | `/finance/reconciliation` | Finance Portal | Accountant; Operator qua alias `/ops/reconciliation` | FEAT-PAY-011 | API-PAY-025, 026 |
| SCR-PAY-011 | `/finance/reconciliation/:runId` | Finance Portal | Accountant; Operator (xem) qua alias | FEAT-PAY-011 | API-PAY-026, 027, 028 |
| SCR-PAY-012 | `/finance/escrows` | Finance Portal | Accountant | FEAT-PAY-003, 004 | API-PAY-029, 030, 031 |
| SCR-PAY-013 | `/organizer/finance` | Organizer Portal | Organizer | FEAT-PAY-003, 012, 023, 024 | API-PAY-029, 007, 053, 055, 056 |
| SCR-PAY-014 | `/admin/fee-policies` | Admin Portal | Super Admin (sửa), Admin (xem) | FEAT-PAY-008 | API-PAY-020, 019 |
| SCR-PAY-015 | `/ops/payments` | Operations Center | Operator | FEAT-PAY-013, 018 | API-PAY-032, 033, 034, 030, 061, 062 |
| SCR-PAY-016 | `/finance/wallets` | Finance Portal | Accountant; Admin qua alias `/admin/wallets`; Operator (tra cứu có support case) qua `/ops/wallets` | FEAT-PAY-015 | API-PAY-038, 039, 040 |
| SCR-PAY-017 | `/checkout/:orderId/payment/:paymentId` | Customer Portal | Customer | FEAT-PAY-017, 018 | API-PAY-005, 041, 042 |
| SCR-PAY-018 | `/me/receipts/:receiptNo` | Customer Portal | Customer (Accountant/Organizer xem cùng component trong portal của mình) | FEAT-PAY-019 | API-PAY-043, 044 |
| SCR-PAY-019 | `/me/refunds/:refundId` | Customer Portal | Customer | FEAT-PAY-021, 006 | API-PAY-013 |
| SCR-PAY-020 | `/finance/dashboards/refunds` | Finance Portal | Accountant; Operator qua `/ops/refunds/dashboard`; Organizer (tổ chức mình) qua `/organizer/refunds/dashboard` | FEAT-PAY-021 | API-PAY-048 |
| SCR-PAY-021 | `/finance/ledger/rebuild` | Finance Portal | Accountant (platform) | FEAT-PAY-022 | API-PAY-049, 050, 022 |
| SCR-PAY-022 | `/finance/revenue` | Finance Portal | Accountant; Analyst (tổng hợp) qua `/ops/analytics/revenue` | FEAT-PAY-023 | API-PAY-053, 059 |
| SCR-PAY-023 | `/finance/settlements` | Finance Portal | Accountant | FEAT-PAY-024 | API-PAY-054, 055 |
| SCR-PAY-024 | `/finance/settlements/:settlementId` | Finance Portal | Accountant (Organizer xem qua tab Quyết toán của SCR-PAY-013) | FEAT-PAY-024 | API-PAY-056, 057, 058 |
| SCR-PAY-025 | `/finance/exports` | Finance Portal | Accountant (Organizer xuất doanh thu/quyết toán qua nút "Xuất" ở SCR-PAY-013) | FEAT-PAY-025 | API-PAY-059, 060 |
| SCR-PAY-026 | `/organizer/events/:eventId/cancellation-fee` | Organizer Portal | Organizer | FEAT-PAY-020 | API-PAY-046, 047 |

## 2. Trạng thái chung

| Trạng thái | Quy ước |
|---|---|
| Loading | Skeleton theo layout; nút hành động disabled; không spinner toàn trang |
| Empty | Minh họa + câu hướng dẫn cụ thể (ví dụ "Chưa có giao dịch. Nạp ví để bắt đầu mua vé.") |
| Error | Hiển thị `title` từ problem+json, mã `code` nhỏ bên dưới, nút "Thử lại" (giữ nguyên `Idempotency-Key` khi thử lại thao tác ghi) |
| Success | Toast + cập nhật dữ liệu qua invalidate query / WS |
| Disabled | Nút có tooltip lý do (ví dụ "Bạn là người tạo yêu cầu — SOD-01") |
| Permission | 403 → trang "Không có quyền" kèm role cần thiết; 404 cho tài nguyên Own không thuộc user |
| Responsive | Customer Portal: mobile-first (≥ 360 px). Finance Portal/Operations Center/Admin Portal/Organizer Portal: desktop ≥ 1280 px, bảng cuộn ngang trên tablet |
| Accessibility | Số tiền có `aria-label` đọc đầy đủ; trạng thái không chỉ bằng màu (kèm nhãn) |

## 3. Chi tiết màn hình

### SCR-PAY-001 — Ví của tôi
| Mục | Nội dung |
|---|---|
| Mục đích | Xem số dư, nạp tiền giả lập |
| Entry points | Menu tài khoản; link "Nạp thêm" ở SCR-PAY-002 khi thiếu số dư |
| Layout / Components | Thẻ số dư lớn; form nạp (ô số tiền, chip 100k/500k/1tr/5tr, select kịch bản — chỉ demo); 5 giao dịch gần nhất + link SCR-PAY-003 |
| Validation | 10.000–50.000.000, số nguyên; hiển thị số dư sau nạp dự kiến; cảnh báo vượt 200.000.000 |
| States đặc thù | Disabled khi `wallet.status=LOCKED` ("Ví tạm khóa — vẫn nhận hoàn tiền"); `PROCESSING` → badge "Đang xử lý" chờ WS |
| Mở rộng (đặc tả v2) | Thẻ số dư tách 3 con số: **Khả dụng** (lớn), **Đang giữ** (kèm link mở danh sách khoản giữ: đơn, số tiền, hạn), **Tổng**; nút "Tạo ví" khi chưa có ví; cập nhật qua WS `wallet.balance_changed`; ví khóa hiển thị nguồn khóa (hệ thống/kế toán) và hướng dẫn liên hệ hỗ trợ (MOD-09) |

### SCR-PAY-002 — Bước thanh toán (checkout)
| Mục | Nội dung |
|---|---|
| Mục đích | Chọn phương thức và thanh toán đơn đang giữ ghế |
| Entry points | Từ màn hình checkout của MOD-04 sau khi tạo đơn |
| Layout / Components | Cột trái: tóm tắt đơn (ghế, hạng, giá, **phí nền tảng tách dòng**, tổng); đồng hồ đếm ngược hold (dữ liệu MOD-04, WS `hold.expiring`); radio Ví (hiển thị số dư) / Thẻ giả lập; nút "Thanh toán {tổng}" |
| Data | Đơn (MOD-04), quote phí (API-PAY-019), số dư ví |
| Actions | Thanh toán (sinh `Idempotency-Key` một lần cho mỗi lần mở bước thanh toán, tái dùng khi retry) |
| States đặc thù | Còn < 15 s theo `expiresAt` của BKG (Proposed, ADR-017; UI chỉ chặn sớm, server kiểm ở checkout MOD-04): nút disabled "Hết thời gian thanh toán"; `PENDING`: overlay "Đang xác nhận với cổng giả lập…" không cho bấm lại; trong grace: thông báo "Đang chờ xác nhận, ghế vẫn được giữ"; `FAILED` còn lượt: "Thử lại (lần 2/3)"; thành công muộn: "Ghế đã hết thời gian giữ. Tiền sẽ được hoàn tự động về {phương thức}." |
| Navigation | Thành công → trang vé của MOD-09 |
| Mở rộng (đặc tả v2) | Tóm tắt đơn thêm dòng **giảm giá voucher** (mã che một phần); đơn 0 ₫ thay nút bằng "Xác nhận nhận vé" (MOD-04 API-BKG-029, không tạo payment — D7). Hai bước: vào màn hình tạo yêu cầu (`confirm=false`) → hiển thị "Đang giữ {số tiền} trong ví đến {giờ}" → nút "Xác nhận thanh toán" (API-PAY-041) và "Đổi phương thức" (API-PAY-042) → chuyển SCR-PAY-017 |

### SCR-PAY-003 — Lịch sử giao dịch
| Mục | Nội dung |
|---|---|
| Components | Tabs Tất cả / Nạp / Thanh toán / Hoàn / Phí; danh sách vô hạn (cursor); chi tiết dạng drawer (mã đơn, trạng thái, thời điểm) |
| Empty | "Chưa có giao dịch nào" |

### SCR-PAY-004 — Yêu cầu hoàn tiền
| Mục | Nội dung |
|---|---|
| Components | Danh sách vé (checkbox; vé đã check-in disabled kèm lý do); bảng tính: tiền vé, phí (hoàn/không hoàn theo BR-PAY-020), tổng hoàn; ô ghi chú; nút gửi |
| Validation | Ít nhất 1 vé; hiển thị hạn chót yêu cầu (refund window) |
| States đặc thù | Ngoài window: form disabled, hiển thị chính sách; đã có yêu cầu mở: hiển thị trạng thái thay form; `PENDING_APPROVAL`: "Đang chờ kế toán duyệt" |
| Mở rộng (đặc tả v2) | Bảng tính lấy từ API-PAY-045: mỗi vé có badge đủ/không đủ điều kiện kèm lý do (đã check-in, đã chuyển nhượng, đang khóa, quá hạn), giá đã trả (sau voucher), **phí hủy** theo bậc hiện hành, phí nền tảng hoàn/không hoàn, số thực nhận; link xem bảng bậc phí hủy (API-PAY-046); sau khi gửi chuyển sang SCR-PAY-019 |

### SCR-PAY-005 — Hàng đợi hoàn tiền
| Mục | Nội dung |
|---|---|
| Components | Bộ lọc trạng thái/lý do/sự kiện/khoảng tiền; bảng (mã refund, đơn, khách che, số tiền, lý do, người tạo, tuổi yêu cầu); nút "Tạo hoàn tiền" (modal: chọn đơn, kiểu FULL/PARTIAL/GOODWILL, lý do, ghi chú) |
| Permission | Organizer chỉ thấy sự kiện tổ chức mình; Admin chỉ tạo `DISPUTE` |

### SCR-PAY-006 — Chi tiết & duyệt hoàn tiền
| Mục | Nội dung |
|---|---|
| Components | Thông tin đơn, payment, các refund trước, số còn có thể hoàn, trạng thái từng vé (MOD-09), timeline trạng thái, entry sổ cái liên quan. **Đặc tả v2:** nút Duyệt / Từ chối chuyển sang hộp duyệt chung của engine phê duyệt MOD-01; màn hình này hiển thị `approvalRequestId`, trạng thái và người duyệt |
| States đặc thù | Disabled khi user là người tạo (SOD-01); cảnh báo đỏ nếu vé chuyển `CHECKED_IN` trong lúc chờ |

### SCR-PAY-007 / SCR-PAY-008 — Batch hoàn tiền
| Mục | Nội dung |
|---|---|
| SCR-PAY-007 | Bảng batch (nguồn, suất diễn, số đơn, tổng tiền, trạng thái, tiến độ %); nút tạo batch thủ công (upload danh sách orderId CSV ≤ 10.000 dòng) |
| SCR-PAY-008 | Thanh tiến độ realtime (WS `refund_batch.progress`), đếm processed/succeeded/failed/skipped, ETA; nút Duyệt (Accountant, ≠ người tạo), Tạm dừng, Tiếp tục, Retry lỗi; bảng refund lỗi |
| States đặc thù | Mất WS → poll API-PAY-018 mỗi 5 s, banner "Đang cập nhật định kỳ" |

### SCR-PAY-009 — Sổ cái
| Mục | Nội dung |
|---|---|
| Components | Cây tài khoản theo chart of accounts; bảng entry + postings; thẻ trial balance (`difference` phải = 0, đỏ nếu ≠ 0) |
| Ghi chú | **Không có nút sửa/xóa**; liên kết "Tạo đề xuất xử lý" dẫn sang SCR-PAY-011 |

### SCR-PAY-010 / SCR-PAY-011 — Đối soát
| Mục | Nội dung |
|---|---|
| SCR-PAY-010 | Lịch sử run, nút "Chạy đối soát" (phạm vi, check), biểu đồ số item theo loại 30 ngày |
| SCR-PAY-011 | Bảng item (loại, mức, số liệu kỳ vọng/thực tế, trạng thái); panel đề xuất (action + ghi chú); panel duyệt cho Accountant khác người đề xuất; diff entry đảo dự kiến |

### SCR-PAY-012 / SCR-PAY-013 — Escrow
| Mục | Nội dung |
|---|---|
| SCR-PAY-012 | Bảng escrow theo suất diễn (số dư, trạng thái, ngày đủ điều kiện settlement, refund mở); Freeze/Unfreeze với lý do |
| SCR-PAY-013 | Organizer: doanh thu đã thu, đang giữ, đã settlement, đã hoàn theo suất diễn; danh sách payment che PII; không có nút hành động tài chính. **Mở rộng (đặc tả v2):** tab "Doanh thu" (API-PAY-053, kiểm tra khớp sổ cái), tab "Quyết toán" (API-PAY-055/056, chỉ xem bảng kê và trạng thái phê duyệt), nút "Xuất" (doanh thu/quyết toán, API-PAY-059) |

### SCR-PAY-014 — Chính sách phí
| Mục | Nội dung |
|---|---|
| Components | Phiên bản hiện hành + lịch sử; form phiên bản mới (rate bps, min, max, lý do hoàn, hiệu lực từ, phạm vi tổ chức); bảng xem trước phí cho giá 100k/500k/2tr |
| Permission | Admin: chỉ đọc |

### SCR-PAY-015 — Phục hồi giao dịch (Ops)
| Mục | Nội dung |
|---|---|
| Components | 4 tab: Payment treo, Refund lỗi, Batch có lỗi, **Đã trả chưa có vé** (đặc tả v2 — API-PAY-061: đơn, thời điểm trả, item thiếu vé, giờ tự bồi hoàn; nút "Phát hành lại" / "Bồi hoàn ngay" với lý do, API-PAY-062); mỗi dòng có tuổi, số lần thử, lỗi cuối; nút "Hỏi lại provider", "Retry", "Freeze escrow" (khi có incident) |
| States đặc thù | Badge đỏ khi item > 24 h |

## 4. Màn hình bổ sung theo đặc tả v2

### SCR-PAY-016 — Tra cứu và khóa ví
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/wallets` (alias `/admin/wallets`, `/ops/wallets` chỉ tra cứu) |
| Mục đích | Tra cứu ví theo email/userId, khóa/mở khóa |
| Entry points | Support case thanh toán (MOD-09), cảnh báo gian lận, menu Finance |
| Layout / Components | Ô tìm (email/userId) + ô `supportCaseId` (bắt buộc với Operator/Admin); bảng kết quả (user che, trạng thái, nguồn khóa, khả dụng, đang giữ, hoạt động cuối); drawer chi tiết với 10 biến động gần nhất; nút "Khóa ví" / "Mở khóa" (modal lý do 10–500 ký tự) |
| States | Empty: "Không tìm thấy ví"; ví khóa do hệ thống: nút "Mở khóa" disabled kèm tooltip "Khóa theo tài khoản người dùng (MOD-01)"; Operator: không có nút khóa |
| APIs | API-PAY-038, 039, 040 |

### SCR-PAY-017 — Kết quả / trạng thái thanh toán
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal `/checkout/:orderId/payment/:paymentId` |
| Mục đích | Hiển thị trạng thái yêu cầu thanh toán và kết quả cuối |
| Components | Badge trạng thái; đếm ngược `expiresAt`; nút "Kiểm tra lại" (`refresh=true`, khóa 10 s sau mỗi lần); thông điệp theo trạng thái |
| States | `PENDING` chờ xác nhận: nút "Xác nhận thanh toán"; `PENDING` chờ cổng: "Đang chờ xác nhận từ cổng sandbox"; `SUCCEEDED`: link vé (MOD-09) + biên nhận; `FAILED` còn lượt: "Thử lại"; `CANCELLED/EXPIRED`: "Yêu cầu đã hết hạn — số tiền giữ đã trả lại ví" + nút quay lại chọn ghế; orphan `DETECTED`: "Thanh toán thành công, vé đang được phát hành — nếu không phát hành được trong 60 phút bạn sẽ được hoàn tiền đầy đủ" |
| APIs | API-PAY-005, 041, 042 |

### SCR-PAY-018 — Biên nhận
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal `/me/receipts/:receiptNo` |
| Components | Số biên nhận, thời điểm, BTC, sự kiện/suất diễn, bảng dòng (ghế, hạng, giá, giảm, phí), phí hủy (biên nhận hoàn), tổng, phương thức; nút "Tải PDF"; liên kết biên nhận điều chỉnh nếu có; nhãn "Chứng từ mô phỏng — không phải hóa đơn điện tử" |
| States | 404 nếu không thuộc user; loading skeleton |
| APIs | API-PAY-043, 044 |

### SCR-PAY-019 — Theo dõi hoàn tiền
| Mục | Nội dung |
|---|---|
| Portal / Route | Customer Portal `/me/refunds/:refundId` |
| Components | Stepper Yêu cầu → Chờ duyệt → Đã duyệt → Đang hoàn → Hoàn tất/Lỗi, mỗi bước có thời điểm; bảng vé được hoàn (trạng thái từng vé); số tiền, phí hủy, đích nhận (ví/cổng sandbox); link biên nhận khi `SUCCEEDED`; link tạo yêu cầu hỗ trợ (MOD-09) khi `FAILED` |
| States | Cập nhật qua WS `refund.status_changed`; `FAILED`: "Đang thử lại tự động ({n}/5)"; `REJECTED`: lý do |
| APIs | API-PAY-013 |

### SCR-PAY-020 — Dashboard hoàn tiền
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/dashboards/refunds` |
| Components | Bộ lọc tổ chức/sự kiện/khoảng thời gian; thẻ: số chờ duyệt (+ tuổi lâu nhất), đang xử lý, lỗi, tổng đã hoàn; biểu đồ cột theo trạng thái và theo lý do; danh sách batch đang chạy; drill-down sang SCR-PAY-005/006/008 |
| States | Ghi chú "Số liệu cập nhật ≤ 60 giây"; empty: "Không có hoàn tiền trong khoảng đã chọn" |
| APIs | API-PAY-048 |

### SCR-PAY-021 — Tái dựng số dư
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/ledger/rebuild` |
| Components | Form phạm vi + chế độ (`DRY_RUN` mặc định) + lý do; lịch sử run; bảng drift (tài khoản, cache, tính lại, chênh lệch); nút "Áp dụng" chỉ bật sau một `DRY_RUN` cùng phạm vi; ô chọn `asOf` để xem số dư tại thời điểm |
| States | Run đang chạy: nút disabled; drift âm ở tài khoản không cho âm: cảnh báo đỏ "Không thể áp dụng — đã tạo mục đối soát" |
| APIs | API-PAY-049, 050, 022 |

### SCR-PAY-022 — Doanh thu theo sự kiện
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/revenue` |
| Components | Chọn sự kiện; thẻ gộp/giảm/đã thu/đã hoàn/phí/net; bảng theo suất diễn; badge "Khớp sổ cái" (xanh khi `difference = 0`, đỏ kèm link item đối soát); nút "Xuất" |
| States | Analyst: ẩn mọi cột liên quan khách |
| APIs | API-PAY-053, 059 |

### SCR-PAY-023 / SCR-PAY-024 — Thanh quyết toán
| Mục | Nội dung |
|---|---|
| SCR-PAY-023 | `/finance/settlements`: bảng settlement (tổ chức, sự kiện, net, trạng thái, người lập, approval); nút "Lập quyết toán" (chọn tổ chức + sự kiện; nếu chưa đủ điều kiện hiển thị danh sách lý do từ `PAY_SETTLEMENT_NOT_READY`) |
| SCR-PAY-024 | `/finance/settlements/:settlementId`: bảng kê theo dòng, so sánh với doanh thu (SCR-PAY-022); nút "Gửi duyệt" (`DRAFT`), trạng thái approval (liên kết hộp duyệt MOD-01), nút "Ghi nhận chi trả" (chỉ `APPROVED`, modal `payoutRef`); banner "Mô phỏng — không chuyển tiền thật" |
| States | `VOIDED`: banner "Số liệu đã thay đổi — lập lại quyết toán"; người lập thấy hướng dẫn "Cần Accountant khác duyệt" |

### SCR-PAY-025 — Xuất báo cáo
| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/exports` |
| Components | Form loại báo cáo, định dạng CSV/XLSX, bộ lọc; ước lượng số dòng; bảng export của tôi (trạng thái, số dòng, hạn link, nút "Tải"); thông báo qua WS `finance_export.status_changed` |
| States | > 100.000 dòng: chặn gửi, gợi ý chia khoảng; file quá 7 ngày: "Đã hết hạn lưu trữ" |
| APIs | API-PAY-059, 060 |

### SCR-PAY-026 — Chính sách phí hủy của sự kiện
| Mục | Nội dung |
|---|---|
| Portal / Route | Organizer Portal `/organizer/events/:eventId/cancellation-fee` |
| Components | Bảng bậc (giờ trước suất diễn, % phí) tối đa 5 bậc; hiển thị trần nền tảng; xem trước số thực nhận cho vé 500.000 ₫ ở từng bậc; lịch sử phiên bản; ngày hiệu lực (≥ now + 1 giờ) |
| States | Vượt trần: ô lỗi đỏ "Tối đa {trần}%"; xung đột version: "Chính sách đã được sửa ở nơi khác, tải lại" |
| APIs | API-PAY-046, 047 |

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

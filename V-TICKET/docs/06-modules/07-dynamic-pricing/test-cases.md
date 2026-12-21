# Test Cases — MOD-07 Dynamic Pricing Engine (PRC)

> **Dự kiến, chưa thực thi.** Cột "Kết quả" chỉ điền khi có bằng chứng. Chiến lược: [test-strategy.md](../../14-testing/test-strategy.md), [concurrency-testing.md](../../14-testing/concurrency-testing.md), [performance-testing.md](../../14-testing/performance-testing.md).

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-PRC-001 | Positive | Tạo bảng giá DRAFT | Performance + tier | API-PRC-001 base 1.500.000, floor 1.200.000, ceiling 2.000.000 | 201, DRAFT, version 1 | FEAT-PRC-001, AC-PRC-001 | Chưa chạy |
| TC-PRC-002 | Negative | Sửa phiên bản PUBLISHED | PUBLISHED | PATCH API; UPDATE trực tiếp DB | 409 `PRC_PRICE_TABLE_IMMUTABLE`; trigger từ chối | BR-PRC-027, AC-PRC-001 | Chưa chạy |
| TC-PRC-003 | Boundary | base < floor | — | base = floor − 1.000 | 422 `PRC_PRICE_OUT_OF_BOUNDS` | BR-PRC-002, AC-PRC-008 | Chưa chạy |
| TC-PRC-004 | Boundary | base = floor, base = ceiling | — | Tạo 2 bảng | Cả hai hợp lệ | BR-PRC-002, AC-PRC-008 | Chưa chạy |
| TC-PRC-005 | Positive | Hệ số nhu cầu | α = 20%, v_exp = 100 | v̂ = 200; v̂ = 50; v̂ = 0 | m = 1,20; 0,90; 0,80 | FEAT-PRC-002, AC-PRC-003 | Chưa chạy |
| TC-PRC-006 | Business rule | Tần suất đổi giá | Đổi lúc t | Job tại t+600 s với giá khác | Không ghi lịch sử; t+900 s ghi | BR-PRC-003, AC-PRC-004 | Chưa chạy |
| TC-PRC-007 | Boundary | Biên độ bước | Giá 1.000.000 | Pipeline ra 1.250.000 | Ghi 1.100.000 (`stepCapped=true`) | BR-PRC-003, EC-PRC-004, AC-PRC-004 | Chưa chạy |
| TC-PRC-008 | Negative | Đoạn thời gian chồng lấn | — | [1/1, 10/1) và [9/1, 15/1) | 422 `PRC_RULE_OVERLAP` | BR-PRC-010, AC-PRC-006 | Chưa chạy |
| TC-PRC-009 | Boundary | Biên đoạn thời gian | Đoạn [T1, T2) ×1,1 | Job tại T2 − 1 s và T2 | T2 − 1 s áp ×1,1; T2 không áp | BR-PRC-010, EC-PRC-013, AC-PRC-005 | Chưa chạy |
| TC-PRC-010 | Business rule | Bậc tồn kho | Bậc ≤ 50% ×1,05, ≤ 20% ×1,15 | r = 0,51 / 0,50 / 0,20 | ×1,00 / ×1,05 / ×1,15; bậc không đơn điệu bị 422 | BR-PRC-011, AC-PRC-007 | Chưa chạy |
| TC-PRC-011 | Business rule | Kẹp trần | Ceiling 2.000.000 | Pipeline ra 2.300.000 (sau giới hạn bước) | List price ≤ 2.000.000 | BR-PRC-002, AC-PRC-008 | Chưa chạy |
| TC-PRC-012 | Business rule | Đổi sàn cần duyệt | Bảng PUBLISHED | Phiên bản mới đổi floor, publish | PENDING_APPROVAL; giá hiện hành không đổi tới khi duyệt | BR-PRC-013, AC-PRC-009 | Chưa chạy |
| TC-PRC-013 | Permission | Tự duyệt | User giữ ORG + AC, chính mình gửi | Gọi API-PRC-005 | 403 `PRC_SELF_APPROVAL_FORBIDDEN` | BR-PRC-013, AC-PRC-009 | Chưa chạy |
| TC-PRC-014 | Permission | Customer/Admin sửa bảng giá | — | CU, AD gọi API-PRC-003 | 403 | PERM-PRC-003 | Chưa chạy |
| TC-PRC-015 | Business rule | Giá khóa được giữ | Hold giá 500.000 | Giá đổi 550.000; publish phiên bản mới; đổi sàn; hold vào PAYMENT_PENDING; tạo đơn | Đơn dùng 500.000 | BR-PRC-005, EC-PRC-002, EC-PRC-003, EC-PRC-005, AC-PRC-002, AC-PRC-010 | Chưa chạy |
| TC-PRC-016 | Business rule | Hold mới nhận giá mới | Hold cũ EXPIRED | Tạo hold mới | Lock 550.000; lock cũ RELEASED | BR-PRC-005, AC-PRC-011 | Chưa chạy |
| TC-PRC-017 | Negative | Client gửi giá giả | — | Body tạo hold/đơn có `priceVnd: 1` | Bị bỏ qua; tổng theo server | BR-PRC-001, AC-PRC-030 | Chưa chạy |
| TC-PRC-018 | Business rule | Giá đổi trước khi giữ | Khách thấy priceVersion A | Giá đổi sang B; tạo hold với A | 409 `PRC_PRICE_CHANGED` + giá B; không có lock; ghế không bị giữ | BR-PRC-006, EC-PRC-001, AC-PRC-012 | Chưa chạy |
| TC-PRC-019 | Business rule | Lịch sử append-only | 3 lần đổi giá | Đếm dòng; UPDATE/DELETE bằng role ứng dụng | 3 dòng; UPDATE/DELETE bị từ chối | BR-PRC-004, AC-PRC-013 | Chưa chạy |
| TC-PRC-020 | Permission | Lịch sử công khai | Guest | Gọi API-PRC-009 | Chỉ `at, priceVnd, reasonGroup`; không có `factors` | BR-PRC-007, AC-PRC-014 | Chưa chạy |
| TC-PRC-021 | Positive | Áp voucher | Voucher còn lượt | Tạo đơn có mã | Redemption RESERVED, discount đúng | FEAT-PRC-008, AC-PRC-015 | Chưa chạy |
| TC-PRC-022 | Recovery | Retry tạo đơn cùng Idempotency-Key | — | Gửi 3 lần | 1 đơn, 1 redemption, bộ đếm +1 | BR-PRC-014, AC-PRC-015 | Chưa chạy |
| TC-PRC-023 | Negative | Nhập trùng mã trong đơn | — | `codes: ["ABC123","abc123"]` | 1 lần áp; lỗi `PRC_VOUCHER_ALREADY_APPLIED` cho mã thứ hai | BR-PRC-014, AC-PRC-015 | Chưa chạy |
| TC-PRC-024 | Concurrency | 10.000 đơn tranh voucher 100 lượt | max 100 (cấu hình ở MOD-02) | 10.000 transaction song song (k6 + DB) | Đúng 100 RESERVED; bộ đếm `pricing_usage_counters.used_count = 100`; 0 vượt | BR-PRC-015, EC-PRC-006, AC-PRC-016 | Chưa chạy |
| TC-PRC-025 | Business rule | Giới hạn mỗi khách | max_per_user = 1 | Khách tạo 2 đơn khác performance | Đơn 2: `PRC_VOUCHER_USER_LIMIT` trong `rejected` | AC-PRC-016 | Chưa chạy |
| TC-PRC-026 | Boundary | Hết hạn voucher | validUntil = T | Áp tại T − 1 s và T | Trước: OK; tại T: `PRC_VOUCHER_EXPIRED` | FEAT-PRC-008 | Chưa chạy |
| TC-PRC-027 | Integration | Đơn hết hạn trả lượt | Redemption RESERVED | `booking.order.expired` | RELEASED, bộ đếm `used_count` −1, ngân sách trả lại | BR-PRC-016, EC-PRC-007, AC-PRC-017 | Chưa chạy |
| TC-PRC-028 | Integration | Thanh toán commit | RESERVED | `booking.order.paid` | COMMITTED; `pricing.voucher.redeemed` | BR-PRC-016, AC-PRC-017 | Chưa chạy |
| TC-PRC-029 | Recovery | Event trùng và sai thứ tự | COMMITTED | Gửi lại `order.paid`, rồi `order.expired` | Không đổi; event được log là bỏ qua | BR-PRC-016, AC-PRC-017 | Chưa chạy |
| TC-PRC-030 | Boundary | Giảm giá nhóm | min 4 | Đơn 3, 4, 6 vé | 3: không; 4: −5%; 6: −8% | BR-PRC-017, AC-PRC-018 | Chưa chạy |
| TC-PRC-031 | Concurrency | **Deprecated (ADR-014) → MOD-02 §2.7** — flash sale số lượng và khung giờ (PRC chỉ còn kiểm thử bộ đếm chung ở TC-PRC-024, TC-PRC-044) | limit 50 vé, [T1, T2) | 500 đơn × 2 vé song song tại T1 | `used_quantity = 50` | BR-PRC-018, AC-PRC-019 | Không áp dụng |
| TC-PRC-032 | Business rule | Giá Early Bird điều kiện nào đến trước | validUntil D, limit 100 | (a) khóa 100 ghế trước D; (b) tới D mới khóa 40 | (a) ghế 101 nhận giá thường; (b) từ D giá thường | BR-PRC-019, AC-PRC-020 | Chưa chạy |
| TC-PRC-033 | Business rule | Giá thành viên | GOLD ×0,90 | Khách GOLD, khách thường giữ ghế; hạ hạng GOLD sau khi khóa | GOLD khóa giá thành viên; thường giá chuẩn; hạ hạng giữ giá đã khóa | BR-PRC-020, EC-PRC-011, AC-PRC-021 | Chưa chạy |
| TC-PRC-034 | Business rule | Nhóm loại trừ | 2 ưu đãi nhóm `VOLUME` | Báo giá | Chỉ 1 áp, chọn cái lợi hơn, cái kia trong `rejected` | BR-PRC-021, AC-PRC-022 | Chưa chạy |
| TC-PRC-035 | Business rule | Non-stackable | Tạm tính 1.000.000; A non-stackable 10% ORDER; B 5% ORDER + C 60.000 ₫ FIXED_PER_ORDER, đều stackable | Báo giá | Chọn {B, C} = 110.000 > 100.000; nếu A = 12% → {A} | BR-PRC-021, AC-PRC-024 | Chưa chạy |
| TC-PRC-036 | Business rule | Trần 50% | 2 ưu đãi 30% + 30% | Báo giá | Tổng giảm = 50% | BR-PRC-022, AC-PRC-023 | Chưa chạy |
| TC-PRC-037 | Boundary | Giảm cố định > tạm tính | Vé 300.000, voucher 500.000 | Báo giá | Giảm 150.000, tổng ≥ 0 | BR-PRC-022, EC-PRC-008, AC-PRC-023 | Chưa chạy |
| TC-PRC-038 | Business rule | Tối ưu = brute force | 1.000 fixture ngẫu nhiên (seed cố định), m ≤ 10, t ≤ 6 | So engine với brute force 2^m | Tổng giảm bằng nhau 100% | BR-PRC-023, AC-PRC-025 | Chưa chạy |
| TC-PRC-039 | Business rule | Tie-break tất định | 2 tổ hợp cùng giảm | Chạy 100 lần, đảo thứ tự đầu vào | Luôn cùng kết quả theo quy tắc tie-break | BR-PRC-023, AC-PRC-026 | Chưa chạy |
| TC-PRC-040 | Performance | Ứng viên vượt cap | 30 ứng viên | Báo giá | Prefilter 12; ≤ 50 ms (target) hoặc fallback có cờ | BR-PRC-024, EC-PRC-012, AC-PRC-027 | Chưa chạy |
| TC-PRC-041 | Integration | Đóng băng | Tier DYNAMIC | Operator freeze; job chạy | Không đổi giá; `price_history` FREEZE; gỡ → lần sau tối đa 1 bước | BR-PRC-008, EC-PRC-004, AC-PRC-028 | Chưa chạy |
| TC-PRC-042 | Business rule | Khuyến mãi bị MOD-02 đình chỉ | 1 redemption RESERVED | Port đọc MOD-02 trả trạng thái SUSPENDED | Đơn mới không nhận; RESERVED vẫn thanh toán được với ưu đãi | EC-PRC-010, AC-PRC-031 | Chưa chạy |
| TC-PRC-043 | Business rule | **Deprecated (ADR-014) → MOD-02 §2.7** — ngưỡng duyệt khuyến mãi | Giảm 35% | Submit | PENDING_APPROVAL | BR-PRC-026, AC-PRC-029 | Không áp dụng |
| TC-PRC-044 | Concurrency | Ngân sách | Ngân sách 10.000.000, mỗi đơn giảm 300.000 | 100 đơn song song | ≤ 33 đơn nhận; `used_budget_vnd ≤ budget_vnd` | BR-PRC-015, BR-PRC-025 | Chưa chạy |
| TC-PRC-045 | Recovery | Job giá động chết giữa chừng | — | Kill sau khi tính, trước commit; chạy lại; bỏ 6 chu kỳ | Không bản ghi trùng; chạy lại cho cùng kết quả; sau trễ chỉ đổi 1 bước | EC-PRC-015 | Chưa chạy |
| TC-PRC-046 | Performance | Thời gian thêm vào tạo hold | 6 ghế/hold, 1.000 hold/s (target) | Đo `lockPrices` | Ghi p50/p95 so với mục tiêu ≤ 5 ms p95 (target) | FEAT-PRC-006 | Chưa chạy |
| TC-PRC-047 | Performance | Job tính lại cho performance 50.000 ghế (target) | 20 tier DYNAMIC | Chạy job | Ghi thời gian; mục tiêu ≤ 1 s (target) | FEAT-PRC-002 | Chưa chạy |
| TC-PRC-048 | Integration | Hoàn một phần có giảm ORDER | Đơn 3 vé, giảm ORDER 100.000 | Hoàn 1 vé (PAY) | Hoàn final_amount sau khi loại phí không được hoàn theo BR-PAY-020 của item (đã trừ phần phân bổ) | BR-PRC-029, EC-PRC-014 | Chưa chạy |
| TC-PRC-049 | Boundary | Làm tròn số nguyên | 3 vé 333.333 ₫, giảm 10% ORDER | Tính | Σ discount item = floor(10% × tổng), largest-remainder; không float | BR-PRC-028, EC-PRC-016 | Chưa chạy |
| TC-PRC-050 | Business rule | Không tính giá khi SALES_PAUSED | Performance SALES_PAUSED | Job chạy | Bỏ qua | BR-PRC-008, AC-PRC-028 | Chưa chạy |
| TC-PRC-051 | Business rule | Không cá nhân hóa giá | 2 khách khác hạng, khác thiết bị | Đọc giá cùng thời điểm; test kiến trúc pipeline | Cùng list price; pipeline không nhận user context | BR-PRC-009, AC-PRC-003 | Chưa chạy |
| TC-PRC-052 | Business rule | Thứ tự pipeline | Fixture có đủ 3 hệ số | Tính | Đúng thứ tự BR-PRC-012; tổng đơn = Σ list − Σ discount (+ fee BKG) | BR-PRC-012, AC-PRC-030 | Chưa chạy |
| TC-PRC-053 | Positive | Audit quản trị | Chạy vòng đời bảng giá + khuyến mãi | Đọc `audit_logs` | Đủ tạo/sửa/publish/duyệt/đóng băng/đình chỉ/phát mã | BR-PRC-030, AC-PRC-032 | Chưa chạy |
| TC-PRC-054 | Business rule | Phân giải giá SEAT > ROW > ZONE > hạng | Fixture AC-PRC-033 | Phân giải 3 ghế | 1.260.000; 900.000; 1.000.000 | BR-PRC-031, AC-PRC-033 | Chưa chạy |
| TC-PRC-055 | Negative | Điều chỉnh ghế không thuộc sơ đồ | Sơ đồ không có ghế X | API-PRC-006 `SEAT` với ghế X | 422 `PRC_PRICE_POINT_INVALID` | AC-PRC-034 | Chưa chạy |
| TC-PRC-056 | Boundary | Giới hạn điều chỉnh ghế | `pricing.max_seat_overrides` 5.000 | Gửi 5.000 rồi 5.001 điều chỉnh | 5.000 hợp lệ; 5.001 → 422 `PRC_SEAT_OVERRIDE_LIMIT` | AC-PRC-034 | Chưa chạy |
| TC-PRC-057 | Integration | Chuyển đợt mở bán | Presale ×0,9, hold presale ACTIVE | Phát `catalog.sales_phase.opened` (public) | `price_history` lý do `SALES_PHASE`; `pricing.price.changed`; hold cũ giữ giá presale | BR-PRC-032, EC-PRC-018, AC-PRC-035 | Chưa chạy |
| TC-PRC-058 | Boundary | Ngưỡng giá nhóm | Giá nhóm từ 4 ghế | Hold 3, 4, 6 ghế cùng hạng | 3: giá thường; 4, 6: `variant = GROUP` | BR-PRC-017, AC-PRC-036 | Chưa chạy |
| TC-PRC-059 | Concurrency | Suất Early Bird dưới tranh chấp | `quantityLimit` 100 | 1.000 hold 1 ghế song song | Đúng 100 lock `EARLY_BIRD`; `used_quantity = 100`; 0 vượt | BR-PRC-015, EC-PRC-022, AC-PRC-037 | Chưa chạy |
| TC-PRC-060 | Recovery | Trả suất Early Bird | 100 lock EARLY_BIRD | 10 hold hết hạn | `used_quantity = 90`; 10 khách tiếp theo nhận giá Early Bird | BR-PRC-019, AC-PRC-037 | Chưa chạy |
| TC-PRC-061 | Business rule | Giá thành viên và kiến trúc pipeline | GOLD ×0,90 | Khách GOLD/thường; test kiến trúc: hàm pipeline không có tham số định danh | Chỉ GOLD khóa giá thành viên; pipeline không nhận `userId` | BR-PRC-009, BR-PRC-033, AC-PRC-038 | Chưa chạy |
| TC-PRC-062 | Business rule | Không cộng dồn biến thể | GOLD, hold 4 ghế; MEMBER ×0,90, GROUP ×0,95, EARLY_BIRD ×0,92 | Khóa giá | Một biến thể có giá thấp nhất (MEMBER ×0,90); tie → thứ tự EARLY_BIRD, MEMBER, GROUP | BR-PRC-033, AC-PRC-038 | Chưa chạy |
| TC-PRC-063 | Negative | Kích hoạt chính sách chưa duyệt | Chính sách DRAFT/PENDING_APPROVAL | Gọi kích hoạt; chạy job | 409 `PRC_POLICY_NOT_APPROVED`; job không dùng chính sách | BR-PRC-034, AC-PRC-039 | Chưa chạy |
| TC-PRC-064 | Integration | Phê duyệt chính sách | PENDING_APPROVAL, `effectiveFrom` = T | `identity.approval.approved` hai lần; đến T | APPROVED; `pricing.policy.approved` đúng 1 lần (outbox); ACTIVE tại T; chính sách cũ SUPERSEDED | BR-PRC-034, EC-PRC-020, AC-PRC-040 | Chưa chạy |
| TC-PRC-065 | Integration | Từ chối chính sách | PENDING_APPROVAL | `identity.approval.rejected` kèm lý do | DRAFT; lý do lưu; Organizer nhận thông báo | AC-PRC-040 | Chưa chạy |
| TC-PRC-066 | Permission | Tự duyệt chính sách | Người gửi giữ ORG + AC | Gửi event approved có approver = submitter | Không chuyển trạng thái; cảnh báo `PRC_SELF_APPROVAL_FORBIDDEN` trong log | BR-PRC-034, AC-PRC-041 | Chưa chạy |
| TC-PRC-067 | Business rule | Giới hạn tăng tích lũy | Giá tĩnh 1.000.000, cap 2.000 bp | 10 chu kỳ tín hiệu tăng | Giá ≤ 1.200.000; mỗi bước ≤ 10% | BR-PRC-035, AC-PRC-042 | Chưa chạy |
| TC-PRC-068 | Business rule | Khoảng cách theo chính sách | Interval 1.800 s | Job đề xuất tại 1.000 s và 1.800 s | 1.000 s: `SKIPPED_INTERVAL`; 1.800 s: áp dụng | BR-PRC-036, AC-PRC-043 | Chưa chạy |
| TC-PRC-069 | Boundary | Khoảng cách dưới mức nền tảng | Nền tảng 900 s | Khai báo 899 s và 900 s | 899: 422 `PRC_INTERVAL_TOO_SHORT`; 900: hợp lệ | BR-PRC-036, AC-PRC-043 | Chưa chạy |
| TC-PRC-070 | Business rule | Lấp đầy và ghế còn lại | Hạng 1.000 ghế, 100 BLOCKED/MAINTENANCE | Lấp đầy 449/900 và 450/900; còn 51 và 50 ghế | ×1,00 / ×1,05; ×1,00 / ×1,10 | BR-PRC-011, BR-PRC-044, AC-PRC-044 | Chưa chạy |
| TC-PRC-071 | Boundary | Thời gian tới sự kiện khi hoãn | Đoạn 168 giờ cuối | Hoãn suất 7 ngày; job tại biên | Áp đúng theo giờ bắt đầu mới, biên nửa mở | BR-PRC-010, AC-PRC-045 | Chưa chạy |
| TC-PRC-072 | Business rule | Nhu cầu theo khu đủ mẫu | `minSamples` 20 | Khu A 50 lượt, khu B 5 lượt | A có hệ số; B = 1,0 | BR-PRC-037, AC-PRC-046 | Chưa chạy |
| TC-PRC-073 | Business rule | Giảm khu bán chậm chạm sàn | Max 20%, bước 5%, sàn 850.000, giá 1.000.000 | 5 chu kỳ dưới ngưỡng; rồi hồi phục | 950.000 → 900.000 → 855.000 → 850.000 (`CAPPED`); gỡ giảm chỉ khi vượt ngưỡng + biên | BR-PRC-038, EC-PRC-024, AC-PRC-047 | Chưa chạy |
| TC-PRC-074 | Business rule | Đơn đã xác nhận không đổi giá | Đơn PAID | Publish phiên bản mới, kích hoạt chính sách mới, MOD-02 đổi khuyến mãi | `order_items` và ảnh chụp không đổi | BR-PRC-039, AC-PRC-048 | Chưa chạy |
| TC-PRC-075 | Integration | Hoàn tiền theo ảnh chụp | Đơn 3 vé, giá hiện hành đã tăng | Hoàn 1 vé (MOD-08) | Cơ sở hoàn theo BR-PAY-020 là final_amount trừ phí không hoàn của item trong ảnh chụp | BR-PRC-029, BR-PRC-039, EC-PRC-025, AC-PRC-048 | Chưa chạy |
| TC-PRC-076 | Negative | Ảnh chụp bất biến | Lock CONSUMED | UPDATE `snapshot` bằng role ứng dụng | Trigger từ chối | BR-PRC-040, AC-PRC-049 | Chưa chạy |
| TC-PRC-077 | Integration | Phí trước thanh toán khớp đơn | Hold 2 ghế, voucher, chính sách phí MOD-08 | Báo giá rồi tạo đơn; lặp lại khi đổi phí ở giữa | Lần 1: tổng khớp; lần 2: 409 `PRC_QUOTE_STALE` + breakdown mới | BR-PRC-041, EC-PRC-026, AC-PRC-050 | Chưa chạy |
| TC-PRC-078 | Negative | Thiếu lý do thay đổi giá | Suất ON_SALE | Publish thay phiên bản không có `changeReason` | 422 `PRC_REASON_REQUIRED` | BR-PRC-042, AC-PRC-051 | Chưa chạy |
| TC-PRC-079 | Business rule | So sánh chính sách thiếu dữ liệu | Chính sách A 120 đơn, B 12 đơn | API-PRC-032 | Chỉ số đủ; B có `insufficientData = true` | BR-PRC-043, AC-PRC-052 | Chưa chạy |
| TC-PRC-080 | Recovery | Dự báo khi MOD-11 không sẵn sàng | Port MOD-11 trả lỗi | Dự báo không chỉ định mô hình; có chỉ định mô hình | Baseline `BASELINE_EWMA`; 503 `PRC_FORECAST_UNAVAILABLE`; job giá vẫn chạy | BR-PRC-045, EC-PRC-027, AC-PRC-053 | Chưa chạy |
| TC-PRC-081 | Business rule | Mô phỏng tất định và cô lập | Chính sách DRAFT | Chạy 2 lần cùng seed; đếm dòng bảng giá vận hành trước/sau | Kết quả giống hệt; số dòng không đổi | BR-PRC-043, AC-PRC-054 | Chưa chạy |
| TC-PRC-082 | Business rule | Chuyển đổi theo dải giá | Fixture 500 lock trên 6 dải | API-PRC-035 | Tỷ lệ đúng; dải < 30 lock có cờ; không có trường PII | BR-PRC-043, AC-PRC-055 | Chưa chạy |
| TC-PRC-083 | Positive | Sao chép bảng giá giữa suất | Suất B thiếu khu C | Sao chép A → B | DRAFT mọi hạng; cảnh báo liệt kê rule khu C bị loại | AC-PRC-056 | Chưa chạy |
| TC-PRC-084 | Permission | Ảnh chụp và phân tích theo scope | Customer A, B; Analyst | A đọc ảnh chụp của B; Analyst đọc ảnh chụp đơn | 404 `GEN_NOT_FOUND`; 403 với Analyst (không có PERM-PRC-030) | AC-PRC-057 | Chưa chạy |
| TC-PRC-085 | Concurrency | Job chính sách chạy cùng lúc publish/kích hoạt | Chính sách ACTIVE | Publish phiên bản bảng giá và kích hoạt chính sách mới đồng thời với job | Advisory lock theo performance tuần tự hóa; không có hai dòng `price_history` cho cùng điểm giá trong một chu kỳ | BR-PRC-036 | Chưa chạy |
| TC-PRC-086 | Performance | Phân giải giá cho 50.000 ghế (target) | Bảng có ZONE + ROW + 5.000 SEAT | Dựng bảng giá ghế cho tô màu sơ đồ | Ghi thời gian; mục tiêu ≤ 200 ms (target) | FEAT-PRC-015, B-PRC-6 | Chưa chạy |
| TC-PRC-087 | Performance | Job chính sách có khu | 20 hạng × 10 khu, đủ 6 strategy | Chạy job một performance | Ghi thời gian; mục tiêu ≤ 2 s (target) | FEAT-PRC-017, B-PRC-7 | Chưa chạy |
| TC-PRC-088 | Recovery | PRC lỗi hoặc khóa giá thất bại khi tạo hold (VT-AUDIT-092) | Ghế `AVAILABLE`, khách đã xem giá phiên bản A; tiêm lỗi vào `PricingService.lockPrices` (ném lỗi hạ tầng, không phải `PriceChangedError`) hoặc PRC không sẵn sàng; bật cả định giá động và tắt định giá động (giá tĩnh vẫn phải khóa) | Gọi tạo hold (API-BKG-020) với `Idempotency-Key` K | Transaction BKG ROLLBACK toàn bộ: không `seat_holds`/`seat_hold_items`, ghế vẫn `AVAILABLE`, không `price_locks`, không outbox `booking.hold.created`; trả lỗi 5xx có `Retry-After` (không bao giờ 201 khi chưa có khóa giá); giá **không** bị đổi âm thầm sang giá khác, `priceVnd` của client vẫn bị bỏ qua; gửi lại cùng K sau khi PRC phục hồi → hold mới theo giá hiện hành nếu khác phiên bản A thì 409 `PRC_PRICE_CHANGED` kèm giá mới và khách phải xác nhận lại. Mã lỗi riêng cho ca này chưa chốt (NEEDS_DECISION) | FEAT-PRC-006, BR-PRC-005, BR-PRC-006, INV-010, AC-PRC-012, module-dependencies (BKG → PRC: lỗi khóa rollback) | Chưa chạy |

## Bao phủ theo loại

| Loại | TC |
|---|---|
| Positive | 001, 005, 021, 053, 083 |
| Negative | 002, 008, 017, 023, 055, 063, 076, 078 |
| Boundary | 003, 004, 007, 009, 026, 030, 037, 049, 056, 058, 069, 071 |
| Permission | 013, 014, 020, 066, 084 |
| Business rule | 006, 010, 011, 012, 015, 016, 018, 019, 025, 032, 033, 034, 035, 036, 038, 039, 042, 050, 051, 052, 054, 061, 062, 067, 068, 070, 072, 073, 074, 079, 081, 082 |
| Integration | 027, 028, 041, 048, 057, 064, 065, 075, 077 |
| Concurrency | 024, 044, 059, 085 |
| Recovery | 022, 029, 045, 060, 080, 088 |
| Performance | 040, 046, 047, 086, 087 |
| Deprecated (ADR-014) | 031, 043 |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-028 | NFR-046, NFR-047 | Áp đồng thời voucher gần hết ngân sách khi có 15 khuyến mãi, tạo chương trình thứ 16 | p95 báo giá ≤ 200 ms, từ chối chương trình thứ 16, không vượt lượt hay ngân sách | Planned |

### Mở rộng tích hợp BR-PRC-029 và INV-010

Giữ ghế A1 và khu Z quantity 2. Với hai dòng hold H1 và H2 phải có đúng ba khóa (H1,1), (H2,1), (H2,2). Đảo thứ tự response, áp voucher rồi tạo ba order_items, mỗi khóa gắn đúng một item và còn ACTIVE tới khi hold CONVERTED. Lặp cùng key không thêm khóa. Thiếu (H2,2) phải rollback, không thu hai vé khi mới khóa một giá. Khi hoàn riêng vé thứ hai của Z chỉ xét phần phí tương ứng lý do theo BR-PAY-020. Tên paidAmountVnd của API-PRC-036 ánh xạ final_amount, đã gồm phí.

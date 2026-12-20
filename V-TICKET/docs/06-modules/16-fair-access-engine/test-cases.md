# Test Cases — MOD-16 Fair Access Engine (FAE)

> **Dự kiến, chưa thực thi.** Cột "Kết quả" chỉ điền khi có bằng chứng chạy thật. Chiến lược chung: [test-strategy.md](../../14-testing/test-strategy.md), đồng thời: [concurrency-testing.md](../../14-testing/concurrency-testing.md), hiệu năng: [performance-testing.md](../../14-testing/performance-testing.md).
> Công cụ: Jest (unit/integration), Testcontainers PostgreSQL, Playwright (E2E), k6 (tải), Python/scipy (kiểm định thống kê đối chiếu).

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-FAE-001 | Positive | FIFO theo thời điểm vào | Policy FIFO ACTIVE | 3 entry join t1<t2<t3 | Key tăng dần đúng thứ tự; FAE không ghi bảng WRM | FEAT-FAE-001, BR-FAE-001, AC-FAE-001 | Chưa chạy |
| TC-FAE-002 | Boundary | Hòa timestamp | FIFO | 2 entry cùng `joinedAt` | Thứ tự theo `queueEntryId`, lặp 100 lần cùng kết quả | FEAT-FAE-001, EC-FAE-007, AC-FAE-002 | Chưa chạy |
| TC-FAE-003 | Positive | Đăng ký lottery | Draw REGISTRATION_OPEN, user xác minh | POST API-FAE-009 qty=2 | 201, entry REGISTERED, có pseudonym | FEAT-FAE-002, AC-FAE-003 | Chưa chạy |
| TC-FAE-004 | Negative | Đăng ký trùng | Đã có entry | POST lần 2 key khác | 409 `FAE_DUPLICATE_ENTRY` | BR-FAE-006, AC-FAE-003 | Chưa chạy |
| TC-FAE-005 | Negative | Đăng ký sau khi đóng | Draw REGISTRATION_CLOSED | POST | 409 `FAE_REGISTRATION_CLOSED` | FEAT-FAE-002 | Chưa chạy |
| TC-FAE-006 | Boundary | Số vé 0/1/6/7 | Draw mở | POST qty = 0, 1, 6, 7 | 0 và 7 → 422 `FAE_INVALID_QUANTITY`; 1 và 6 → 201 | BR-FAE-014 | Chưa chạy |
| TC-FAE-007 | Business rule | Commitment khớp seed | Policy kích hoạt | Lưu commitment lúc kích hoạt; công bố; tính SHA-256(seed‖drawId‖algoVersion) | Bằng commitment; commitment có trước `registration_opens_at` | BR-FAE-004, AC-FAE-004 | Chưa chạy |
| TC-FAE-008 | Business rule | Tái lập kết quả | Draw PUBLISHED | Chạy script tham chiếu độc lập với gói API-FAE-015 | `resultHash` trùng khớp | BR-FAE-021, AC-FAE-024 | Chưa chạy |
| TC-FAE-009 | Permission | Không ai sửa được kết quả | Draw PUBLISHED | Admin, Super Admin gọi mọi API; UPDATE `rank` trực tiếp DB với role ứng dụng | API: không tồn tại endpoint/403; DB trigger từ chối `FAE_RESULT_IMMUTABLE` | BR-FAE-005, AC-FAE-005 | Chưa chạy |
| TC-FAE-010 | Boundary | Trọng số vượt trần | max_weight=3 | Cấu hình weight 3.0 và 3.1 | 3.0 hợp lệ; 3.1 → 422 `FAE_POLICY_INVALID` | BR-FAE-008, AC-FAE-006 | Chưa chạy |
| TC-FAE-011 | Business rule | Phân phối trọng số đúng kỳ vọng | 1.000 entry: 500 w=1, 500 w=2; supply 100 | Chạy 10.000 seed | Tỉ lệ trúng nhóm w=2 / w=1 nằm trong khoảng tin cậy 99% của giá trị lý thuyết (tính bằng mô phỏng chính xác Python); w bằng nhau → chi-square đều p > 0,01 | BR-FAE-008, EC-FAE-012, AC-FAE-007 | Chưa chạy |
| TC-FAE-012 | Business rule | Time Window xóa lợi thế tốc độ | 10.000 entry trong cửa sổ | Tính Spearman ρ giữa `joinedAt` và thứ hạng | \|ρ\| < 0,05 | BR-FAE-009, AC-FAE-008 | Chưa chạy |
| TC-FAE-013 | Boundary | Biên cửa sổ | W=900 | Join tại T0, T0+899,999s, T0+900s | 2 đầu trong cửa sổ; T0+900s xếp sau mọi entry trong cửa sổ | BR-FAE-009, EC-FAE-006, AC-FAE-009 | Chưa chạy |
| TC-FAE-014 | Positive | Lớp ưu tiên | PRIORITY: ACCESSIBILITY 0.3, GENERAL 0.7 | User có cờ xác minh và user tự khai không xác minh | User xác minh vào ACCESSIBILITY; tự khai vào GENERAL | BR-FAE-010, EC-FAE-009, AC-FAE-010 | Chưa chạy |
| TC-FAE-015 | Business rule | Chống đói | Backlog ACCESSIBILITY 10.000, GENERAL 10.000, min share 0.2 | 100 lô batchSize=100 | Mỗi lô GENERAL ≥ 20 | BR-FAE-010, AC-FAE-011 | Chưa chạy |
| TC-FAE-016 | Negative | Σ quota vượt sức chứa | Tier 1.000 ghế | Bucket 600 + 500 | 422 `FAE_QUOTA_CAPACITY_EXCEEDED` | BR-FAE-011, AC-FAE-012 | Chưa chạy |
| TC-FAE-017 | Concurrency | Reserve quota đồng thời | Bucket capacity 100 | 1.000 transaction song song reserve 1 | Đúng 100 thành công, `used=100`, không vi phạm CHECK | BR-FAE-011, AC-FAE-012 | Chưa chạy |
| TC-FAE-018 | Integration | Release khi hold hết hạn | Hold giữ quota 2 | BKG expire hold | `used` giảm 2 đúng một lần; job đối soát không báo lệch | FEAT-FAE-006, EC-FAE-011 | Chưa chạy |
| TC-FAE-019 | Business rule | Trả hạn ngạch dư | Bucket MEMBER 300 used 120, releaseAt | Đến `releaseAt` | MEMBER capacity=120, GENERAL +180, event `access.quota.released` | BR-FAE-011, AC-FAE-013 | Chưa chạy |
| TC-FAE-020 | Boundary | Hybrid 3 và 4 stage | — | Cấu hình 3 stage, 4 stage | 3 hợp lệ; 4 → 422 `FAE_STAGE_LIMIT_EXCEEDED` | BR-FAE-012, AC-FAE-015 | Chưa chạy |
| TC-FAE-021 | Integration | Chuyển stage | Hybrid Lottery → FIFO | Stage 1 đạt `endCondition` | Key stage 2 > mọi key stage 1; vé dư chuyển sang; event `stage_advanced` | BR-FAE-012, EC-FAE-013, AC-FAE-014 | Chưa chạy |
| TC-FAE-022 | Business rule | Sửa khi đang bán | Policy ACTIVE | Organizer PATCH | 409 `FAE_POLICY_LOCKED` | BR-FAE-003, AC-FAE-016 | Chưa chạy |
| TC-FAE-023 | Permission | Admin/Super Admin sửa khi đang bán | Policy ACTIVE | AD, SA PATCH | 403/409, không thay đổi DB | BR-FAE-003, AC-FAE-016 | Chưa chạy |
| TC-FAE-024 | Integration | Tạm dừng khẩn cấp | Policy ACTIVE, WRM đang admit | Operator pause với lý do | PAUSED; `planAdmissionBatch.admissionAllowed=false` trong ≤ 1 chu kỳ; audit; Organizer được thông báo; claim window gia hạn | BR-FAE-019, BR-FAE-001, EC-FAE-010, AC-FAE-017 | Chưa chạy |
| TC-FAE-025 | Negative | Tạm dừng không lý do | ACTIVE | Lý do 5 ký tự | 422 `FAE_REASON_REQUIRED` | BR-FAE-019, AC-FAE-017 | Chưa chạy |
| TC-FAE-026 | Permission | Organizer/Admin tạm dừng | ACTIVE | ORG, AD gọi API-FAE-006 | 403 | BR-FAE-019 | Chưa chạy |
| TC-FAE-027 | Business rule | Kích hoạt Weighted thiếu mô phỏng | Run cuối 8 ngày trước | Kích hoạt | 409 `FAE_SIMULATION_REQUIRED` | BR-FAE-016, AC-FAE-018 | Chưa chạy |
| TC-FAE-028 | Integration | Cô lập dữ liệu mô phỏng | Snapshot bảng vận hành | Chạy mô phỏng 100.000 người | Bảng schema vận hành không đổi (checksum); chỉ `sim.*` có dữ liệu | BR-FAE-015, AC-FAE-019 | Chưa chạy |
| TC-FAE-029 | Recovery | Mô phỏng tất định và chạy lại | Seed S | Chạy 2 lần; lần 3 giả lập timeout rồi chạy lại | Chỉ số 2 lần trùng khớp bit-by-bit; run timeout → FAILED, chạy lại cho kết quả như cũ | BR-FAE-021, EC-FAE-014, AC-FAE-020 | Chưa chạy |
| TC-FAE-030 | Positive | Jain's index | Fixture cohort success rate [0.5, 0.5, 0.5] và [1, 0, 0] | Tính | 1,0 và 1/3 | FEAT-FAE-010, AC-FAE-021 | Chưa chạy |
| TC-FAE-031 | Business rule | Ẩn cohort nhỏ | Cohort 19 và 20 người | Gọi báo cáo | 19 → "< 20", 20 → hiển thị | BR-FAE-017, AC-FAE-022 | Chưa chạy |
| TC-FAE-032 | Permission | Analyst không thấy PII | Analyst org | Gọi API-FAE-018, API-FAE-019 | 018 không có userId/email; 019 → 403 | BR-FAE-017, AC-FAE-022 | Chưa chạy |
| TC-FAE-033 | Positive | Audit đầy đủ | Thực hiện vòng đời đầy đủ | Đọc audit trail | Có đủ create, update, activate, pause, resume, close-registration, execute, publish, exclude theo thứ tự thời gian | BR-FAE-018, AC-FAE-023 | Chưa chạy |
| TC-FAE-034 | Negative | Loại entry sau khi bốc | Draw DRAWN | Operator loại | 409 `FAE_DRAW_ALREADY_EXECUTED` | BR-FAE-007, AC-FAE-025 | Chưa chạy |
| TC-FAE-035 | Permission | Xem entry người khác | 2 customer | A gọi API-FAE-010 với drawId của B | Chỉ thấy entry của A | BR-FAE-022 | Chưa chạy |
| TC-FAE-036 | Permission | Guest kiểm chứng công khai | Draw PUBLISHED | Guest gọi API-FAE-015 | 200, không có userId/email/điện thoại | BR-FAE-022, AC-FAE-024 | Chưa chạy |
| TC-FAE-037 | Recovery | Lỗi giữa chừng khi thực thi | 50.000 entry | Kill tiến trình giữa transaction; khóa seed tạm không khả dụng | Rollback, draw vẫn REGISTRATION_CLOSED; seed lỗi → 503; retry → cùng `resultHash` như chạy sạch | BR-FAE-021, EC-FAE-003, AC-FAE-004 | Chưa chạy |
| TC-FAE-038 | Recovery | WRM chậm nhận kết quả | Outbox, WRM consumer tắt | Công bố; bật lại consumer sau 5 phút | Event được giao lại; người trúng được admit; không trùng xử lý | FEAT-FAE-002, AC-FAE-003 | Chưa chạy |
| TC-FAE-039 | Performance | Độ trễ getOrderingKey | Queue mô phỏng 200.000 entry (target nghiên cứu) | k6/bench gọi API-FAE-020 | Ghi p50/p95/p99 so với mục tiêu ≤ 2 ms p95 (target, chưa đạt) | FEAT-FAE-001, 004 | Chưa chạy |
| TC-FAE-040 | Performance | Thực thi draw 200.000 entry | Dataset D4 ([benchmark-plan.md](benchmark-plan.md)) | Execute | Ghi thời gian, bộ nhớ; so với mục tiêu ≤ 10 s (target) | FEAT-FAE-002 | Chưa chạy |
| TC-FAE-041 | Integration | Hủy performance khi mở đăng ký | Draw REGISTRATION_OPEN | Phát `catalog.performance.cancelled` | Draw CANCELLED, seed reveal, entry CANCELLED, thông báo | EC-FAE-005 | Chưa chạy |
| TC-FAE-042 | Business rule | Đôn danh sách chờ | 1 WON quá hạn, WAITLISTED rank 101, 102 | Job hết hạn | WON → FORFEITED; rank 101 → WON với deadline mới; 102 giữ nguyên | BR-FAE-013, EC-FAE-008 | Chưa chạy |
| TC-FAE-043 | Integration | Khóa tài khoản trước bốc thăm | Entry REGISTERED | `identity.user.locked` | Entry EXCLUDED lý do `ACCOUNT_LOCKED` | BR-FAE-007 | Chưa chạy |
| TC-FAE-044 | Concurrency | Đăng ký song song 2 thiết bị | User 1 tài khoản | 50 request song song khác key | Đúng 1 entry; 49 nhận `FAE_DUPLICATE_ENTRY` | BR-FAE-006, EC-FAE-015 | Chưa chạy |
| TC-FAE-045 | Recovery | Công bố lặp | Draw PUBLISHED | Gọi publish 3 lần, outbox retry | Cùng phản hồi; `access.draw.completed` được consumer xử lý đúng một lần (idempotent theo eventId) | BR-FAE-005 | Chưa chạy |
| TC-FAE-046 | Negative | Hai policy cho một phase | Policy A SCHEDULED | Kích hoạt policy B cùng phase | 409 `FAE_POLICY_CONFLICT` | BR-FAE-002, AC-FAE-018 | Chưa chạy |
| TC-FAE-047 | Negative | Rate limit đăng ký | — | 6 request/phút cùng user | Request thứ 6 → 429 `FAE_RATE_LIMITED` + `Retry-After` | BR-FAE-020 | Chưa chạy |
| TC-FAE-048 | Business rule | Giới hạn số lần trúng / sự kiện | User WON ở draw suất 1, max_wins=1 | Đăng ký draw suất 2 cùng event | 409 `FAE_WIN_LIMIT_REACHED` | BR-FAE-006 | Chưa chạy |
| TC-FAE-049 | Boundary | Cầu ≤ cung và 0 entry | (a) 50 entry, supply 200; (b) 0 entry | Execute + publish | (a) tất cả WON có rank; (b) draw COMPLETED rỗng, seed reveal | EC-FAE-001, EC-FAE-002 | Chưa chạy |
| TC-FAE-050 | Positive | Giới hạn vé/tài khoản/suất | Giới hạn 4/suất; khách có 3 vé SOLD | Hold 1 ghế | Thành công; API-FAE-026 trả còn 0 | FEAT-FAE-012, BR-FAE-023, AC-FAE-026 | Chưa chạy |
| TC-FAE-051 | Boundary | Biên giới hạn và khóa cấu hình | Giới hạn 4/suất | Hold 3 rồi 1 (=4), rồi 1 (=5); Organizer sửa giới hạn sau khi `catalog.sales_phase.opened` | 4 hợp lệ, 5 → 409 `FAE_PURCHASE_LIMIT_EXCEEDED`; sửa → 409 `FAE_LIMITS_LOCKED` | BR-FAE-023, BR-FAE-027, AC-FAE-026 | Chưa chạy |
| TC-FAE-052 | Concurrency | Hai hold song song vượt hạn mức tích lũy | Còn hạn mức 6 | 2 transaction song song mỗi hold 4 vé (Testcontainers) | Đúng 1 thành công; `tickets_used`=4; ghế của hold thất bại vẫn `AVAILABLE` | BR-FAE-024, EC-FAE-016, AC-FAE-027 | Chưa chạy |
| TC-FAE-053 | Negative | Giới hạn số đơn | 2 đơn PAID, giới hạn 2 đơn | Tạo hold thứ 3 | 409 `FAE_ORDER_COUNT_LIMIT_EXCEEDED` | BR-FAE-023, AC-FAE-027 | Chưa chạy |
| TC-FAE-054 | Business rule | Giới hạn theo sự kiện qua nhiều suất | 6/sự kiện; 4 vé S1 | Hold 3 vé S2 | 409 `FAE_PURCHASE_LIMIT_EXCEEDED` với `limitType=EVENT` | BR-FAE-023, AC-FAE-028 | Chưa chạy |
| TC-FAE-055 | Integration | Hoàn vé và hạn mức | 4 vé S1; hai cấu hình `refundRestoresAllowance` | Phát `payment.refund.succeeded` 2 vé; hold 3 vé S2 | false → vẫn từ chối; true → hạn mức +2, hold thành công; event lặp không cộng hai lần | BR-FAE-023, EC-FAE-017, AC-FAE-028 | Chưa chạy |
| TC-FAE-056 | Boundary | Số lần giữ ghế trong cửa sổ | 10 lần/30 phút | Lần 10 và 11 trong 30 phút; lần 11 sau khi lần 1 rời cửa sổ | 10 hợp lệ; 11 → 429 + `Retry-After` đúng; sau khi rời cửa sổ hợp lệ | BR-FAE-025, AC-FAE-029 | Chưa chạy |
| TC-FAE-057 | Negative | Hold đồng thời | `maxActiveHoldsPerAccount`=1, hold A `ACTIVE` | Tạo hold B; hold A hết hạn rồi tạo hold B | Lần đầu 409 `FAE_ACTIVE_HOLD_LIMIT`; sau hết hạn thành công | BR-FAE-025, AC-FAE-029 | Chưa chạy |
| TC-FAE-058 | Integration | Phiên mua đồng thời giữa hai phòng chờ | Quyền S1 còn hiệu lực | MOD-05 gọi API-FAE-028 cho S2; kết thúc quyền S1; gọi lại | `FAE_SESSION_LIMIT_EXCEEDED`, sau đó `ALLOWED` | BR-FAE-026, AC-FAE-030 | Chưa chạy |
| TC-FAE-059 | Positive | Quyền theo hạng hội viên | Quy tắc GOLD; bucket `MEMBER_GOLD` | Khách GOLD giữ 2 vé | API-FAE-021 trả cohort `MEMBER_GOLD`; `quota_buckets.used` của `MEMBER_GOLD` +2 | BR-FAE-028, AC-FAE-031 | Chưa chạy |
| TC-FAE-060 | Negative | Không có quyền / tự khai cohort | Khách SILVER | Vào đợt hội viên; gửi kèm `cohort=MEMBER_GOLD` trong body | 403 `FAE_ENTITLEMENT_REQUIRED`; trường cohort của client bị bỏ qua | BR-FAE-028, AC-FAE-031 | Chưa chạy |
| TC-FAE-061 | Business rule | Thu hồi quyền và hạ hạng | Quyền A chưa dùng; A có 1 hold đã tạo | Organizer thu hồi; MOD-01 hạ hạng A | Hold mới bị từ chối; hold cũ hoàn tất; B không dùng được quyền của A | BR-FAE-028, EC-FAE-023, AC-FAE-032 | Chưa chạy |
| TC-FAE-062 | Business rule | Phát hiện nhiều phiên | Ngưỡng 5 lần thay phiên/10 phút | MOD-05 báo 6 lần `SESSION_REPLACED` | 1 tín hiệu `MULTI_SESSION` có bằng chứng; 300 tài khoản chung IP không tín hiệu khác → 0 tín hiệu | BR-FAE-029, EC-FAE-019, AC-FAE-033 | Chưa chạy |
| TC-FAE-063 | Business rule | Phát hiện đặt vé tự động | Bộ luật cadence | Chuỗi yêu cầu cách đều 200 ms ± 2 ms trong 2 phút | Tín hiệu `AUTOMATED_BOOKING` | BR-FAE-029, AC-FAE-033 | Chưa chạy |
| TC-FAE-064 | Business rule | Giữ và thả liên tục | Ngưỡng 5 chu kỳ/60 phút | 5 cặp `booking.hold.created` → `booking.hold.expired`, gửi lặp mỗi event 2 lần | Đúng 1 tín hiệu `HOLD_CYCLING` | BR-FAE-029, AC-FAE-034 | Chưa chạy |
| TC-FAE-065 | Business rule | Nhiều đơn không thanh toán | Ngưỡng 3/24 giờ | 3 `booking.order.expired` | 1 tín hiệu `UNPAID_ORDERS` | BR-FAE-029, AC-FAE-034 | Chưa chạy |
| TC-FAE-066 | Integration | Dấu hiệu đầu cơ | Khách có 6 vé ISSUED | `resale.listing.created` 6 vé sau 2 giờ, giá vượt ngưỡng | Tín hiệu `SPECULATION`; listing và vé không bị đổi bởi FAE | BR-FAE-029, BR-FAE-032, AC-FAE-035 | Chưa chạy |
| TC-FAE-067 | Business rule | Điểm rủi ro tất định | Fixture 4 tín hiệu, luật v3, thời điểm cố định | Tính 100 lần, đảo thứ tự tín hiệu | Cùng điểm, cùng thứ tự lý do; decay đúng công thức nửa đời | BR-FAE-030, AC-FAE-036 | Chưa chạy |
| TC-FAE-068 | Integration | Vượt ngưỡng phát event một lần | Điểm 35 | Tín hiệu đẩy lên 45, rồi 55, rồi 72 | `access.risk.flagged` 1 lần ở 45 (+ `VERIFICATION_REQUIRED`); ở 72 thêm `HOLD_BLOCKED` ≤ 24 giờ, không phát flagged lần 2 | BR-FAE-030, BR-FAE-031, AC-FAE-036 | Chưa chạy |
| TC-FAE-069 | Integration | Tín hiệu ML tùy chọn | (a) có `ml.anomaly.detected`; (b) không có MOD-11 | Chấm điểm | (a) điểm tăng theo trọng số `ML`; (b) chấm điểm bình thường, không lỗi | BR-FAE-030, EC-FAE-020, AC-FAE-037 | Chưa chạy |
| TC-FAE-070 | Positive | Xác minh bổ sung | Hạn chế `VERIFICATION_REQUIRED` | Giữ ghế; OTP sai 5 lần; thử thách mới; OTP đúng; giữ ghế | 403 + `challengeId`; `FAE_CHALLENGE_FAILED`; `SATISFIED`; giữ ghế thành công | FEAT-FAE-017, AC-FAE-038 | Chưa chạy |
| TC-FAE-071 | Boundary | Thời hạn hạn chế | Operator; tự động | Operator đặt 720 giờ và 721 giờ; tự động ở mức CRITICAL | 720 hợp lệ; 721 → 422 `FAE_RESTRICTION_DURATION_EXCEEDED`; tự động `expiresAt` ≤ +24 giờ | BR-FAE-031, BR-FAE-032, AC-FAE-039 | Chưa chạy |
| TC-FAE-072 | Business rule | Hạn chế không đụng vé đã phát hành | 2 vé ISSUED, 1 hold PAYMENT_PENDING | Áp `HOLD_BLOCKED`; thanh toán hold | Vé giữ nguyên; hold thanh toán xong thành đơn PAID; hold mới → `FAE_ACCESS_RESTRICTED` | BR-FAE-032, EC-FAE-025, AC-FAE-039 | Chưa chạy |
| TC-FAE-073 | Negative | Thời hạn và trùng khiếu nại | Hạn chế ngày D | Khiếu nại D+3, lặp lại, D+8 | 201; 409 `FAE_APPEAL_ALREADY_OPEN`; 409 `FAE_APPEAL_WINDOW_CLOSED` | BR-FAE-033, AC-FAE-040 | Chưa chạy |
| TC-FAE-074 | Permission | SoD người xét | Hạn chế do O1 | O1 gọi API-FAE-042; Admin xét khiếu nại chưa `ESCALATED` | 403 `FAE_REVIEWER_CONFLICT`; Admin → 409 `FAE_INVALID_STATE` | BR-FAE-034, AC-FAE-041 | Chưa chạy |
| TC-FAE-075 | Integration | Chấp nhận khiếu nại | Khiếu nại `UNDER_REVIEW` | O2 `UPHELD`; khách khiếu nại lại sau `REJECTED` khác lần 2 | Hạn chế `LIFTED`, `FALSE_POSITIVE`, `access.appeal.resolved`, MOD-14 nhận event; yêu cầu xem xét lại lần 2 → `FAE_APPEAL_NOT_ESCALATABLE` | BR-FAE-033, BR-FAE-034, AC-FAE-041 | Chưa chạy |
| TC-FAE-076 | Business rule | Một vị trí mỗi cụm | `DEMOTE`; A, B chung `clusterKey` | A, B join; đổi `REJECT` ở đợt khác | B key `9:…` > mọi key hợp lệ; `REJECT` → `FAE_DUPLICATE_POSITION`; chỉ 1 dòng `ACTIVE` mỗi cụm | BR-FAE-035, AC-FAE-042 | Chưa chạy |
| TC-FAE-077 | Negative | Tái sử dụng quyền truy cập | Quyền của A | C giữ ghế bằng `queueEntryId` của A; A dùng 4 `deviceHash` | 403 `FAE_ACCESS_REUSE_DETECTED`; tín hiệu `ACCESS_SHARING` ở thiết bị thứ 4 | BR-FAE-036, EC-FAE-024, AC-FAE-043 | Chưa chạy |
| TC-FAE-078 | Positive | So sánh chính sách | 3 policy CLOSED, 1 ACTIVE | API-FAE-046 với 4 id; với 1 id | 3 mục + lý do loại mục ACTIVE + cảnh báo quan sát; 1 id → 422 `FAE_COMPARISON_INVALID` | BR-FAE-039, AC-FAE-044 | Chưa chạy |
| TC-FAE-079 | Business rule | Gini, top 1%, histogram | Fixture 100×1 vé + 1×100 vé | Tính báo cáo | Giá trị khớp tính tay; histogram đúng nhóm | BR-FAE-039, AC-FAE-045 | Chưa chạy |
| TC-FAE-080 | Business rule | Tỷ lệ từ chối và cảnh báo nhầm | Fixture AC-FAE-046 | Tính báo cáo | `rejectionRate`=0,05; `confirmedFalseAlarmRate`=0,25 kèm số khiếu nại; `waitMean` có mặt | BR-FAE-039, AC-FAE-046 | Chưa chạy |
| TC-FAE-081 | Business rule | Pre-queue | `preQueueOpensAt`=T0−2h, W=900 s | 10.000 join (một nửa trước T0) | Spearman ρ(joinedAt, rank) toàn tập trong khoảng ±0,05; trạng thái trước T0 không lộ thứ hạng | BR-FAE-038, AC-FAE-047 | Chưa chạy |
| TC-FAE-082 | Business rule | Mốc công khai quy tắc | Lead 24 giờ | Kích hoạt T0−30h, sửa giới hạn T0−26h, kích hoạt policy khác T0−10h | Phiên bản 1, 2 + lịch sử; lần cuối 409 `FAE_RULES_LEAD_TIME_VIOLATED` | BR-FAE-037, AC-FAE-048 | Chưa chạy |
| TC-FAE-083 | Permission | Organizer/Analyst không đọc hồ sơ rủi ro | ORG, AN, OP | Gọi API-FAE-033/034 | ORG, AN → 403; OP → 200 với PII che một phần | BR-FAE-040 | Chưa chạy |
| TC-FAE-084 | Performance | Bộ đếm hạn mức dưới tải | Mức target nghiên cứu: 1.000 transaction hold/giây trên một sự kiện | k6 + Testcontainers | Ghi p95 độ trễ cộng thêm của API-FAE-027 và `overcommit_count` (phải = 0); chưa có số đo | BR-FAE-024 | Chưa chạy |
| TC-FAE-085 | Recovery | Bộ chấm điểm lỗi/backlog | Consumer chấm điểm dừng 10 phút | Tạo hold, bật lại consumer | Hạn chế đã có vẫn được thực thi từ DB; không tạo hạn chế mới trong lúc dừng; sau khi bật xử lý backlog idempotent | EC-FAE-026 | Chưa chạy |
| TC-FAE-086 | Integration | Xóa người dùng | Khách có tín hiệu, hạn chế, khiếu nại | `identity.user.deleted` | `user_id` trong dữ liệu FAE ẩn danh hóa; thống kê tổng hợp giữ nguyên | BR-FAE-040 | Chưa chạy |

## Bao phủ theo loại

| Loại | TC |
|---|---|
| Positive | 001, 003, 014, 030, 033, 050, 059, 070, 078 |
| Negative | 004, 005, 016, 022, 025, 034, 046, 047, 053, 057, 060, 073, 077 |
| Boundary | 002, 006, 010, 013, 020, 049, 051, 056, 071 |
| Permission | 009, 023, 026, 032, 035, 036, 074, 083 |
| Business rule | 007, 008, 011, 012, 015, 019, 027, 031, 042, 048, 054, 061, 062, 063, 064, 065, 067, 072, 076, 079, 080, 081, 082 |
| Integration | 018, 021, 024, 028, 041, 043, 055, 058, 066, 068, 069, 075, 086 |
| Concurrency | 017, 044, 052 |
| Recovery | 029, 037, 038, 045, 085 |
| Performance | 039, 040, 084 |

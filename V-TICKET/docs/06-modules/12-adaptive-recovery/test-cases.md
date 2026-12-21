# Test Cases — MOD-12 Adaptive Recovery Engine (RCV)

> **Dự kiến, chưa thực thi.** Cột Status = `⬜ Planned` cho mọi dòng. Chiến lược chung: [test-strategy.md](../../14-testing/test-strategy.md), [concurrency-testing.md](../../14-testing/concurrency-testing.md), [failure-simulation.md](../../14-testing/failure-simulation.md).
> Tầng: U = unit (Jest), I = integration (Jest + Testcontainers PostgreSQL), E = E2E (Playwright), P = performance (k6 / harness solver).
> Dữ liệu chuẩn: venue 10.000 ghế (I/E) hoặc 50.000 ghế (P); section B 1.200 ghế, 900 SOLD trong 350 đơn (nhóm 1–6).

| TC | Loại | Tầng | Mô tả | Tiền điều kiện / Dữ liệu | Kết quả mong đợi | Liên kết | Status |
|---|---|---|---|---|---|---|---|
| TC-RCV-001 | Positive | I | Operator báo cáo SECTION_CLOSURE hợp lệ | Performance ON_SALE, start sau 3 ngày | 201, incident `REPORTED`, tồn kho không đổi, outbox có `recovery.incident.reported` | FEAT-RCV-001, AC-RCV-001, BR-RCV-003 | ⬜ Planned |
| TC-RCV-002 | Positive | I | Xác nhận sự cố kích hoạt phong tỏa | TC-RCV-001 | 1.200 ghế `BLOCKED(INCIDENT)`, 900 vé `LOCKED`, incident `ASSESSING`, audit log có actor | AC-RCV-002, BR-RCV-002, BR-RCV-024 | ⬜ Planned |
| TC-RCV-003 | Negative | I | Báo cáo khi suất diễn đã kết thúc/hủy | Performance `COMPLETED` | 422 `RCV_PERFORMANCE_NOT_ACTIVE` (suất `IN_PROGRESS`: xem TC-RCV-092) | BR-RCV-004, EC-RCV-004 | ⬜ Planned |
| TC-RCV-004 | Negative | U | Section không thuộc seat map version / type ngoài danh mục | sectionId ngoại lai; type `FIRE_ALARM` (không có trong BR-RCV-026) | 422 `RCV_INVALID_SCOPE` | BR-RCV-026 | ⬜ Planned |
| TC-RCV-005 | Permission | I | Staff báo cáo cho performance không được phân công | Assignment performance khác | 403; không tạo incident | PERM-RCV-001, AC-RCV-001 | ⬜ Planned |
| TC-RCV-006 | Positive | I | Hủy bỏ sự cố ở `ASSESSING` | TC-RCV-002 | `DISMISSED`; ghế về trạng thái trước (AVAILABLE/SOLD), vé `ISSUED` | AC-RCV-003, BR-RCV-002 | ⬜ Planned |
| TC-RCV-007 | Positive | I | Assessment đếm đúng | Dữ liệu chuẩn | sold=900, orders=350, tickets=900, `supplyByTier` khớp truy vấn đối chiếu | AC-RCV-004 | ⬜ Planned |
| TC-RCV-008 | Business rule | I | Hold khách trong khu vực bị release khi xác nhận | 3 hold ACTIVE trong khu B | 3 hold `RELEASED`, khách nhận thông báo; hold ngoài khu giữ nguyên | BR-RCV-002, EC-RCV-014, AC-RCV-002, BR-GEN-014 | ⬜ Planned |
| TC-RCV-009 | Positive | U | Gom affected booking theo (order, chủ vé) | Đơn 4 vé, 1 vé đã chuyển nhượng | 2 affected booking (3 + 1) | AC-RCV-005, BR-RCV-005 | ⬜ Planned |
| TC-RCV-010 | Permission | I | Organizer tổ chức khác xem affected bookings | Org X, incident của Org Y | 404 `RCV_INCIDENT_NOT_FOUND` | PERM-RCV-005, AC-RCV-005 | ⬜ Planned |
| TC-RCV-011 | Security | I | PII che khi Operator xem danh sách | — | Email dạng `n***@domain`, SĐT 3 số cuối; audit ghi lượt xem | AC-RCV-005, BR-RCV-024 | ⬜ Planned |
| TC-RCV-012 | Positive | U | Ứng viên thỏa ràng buộc cứng | Khu B đóng; khu A, C còn chỗ | Không ứng viên nào thuộc khu B hoặc không AVAILABLE; ghế accessibility chỉ cho booking cần | AC-RCV-006, BR-RCV-007 | ⬜ Planned |
| TC-RCV-013 | Boundary | U | Booking cần accessibility, không còn ghế accessibility | Mọi ghế accessibility ở khu B | Booking `refund_only=true`, cảnh báo Operator | EC-RCV-009, BR-RCV-007, AC-RCV-006 | ⬜ Planned |
| TC-RCV-014 | Positive | I | Tạo plan 5 chiến lược | Incident `ASSESSING` | Plan `DRAFT`, 5 option, incident `PLANNING` | AC-RCV-013, BR-RCV-013 | ⬜ Planned |
| TC-RCV-015 | Business rule | U | Tính tất định | Cùng input, seed 42, chạy 3 lần | `assignmentHash` giống nhau | BR-RCV-022, AC-RCV-013, AC-RCV-008 | ⬜ Planned |
| TC-RCV-016 | Business rule | I | Lập plan/dry-run/duyệt không đổi vé, ghế đã bán | Plan tới `APPROVED` | `tickets`, `order_items` không thay đổi (so checksum trước/sau) | BR-RCV-001, AC-RCV-007 | ⬜ Planned |
| TC-RCV-017 | Positive | U | Nhóm 4 giữ liền nhau với MINIMIZE_GROUP_SEPARATION | Có khối 4 ghế | 4 ghế cùng hàng liên tiếp, `split=false` | AC-RCV-009, BR-RCV-006 | ⬜ Planned |
| TC-RCV-018 | Boundary | U | Nhóm 6 (tối đa/đơn) chỉ có khối 5 | — | MGS: REFUND; BALANCED: gán tách có cờ `split=true` | BR-RCV-006, AC-RCV-009 | ⬜ Planned |
| TC-RCV-019 | Positive | U | Nâng hạng 1 bậc miễn phí | Standard hết, VIP còn | `tierDelta=+1`, `priceDiffRefundVnd=0`, chi phí cơ hội > 0 | AC-RCV-010, BR-RCV-008, BR-RCV-025 | ⬜ Planned |
| TC-RCV-020 | Boundary | U | Không nâng 2 bậc | Chỉ còn hạng +2 | Không có gán `tierDelta=2`; booking REFUND hoặc hạ hạng | BR-RCV-025, AC-RCV-010 | ⬜ Planned |
| TC-RCV-021 | Positive | U | Chênh lệch hạ hạng theo giá lúc mua | Mua A=2.000.000, B=1.500.000 lúc mua; hiện tại B=1.800.000 | diff = 500.000 | AC-RCV-011, BR-RCV-008, EC-RCV-017 | ⬜ Planned |
| TC-RCV-022 | Business rule | U | Chênh lệch bị chặn bởi số đã trả | Item mua với voucher, paid=300.000, diff lý thuyết 500.000 | diff = 300.000 | BR-RCV-008, AC-RCV-011 | ⬜ Planned |
| TC-RCV-023 | Positive | U | Breakdown chi phí | 100 refund, 50 hạ hạng, bồi hoàn 10% | `total = refund + diff + credit + upgradeCost` | AC-RCV-012, BR-RCV-009 | ⬜ Planned |
| TC-RCV-024 | Business rule | U | Vượt ngưỡng tài chính | Ngưỡng 50.000.000, total 80.000.000 | `requiresFinancialApproval=true` | AC-RCV-017, BR-RCV-010 | ⬜ Planned |
| TC-RCV-025 | Negative | I | Trình khi chưa dry-run | Plan `DRAFT` | 409 `RCV_DRY_RUN_REQUIRED` | AC-RCV-014, BR-RCV-011 | ⬜ Planned |
| TC-RCV-026 | Business rule | I | Dry-run stale khi tồn kho đổi | `SIMULATED`, sau đó 1 ghế ứng viên bị giữ | 409 `RCV_DRY_RUN_STALE`, plan về `DRAFT` | AC-RCV-015, BR-RCV-011, EC-RCV-001 | ⬜ Planned |
| TC-RCV-027 | Integration | I | Dry-run qua MOD-19 (Phase 5, `dryRunEngine=TWIN`) | TWN stub/thật | `simulation_run_id` lưu, plan `SIMULATED`, không ghi schema vận hành (INV-012) | AC-RCV-014, BR-RCV-011 | ⬜ Planned |
| TC-RCV-028 | Integration | I | Hold RECOVERY all-or-nothing | 1 ghế bị khách khác giữ ngay trước submit | Submit 409 `RCV_CANDIDATE_UNAVAILABLE`, không còn hold RECOVERY nào | AC-RCV-015, BR-RCV-014, EC-RCV-001 | ⬜ Planned |
| TC-RCV-029 | Permission | I | Người tạo plan (có cả role Organizer) tự duyệt | User U tạo plan và là Organizer | 403 `RCV_SOD_VIOLATION` | AC-RCV-016, BR-RCV-012 | ⬜ Planned |
| TC-RCV-030 | Permission | I | Admin / Super Admin gọi duyệt hoặc thực thi | — | 403 cho cả 2 role, 2 endpoint | AC-RCV-030, BR-RCV-012 | ⬜ Planned |
| TC-RCV-031 | Positive | I | Organizer duyệt dưới ngưỡng | `requiresFinancialApproval=false` | Plan `APPROVED`, event `recovery.plan.approved` | AC-RCV-016 | ⬜ Planned |
| TC-RCV-032 | Business rule | I | Vượt ngưỡng: chỉ Organizer duyệt | — | Plan vẫn `PENDING_APPROVAL`; sau Accountant duyệt → `APPROVED` | AC-RCV-017, BR-RCV-010 | ⬜ Planned |
| TC-RCV-033 | Positive | I | Từ chối plan (`identity.approval.rejected`) | — | `REJECTED`, mọi hold RECOVERY `RELEASED`, ghế `RECOVERY_HOLD → AVAILABLE` | AC-RCV-018, BR-RCV-014 | ⬜ Planned |
| TC-RCV-034 | Negative | I | Thực thi plan chưa duyệt | Plan `PENDING_APPROVAL` | 409 `RCV_APPROVAL_MISSING` | AC-RCV-030 | ⬜ Planned |
| TC-RCV-035 | Positive | I | Thực thi tạo offer + hạn | Start sau 3 ngày | 350 offer `OFFERED`, `deadlineAt = sentAt + 24h` | AC-RCV-019, BR-RCV-015 | ⬜ Planned |
| TC-RCV-036 | Boundary | U | Hạn bị chặn bởi giờ diễn | Start sau 5h | `deadlineAt = startAt − 2h` (cửa sổ 3h) | BR-RCV-015, AC-RCV-019 | ⬜ Planned |
| TC-RCV-037 | Business rule | I | Nhắc lại không trùng | Scheduler chạy 2 lần tại mốc 50% | Mỗi offer đúng 1 thông báo `HALF_WINDOW` | AC-RCV-020, BR-RCV-020 | ⬜ Planned |
| TC-RCV-038 | Positive | E | Khách chấp nhận đề xuất | Offer `OFFERED` | `ACCEPTED`, vé mới hiển thị ở `/me/tickets` | AC-RCV-021, BR-RCV-001 | ⬜ Planned |
| TC-RCV-039 | Negative | I | Phản hồi sau hạn | `deadlineAt` đã qua | 409 `RCV_OFFER_EXPIRED` | AC-RCV-022, BR-RCV-021 | ⬜ Planned |
| TC-RCV-040 | Concurrency | I | Chấp nhận vs expiry job tại đúng hạn | 100 lần lặp, 2 luồng song song | Mỗi lần đúng một kết quả, không có offer vừa ACCEPTED vừa refund | EC-RCV-006, BR-RCV-021, AC-RCV-022 | ⬜ Planned |
| TC-RCV-041 | Concurrency | I | 10 request chấp nhận cùng Idempotency-Key song song | — | 1 saga reissue, 1 vé mới, 9 response giống response đầu | EC-RCV-007, BR-RCV-021, AC-RCV-021 | ⬜ Planned |
| TC-RCV-042 | Positive | I | Hết hạn áp dụng mặc định REFUND | Không phản hồi | `EXPIRED`, refund tạo, vé `REVOKED` | AC-RCV-023, BR-RCV-016 | ⬜ Planned |
| TC-RCV-043 | Positive | I | Từ chối → hoàn toàn phần | Paid 3.000.000 | 1 refund 3.000.000, key `rcv-offer-{id}-refund`. Không tự gán ghế mới hay cấp vé thay thế khi khách từ chối | AC-RCV-026, BR-RCV-019, INV-011 | ⬜ Planned |
| TC-RCV-044 | Business rule | I | Vượt số vòng tính lại | round = 2 | 409 `RCV_RECOMPUTE_LIMIT` | AC-RCV-024, BR-RCV-017 | ⬜ Planned |
| TC-RCV-045 | Integration | I | Reissue toàn vẹn | Offer `ACCEPTED` | Vé cũ `VOIDED`, vé mới `ISSUED`; mỗi ghế SOLD đúng 1 vé hợp lệ (INV-002); ghế cũ vẫn `BLOCKED(INCIDENT)` | AC-RCV-025, BR-RCV-018 | ⬜ Planned |
| TC-RCV-046 | Recovery | I | TKT lỗi khi reissue | TKT stub lỗi 3 lần rồi OK | Retry thành công, đúng 1 vé mới | EC-RCV-012, BR-RCV-018, AC-RCV-025 | ⬜ Planned |
| TC-RCV-047 | Recovery | I | PAY refund thất bại hết retry | PAY stub luôn lỗi | `RESOLUTION_FAILED`, cảnh báo; đóng incident bị chặn | EC-RCV-011, BR-RCV-019, AC-RCV-026, AC-RCV-028 | ⬜ Planned |
| TC-RCV-048 | Positive | I | Sinh báo cáo sau sự cố | Mọi booking giải quyết | Báo cáo có timeline, dự kiến vs thực tế, chi phí | AC-RCV-027 | ⬜ Planned |
| TC-RCV-049 | Negative | I | Đóng khi còn offer `OFFERED` | — | 409 `RCV_INCIDENT_NOT_CLOSABLE` | AC-RCV-028, BR-RCV-023 | ⬜ Planned |
| TC-RCV-050 | Performance | P | Solver 5.000 ghế bị ảnh hưởng, venue 50.000 ghế | Dữ liệu sinh theo [benchmark-plan.md](benchmark-plan.md) | Đo thời gian p50/p95 so với ngân sách 30 s; ghi cờ fallback. **Target nghiên cứu, chưa có kết quả** | AC-RCV-029, AC-RCV-008, BR-RCV-022 | ⬜ Planned |
| TC-RCV-051 | Integration | I | Vé đã chuyển nhượng | 1 vé owner mới | Offer gửi owner mới; owner cũ không thấy offer | EC-RCV-002, BR-RCV-005 | ⬜ Planned |
| TC-RCV-052 | Integration | I | Vé đang niêm yết bán lại (khi RSL bật) | Listing ACTIVE | Listing hủy, vé khóa lý do RECOVERY | EC-RCV-003 | ⬜ Planned |
| TC-RCV-053 | Recovery | I | Suất diễn bị hủy khi đang `EXECUTING` | 100 offer OFFERED | Offer `EXPIRED` reason `PERFORMANCE_CANCELLED`; RCV không tạo refund; hold RECOVERY release | EC-RCV-015, BR-RCV-016 | ⬜ Planned |
| TC-RCV-054 | Business rule | I | Incident chồng lấn | Plan 1 `SIMULATED`; incident 2 đóng khu chứa ứng viên | Plan 1 stale; plan mới loại ghế khu 2 | EC-RCV-013, BR-RCV-013 | ⬜ Planned |
| TC-RCV-055 | Positive | U | Nhóm vắt qua khu đóng và khu mở | Đơn 4 vé: 2 khu B, 2 khu C | Offer cho 2 vé; ứng viên gần 2 ghế khu C xếp hạng cao hơn | EC-RCV-016, BR-RCV-005, AC-RCV-009 | ⬜ Planned |
| TC-RCV-056 | Negative | I | Báo cáo trùng section | Incident mở cùng section | 409 `RCV_DUPLICATE_INCIDENT` + `duplicateOf`; với `acknowledgeDuplicate=true` → 201 | EC-RCV-018 | ⬜ Planned |
| TC-RCV-057 | Boundary | U | Cung < cầu | 900 ghế cần, 600 ghế thay thế | ≤ 600 ghế gán; phần còn lại `refund_only` | EC-RCV-008 | ⬜ Planned |
| TC-RCV-058 | Boundary | I | Sát giờ diễn (< 180 phút) | Start sau 150 phút | Chiến lược khác REFUND_ONLY → 422 `RCV_LEAD_TIME_TOO_SHORT` | BR-RCV-004, EC-RCV-010 | ⬜ Planned |
| TC-RCV-059 | Permission | I | Khách xem offer của người khác | — | 404 `RCV_OFFER_NOT_FOUND` | PERM-RCV-016 | ⬜ Planned |
| TC-RCV-060 | Business rule | I | Đơn `PARTIALLY_REFUNDED` | 2/4 vé đã REVOKED | Affected booking chỉ gồm vé hợp lệ; `paidAmountVnd` chỉ item còn hiệu lực | EC-RCV-005 | ⬜ Planned |
| TC-RCV-061 | Negative | I | Đổi loại sự cố sau khi trình duyệt | Plan `PENDING_APPROVAL` | 409 `RCV_CLASSIFICATION_LOCKED`; `EVENT_CANCELLATION` + `SEATS` → 422 `RCV_INVALID_SCOPE` | AC-RCV-031, BR-RCV-026 | ⬜ Planned |
| TC-RCV-062 | Business rule | U | Ma trận gợi ý mức độ | 0 / 50 / 150 / 1.200 ghế `SOLD`; 150 ghế còn 20h | `LOW` / `MEDIUM` / `HIGH` / `CRITICAL`; 150 ghế < 24h → `CRITICAL` | AC-RCV-031, BR-RCV-027 | ⬜ Planned |
| TC-RCV-063 | Negative | I | Gán người xử lý không đủ quyền | User chỉ có role Staff | 422 `RCV_ASSIGNEE_NOT_ELIGIBLE` | AC-RCV-032, BR-RCV-028 | ⬜ Planned |
| TC-RCV-064 | Business rule | I | Activity append-only | Ghi 3 activity, thử UPDATE bằng DB role RCV | UPDATE bị từ chối; GET trả đúng thứ tự thời gian | AC-RCV-032, BR-RCV-028 | ⬜ Planned |
| TC-RCV-065 | Permission | I | Dashboard theo scope | Incident của Org X và Org Y | Organizer X chỉ thấy X; Operator thấy cả hai | AC-RCV-033, PERM-RCV-026 | ⬜ Planned |
| TC-RCV-066 | Security | I | Analyst xem dashboard | — | Chỉ số tổng hợp, không có mã incident/khách/PII | AC-RCV-033, PERM-RCV-026 | ⬜ Planned |
| TC-RCV-067 | Integration | I | Tạm dừng bán qua MOD-02 | Performance `ON_SALE`; gửi lệnh 2 lần cùng key | MOD-02 nhận 1 lệnh; sau `catalog.performance.sales_paused` → `PAUSED` | AC-RCV-034, BR-RCV-029 | ⬜ Planned |
| TC-RCV-068 | Negative | I | Tạm dừng khi suất đang diễn / mở lại khi còn incident khác | Suất `IN_PROGRESS`; 2 incident cùng giữ yêu cầu dừng | 409 `RCV_SALES_PAUSE_NOT_APPLICABLE`; mở lại bị chặn tới incident cuối | AC-RCV-034, EC-RCV-029 | ⬜ Planned |
| TC-RCV-069 | Positive | I | Ghế hỏng 1 trống + 2 đã bán | Incident `SEAT_DAMAGE` | Ghế trống `MAINTENANCE`; 2 ghế `BLOCKED (INCIDENT)` → `MAINTENANCE` sau `REISSUED` | AC-RCV-035, BR-RCV-030 | ⬜ Planned |
| TC-RCV-070 | Negative | I | Bàn giao bảo trì sớm | Booking còn `OFFERED` | 409 `RCV_SEAT_NOT_RELEASABLE`; ghế vẫn `BLOCKED` | AC-RCV-035, BR-RCV-030 | ⬜ Planned |
| TC-RCV-071 | Positive | U | Đề xuất tập ghế đóng (A4) | 2.000 ghế, 1.700 `SOLD`, `newCapacity` 1.800 | Đóng đủ 200 ghế, ghế `AVAILABLE` được chọn trước; sau đóng số ghế `SOLD` ngoài vùng ≤ 1.800 | AC-RCV-036, BR-RCV-031 | ⬜ Planned |
| TC-RCV-072 | Business rule | U | Ghế chỉ giảm tầm nhìn | `STAGE_CHANGE` với `viewImpactSeatIds` | Offer `optional=true`, mặc định `KEEP_TICKET`, không tính vào chi phí bắt buộc | AC-RCV-036, BR-RCV-031 | ⬜ Planned |
| TC-RCV-073 | Positive | U | Diff sơ đồ theo `seat_key` | Version mới: xóa hàng A, đổi hạng hàng B, dời hình học hàng C | removed=A, tierChanged=B, moved=C; ghế bán ở A, B là affected | AC-RCV-037, BR-RCV-032 | ⬜ Planned |
| TC-RCV-074 | Business rule | I | Ghế chỉ di chuyển hình học | Change được duyệt | Không offer cho hàng C, vé hàng C không đổi; thông báo gắn lại version khi A, B hết ghế bán | AC-RCV-038, BR-RCV-032 | ⬜ Planned |
| TC-RCV-075 | Integration | I | Change bị từ chối | `identity.approval.rejected` cho change request | Incident `DISMISSED` (`CHANGE_REJECTED`), không lệnh BKG nào được gửi | AC-RCV-037, EC-RCV-025 | ⬜ Planned |
| TC-RCV-076 | Integration | I | Đổi địa điểm | Suất đích 800 ghế, 900 vé bán | Chấp nhận → đơn thay thế ở suất đích, vé mới; ≥ 100 booking nhận `REFUND`; không đơn nào chứa ghế hai suất | AC-RCV-039, BR-RCV-033, EC-RCV-024 | ⬜ Planned |
| TC-RCV-077 | Positive | I | Hoãn: offer giữ vé/hoàn tiền | Lịch mới + `refundDeadline` | Offer `POSTPONEMENT_CHOICE`; không phản hồi → `KEPT`; chọn hoàn → refund 100% `EVENT_POSTPONED` | AC-RCV-040, BR-RCV-034 | ⬜ Planned |
| TC-RCV-078 | Business rule | I | Hoãn: khách đã tự hoàn trước | Refund `SUCCEEDED` trước khi gửi offer | Booking `NO_ACTION`, không gửi offer | AC-RCV-040, EC-RCV-023 | ⬜ Planned |
| TC-RCV-079 | Integration | I | Hủy suất: không hoàn hai lần | MOD-08 tạo lô theo `catalog.performance.cancelled` | Incident liên kết lô; RCV không tạo refund nào; `RESOLVED` sau `payment.refund_batch.completed` | AC-RCV-041, BR-RCV-035 | ⬜ Planned |
| TC-RCV-080 | Positive | I | PAID thiếu vé | Giao orphaned trước hạn | Một vé hợp lệ, FULFILLED, không hoàn | AC-RCV-042, BR-RCV-036 | ⬜ Planned |
| TC-RCV-081 | Concurrency | I | Đơn EXPIRED, thử ghế trống và ghế đã có chủ mới | Giao lặp callback và event cũ | Không tái giữ, không cấp vé, PAY hoàn một lần theo WF14 | AC-RCV-043, EC-RCV-021, INV-001 | ⬜ Planned |
| TC-RCV-082 | Recovery | I | Event orphaned nhận 2 lần | Redelivery | Một affected booking, một kết quả | AC-RCV-043, EC-RCV-022 | ⬜ Planned |
| TC-RCV-083 | Business rule | I | Hai vé hợp lệ cùng ghế | 1 vé `CHECKED_IN`, 1 vé `ISSUED` | Vé check-in giữ nguyên; vé kia nhận offer; hành động `REQUEST_REFUND` tạo approval request; hành động sai loại → 422 | AC-RCV-044, BR-RCV-037, EC-RCV-028 | ⬜ Planned |
| TC-RCV-084 | Positive | I | Yêu cầu phương án khác | 10 offer `ACCEPTED`, 1 khách `REQUEST_ALTERNATIVE` | Offer mới gửi; 10 gán `ACCEPTED` không đổi (so checksum) | AC-RCV-045, BR-RCV-038 | ⬜ Planned |
| TC-RCV-085 | Boundary | I | Hết lượt yêu cầu phương án khác | `alternative_request_count=2` | 409 `RCV_ALTERNATIVE_LIMIT` | AC-RCV-045, BR-RCV-038 | ⬜ Planned |
| TC-RCV-086 | Business rule | I | Tính lại vượt phạm vi đã duyệt | Gán mới cần thêm 1 nâng hạng ngoài số đã duyệt | Không gửi offer; tạo approval request mới; sau duyệt mới gửi | AC-RCV-046, BR-RCV-038, BR-RCV-039 | ⬜ Planned |
| TC-RCV-087 | Integration | I | Phê duyệt qua engine MOD-01 | Submit plan vượt ngưỡng | Approval request 2 bước; plan `APPROVED` chỉ sau `identity.approval.approved` | AC-RCV-047, BR-RCV-039 | ⬜ Planned |
| TC-RCV-088 | Permission | I | SoD qua engine | Người trình plan cũng là Organizer | Engine từ chối bước duyệt của người này; thực thi bởi người đã duyệt → 403 `RCV_SOD_VIOLATION` | AC-RCV-047, BR-RCV-012 | ⬜ Planned |
| TC-RCV-089 | Positive | I | Thông báo sự cố khi xác nhận | Incident `MEDIUM`, 350 chủ vé | Outbox có đúng 350 yêu cầu template `RCV_INCIDENT_NOTICE` | AC-RCV-048, BR-RCV-040 | ⬜ Planned |
| TC-RCV-090 | Business rule | U | Trần bồi hoàn và ngưỡng duyệt | 10% giá vé, trần 100% | Bồi hoàn mỗi vé ≤ trần; tổng > ngưỡng → `requiresFinancialApproval=true` | AC-RCV-049, BR-RCV-042 | ⬜ Planned |
| TC-RCV-091 | Positive | U | Kịch bản minh họa 500 ghế (đặc tả v2) | Dữ liệu sinh theo [features.md](features.md#kịch-bản-minh-họa-đặc-tả-v2-500-ghế) | Mỗi option: tổng 4 nhóm kết quả = 500; chi phí khớp công thức. Không khẳng định tỷ lệ 350/80/40/30 | AC-RCV-050 | ⬜ Planned |
| TC-RCV-092 | Boundary | I | Sự cố khi suất đang diễn | Performance `IN_PROGRESS` | Incident `onsite=true`; plan `BALANCED` → 422 `RCV_LEAD_TIME_TOO_SHORT`; `REFUND_ONLY` → 201 | AC-RCV-051, BR-RCV-044, EC-RCV-030 | ⬜ Planned |
| TC-RCV-093 | Business rule | U | Ngưỡng chất lượng và tầm nhìn | Ứng viên `q` lệch 0,05 / 0,20; 1 ghế `view_restriction` | Chỉ ứng viên lệch 0,05 gắn "tương đương"; ghế bị che có `obstructedView=true` | AC-RCV-052, BR-RCV-041 | ⬜ Planned |
| TC-RCV-094 | Business rule | U | Tie-break theo ghế lẻ | Hai khối cùng chi phí, một khối để lại 1 ghế lẻ | Chọn khối không tạo ghế lẻ | AC-RCV-052, BR-RCV-041 | ⬜ Planned |
| TC-RCV-095 | Integration | I | Lô hoàn tiền phục hồi | Plan có 150 refund, ngưỡng 100 | Một lô MOD-08 `source=RECOVERY`, không refund lẻ | AC-RCV-053, BR-RCV-043 | ⬜ Planned |
| TC-RCV-096 | Positive | I | Đóng incident phát event chuẩn | Incident `RESOLVED`, báo cáo đã sinh | Outbox có đúng 1 `recovery.incident.closed` với `incidentType` | AC-RCV-054 | ⬜ Planned |
| TC-RCV-097 | Positive | I | Dry-run nội bộ Phase 4 | MOD-19 không khả dụng | `dryRunEngine=INTERNAL`, plan `SIMULATED`, không ghi bảng vận hành | AC-RCV-055, BR-RCV-011 | ⬜ Planned |
| TC-RCV-098 | Positive | I | Assessment 8 trạng thái + dự toán bồi hoàn | Khu có ghế ở mọi trạng thái | Số đếm khớp truy vấn đối chiếu; `compensationEstimateVnd` khớp policy | AC-RCV-056 | ⬜ Planned |
| TC-RCV-099 | Concurrency | I | Hai khách cùng yêu cầu phương án khác, tranh cùng ghế | 2 request song song | Không ghế nào được đề xuất cho 2 booking; mỗi booking một offer mới | AC-RCV-045, EC-RCV-027 | ⬜ Planned |

## Thống kê theo loại

| Loại | Số TC |
|---|---|
| Positive | 30 |
| Negative | 11 |
| Boundary | 8 |
| Permission | 7 |
| Security | 2 |
| Business rule | 21 |
| Integration | 11 |
| Concurrency | 4 |
| Recovery | 4 |
| Performance | 1 |
| **Tổng** | **99** (TC-RCV-001..099) |

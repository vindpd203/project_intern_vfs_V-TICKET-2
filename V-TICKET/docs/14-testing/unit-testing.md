# Unit Testing — V-TICKET 2.0

> **Dự kiến** — xem [test Identity](../../Backend/test/identity/). Công cụ: Jest (BE); Jest hoặc Vitest (FE, chốt khi khởi tạo — [technology-stack §5](../13-engineering/technology-stack.md)).
> Unit test chạy **không cần DB, không cần HTTP server, không cần mạng**. Phạm vi tổng thể: [test-strategy](test-strategy.md).

## 1. Phạm vi unit test theo module

| Module | Đơn vị cần test | Trọng tâm |
|---|---|---|
| BKG (MOD-04) | Bảng chuyển `performance_seats` (8 trạng thái), `seat_holds`, `orders`; bộ đếm khu đứng; tính `expiresAt`; policy `order.max_tickets`, `hold.max_active_per_user_per_performance` | Mọi cặp trạng thái × hành động; biên 6/7 vé; biên TTL 299/300/301 giây |
| PRC (MOD-07) | Tính tiền đơn, áp voucher, làm tròn VND | INV-010: tổng = Σ giá − Σ giảm + Σ phí ≥ 0; voucher không làm âm |
| PAY (MOD-08) | Dựng `journal_entries` cân bằng; tính số tiền còn hoàn được | INV-003, INV-005, INV-015 |
| TKT (MOD-09) | Guard check-in; ký/kiểm QR; chuyển chủ sở hữu | INV-006, INV-007; QR sai chữ ký, vé `VOIDED`/`REVOKED` |
| SSA/GSO/FRG/REC (MOD-06/15/17/18) | Thư viện allocation: 8 chế độ chọn ghế (MOD-06), tối ưu toàn cục, đếm ghế lẻ, chấm điểm giải thích | Hợp đồng chung, tính đúng, tất định |
| RCV (MOD-12) | Sinh ứng viên, matching, so sánh chiến lược | Giữ nhóm, không tự đổi ghế (INV-011), hoàn tiền là phương án cuối |
| TWN/LAB (MOD-19/13) | Simulator discrete-event; tính verdict và bộ đếm tính đúng (BR-LAB-025) | Cùng seed → cùng chuỗi sự kiện và kết quả |
| ACC (MOD-01) | Kiểm permission + scope (hàm thuần nhận assignment và resource); chọn chính sách phê duyệt một/hai cấp | Own/Organization/Assigned, SoD SOD-01..07; người duyệt ≠ người yêu cầu (BR-ACC-053); hai cấp cho nghiệp vụ rủi ro cao (BR-ACC-054) |
| PRC (MOD-07, Phase 4) | Strategy định giá động + rule engine; Specification điều kiện promotion | Giới hạn tăng giá/khoảng cách thay đổi luôn được áp; điều kiện trả `reasonCode` |
| FAE (MOD-16) | Chấm điểm rủi ro theo luật; xổ số có seed | Cùng seed → cùng kết quả xổ số; điểm rủi ro tất định theo `rules_version` |
| OPS (MOD-14) | Chính sách retry/backoff giao thông báo; render template | Số lần thử và khoảng chờ đúng chính sách; biến template thiếu → lỗi rõ ràng |
| FE | Hit-test canvas, delta trạng thái ghế, store undo/redo Studio, map mã lỗi → thông điệp | Không render DOM thật cho canvas — test hàm tính toán |

## 2. Quy ước

| Quy ước | Giá trị |
|---|---|
| Tên file | `<đơn-vị>.spec.ts` cạnh file nguồn |
| Cấu trúc | Arrange – Act – Assert; một hành vi mỗi test |
| Tên test | Mô tả hành vi + ID nếu có: `it('TC-BKG-xxx: từ chối giữ ghế thứ 7 khi max_tickets = 6')` |
| Thời gian | Inject `FakeClock`; cấm `Date.now()` trong domain (lint — [code-quality §3](../13-engineering/code-quality.md)) |
| Ngẫu nhiên | Inject PRNG có seed; in seed khi test fail để tái lập |
| Test double | Fake viết tay cho port (`InMemorySeatInventory`); hạn chế mock theo lời gọi (dễ vỡ khi refactor) |
| Dữ liệu | Test data builder (`aPerformance().withSeats(50_000)`) — chỉ trong test |

## 3. Bảng chuyển trạng thái — test toàn bộ

Với mỗi aggregate trong [design-patterns §2](../13-engineering/design-patterns.md), sinh test từ bảng: với **mọi** trạng thái × **mọi** hành động, kiểm hoặc trạng thái đích đúng, hoặc lỗi `…_INVALID_STATE_TRANSITION`. Ví dụ phải fail: `SOLD → HELD`, `MAINTENANCE → SOLD`, `RECOVERY_HOLD → HELD`, `CONVERTED → ACTIVE`, `REFUNDED → PAID`, `CHECKED_IN → ISSUED`, `VOIDED → ISSUED`.

## 4. Thư viện allocation — contract test và property-based test

Mọi strategy chạy chung một bộ **contract test** (LSP — [solid-principles §1](../13-engineering/solid-principles.md)):

| Thuộc tính | Kiểm tra |
|---|---|
| Chỉ chọn ghế `AVAILABLE` trong input | Không trả ghế ngoài danh sách, không trả ghế ở 7 trạng thái còn lại (`HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`); ghế có `view_restriction` vẫn hợp lệ nhưng phải gắn cảnh báo |
| Đúng số lượng | Trả đúng `k` ghế hoặc kết quả rỗng kèm lý do |
| Ràng buộc cứng | Liền nhau khi yêu cầu, đúng hạng vé, đúng ngân sách, ghế accessibility khi yêu cầu |
| Tất định | Cùng input + seed → cùng output |
| Timeout | Vượt ngân sách thời gian → fallback greedy, cờ `fallbackUsed = true` |
| Không mutate input | Mảng ghế đầu vào không đổi |

Property-based testing (đề xuất thư viện fast-check — chốt khi khởi tạo): sinh ngẫu nhiên có seed sơ đồ hàng/ghế, tỷ lệ ghế đã bán, kích thước nhóm 1–6; kiểm các thuộc tính trên. So sánh chất lượng nghiệm với ILP OR-Tools thuộc benchmark, không thuộc unit test ([benchmark-strategy](../11-algorithms/benchmark-strategy.md)).

## 5. Simulator tất định (PoC-07)

| Test | Kỳ vọng |
|---|---|
| Chạy 2 lần cùng seed, cùng scenario | Chuỗi event giống hệt (so hash) |
| Đổi seed | Kết quả khác (phát hiện seed bị bỏ qua) |
| Không dùng `Math.random`, `Date.now` | Lint + test chạy với clock ảo |
| Dùng chung thư viện allocation với vận hành | Import cùng module, không bản sao |

## 6. Ngưỡng

Coverage: ≥ 80% code mới; `domain/` của BKG, PAY, TKT, RCV và thư viện allocation ≥ 90% nhánh (G6 — [code-quality §1](../13-engineering/code-quality.md)). Test case cụ thể: `test-cases.md` của từng module.

## 7. Liên kết

[integration-testing](integration-testing.md) · [clean-code](../13-engineering/clean-code.md) · [design-patterns](../13-engineering/design-patterns.md)

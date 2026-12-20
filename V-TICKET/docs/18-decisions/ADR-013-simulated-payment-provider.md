# ADR-013 — Payment provider mô phỏng

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 20/12/2026 |
| Nguồn | Mindmap: "M10 Wallet & Payment [MVP mô phỏng]", rủi ro "R03 thanh toán trùng, sát hạn", mô phỏng "Thanh toán lỗi" |
| Modules ảnh hưởng | MOD-08 (sở hữu), MOD-04, MOD-19 |
| Invariants liên quan | INV-003, INV-004, INV-005, INV-015 |

## Context

Dự án không tích hợp cổng thanh toán thật trong MVP, nhưng phải chứng minh "không ghi trùng thanh toán" và xử lý được
thanh toán sát hạn hold 5 phút, callback trễ/trùng, timeout — những tình huống khó tái hiện với sandbox của cổng thật.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Sandbox cổng thanh toán thật (VNPay/MoMo…) | Gần thực tế | Phụ thuộc bên ngoài, không điều khiển được lỗi, cần đăng ký |
| O2. **Provider mô phỏng nội bộ** sau một interface `PaymentProvider` | Điều khiển được độ trễ, tỷ lệ lỗi, callback trùng/sai thứ tự, timeout; tất định theo seed | Không chứng minh tích hợp thật |
| O3. Chỉ ví nội bộ (trừ số dư) không có provider | Đơn giản nhất | Không kiểm chứng được luồng callback bất đồng bộ |

## Decision (proposed)

O2, kết hợp ví mô phỏng + sổ cái kép (`wallets`, `journal_entries`, `ledger_postings`). Provider mô phỏng gửi callback có chữ ký HMAC,
hỗ trợ cấu hình: độ trễ, tỷ lệ thất bại, gửi trùng, đảo thứ tự, không phản hồi. Interface cho phép thay bằng adapter cổng thật sau MVP.

## Consequences

- Kịch bản lỗi thanh toán dùng lại được trong Simulation (MOD-19) và failure test ([failure-handling.md](../08-system-design/failure-handling.md) FM-07, FM-08).
- Mọi tài liệu và UI phải ghi rõ "thanh toán mô phỏng", không thu tiền thật.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Không thu trùng | PoC-02: gửi lại cùng Idempotency-Key, callback trùng, callback đảo thứ tự | ≤ 1 payment `SUCCEEDED` mỗi đơn (INV-004); sổ cái cân bằng (INV-003) |
| Thanh toán sát hạn | Callback tới sau `expires_at`, trước/sau grace | Đúng nhánh saga: xác nhận đơn hoặc hoàn tiền tự động |

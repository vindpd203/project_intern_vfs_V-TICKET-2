# ADR-011 — JWT access token + refresh token xoay vòng

| Trường | Giá trị |
|---|---|
| Status | Accepted (21/12/2026, người dùng/PO duyệt khi giao TASK-035a) |
| Date | 20/12/2026 |
| Nguồn | Hệ thống tài liệu V-TICKET 2.0 (mindmap không nêu cơ chế xác thực) |
| Modules ảnh hưởng | MOD-01 (sở hữu `sessions`, `refresh_tokens`, `devices`), mọi API và WebSocket |
| Invariants liên quan | — (liên quan SOD-04, khóa tài khoản `identity.user.locked`) |

## Context

API phải stateless để scale ngang ([scalability.md](../08-system-design/scalability.md)); WebSocket `/ws` cần xác thực khi kết nối;
khi mở bán, mỗi request hold phải xác thực rẻ (không truy vấn DB phiên). Đồng thời tài khoản bị khóa hoặc nghi gian lận
(script đặt vé) phải mất quyền nhanh.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Session phía server (cookie + bảng `sessions`) | Thu hồi tức thì | Mỗi request tra DB/Redis — thêm tải đúng lúc mở bán |
| O2. JWT dài hạn | Stateless | Không thu hồi được; lộ token nguy hiểm |
| O3. **JWT access ngắn (~15 phút) + refresh token opaque xoay vòng trong cookie httpOnly** | Stateless cho request thường; thu hồi qua refresh; phát hiện token bị đánh cắp khi refresh cũ bị dùng lại | Phức tạp hơn; quyền bị thu hồi còn hiệu lực tối đa ~15 phút |

## Decision (proposed)

O3. Refresh token lưu dạng hash trong `refresh_tokens`, mỗi lần refresh cấp token mới và vô hiệu token cũ; token cũ bị dùng lại →
thu hồi cả "token family" của thiết bị. Thao tác nhạy cảm (duyệt hoàn tiền, thực thi recovery plan, gán role) kiểm tra thêm trạng thái tài khoản ở DB.
Chi tiết: [authentication.md](../10-api/authentication.md), [authentication-security.md](../15-security/authentication-security.md).

## Consequences

- Cần chống CSRF cho endpoint refresh (cookie `SameSite=Strict` + kiểm tra origin — đề xuất).
- WebSocket xác thực bằng access token khi handshake; token hết hạn → client refresh rồi reconnect.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Phát hiện refresh token dùng lại | Test integration | Cả family bị thu hồi |
| Khóa tài khoản có hiệu lực | Test: khóa user rồi gọi API nhạy cảm | Bị từ chối ngay; API thường bị từ chối sau khi access token hết hạn |

Kết quả 21/12/2026 (Jest cục bộ, chưa CI): dùng lại refresh token sau ân hạn → 401 `ACC_REFRESH_REUSED`, cả phiên bị thu hồi và ghi audit `auth.refresh.reuse_detected` ([refresh.spec](../../Backend/test/identity/refresh.spec.ts), [events-audit.spec](../../Backend/test/identity/events-audit.spec.ts)); khóa user → access token đang dùng bị từ chối ngay ở **mọi** API (423 `ACC_ACCOUNT_LOCKED`) vì mỗi request đọc trạng thái user ở DB — chặt hơn tiêu chí. Access token có `iss`/`aud`/`jti` (VT-AUDIT-046).

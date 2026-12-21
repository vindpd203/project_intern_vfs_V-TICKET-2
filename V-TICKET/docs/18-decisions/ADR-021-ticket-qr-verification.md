# ADR-021 — Mã QR vé: định danh ngẫu nhiên mờ, xác thực online

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect — chờ duyệt |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | MOD-09 TKT |
| Invariants liên quan | INV-006 (một lần check-in hợp lệ) |

## Context và Problem

Vé cần mã QR để soát vào cửa. Có ba yêu cầu: vé bị thu hồi phải bị từ chối, QR hợp lệ không đồng nghĩa được vào nhiều lần, và nhiều cổng có thể quét cùng lúc.

## Constraints

Check-in offline chưa được xác nhận thuộc Phase 2 (QR-OD-1).

## Options

| Option | Mô tả | Ưu | Nhược |
|---|---|---|---|
| O1 | Token ngẫu nhiên ≥128 bit, lưu băm trong DB, cổng hỏi server | Thu hồi tức thì, không lộ dữ liệu trong QR | Cần mạng tại cổng |
| O2 | Payload ký Ed25519 (ticketId, performanceId, hạn) | Kiểm offline được | Không thu hồi tức thì; phải quản lý khóa; offline không chặn được hai máy cùng nhận một vé |
| O3 | O1 làm mặc định, thêm O2 chỉ cho chế độ offline | Linh hoạt | Hai đường code |

## Decision (proposed)

Chọn **O1** cho MVP. Chấp nhận check-in bằng một câu `UPDATE … WHERE status = 'ISSUED'` có điều kiện, nên khi hai cổng quét cùng lúc chỉ một cổng nhận `ACCEPTED` (enum theo [concurrency-strategy](../08-system-design/concurrency-strategy.md)). Chỉ chuyển sang O3 nếu PO đưa offline vào phạm vi.

## Rationale và trade-offs

O1 đơn giản và đúng với thu hồi. Đổi lại phụ thuộc mạng tại cổng.

## Consequences

Với offline (nếu có), trùng lặp chỉ phát hiện được khi đồng bộ, sau khi người thứ hai đã vào ([security-overview §6](../15-security/security-overview.md)).

## Risks

- Token lộ qua ảnh chụp: thu hồi và phát lại.
- Brute force: độ dài token và rate limit ở endpoint soát.

## Verification Method

- Test hai cổng quét đồng thời.
- Test vé `REVOKED`.
- Test token sai, token của suất khác.

## Conditions to Revisit

PO trả lời QR-OD-1, hoặc đo thấy mạng tại cổng không ổn định.

## Related Documents

[MOD-09](../06-modules/09-ticket-checkin/README.md), [security-overview §6](../15-security/security-overview.md).
